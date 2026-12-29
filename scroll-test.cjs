// Real-browser regression test, with a mobile viewport and simulated HA states.
// Install Playwright + Chromium, or set CHROMIUM_PATH to an installed browser.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
 const browser = await chromium.launch({headless:true, ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}), args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:390,height:750},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[];page.on('pageerror', e=>errors.push(String(e)));
  await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}#scroll{height:700px;overflow:auto}#scroll>*{margin:8px} #space{height:180px}</style><main id="scroll"><div id="space"></div><indevolt-energy-community-flex></indevolt-energy-community-flex></main>');
  await page.addScriptTag({path:path.join(__dirname,'indevolt-energy-community-flex.js')});
  const result=await page.evaluate(async () => {
   const card=document.querySelector('indevolt-energy-community-flex'),scroll=document.querySelector('#scroll');
   const state=v=>({state:String(v),attributes:{unit_of_measurement:'W'}});
   const config={layout:'auto',show_ecotracker:false,devices:[{model:'SF3000 Hybrid Pro',entities:{electric_level:'sensor.soc',battery_power:'sensor.bat',total_kwh:'sensor.capacity',output_home_power:'sensor.out'},pv_inputs:[{power:'sensor.pv'}],packs:[{name:'Akku',entities:{soc_level:'sensor.soc',max_temp:'sensor.temp'}}]}]};
   const h={states:{'sensor.soc':state(99),'sensor.bat':state(0),'sensor.capacity':state(5.6),'sensor.out':state(0),'sensor.pv':state(0),'sensor.temp':state(9)}};
   card.setConfig(config);card.hass=h;
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const root=card.shadowRoot, mounted=root.querySelector('ha-card'),firstSection=root.querySelector('section'),button=root.querySelector('[data-layout-mode="phone"]');
   const getText=()=>root.querySelector('.page-body').textContent;
   const checks=[];
   for(const mode of ['auto','phone']){
    root.querySelector(`[data-layout-mode="${mode}"]`).click();scroll.scrollTop=650;
    await new Promise(r=>requestAnimationFrame(r)); const start=scroll.scrollTop;
    const renders=[];let rendersCount=0;const actualRender=card.render;card.render=function(){rendersCount++;return actualRender.call(this);};
    // Unrelated state changes, then relevant updates with both reused and new states objects.
    card.hass={...h,states:{...h.states,'sensor.unrelated':state(123)}};
    renders.push(rendersCount); 
    for(let i=1;i<=12;i++){
     h.states['sensor.soc']=state(99-i);h.states['sensor.bat']=state(i*11);h.states['sensor.pv']=state(i*31);
     card.hass=i%2?h:{...h,states:{...h.states}};
     await new Promise(r=>requestAnimationFrame(r));
     checks.push({mode,start,actual:scroll.scrollTop,mounted:mounted===root.querySelector('ha-card'),section:firstSection===root.querySelector('section'),button:button===root.querySelector('[data-layout-mode="phone"]')});
    }
    card.render=actualRender;
    const text=getText();checks.push({mode,live:text.includes('87 %'),skipped:renders[0]===0});
   }
   root.querySelector('[data-tab="bat"]').click();
   const detail=root.querySelector('details');detail.open=true;await new Promise(r=>setTimeout(r,40));
   h.states['sensor.temp']=state(10);card.hass=h;await new Promise(r=>requestAnimationFrame(r));
   return {checks,detailPreserved:detail===root.querySelector('details')&&detail.open,detailsUpdated:root.querySelector('details').textContent.includes('10,0')};
  });
  assert.deepEqual(errors,[]);
  for(const c of result.checks){if('start' in c){assert.ok(c.start>0);assert.ok(Math.abs(c.actual-c.start)<=2,JSON.stringify(c));assert.ok(c.mounted&&c.section&&c.button,JSON.stringify(c));}else{assert.ok(c.live,JSON.stringify(c));assert.ok(c.skipped,JSON.stringify(c));}}
  assert.ok(result.detailPreserved);assert.ok(result.detailsUpdated);
  console.log('OK: 24 Live-Updates (Automatisch/Handy), unveränderte Scrollposition/DOM-Knoten, aktuelle Werte, keine unnötigen Updates, Akkudetails bleiben offen.');
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
