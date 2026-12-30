const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{background:#121212;color:white;margin:8px}main{height:740px;overflow:auto}</style><main><indevolt-energy-community-flex></indevolt-energy-community-flex></main>');
  await page.addScriptTag({path:path.join(__dirname,'indevolt-energy-community-flex.js')});
  const captured=await page.evaluate(async()=>{
   const card=document.querySelector('indevolt-energy-community-flex'),root=card.shadowRoot,scroll=document.querySelector('main');
   const state=(v,u='W')=>({state:String(v),attributes:{unit_of_measurement:u}});
   const config={layout:'phone',show_ecotracker:false,entities:{netz_leistung:'sensor.grid'},devices:[{model:'SF3000 Hybrid Pro',battery_sign:'discharge_positive',entities:{battery_power:'sensor.bat',battery_state:'sensor.status',electric_level:'sensor.soc',output_home_power:'sensor.out',ac_input_power:'sensor.in',solar_input_power:'sensor.pv'},pv_inputs:[],packs:[]}]};
   const h={states:{'sensor.grid':state(38),'sensor.bat':state(81),'sensor.status':state('discharging',''),'sensor.out':state(82),'sensor.in':state(0),'sensor.pv':state(0),'sensor.soc':state(98,'%')}};
   const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   card.setConfig(config);card.hass=h;root.querySelector('[data-motion="move"]').click();await frame();
   const mounted=root.querySelector('ha-card'),flow=root.querySelector('svg[aria-label="Live Energiefluss"]'),storage=root.querySelector('svg[aria-label="Ladezustand der Speicher"]');
   const active=d=>!!flow.querySelector('animateMotion[path="'+d+'"]');
   const snapshot=()=>({dis:active('M172 320V195'),out:active('M212 162H228'),ch:active('M160 195V320'),text:flow.textContent,storage:storage.textContent,wave:!!storage.querySelector('.storage25-wave'),diagnostic:root.querySelector('.battery-diagnostics').textContent,mounted:mounted===root.querySelector('ha-card'),flow:flow===root.querySelector('svg[aria-label="Live Energiefluss"]'),scroll:scroll.scrollTop,labelsFit:[...flow.querySelectorAll('text'),...storage.querySelectorAll('text')].every(e=>{const b=e.getBoundingClientRect(),s=e.ownerSVGElement.getBoundingClientRect();return b.left>=s.left-1&&b.right<=s.right+1&&b.top>=s.top-1&&b.bottom<=s.bottom+1;})});
   scroll.scrollTop=500;await frame();
   const discharge=snapshot();
   h.states['sensor.out']=state(0);h.states['sensor.status']=state('standby','');h.states['sensor.bat']=state(31);h.states['sensor.grid']=state(105);card.hass=h;await frame();const stopped=snapshot();
   h.states['sensor.bat']=state(17);card.hass=h;await frame();const declining=snapshot();
   h.states['sensor.bat']=state(0);card.hass=h;await frame();const standby=snapshot();
   h.states['sensor.status']=state('charging','');h.states['sensor.bat']=state(-120);h.states['sensor.in']=state(125);card.hass=h;await frame();const charge=snapshot();
   return {discharge,stopped,declining,standby,charge};
  });
  const {discharge,stopped,declining,standby,charge}=captured;
  assert.ok(discharge.dis&&discharge.out&&discharge.wave);
  assert.match(discharge.storage,/Entlädt · 81 W/);
  assert.ok(!stopped.dis&&!stopped.out&&!stopped.wave);
  assert.match(stopped.text,/0 WStandby/);assert.match(stopped.storage,/Standby/);assert.match(stopped.diagnostic,/Entladen 31 W/);
  assert.match(declining.text,/0 WStandby/);assert.match(declining.diagnostic,/Entladen 17 W/);assert.ok(!declining.dis&&!declining.wave);
  assert.match(standby.text,/0 WStandby/);assert.match(standby.storage,/Standby/);
  assert.ok(charge.ch&&!charge.dis&&charge.wave);assert.match(charge.storage,/Lädt · 120 W/);
  for(const s of Object.values(captured)){assert.ok(s.mounted&&s.flow&&s.labelsFit,JSON.stringify(s));assert.ok(Math.abs(s.scroll-discharge.scroll)<=2,JSON.stringify(s));}
  assert.deepEqual(errors,[]);
  console.log('OK: Live-Animation im mobilen Chromium, 81 → 31 → 17 → 0 W, danach Ladung; SVG-Texte passen, Scrollposition und DOM-Knoten stabil.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
