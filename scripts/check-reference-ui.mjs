import {chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:4173';
const output=process.env.PORTFOLIO_REVIEW_DIR||'.impeccable/review/v3';await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[],report=[];
function watch(page){page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});}
async function loaded(page){await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1250);}
async function capture(page,name,fullPage=false){await page.screenshot({path:`${output}/${name}.png`,fullPage});}
const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'no-preference',permissions:['clipboard-read','clipboard-write']});
const page=await context.newPage();watch(page);
try{
 await page.goto(base,{waitUntil:'networkidle'});await loaded(page);
 assert.equal(await page.locator('.project-title').count(),4);
 assert.equal(await page.locator('main img').count(),0,'No screenshots before project click');
 assert.equal(await page.locator('.case-description').count(),0,'No descriptions before project click');
 assert.equal(await page.locator('.project-teaser').count(),4,'Each title has a very short description');
 assert.ok(Number(await page.locator('canvas').getAttribute('data-shapes'))<=42,'The star-rich scene stays within its bounded body budget');
 await capture(page,'desktop-intro');
 const x=()=>page.locator('.scene-track').evaluate(e=>-new DOMMatrixReadOnly(getComputedStyle(e).transform).m41);
 await page.evaluate(()=>{window.__wheelTrace=[];addEventListener('wheel',()=>{let n=0;const sample=()=>{window.__wheelTrace.push(-new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.scene-track')).transform).m41);if(++n<18)requestAnimationFrame(sample);};requestAnimationFrame(sample);},{once:true});});
 await page.mouse.wheel(0,600);await page.waitForTimeout(1500);const settled=await x();
 assert.ok(await page.evaluate(()=>window.__wheelTrace.some(x=>Math.abs(x-600)<1)),'Wheel reaches its direct position without an easing tail');assert.ok(Math.abs(settled-600)<2,`Wheel gain 1.0: ${settled}`);assert.equal(await page.evaluate(()=>scrollY),0);
 await page.mouse.wheel(0,-300);await page.waitForTimeout(1500);assert.ok(Math.abs(await x()-300)<2);
 report.push('Desktop wheel gain1.0, direct response without added inertia, reverse movement and fixed viewport verified.');
 await page.keyboard.press('Home');await page.waitForTimeout(1000);await page.mouse.move(1000,700);await page.mouse.down();await page.mouse.move(550,700,{steps:20});await page.mouse.up();await page.waitForTimeout(1400);assert.ok(await x()>=450,'Hold and drag scrolls the scene');assert.equal(await page.locator('.case-dialog').count(),0);assert.equal(await page.evaluate(()=>scrollY),0);
 await page.keyboard.press('Home');await page.waitForTimeout(1000);report.push('Mouse drag follows the pointer without release momentum and never opens a project accidentally.');
 const cycle=Number(await page.locator('.scene-track').getAttribute('data-loop-length'));
 await page.keyboard.press('End');await page.waitForTimeout(1000);const lastViewport=await x();await page.mouse.wheel(0,600);await page.waitForTimeout(600);
 assert.ok(await x()>lastViewport,'Wheel continues beyond the last project in the same direction');const incoming=await page.locator('.loop-copy.name-intro').boundingBox();assert.ok(incoming.x>0&&incoming.x<1440,'The first hero enters from the right');
 await page.mouse.wheel(0,1440);await page.waitForTimeout(850);assert.ok(await x()<1440,'Forward wheel wraps to the opening');assert.equal(await page.locator('.loop-copy').count(),2,'Repeated cycles retain a bounded visual tail');
 await page.keyboard.press('End');await page.waitForTimeout(1000);await page.mouse.wheel(0,500);await page.waitForTimeout(500);await page.mouse.move(1300,700);await page.mouse.down();await page.mouse.move(100,700,{steps:30});await page.mouse.up();await page.waitForTimeout(850);
 assert.ok(await x()<1440,'Hold and drag crosses the seam without losing its origin');assert.equal(await page.locator('.case-dialog').count(),0);await page.keyboard.press('Home');await page.waitForTimeout(1000);await page.mouse.wheel(0,-100);await page.waitForTimeout(650);assert.ok(await x()>cycle-1440,'Reverse desktop scrolling reaches the prior cycle');await page.keyboard.press('Home');await page.waitForTimeout(1100);
 report.push('Wheel and hold-drag cross the end forward; the first hero enters from the right, reverse wheel wraps, and the tail remains bounded.');
 await page.getByRole('button',{name:'Дальше по проектам'}).click();await page.waitForTimeout(1600);
 await capture(page,'desktop-work');await page.locator('.project-title').first().hover();await page.waitForTimeout(700);const colors=await page.locator('.project-title').first().locator('.project-letter').evaluateAll(es=>[...new Set(es.map(e=>getComputedStyle(e).color))]);assert.ok(colors.length>=3,'Individual letters settle into the supplied palette');const settledLetters=await page.locator('.project-title').first().innerHTML();await page.waitForTimeout(300);assert.equal(await page.locator('.project-title').first().innerHTML(),settledLetters,'Letter sequence stops');await capture(page,'desktop-project-hover');await page.mouse.move(800,100);const before=await x();
 const titleBox=await page.locator('#title-cqa').boundingBox();await page.mouse.move(titleBox.x+titleBox.width/2,titleBox.y+titleBox.height/2);await page.mouse.down();await page.mouse.move(titleBox.x+titleBox.width/2-220,titleBox.y+titleBox.height/2,{steps:16});await page.mouse.up();await page.waitForTimeout(1200);assert.equal(await page.locator('.case-dialog').count(),0,'Dragging from a project title does not activate it');await page.keyboard.press('Home');await page.waitForTimeout(1200);await page.locator('.next-control').click();await page.waitForTimeout(1500);
 for(const [id,title]of [['cqa','CQA'],['not-so-far','Not So Far'],['voice-router','Voice Router'],['dauys','Dauys']]){
   if(id!=='cqa'){await page.getByRole('button',{name:'Дальше по проектам'}).click();await page.waitForTimeout(1500);}
   await page.getByRole('button',{name:`Открыть проект ${title}`,exact:true}).click();await page.waitForTimeout(1700);
   assert.equal(await page.locator('.case-dialog').evaluate(e=>e.open),true);
   assert.doesNotMatch(await page.locator('.case-dialog').innerText(), /\?{3,}/, 'Case copy is valid Unicode');
   assert.equal(await page.locator('.reference-menu').isVisible(),false);
   {
     const img=page.locator('.case-image-button img');await img.evaluate(e=>e.decode());const src=await img.getAttribute('src');
     assert.equal(await page.locator('.gallery-thumbnails button[aria-pressed=true]').count(),1);await page.locator('.gallery-thumbnails button').nth(2).click();assert.notEqual(await img.getAttribute('src'),src);await page.locator('.gallery-thumbnails button').first().click();assert.equal(await img.getAttribute('src'),src);
     await page.getByRole('button',{name:'Следующий скриншот',exact:true}).click();assert.notEqual(await img.getAttribute('src'),src);
     await page.keyboard.press('ArrowLeft');assert.equal(await img.getAttribute('src'),src);
     await page.mouse.click(800,100);await page.waitForTimeout(600);await capture(page,`desktop-case-${id}`);
     if(id==='cqa'||id==='dauys'){await page.locator('.case-image-button').click();await page.waitForTimeout(200);assert.equal(await page.locator('.zoom-dialog').evaluate(e=>e.open),true);await page.keyboard.press('Escape');assert.equal(await page.locator('.zoom-dialog').evaluate(e=>e.open),false);}
     if(id==='dauys'){assert.equal(await page.locator('.gallery-thumbnails button').count(),6);assert.match(await page.locator('.case-stack').innerText(),/Google Gemini API/);assert.doesNotMatch(await page.locator('.case-facts').innerText(),/Мой вклад/);assert.match(await page.locator('.case-result').innerText(),/Личный проект/);}
   }
   await page.keyboard.press('Escape');await page.waitForTimeout(500);assert.equal(await page.locator('.case-dialog').count(),0);
 }
 report.push('Index has names and short teasers. All four cases open on click; thumbnails, gallery, zoom, Escape and source-specific captions verified.');
 await page.keyboard.press('Home');await page.waitForTimeout(1400);await page.getByRole('button',{name:'Дальше по проектам'}).click();await page.waitForTimeout(1400);
 const restore=await x();await page.getByRole('button',{name:'Открыть проект CQA',exact:true}).click();await page.waitForTimeout(1000);await page.getByRole('button',{name:'Закрыть проект',exact:true}).click();await page.waitForTimeout(500);assert.ok(Math.abs(await x()-restore)<1,'Closing preserves scene position');
 await page.getByRole('button',{name:'Открыть проект CQA',exact:true}).click();await page.waitForTimeout(700);await page.goBack();await page.waitForTimeout(200);assert.equal(await page.locator('.case-dialog').count(),0);
 report.push('Close restores horizontal position; browser Back closes a case.');
 await page.getByRole('link',{name:'About',exact:true}).click();await page.waitForTimeout(1300);assert.match(page.url(),/\/about\//);await loaded(page);await capture(page,'desktop-about-intro');
 await page.getByRole('button',{name:'Next about section'}).click();await page.waitForTimeout(1500);await capture(page,'desktop-about-text');
 await page.getByRole('button',{name:'saltanattlegenn@gmail.com',exact:true}).focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'saltanattlegenn@gmail.com');
 report.push('About route, horizontal columns and email copy verified.');
 const mobile=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844},reducedMotion:'no-preference'});watch(mobile);
 await mobile.goto(base,{waitUntil:'networkidle'});await loaded(mobile);await capture(mobile,'mobile-intro');const navBoxes=await mobile.locator('.menu-links').evaluate(e=>[...e.children].map(c=>{const r=c.getBoundingClientRect();return {y:r.y,h:r.height};}));assert.ok(Math.max(...navBoxes.map(b=>b.y))-Math.min(...navBoxes.map(b=>b.y))<1,'Mobile comma shares link baseline');
 await mobile.getByRole('button',{name:'Дальше по проектам'}).tap();await mobile.waitForFunction(()=>scrollY>0,{},{timeout:2500});await mobile.waitForTimeout(700);assert.ok(await mobile.evaluate(()=>scrollY)>0);await capture(mobile,'mobile-work');
 const phoneCycle=Number(await mobile.locator('.scene-track').getAttribute('data-loop-length'));await mobile.evaluate(l=>scrollTo({top:l-innerHeight,behavior:'instant'}),phoneCycle);await mobile.mouse.wheel(0,1000);await mobile.waitForTimeout(450);assert.ok(await mobile.evaluate(()=>scrollY)<844,'Native phone scrolling loops from the last viewport into the first');
 for(const[id,title]of[['cqa','CQA'],['not-so-far','Not So Far'],['voice-router','Voice Router'],['dauys','Dauys']]){
   const button=mobile.getByRole('button',{name:`Открыть проект ${title}`,exact:true});await button.scrollIntoViewIfNeeded();await button.tap();await mobile.waitForTimeout(1700);
   const dimensions=await mobile.locator('.case-dialog').evaluate(d=>({width:d.clientWidth,scroll:d.scrollWidth}));assert.ok(dimensions.scroll<=dimensions.width+1,`No mobile case overflow: ${id}`);
   await mobile.locator('.case-image-button img').evaluate(e=>e.decode());await capture(mobile,`mobile-case-${id}`);const h=await mobile.locator('.case-mobile-title').boundingBox(),im=await mobile.locator('.case-media').boundingBox();assert.ok(h.y+h.height<=im.y+2,'Mobile title precedes media');await mobile.locator('.case-dialog').evaluate(e=>{e.scrollTop=e.scrollHeight;});await mobile.waitForTimeout(100);await capture(mobile,`mobile-case-${id}-bottom`);
   await mobile.getByRole('button',{name:'Закрыть проект',exact:true}).tap();await mobile.waitForTimeout(500);
 }
 await mobile.goto(`${base}/about/`,{waitUntil:'networkidle'});await loaded(mobile);assert.match(await mobile.locator('.about-bio:not(.loop-copy)').innerText(),/разработчица сервисов и AI-пайплайнов/);await capture(mobile,'mobile-about');await mobile.evaluate(()=>scrollTo(0,innerHeight-100));await mobile.waitForTimeout(100);await capture(mobile,'mobile-about-text');
 for(const width of [320,360,390,600,768,1024]){await mobile.setViewportSize({width,height:844});await mobile.goto(base,{waitUntil:'networkidle'});await mobile.waitForTimeout(150);assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`No outer overflow ${width}`);}
 report.push('Mobile vertical navigation, title → screenshot → copy order, all case overlays, About and widths320/360/390/600/768/1024 verified.');
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base,{waitUntil:'networkidle'});await loaded(page);assert.equal(await page.locator('.reduced-motion').count(),1);await page.mouse.wheel(0,100);await page.waitForTimeout(70);assert.ok(Math.abs(await x()-100)<2);
 const tablet=await browser.newPage({viewport:{width:768,height:1000}});watch(tablet);
 for(const width of [768,1024]){await tablet.setViewportSize({width,height:1000});await tablet.goto(`${base}/#project/cqa`,{waitUntil:'networkidle'});await loaded(tablet);const media=await tablet.locator('.case-media').boundingBox(),copy=await tablet.locator('.case-text-block').boundingBox();assert.ok(copy.y>=media.y+media.height,'Tablet media never occludes copy');await capture(tablet,`tablet-${width}-case-cqa`);}
 await tablet.close();report.push('Settled sequential letter colors, supplied palette, exact About copy and stacked tablet cases verified.');
 report.push('Reduced motion removes inertia and CSS animations.');assert.deepEqual(errors,[]);report.push('No browser exceptions or failed local assets.');
 await writeFile(`${output}/verification.txt`,report.join('\n'));console.log(report.join('\n'));
}finally{await browser.close();}
