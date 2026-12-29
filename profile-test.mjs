import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const registry=new Map();
class Element{constructor(){this.clientWidth=390;this.events=[]}attachShadow(){this.shadowRoot={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]}}dispatchEvent(e){this.events.push(e)}}
runInNewContext(readFileSync('indevolt-energy-community-flex.js','utf8'),{HTMLElement:Element,window:{},customElements:{get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail}},console},{timeout:1000});
const Card=registry.get('indevolt-energy-community-flex'), Editor=registry.get('indevolt-energy-community-flex-editor');
const models=[['SF2000',true],['SF3000 Hybrid Pro',true],['SF3000 AC',false],['PF2000',true],['SF1200',true],['SF2000 ECO',false],['PF2000 ECO',false],['SF3000Hybrid AC',false]];
const id='sensor.battery_power',pv='sensor.pv',energy='sensor.solar_total',charge='sensor.charge_total';
const state=(v,u)=>({state:String(v),attributes:{unit_of_measurement:u}});
const hass={states:{[id]:state(300,'W'),[pv]:state(250,'W'),[energy]:state(12,'kWh'),[charge]:state(24,'kWh')},callWS:async req=>Object.fromEntries(req.statistic_ids.map(k=>[k,[{start:Date.parse(req.start_time),change:1.75}]]))};
const make=(model,battery_sign='charge_positive')=>({model,battery_sign,entities:{battery_power:id,aggr_solar:energy,aggr_charge:charge},pv_inputs:[{power:pv,energy:''}],packs:[]});
for(const [model,solar] of models){
 const config={devices:[make(model)],show_ecotracker:false};
 const c=new Card();c.preview=true;c.setConfig(config);c.hass=hass;
 assert.equal(c.devices[0].hasPV,solar,model);assert.equal(c.channels('dev0').length,solar?1:0,model);assert.equal(c.p('dev0','solar_input_power'),solar?250:0,model);
 assert.equal(c.p('dev0','output_pack_power'),300);assert.equal(c.p('dev0','pack_input_power'),0);
 assert.equal(c.shadowRoot.innerHTML.includes('data-tab="pv"'),solar,model);
 assert.equal(c.shadowRoot.innerHTML.includes('>PV-EINGANG<'),solar,model);
 assert.match(c.shadowRoot.innerHTML,/Live-Energiefluss/);
 for(const tab of ['home','bat','winter','stats',...(solar?['pv']:[])]){c.tab=tab;c.render();assert.ok(c.shadowRoot.innerHTML.length>1000);assert.doesNotMatch(c.shadowRoot.innerHTML,/undefined kWh|NaN W/)}
 c.tab='stats';await c.history();assert.equal(c.loaded,true);assert.match(c.shadowRoot.innerHTML,/1,750 kWh/);
 const editor=new Editor();editor.setConfig(config);assert.equal(editor.shadowRoot.innerHTML.includes('devices.0.entities.solar_input_power'),solar,model);assert.equal(editor.shadowRoot.innerHTML.includes('data-action="add-pv"'),solar,model);
}
const c=new Card();c.preview=true;c.setConfig({devices:[make('SF2000'),make('PF2000 ECO','discharge_positive')],show_ecotracker:false});c.hass=hass;
assert.equal(c.both('solar_input_power'),250);assert.equal(c.p('dev1','output_pack_power'),0);assert.equal(c.p('dev1','pack_input_power'),300);
assert.equal(c.statGroups().length,1);assert.equal(c.statGroups()[0].d.key,'dev0');assert.equal(c.ids()[0],'dev0_aggr_solar');
c.flowSide='dev1';assert.doesNotMatch(c.flow21(),/>PV-EINGANG</);
c.energyKind='charge';assert.equal(c.statGroups().length,2);
c.hass={...hass,states:{[id]:state('unavailable','W')}};assert.equal(c.both('output_pack_power'),null);assert.equal(c.both('solar_input_power'),null);
// Known AC aliases must not retain an MPPT definition even if it is in imported YAML.
const e=new Editor();e.setConfig({devices:[make('SF2000')]});e.changed({dataset:{path:'devices.0.model',kind:'model'},value:'SF2000 ECO'});assert.equal(e._config.devices[0].pv_inputs.length,0);assert.doesNotMatch(e.shadowRoot.innerHTML,/devices\.0\.entities\.solar_input_power/);e.changed({dataset:{path:'devices.0.model',kind:'model'},value:'SF2000'});assert.equal(e._config.devices[0].pv_inputs.length,4);
console.log('OK: 7 Geräteprofile und AC-Alias, kein MPPT bei AC/ECO, gemischte Geräte, Vorzeichen, fehlende Werte, alle Ansichten, Statistik, Editor-Modellwechsel.');
