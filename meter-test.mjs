import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const registry=new Map();
class Element{
 constructor(){this.clientWidth=390;this.events=[];}
 attachShadow(){this.shadowRoot={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]};}
 dispatchEvent(e){this.events.push(e);}
}
class Event{constructor(type,options){this.type=type;this.detail=options.detail;}}
runInNewContext(readFileSync('indevolt-energy-community-flex.js','utf8'),{HTMLElement:Element,CustomEvent:Event,window:{},customElements:{get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)},console});
const Card=registry.get('indevolt-energy-community-flex'), Editor=registry.get('indevolt-energy-community-flex-editor');
const state=(v,u)=>({state:String(v),attributes:{unit_of_measurement:u}});
const roles={netz_leistung:'sensor.grid',eco_netzbezug:'sensor.import',eco_einspeisung:'sensor.export',netz_phase_a_leistung:'sensor.l1',netz_phase_b_leistung:'sensor.l2',netz_phase_c_leistung:'sensor.l3'};
const states={'sensor.grid':state(0.35,'kW'),'sensor.import':state(25000,'Wh'),'sensor.export':state(12,'kWh'),'sensor.l1':state(500,'W'),'sensor.l2':state(-200,'W'),'sensor.l3':state(50,'W'),'sensor.old_grid':state(50,'W'),'sensor.old_monitor':state(-75,'W'),'sensor.old_import':state(2,'kWh'),'sensor.house':state(666,'W')};
const legacy={netz_leistung:'sensor.old_grid',eco_leistung:'sensor.old_monitor',eco_netzbezug:'sensor.old_import',house_power:'sensor.house'};
const types=[['shelly','Shelly'],['indevolt','Indevolt Smartmeter'],['ecotracker','Ecotracker'],['solarman_ir','Solarman IR Zählerleser']];
const profiles=Object.fromEntries(types.map(([k])=>[k,{sign:'import_positive',entities:{...roles}}]));
const make=(c,live=states)=>{const a=new Card();a.preview=true;a.setConfig({devices:[],entities:legacy,show_ecotracker:false,...c});a.hass={states:live};return a;};
for(const [type,label] of types){
 const c=make({meter_type:type,meter_profiles:profiles});
 assert.equal(c.gridPower(),350);assert.equal(c.monitorPower(),350);
 assert.equal(c.meterLabel(),label);assert.equal(c.v('house_power'),666);
 assert.match(c.ecoPanel(),/350 W/);assert.match(c.ecoPanel(),/25,0000 kWh/);
 assert.match(c.flow21(),/350 W/);
 assert.equal(c.ecoUnit('eco_netzbezug'),.001);
 assert.equal(c.entity('eco_netzbezug'),'sensor.import');
}
const old=make({});assert.equal(old.gridPower(),50);assert.equal(old.monitorPower(),-75);assert.equal(old.entity('eco_netzbezug'),'sensor.old_import');
const empty=make({meter_type:'shelly'});assert.equal(empty.gridPower(),null);assert.equal(empty.monitorPower(),null);assert.equal(empty.entity('eco_netzbezug'),null);assert.doesNotMatch(empty.ecoPanel(),/Phasenleistung/);
const inverted=make({meter_type:'shelly',meter_profiles:{shelly:{sign:'export_positive',entities:roles}}});
assert.equal(inverted.gridPower(),-350);assert.equal(inverted.meterPower('netz_phase_a_leistung'),-500);assert.match(inverted.ecoPanel(),/Netzeinspeisung/);
const phases={...roles,netz_leistung:''};
assert.equal(make({meter_type:'shelly',meter_profiles:{shelly:{entities:phases}}}).gridPower(),350);
assert.equal(make({meter_type:'shelly',meter_profiles:{shelly:{entities:{...phases,netz_phase_c_leistung:''}}}}).gridPower(),null);
assert.equal(make({meter_type:'shelly',meter_profiles:{shelly:{entities:{...phases,netz_phase_c_leistung:roles.netz_phase_a_leistung}}}}).gridPower(),null);
assert.equal(make({meter_type:'shelly',meter_profiles:profiles},{...states,'sensor.grid':state('unavailable','W')}).gridPower(),null);
assert.equal(make({meter_type:'shelly',meter_profiles:profiles},{...states,'sensor.grid':state(99,'kWh')}).gridPower(),null);
assert.equal(make({meter_type:'shelly',meter_profiles:profiles},{...states,'sensor.grid':state(0,'W')}).gridPower(),0);
const e=new Editor();e.setConfig({devices:[],entities:legacy});
for(const [key,label] of types){assert.ok(e.shadowRoot.innerHTML.includes('value="'+key+'"'));assert.ok(e.shadowRoot.innerHTML.includes(label));}
e.changed({dataset:{path:'meter_type',kind:'meter'},value:'shelly'});
assert.equal(e._config.show_ecotracker,true);assert.match(e.shadowRoot.innerHTML,/meter_profiles\.shelly\.entities\.netz_leistung/);
e.action({action:'copy-legacy-meter',device:'',index:''});assert.equal(e._config.meter_profiles.shelly.entities.netz_leistung,'sensor.old_grid');
e.changed({dataset:{path:'meter_profiles.shelly.entities.netz_leistung',kind:'entity'},value:'sensor.grid'});
e.changed({dataset:{path:'meter_type',kind:'meter'},value:'ecotracker'});
assert.equal(e._config.meter_profiles.ecotracker.entities.netz_leistung,'');assert.equal(e._config.meter_profiles.shelly.entities.netz_leistung,'sensor.grid');
e.changed({dataset:{path:'meter_type',kind:'meter'},value:'shelly'});
assert.equal(e._config.meter_profiles.shelly.entities.netz_leistung,'sensor.grid');
assert.equal(e._config.entities.netz_leistung,'sensor.old_grid');
const stats=make({meter_type:'shelly',meter_profiles:profiles});
stats.config.show_ecotracker=true;
stats.h.callWS=async request=>{
 assert.deepEqual([...request.statistic_ids],['sensor.import','sensor.export']);
 return {'sensor.import':[ {start:Date.parse(request.start_time),change:1500} ],'sensor.export':[ {start:Date.parse(request.start_time),change:.75} ]};
};
await stats.ecoHistory();
assert.equal(stats.ecoCache[stats.ecoKey()].values[0],1.5);
assert.equal(stats.ecoCache[stats.ecoKey()].values[1],.75);
console.log('OK: vier Zählerprofile, Legacy-Kompatibilität, getrennte Zuordnungen, Vorzeichen, Einheiten, Phasen-Summe, kein Fremdzähler-Fallback, Statistik und Editor-Wechsel.');

