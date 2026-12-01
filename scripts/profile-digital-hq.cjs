// Controlled local browser comparison, not physical-device or field FPS.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const args=process.argv.slice(2),arg=n=>args.includes(n)?args[args.indexOf(n)+1]:null;
const {chromium}=require(path.resolve(arg('--playwright')||'tmp/qr-test-tools/node_modules/playwright'));
const output=arg('--output')||'tmp/digital-hq/performance',url=arg('--url')||'http://127.0.0.1:3100';fs.mkdirSync(output,{recursive:true});
const report={environment:`Headless Edge, 1440x900, DPR 1, ${arg('--quality')||'Auto'}. Local controlled comparison; no physical-device or field FPS claim.`,phases:{},errors:[]};
function percentile(values,p){const sorted=values.slice().sort((a,b)=>a-b);return sorted[Math.min(sorted.length-1,Math.floor(sorted.length*p))]??0;}
(async()=>{const browser=await chromium.launch({executablePath:process.env.HQ_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});page.on('pageerror',e=>report.errors.push(e.message));
 await page.addInitScript(()=>{window.hqCost={draws:0,triangles:0,frames:[],recording:false};const proto=WebGL2RenderingContext.prototype;
  for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const original=proto[name];proto[name]=function(...args){const s=window.hqCost;s.draws++;if(args[0]===this.TRIANGLES){const count=name.startsWith('drawElements')?args[1]:args[2],instances=name.endsWith('Instanced')?args.at(-1):1;s.triangles+=count/3*instances;}return original.apply(this,args);};}
 });
 await page.goto(url);await page.waitForFunction(()=>document.querySelector('.hq')?.dataset.live==='true',null,{timeout:90000});if(arg('--quality'))await page.getByLabel('Scene quality').selectOption(arg('--quality'));await page.waitForTimeout(3500);await page.mouse.move(-1,-1);
 // Tier changes can still be loading/compiling props after a fixed delay.
 // Keep that real warmup cost separate from the settled interaction sample.
 const warmupStart=Date.now();let lastDraws=-1,quietSince=Date.now();
 for(;;){const draws=await page.evaluate(()=>window.hqCost.draws);if(draws!==lastDraws){lastDraws=draws;quietSince=Date.now();}if(Date.now()-quietSince>=2000)break;if(Date.now()-warmupStart>60000)throw Error('Scene did not settle before profiling');await page.waitForTimeout(250);}
 report.preparation={fixedDelayMs:3500,additionalSettlingMs:Date.now()-warmupStart,requiredQuietMs:2000,drawsBeforeSampling:lastDraws};
 const cdp=await page.context().newCDPSession(page);await cdp.send('Performance.enable');
 const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
 async function phase(name,action){const tierBefore=await page.locator('.hq').getAttribute('data-quality');const before=await metrics();const started=Date.now();await page.evaluate(()=>{Object.assign(window.hqCost,{draws:0,triangles:0,frames:[],recording:true});let previous=performance.now();function frame(now){if(!window.hqCost.recording)return;window.hqCost.frames.push(now-previous);previous=now;requestAnimationFrame(frame);}requestAnimationFrame(frame);});
  await action();const raw=await page.evaluate(()=>{window.hqCost.recording=false;return window.hqCost;});const after=await metrics();report.phases[name]={tierBefore,tierAfter:await page.locator('.hq').getAttribute('data-quality'),elapsedMs:Date.now()-started,drawCalls:raw.draws,submittedTriangles:raw.triangles,animationFrameSamples:raw.frames.length,rafIntervalP50Ms:percentile(raw.frames,.5),rafIntervalP95Ms:percentile(raw.frames,.95),layoutCount:after.LayoutCount-before.LayoutCount,layoutMs:1000*(after.LayoutDuration-before.LayoutDuration),recalcStyleCount:after.RecalcStyleCount-before.RecalcStyleCount,scriptMs:1000*(after.ScriptDuration-before.ScriptDuration),taskMs:1000*(after.TaskDuration-before.TaskDuration)};
 }
 await phase('idle',()=>page.waitForTimeout(1600));
 await phase('mouseTilt',async()=>{for(const [x,y]of [[450,380],[1100,420],[450,650],[1100,650],[700,350],[950,500]]){await page.mouse.move(x,y,{steps:12});await page.waitForTimeout(100);}await page.mouse.move(-1,-1);await page.waitForTimeout(750);});
 await phase('travelToVentures',async()=>{await page.locator('.hq-hotspot-ventures').focus();await page.keyboard.press('Enter');await page.locator('#hq-section-panel').waitFor({state:'visible'});});
 await phase('returnToOverview',async()=>{await page.keyboard.press('Escape');await page.waitForFunction(()=>document.querySelector('.hq')?.dataset.navigation==='idle');await page.waitForTimeout(200);});
 await page.mouse.move(-1,-1);await page.waitForTimeout(900);await page.screenshot({path:path.join(output,'1440-live.png')});assert.deepEqual(report.errors,[]);console.log(JSON.stringify(report,null,2));
}finally{fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
