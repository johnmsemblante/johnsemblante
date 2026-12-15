const fs=require('node:fs');
const {chromium}=require(process.env.PORTFOLIO_PLAYWRIGHT_MODULE || 'playwright');
const origin=process.env.PORTFOLIO_VIEWPORT_ORIGIN || 'http://127.0.0.1:3000';
if(!['localhost','127.0.0.1'].includes(new URL(origin).hostname))throw Error('Use a loopback preview, never production');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.PORTFOLIO_TEST_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
  try {
    const page=await browser.newPage();
    // Keep network timing from changing layout halfway through a measurement.
    // Stub public reader GETs and deny SDK streams so real page error feedback
    // settles before measurement. Local HTML/assets and routing stay real.
    await page.route('https://firestore.googleapis.com/**',route=>{
      const path=new URL(route.request().url()).pathname;
      if(route.request().method()==='GET'&&/\/documents\/pages\//.test(path))return route.fulfill({status:404,contentType:'application/json',body:'{}'});
      if(route.request().method()==='GET'&&/\/documents\/(publicWorks|publicVentures)$/.test(path))return route.fulfill({status:200,contentType:'application/json',body:'{"documents":[]}'});
      return route.fulfill({status:403,contentType:'application/json',body:'{"error":{"code":403,"message":"Local viewport failure fixture","status":"PERMISSION_DENIED"}}'});
    });
    const addRefreshFixture=()=>page.evaluate(()=>{
      for(const id of ['home-featured-title','home-directory-title']){
        const heading=document.getElementById(id).parentElement;
        if(!heading.parentElement.querySelector('[data-refresh-fixture]')){
          const notice=document.createElement('p');
          notice.setAttribute('data-refresh-fixture','');notice.setAttribute('role','status');notice.textContent=id==='home-featured-title'?'Showing saved work.':'Showing saved ventures.';
          notice.style.cssText='font-size:10px;line-height:1.3;margin:0;flex:none';heading.after(notice);
        }
      }
    });
    const results=[];
    for(const [width,height] of [[1366,768],[768,768],[1366,620],[1100,640],[1280,720],[1440,900],[320,568],[390,844],[768,1024],[844,390],[720,450],[160,284]]) {
      await page.setViewportSize({width,height});
      await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:45000});
      await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>!document.querySelector('button[aria-label="Next home screen page"]')?.disabled);await page.waitForSelector('.home-refresh-notice',{state:'attached',timeout:15000});
      async function inspect(stress){
        if(stress)await addRefreshFixture();
        if(stress)await page.evaluate(()=>{
          const title=document.querySelector('#home-hero-title');title.textContent='Long saved name with additional words '.repeat(20);
          const copy=title.parentElement;copy.querySelector('p:last-of-type').textContent='Long saved introduction '.repeat(200);
          const headline=copy.querySelector('p:nth-of-type(2)');headline.textContent='Very long saved headline '.repeat(100);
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
          const needsIntroPage = innerWidth <= 599 && innerHeight <= 480;
          const heroVisible = ['#home-hero-work','#home-hero-contact','#home-hero-title ~ p:last-of-type'].every(selector => visible(document.querySelector(selector)));
          return {viewport,introAccessible:needsIntroPage || heroVisible,scrollWidth:root.scrollWidth,scrollHeight:root.scrollHeight,clientWidth:root.clientWidth,clientHeight:root.clientHeight,apps:apps.length,outside,smallApps,overlaps,legacy:!!document.querySelector('.home-works,.home-directory,.home-notes,.page-image-gallery,footer')};
        });
        result.stress=stress;result.pass=result.introAccessible&&result.scrollWidth<=result.clientWidth+1&&result.scrollHeight<=result.clientHeight+1&&result.apps===6&&!result.outside.length&&!result.smallApps.length&&!result.overlaps.length&&!result.legacy;
        results.push(result);console.log(JSON.stringify(result));
      }
      await inspect(false);
      if((width===1366&&height===768)||width===320)await page.screenshot({path:`tmp/ios-current-${width}.png`});
      await inspect(true);
    }

    const phonePages=[];
    for(const [width,height] of [[320,568],[390,799],[390,800],[390,844],[844,390],[160,284]]) {
      await page.setViewportSize({width,height});await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>!document.querySelector('button[aria-label="Next home screen page"]')?.disabled);await page.waitForSelector('.home-refresh-notice',{state:'attached',timeout:15000});
      await addRefreshFixture();
      const tallPhone = width < 768 && height >= 800;
      const visibleCards = page.locator('a[id^=home-card-]:visible');
      if(await visibleCards.count() !== (tallPhone ? 3 : 0)) throw Error('Unexpected widget visibility on initial phone screen');
      for(const name of (tallPhone ? ['work','directory'] : ['updates','work','directory', ...(width <= 599 && height <= 480 ? ['intro'] : [])])) {
        await page.getByRole('button',{name:'Next home screen page',exact:true}).click();
        await page.waitForFunction(expected=>document.querySelector('[data-home-screen-page]')?.dataset.homeScreenPage===expected,name,{timeout:8000});
        const r=await page.evaluate(()=>{
          const root=document.scrollingElement;const visible=el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
          const controls=[...document.querySelectorAll('a[href],button:not([disabled])')].filter(el=>visible(el)&&!el.classList.contains('skip-link')).map(el=>{const r=el.getBoundingClientRect();return {id:el.id||el.getAttribute('aria-label')||el.textContent.trim().slice(0,24),left:r.left,top:r.top,right:r.right,bottom:r.bottom}});
          const outside=controls.filter(r=>r.left< -1||r.top< -1||r.right>innerWidth+1||r.bottom>innerHeight+1);const overlaps=[];
          for(let i=0;i<controls.length;i++)for(let j=i+1;j<controls.length;j++){const a=controls[i],b=controls[j];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)overlaps.push([a.id,b.id]);}
          const cards = [...document.querySelectorAll('a[id^="home-card-"]')].filter(visible);
          const title = document.querySelector('#home-card-article p');
          const cardBounds = title.closest('a').getBoundingClientRect();
          const titleBounds = title.getBoundingClientRect();
          const updatesFit = cards.length === 3 && titleBounds.width > 0 && titleBounds.left >= cardBounds.left && titleBounds.right <= cardBounds.right + 1 && titleBounds.bottom <= cardBounds.bottom + 1;
          const introVisible = ['#home-hero-work','#home-hero-contact','#home-hero-title ~ p:last-of-type'].every(selector => visible(document.querySelector(selector)));
          return {updatesFit,introVisible,page:document.querySelector('[data-home-screen-page]').dataset.homeScreenPage,scroll:root.scrollHeight>root.clientHeight+1||root.scrollWidth>root.clientWidth+1,outside,overlaps};
        });r.viewport={width,height};r.pass=r.page===name&&(name!=='intro'||r.introVisible)&&(name!=='updates'||r.updatesFit)&&!r.scroll&&!r.outside.length&&!r.overlaps.length;phonePages.push(r);console.log(JSON.stringify({phonePage:r}));
        if(width===320)await page.screenshot({path:'tmp/ios-phone-'+name+'.png'});
      }
      const homeLink=page.getByRole('link',{name:'John Semblante home',exact:true});
      if(await homeLink.isVisible())await homeLink.click();else await page.getByRole('button',{name:'Next home screen page',exact:true}).click();
      await page.waitForFunction(()=>document.querySelector('[data-home-screen-page]')?.dataset.homeScreenPage==='home');
    }
    if(phonePages.some(r=>!r.pass))process.exitCode=1;

    await page.setViewportSize({width:1000,height:700});
    const routes=[];
    for(const path of ['/about/','/blog/ai-assistants-sub-agents-development-workflow/','/tools/qr-code-generator/','/contact/','/adminauth/']){
      await page.goto(origin+path,{waitUntil:'domcontentloaded'});
      routes.push(await page.evaluate(()=>({path:location.pathname,homePresent:!!document.querySelector('.home-screen-content'),htmlOverflow:getComputedStyle(document.documentElement).overflow,bodyOverflow:getComputedStyle(document.body).overflow})));
    }

    await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    await page.locator('#home-launcher-work').click();await page.waitForURL('**/work/');
    const workUnlocked=await page.evaluate(()=>getComputedStyle(document.documentElement).overflow!=='clip');
    await page.goBack({waitUntil:'domcontentloaded'});await page.locator('#home-launcher-work').waitFor();
    const backHome=await page.evaluate(()=>({home:!!document.querySelector('.home-screen-content'),scrollY,scrollHeight:document.scrollingElement.scrollHeight,height:innerHeight}));
    await page.goForward({waitUntil:'domcontentloaded'});
    const forwardWork=await page.evaluate(()=>location.pathname==='/work/'&&getComputedStyle(document.documentElement).overflow!=='clip');
    await page.goto(origin+'/blog/ai-assistants-sub-agents-development-workflow/',{waitUntil:'domcontentloaded'});await page.evaluate(()=>scrollTo(0,200));
    const articleScrolls=await page.evaluate(()=>scrollY>0);
    await page.emulateMedia({colorScheme:'dark'});await page.setViewportSize({width:1440,height:900});await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>!document.querySelector('button[aria-label="Next home screen page"]')?.disabled);await page.waitForSelector('.home-refresh-notice',{state:'attached',timeout:15000});
    const darkMode=await page.evaluate(()=>document.documentElement.dataset.theme==='dark');await page.screenshot({path:'tmp/ios-current-dark.png'});
    await page.setViewportSize({width:390,height:844});
    const nextPage = page.getByRole('button',{name:'Next home screen page'});
    await nextPage.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>document.querySelector('[data-home-screen-page]').dataset.homeScreenPage==='work');
    await page.keyboard.press('Space');
    await page.waitForFunction(()=>document.querySelector('[data-home-screen-page]').dataset.homeScreenPage==='directory');
    if(!await nextPage.evaluate(el=>el===document.activeElement && getComputedStyle(el).outlineStyle==='solid'))throw Error('Keyboard focus lost during phone navigation');
    const navigation={workUnlocked,backHome,forwardWork,articleScrolls,darkMode};
    if(!workUnlocked||!backHome.home||backHome.scrollY||backHome.scrollHeight>backHome.height+1||!forwardWork||!articleScrolls||!darkMode)process.exitCode=1;
    console.log(JSON.stringify({navigation}));
    fs.writeFileSync('tmp/ios-current-viewport-results.json',JSON.stringify({results,phonePages,routes,navigation},null,2));
    if(results.some(r=>!r.pass)||routes.some(r=>r.homePresent||['hidden','clip'].includes(r.htmlOverflow)||['hidden','clip'].includes(r.bodyOverflow)))process.exitCode=1;
  }finally{await browser.close();}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
