// Observe real WebGL view/projection uniforms; no application test hooks.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),T=require('three');
const args=process.argv.slice(2),arg=n=>args.includes(n)?args[args.indexOf(n)+1]:null;
const {chromium}=require(path.resolve(arg('--playwright')||'tmp/qr-test-tools/node_modules/playwright'));
const url=arg('--url')||'http://localhost:3000',output=arg('--output')||'tmp/digital-hq/v3-controls';fs.mkdirSync(output,{recursive:true});
const report={checks:[],errors:[],samples:[]},pass=n=>{report.checks.push(n);console.log('PASS '+n)};
async function view(page){return page.evaluate(()=>({view:window.hqViewMatrix,projection:window.hqProjectionMatrix}));}
const diff=(a,b)=>Math.max(...a.map((n,i)=>Math.abs(n-b[i])));
async function stable(page,before,tolerance=.0002){await page.waitForTimeout(720);const after=await view(page);assert.ok(diff(before.view,after.view)<tolerance,'view must stay stable');assert.ok(diff(before.projection,after.projection)<tolerance,'FOV must stay stable');}
async function open(browser,options={}){
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',...options});
 await context.addInitScript(()=>{
  window.hqUniformNames=[];const names=new WeakMap(),p=WebGL2RenderingContext.prototype,find=p.getUniformLocation,upload=p.uniformMatrix4fv;
  p.getUniformLocation=function(program,name){const result=find.call(this,program,name);if(result){names.set(result,name);window.hqUniformNames.push(name);}return result;};
  p.uniformMatrix4fv=function(location,transpose,values,...rest){const name=names.get(location);if(name==='viewMatrix')window.hqViewMatrix=Array.from(values);if(name==='projectionMatrix')window.hqProjectionMatrix=Array.from(values);return upload.call(this,location,transpose,values,...rest)};
 });
 const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));await page.goto(url);
 try{await page.waitForFunction(()=>document.querySelector('.hq')?.dataset.live==='true'&&window.hqViewMatrix&&window.hqProjectionMatrix,null,{timeout:35000});}catch(e){console.error(await page.evaluate(()=>({live:document.querySelector('.hq')?.dataset.live,status:document.querySelector('.hq-status')?.textContent,names:[...new Set(window.hqUniformNames)],view:window.hqViewMatrix,projection:window.hqProjectionMatrix})));throw e;}await page.waitForTimeout(1200);return {context,page};
}
async function wheel(page,init){return page.locator('.hq-canvas canvas').evaluate((el,init)=>{const event=new WheelEvent('wheel',{bubbles:true,cancelable:true,...init});el.dispatchEvent(event);return event.defaultPrevented},init)}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HQ_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
  const {context,page}=await open(browser);await page.mouse.move(720,450);const base=await view(page);
  for(const init of [{deltaY:-700},{deltaY:3},{deltaY:-1,deltaMode:1},{deltaY:-.1,deltaMode:2},{deltaY:-10,ctrlKey:true}])assert.equal(await wheel(page,init),false);
  await stable(page,base);pass('wheel, trackpad and Ctrl+wheel do not zoom the camera or prevent browser zoom');
  await page.mouse.move(750,400);await page.mouse.down();await page.mouse.move(1050,520,{steps:12});await page.mouse.up();await stable(page,base);pass('mouse drag does not pan, rotate or zoom');
  await page.locator('.hq').focus();for(const key of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='])await page.keyboard.press(key);await stable(page,base);pass('arrow and +/- keys do not manipulate the camera');
  const grid=await page.locator('.hq-hotspot').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));assert.equal(grid.length,8);
  await page.locator('.hq-hotspot-blog').focus();await page.keyboard.press('Enter');await page.locator('#hq-section-panel').waitFor({state:'visible'});await page.waitForTimeout(500);const focused=await view(page);
  const drawer=page.locator('#hq-section-panel');await drawer.hover();await page.mouse.wheel(0,500);await page.waitForTimeout(300);assert.ok(await drawer.evaluate(el=>el.scrollTop)>0);await stable(page,focused);pass('focused camera is stable while its content drawer scrolls normally');
  await page.keyboard.press('Escape');await page.waitForFunction(()=>document.querySelector('.hq')?.dataset.navigation==='idle');await page.mouse.move(-1,-1);await page.waitForTimeout(300);await stable(page,base);pass('cinematic return restores the canonical stable camera');
  for(const tier of ['ultra','high','medium','low','auto']){await page.getByLabel('Scene quality').selectOption(tier);await page.waitForTimeout(600);await stable(page,base,.001);assert.equal(await page.locator('.hq-canvas canvas').count(),1)}pass('all quality presets retain the same camera and functional canvas');
  await context.close();
  const normal=await open(browser,{reducedMotion:'no-preference'}),p=normal.page;await p.mouse.move(-1,-1);await p.waitForTimeout(750);const neutral=await view(p),neutralWorld=new T.Matrix4().fromArray(neutral.view).invert(),neutralPose=new T.Quaternion().setFromRotationMatrix(neutralWorld),neutralPosition=new T.Vector3().setFromMatrixPosition(neutralWorld);
  for(const [x,y]of [[60,400],[1380,400],[720,170],[720,780],[70,740],[1370,740]]){
   await p.mouse.move(x,y);await p.waitForTimeout(720);const now=await view(p),world=new T.Matrix4().fromArray(now.view).invert(),pose=new T.Quaternion().setFromRotationMatrix(world),position=new T.Vector3().setFromMatrixPosition(world),angle=pose.angleTo(neutralPose);
   assert.ok(angle>.006&&angle<.10,'bounded natural head turn');assert.ok(position.distanceTo(neutralPosition)<.001,'camera position remains fixed');assert.ok(Math.abs(world.elements[1])<.00001,'no roll');assert.ok(diff(neutral.projection,now.projection)<.00001,'no FOV change');
   const labels=await p.locator('.hq-hotspot').evaluateAll(nodes=>nodes.map(n=>({visible:getComputedStyle(n).visibility!=='hidden',...n.getBoundingClientRect().toJSON()})));
   for(let i=0;i<labels.length;i++){const a=labels[i];assert.ok(a.visible&&a.x>=0&&a.x+a.width<=p.viewportSize().width+1,'readable in-range label');for(let j=i+1;j<labels.length;j++){const b=labels[j];assert.ok(a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height<=b.y||b.y+b.height<=a.y,'labels do not overlap at tilt bounds')}}
   report.samples.push({x,y,angleDegrees:T.MathUtils.radToDeg(angle),positionDrift:position.distanceTo(neutralPosition)});
  }
  pass('bounded mouse tilt rotates only the camera with stable horizon, FOV and projected labels');
  await p.mouse.move(-1,-1);await p.waitForTimeout(700);assert.ok(diff(neutral.view,(await view(p)).view)<.002);pass('pointer exit restores neutral within 700ms');
  await p.mouse.move(1280,600);await p.waitForTimeout(500);await p.locator('.hq-hotspot-ventures').focus();await p.keyboard.press('Enter');await p.locator('#hq-section-panel').waitFor({state:'visible'});await p.waitForTimeout(500);const at=await view(p);await p.mouse.move(300,200);await stable(p,at);
  assert.ok((await p.locator('#hq-section-panel').innerText()).includes('Golden Travel'));await p.keyboard.press('Escape');await p.waitForFunction(()=>document.querySelector('.hq')?.dataset.navigation==='idle');await p.mouse.move(-1,-1);await p.waitForTimeout(720);await stable(p,neutral,.002);pass('tilt hands off to Ventures travel and returns without a competing controller');
  await p.mouse.move(1200,600);await p.waitForTimeout(720);assert.ok(diff(neutral.view,(await view(p)).view)>.002);pass('mouse tracking resumes after cinematic return');await normal.context.close();
  const phone=await open(browser,{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});const phoneBase=await view(phone.page);await phone.page.mouse.move(30,400);await phone.page.mouse.wheel(0,-400);await stable(phone.page,phoneBase);pass('touch-size viewport keeps a stable camera and accessible destinations');await phone.context.close();
  assert.deepEqual(report.errors,[]);
 }finally{fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
