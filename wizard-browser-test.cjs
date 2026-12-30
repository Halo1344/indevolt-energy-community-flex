const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(pathToFileURL(path.join(__dirname,'vorschau.html')).href);
  await p.locator('#indevolt-demo-anlage').selectOption('model1');
  await p.locator('#indevolt-demo-editor').click();
  await p.getByRole('button',{name:'Einrichtungsassistent starten'}).click();
  await p.locator('[data-wizard-device="0"]').check();
  await p.locator('[data-wizard-meter]').selectOption('1');
  await p.getByRole('button',{name:'Sensoren vorschlagen'}).click();
  await p.getByText('2 · Zuordnung kontrollieren').waitFor();
  await p.locator('.wizard summary').first().click();
  const review=await p.locator('.wizard').innerText();
  assert.match(review,/SF3000 Hybrid Pro/);assert.match(review,/4 erkannte PV-Eingänge/);
  await p.getByRole('button',{name:'Zuordnung übernehmen'}).click();
  await p.getByText('Zuordnungen übernommen.',{exact:false}).waitFor();
  assert.equal(await p.locator('indevolt-energy-community-flex-editor').evaluate(e=>e._config.devices.length),1);
  await p.locator('#indevolt-demo-editor').click();
  await p.getByText('SMART HOME · 1.0 BETA 10').waitFor();
  assert.deepEqual(errors,[]);
  console.log('OK: Chromium-Klicktest der Demo bei 390 px: Auswahl, Vorschau, Übernahme, Dashboard, keine JS-Fehler.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
