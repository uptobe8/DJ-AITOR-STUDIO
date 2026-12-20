const {chromium,webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const engine=process.env.ENGINE||'chromium';
 const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
 try{
 const context=await browser.newContext({...devices['iPhone 13'],defaultBrowserType:undefined});
 const p=await context.newPage();p.setDefaultTimeout(15000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:8080/');await p.waitForFunction(()=>window.dj?.ready);
 const touch=await p.locator('#play-A').evaluate(el=>getComputedStyle(el).touchAction);assert.equal(touch,'manipulation','Transport must prevent mobile double-tap zoom');
 await p.locator('#orbe-main').waitFor({state:'visible'});assert.equal(await p.locator('#studio-menu').isVisible(),false);assert.equal(await p.locator('.topbar').isVisible(),false);assert.equal(await p.locator('.legacy-tutor-status').isVisible(),false);assert.equal(await p.locator('.legacy-tutor-tools').isVisible(),false);await p.screenshot({path:'v4-'+engine+'-landing.png',fullPage:false});console.log('PASS clean initial screen');await p.locator('#tutor-begin').tap();await p.waitForFunction(()=>dj.lesson?.id==='basics');await p.waitForFunction(()=>window.auraTutor.speaking,{},{timeout:12000});await p.waitForFunction(()=>window.auraTutor.energy>0.015);console.log('PASS neural voice and real orb energy');await p.screenshot({path:'v4-'+engine+'-active.png',fullPage:false});
 await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.lesson.step===1&&dj.decks.A.playing);
 await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.lesson.step===2);
 await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.lesson.step===3);
 await p.locator('#master').evaluate(el=>{el.value='50';el.dispatchEvent(new Event('input',{bubbles:true}));});
 await p.waitForFunction(()=>dj.progress.completed.includes('basics'));console.log('PASS real first lesson');
 await p.locator('#studio-menu-toggle').tap();await p.locator('#tab-course').tap();await p.locator('#course-list button').filter({hasText:'Encuentra el pulso'}).tap();await p.waitForFunction(()=>dj.lesson?.id==='rhythm');
 await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.lesson.step===1);
 const pad=p.locator('#mark-pulse');await pad.waitFor({state:'visible'});assert.equal(await pad.evaluate(el=>getComputedStyle(el).touchAction),'none');await pad.scrollIntoViewIfNeeded();
 const initial=await p.evaluate(()=>dj.events.filter(e=>e.action==='mark_pulse').length);
 await pad.tap();await pad.tap();
 assert.equal(await p.evaluate(()=>dj.events.filter(e=>e.action==='mark_pulse').length),initial+2,'One event per quick touch, no duplicate');
 const scale=await p.evaluate(()=>visualViewport.scale);assert(scale<=1.01,'No double-tap zoom');
 // Exercise actual pad handler timed to the practice grid. No synthetic lesson advancement.
 for(let i=0;i<8;i++){if(await p.evaluate(()=>dj.progress.completed.includes('rhythm')))break;await p.evaluate(async()=>{const d=dj.decks.A,beat=Math.floor(d.position()*124/60)+1;await new Promise(r=>{const check=()=>{if(d.position()*124/60>=beat)r();else requestAnimationFrame(check)};check();});document.querySelector('#mark-pulse').click();});}
 await p.waitForFunction(()=>dj.progress.completed.includes('rhythm'));console.log('PASS rhythm and rapid mobile taps');
 await p.locator('#studio-menu-toggle').tap();await p.locator('#tab-course').tap();await p.locator('#course-list button').filter({hasText:'Tu primera mezcla'}).tap();await p.waitForFunction(()=>dj.lesson?.id==='first-mix');
 await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.lesson.step===1);await p.locator('#sync-B').tap();await p.waitForFunction(()=>dj.lesson.step===2);await p.locator('#play-B').tap();await p.waitForFunction(()=>dj.lesson.step===3);
 for(let x=-100;x<=100;x+=10){await p.locator('#crossfade').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));},x);await p.waitForTimeout(185);}
 await p.waitForFunction(()=>dj.progress.completed.includes('first-mix'));console.log('PASS mix and audio');
 await p.locator('#tutor-ask-toggle').tap();await p.locator('#tutor-question').fill('qué es BPM');await p.locator('#tutor-ask-send').tap();await p.waitForFunction(()=>document.querySelector('#tutor-answer').textContent.toLowerCase().includes('pulsaciones'));console.log('PASS contextual question');
 await p.reload();await p.waitForFunction(()=>dj.ready&&dj.progress.completed.includes('rhythm'));assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);console.log('PASS persistence and viewport');
 assert.deepEqual(errors,[]);await p.screenshot({path:'v4-'+engine+'-mobile.png',fullPage:true});
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
