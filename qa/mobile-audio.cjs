const {chromium,webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const engine=process.env.ENGINE;
 const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
 try{
 const context=await browser.newContext({...devices['iPhone 13'],defaultBrowserType:undefined});
 const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:8080/');await p.waitForFunction(()=>window.dj?.ready);
 await p.locator('#tutor-course[open]').waitFor();await p.locator('#course-close').tap();await p.locator('#mode-free').tap();
 await p.locator('#library [data-load=A]').first().tap();await p.waitForFunction(()=>dj.decks.A.buffer&&!dj.loading.A);
 await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.decks.A.playing&&audioContext.state==='running');
 const rms=()=>p.evaluate(()=>{const a=new Float32Array(dj.meter.fftSize);dj.meter.getFloatTimeDomainData(a);return Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length)});
 await p.waitForTimeout(700);assert(await rms()>.001,'A silent');console.log('PASS deck A',await rms());
 if(await p.evaluate(()=>!!window.MediaRecorder)){
 await p.locator('#record-start').tap();await p.waitForFunction(()=>dj.recording?.rec.state==='recording');await p.waitForTimeout(3200);await p.locator('#record-stop').tap();await p.waitForFunction(()=>dj.sessions.length>0&&dj.recording===null);assert(await p.evaluate(()=>dj.sessions[0].blob.size)>1000);console.log('PASS recording');
 }
 await p.locator('#play-A').tap();await p.locator('#library [data-load=B]').nth(1).tap();await p.waitForFunction(()=>dj.decks.B.buffer&&!dj.loading.B);
 await p.locator('#play-B').tap();await p.waitForFunction(()=>dj.decks.B.playing&&dj.cross===100);await p.waitForTimeout(700);assert(await rms()>.001,'B silent');console.log('PASS deck B',await rms());
 await p.locator('#play-B').tap();await p.locator('#play-A').tap();await p.waitForFunction(()=>dj.decks.A.playing&&dj.cross===-100);await p.locator('#play-B').tap();await p.waitForFunction(()=>dj.decks.B.playing);assert.equal(await p.evaluate(()=>dj.cross),-100);console.log('PASS crossfader retained with two decks');
 await p.evaluate(()=>audioContext.suspend());await p.locator('#audio-unlock').tap();await p.waitForFunction(()=>audioContext.state==='running');await p.waitForTimeout(500);assert(await rms()>.001);console.log('PASS resume');
 assert.deepEqual(errors,[]);await p.screenshot({path:'mobile-'+engine+'.png',fullPage:true});
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