// Whole-home AC balance. Exact zeros are real readings, not missing values.
const dev=(n)=>({model:'SF3000 Hybrid Pro',entities:{output_home_power:'sensor.out'+n,ac_input_power:'sensor.in'+n},pv_inputs:[],packs:[]});
const balance=(grid,out,ac,options={},extra={},units='W')=>{
 const s={'sensor.grid':state(grid,units),'sensor.out1':state(out,units),'sensor.in1':state(ac,units),...extra};
 return make({devices:[dev(1)],entities:{},meter_type:'shelly',meter_profiles:profiles,...options},s);
};
const expected=(card,value,source='estimated')=>{
 assert.equal(card.housePower().value,value);assert.equal(card.housePower().source,source);
};
expected(balance(202,0,0),202);
assert.match(balance(202,0,0).flow21(),/>202 W<[^]*>Gesamt · berechnet</);
expected(balance(132,300,0),432);
expected(balance(132,0,100),32);
expected(balance(-400,600,0),200);
expected(balance(200,0,200),0);
expected(balance(-400,0,0),null,'missing');
expected(balance('unavailable',0,0),null,'missing');
expected(balance(202,'unavailable',0),null,'missing');
expected(balance(202,0,'unknown'),null,'missing');
expected(balance(202,-10,0),null,'missing');
expected(balance(.132,.3,0,{},{} ,'kW'),432);
expected(balance(202,0,0,{},{} ,'kWh'),null,'missing');
expected(balance(202,0,0,{estimate_house_power:false}),null,'missing');
expected(balance(202,0,0,{estimate_house_power:false,entities:{house_power:'sensor.house'}},{'sensor.house':state(.123,'kW')}),123,'measured');
expected(balance(202,0,0,{entities:{house_power:'sensor.house'}},{'sensor.house':state('unavailable','W')}),202);
const multi=balance(132,300,0,{devices:[dev(1),dev(2)]},{'sensor.out2':state(50,'W'),'sensor.in2':state(10,'W')});
expected(multi,472);multi.flowSide='dev0';expected(multi,472);assert.match(multi.flow21(),/>472 W<[^]*>Gesamt · berechnet</);
expected(balance(132,300,0,{devices:[dev(1),dev(2)]}),null,'missing');
expected(balance(132,300,0,{devices:[dev(1),dev(1)]}),null,'missing');
expected(balance(132,0,0,{meter_type:'manual',entities:{netz_leistung:'sensor.grid'}}),132);
const negativeGrid=balance(-132,0,0,{meter_profiles:{shelly:{sign:'export_positive',entities:roles}}});
expected(negativeGrid,132);
const houseEditor=new Editor();houseEditor.setConfig({devices:[dev(1)]});
assert.equal(houseEditor._config.estimate_house_power,true);
assert.match(houseEditor.shadowRoot.innerHTML,/Hausverbrauch automatisch berechnen/);
houseEditor.changed({dataset:{path:'estimate_house_power',kind:'boolean'},checked:false});
assert.equal(houseEditor._config.estimate_house_power,false);
console.log('OK: Hausverbrauch aus Netz- und AC-Livewerten, Messsensor-Vorrang, Netzbezug/Einspeisung/Netzladung, Nullwerte, kW, fehlende/inkonsistente Messungen, getrennte Geräteansicht, Mehrgeräte und Editor-Abschaltung.');

