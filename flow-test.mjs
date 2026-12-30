import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const registry=new Map();
class Element{
 constructor(){this.clientWidth=390;}
 attachShadow(){this.shadowRoot={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]};}
}
runInNewContext(readFileSync('indevolt-energy-community-flex.js','utf8'),{HTMLElement:Element,window:{},customElements:{get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)},console});
const Card=registry.get('indevolt-energy-community-flex');
const state=(v,u='W')=>({state:String(v),attributes:{unit_of_measurement:u}});
const device=(n,sign='discharge_positive',extra={})=>({model:'SF3000 Hybrid Pro',battery_sign:sign,entities:{battery_power:'sensor.bat'+n,output_home_power:'sensor.out'+n,ac_input_power:'sensor.in'+n,electric_level:'sensor.soc'+n,solar_input_power:'sensor.pv'+n,...extra},pv_inputs:[],packs:[]});
const readings=(n,bat,out,ac=0,pv=0)=>Object.fromEntries(Object.entries({bat:state(bat),out:state(out),in:state(ac),pv:state(pv),soc:state(98,'%')}).map(([k,v])=>['sensor.'+k+n,v]));
const c=new Card();c.preview=true;c.setConfig({devices:[device(1)],entities:{netz_leistung:'sensor.grid'},show_ecotracker:false});
c.motion='move';
const load=(bat,out,ac=0,pv=0)=>{c.hass={states:{...readings(1,bat,out,ac,pv),'sensor.grid':state(105)}}};
const svg=c=>c.flow21();
const active=(html,path)=>html.includes('repeatCount="indefinite" path="'+path+'"');
const disPath='M172 320V195',outPath='M212 162H228',chPath='M160 195V320';
// Actual user sequence, including the lingering 31 W battery sensor value.
load(81,82);
assert.equal(c.p('dev0','pack_input_power'),81);
assert.equal(c.p('dev0','output_pack_power'),0);
assert.ok(active(svg(c),disPath)&&active(svg(c),outPath));
assert.match(c.storage25(),/Entlädt · 81 W/);
assert.match(c.storage25(),/class="storage25-wave"/);
load(31,0);
assert.equal(c.p('dev0','pack_input_power'),31);
assert.equal(c.housePower().value,105);
assert.ok(!active(svg(c),disPath)&&!active(svg(c),outPath));
assert.match(svg(c),/>31 W<[^]*>Ohne AC-Abgabe</);
assert.match(svg(c),/>Entladeleistung<\/small><strong[^>]*>31 W</);
assert.match(c.storage25(),/31 W · ohne AC-Abgabe/);
assert.doesNotMatch(c.storage25(),/class="storage25-wave"/);
assert.doesNotMatch(c.storage25(),/Standby/);
load(0,0);
assert.match(svg(c),/>Standby</);
assert.match(c.storage25(),/>Standby</);
assert.ok(!active(svg(c),disPath)&&!active(svg(c),outPath));
load(-125,0,126);
assert.ok(active(svg(c),chPath)&&!active(svg(c),disPath));
assert.match(c.storage25(),/Lädt · 125 W/);
// PV charging at zero AC output must remain animated.
load(-250,0,0,260);
assert.ok(active(svg(c),chPath));
load(31,'unavailable');
assert.ok(active(svg(c),disPath)&&!active(svg(c),outPath));
assert.doesNotMatch(svg(c),/>Ohne AC-Abgabe</);
load('unavailable',0);
assert.match(svg(c),/>Unbekannt</);
assert.doesNotMatch(c.storage25(),/Standby/);
// No forced polarity migration; both conventions and multi-device views.
c.setConfig({devices:[device(1,'charge_positive'),device(2)],show_ecotracker:false});
c.motion='move';
c.hass={states:{...readings(1,-31,0),...readings(2,81,82)}};
assert.equal(c.batteryActivity(c.sides()).discharge,112);
assert.equal(c.batteryActivity(c.sides()).disFlow,81);
assert.ok(active(svg(c),disPath)&&active(svg(c),outPath));
c.flowSide='dev0';assert.ok(!active(svg(c),disPath));assert.match(svg(c),/>Ohne AC-Abgabe</);
c.flowSide='dev1';assert.ok(active(svg(c),disPath)&&active(svg(c),outPath));
c.flowSide='all';c.hass={states:{...readings(1,-31,0),...readings(2,12,0)}};
assert.equal(c.batteryActivity(c.sides()).discharge,43);
assert.ok(!active(svg(c),disPath));assert.match(svg(c),/>43 W<[^]*>Ohne AC-Abgabe</);
// Independent equal charge/discharge readings must not be interpreted as standby.
c.setConfig({devices:[device(1,'charge_positive',{output_pack_power:'sensor.charge',pack_input_power:'sensor.discharge'})],show_ecotracker:false});
c.hass={states:{...readings(1,0,0),'sensor.charge':state(12),'sensor.discharge':state(12)}};
assert.match(svg(c),/>Laden \/ Entladen</);assert.match(c.storage25(),/>Laden \/ Entladen</);
console.log('OK: 82/81 → 0/31 → 0/0 W, keine irreführende Entladeanimation, Originalwerte, Standby, Ladung AC/PV, fehlende Sensoren, beide Vorzeichen, mehrere Geräte und getrennte Lade-/Entladesensoren.');
