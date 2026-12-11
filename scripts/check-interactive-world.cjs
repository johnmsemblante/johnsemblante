// Run against a local development server or prepared static export.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const library = process.argv[2];
if (!library) throw new Error("Pass the path to an installed Playwright package.");
const { chromium } = require(path.resolve(library));
const base = process.argv[3] || "http://localhost:3000";
const update = process.argv.includes("--write-posters");
const captureOnly = process.argv.includes("--capture-only");
const output = process.env.HQ_REVIEW_DIR || "docs/review";
const posters = "public/images/interactive-world";
const destinations = ["home", "work", "about", "ventures", "blog", "contact"];
const errors = [];
const metrics = {};
fs.mkdirSync(output, { recursive: true });

async function screenshot(locator, file) {
  await sharp(await locator.screenshot({ timeout: 60000 })).webp({ quality: 91 }).toFile(file);
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.HQ_BROWSER || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const devices = [
      { name: "desktop", width: 1440, height: 900, poster: "island" },
      { name: "mobile", width: 390, height: 844, touch: true, poster: "island-mobile" },
      { name: "wide", width: 1920, height: 1080 },
      { name: "ultrawide", width: 3440, height: 1440 },
      { name: "tablet", width: 768, height: 1024, touch: true },
      { name: "landscape", width: 667, height: 375, touch: true },
      { name: "compact-landscape", width: 568, height: 320, touch: true },
      { name: "compact", width: 320, height: 568, touch: true },
    ];
    for (const { name, touch = false, poster, ...device } of devices) {
      const page = await browser.newPage({ viewport: device, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
      const posterRequests = [];
      page.on("request", request => {
        if (/\/images\/interactive-world\/island(?:-mobile)?\.webp$/.test(request.url())) posterRequests.push(request.url());
      });
      page.on("pageerror", error => errors.push(error.message));
      page.on("console", message => { if (/THREE\..*(Shader Error|Computed radius is NaN)|GLTFLoader.*Error/i.test(message.text())) errors.push(message.text()); });
      const start = Date.now();
      await page.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 });
      await page.locator('.island[data-scene="ready"]').waitFor({ timeout: 60000 });
      console.log("Ready", name);
      const readyMs = Date.now() - start;
      await page.addStyleTag({ content: "nextjs-portal,.portfolio-cursor-ring{display:none!important}" });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.mouse.move(0, 0);
      await page.waitForFunction(() => getComputedStyle(document.querySelector(".island-renderer")).opacity === "1");
      const stage = await page.locator(".island-stage").boundingBox();
      assert.deepEqual([stage.x, stage.y, stage.width, stage.height], [0, 0, device.width, device.height]);
      assert.match(await page.locator(".island-copyright").innerText(), /^\u00a9 \d{4} John Semblante$/);
      const toggle = await page.getByRole("group", { name: "Homepage presentation" }).boundingBox();
      assert(toggle.x + toggle.width / 2 > device.width / 2 && toggle.x + toggle.width <= device.width && toggle.y < 50);
      assert(toggle.height <= 44, "the mode switch fits the compact header");
      await page.getByRole("heading", { level: 1, name: "Welcome to My Interactive Portfolio" }).waitFor();
      assert.equal(await page.locator(".island-controls :is(button, select)").count(), 0);
      assert.equal(await page.locator(".island-preloader, .island-poster").count(), 0);
      assert.deepEqual(posterRequests, []);
      const canvas = page.locator(".island-renderer canvas");
      await page.locator('canvas[data-assets="5"][data-sailboat="ready"][data-terrain-maps="2"][data-architecture-maps="3"][data-architecture-props="2"]').waitFor({ timeout: 30000 });
      const labels = page.locator(".island-label");
      assert.deepEqual(await labels.evaluateAll(nodes => nodes.map(node => node.dataset.destination)), destinations);
      const layout = await labels.evaluateAll(nodes => nodes.map(node => {
        const rect = node.getBoundingClientRect();
        return { id: node.dataset.destination, x: rect.x, y: rect.y, width: rect.width, height: rect.height, left: node.style.getPropertyValue("--live-x"), top: node.style.getPropertyValue("--live-y") };
      }));
      const intro = await page.locator(".island-intro").boundingBox();
      for (let i = 0; i < layout.length; i++) {
        const a = layout[i];
        assert(a.x >= 0 && a.x + a.width <= device.width && a.y >= 0 && a.y + a.height <= device.height, `${a.id} exceeds the ${name} viewport`);
        if (touch) assert(a.width >= 44 && a.height >= 44, `${a.id} needs a 44px touch target`);
        assert(a.x + a.width <= intro.x || intro.x + intro.width <= a.x || a.y + a.height <= intro.y || intro.y + intro.height <= a.y,
          `${a.id} overlaps the welcome copy on ${name}`);
        for (const b of layout.slice(i + 1)) assert(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y, `${a.id} collides with ${b.id}`);
      }
      const performance = await canvas.evaluate(node => ({ draws: Number(node.dataset.drawCalls), triangles: Number(node.dataset.triangles), width: node.width, height: node.height, quality: node.dataset.quality }));
      assert.equal(performance.quality, "high");
      assert(performance.width * performance.height <= 2073600);
      assert(performance.draws > 0 && performance.triangles > 0);
      metrics[name] = { readyMs, ...performance, anchors: Object.fromEntries(layout.map(({ id, left, top }) => [id, [left, top]])) };
      await screenshot(page.locator(".island"), `${output}/interactive-world-${name}.webp`);
      if (update && poster) {
        const chrome = await page.addStyleTag({ content: ".island-header,.island-intro,.island-controls,.island-labels {visibility:hidden!important}" });
        await screenshot(canvas, `${posters}/${poster}.webp`);
        await chrome.evaluate(node => node.remove());
      }
      if (!captureOnly && poster) {
        const fallbackAnchors = await labels.evaluateAll((nodes, prefix) => nodes.map(node =>
          ["x", "y"].map(axis => Number.parseFloat(node.style.getPropertyValue(`--${prefix}-${axis}`))),
        ), touch ? "mobile" : "poster");
        for (const [index, { id, left, top }] of layout.entries()) {
          const [fallbackX, fallbackY] = fallbackAnchors[index];
          assert(Math.abs(fallbackX - parseFloat(left)) <= .08 && Math.abs(fallbackY - parseFloat(top)) <= .08,
            `${id} fallback anchor does not line up with the ${name} poster`);
        }
        await page.emulateMedia({ reducedMotion: "no-preference" });
        for (const id of destinations) {
          const link = page.locator(`.island-label[data-destination="${id}"]`);
          if (touch) await link.tap();
          else {
            await link.focus();
            if (id === "work") {
              await page.locator('.island-label[data-destination="home"]').focus();
              await page.keyboard.press("Tab");
              assert(await link.evaluate(node => document.activeElement === node));
              assert.equal(await link.evaluate(node => getComputedStyle(node).outlineStyle), "none");
              assert.equal(await link.locator("span").evaluate(node => getComputedStyle(node).opacity), "0");
              assert.equal(await link.evaluate(node => getComputedStyle(node, "::after").content), '""');
            }
            await link.press("Enter");
          }
          await page.getByRole("dialog").waitFor();
          assert.equal(await page.locator(".island").getAttribute("data-selected"), id);
          if (id === "home") {
            const dialog = page.getByRole("dialog");
            const frame = await dialog.boundingBox();
            assert(Math.abs(frame.width - device.width * (touch ? 1 : .52)) < 1);
            assert(Math.abs(frame.y - device.height * (touch ? .39 : 0)) < 1);
            assert.equal(await page.locator(".island-intro").isVisible(), false);
            const portfolio = dialog.locator(".island-home-scroll");
            for (const selector of [".portrait-hero", "#services-title", ".home-works", "#home-tools-title", ".home-directory", ".process-grid", ".home-notes", "#project-questions-title"]) {
              assert.equal(await portfolio.locator(selector).count(), 1, selector);
            }
            assert(await portfolio.evaluate(node => node.scrollHeight > node.clientHeight && node.scrollWidth <= node.clientWidth));
            const portrait = portfolio.locator(".hero-portrait");
            assert(await portrait.evaluate(node => {
              const style = getComputedStyle(node);
              return style.backgroundImage === "none" && style.backgroundColor === "rgba(0, 0, 0, 0)";
            }), "the Home portrait has a transparent surround");
            await screenshot(page.locator(".island"), `${output}/interactive-world-home-panel-${name}.webp`);
            const question = portfolio.locator(".venture-faq summary").first();
            await question.click();
            assert(await question.evaluate(node => node.parentElement.open));
          }
          if (id === "contact") {
            await page.getByRole("dialog").locator("form").waitFor();
            const form = page.getByRole("dialog").locator("form");
            const endpoint = await form.getAttribute("action");
            let accepted = false;
            await page.route(endpoint, async route => {
              assert.equal(route.request().method(), "POST");
              assert.match(route.request().postData() ?? "", /Local preview test/);
              accepted = true;
              await route.fulfill({ json: { ok: true }, headers: { "Access-Control-Allow-Origin": "*" } });
            });
            await form.locator('[name="name"]').fill("Local Preview");
            await form.locator('[name="email"]').fill("preview@example.test");
            await form.locator('[name="message"]').fill("Local preview test");
            await form.getByRole("button", { name: "Send project inquiry" }).click();
            await form.getByRole("status").getByText(/inquiry has been submitted/).waitFor();
            assert.equal(accepted, true);
            assert.equal(await form.locator('[name="email"]').inputValue(), "");
            await page.unroute(endpoint);
          }
          if (id === "ventures") {
            assert.equal(await page.getByRole("dialog").locator('a[href="/tools/"]').count(), 1);
            assert.equal(await page.getByRole("dialog").locator('a[href="/games/neon-dash/"]').count(), 1);
          }
          if (!touch) {
            const style = await page.addStyleTag({ content: ".island-dialog[open], .island-dialog::backdrop, .island-labels, .island-header, .island-intro, .island-controls {opacity:0!important}" });
            await screenshot(canvas, `${output}/interactive-world-${id}.webp`);
            await style.evaluate(node => node.remove());
          }
          await page.keyboard.press("Escape");
          await page.getByRole("dialog").waitFor({ state: "hidden" });
          await page.waitForFunction(id => document.activeElement?.dataset.destination === id, id);
          await page.locator(".island-renderer canvas:not([data-travel])").waitFor();
        }
        if (!touch) {
          await page.locator('[data-destination="work"]').press("Enter");
          await page.locator('[data-destination="blog"]').press("Enter");
          await page.getByRole("dialog").getByRole("heading", { name: "Blog" }).waitFor();
          await page.getByRole("dialog").getByRole("link", { name: "Open Blog page" }).click();
          await page.waitForURL("**/blog/");
          await page.goBack();
          await page.goForward();
          await page.waitForURL("**/blog/");
          await page.goBack();
          await page.locator('.island[data-scene="ready"]').waitFor({ timeout: 60000 });
          await page.locator(".island-renderer canvas").dispatchEvent("webglcontextlost");
          await page.locator('.island[data-scene="poster"]').waitFor();
          await page.locator(".island-poster img").waitFor();
          await page.locator('[data-destination="work"]').press("Enter");
          await page.getByRole("dialog").getByRole("heading", { name: "Work" }).waitFor();
          await page.keyboard.press("Escape");
          await page.getByRole("button", { name: "Retry 3D" }).click();
          await page.locator('.island[data-scene="ready"]').waitFor({ timeout: 60000 });
          await page.getByRole("button", { name: "Classic", exact: true }).click();
          await page.locator(".portrait-hero").waitFor();
          await page.reload();
          await page.locator(".portrait-hero").waitFor();
          assert.equal(await page.locator(".island-renderer canvas").count(), 0);
        }
      }
      await page.close();
    }
    if (!captureOnly) {
      const startup = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
      let releaseScripts;
      const scriptsReady = new Promise(resolve => { releaseScripts = resolve; });
      const scripts = "**/_next/static/**/*.js";
      await startup.route(scripts, async route => { await scriptsReady; await route.continue(); });
      await startup.route("**/models/interactive-world/*.glb", route => route.abort());
      const fallbackDownloads = [];
      startup.on("request", request => {
        if (/\/images\/interactive-world\/island(?:-mobile)?\.webp$/.test(request.url())) fallbackDownloads.push(request.url());
      });
      try {
        await startup.goto(base, { waitUntil: "commit", timeout: 30000 });
        await startup.locator(".island-preloader").getByText("Loading the island…").waitFor();
        assert.equal(await startup.locator(".island-poster, .portrait-hero").count(), 0);
      } finally { releaseScripts(); }
      await startup.locator('.island[data-scene="ready"]').waitFor({ timeout: 60000 });
      assert.deepEqual(fallbackDownloads, []);
      const highCanvas = startup.locator('canvas[data-quality="high"]');
      await highCanvas.waitFor();
      assert.deepEqual(await highCanvas.evaluate(node => [node.width, node.height]), [1920, 1080]);
      await startup.locator('[data-destination="about"]').press("Enter");
      await startup.getByRole("dialog").getByRole("heading", { name: "About", exact: true }).waitFor();
      await startup.close();

      const unavailable = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await unavailable.addInitScript(() => {
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type, ...parameters) {
          return type.startsWith("webgl") ? null : getContext.call(this, type, ...parameters);
        };
      });
      await unavailable.goto(base);
      await unavailable.locator('.island[data-scene="poster"]').waitFor();
      const phonePoster = unavailable.locator(".island-poster img");
      await phonePoster.waitFor();
      await unavailable.waitForFunction(() => {
        const image = document.querySelector(".island-poster img");
        return image?.naturalWidth > 0 && image.currentSrc.endsWith("/island-mobile.webp");
      });
      await unavailable.locator('[data-destination="contact"]').tap();
      await unavailable.getByRole("dialog").getByRole("heading", { name: "Contact", exact: true }).waitFor();
      await unavailable.keyboard.press("Escape");
      await unavailable.getByRole("dialog").waitFor({ state: "hidden" });
      await unavailable.setViewportSize({ width: 667, height: 375 });
      await unavailable.waitForFunction(() => {
        const image = document.querySelector(".island-poster img");
        return image?.naturalWidth > 0 && image.currentSrc.endsWith("/island.webp");
      });
      await unavailable.locator('[data-destination="work"]').tap();
      await unavailable.getByRole("dialog").getByRole("heading", { name: "Work", exact: true }).waitFor();
      await unavailable.close();

      const reduced = await browser.newPage({ reducedMotion: "reduce" });
      await reduced.goto(base);
      await reduced.locator('.island[data-scene="ready"]').waitFor({ timeout: 60000 });
      await reduced.locator('[data-destination="about"]').press("Enter");
      await reduced.getByRole("dialog").getByRole("heading", { name: "About", exact: true }).waitFor({ timeout: 800 });
      await reduced.keyboard.press("Escape");
      await reduced.getByRole("dialog").waitFor({ state: "hidden" });
      await reduced.addStyleTag({ content: ".island-label {pointer-events:none!important}" });
      const reducedCanvas = reduced.locator('canvas[data-assets="5"][data-sailboat="ready"][data-terrain-maps="2"][data-architecture-maps="3"][data-architecture-props="2"]');
      await reducedCanvas.waitFor();
      const workSign = await reduced.locator('.island-label[data-destination="work"]').boundingBox();
      const beforeHover = await reducedCanvas.screenshot();
      await reduced.mouse.move(workSign.x + workSign.width / 2, workSign.y + workSign.height / 2);
      await reduced.waitForFunction(() => document.querySelector(".island-renderer canvas")?.style.cursor === "pointer");
      assert((await reducedCanvas.screenshot()).equals(beforeHover), "hover must leave the ground and road unchanged");
      for (const id of destinations) {
        const bounds = await reduced.locator(`.island-label[data-destination="${id}"]`).boundingBox();
        const x = bounds.x + bounds.width/2, y = bounds.y + bounds.height/2;
        await reduced.mouse.move(x, y);
        await reduced.waitForFunction(() => document.querySelector(".island-renderer canvas")?.style.cursor === "pointer");
        await reduced.mouse.click(x, y);
        await reduced.getByRole("dialog").waitFor();
        assert.equal(await reduced.locator(".island").getAttribute("data-selected"), id);
        await reduced.keyboard.press("Escape");
        await reduced.getByRole("dialog").waitFor({ state: "hidden" });
        await reduced.waitForFunction(id => document.activeElement?.dataset.destination === id, id);
        const restored = reduced.locator(`.island-label[data-destination="${id}"]`);
        assert.equal(await restored.evaluate(node => getComputedStyle(node, "::after").content), "none");
        assert.equal(await restored.locator("span").evaluate(node => getComputedStyle(node).opacity), "0");
        await reduced.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      }
      const homeSign = await reduced.locator('.island-label[data-destination="home"]').boundingBox();
      const viewport = reduced.viewportSize();
      // The separate HQ badge sits directly above the mounted Home sign.
      await reduced.mouse.click(homeSign.x + homeSign.width / 2, homeSign.y + homeSign.height / 2 - viewport.width * .022);
      await reduced.getByRole("dialog").waitFor({ timeout: 5000 });
      assert.equal(await reduced.locator(".island").getAttribute("data-selected"), "home");
      await reduced.close();
      const basic = await browser.newPage({ javaScriptEnabled: false });
      await basic.goto(base);
      await basic.locator(".island-poster img").waitFor();
      assert.equal(await basic.locator(".island-preloader").isVisible(), false);
      assert(await basic.locator(".island-poster img").evaluate(image => image.complete && image.naturalWidth > 0));
      await basic.locator('[data-destination="work"]').click();
      await basic.waitForURL("**/work/");
    }
    assert.deepEqual(errors, []);
    fs.writeFileSync(`${output}/interactive-world-metrics.json`, JSON.stringify({ browser: "Headless Edge", metrics }, null, 2) + "\n");
    console.log(JSON.stringify({ captureOnly, metrics }, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
