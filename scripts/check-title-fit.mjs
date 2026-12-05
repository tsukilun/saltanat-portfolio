import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const output=process.env.PORTFOLIO_REVIEW_DIR||'.impeccable/review/v13';await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),report=[];
try{
 for(const width of [320,390,767,768,881,1024,1440]){
  const height=width===881?553:width<768?844:900,page=await browser.newPage({viewport:{width,height},isMobile:width<768,hasTouch:width<768,reducedMotion:'no-preference'});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);await page.keyboard.press('Tab');
  for(let index=0;index<4;index++){
   if(width<768)await page.locator('.project-item').nth(index).evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));
   await page.locator('.project-title').nth(index).evaluate(e=>e.focus({preventScroll:true}));
   await page.waitForTimeout(850);
   const result=await page.locator('.project-item').nth(index).evaluate(section=>{
    const r=section.getBoundingClientRect(),surface=section.querySelector('.project-title-surface'),letters=[...section.querySelectorAll('.project-letter')].map(e=>e.getBoundingClientRect()),line=section.querySelector('.title-line');
    return {id:section.className,left:Math.min(...letters.map(b=>b.left))-r.left,right:Math.max(...letters.map(b=>b.right))-r.left,top:Math.min(...letters.map(b=>b.top))-r.top,bottom:Math.max(...letters.map(b=>b.bottom))-r.top,panelWidth:r.width,panelHeight:r.height,clip:getComputedStyle(surface).clipPath,background:getComputedStyle(line).backgroundColor};
   });
   assert.equal(result.clip,'none',`No title mask cuts translated letters at${width}/${index}`);assert.ok(result.left>=-2&&result.right<=result.panelWidth+2,`Full title fits horizontally at${width}/${index}`);assert.ok(result.top>=-2&&result.bottom<=result.panelHeight+2,`Full title fits vertically at${width}/${index}`);
   if(index===3)assert.equal(result.background,'rgb(61, 21, 52)','Dauys has its requested rectangular title plane');
   if(index>=2)await page.screenshot({path:`${output}/${index===2?'router':'dauys'}-${width}.png`});
   report.push({width,...result});
  }
  await page.close();
 }
 await writeFile(`${output}/title-fit.json`,JSON.stringify(report,null,2));console.log('All title letters fit at320/390/767/768/881/1024/1440 in normal motion; Router mask removed and Dauys rectangle verified.');
}finally{await browser.close();}
