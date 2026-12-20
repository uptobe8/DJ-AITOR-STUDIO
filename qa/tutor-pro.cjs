const {chromium,webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const engine=process.env.ENGINE||'chromium';
 const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
 try{
 const context=await browser.newContext({...devices['iPhone 13'],defaultBrowserType:undefined});
 const p=await context.newPage();p.setDefaultTimeout(15000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:8080/');await p.waitForFunction(()=>window.dj?.ready);
 await p.locator('#tutor-course[open]').waitFor();await p.locator('#course-continue').tap();
 await p.waitForFunction(()=>dj.lesson?.id==='basics');console.log('First instruction:',await p.locator('#lesson-text').innerText());
 await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.decks.A.playing);
 await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>dj.lesson.step),1,'First audible action must advance beginner lesson');
 await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.lesson.step===2);
 await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.lesson.step===3);
 await p.locator('#master').focus();await p.locator('#master').press('Home');for(let i=0;i<50;i++)await p.locator('#master').press('ArrowRight');
 await p.waitForFunction(()=>dj.progress.completed.includes('basics'));console.log('PASS basics with actual controls');
 await p.locator('#tab-course').tap();await p.locator('#course-list button').filter({hasText:'Carga tus canciones'}).tap();await p.waitForFunction(()=>dj.lesson?.id==='library');
 await p.locator('#load-p3-A').tap();await p.waitForFunction(()=>dj.lesson.step===1);
 await p.locator('#load-p4-B').tap();await p.waitForFunction(()=>dj.lesson.step===2);
 await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.progress.completed.includes('library'));console.log('PASS library');
 await p.locator('#tab-course').tap();await p.locator('#course-list button').filter({hasText:'Iguala la velocidad'}).tap();await p.waitForFunction(()=>dj.lesson?.id==='tempo');
 await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.lesson.step===1);
 await p.locator('#pitch-B').evaluate(el=>{el.value='-1.6';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));});
 await p.waitForFunction(()=>dj.lesson.step===2);await p.locator('#sync-B').tap();await p.waitForFunction(()=>dj.progress.completed.includes('tempo'));console.log('PASS tempo');
 await p.locator('#tab-course').tap();await p.locator('#course-list button').filter({hasText:'Tu primera mezcla'}).tap();await p.waitForFunction(()=>dj.lesson?.id==='first-mix');await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.lesson.step===1);await p.locator('#sync-B').tap();await p.waitForFunction(()=>dj.lesson.step===2);await p.locator('#play-B').tap();await p.waitForFunction(()=>dj.lesson.step===3);
 for(let x=-100;x<=100;x+=10){await p.locator('#crossfade').evaluate((e,x)=>{e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}));},x);await p.waitForTimeout(190);}await p.waitForFunction(()=>dj.progress.completed.includes('first-mix'));console.log('PASS gradual mix');
 await p.reload();await p.waitForFunction(()=>dj.ready&&dj.progress.completed.includes('first-mix'));console.log('PASS persistent progress');
 await p.screenshot({path:'mobile-'+engine+'.png',fullPage:true});
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
