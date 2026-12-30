import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const registry=new Map();
class Element{
 constructor(){this.events=[];}
 attachShadow(){this.shadowRoot={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]};}
 dispatchEvent(e){this.events.push(e);}
}
class Event{constructor(type,options){this.type=type;this.detail=options.detail;}}
runInNewContext(readFileSync('indevolt-energy-community-flex.js','utf8'),{HTMLElement:Element,CustomEvent:Event,window:{},customElements:{get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)},console});
const Editor=registry.get('indevolt-energy-community-flex-editor');
const devices=[
 {id:'storageA',manufacturer:'Indevolt',model:'SF2000',name_by_user:'SF3000Hybrid Pro'},
 {id:'storageB',manufacturer:'Indevolt',model:'SF2000 ECO',name:'ECO'},
 {id:'meterA',manufacturer:'Shelly',model:'Shelly Pro 3EM',name:'Hauszähler'},
 {id:'plug',manufacturer:'Shelly',model:'Shelly Plus 1PM',name:'Steckdose'},
 {id:'meterB',manufacturer:'Indevolt',model:'Smart Meter',name:'Indevolt Smartmeter'},
 {id:'meterC',manufacturer:'everHome',model:'EcoTracker'},
 {id:'meterD',manufacturer:'Solarman',model:'IR Meter'},
 {id:'unrelated',manufacturer:'Solarman',model:'Solar inverter'}
];
const entries=[],states={};
function add(device,platform,suffix,unit,state='0',opts={}){
 const id=(opts.domain||'sensor')+'.'+device.toLowerCase()+'_'+suffix;
 entries.push({device_id:device,platform,entity_id:id,original_name:suffix,disabled_by:opts.disabled?'integration':null,...opts.registry});
 if(!opts.disabled)states[id]={state,attributes:{unit_of_measurement:unit,friendly_name:suffix}};
 return id;
}
const a=(suffix,unit,state,opts)=>add('storageA','indevolt',suffix,unit,state,opts);
const out=a('ac_ausgangsleistung','W'),input=a('ac_eingangsleistung','W'),soc=a('batterie_ladezustand','%','99'),bat=a('batterieleistung','W'),cap=a('nennkapazitat','kWh','5.6'),limit=a('entladegrenze','%','5',{domain:'number'});
const batteryState=a('lade_entladezustand_der_batterie','','standby');
const main=a('haupt_ladestand','%','99',{disabled:true}),temp=a('haupt_temperatur','°C','9'),pack2=a('akkupack_2_ladestand','%','98');
a('akkupack_2_mos_temperatur','°C');const packtemp=a('akkupack_2_temperatur','°C');
a('akkupack_3_ladestand','%','0',{disabled:true});
const pv=[1,2,3,4].map(n=>a('dc_eingangsleistung_'+n,'W'));
a('ac_ausgangsenergie_insgesamt','kWh');a('ac_eingangsenergie_insgesamt','kWh');a('batterie_gesamtentladeenergie','kWh');a('batterie_gesamtladeenergie','kWh');a('kumulierte_erzeugung','kWh');a('tageserzeugung','kWh');
a('grid_voltage','A'); // wrong unit
a('geratetemperatur','°C');a('device_temperature','°C'); // ambiguous, not chosen
a('maximale_ac_ausgangsleistung','W','1000',{domain:'number'}); // setting, not a sensor
add('storageB','indevolt','battery_soc','%');add('storageB','indevolt','pv_1_power','W');
const m=(suffix,unit,state)=>add('meterA','shelly',suffix,unit,state);
const grid=m('leistung','W','132'),imp=m('energie','kWh'),exp=m('energieeinspeisung','kWh');
const phases=['a','b','c'].map(p=>m('phase_'+p+'_leistung','W'));
m('phase_c_energie','kWh');m('scheinleistung','VA');
add('plug','shelly','leistung','W');add('meterB','indevolt','grid_power','W');add('meterC','everhome','grid_power','W');add('meterD','solarman','grid_power','W');
const hass={states,callWS:async ({type})=>type==='config/device_registry/list'?devices:type==='config/entity_registry/list'?entries:[]};
const plain=v=>JSON.parse(JSON.stringify(v));
const e=new Editor();e.setConfig({});e.hass=hass;
const before=plain(e._config);await e.startWizard();
assert.equal(e._wizard.storage.length,2);assert.equal(e._wizard.meters.length,4);assert.equal(e._wizard.storage[0].model,'SF3000 Hybrid Pro');
assert.match(e.shadowRoot.innerHTML,/Gerätemodell|Indevolt-Speicher/);
e._wizard.selected.storageA={model:e._wizard.storage[0].model,sign:'charge_positive'};
e._wizard.meter='meterA';e.wizardReview();
assert.deepEqual(plain(e._config),before);assert.equal(e.events.length,0);
const proposal=plain(e._wizard.review.config),d=proposal.devices[0],meter=proposal.meter_profiles.shelly.entities;
assert.equal(proposal.devices.length,1);assert.equal(d.model,'SF3000 Hybrid Pro');
assert.equal(d.entities.electric_level,soc);assert.equal(d.entities.output_home_power,out);assert.equal(d.entities.ac_input_power,input);assert.equal(d.entities.battery_power,bat);assert.equal(d.entities.battery_state,batteryState);assert.equal(d.entities.total_kwh,cap);assert.equal(d.entities.discharge_limit,limit);
assert.equal(d.entities.hyper_tmp,undefined);assert.equal(d.entities.grid_voltage,undefined);
assert.deepEqual(d.pv_inputs.map(p=>p.power),pv);assert.equal(d.packs.length,2);assert.equal(d.packs[0].entities.soc_level,undefined);assert.equal(d.packs[0].entities.max_temp,temp);assert.equal(d.packs[1].entities.soc_level,pack2);assert.equal(d.packs[1].entities.max_temp,packtemp);
assert.equal(meter.netz_leistung,grid);assert.equal(meter.eco_netzbezug,imp);assert.equal(meter.eco_einspeisung,exp);assert.deepEqual(['a','b','c'].map(p=>meter['netz_phase_'+p+'_leistung']),phases);
assert.match(e.shadowRoot.innerHTML,/Haupt-Ladestand fehlt/);
e.wizardApply();assert.equal(e.events.length,1);assert.equal(e._config.show_ecotracker,true);assert.match(e.shadowRoot.innerHTML,/Expertenmodus/);
// Rerun after actual main SOC activation. Existing mappings preserved; no duplicates.
entries.find(x=>x.entity_id===main).disabled_by=null;states[main]={state:'99',attributes:{unit_of_measurement:'%'}};
e._config.devices[0].entities.output_home_power='sensor.user_custom';e._config.background_flow='/local/example.jpg';
await e.startWizard();e._wizard.selected.storageA={model:'SF2000',sign:'discharge_positive'};e._wizard.selected.storageB={model:'SF2000 ECO',sign:'charge_positive'};e.wizardReview();e.wizardApply();
assert.equal(e._config.devices.length,2);assert.equal(e._config.devices[0].model,'SF3000 Hybrid Pro');assert.equal(e._config.devices[0].entities.output_home_power,'sensor.user_custom');assert.equal(e._config.devices[0].battery_sign,'charge_positive');assert.equal(e._config.devices[0].packs[0].entities.soc_level,main);assert.equal(e._config.devices[1].pv_inputs.length,0);assert.equal(e._config.background_flow,'/local/example.jpg');
// Conflicting previous meter profile must not be overwritten or merged.
e._config.meter_profiles.shelly.entities.netz_leistung='sensor.different_meter';await e.startWizard();e._wizard.meter='meterA';e.wizardReview();assert.ok(e._wizard.review.errors.length);const eventCount=e.events.length;e.wizardApply();assert.equal(e.events.length,eventCount);
const failure=new Editor();failure.setConfig({});failure.hass={states,callWS:async()=>{throw new Error('denied')}};await failure.startWizard();assert.match(failure.shadowRoot.innerHTML,/Keine passenden Geräte gefunden/);assert.match(failure.shadowRoot.innerHTML,/Expertenmodus/);assert.equal(failure.events.length,0);
console.log('OK: Einrichtungsassistent – Geräteerkennung, Zuordnung, Einheiten, deaktivierter Hauptakku, PV/AC, Shelly ohne Steckdosen, Schutz bestehender Konfigurationen, Freigabe und Registry-Fallback.');
