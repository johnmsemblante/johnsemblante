const {chromium}=require(process.env.PORTFOLIO_PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PORTFOLIO_TEST_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try {
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto('http://127.0.0.1:3100/',{waitUntil:'domcontentloaded'});
  const pager=page.getByRole('button',{name:'Next home screen page'});
  await pager.click();
  const project=page.locator('a[id^="home-featured-"]:not(#home-featured-all)').first();
  const id=await project.getAttribute('id');
  await project.click();await page.waitForURL('**/work/*/');
  const frame=page.locator('.portfolio-shell');
  await frame.evaluate(el=>el.scrollTop=el.scrollHeight);
  assert.ok(await frame.evaluate(el=>el.scrollTop>100));
  assert.ok(await page.locator('footer').isVisible());
  await page.goBack();await page.waitForFunction(id=>document.activeElement.id===id,id);
  assert.equal(await page.locator('[data-home-screen-page]').getAttribute('data-home-screen-page'),'work');
  await page.goForward();await page.getByRole('navigation',{name:'Work app'}).waitFor();
  await page.getByRole('link',{name:'All projects',exact:true}).click();
  await page.waitForURL('**/work/');
  const detail=page.locator('#projects a[href^="/work/"]').first();
  await detail.scrollIntoViewIfNeeded();
  const before=await frame.evaluate(el=>el.scrollTop);
  assert.ok(before>100);
  await page.evaluate(()=>document.addEventListener('click',()=>sessionStorage.setItem('workTestTop',String(document.querySelector('.portfolio-shell').scrollTop)),{capture:true,once:true}));
  await detail.click();await page.waitForURL('**/work/*/');
  await page.goBack();await page.waitForURL('**/work/');
  const clickedAt = await page.evaluate(()=>Number(sessionStorage.getItem('workTestTop')));
  console.log('Listing scroll at click and after Back',clickedAt,await frame.evaluate(el=>el.scrollTop));
  await page.waitForFunction(top=>Math.abs(document.querySelector('.portfolio-shell').scrollTop-top)<100,clickedAt);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('.work-app-bar[data-ready] a[href="/"]').click();await page.waitForURL('**/');
  await page.waitForFunction(id=>document.activeElement.id===id,id);
  console.log('Work detail, listing, nested Back/Forward, reload, internal scroll and original phone focus passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