// Beta 11: independent phase-only source. Never mix the readings or statistics.
const ecoprofile={sign:'import_positive',entities:{netz_leistung:'sensor.eco_grid',eco_netzbezug:'sensor.eco_import',eco_einspeisung:'sensor.eco_export'}};
const phaseprofile={name:'Shelly Pro 3EM',sign:'export_positive',entities:{
 netz_phase_a_leistung:'sensor.shelly_l1',netz_phase_b_leistung:'sensor.shelly_l2',netz_phase_c_leistung:'sensor.shelly_l3',
 // Unrelated keys must be ignored, even if supplied in YAML.
 netz_leistung:'sensor.shelly_grid',eco_netzbezug:'sensor.shelly_import',eco_einspeisung:'sensor.shelly_export'}};
const combined={meter_type:'ecotracker',meter_profiles:{ecotracker:ecoprofile,shelly:{entities:roles}},phase_meter_type:'shelly',phase_meter_profiles:{shelly:phaseprofile},devices:[dev(1)],price_per_kwh:.3029};
const combinedStates={...states,'sensor.eco_grid':state(154,'W'),'sensor.eco_import':state(1500,'kWh'),'sensor.eco_export':state(500,'kWh'),
 'sensor.shelly_l1':state(-54.3,'W'),'sensor.shelly_l2':state(-.0932,'kW'),'sensor.shelly_l3':state(-7.9,'W'),
 'sensor.shelly_grid':state(155.4,'W'),'sensor.shelly_import':state(70,'kWh'),'sensor.shelly_export':state(99,'kWh'),
 'sensor.out1':state(0,'W'),'sensor.in1':state(0,'W')};
