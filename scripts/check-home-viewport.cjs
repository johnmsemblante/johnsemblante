const fs=require('node:fs');
const {chromium}=require(process.env.PORTFOLIO_PLAYWRIGHT_MODULE || 'playwright');
const origin=process.env.PORTFOLIO_VIEWPORT_ORIGIN || 'http://127.0.0.1:3000';
if(!['localhost','127.0.0.1'].includes(new URL(origin).hostname))throw Error('Use a loopback preview, never production');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.PORTFOLIO_TEST_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
  try {
    const page=await browser.newPage();
    const results=[];
    for(const [width,height] of [[1366,768],[1440,900],[320,568],[390,844],[768,1024],[844,390],[720,450],[160,284]]) {
      await page.setViewportSize({width,height});
      await page.goto(origin+'/',{waitUntil:'networkidle',timeout:45000});
      await page.evaluate(()=>document.fonts.ready);
      async function inspect(stress){
        if(stress)await page.evaluate(()=>{
          const title=document.querySelector('#home-hero-title');title.textContent='Long saved name with additional words '.repeat(20);
          const copy=title.parentElement;copy.querySelector('p:last-of-type').textContent='Long saved introduction '.repeat(200);
          const headline=copy.querySelector('p:nth-of-type(2)');headline.textContent='Very long saved headline '.repeat(100);
          const notice=document.createElement('p');notice.className='home-refresh-notice';notice.setAttribute('role','status');const label=document.createElement('span');label.textContent='Page updates unavailable. Showing the last copy.';notice.setAttribute('aria-label','Page updates unavailable');notice.append(label);
          const button=document.createElement('button');button.textContent='Try again';notice.append(button);document.querySelector('.home-screen-content').prepend(notice);
        });
        const result=await page.evaluate(()=>{
          const viewport={width:innerWidth,height:innerHeight};const root=document.scrollingElement;
          const visible=el=>{const style=getComputedStyle(el);return el.getClientRects().length&&style.visibility!=='hidden'&&style.display!=='none'};
          const rect=el=>{const r=el.getBoundingClientRect();return {id:el.id||el.getAttribute('aria-label')||el.textContent.trim().slice(0,25),x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
          const controls=[...document.querySelectorAll('a[href],button:not([disabled])')].filter(el=>visible(el)&&!el.classList.contains('skip-link')).map(rect);
          const outside=controls.filter(r=>r.x< -1||r.y< -1||r.right>viewport.width+1||r.bottom>viewport.height+1);
          const apps=[...document.querySelectorAll('[id^="home-launcher-"]')].filter(visible).map(rect);
          const smallApps=apps.filter(r=>r.width<43||r.height<43);
          const overlaps=[];for(let i=0;i<controls.length;i++)for(let j=i+1;j<controls.length;j++){const a=controls[i],b=controls[j];const w=Math.min(a.right,b.right)-Math.max(a.x,b.x),h=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y);if(w>2&&h>2)overlaps.push([a.id,b.id]);}
          return {viewport,scrollWidth:root.scrollWidth,scrollHeight:root.scrollHeight,clientWidth:root.clientWidth,clientHeight:root.clientHeight,apps:apps.length,outside,smallApps,overlaps,legacy:!!document.querySelector('.home-works,.home-directory,.home-notes,.page-image-gallery,footer')};
        });
        result.stress=stress;result.pass=result.scrollWidth<=result.clientWidth+1&&result.scrollHeight<=result.clientHeight+1&&result.apps===6&&!result.outside.length&&!result.smallApps.length&&!result.overlaps.length&&!result.legacy;
        results.push(result);console.log(JSON.stringify(result));
      }
      await inspect(false);
      if(width===1366||width===320)await page.screenshot({path:`tmp/ios-phase3a-${width}.png`});
      await inspect(true);
    }
    await page.setViewportSize({width:1000,height:700});
    const routes=[];
    for(const path of ['/about/','/blog/ai-assistants-sub-agents-development-workflow/','/tools/qr-code-generator/','/contact/','/adminauth/']){
      await page.goto(origin+path,{waitUntil:'domcontentloaded'});
      routes.push(await page.evaluate(()=>({path:location.pathname,homePresent:!!document.querySelector('.home-screen-content'),htmlOverflow:getComputedStyle(document.documentElement).overflow,bodyOverflow:getComputedStyle(document.body).overflow})));
    }

    await page.goto(origin+'/',{waitUntil:'networkidle'});
    await page.locator('#home-launcher-work').click();await page.waitForURL('**/work/');
    const workUnlocked=await page.evaluate(()=>getComputedStyle(document.documentElement).overflow!=='clip');
    await page.goBack({waitUntil:'networkidle'});await page.locator('#home-launcher-work').waitFor();
    const backHome=await page.evaluate(()=>({home:!!document.querySelector('.home-screen-content'),scrollY,scrollHeight:document.scrollingElement.scrollHeight,height:innerHeight}));
    await page.goForward({waitUntil:'domcontentloaded'});
    const forwardWork=await page.evaluate(()=>location.pathname==='/work/'&&getComputedStyle(document.documentElement).overflow!=='clip');
    await page.goto(origin+'/blog/ai-assistants-sub-agents-development-workflow/',{waitUntil:'networkidle'});await page.evaluate(()=>scrollTo(0,200));
    const articleScrolls=await page.evaluate(()=>scrollY>0);
    await page.emulateMedia({colorScheme:'dark'});await page.setViewportSize({width:1440,height:900});await page.goto(origin+'/',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
    const darkMode=await page.evaluate(()=>document.documentElement.dataset.theme==='dark');await page.screenshot({path:'tmp/ios-phase3a-dark.png'});
    const navigation={workUnlocked,backHome,forwardWork,articleScrolls,darkMode};
    if(!workUnlocked||!backHome.home||backHome.scrollY||backHome.scrollHeight>backHome.height+1||!forwardWork||!articleScrolls||!darkMode)process.exitCode=1;
    console.log(JSON.stringify({navigation}));
    fs.writeFileSync('tmp/ios-phase3a-viewport-results.json',JSON.stringify({results,routes,navigation},null,2));
    if(results.some(r=>!r.pass)||routes.some(r=>r.homePresent||['hidden','clip'].includes(r.htmlOverflow)||['hidden','clip'].includes(r.bodyOverflow)))process.exitCode=1;
  }finally{await browser.close();}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
