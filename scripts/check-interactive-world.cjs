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
const output = "docs/review";
const posters = "public/images/interactive-world";
const destinations = ["home", "work", "about", "ventures", "blog", "contact"];
const errors = [];
const metrics = {};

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
    for (const device of [{ name: "desktop", width: 1440, height: 900 }, { name: "mobile", width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport: device, deviceScaleFactor: 1, isMobile: device.name === "mobile", hasTouch: device.name === "mobile" });
      page.on("pageerror", error => errors.push(error.message));
      page.on("console", message => { if (/THREE\..*(Shader Error|Computed radius is NaN)|GLTFLoader.*Error/i.test(message.text())) errors.push(message.text()); });
      const start = Date.now();
      await page.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 });
      await page.locator('.island[data-scene="ready"]').waitFor({ timeout: 60000 });
      console.log("Ready", device.name);
      const readyMs = Date.now() - start;
      await page.addStyleTag({ content: "nextjs-portal,.portfolio-cursor-ring{display:none!important}" });
      await page.getByRole("button", { name: "Pause animation" }).click();
      await page.mouse.move(0, 0);
      await page.waitForFunction(() => getComputedStyle(document.querySelector(".island-renderer")).opacity === "1");
      const stage = await page.locator(".island-stage").boundingBox();
      assert.deepEqual([stage.x, stage.y, stage.width, stage.height], [0, 0, device.width, device.height]);
      assert.match(await page.locator(".island-copyright").innerText(), /^\u00a9 \d{4} John Semblante$/);
      const toggle = await page.getByRole("group", { name: "Homepage presentation" }).boundingBox();
      assert(toggle.x > device.width / 2 && toggle.y < 50);
      const canvas = page.locator(".island-renderer canvas");
      await page.locator('.island-renderer canvas[data-assets="5"]').waitFor({ timeout: 30000 });
      const labels = page.locator(".island-label");
      assert.deepEqual(await labels.evaluateAll(nodes => nodes.map(node => node.dataset.destination)), destinations);
      const layout = await labels.evaluateAll(nodes => nodes.map(node => {
        const rect = node.getBoundingClientRect();
        return { id: node.dataset.destination, x: rect.x, y: rect.y, width: rect.width, height: rect.height, left: node.style.getPropertyValue("--live-x"), top: node.style.getPropertyValue("--live-y") };
      }));
      for (let i = 0; i < layout.length; i++) {
        const a = layout[i];
        assert(a.x >= 0 && a.x + a.width <= device.width);
        for (const b of layout.slice(i + 1)) assert(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y, `${a.id} collides with ${b.id}`);
      }
      const performance = await canvas.evaluate(node => ({ draws: Number(node.dataset.drawCalls), triangles: Number(node.dataset.triangles), width: node.width, height: node.height, quality: node.dataset.quality }));
      assert(performance.draws > 0 && performance.triangles > 0);
      metrics[device.name] = { readyMs, ...performance, anchors: Object.fromEntries(layout.map(({ id, left, top }) => [id, [left, top]])) };
      await screenshot(page.locator(".island"), `${output}/interactive-world-${device.name}.webp`);
      if (update) {
        const chrome = await page.addStyleTag({ content: ".island-header,.island-controls,.island-labels {visibility:hidden!important}" });
        await screenshot(canvas, `${posters}/island${device.name === "mobile" ? "-mobile" : ""}.webp`);
        await chrome.evaluate(node => node.remove());
      }
      if (!captureOnly) {
        for (const id of device.name === "mobile" ? ["contact"] : destinations) {
          const link = page.locator(`.island-label[data-destination="${id}"]`);
          if (device.name === "mobile") await link.tap();
          else { await link.focus(); await link.press("Enter"); }
          await page.getByRole("dialog").waitFor();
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
            assert.equal(await page.getByRole("dialog").getByRole("link", { name: /Online tools/ }).getAttribute("href"), "/tools/");
            assert.equal(await page.getByRole("dialog").getByRole("link", { name: /Neon Dash/ }).getAttribute("href"), "/games/neon-dash/");
          }
          if (device.name === "desktop") {
            const style = await page.addStyleTag({ content: ".island-dialog[open], .island-dialog::backdrop, .island-labels, .island-header, .island-controls {opacity:0!important}" });
            await screenshot(canvas, `${output}/interactive-world-${id}.webp`);
            await style.evaluate(node => node.remove());
          }
          await page.keyboard.press("Escape");
          await page.getByRole("dialog").waitFor({ state: "hidden" });
          await page.waitForFunction(id => document.activeElement?.dataset.destination === id, id);
        }
        if (device.name === "desktop") {
          const quality = page.getByRole("combobox", { name: "Scene quality" });
          await quality.selectOption("high");
          await page.locator('canvas[data-quality="high"]').waitFor();
          await quality.selectOption("low");
          await page.locator('canvas[data-quality="low"]').waitFor();
          await quality.selectOption("auto");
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
          await page.locator('[data-destination="work"]').press("Enter");
          await page.getByRole("dialog").getByRole("heading", { name: "Work" }).waitFor();
          await page.keyboard.press("Escape");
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
      const reduced = await browser.newPage({ reducedMotion: "reduce" });
      await reduced.goto(base);
      await reduced.locator('.island[data-scene="ready"]').waitFor({ timeout: 60000 });
      await reduced.locator('[data-destination="about"]').press("Enter");
      await reduced.getByRole("dialog").getByRole("heading", { name: "About", exact: true }).waitFor({ timeout: 800 });
      await reduced.close();
      const basic = await browser.newPage({ javaScriptEnabled: false });
      await basic.goto(base);
      await basic.locator(".island-poster img").waitFor();
      assert(await basic.locator(".island-poster img").evaluate(image => image.complete && image.naturalWidth > 0));
      await basic.locator('[data-destination="work"]').click();
      await basic.waitForURL("**/work/");
    }
    assert.deepEqual(errors, []);
    fs.writeFileSync(`${output}/interactive-world-metrics.json`, JSON.stringify({ browser: "Headless Edge", metrics }, null, 2) + "\n");
    console.log(JSON.stringify({ captureOnly, metrics }, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