const twin=make({...combined,entities:{}},combinedStates);
assert.equal(twin.gridPower(),154);assert.equal(twin.monitorPower(),154);expected(twin,154);
assert.equal(twin.meterLabel(),'Ecotracker');assert.equal(twin.phaseMeterLabel(),'Shelly Pro 3EM');
assert.equal(twin.meterPower('netz_phase_a_leistung'),54.3);
assert.ok(Math.abs(twin.meterPower('netz_phase_b_leistung')-93.2)<.00001);
assert.equal(twin.meterPower('netz_phase_c_leistung'),7.9);
assert.match(twin.ecoPanel(),/Phasenleistung · Shelly Pro 3EM/);assert.match(twin.ecoPanel(),/154 W/);
assert.match(twin.ecoPanel(),/54,3 W/);assert.match(twin.ecoPanel(),/93,2 W/);assert.match(twin.ecoPanel(),/7,9 W/);
assert.equal(twin.config.phase_meter_profiles.shelly.entities.eco_netzbezug,undefined);
assert.equal(twin.entity('eco_netzbezug'),'sensor.eco_import');assert.equal(twin.entity('eco_einspeisung'),'sensor.eco_export');
twin.config.show_ecotracker=true;
let requests=0;
twin.h.callWS=async request=>{
 requests++;assert.deepEqual([...request.statistic_ids],['sensor.eco_import','sensor.eco_export']);
 return {'sensor.eco_import':[{start:Date.parse(request.start_time),change:2.21}],'sensor.eco_export':[{start:Date.parse(request.start_time),change:0}]};
};
for(const period of ['day','month','year','years']){
 twin.ecoPeriod=period;await twin.ecoHistory();
 assert.equal(twin.ecoCache[twin.ecoKey()].values[0],2.21);assert.equal(twin.ecoCache[twin.ecoKey()].values[1],0);
 assert.match(twin.ecoPanel(),/0,67 €/);
}
assert.equal(requests,4);
const failed=make(combined,{...combinedStates,'sensor.eco_grid':state('unavailable','W'),'sensor.eco_import':state('unavailable','kWh')});
assert.equal(failed.gridPower(),null);assert.equal(failed.monitorPower(),null);
assert.equal(failed.meterPower('netz_phase_a_leistung'),54.3);
assert.equal(make(combined,{...combinedStates,'sensor.shelly_l1':state('unavailable','W')}).meterPower('netz_phase_a_leistung'),null);
// No hidden fallback to secondary phases when the main meter has no total sensor.
const noMainTotal={...combined,meter_profiles:{ecotracker:{entities:{...ecoprofile.entities,netz_leistung:''}}}};
assert.equal(make(noMainTotal,combinedStates).gridPower(),null);
const primaryOwnPhases={...noMainTotal,meter_profiles:{ecotracker:{entities:{...roles,netz_leistung:''}}}};
assert.equal(make(primaryOwnPhases,combinedStates).gridPower(),350);
const same=make({...combined,phase_meter_type:'same'},combinedStates);
assert.equal(same.gridPower(),154);assert.equal(same.entity('netz_phase_a_leistung'),null);
assert.doesNotMatch(same.ecoPanel(),/Phasenleistung/);
const hidden=make({...combined,show_phases:false},combinedStates);assert.doesNotMatch(hidden.ecoPanel(),/Phasenleistung/);
const blank=make({...combined,phase_meter_profiles:{}},combinedStates);assert.equal(blank.gridPower(),154);assert.equal(blank.entity('netz_phase_a_leistung'),null);
assert.match(blank.ecoPanel(),/Keine Daten/);
const edit=new Editor();edit.setConfig({meter_profiles:profiles,meter_type:'shelly'});
assert.equal(edit._config.phase_meter_type,'same');
edit.changed({dataset:{path:'phase_meter_type',kind:'phase-meter'},value:'shelly'});
assert.match(edit.shadowRoot.innerHTML,/phase_meter_profiles\.shelly\.entities\.netz_phase_a_leistung/);
edit.action({action:'copy-primary-phases'});
assert.equal(edit._config.phase_meter_profiles.shelly.entities.netz_phase_a_leistung,'sensor.l1');
edit.changed({dataset:{path:'phase_meter_profiles.shelly.entities.netz_phase_a_leistung',kind:'entity'},value:'sensor.custom_phase'});
edit.action({action:'copy-primary-phases'});
assert.equal(edit._config.phase_meter_profiles.shelly.entities.netz_phase_a_leistung,'sensor.custom_phase');
edit.changed({dataset:{path:'meter_type',kind:'meter'},value:'ecotracker'});
edit.changed({dataset:{path:'phase_meter_type',kind:'phase-meter'},value:'same'});
edit.changed({dataset:{path:'phase_meter_type',kind:'phase-meter'},value:'shelly'});
assert.equal(edit._config.phase_meter_profiles.shelly.entities.netz_phase_a_leistung,'sensor.custom_phase');
assert.equal(edit._config.meter_profiles.shelly.entities.netz_phase_a_leistung,'sensor.l1');
console.log('OK: kombinierte Zählerprofile – Ecotracker-Netzwerte/Statistik/Kosten, Shelly-Phasen, unabhängige Vorzeichen, Einheiten, Quellenlabel, Ausfälle, kein Fremdzähler-Fallback, getrennte Zuordnung und Rückkehr zum Einzelzähler.');
