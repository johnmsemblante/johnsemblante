// Local browser QA; uses the caller's installed Playwright and Edge.
// node scripts/check-digital-hq-browser.cjs --playwright <path> [--url <url>] [--axe <path>] [--screens-only]
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const args = process.argv.slice(2), arg = name => args.includes(name) ? args[args.indexOf(name) + 1] : null;
if (!arg('--playwright')) throw Error('Supply --playwright <installed package path>.');
const { chromium } = require(path.resolve(arg('--playwright')));
const url = arg('--url') || 'http://127.0.0.1:3100', output = path.resolve(arg('--output') || 'tmp/digital-hq/browser'); fs.mkdirSync(output, { recursive: true });
const ts = require('typescript'), moduleCache = new Map();
function sceneModule(name) { if (moduleCache.has(name)) return moduleCache.get(name); const exports = {}; moduleCache.set(name,exports); const code=ts.transpileModule(fs.readFileSync('src/components/digital-hq/'+name+'.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;new Function('require','exports',code)(id=>id.startsWith('./')?sceneModule(id.slice(2)):require(id),exports);return exports; }
const report = { checks: [], errors: [], accessibility: [], resources: [] };
const passed = name => { report.checks.push(name); console.log('PASS ' + name); };
async function loaded(page) { page.on('response',response=>{if(response.status()>=400&&/\/(models|images)\/digital-hq\//.test(new URL(response.url()).pathname))report.errors.push('Failed scene asset: '+response.url());}); await page.goto(url, { waitUntil: 'domcontentloaded' }); await page.locator('.hq').waitFor(); await page.evaluate(() => document.fonts.ready); await page.waitForFunction(() => document.documentElement.dataset.homePresentation === 'interactive'); }
async function ready(page) { await page.waitForFunction(() => document.querySelector('.hq')?.dataset.live === 'true', null, { timeout: 60000 }); await page.waitForTimeout(args.includes('--settled-assets') ? 4500 : 1400); }
async function settledAnchor(page, locator) {
  let previous = await locator.evaluate(link => parseFloat(link.style.getPropertyValue('--hq-x'))), steady = 0;
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(200);
    const current = await locator.evaluate(link => parseFloat(link.style.getPropertyValue('--hq-x')));
    steady = Math.abs(current - previous) < .02 ? steady + 1 : 0; previous = current;
    if (steady >= 3) return current;
  }
  throw Error('Camera anchor did not settle before the parallax check');
}
async function screenshot(page, name) { await page.addStyleTag({ content: 'nextjs-portal{display:none}' }); await page.screenshot({ path: path.join(output, name + '.png') }); }
async function accessibility(page, label) { if (!arg('--axe')) return; await page.addScriptTag({ path: path.resolve(arg('--axe')) }); const result = await page.evaluate(() => window.axe.run({ include: [['.hq']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })); report.accessibility.push({ label, violations: result.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.target) })) }); }
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.HQ_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  try {
    for (const [width, height] of [[1920, 1080], [1440, 900], [768, 1024], [390, 844]]) {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: width < 760, hasTouch: width < 1100 });
      const page = await context.newPage(); page.on('pageerror', e => report.errors.push(e.message));
      await loaded(page); assert.equal(await page.getByRole('button', { name: 'Enter 3D workspace', exact: true }).count(), 0); await ready(page); assert.equal(await page.locator('.hq-canvas canvas').count(), 1); assert.equal(await page.locator('.hq-preview img').count(), 0); await screenshot(page, `${width}-live`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false); assert.equal(await page.locator('h1').count(), 1);
      await accessibility(page, String(width));
      const rectangles = await page.locator('.hq-hotspot').evaluateAll(nodes => nodes.map(n => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
      for (let i = 0; i < rectangles.length; i++) for (let j = i + 1; j < rectangles.length; j++) { const a = rectangles[i], b = rectangles[j]; assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${width}: overlapping labels ${i},${j}`); }
      if(width>=1100){const intro=await page.locator('.hq-intro').boundingBox();for(const a of rectangles)assert.ok(a.x+a.w<=intro.x||intro.x+intro.width<=a.x||a.y+a.h<=intro.y||intro.y+intro.height<=a.y,'destination must not cover the introduction');}
      passed(`${width}x${height}: automatic 3D, responsive layout, one H1, no overflow or overlapping labels`); await context.close();
    }
    if (args.includes('--screens-only')) return;
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addInitScript(() => {
      window.hqTest = { contexts: [], draws: 0, lost: 0 };
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) { const result = getContext.call(this, type, ...args); if (result && /^webgl/.test(type) && !window.hqTest.contexts.includes(result)) { window.hqTest.contexts.push(result); this.addEventListener('webglcontextlost', () => window.hqTest.lost++); } return result; };
      for (const method of ['drawElements', 'drawArrays']) { const original = WebGL2RenderingContext.prototype[method]; WebGL2RenderingContext.prototype[method] = function(...args) { window.hqTest.draws++; return original.apply(this, args); }; }
    });
    const page = await context.newPage();
    page.on('pageerror', e => report.errors.push(e.message)); const scripts = new Set(); page.on('request', r => { if (r.resourceType() === 'script') scripts.add(new URL(r.url()).pathname); });
    await loaded(page); assert.equal(await page.locator('.site-header,.site-footer').count(), 0); assert.equal(await page.locator('.hq-brand .wordmark').innerText(), 'js.'); assert.equal(await page.locator('.hq-hotspot[href]').count(), 8);
    passed('original wordmark, eight crawlable destinations, immersive shell and automatic renderer startup');
    await ready(page);
    report.journeys=[];
    for (const id of ['work', 'skills', 'ventures', 'blog', 'tools', 'arcade', 'contact', 'about']) {
      const journeyStart=Date.now(); const trigger = page.locator('.hq-hotspot-' + id); await trigger.waitFor({state:'visible'}); await trigger.focus(); await page.keyboard.press('Enter'); const dialog = page.locator('#hq-section-panel'); await dialog.waitFor({ state: 'visible' }); report.journeys.push({id,arrivalMs:Date.now()-journeyStart});await page.waitForTimeout(400);await screenshot(page,id+'-focused'); assert.ok(await dialog.locator('a[href]').count() > 0); await page.keyboard.press('Tab'); assert.equal(await page.evaluate(() => !!document.activeElement.closest('dialog')), true);
      if (id === 'work') { await screenshot(page, 'works-panel'); await accessibility(page, 'works panel'); }
      await page.keyboard.press('Escape'); await page.waitForFunction(id=>document.activeElement?.classList.contains('hq-hotspot-'+id),id); await page.waitForFunction(()=>document.querySelector('.hq')?.dataset.navigation==='idle');
    }
    passed('all eight sections open by keyboard, contain focus, Escape closes and restores focus');
    await page.getByRole('button', { name: 'How to explore Digital HQ' }).click(); await page.getByRole('heading', { name: 'A little look around.' }).waitFor(); assert.equal(await page.locator('.hq-help nav a').count(), 8); await page.keyboard.press('Escape'); passed('accessible help navigation guide');
    await page.waitForFunction(()=>document.querySelector('.hq')?.dataset.navigation==='idle');
    await page.locator('.hq-hotspot-work').focus(); await page.keyboard.press('Enter');
    await page.waitForFunction(()=>document.querySelector('.hq')?.dataset.navigation==='transitioning');
    assert.equal(await page.locator('#hq-section-panel').isVisible(),false,'panel waits for camera arrival');
    await page.locator('.hq-hotspot-blog').focus();await page.keyboard.press('Enter');await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.querySelector('.hq')?.dataset.navigation==='idle');assert.equal(await page.locator('#hq-section-panel').isVisible(),false);passed('rapid destination interruption and Escape cancel the journey before content');
    await ready(page); const liveScripts = new Set(scripts);
    report.resources = await page.evaluate(() => performance.getEntriesByType('resource').filter(r => r.name.startsWith(location.origin)).map(r => ({ url: new URL(r.name).pathname, bytes: r.decodedBodySize, type: r.initiatorType })));
    // The progressive poster is allowed to load before the live first frame.
    const hotspot = page.locator('.hq-hotspot-about');
    await page.mouse.move(-1, -1); await page.locator('.hq').focus(); await page.keyboard.press('Home');
    const neutralX = await settledAnchor(page, hotspot);
    await page.mouse.move(1380, 780);
    // The bounded .42-unit camera offset moves this anchor about .45 percentage
    // points. Three points tested residual section-camera motion, not parallax.
    await page.waitForFunction(x => Math.abs(parseFloat(document.querySelector('.hq-hotspot-about').style.getPropertyValue('--hq-x')) - x) > .20, neutralX);
    await page.mouse.move(-1, -1);
    await page.waitForFunction(x => Math.abs(parseFloat(document.querySelector('.hq-hotspot-about').style.getPropertyValue('--hq-x')) - x) < .12, neutralX);
    passed('mouse hover moves the camera without dragging and leaving recenters it');

    assert.ok(report.resources.some(resource=>/john-doodle-sketch-640\.avif$/.test(resource.url)),'framed portrait must load its local artwork');
    assert.ok(report.resources.every(resource=>!/john-seated|city-room-v1|city-exterior-v1/.test(resource.url)),'old avatar and city must not download');
    const sharp = require('sharp');
    await page.locator('.hq').focus(); await page.keyboard.press('Home'); await settledAnchor(page,hotspot);
    const windowClip={x:900,y:260,width:130,height:80};
    const windowBefore=await page.screenshot({clip:windowClip});
    await screenshot(page,'window-before-orbit');
    await page.mouse.move(1350,650);await settledAnchor(page,hotspot);
    const windowAfter=await page.screenshot({clip:windowClip});await screenshot(page,'window-after-orbit');
    const firstPixels=await sharp(windowBefore).removeAlpha().raw().toBuffer(),secondPixels=await sharp(windowAfter).removeAlpha().raw().toBuffer();
    let windowDifference=0;for(let i=0;i<firstPixels.length;i++)windowDifference+=Math.abs(firstPixels[i]-secondPixels[i]);
    assert.ok(windowDifference/firstPixels.length>2,'office wall pixels must respond to bounded head tilt');
    await page.mouse.move(-1,-1);await page.keyboard.press('Home');await settledAnchor(page,hotspot);
    passed('bounded head tilt moves the actual room view and Home restores neutral');
    const { PerspectiveCamera, Vector3 } = await import('three');
    const {studioOverview,studioRender,frameStudio}=sceneModule('render-config');
    const viewport = page.viewportSize(), pickingTarget = new Vector3(...studioOverview.target), pickingCamera = new PerspectiveCamera(studioRender.fov, viewport.width / viewport.height, .1, 100);
    pickingCamera.position.set(...studioOverview.position);frameStudio(viewport.width,viewport.height,pickingCamera.position,pickingTarget);pickingCamera.lookAt(pickingTarget);pickingCamera.updateMatrixWorld();
    const storagePoint = new Vector3(-6.60, 4.70, 1.90).project(pickingCamera);
    await page.mouse.click((storagePoint.x * .5 + .5) * viewport.width, (-storagePoint.y * .5 + .5) * viewport.height); await page.locator('#hq-section-panel').waitFor({ state: 'visible' }); assert.equal(await page.locator('#hq-section-panel h2').innerText(), 'My Works'); await page.keyboard.press('Escape'); passed('physical storage tower raycasting opens its Works panel');
    await page.mouse.move(-1,-1);await page.locator('.hq').focus();await page.keyboard.press('Home');await settledAnchor(page,hotspot);
    const portraitPoint=new Vector3(1.20,8.0,-5.0).project(pickingCamera);
    await page.mouse.click((portraitPoint.x*.5+.5)*viewport.width,(-portraitPoint.y*.5+.5)*viewport.height);await page.locator('#hq-section-panel').waitFor({state:'visible'});assert.equal(await page.locator('#hq-section-panel h2').innerText(),'About Me');await page.keyboard.press('Escape');passed('framed portrait opens About without loading an avatar');
    for (const name of ['Zoom in', 'Zoom out', 'Rotate left', 'Rotate right']) assert.equal(await page.getByRole('button', { name, exact: true }).count(), 0);
    await page.locator('.hq').focus(); await page.keyboard.press('+'); await page.keyboard.press('ArrowLeft'); await page.getByRole('button', { name: 'Reset camera', exact: true }).click();
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await page.waitForTimeout(150); const draws = await page.evaluate(() => window.hqTest.draws); await page.waitForTimeout(200); assert.equal(await page.evaluate(() => window.hqTest.draws), draws); await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); passed('hidden-tab rendering pauses');
    await page.getByRole('button', { name: 'Classic', exact: true }).click(); await page.locator('.portrait-hero').waitFor(); await page.waitForTimeout(700); assert.ok(await page.evaluate(() => window.hqTest.lost) >= 1); assert.equal(await page.locator('.hq-canvas canvas').count(), 0); assert.equal(await page.locator('h1').count(), 1); assert.equal(await page.locator('.site-header,.site-footer').count(), 2); await screenshot(page, 'classic');
    scripts.clear(); await page.reload({ waitUntil: 'domcontentloaded' }); await page.locator('.portrait-hero').waitFor(); await page.waitForTimeout(1500); assert.equal(await page.locator('.hq').count(), 0);
    const rendererChunks = [...liveScripts].filter(script => !scripts.has(script) && script.includes('/_next/')); assert.ok(rendererChunks.length > 0);
    const coreChunks = [...liveScripts].filter(script => { const file = path.resolve('out', '.' + script); return script.startsWith('/_next/') && fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes('THREE.WebGLRenderer'); });
    if (!arg('--url')) { assert.ok(coreChunks.length > 0, 'live visit requested the Three.js renderer'); assert.ok(coreChunks.every(script => !scripts.has(script)), 'remembered Classic must skip the renderer core'); }
    passed('Classic persistence, original homepage shell, one H1 and unloaded scene');
    await page.getByRole('button', { name: 'Interactive', exact: true }).click(); await page.locator('.hq').waitFor(); await ready(page); assert.equal(await page.locator('.hq-canvas canvas').count(), 1); passed('repeat mode switching creates one canvas');
    await page.evaluate(() => document.querySelector('.hq-canvas canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()); await page.waitForFunction(() => document.querySelector('.hq')?.dataset.live === 'false'); await page.locator('.hq-hotspot-contact').click(); await page.locator('#hq-section-panel').waitFor({ state: 'visible' }); await page.keyboard.press('Escape'); passed('context loss falls back to usable HTML navigation');
    await context.close();
    const fallback = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } }); const fallbackPage = await fallback.newPage();
    await fallbackPage.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(type, ...args) { return /^webgl/.test(type) ? null : original.call(this, type, ...args); }; });
    await loaded(fallbackPage); await fallbackPage.waitForFunction(() => document.querySelector('.hq-status')?.textContent.includes('Preview mode'), null, {timeout:30000}); await fallbackPage.locator('.hq-preview img').evaluate(img => img.decode()); await fallbackPage.locator('.hq-hotspot-work').click(); await fallbackPage.locator('#hq-section-panel').waitFor({ state: 'visible' }); passed('unsupported WebGL and reduced motion retain functional content navigation'); await fallback.close();
    const about = await browser.newContext(); const aboutPage = await about.newPage(), aboutScripts = []; aboutPage.on('request', r => { if (r.resourceType() === 'script') aboutScripts.push(new URL(r.url()).pathname); }); await aboutPage.goto(url + '/about/', { waitUntil: 'domcontentloaded' }); await aboutPage.locator('.site-header').waitFor(); await aboutPage.waitForTimeout(1000); assert.ok(rendererChunks.every(script => !aboutScripts.includes(script))); passed('fresh internal route does not request Digital HQ renderer'); await about.close();
    const pending = await browser.newContext({viewport:{width:1440,height:900}}); const pendingPage = await pending.newPage();
    let releasePortrait;const portraitPaused=new Promise(resolve=>{releasePortrait=resolve;});
    await pendingPage.route(/john-doodle-sketch-640\.avif$/,async route=>{await portraitPaused;await route.continue().catch(()=>{});});
    pendingPage.on('pageerror', e => report.errors.push(e.message)); await loaded(pendingPage);
    await pendingPage.waitForFunction(() => !!document.querySelector('.hq-canvas canvas') && document.querySelector('.hq')?.dataset.live === 'false');
    await pendingPage.getByRole('button',{name:'Classic',exact:true}).click(); await pendingPage.locator('.portrait-hero').waitFor(); releasePortrait(); await pendingPage.waitForTimeout(1000); assert.equal(await pendingPage.locator('.hq-canvas canvas').count(),0); await pending.close(); passed('switching to Classic cancels pending scene construction and shader warmup');
    assert.deepEqual(report.errors, []);
    for (const result of report.accessibility) assert.deepEqual(result.violations, [], result.label + ': accessibility violations');
  } finally { fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(report, null, 2)); await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
