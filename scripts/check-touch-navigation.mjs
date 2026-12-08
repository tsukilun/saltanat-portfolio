import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';

const base=(process.env.PORTFOLIO_URL||'http://127.0.0.1:4173').replace(/\/$/,''),output=process.env.PORTFOLIO_REVIEW_DIR||'.impeccable/review/touch';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),errors=[],report=[];
const offset=page=>page.locator('.scene-track').evaluate(el=>-new DOMMatrixReadOnly(getComputedStyle(el).transform).m41);
async function swipe(page,from,to){
  const session=await page.context().newCDPSession(page);
  const point=(x,y)=>({id:1,x,y,radiusX:3,radiusY:3,force:1});
  try{
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(...from)]});
    for(let i=1;i<=16;i++){
      await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(from[0]+(to[0]-from[0])*i/16,from[1]+(to[1]-from[1])*i/16)]});
      await page.waitForTimeout(16);
    }
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForTimeout(100);
  }finally{await session.detach();}
}
async function ready(page){
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>Number(document.querySelector('.scene-track')?.getAttribute('data-loop-length'))>0);
  await page.waitForTimeout(300);
}
async function near(page,expected){
  await page.waitForFunction(x=>Math.abs(-new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.scene-track')).transform).m41-x)<2,expected);
}
function watch(page){
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
}
try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});watch(page);
  await page.goto(base,{waitUntil:'networkidle'});await ready(page);
  await swipe(page,[720,230],[340,230]);
  const first=await offset(page);assert.ok(Math.abs(first-380)<2,`Landscape finger swipe must move the exhibition 380px; moved ${first}px`);
  await page.screenshot({path:`${output}/landscape-swipe.png`});
  await swipe(page,[340,230],[620,230]);await near(page,100);
  const released=await offset(page);await page.waitForTimeout(300);assert.ok(Math.abs(await offset(page)-released)<1,'Release adds no momentum');
  assert.equal(await page.evaluate(()=>scrollY),0);
  report.push('844×390: native Chromium touch swipes move horizontally in both directions, without a release tail or outer-page scroll.');

  await page.keyboard.press('Home');await near(page,0);await page.locator('.next-control').tap();await near(page,1314);
  const title=page.locator('.project-title').first(),box=await title.boundingBox(),start=[box.x+box.width*.65,box.y+box.height*.5],before=await offset(page);
  await swipe(page,start,[start[0]-150,start[1]]);await near(page,before+150);await page.waitForTimeout(700);
  assert.equal(await page.locator('.case-dialog').count(),0,'Swiping across a project title must not open it');
  await page.keyboard.press('Home');await near(page,0);await page.locator('.next-control').tap();await near(page,1314);
  await title.tap();await page.locator('.case-dialog[open]').waitFor();
  const held=await offset(page);await swipe(page,[740,320],[740,120]);
  assert.ok(await page.locator('.case-dialog').evaluate(el=>el.scrollTop)>0,'Open case keeps native vertical touch scrolling');
  assert.ok(Math.abs(await offset(page)-held)<1,'Case scrolling must not move the exhibition behind it');
  await page.locator('.case-dialog .case-close').tap();await page.locator('.case-dialog').waitFor({state:'detached'});
  assert.ok(Math.abs(await offset(page)-held)<1);
  report.push('A title swipe does not activate a project; a tap opens it. Native case scrolling and close-position restoration work.');

  await page.getByRole('link',{name:'About',exact:true}).tap();await page.waitForURL(`${base}/about/`);await page.waitForTimeout(1100);
  await swipe(page,[720,230],[340,230]);await near(page,380);
  report.push('About supports the same landscape touch navigation.');
  await page.waitForTimeout(250); // Let the post-drag accidental-click guard expire before a separate tap.
  await page.getByRole('link',{name:'Work',exact:true}).tap();await page.waitForURL(`${base}/`);await page.waitForTimeout(1100);
  await page.keyboard.press('End');const length=Number(await page.locator('.scene-track').getAttribute('data-loop-length'));await near(page,length-844);
  await swipe(page,[760,230],[80,230]);await swipe(page,[760,230],[80,230]);await near(page,516);
  await page.keyboard.press('Home');await near(page,0);await swipe(page,[80,230],[700,230]);await near(page,length-620);
  assert.equal(await page.locator('.loop-copy').count(),2);
  report.push('Finger swipes cross the infinite seam forward and backward without losing the drag origin.');

  for(const [width,height,reduced] of [[932,430,false],[1024,768,false],[844,390,true]]){
    await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
    await page.goto(base,{waitUntil:'networkidle'});await ready(page);await swipe(page,[width-100,height*.55],[width-400,height*.55]);await near(page,300);
    report.push(`${width}×${height}${reduced?' reduced motion':''}: touch swipe passed.`);
  }
  await page.emulateMedia({reducedMotion:'no-preference'});await page.setViewportSize({width:390,height:844});await page.goto(base,{waitUntil:'networkidle'});await ready(page);
  await swipe(page,[195,710],[195,260]);assert.ok(await page.evaluate(()=>scrollY)>150,'Portrait keeps native vertical touch scrolling');
  assert.equal(await page.locator('.case-dialog').count(),0);
  await page.setViewportSize({width:844,height:390});await page.waitForTimeout(300);const rotated=await offset(page);
  await swipe(page,[720,230],[420,230]);await near(page,rotated+300);
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);await page.evaluate(()=>scrollTo(0,0));
  await swipe(page,[195,710],[195,260]);assert.ok(await page.evaluate(()=>scrollY)>150);
  report.push('Portrait → landscape → portrait works without reloading; portrait retains native vertical swipes.');
  assert.deepEqual(errors,[]);report.push('No browser errors or failed assets. Evidence uses CDP-synthesized touch input in Chromium; physical iOS/Android hardware was not available.');
  await writeFile(`${output}/verification.txt`,report.join('\n'));console.log(report.join('\n'));
}finally{await browser.close();}
