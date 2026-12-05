import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
async function harness(page){
 await page.evaluate(()=>{
  const now=Date.now.bind(Date);window.__qaClockOffset=0;window.__qaHidden=false;Date.now=()=>now()+window.__qaClockOffset;
  Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__qaHidden});
  window.__qaReturnAfter=duration=>{window.__qaHidden=true;document.dispatchEvent(new Event('visibilitychange'));window.__qaClockOffset+=duration;window.__qaHidden=false;document.dispatchEvent(new Event('visibilitychange'));};
 });
}
const count=page=>page.locator('.scene-track').evaluate(e=>Number(e.dataset.replayGeneration||0));
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'no-preference'});await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});await page.waitForTimeout(1600);await harness(page);
 await page.evaluate(()=>window.__qaReturnAfter(5000));await page.waitForTimeout(70);assert.equal(await count(page),0,'Brief tab switches do not replay');
 await page.evaluate(()=>window.__qaReturnAfter(61000));await page.waitForFunction(()=>document.querySelector('.scene-track').dataset.replayGeneration==='1');assert.equal(await count(page),1);assert.ok(await page.locator('.name-intro:not(.loop-copy) .intro-letter').evaluateAll(es=>es.some(e=>getComputedStyle(e).animationName==='intro-letter-in')),'Long return replays visible name');
 await page.waitForTimeout(1500);await page.locator('.next-control').click();await page.waitForTimeout(1000);const x=()=>page.locator('.scene-track').evaluate(e=>-new DOMMatrixReadOnly(getComputedStyle(e).transform).m41);const before=await x();
 await page.evaluate(()=>window.__qaReturnAfter(61000));await page.waitForFunction(()=>document.querySelector('.scene-track').dataset.replayGeneration==='2');assert.equal(await count(page),2);assert.ok(Math.abs(await x()-before)<1,'Return preserves exhibition position');
 await page.locator('#title-cqa').click();await page.waitForTimeout(1000);await page.evaluate(()=>window.__qaReturnAfter(61000));await page.waitForTimeout(100);assert.equal(await count(page),2,'Open project is not interrupted');assert.equal(await page.locator('.case-dialog').evaluate(e=>e.open),true);await page.keyboard.press('Escape');await page.waitForTimeout(550);
 await page.locator('.a11y-motion').focus();await page.keyboard.press('Enter');await page.evaluate(()=>window.__qaReturnAfter(61000));await page.waitForTimeout(100);assert.equal(await count(page),2,'Manual pause suppresses return replay');await page.close();
 const reduced=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await reduced.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});await reduced.waitForTimeout(200);await harness(reduced);await reduced.evaluate(()=>window.__qaReturnAfter(61000));await reduced.waitForTimeout(100);assert.equal(await count(reduced),0);assert.equal(await reduced.locator('.name-intro:not(.loop-copy) .intro-letter').evaluateAll(es=>es.every(e=>getComputedStyle(e).animationName==='none')),true);await reduced.close();
 console.log('Return replay: brief/61s, visible name, preserved position, open-project guard, manual pause and reduced-motion guard verified with a simulated visibility event and advanced Date clock.');
}finally{await browser.close();}
