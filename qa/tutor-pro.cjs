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
 const open=async(id,title)=>{await p.locator('#tab-course').tap();await p.locator('#course-list button').filter({hasText:title}).tap();await p.waitForFunction(id=>dj.lesson?.id===id&&!dj.loading.A&&!dj.loading.B,id);};
 const step=async n=>p.waitForFunction(n=>dj.lesson.step===n,n);
 const slide=async(id,value)=>p.locator('#'+id).evaluate((el,val)=>{el.value=String(val);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},value);
 await open('cue','Prepara el punto de entrada');
 await p.locator('#wave-B').tap({position:{x:45,y:15}});await step(1);await p.locator('#setcue-B').tap();await step(2);
 await p.locator('#wave-B').tap({position:{x:95,y:15}});await step(3);await p.locator('#cue-B').tap();await p.waitForFunction(()=>dj.progress.completed.includes('cue'));console.log('PASS cue and seek');
 await open('eq','Aprende los graves');await p.locator('#play-A').tap();await step(1);await slide('low-A',-6);await step(2);await slide('low-A',0);await step(3);await slide('mid-A',-6);await step(4);await slide('high-A',-6);await p.waitForFunction(()=>dj.progress.completed.includes('eq'));console.log('PASS EQ');
 await open('channels','Domina los volúmenes');await p.locator('#play-A').tap();await step(1);await slide('vol-A',35);await step(2);await slide('vol-A',80);await step(3);await slide('master',40);await p.waitForFunction(()=>dj.progress.completed.includes('channels'));console.log('PASS channel/master levels');
 await open('rhythm','Encuentra el pulso');await p.locator('#play-A').tap();await step(1);
 await p.locator('#mark-pulse').scrollIntoViewIfNeeded();
 // Click the real button on four successive practice-grid beats.
 await p.evaluate(async()=>{for(let i=0;i<4;i++){const d=dj.decks.A,b=Math.floor(d.position()*124/60)+1;await new Promise(r=>{const check=()=>{if(d.position()*124/60>=b)r();else requestAnimationFrame(check)};check();});document.querySelector('#mark-pulse').click();}});
 await p.waitForFunction(()=>dj.progress.completed.includes('rhythm'));console.log('PASS rhythm');
 await open('phase','Alinea los golpes');await p.locator('#play-A').tap();await step(1);await p.locator('#sync-B').tap();await step(2);await p.locator('#play-B').tap();await step(3);
 for(let i=0;i<12;i++){const x=await p.evaluate(()=>{let a=dj.decks.A,b=dj.decks.B,p=b.position()*126/60-a.position()*124/60;return (p-Math.round(p))*60000/(124*a.rate);});if(Math.abs(x)<=65)break;await p.locator(x>0?'#nudge-minus-B':'#nudge-plus-B').tap();}
 await p.locator('#phase-check').tap();await p.waitForFunction(()=>dj.progress.completed.includes('phase'));console.log('PASS phase alignment using actual nudge controls');
 await open('phrase','Cuenta compases');await p.locator('#play-A').tap();await step(1);await p.locator('#mark-phrase').scrollIntoViewIfNeeded();
 await p.evaluate(async()=>{const d=dj.decks.A;const b=(Math.floor(d.position()*124/60/32)+1)*32;await new Promise(r=>{const check=()=>{if(d.position()*124/60>=b)r();else requestAnimationFrame(check)};check();});document.querySelector('#mark-phrase').click();});
 await p.waitForFunction(()=>dj.progress.completed.includes('phrase'));console.log('PASS phrasing');
 if(await p.evaluate(()=>!!window.MediaRecorder)){await open('record','Graba y guarda');await p.locator('#play-A').tap();await step(1);await p.locator('#record-start').tap();await step(2);await p.waitForTimeout(3300);await p.locator('#record-stop').tap();await p.waitForFunction(()=>dj.progress.completed.includes('record'));console.log('PASS recording lesson');}else console.log('SKIP recording: MediaRecorder unavailable in this engine');
 await p.locator('#mode-free').tap();await p.locator('#tab-mixer').tap();await p.locator('#audio-unlock').tap();await p.screenshot({path:'mobile-'+engine+'-console.png',fullPage:true});
 const desktop=await browser.newPage({viewport:{width:1440,height:960}});await desktop.goto('http://127.0.0.1:8080/');await desktop.waitForFunction(()=>dj.ready);await desktop.locator('#tutor-course[open]').waitFor();await desktop.locator('#course-close').click();await desktop.locator('#mode-free').click();await desktop.locator('#library [data-load=A]').first().click();await desktop.waitForFunction(()=>dj.decks.A.buffer);await desktop.locator('#play-A').click();await desktop.waitForFunction(()=>dj.decks.A.playing);await desktop.locator('#library [data-load=B]').nth(1).click();await desktop.waitForFunction(()=>dj.decks.B.buffer);await desktop.screenshot({path:'mobile-'+engine+'-desktop.png',fullPage:true});await desktop.close();
 await p.reload();await p.waitForFunction(()=>dj.ready&&dj.progress.completed.includes('first-mix'));console.log('PASS persistent progress');
 await p.screenshot({path:'mobile-'+engine+'.png',fullPage:true});
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
