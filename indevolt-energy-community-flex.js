// Indevolt Energy 1.0.0-beta.11 – Community-Vorlage.
// Eigenständige, nur lesende Karte: Entitäten im Editor oder per YAML zuordnen.
(()=> {
const TYPE='custom:indevolt-energy-community-flex';
const DISPLAY_VERSION='1.0 BETA 11';
const LAYOUTS=[['auto','Automatisch'],['phone','Handy'],['tablet','Tablet'],['desktop','Rechner']];
const isLayout=v=>LAYOUTS.some(([k])=>k===v);
const layoutMode=v=>isLayout(v)?v:'auto';
const LAYOUT_STORAGE='indevolt-energy-community-flex:layout:';
// Determine the layout from the space provided to the card by Home Assistant,
// not from the surrounding screen. A manual selection never forces an overflow.
const layoutForWidth=(mode,width)=>{
 if(mode==='phone'||!Number.isFinite(width)||width<620)return 'phone';
 if(mode==='tablet'||width<1050)return 'tablet';
 return 'desktop';
};
const clone=v=>JSON.parse(JSON.stringify(v));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title=(v,fallback)=>typeof v==='string'&&v.trim()?v.trim():fallback;
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const list=v=>Array.isArray(v)?v:[];
// Keep the live card, its scroll anchors and existing controls mounted when
// Home Assistant pushes new sensor states. Only changed DOM nodes are patched.
function patchChildren(parent, nextParent){
 const desired=Array.from(nextParent.childNodes);
 for(let i=0;i<desired.length;i++){
  const next=desired[i],current=parent.childNodes[i];
  if(!current){parent.appendChild(next.cloneNode(true));continue;}
  if(current.nodeType!==next.nodeType||current.nodeName!==next.nodeName||current.namespaceURI!==next.namespaceURI){
   parent.replaceChild(next.cloneNode(true),current);continue;
  }
  if(current.nodeType===1){
   for(const a of Array.from(current.attributes))if(!next.hasAttributeNS(a.namespaceURI,a.localName))current.removeAttributeNS(a.namespaceURI,a.localName);
   for(const a of Array.from(next.attributes))if(current.getAttributeNS(a.namespaceURI,a.localName)!==a.value)current.setAttributeNS(a.namespaceURI,a.name,a.value);
   patchChildren(current,next);
  }else if(current.nodeValue!==next.nodeValue)current.nodeValue=next.nodeValue;
 }
 while(parent.childNodes.length>desired.length)parent.removeChild(parent.lastChild);
}
function updateLiveMarkup(root, markup){
 // The first render mounts the card; later renders never replace its root.
 if(!root.firstChild||!root.ownerDocument||!root.childNodes){root.innerHTML=markup;return;}
 const next=root.ownerDocument.createElement('template');next.innerHTML=markup;
 patchChildren(root,next.content);
}

// Only local Home Assistant image paths and bounded image data are accepted.
// No remote image requests, scripts or SVG data URIs.
const PHOTO_FIELDS=['background_solar','background_flow'];
const safePhoto=value=>{
 if(typeof value!=='string')return '';
 const v=value.trim();
 if(v.length<=600000&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v))return v;
 if(/^\/local\/[A-Za-z0-9_./%+~ -]+\.(?:jpe?g|png|webp)(?:\?v=[A-Za-z0-9._-]+)?$/i.test(v)&&!v.includes('..')&&!/%(?:2e|2f|5c)/i.test(v))return v.replace(/ /g,'%20');
 return '';
};
const solarBg=(value,night,hero=false)=>{
 const photo=safePhoto(value);
 // Preserve the original brightness of custom photos, even at night.
 if(photo)return 'url('+photo+') center/cover';
 return hero?'radial-gradient(ellipse at 85% 15%,#806a28 0%,transparent 55%),linear-gradient(145deg,#173b56,#0d2539 62%,#12202c)':'linear-gradient(145deg,'+(night?'#101e2b,#101a25':'#294f6b,#132c40 65%,#12202c')+')';
};
async function photoFromFile(file){
 if(!file||file.size>20*1024*1024)throw new Error('Bitte ein Bild mit höchstens 20 MB auswählen.');
 if(file.type&&!file.type.startsWith('image/'))throw new Error('Bitte eine Bilddatei auswählen.');
 const objectUrl=URL.createObjectURL(file);
 try{
  const img=new Image();
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('Bildformat nicht unterstützt. Bitte JPEG, PNG oder WebP verwenden.'));img.src=objectUrl;});
  if(!img.naturalWidth||!img.naturalHeight)throw new Error('Dieses Bild konnte nicht gelesen werden.');
  const scale=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
  canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Bildkonvertierung konnte nicht gestartet werden.');
  ctx.fillStyle='#132c40';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  let result='';
  for(const quality of [.84,.72,.60,.48,.36]){result=canvas.toDataURL('image/jpeg',quality);if(safePhoto(result))return result;}
  throw new Error('Dieses Foto ist zu groß. Bitte ein kleineres Foto oder einen /local/-Pfad verwenden.');
 }finally{URL.revokeObjectURL(objectUrl);}
}
const DEVICE_FIELDS=[
 ['solar_input_power','PV-Eingangsleistung gesamt (W)'],['output_home_power','AC-Ausgangsleistung (W)'],['ac_input_power','AC-Eingangsleistung (W)'],['battery_power','Akkuleistung mit Vorzeichen (W)'],
 ['battery_state','Lade-/Entladezustand (automatisch oder manuell)'],
 ['output_pack_power','Ladeleistung (W, optional separat)'],['pack_input_power','Entladeleistung (W, optional separat)'],
 ['electric_level','Ladezustand (%)'],['daily_production','Solarertrag heute (kWh)'],['grid_voltage','Netzspannung (V)'],['grid_frequency','Netzfrequenz (Hz)'],['remaining_time','Restzeit Laden/Entladen (min)'],['heat_state','Heizung (on/off)'],
 ['hyper_tmp','Gerätetemperatur (°C)'],
 ['total_kwh','Kapazität (kWh)'],['available_kwh','Entladbare Kapazität (kWh, optionaler Messsensor)'],['discharge_limit','Entladegrenze (%, automatisch oder manuell)'],
 ['aggr_solar','Solarenergie gesamt (kWh)'],['aggr_output_home','AC-Ausgangsenergie gesamt (kWh)'],['aggr_ac_input','AC-Eingangsenergie gesamt (kWh)'],
 ['aggr_charge','Ladeenergie gesamt (kWh)'],['aggr_discharge','Entladeenergie gesamt (kWh)']
];
const PACK_FIELDS=[
 ['soc_level','Ladezustand (%)'],['max_temp','Akkutemperatur (°C)'],['power','Leistung (W)'],
 ['batcur','Batteriestrom (A)'],['total_vol','Gesamtspannung (V)'],['cycles','Ladezyklen'],['mos_temp','MOS-Temperatur (°C)'],['heating','Heizung (on/off)']
];
const GLOBAL_FIELDS=[
 ['sonne','Sonnenstand (z. B. sun.sun)'],['manager_global_soc','Manager: Gesamtladezustand (%)'],
 ['manager_total_kwh','Manager: Gesamtkapazität (kWh)'],['manager_available_kwh','Manager: Verfügbare Kapazität (kWh, falls vorhanden)'],
 ['netz_leistung','Netzleistung (W; + Bezug / − Einspeisung)'],['house_power','Gesamter Hausverbrauch (W, optional)'],['netz_phase_a_leistung','Phase L1 (W)'],
 ['netz_phase_b_leistung','Phase L2 (W)'],['netz_phase_c_leistung','Phase L3 (W)'],
 ['eco_leistung','Smart Meter Netzleistung (W)'],['eco_netzbezug','Smart Meter Bezugszähler (Wh/kWh/MWh)'],
 ['eco_einspeisung','Smart Meter Einspeisezähler (Wh/kWh/MWh)']
];
// Only the main meter supplies grid flow and energy statistics. An optional, independent meter can supply display-only phases.
// Legacy configuration remains untouched; named profiles keep separate mappings.
const METER_TYPES=[['manual','Bisherige Zuordnung (manuell)'],['shelly','Shelly'],['indevolt','Indevolt Smartmeter'],['ecotracker','Ecotracker'],['solarman_ir','Solarman IR Zählerleser']];
const meterType=v=>METER_TYPES.some(([key])=>key===v)?v:'manual';
const METER_FIELDS=[
 ['netz_leistung','Netzleistung gesamt (W/kW; mit Vorzeichen)'],
 ['eco_netzbezug','Netzbezug gesamt – kumulativer Zähler (Wh/kWh/MWh)'],
 ['eco_einspeisung','Netzeinspeisung gesamt – kumulativer Zähler (Wh/kWh/MWh)'],
 ['netz_phase_a_leistung','Phase L1 (W/kW, optional)'],
 ['netz_phase_b_leistung','Phase L2 (W/kW, optional)'],
 ['netz_phase_c_leistung','Phase L3 (W/kW, optional)']
];
const PHASE_FIELDS=METER_FIELDS.slice(3);
const phaseRoles=PHASE_FIELDS.map(([k])=>k);
const primaryPhaseRoles=phaseRoles.map(k=>'primary_'+k);
const PHASE_METER_TYPES=[['same','Hauptzähler verwenden (Standard)'],['manual','Manuell (separat)'],...METER_TYPES.slice(1)];
const phaseMeterType=v=>PHASE_METER_TYPES.some(([key])=>key===v)?v:'same';
const meterTypeLabel=v=>v==='manual'?'Smart Meter':METER_TYPES.find(([k])=>k===v)?.[1]||'Smart Meter';
const meterSign=v=>v==='export_positive'?'export_positive':'import_positive';
const MODELS=["SF2000", "SF3000 Hybrid Pro", "SF3000 AC", "PF2000", "SF1200", "SF2000 ECO", "PF2000 ECO"];
const NO_PV=new Set(['SF3000 AC','SF3000 Hybrid AC','SF3000 AC Pro','SolidFlex 3000 Hybrid AC','SF2000 ECO','PF2000 ECO','SolidFlex 3000 AC','SolidFlex 2000 ECO','PowerFlex 2000 ECO']);
const modelKey=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^solidflex/,'sf').replace(/^powerflex/,'pf');
const hasPV=model=>!Array.from(NO_PV).some(v=>modelKey(v)===modelKey(model));
const newDevice=(model='SF2000')=>({model,name:'',short_name:'',stat_label:'',battery_sign:'charge_positive',entities:{},pv_inputs:hasPV(model)?Array.from({length:4},()=>({power:'',energy:''})):[],packs:[]});
const newPack=()=>({name:'',entities:{}});
function normalize(input){
 const c=clone(object(input));
 if(!Array.isArray(c.devices))c.devices=[newDevice()];
 c.type=TYPE;
 c.entities=object(c.entities);
 c.devices=list(c.devices).map(d=>{d=object(d);return {...d,entities:object(d.entities),battery_sign:d.battery_sign==='discharge_positive'?'discharge_positive':'charge_positive',pv_inputs:hasPV(d.model)?list(d.pv_inputs).map(p=>object(p)):[],packs:list(d.packs).map(p=>({...object(p),entities:object(p?.entities)}))}});
 c.show_ecotracker=c.show_ecotracker===true;
 c.meter_type=meterType(c.meter_type);
 // Normalize only known keys and keep the four provider configurations separate.
 const raw=object(c.meter_profiles);
 c.meter_profiles=Object.fromEntries(METER_TYPES.slice(1).map(([k])=>{
  const profile=object(raw[k]),entities=object(profile.entities);
  return [k,{sign:meterSign(profile.sign),entities:Object.fromEntries(METER_FIELDS.map(([key])=>[key,typeof entities[key]==='string'?entities[key].trim():'']))}];
 }));
 c.phase_meter_type=phaseMeterType(c.phase_meter_type);
 const phaseRaw=object(c.phase_meter_profiles);
 c.phase_meter_profiles=Object.fromEntries(PHASE_METER_TYPES.slice(1).map(([k])=>{
  const profile=object(phaseRaw[k]),entities=object(profile.entities);
  return [k,{name:typeof profile.name==='string'?profile.name.trim():'',sign:meterSign(profile.sign),entities:Object.fromEntries(PHASE_FIELDS.map(([key])=>[key,typeof entities[key]==='string'?entities[key].trim():'']))}];
 }));
 c.show_phases=c.show_phases!==false;
 c.estimate_house_power=c.estimate_house_power!==false;
 c.price_per_kwh=c.price_per_kwh??null;
 c.layout=layoutMode(c.layout);
 for(const field of PHOTO_FIELDS){const image=safePhoto(c[field]);if(image)c[field]=image;else delete c[field];}
 return c;
}
class IndevoltEnergyCommunityFlex extends HTMLElement {
 constructor(){super();this.attachShadow({mode:'open'});this.tab='home';this.period='month';this.energyKind='solar';this.offset=0;this.side='all';this.pv='all';this.open=new Set();this.flowSide='all';this.motion='move';this.storageOpen=new Set();this.ecoPeriod="day";this.ecoCache={};this.ecoOffset=0;this.ecoSelected=null;this.ecoTableOpen=true;this.layoutChoice='auto';this._layoutWidth=0;this._layoutOverride=null;}
 setConfig(c){
  this.config=normalize(c);
  const preferenceKey=LAYOUT_STORAGE+title(this.config.layout_key,'default');
  if(this._layoutPreferenceKey!==preferenceKey){
   this._layoutPreferenceKey=preferenceKey;this._layoutOverride=null;
   if(!this.preview)try{const saved=window.localStorage.getItem(preferenceKey);if(isLayout(saved))this._layoutOverride=saved}catch(_){}
  }
  this.layoutChoice=(this.preview?null:this._layoutOverride)||this.config.layout;
  this.roles={...this.config.entities};
  this.meterProfile=this.config.meter_type==='manual'?null:this.config.meter_profiles[this.config.meter_type];
  if(this.meterProfile){
   for(const [k] of METER_FIELDS)this.roles[k]=this.meterProfile.entities[k];
   // Do not mix the former meter with the selected provider.
   delete this.roles.eco_leistung;
  }
  this.phaseMeterProfile=this.config.phase_meter_type==='same'?null:this.config.phase_meter_profiles[this.config.phase_meter_type];
  if(this.phaseMeterProfile){
   // Keep the main meter's phase roles for its own optional grid-power fallback.
   // Never derive grid power or energy from the separate display-only meter.
   for(const [i,k] of phaseRoles.entries())this.roles[primaryPhaseRoles[i]]=this.roles[k];
   for(const k of phaseRoles)this.roles[k]=this.phaseMeterProfile.entities[k];
  }
  this.devices=this.config.devices.map((d,i)=>{
   const key='dev'+i;
   const name=title(d.name,title(d.model,'Indevolt')+(this.config.devices.length>1?' '+(i+1):''));
   const short=title(d.short_name,this.config.devices.length>1?'Gerät '+(i+1):name);
   const stat=title(d.stat_label,'G'+(i+1));
   for(const [k] of DEVICE_FIELDS)this.roles[key+'_'+k]=d.entities[k];
   const pv=d.pv_inputs.map((p,j)=>{
    const role=key+'_pv'+(j+1);
    this.roles[role+'_power']=p.power;this.roles[role+'_energie']=p.energy;
    return {index:j+1,key:role,energy:role+'_energie',power:role+'_power'};
   });
   const packs=d.packs.map((p,j)=>{
    const role=key+'_pack'+(j+1);
    for(const [k] of PACK_FIELDS)this.roles[role+'_'+k]=p.entities[k];
    return {key:role,name:title(p.name,'Akku '+(j+1))};
   });
   return {key,name,short,stat,pv,packs,hasPV:hasPV(d.model),batterySign:d.battery_sign};
  });
  this.side='all';this.pv='all';this.flowSide='all';this.selected=null;
  if(!this.devices.some(d=>d.hasPV)){if(this.tab==='pv')this.tab='home';if(this.energyKind==='solar')this.energyKind='charge';}
  this.open.clear();this.storageOpen.clear();
  this.configRevision=(this.configRevision||0)+1;
  this._liveStateSnapshot=undefined;
  this.token=Symbol(); this.loaded=false; this.loading=false; this.data={}; this.error='';
  this.ecoCache={}; this.ecoBusy=false;
  if(this.h){this.render();if(this.tab==='stats')this.history();else if(this.tab==='home'&&this.config.show_ecotracker)this.ecoHistory();}
 }
 // Schlüssel sind ausschließlich interne Rollen, keine Entitäten. Leere Zuordnungen bleiben ohne Daten.
 entity(key){const id=this.roles?.[key];return typeof id==='string'&&/^[a-z0-9_]+\.[a-z0-9_]+$/.test(id.trim())?id.trim():null}
 state(key){const id=this.entity(key);return id?this.h?.states?.[id]:undefined}
 meterLabel(){return meterTypeLabel(this.config?.meter_type)}
 phaseMeterLabel(){return this.phaseMeterProfile?title(this.phaseMeterProfile.name,this.config.phase_meter_type==='manual'?'Manuell':meterTypeLabel(this.config.phase_meter_type)):this.meterProfile?this.meterLabel():''}
 powerW(key){
  const state=this.state(key),n=this.numericState(state),u=state?.attributes?.unit_of_measurement;
  if(n===null)return null;
  return u==='W'||u==null||u===''?n:u==='kW'?n*1000:u==='MW'?n*1000000:null;
 }
 meterPower(key){
  const profile=this.phaseMeterProfile&&phaseRoles.includes(key)?this.phaseMeterProfile:this.meterProfile;
  const value=profile?this.powerW(key):this.v(key);
  return value===null?null:value*(profile?.sign==='export_positive'?-1:1);
 }
 gridPower(){
  if(!this.meterProfile)return this.powerW('netz_leistung');
  if(this.entity('netz_leistung'))return this.meterPower('netz_leistung');
  const keys=this.phaseMeterProfile?primaryPhaseRoles:phaseRoles;
  const ids=keys.map(k=>this.entity(k));
  return ids.every(Boolean)&&new Set(ids).size===3?this.sum(keys.map(k=>this.meterPower(k))):null;
 }
 // Whole-home balance across the configured AC connections, never just the selected device.
 housePower(){
  const measured=this.powerW('house_power');
  if(measured!==null&&Number.isFinite(measured)&&measured>=0)return {value:measured,source:'measured'};
  if(!this.config.estimate_house_power)return {value:null,source:'missing'};
  const grid=this.gridPower(),sides=this.sides();
  const roles=sides.flatMap(s=>[s+'_output_home_power',s+'_ac_input_power']);
  const ids=roles.map(k=>this.entity(k));
  if(!sides.length||!Number.isFinite(grid)||!ids.every(Boolean)||new Set(ids).size!==ids.length||
     (this.entity('netz_leistung')&&ids.includes(this.entity('netz_leistung'))))return {value:null,source:'missing'};
  const values=roles.map(k=>this.powerW(k));
  if(values.some(v=>!Number.isFinite(v)||v<0))return {value:null,source:'missing'};
  const balance=values.reduce((sum,v,i)=>sum+(i%2?-v:v),grid);
  // A negative balance indicates missing sources, mismatched readings or topology.
  if(!Number.isFinite(balance)||balance<0)return {value:null,source:'missing'};
  return {value:balance,source:'estimated'};
 }
 monitorPower(){return this.meterProfile?this.gridPower():this.entity('eco_leistung')?this.v('eco_leistung'):this.v('netz_leistung')}
 price(){const v=this.config?.price_per_kwh;return (typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null}
 cost(value){const price=this.price();return value==null||price===null?null:value*price}
 // Statistik-IDs werden aus der Konfiguration aufgelöst. Die Ergebnisstruktur behält die internen Rollen.
 async statisticData(keys,start,end,period){
  const mapping=keys.map(key=>[key,this.entity(key)]);
  const ids=[...new Set(mapping.map(([,id])=>id).filter(Boolean))];
  if(!ids.length)return {};
  const raw=await this.h.callWS({type:'recorder/statistics_during_period',start_time:start.toISOString(),end_time:end.toISOString(),statistic_ids:ids,period,types:['change']});
  return Object.fromEntries(mapping.map(([key,id])=>[key,id?raw?.[id]||[]:[]]));
 }
 
 static getConfigElement(){return document.createElement('indevolt-energy-community-flex-editor')}
 static getStubConfig(){return normalize({devices:[newDevice()]})}
 getCardSize(){return 12;}
 getGridOptions(){return {columns:'full',rows:'auto'}}
 connectedCallback(){
  // Changes to dashboard columns, screen rotation and browser size are handled without
  // rebuilding the charts or losing the selected dashboard tab.
  this._layoutObserver?.disconnect();
  if(this._layoutResize&&typeof window!=='undefined')window.removeEventListener('resize',this._layoutResize);
  if(typeof ResizeObserver==='function'){
   this._layoutObserver=new ResizeObserver(entries=>{
    const entry=entries.find(e=>e.target===this);if(entry)this.updateLayout(entry.contentRect.width);
   });
   this._layoutObserver.observe(this);
  }else if(typeof window!=='undefined'){
   this._layoutResize=()=>this.updateLayout(this.clientWidth);window.addEventListener('resize',this._layoutResize);
  }
  this.updateLayout(this.clientWidth);
 }
 disconnectedCallback(){
  this._layoutObserver?.disconnect();
  if(this._layoutResize&&typeof window!=='undefined')window.removeEventListener('resize',this._layoutResize);
  this._layoutObserver=null;this._layoutResize=null;
 }
 effectiveLayout(){return layoutForWidth(this.layoutChoice,this._layoutWidth)}
 chooseLayout(mode){
  if(!isLayout(mode))return;
  this.layoutChoice=mode;this._layoutOverride=mode;
  // Browser-local only: no entity values, credentials or other data are saved.
  if(!this.preview&&this._layoutPreferenceKey)try{window.localStorage.setItem(this._layoutPreferenceKey,mode)}catch(_){}
  this.updateLayout();
 }
 updateLayout(width){
  if(typeof width==='number'&&Number.isFinite(width)&&width>0)this._layoutWidth=width;
  else if(!this._layoutWidth&&this.clientWidth>0)this._layoutWidth=this.clientWidth;
  const mode=this.layoutChoice,effective=this.effectiveLayout(),card=this.shadowRoot?.querySelector?.('ha-card');
  if(card){if(card.dataset.mode!==mode)card.dataset.mode=mode;if(card.dataset.layout!==effective)card.dataset.layout=effective;}
  this.shadowRoot?.querySelectorAll?.('button[data-layout-mode]').forEach(button=>{
   const selected=button.dataset.layoutMode===mode;button.classList.toggle('on',selected);if(button.getAttribute('aria-pressed')!==String(selected))button.setAttribute('aria-pressed',String(selected));
  });
  const note=this.shadowRoot?.querySelector?.('.layout-note');
  if(note){
   const message=this.layoutNotice();
   if(note.hidden!==!message)note.hidden=!message;
   if(note.textContent!==message)note.textContent=message;
  }
 }
 layoutNotice(){const mode=this.layoutChoice,effective=this.effectiveLayout();return this._layoutWidth>0&&((mode==='desktop'&&effective!=='desktop')||(mode==='tablet'&&effective==='phone'))?'Für dieses Format ist die Kartenbreite aktuell zu klein. Darstellung angepasst.':'';}
 layoutControls(){return `<div class="layout-modes" role="group" aria-label="Anzeigeformat">${LAYOUTS.map(([mode,label])=>`<button type="button" data-layout-mode="${mode}" class="${this.layoutChoice===mode?'on':''}" aria-pressed="${this.layoutChoice===mode}">${label}</button>`).join('')}</div>`;}
 
 sides(){return (this.devices||[]).map(d=>d.key)}
 device(key){return (this.devices||[]).find(d=>d.key===key)}
 devName(key){return esc(this.device(key)?.name||'Indevolt')}
 devShort(key){return esc(this.device(key)?.short||'Indevolt')}
 loc(){return esc(title(this.config?.location_label,''))}
 channels(key){return this.device(key)?.pv||[]}
 
 set hass(h){
  this.h=h;
  if(!this.config||!h)return;
  // Keep a value snapshot even if a HA client reuses its states object.
  // Unrelated updates do not need a render at all.
  const trackedIds=[...Object.values(this.roles||{}),...this.sides().flatMap(s=>[this.dischargeLimitEntity(s,h),this.batteryStateEntity(s,h)])];
  const snapshot=JSON.stringify(trackedIds.map(id=>{
   const state=typeof id==='string'?h.states?.[id.trim()]:undefined;
   return [id,state?.state,state?.attributes?.unit_of_measurement];
  }));
  if(this._liveStateSnapshot!==snapshot){this._liveStateSnapshot=snapshot;this.render();}
  if(this.tab==='stats'&&!this.loaded&&!this.loading)this.history();
  if(this.tab==='home'&&this.config.show_ecotracker!==false)this.ecoHistory();
 }
 v(id){let s=this.state(id)?.state;return s==null||s===''||!Number.isFinite(Number(s))?null:Number(s)}
 f(v,u='',d=0){return v==null?'—':v.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d})+' '+u}
 // Read-only discovery: match an Indevolt SOC entity's exact device prefix
 // against a unique percentage-valued number entity, never a global fuzzy search.
 dischargeLimitEntity(s,h=this.h){
  const configured=this.entity(s+'_discharge_limit');
  if(configured)return configured;
  const soc=this.entity(s+'_electric_level');
  const match=soc?.match(/^sensor\.(indevolt_[a-z0-9_]+)_(?:batterie_ladezustand|battery_soc)$/);
  if(!match)return null;
  const registry=h?.entities;
  const socDevice=registry?.[soc]?.device_id;
  const matches=['entladegrenze','discharge_limit'].map(suffix=>'number.'+match[1]+'_'+suffix).filter(id=>{
   const e=h?.states?.[id],otherDevice=registry?.[id]?.device_id;
   return e?.attributes?.unit_of_measurement==='%'&&!(socDevice&&otherDevice&&socDevice!==otherDevice);
  });
  return matches.length===1?matches[0]:null;
 }
 // The status must belong to this exact device; never infer a global status
 // or use energy-mode settings as a battery operating-state measurement.
 batteryStateEntity(s,h=this.h){
  const configured=this.entity(s+'_battery_state');
  if(configured)return configured;
  const anchors=[this.entity(s+'_electric_level'),this.entity(s+'_battery_power'),this.entity(s+'_output_home_power')].filter(Boolean);
  const prefixes=[...new Set(anchors.map(id=>id.match(/^sensor\.(indevolt_[a-z0-9_]+)_(?:batterie_ladezustand|battery_soc|battery_state_of_charge|batterieleistung|battery_power|battery_total_power|ac_ausgangsleistung|ac_output_power|total_ac_output_power)$/)?.[1]).filter(Boolean))];
  if(prefixes.length!==1)return null;
  const registry=h?.entities;
  const devices=[...new Set(anchors.map(id=>registry?.[id]?.device_id).filter(Boolean))];
  if(devices.length>1)return null;
  const matches=BATTERY_STATE_ALIASES.map(suffix=>'sensor.'+prefixes[0]+'_'+suffix).filter(id=>{
   const e=h?.states?.[id],otherDevice=registry?.[id]?.device_id;
   return e&&!(devices[0]&&otherDevice&&devices[0]!==otherDevice)&&!e.attributes?.unit_of_measurement;
  });
  return matches.length===1?matches[0]:null;
 }
 batteryReportedStandby(s){
  const state=this.h?.states?.[this.batteryStateEntity(s)]?.state;
  return typeof state==='string'&&STANDBY_STATES.has(fold(state));
 }
 numericState(state){
  const v=state?.state;
  if((typeof v!=='number'&&typeof v!=='string')||String(v).trim()==='')return null;
  const n=Number(v);return Number.isFinite(n)?n:null;
 }
 energyKwh(state){
  const n=this.numericState(state);
  if(n===null||n<0)return null;
  const u=state?.attributes?.unit_of_measurement;
  return u==='Wh'?n/1000:u==='MWh'?n*1000:u==='kWh'||u==null||u===''?n:null;
 }
 percentage(state){
  const n=this.numericState(state),u=state?.attributes?.unit_of_measurement;
  return n!==null&&n>=0&&n<=100&&(u==='%'||u==null||u==='')?n:null;
 }
 availableCapacity(s){
  const measured=this.energyKwh(this.state(s+'_available_kwh'));
  if(measured!==null)return {value:measured,estimated:false};
  const capacity=this.energyKwh(this.state(s+'_total_kwh'));
  const soc=this.percentage(this.state(s+'_electric_level'));
  const limit=this.percentage(this.h?.states?.[this.dischargeLimitEntity(s)]);
  if(capacity===null||capacity<=0||soc===null||limit===null)return {value:null,estimated:false};
  return {value:capacity*Math.max(0,soc-limit)/100,estimated:true};
 }
 totalAvailableCapacity(){
  const measured=this.energyKwh(this.state('manager_available_kwh'));
  if(measured!==null)return {value:measured,estimated:false};
  const results=this.sides().map(s=>this.availableCapacity(s));
  const value=this.sum(results.map(r=>r.value));
  return {value,estimated:value!==null&&results.some(r=>r.estimated)};
 }
 availableTile(result){
  return this.tile(result.estimated?'Entladbar (geschätzt)':'Entladbar',this.f(result.value,'kWh',2),'#36d6a0');
 }
 p(s,k){
  const role=s+'_'+k;
  if(k==='available_kwh')return this.availableCapacity(s).value;
  if(k==='total_kwh')return this.energyKwh(this.state(role));
  if(['solar_input_power','aggr_solar','daily_production'].includes(k)&&this.device(s)?.hasPV===false)return 0;
  if(k==='solar_input_power'&&!this.entity(role))return this.sum(this.channels(s).map(p=>this.v(p.power)));
  if((k==='output_pack_power'||k==='pack_input_power')&&!this.entity(role)){
   const n=this.v(s+'_battery_power');if(n===null)return null;
   const signed=n*(this.device(s)?.batterySign==='discharge_positive'?-1:1);
   return Math.max(0,k==='output_pack_power'?signed:-signed);
  }
  return this.v(role);
 }
 sum(a){return !a.length||a.some(x=>x==null)?null:a.reduce((x,y)=>x+y,0)}
 both(k){return this.sum(this.sides().map(s=>this.p(s,k)))}
 // Battery sensor values stay unchanged. Display activity is separate: an
 // explicit standby report plus zero external power can disable lingering
 // battery readings. Zero AC output alone is NOT proof of battery standby.
 batteryActivity(sides){
  const values=sides.map(side=>{
   const rawCharge=this.p(side,'output_pack_power'),rawDischarge=this.p(side,'pack_input_power');
   const acOut=this.powerW(side+'_output_home_power'),acIn=this.powerW(side+'_ac_input_power'),pv=this.p(side,'solar_input_power');
   // Contradictory AC or PV activity takes precedence over a possibly delayed
   // standby status. Require real zero readings; a missing sensor is not zero.
   const confirmedStandby=this.batteryReportedStandby(side)&&acOut===0&&acIn===0&&pv===0;
   const charge=confirmedStandby?0:rawCharge;
   const discharge=confirmedStandby?0:rawDischarge;
   const disFlow=acOut===0&&discharge!==null?0:discharge;
   return {side,rawCharge,rawDischarge,charge,discharge,disFlow,acOut,confirmedStandby};
  });
  const charge=this.sum(values.map(v=>v.charge)),discharge=this.sum(values.map(v=>v.discharge)),disFlow=this.sum(values.map(v=>v.disFlow));
  const known=charge!==null&&discharge!==null;
  const noAC=known&&discharge>0&&values.every(v=>v.discharge===0||v.acOut===0);
  const status=!known?'Unbekannt':charge>0&&disFlow>0?'Laden / Entladen':charge>0?'Lädt':disFlow>0?'Entlädt':noAC?'Ohne AC-Abgabe':'Standby';
  return {charge,discharge,disFlow,known,noAC,status,values};
 }
 // Fixed diagnostic container: the DOM and scroll anchors remain stable on
 // live updates. Do not hide or modify the original HA measurements.
 batteryDiagnostics(activity){
  const rows=activity.values.filter(v=>v.rawCharge!==v.charge||v.rawDischarge!==v.disFlow);
  return `<div class="battery-diagnostics" ${rows.length?'':'hidden'}>${rows.map(v=>`<small>${this.devShort(v.side)} · gemeldete Akkuleistung: Laden ${this.f(v.rawCharge,'W')} / Entladen ${this.f(v.rawDischarge,'W')}${v.confirmedStandby?' · Standby gemeldet':v.acOut===0?' · ohne AC-Abgabe':''}</small>`).join('')}</div>`;
 }
 batteryTiles(activity){
  const label=activity.values.some(v=>v.rawDischarge!==v.disFlow)?'Entladung mit AC-Abgabe':'Entladeleistung';
  return this.tile('Ladeleistung',this.f(activity.charge,'W'),'#36d6a0')+this.tile(label,this.f(activity.disFlow,'W'));
 }

 m(k){
  if(k==='available_kwh')return this.totalAvailableCapacity().value;
  if(k==='total_kwh'&&this.entity('manager_total_kwh'))return this.energyKwh(this.state('manager_total_kwh'));
  if(this.entity('manager_'+k))return this.v('manager_'+k);
  if(k!=='global_soc')return this.both(k);
  const sides=this.sides(),soc=sides.map(s=>this.p(s,'electric_level'));
  if(sides.length===1)return soc[0];
  const cap=sides.map(s=>this.p(s,'total_kwh'));
  if(!sides.length||soc.some(v=>v==null)||cap.some(v=>v==null||v<=0))return null;
  return soc.reduce((v,s,i)=>v+s*cap[i],0)/cap.reduce((a,b)=>a+b,0);
 }
 packs(){return (this.devices||[]).flatMap(d=>d.packs.map(p=>[d.key,p.key,esc(p.name)]))}
 
 b(id,k){return this.v(id+'_'+k)}
 tile(n,v,c=''){return `<div class="tile"><small>${n}</small><strong style="color:${c||'inherit'}">${v}</strong></div>`}
 bar(v){return `<div class="track"><i style="width:${Math.max(0,Math.min(100,v||0))}%"></i></div>`}
 heat(s){let x=this.state(s+'_heat_state')?.state;return x==='on'?'Aktiv':x==='off'?'Aus':'—'}
 temp(v){return v==null?'#94a3b8':v<0?'#7dd3fc':v<=5?'#facc15':v>45?'#f87171':v>35?'#fb923c':'#36d6a0'}
 panel(n,c){return `<section><h3>${n}</h3>${c}</section>`}
 line(n,v){return `<div class="line"><span>${n}</span><b>${v}</b></div>`}
 render(){if(!this.h)return;let f=this.f.bind(this),t=this.tile.bind(this),p=this.p.bind(this),b=this.b.bind(this),soc=this.m('global_soc'),solar=this.both('solar_input_power'),out=this.both('output_home_power'),ch=this.both('output_pack_power'),dis=this.both('pack_input_power'),grid=this.gridPower();let body='';
 if(this.tab==='home'){body=this.panel('Live-Energiefluss',this.flow21())+this.panel(this.storageHeader29(),`${this.storage25()}<div class="grid">${t('Kapazität',f(this.m('total_kwh'),'kWh',2))}${this.availableTile(this.totalAvailableCapacity())}</div>`)+(this.config?.show_ecotracker!==false?this.panel(this.meterLabel()+' – Energiemonitor',this.ecoPanel()):'');}
 if(this.tab==='pv'){const night=this.state('sonne')?.state==='below_horizon';body=this.panel('Solar gesamt',`<div class="hero solar" style="min-height:150px;display:flex;align-items:center;justify-content:center;border-radius:16px;background:${solarBg(this.config.background_solar,night,true)};font-size:44px;text-shadow:0 2px 5px #000,0 0 12px #0009">${f(solar,'W')}</div>`)+this.sides().map(s=>this.panel(this.devName(s)+' · '+(this.device(s)?.hasPV?f(p(s,'solar_input_power'),'W'):'AC/ECO'),!this.device(s)?.hasPV?'<small>Dieses Modell hat keinen direkten PV-Eingang. Externe Solarerzeugung ist hier nicht enthalten.</small>':this.channels(s).length?`<div style="padding:12px;border-radius:16px;background:${solarBg(this.config.background_solar,night)}"><div class="grid">${this.channels(s).map(pv=>`<div class="tile" style="background:rgba(12,26,35,.78);border:1px solid ${this.v(pv.power)>0?'#f8ce65':'#71808a'};min-height:88px"><small>PV ${pv.index}</small><strong class="solar">${f(this.v(pv.power),'W')}</strong><small>Zähler: ${f(this.v(pv.energy),'kWh',4)}</small></div>`).join('')}</div></div>`:'<small>Keine PV-Eingänge konfiguriert.</small>')).join('');}
 if(this.tab==='bat'||this.tab==='winter'){let temps=this.packs().map(a=>b(a[1],'max_temp')).filter(x=>x!=null);if(this.tab==='winter')body=this.panel((this.loc()?this.loc()+' · ':'')+'Wintermonitor',`<div class="grid">${t('Niedrigste Akkutemperatur',f(temps.length?Math.min(...temps):null,'°C',1),'#7dd3fc')}${t('Höchste Akkutemperatur',f(temps.length?Math.max(...temps):null,'°C',1),'#facc15')}</div><small>Warnfarben sind Anzeigegrenzen, keine Herstellergrenzen.</small>`);body+=this.sides().map(s=>this.panel(this.devName(s),`<div class="grid">${t('SOC',f(p(s,'electric_level'),'%'))}${t('Heizung',this.heat(s))}${t('Gerätetemperatur',f(p(s,'hyper_tmp'),'°C'))}${t('Netzspannung',f(p(s,'grid_voltage'),'V',1))}${t('Netzfrequenz',f(p(s,'grid_frequency'),'Hz',1))}${t('Restzeit',f(p(s,'remaining_time'),'min'))}${t('Kapazität',f(p(s,'total_kwh'),'kWh',2))}${this.availableTile(this.availableCapacity(s))}${this.device(s)?.hasPV? t('Solar gesamt',f(p(s,'aggr_solar'),'kWh',2))+t('Solar heute',f(p(s,'daily_production'),'kWh',2)):''}${t('AC-Ausgang gesamt',f(p(s,'aggr_output_home'),'kWh',2))}${t('AC-Eingang gesamt',f(p(s,'aggr_ac_input'),'kWh',2))}${t('Ladeenergie',f(p(s,'aggr_charge'),'kWh',2))}${t('Entladeenergie',f(p(s,'aggr_discharge'),'kWh',2))}${this.batteryTiles(this.batteryActivity([s]))}</div>${this.batteryDiagnostics(this.batteryActivity([s]))}${this.packs().filter(a=>a[0]===s).map(a=>{let id=a[1],v=b(id,'max_temp');return `<details data-pack="${id}" ${this.open.has(id)?'open':''}><summary>${a[2]} <b style="color:${this.temp(v)}">${f(v,'°C',1)}</b> · ${f(b(id,'soc_level'),'%')}</summary>${this.bar(b(id,'soc_level'))}${this.line('Leistung',f(b(id,'power'),'W'))}${this.line('Batteriestrom',f(b(id,'batcur'),'A',2))}${this.line('Gesamtspannung',f(b(id,'total_vol'),'V',2))}${this.line('Ladezyklen',f(b(id,'cycles')))}${this.line('MOS-Temperatur',f(b(id,'mos_temp'),'°C',1))}${this.line('Heizung',esc(this.state(id+'_heating')?.state==='on'?'Aktiv':this.state(id+'_heating')?.state==='off'?'Aus':'—'))}</details>`}).join('')}`)).join('');}
 if(this.tab==='stats')body=this.stats();
 if(!this.sides().length)body=this.panel('Keine Geräte konfiguriert','<small>Im Karteneditor ein Indevolt-Gerät hinzufügen.</small>');
 const markup=`<style>:host{display:block;color:#edf7f7;font-family:system-ui}*{box-sizing:border-box}ha-card{display:block;width:100%;min-width:0;max-width:100%;background:#0a1823;color:#edf7f7;border-radius:22px;padding:9px;overflow:hidden}header{font-size:24px;font-weight:800;letter-spacing:2px}small{display:block;color:#9db2bc;font-size:11px;line-height:1.4}nav,.controls{display:flex;gap:4px;margin:14px 0;flex-wrap:wrap}button{background:#20333d;color:#b9cbd2;border:0;border-radius:9px;padding:10px 5px;flex:1;font:inherit;font-size:11px;cursor:pointer}button.on{background:#21483f;color:#57edba}section{min-width:0;max-width:100%;background:#122b38;border:1px solid #253a43;border-radius:17px;padding:8px;margin:10px 0}h3{font-size:15px;margin:0 0 12px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.tile{background:#1b303a;border-radius:12px;padding:12px;min-width:0}.tile strong{display:block;font-size:21px;margin:5px 0}.solar{color:#f5cd65}.green{color:#36d6a0}.hero{font-size:36px;text-align:center;font-weight:700}.gauge svg{width:100%;max-height:105px}.track{height:6px;background:#34454d;border-radius:8px;margin:8px 0}.track i{display:block;height:100%;background:#36d6a0;border-radius:8px}.stack i{display:block;background:#34454e;border:1px solid #647780;border-radius:6px;text-align:center;font-size:8px;padding:8px;margin:3px;color:#36d6a0}.flow{display:flex;flex-direction:column;align-items:center}.flowrow{display:flex;align-items:center;width:100%;justify-content:center}.node{font-size:12px;text-align:center;background:#20343d;border-radius:12px;padding:10px 5px;min-width:70px}.hub{font-size:10px;background:#21483f;border:1px solid #36d6a0;padding:10px 4px;border-radius:8px}.wire{height:25px;width:3px;background:#41545c}.wire.horizontal{height:3px;width:15px;flex:1;max-width:40px}.wire.active{background:repeating-linear-gradient(0deg,#36d6a0 0 5px,transparent 5px 10px);animation:glow 1s infinite alternate}.wire.horizontal.active{background:repeating-linear-gradient(90deg,#36d6a0 0 5px,transparent 5px 10px)}@keyframes glow{to{opacity:.35}}.module{display:grid;grid-template-columns:repeat(6,1fr);gap:2px;background:#829aa8;padding:4px;border-radius:4px;margin-bottom:8px}.module i{aspect-ratio:1;background:#163b59;border:1px solid #507b99}.line{display:flex;justify-content:space-between;gap:8px;font-size:12px;padding:7px 0;border-bottom:1px solid #2a4049}details{background:#1b303a;border-radius:10px;padding:10px;margin-top:8px}summary{font-size:12px;cursor:pointer}summary b{float:none}.chart{display:flex;align-items:end;height:155px;gap:2px;border-bottom:1px solid #52636a}.col{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:end;height:100%;align-items:center;cursor:pointer}.col i{width:85%;background:#f5cd65;border-radius:3px 3px 0 0}.col small{font-size:8px}.scroll{overflow-x:auto}table{border-collapse:collapse;font-size:11px;width:100%}td,th{padding:7px;border-bottom:1px solid #34454d;text-align:right;white-space:nowrap}.storage29-head{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}.storage29-buttons{display:flex;gap:4px}.storage29-buttons button{white-space:nowrap;padding:8px 7px}.storage29-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:6px 0 14px}.storage29-pack{background:#1b303a;border-radius:10px;padding:8px 5px;margin-bottom:6px;text-align:center}.storage29-pack svg{width:100%;max-width:145px;display:block;margin:auto}.storage29-pack strong{font-size:13px}@media(prefers-reduced-motion:reduce){.storage25-wave{display:none}}
/* Only the surrounding placement changes; all mobile card contents stay the same. */
.card-top{display:flex;flex-direction:column;gap:7px;min-width:0}
.card-brand{min-width:0}
.battery-diagnostics:not([hidden]){display:grid;gap:4px;margin:6px 0;text-align:left}
.battery-diagnostics[hidden]{display:none}
.layout-modes{display:flex;flex-wrap:wrap;gap:4px;min-width:0}
.layout-modes button{flex:1 1 0;padding:7px 4px;white-space:nowrap;min-width:0;font-size:11px}
.layout-note{margin-top:5px;font-size:11px;color:#f5cd65}
.layout-note[hidden]{display:none}
.page-body{min-width:0}
.stats-content,.stats-plot,.stats-table,.eco-live,.eco-stat{min-width:0}
.stats-device-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
ha-card[data-mode="phone"]{max-width:440px;margin-inline:auto}
ha-card[data-mode="tablet"]{max-width:1040px;margin-inline:auto}
ha-card[data-layout="desktop"]{max-width:1600px;margin-inline:auto}
ha-card[data-layout="tablet"],ha-card[data-layout="desktop"]{padding:14px}
ha-card[data-layout="tablet"] .card-top,ha-card[data-layout="desktop"] .card-top{flex-direction:row;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:12px}
ha-card[data-layout="tablet"] .layout-modes,ha-card[data-layout="desktop"] .layout-modes{width:min(100%,360px)}
ha-card[data-layout="tablet"] nav button,ha-card[data-layout="desktop"] nav button{font-size:13px;padding:12px 6px}
ha-card[data-layout="tablet"] .page-body,ha-card[data-layout="desktop"] .page-body{display:grid;align-items:start;gap:12px;margin:10px 0}
ha-card[data-layout="tablet"] .page-body{grid-template-columns:repeat(2,minmax(0,1fr))}
ha-card[data-layout="desktop"] .page-body{grid-template-columns:repeat(3,minmax(0,1fr))}
ha-card[data-layout="tablet"] .page-body>section,ha-card[data-layout="desktop"] .page-body>section{margin:0;padding:12px}
ha-card[data-layout="tablet"] .page-body.home>section:nth-child(3){grid-column:1/-1}
ha-card[data-layout="desktop"] .page-body.home.no-eco{grid-template-columns:repeat(2,minmax(0,1fr))}
ha-card[data-layout="tablet"] .page-body.pv>section:first-child,ha-card[data-layout="desktop"] .page-body.pv>section:first-child,
ha-card[data-layout="tablet"] .page-body.winter>section:first-child,ha-card[data-layout="desktop"] .page-body.winter>section:first-child,
ha-card[data-layout="tablet"] .page-body.single-device.pv>section,ha-card[data-layout="desktop"] .page-body.single-device.pv>section,
ha-card[data-layout="tablet"] .page-body.single-device.bat>section,ha-card[data-layout="desktop"] .page-body.single-device.bat>section,
ha-card[data-layout="tablet"] .page-body.single-device.winter>section,ha-card[data-layout="desktop"] .page-body.single-device.winter>section,
ha-card[data-layout="tablet"] .page-body.stats>section,ha-card[data-layout="desktop"] .page-body.stats>section,
ha-card[data-layout="tablet"] .page-body.empty>section,ha-card[data-layout="desktop"] .page-body.empty>section{grid-column:1/-1}
ha-card[data-layout="desktop"] .page-body.two-devices.pv,ha-card[data-layout="desktop"] .page-body.two-devices.bat,ha-card[data-layout="desktop"] .page-body.two-devices.winter{grid-template-columns:repeat(2,minmax(0,1fr))}
ha-card[data-layout="tablet"] .page-body.home>section:first-child>svg,ha-card[data-layout="desktop"] .page-body.home>section:first-child>svg{max-width:440px;margin-inline:auto}
ha-card[data-layout="tablet"] .page-body.home>section:nth-child(3) .eco-content{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}
ha-card[data-layout="tablet"] .page-body.single-device .grid,ha-card[data-layout="desktop"] .page-body.single-device .grid{grid-template-columns:repeat(auto-fit,minmax(145px,1fr))}
ha-card[data-layout="tablet"] .tile strong,ha-card[data-layout="desktop"] .tile strong{overflow-wrap:anywhere}
ha-card[data-layout="tablet"] .stats-device-grid,ha-card[data-layout="desktop"] .stats-device-grid{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}
ha-card[data-layout="desktop"] .stats-content{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);align-items:start;gap:18px}
ha-card[data-layout="desktop"] .stats-plot .chart{height:240px}
ha-card[data-layout="desktop"] .stats-table{max-height:430px;overflow:auto}
ha-card[data-layout="desktop"] .stats-table th{position:sticky;top:0;background:#122b38;z-index:1}
ha-card[data-layout="tablet"] .stats-plot .chart{height:200px}
ha-card[data-layout="tablet"] .stats-table{margin-top:14px}
</style><ha-card data-layout="${this.effectiveLayout()}" data-mode="${this.layoutChoice}"><div class="card-top"><div class="card-brand"><header>INDEVOLT <span class="green">ENERGY</span></header><small>SMART HOME · ${this.loc()?this.loc().toUpperCase()+' · ':''}${DISPLAY_VERSION}</small></div>${this.layoutControls()}</div><small class="layout-note" ${this.layoutNotice()?'':'hidden'}>${this.layoutNotice()}</small><nav>${[['home','⌂ Übersicht'],['pv','☀ Solar'],['bat','▣ Speicher'],['winter','❄ Winter'],['stats','▥ Statistik']].filter(a=>a[0]!=='pv'||this.devices?.some(d=>d.hasPV)).map(a=>`<button data-tab="${a[0]}" class="${this.tab===a[0]?'on':''}">${a[1]}</button>`).join('')}</nav><div class="page-body ${this.tab} ${this.sides().length===0?'empty':this.sides().length===1?'single-device':this.sides().length===2?'two-devices':''} ${this.config?.show_ecotracker===false?'no-eco':''}">${body}</div></ha-card>`;
 updateLiveMarkup(this.shadowRoot,markup);
 this.shadowRoot.querySelectorAll('button').forEach(el=>el.onclick=()=>{let d=el.dataset;if(d.layoutMode){this.chooseLayout(d.layoutMode);return;}if(d.ecoTable!==undefined){this.ecoTableOpen=!this.ecoTableOpen;this.render();return}if(d.eco){this.ecoPeriod=d.eco;this.ecoOffset=0;this.ecoSelected=null;this.render();this.ecoHistory();return}if(d.ecoMove){this.ecoOffset=Math.min(0,this.ecoOffset+Number(d.ecoMove));this.ecoSelected=null;this.render();this.ecoHistory();return}if(d.ecoPick!==undefined){this.ecoSelected=Number(d.ecoPick);this.render();return}if(d.storage){if(this.storageOpen.has(d.storage))this.storageOpen.delete(d.storage);else this.storageOpen.add(d.storage);this.render();return}if(d.flow){this.flowSide=d.flow;this.render();return}if(d.motion){this.motion=d.motion;this.render();return}if(d.tab){this.tab=d.tab;this.render();if(this.tab==='stats')this.history();if(this.tab==='home'&&this.config?.show_ecotracker!==false)this.ecoHistory();return}if(d.energy){this.energyKind=d.energy;this.side='all';this.pv='all';this.selected=null;this.render();this.history();return}if(d.period){this.period=d.period;this.offset=0}if(d.move)this.offset=Math.min(0,this.offset+Number(d.move));if(d.side){this.side=d.side;if(this.pv!=='all'&&!this.pvChoices(this.side).includes(Number(this.pv)))this.pv='all';}if(d.pv)this.pv=d.pv;this.selected=null;this.render();if(d.period||d.move)this.history();});this.shadowRoot.querySelectorAll('details').forEach(el=>el.ontoggle=()=>{if(el.open)this.open.add(el.dataset.pack);else this.open.delete(el.dataset.pack)});this.shadowRoot.querySelectorAll('[data-day]').forEach(el=>el.onclick=()=>{this.selected=Number(el.dataset.day);this.render()});this.updateLayout(this.clientWidth);}
 ecoIds(){return ['eco_netzbezug','eco_einspeisung']}
 ecoRange(){const n=new Date(),p=this.ecoPeriod,o=this.ecoOffset;return p==='day'?new Date(n.getFullYear(),n.getMonth(),n.getDate()+o):p==='month'?new Date(n.getFullYear(),n.getMonth()+o,1):p==='year'?new Date(n.getFullYear()+o,0,1):new Date(n.getFullYear()+o-4,0,1)}
 ecoEnd(d,p){return p==='day'?new Date(d.getFullYear(),d.getMonth(),d.getDate()+1):p==='month'?new Date(d.getFullYear(),d.getMonth()+1,1):new Date(d.getFullYear()+(p==='years'?5:1),0,1)}
 ecoKey(){return this.ecoPeriod+':'+this.ecoRange().toISOString()}
 ecoUnit(id){const u=this.state(id)?.attributes?.unit_of_measurement;return u==='kWh'?1:u==='Wh'?0.001:u==='MWh'?1000:null}
 async ecoHistory(){if(!this.h||this.ecoBusy||this.config?.show_ecotracker===false)return;const revision=this.configRevision,p=this.ecoPeriod,start=this.ecoRange(),key=this.ecoKey(),old=this.ecoCache[key];if(old&&Date.now()-old.time<60000)return;this.ecoBusy=true;try{const ids=this.ecoIds(),end=new Date(Math.min(+this.ecoEnd(start,p),Date.now())),rows=[];let d=new Date(start);while(d<end){let next=p==='day'?new Date(+d+3600000):p==='month'?new Date(d.getFullYear(),d.getMonth(),d.getDate()+1):p==='year'?new Date(d.getFullYear(),d.getMonth()+1,1):new Date(d.getFullYear()+1,0,1);rows.push({start:+d,end:+next,values:[null,null]});d=next}const data=await this.statisticData(ids,start,end,p==='day'?'hour':p==='month'?'day':'month');if(this.configRevision!==revision)return;ids.forEach((id,i)=>{const factor=this.ecoUnit(id);if(factor===null)return;for(const r of data[id]||[]){const ts=typeof r.start==='number'?(r.start<1e12?r.start*1000:r.start):Date.parse(r.start);const bucket=rows.find(b=>ts>=b.start&&ts<b.end);if(bucket&&typeof r.change==='number'&&Number.isFinite(r.change)&&r.change>=0)bucket.values[i]=(bucket.values[i]??0)+r.change*factor}});const values=ids.map((_,i)=>rows.some(b=>b.values[i]!==null)?rows.reduce((a,b)=>a+(b.values[i]??0),0):null);this.ecoCache[key]={time:Date.now(),values,rows};}catch(e){if(this.configRevision===revision)this.ecoCache[key]={time:Date.now(),values:[null,null],error:true}}finally{if(this.configRevision===revision){this.ecoBusy=false;if(this.tab==='home'){this.render();if(this.ecoKey()!==key)this.ecoHistory()}}}}
 ecoDetail32(r){const p=this.ecoPeriod,rows=r?.rows||[],f=this.f.bind(this),label=b=>new Date(b.start).toLocaleDateString('de-DE',p==='month'?{day:'2-digit',month:'2-digit'}:p==='year'?{month:'short'}:{year:'numeric'}),name=b=>p==='day'?new Date(b.start).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZoneName:'short'}):label(b),max=Math.max(.001,...rows.flatMap(b=>b.values.map(v=>v??0))),sel=rows[this.ecoSelected??-1];return `<div style="margin:12px 0"><small>Blau: Netzbezug · Grün: Einspeisung</small><div style="display:grid;grid-template-columns:repeat(${Math.max(1,rows.length)},minmax(0,1fr));align-items:end;gap:1px;padding:8px 0;width:100%;min-width:0;max-width:100%;overflow:hidden">${rows.map((b,i)=>`<button data-eco-pick="${i}" aria-label="${name(b)}" style="min-width:0;width:100%;max-width:100%;padding:2px 0;overflow:hidden;background:${i===this.ecoSelected?'#344852':'transparent'}"><span style="display:flex;height:95px;align-items:end;justify-content:center;gap:2px">${b.values.map((v,j)=>`<span style="width:40%;height:${v===null?0:Math.max(1,v/max*90)}px;background:${j?'#36d6a0':'#60caff'};border-radius:2px"></span>`).join('')}</span><small style="font-size:${rows.length>20?8:10}px;white-space:nowrap">${rows.length>20&&i%3!==0&&i!==rows.length-1?'&nbsp;':p==='day'?new Date(b.start).getHours():p==='month'?new Date(b.start).getDate():label(b)}</small></button>`).join('')}</div>${sel?`<div class="tile"><small>${name(sel)}</small>${this.line('Netzbezug',f(sel.values[0],'kWh',2))}${this.line('Einspeisung',f(sel.values[1],'kWh',2))}${this.line('Kosten',f(this.cost(sel.values[0]),'€',2))}</div>`:''}<button data-eco-table style="width:100%;margin:8px 0">${this.ecoTableOpen?'Tabelle ausblenden':'Tabelle anzeigen'}</button><div style="overflow-x:auto;display:${this.ecoTableOpen?'block':'none'}"><table style="width:100%;font-size:11px;text-align:right;border-collapse:collapse"><thead><tr><th style="text-align:left">Zeitraum</th><th>Bezug kWh</th><th>Einspeis. kWh</th><th>Kosten €</th></tr></thead><tbody>${rows.map(b=>`<tr style="border-bottom:1px solid #30444d"><td style="text-align:left;padding:7px 0">${name(b)}</td><td style="color:#60caff">${f(b.values[0],'',2)}</td><td style="color:#36d6a0">${f(b.values[1],'',2)}</td><td style="color:#fb923c">${f(this.cost(b.values[0]),'',2)}</td></tr>`).join('')}</tbody></table></div></div>`}
 ecoNav32(){const d=this.ecoRange(),p=this.ecoPeriod,l=p==='years'?d.getFullYear()+' – '+(d.getFullYear()+4):d.toLocaleDateString('de-DE',p==='day'?{dateStyle:'medium'}:p==='month'?{month:'long',year:'numeric'}:{year:'numeric'});return `<div class="controls"><button data-eco-move="-1">‹</button><span style="flex:3;text-align:center;align-self:center">${l}</span><button data-eco-move="1" ${this.ecoOffset===0?'disabled':''}>›</button></div>`}
 ecoPhases31(){const a=phaseRoles.map(k=>this.meterPower(k)),scale=Math.max(100,...a.map(v=>Math.abs(v??0)));return `<small style="display:block;margin:12px 0 6px">Phasenleistung${this.phaseMeterLabel()?' · '+esc(this.phaseMeterLabel()):''}</small><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${a.map((v,i)=>{const c=v===null||v===0?'#94a3b8':v>0?'#60caff':'#36d6a0';return `<div class="tile" style="padding:8px 4px;text-align:center;min-width:0"><small>L${i+1}</small><div style="font-size:clamp(15px,4vw,23px);font-weight:700;color:${c};white-space:nowrap">${v>0?'+':''}${this.f(v,'W',1)}</div><div style="height:5px;background:#344852;border-radius:8px;margin:8px 4px;overflow:hidden"><div style="height:100%;width:${v===null?0:Math.abs(v)/scale*100}%;background:${c};border-radius:8px;animation:ecoPhase31 1.8s ease-in-out infinite alternate"></div></div><small style="font-size:10px;color:${c}">${v===null?'Keine Daten':v>0?'Netzbezug':v<0?'Einspeisung':'Standby'}</small></div>`}).join('')}</div><style>@keyframes ecoPhase31{from{opacity:.65}to{opacity:1}}@media(prefers-reduced-motion:reduce){div[style*="animation:ecoPhase31"]{animation:none!important}}</style>`}
 ecoPanel(){const f=this.f.bind(this),t=this.tile.bind(this),ids=this.ecoIds(),w=this.monitorPower(),color=w===null?'#94a3b8':w<0?'#36d6a0':'#60caff',key=this.ecoPeriod+':'+this.ecoRange().toISOString(),r=this.ecoCache[key],v=r?.values||[null,null],counter=id=>{const x=this.v(id),u=this.ecoUnit(id);return x===null||u===null?null:x*u};return `<div class="eco-content"><div class="eco-live"><div class="tile" style="text-align:center"><small>Aktuelle Netzleistung</small><div class="hero" style="color:${color}">${f(w===null?null:Math.abs(w),'W')}</div><small style="color:${color}">${w===null?'Nicht verfügbar':w>0?'Netzbezug':w<0?'Netzeinspeisung':'Kein Netzfluss'}</small></div>${this.config?.show_phases!==false&&(this.phaseMeterProfile||!this.meterProfile||phaseRoles.some(k=>this.entity(k)))?this.ecoPhases31():''}</div><div class="eco-stat"><div class="controls">${[['day','Tag'],['month','Monat'],['year','Jahr'],['years','Jahre']].map(([k,l])=>`<button data-eco="${k}" class="${this.ecoPeriod===k?'on':''}">${l}</button>`).join('')}</div>${this.ecoNav32()}<div class="grid">${t('Netzbezug',f(v[0],'kWh',2),'#60caff')}${t('Einspeisung',f(v[1],'kWh',2),'#36d6a0')}</div><div class="tile" style="text-align:center;margin-top:8px"><small>Stromkosten · ohne Grundpreis</small><div class="hero" style="color:#fb923c">${f(this.cost(v[0]),'€',2)}</div><small>Arbeitspreis: ${this.price()===null?'nicht eingerichtet':f(this.price(),'€/kWh',4)}</small></div><small style="margin:8px 0">${!r?'Statistik wird geladen …':r.error?'Statistik nicht verfügbar.':'Erfasste Statistikintervalle; laufende und fehlende Intervalle können fehlen. — = keine Daten. Summen können unvollständig sein.'}</small>${this.ecoDetail32(r)}${this.line('Zählerstand Netzbezug',f(counter(ids[0]),'kWh',4))}${this.line('Zählerstand Einspeisung',f(counter(ids[1]),'kWh',4))}</div></div>`}
 storageHeader29(){return `<span class="storage29-head"><span>Gesamtspeicher</span><span class="storage29-buttons" style="flex-wrap:wrap">${(this.devices||[]).filter(d=>d.packs.length).map(d=>`<button data-storage="${d.key}" aria-expanded="${this.storageOpen.has(d.key)}" class="${this.storageOpen.has(d.key)?'on':''}">${this.devShort(d.key)}</button>`).join('')}</span></span>`}
 storageDetails29(){
  if(!this.storageOpen.size)return '';
  const shown=(this.devices||[]).filter(d=>this.storageOpen.has(d.key)&&d.packs.length);
  if(!shown.length)return '';
  const display=this.devices.length<=2?this.devices:shown;
  return `<div class="storage29-grid" style="grid-template-columns:repeat(${Math.min(2,display.length)},minmax(0,1fr))">${display.map(d=>`<div>${this.storageOpen.has(d.key)?this.packs().filter(a=>a[0]===d.key).map(a=>this.storagePack29(a)).join(''):''}</div>`).join('')}</div>`;
 }
 
 storagePack29(a){const id=a[1],v=this.b(id,'soc_level'),temp=this.b(id,'max_temp'),level=v===null?0:Math.max(0,Math.min(100,v)),w=90*level/100,color=v===null?'#64748b':v<20?'#f87171':v<50?'#facc15':'#36d6a0';const power=this.b(id,'power'),active=power!==null&&Math.abs(power)>0&&!this.batteryActivity([a[0]]).values[0]?.confirmedStandby;return `<div class="storage29-pack"><small>${a[2]}</small><svg viewBox="0 0 116 54" role="img" aria-label="${a[2]}: ${this.f(v,'%')}"><rect x="5" y="6" width="100" height="42" rx="7" fill="#10242c" stroke="#8aa4ac"/><rect x="106" y="18" width="6" height="18" rx="2" fill="#8aa4ac"/><defs><clipPath id="pack29-${id}"><rect x="10" y="11" width="${w}" height="32" rx="3"/></clipPath></defs><rect x="10" y="11" width="${w}" height="32" rx="3" fill="${color}" opacity=".8"/>${v!==null&&w>0&&active?`<g clip-path="url(#pack29-${id})"><rect class="storage25-wave" x="10" y="11" width="12" height="32" fill="#fff" opacity=".22"><animate attributeName="x" values="0;100" dur="3s" repeatCount="indefinite"/></rect></g>`:''}<text x="55" y="33" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" stroke="#13252d" stroke-width="2" paint-order="stroke">${this.f(v,'%')}</text></svg><strong style="color:${this.temp(temp)}">${this.f(temp,'°C',1)}</strong></div>`}
 storage25(){
 const f=this.f.bind(this), p=this.p.bind(this), soc=this.m('global_soc');
 const groups=[];const sides=this.sides();for(let start=0;start<sides.length;start+=2)groups.push(sides.slice(start,start+2));
 const tower=(side,i,j)=>{
 const v=p(side,'electric_level'), {charge:ch,disFlow:dis,known,status}=this.batteryActivity([side]);
 const net=known?ch-dis:0;
 const wave=net!==0;
 const mode=!known?'—':ch>0&&dis>0?'Laden / Entladen':status+(net!==0?' · '+f(Math.abs(net),'W'):'');
 const level=v===null?0:Math.max(0,Math.min(100,v)), y=211-120*level/100, h=211-y;
 const color=v===null?'#64748b':v<20?'#f87171':v<50?'#facc15':'#36d6a0';
 const x=j*158, id='battery25-'+i,segments=Math.max(1,this.device(side)?.packs.length||0);
 return `<g transform="translate(${x} 0)"><defs><clipPath id="${id}"><rect x="46" y="${y}" width="86" height="${h}" rx="3"/></clipPath><linearGradient id="metal25-${i}" x2="1" y2="0"><stop stop-color="#52636d"/><stop offset=".35" stop-color="#b5c4ca"/><stop offset="1" stop-color="#465760"/></linearGradient><linearGradient id="fill25-${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".95"/><stop offset="1" stop-color="${color}" stop-opacity=".35"/></linearGradient></defs><ellipse cx="90" cy="220" rx="62" ry="7" fill="#08151b"/><path d="M36 56L50 43H153L140 56Z" fill="#a9b5bb"/><rect x="36" y="56" width="104" height="35" rx="5" fill="url(#metal25-${i})" stroke="#a9b5bb"/><path d="M140 56L153 43V77L140 91Z" fill="#53616a"/><rect x="73" y="66" width="38" height="13" rx="5" fill="#17252b"/><circle cx="84" cy="72" r="2" fill="${color}"/><circle cx="93" cy="72" r="2" fill="${color}"/><rect x="42" y="91" width="94" height="120" fill="#18272d" stroke="#819198"/><path d="M136 91L149 80V199L136 211Z" fill="#263a40" stroke="#71838b"/>${v===null?'':`<rect x="46" y="${y}" width="86" height="${h}" rx="3" fill="url(#fill25-${i})"/><path d="M136 ${y}L149 ${y-11}V199L136 211Z" fill="${color}" opacity=".35"/>${h>0?`<path d="M46 ${y}L58 ${y-10}H144L132 ${y}Z" fill="${color}" opacity=".85"/>`:''}${wave&&h>0?`<g clip-path="url(#${id})"><rect class="storage25-wave" x="46" y="${y}" width="86" height="5" rx="2" fill="#e5fff5" opacity=".8"><animate attributeName="y" values="${net>0?211+';'+y:y+';'+211}" dur="2.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="2.5s" repeatCount="indefinite"/></rect></g>`:''}` }<path d="${Array.from({length:segments-1},(_,n)=>'M42 '+(91+120*(n+1)/segments)+'H136').join('')}" stroke="#a0b9bf" opacity=".5"/><rect x="35" y="209" width="108" height="7" rx="2" fill="url(#metal25-${i})"/><text x="89" y="155" text-anchor="middle" fill="#fff" stroke="#13252d" stroke-width="3" paint-order="stroke" font-size="22" font-weight="700">${f(v,'%')}</text><text x="90" y="239" text-anchor="middle" fill="#b3c8d2" font-size="12">${esc((this.device(side)?.name||'Indevolt').length>24?(this.device(side)?.name||'Indevolt').slice(0,23)+'…':this.device(side)?.name||'Indevolt')}</text><text x="90" y="255" text-anchor="middle" fill="${net>0?'#36d6a0':net<0?'#fb923c':'#9db2bc'}" font-size="12">${mode}</text></g>`;
 };
 const towers=groups.map((g,n)=>`<svg viewBox="${g.length===1?'0 30 180 235':'0 30 340 235'}" style="width:100%;max-width:${g.length===1?233:440}px;display:block;margin:auto" role="img" aria-label="Ladezustand der Speicher">${g.map((side,j)=>tower(side,n*2+j,j)).join('')}</svg>`).join('');
 return `<div style="text-align:center">${towers}${this.storageDetails29()}<div style="font-size:38px;font-weight:700;line-height:1.15">${f(soc,'%')}</div><small style="margin:4px 0 14px">Gesamtladezustand</small></div>`;
 }
 flow21(){
 const f=this.f.bind(this), sides=this.flowSide==='all'?this.sides():[this.flowSide], read=k=>this.sum(sides.map(s=>this.p(s,k))), pv=read('solar_input_power'), out=read('output_home_power'), activity=this.batteryActivity(sides), {charge,discharge,disFlow,status}=activity, grid=this.gridPower(), acIn=read('ac_input_power'), house=this.housePower(), soc=this.flowSide==='all'?this.m('global_soc'):read('electric_level');
 const btn=(key,val,label,on)=>`<button data-${key}="${val}" class="${on?'on':''}">${label}</button>`;
 const node=(x,y,w,label,value,sub,color)=>`<rect x="${x}" y="${y}" width="${w}" height="65" rx="10" fill="#f5f8fa" fill-opacity=".78" stroke="${color}" stroke-width="1.5"/><text x="${x+10}" y="${y+16}" font-size="9" fill="#526471">${label}</text><text x="${x+10}" y="${y+38}" font-size="17" font-weight="700" fill="#172b38">${value}</text><text x="${x+10}" y="${y+54}" font-size="9" fill="#526471">${sub}</text>`;
 const wire=(d,v,c)=>`<path d="${d}" fill="none" stroke="${v>0?c:'#84939b'}" stroke-width="${v>0?4:2}" ${v>0?'marker-end="url(#arrow21)"':''}/>${v>0&&this.motion==='move'?`<circle r="4" fill="${c}" stroke="#ffffff" stroke-width="1"><animateMotion dur="1.8s" repeatCount="indefinite" path="${d}"/></circle>`:''}`;
 const night=this.state('sonne')?.state==='below_horizon', bg=this.motion==='off'?'#243640':night?'#243750':'#83a9c8';
 return `<div class="controls">${[['all','Gesamt'],...(this.devices||[]).map(d=>[d.key,esc(d.short)])].map(a=>btn('flow',a[0],a[1],this.flowSide===a[0])).join('')}</div><div class="controls">${[['off','Aus'],['still','Bild'],['move','Bewegung']].map(a=>btn('motion',a[0],a[1],this.motion===a[0])).join('')}</div><svg viewBox="0 0 320 405" style="width:100%;display:block" role="img" aria-label="Live Energiefluss"><defs><marker id="arrow21" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#647d86"/></marker><linearGradient id="sky21" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="${bg}"/><stop offset="1" stop-color="${night?'#536078':'#c5d3d8'}"/></linearGradient></defs><rect width="320" height="405" rx="13" fill="${this.motion==='off'?bg:'url(#sky21)'}"/>${this.motion==='off'?'':`${safePhoto(this.config.background_flow)?`<image href="${esc(safePhoto(this.config.background_flow))}" width="320" height="405" preserveAspectRatio="xMidYMid slice" style="filter:brightness(${night?.48:.86})"/>`:''}<rect width="320" height="405" fill="#07131c" opacity=".12"/>`}${sides.some(s=>this.device(s)?.hasPV)?wire('M160 80V130',pv,'#e7b13d'):''}${wire('M160 195V320',charge,'#19a981')}${wire('M172 320V195',disFlow,'#19a981')}${wire('M212 162H228',out,'#19a981')}${wire('M228 176H212',acIn,'#65cfff')}${grid<0?wire('M270 130V105H45V130',-grid,'#d77a67'):wire('M45 130V105H270V130',grid,'#65cfff')}${sides.some(s=>this.device(s)?.hasPV)?node(108,15,104,'PV-EINGANG',f(pv,'W'),'Direkt-PV','#e7b13d'):''}${node(4,130,88,'NETZ',f(grid==null?null:Math.abs(grid),'W'),grid==null?'Unbekannt':grid<0?'Einspeisung':grid>0?'Bezug':'Standby','#d77a67')}${node(108,130,104,this.flowSide==='all'?(this.sides().length===1?'INDEVOLT':'INDEVOLT'):esc((this.device(this.flowSide)?.short||'Indevolt').slice(0,17).toUpperCase()),f(out,'W'),'AC-Ausgang','#9aabb8')}${node(228,130,88,'HAUS',f(house.value,'W'),house.source==='measured'?'Messsensor':house.source==='estimated'?'Gesamt · berechnet':'Keine Daten','#9aabb8')}${node(101,320,118,'AKKU · '+f(soc,'%'),f(charge==null||disFlow==null?null:charge>0?charge:disFlow,'W'),status,'#19a981')}</svg><div class="grid" style="margin-top:8px">${this.batteryTiles(activity)}${this.tile('AC-Eingang',f(acIn,'W'))}${this.tile('AC-Ausgang',f(out,'W'))}</div>${this.batteryDiagnostics(activity)}`;
 }
 range(){let n=new Date(),s,e,step;if(this.period==='day'){s=new Date(n.getFullYear(),n.getMonth(),n.getDate()+this.offset);e=new Date(s.getFullYear(),s.getMonth(),s.getDate()+1);step='hour'}else if(this.period==='week'){s=new Date(n.getFullYear(),n.getMonth(),n.getDate()-(n.getDay()+6)%7+7*this.offset);e=new Date(s.getFullYear(),s.getMonth(),s.getDate()+7);step='day'}else if(this.period==='year'){s=new Date(n.getFullYear()+this.offset,0,1);e=new Date(s.getFullYear()+1,0,1);step='month'}else{s=new Date(n.getFullYear(),n.getMonth()+this.offset,1);e=new Date(s.getFullYear(),s.getMonth()+1,1);step='day'}return {s,e,step}}
 statGroups(){
  const roles={solar:'aggr_solar',charge:'aggr_charge',discharge:'aggr_discharge',ac_in:'aggr_ac_input',ac_out:'aggr_output_home'};
  return (this.devices||[]).filter(d=>this.energyKind!=='solar'||d.hasPV).map(d=>({d,keys:this.energyKind==='solar'&&!this.entity(d.key+'_aggr_solar')&&d.pv.length?d.pv.map(p=>p.energy):[d.key+'_'+(roles[this.energyKind]||roles.solar)]}));
 }
 ids(){return this.statGroups().flatMap(g=>g.keys)}
 pvChoices(side){return [...new Set((this.devices||[]).filter(d=>side==='all'||d.key===side).flatMap(d=>d.pv.map(p=>p.index)))].sort((a,b)=>a-b)}
 async history(){let token=Symbol();this.token=token;this.loading=true;this.loaded=false;this.data={};this.error='';this.render();let {s,e,step}=this.range();try{let data=await this.statisticData(this.ids(),s,e,step);if(this.token!==token)return;this.data=data;this.loaded=true}catch(e){if(this.token!==token)return;this.error='Langzeitstatistik konnte nicht geladen werden.';this.loaded=true}this.loading=false;this.render()}
 buckets(){let {s,e,step}=this.range(),a=[];for(let d=new Date(s);d<e;){a.push(new Date(d));if(step==='hour')d=new Date(+d+3600000);else if(step==='day')d.setDate(d.getDate()+1);else d.setMonth(d.getMonth()+1)}return a}
 stats(){
  const {s,step}=this.range(),dates=this.buckets(),groups=this.statGroups(),f=this.f.bind(this);
  const options=[['solar','Solar'],['charge','Laden'],['discharge','Entladen'],['ac_in','AC-Bezug'],['ac_out','AC-Ausgang']].filter(([k])=>k!=='solar'||this.devices?.some(d=>d.hasPV));
  const label=options.find(([k])=>k===this.energyKind)?.[1]||'Solar';
  const get=(id,d)=>{const a=this.data?.[id]||[], r=a.find(x=>+new Date(typeof x.start==='number'&&x.start<1e12?x.start*1000:x.start)===+d),factor=this.ecoUnit(id);return factor!==null&&Number.isFinite(r?.change)&&r.change>=0?r.change*factor:null};
  const group=(keys,d)=>this.sum(keys.map(k=>get(k,d)));
  const sumPeriod=keys=>{const a=dates.map(d=>group(keys,d)).filter(v=>v!=null);return a.length?a.reduce((x,y)=>x+y,0):null};
  const selectedGroups=groups.filter(g=>this.side==='all'||g.d.key===this.side),keys=selectedGroups.flatMap(g=>g.keys);
  const vs=dates.map(d=>group(keys,d)),max=Math.max(.001,...vs.filter(x=>x!=null));
  const time=d=>step==='hour'?String(d.getHours()).padStart(2,'0'):step==='month'?d.toLocaleDateString('de-DE',{month:'short'}):d.getDate()+'.';
  const btn=(key,val,txt,on)=>`<button data-${key}="${val}" class="${on?'on':''}">${txt}</button>`;
  const totals=[...groups.map(g=>({keys:g.keys,label:esc(g.d.stat)})),{keys:groups.flatMap(g=>g.keys),label:'Σ Alle'}];
  return this.panel('Energiestatistik · '+label,`<div class="controls">${options.map(([k,l])=>btn('energy',k,l,this.energyKind===k)).join('')}</div>
  <div class="controls">${[['day','Tag'],['week','Woche'],['month','Monat'],['year','Jahr']].map(([k,l])=>btn('period',k,l,this.period===k)).join('')}</div>
  <div class="controls">${btn('move',-1,'‹',false)}<span style="align-self:center;font-size:12px">${s.toLocaleDateString('de-DE',this.period==='year'?{year:'numeric'}:this.period==='month'?{month:'long',year:'numeric'}:{dateStyle:'medium'})}</span>${btn('move',1,'›',false)}</div>
  <div class="controls">${[['all','Gesamt'],...groups.map(g=>[g.d.key,esc(g.d.short)])].map(([x,t])=>btn('side',x,t,this.side===x)).join('')}</div>
  ${!groups.length?'<small>Keine Geräte mit direktem PV-Anschluss vorhanden.</small>':this.loading?'Lade Statistik …':this.error||`<div style="text-align:center;margin:12px 0"><small>Ertrag bzw. Energie der Auswahl</small><div class="hero solar">${f(sumPeriod(keys),'kWh',3)}</div></div>
  <div class="stats-device-grid" style="display:grid;gap:8px;margin-bottom:16px">${groups.map(g=>this.tile(esc(g.d.name),f(sumPeriod(g.keys),'kWh',3))).join('')}</div>
  <div class="stats-content"><div class="stats-plot"><div class="chart">${vs.map((v,i)=>`<div class="col" data-day="${i}"><i style="height:${v==null?0:Math.max(0,v/max*85)}%;${this.selected===i?'background:#fff0bd':''}"></i><small>${time(dates[i])}</small></div>`).join('')}</div><small>${this.selected!=null?dates[this.selected]?.toLocaleString('de-DE')+' · '+f(vs[this.selected],'kWh',4):'Balken antippen · fehlende Daten bleiben leer'}</small></div>
  <div class="stats-table scroll"><table><tr><th>Zeit</th>${totals.map(g=>`<th>${g.label}</th>`).join('')}</tr>${dates.map(d=>`<tr><td>${time(d)}</td>${totals.map(g=>`<td>${f(group(g.keys,d),'',3)}</td>`).join('')}</tr>`).join('')}</table></div></div>
  <small>Alle Tabellenwerte in kWh. Nur vorhandene vollständige Intervalle; Summen können unvollständig sein. Benötigt kumulative Energiezähler mit HA-Langzeitstatistik. Solar nutzt vorzugsweise den Gesamtzähler, sonst alle zugeordneten PV-Kanalzähler.</small>`}`);
 }


}
if(!customElements.get('indevolt-energy-community-flex'))customElements.define('indevolt-energy-community-flex',IndevoltEnergyCommunityFlex);
// Device-local, unit-compatible, conservative setup proposals.
const fold=v=>String(v||'').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
const registryArray=v=>Array.isArray(v)?v:Object.values(object(v));
const modelFromDevice=d=>{
 for(const k of [d.model,d.model_id,d.name_by_user,d.name].map(modelKey).map(k=>k.replace(/indevolt/g,''))){
  if(/sf3000.*(?:hybridac|acpro|ac)$/.test(k))return 'SF3000 AC';
  if(/sf3000.*hybridpro/.test(k))return 'SF3000 Hybrid Pro';
  if(/sf2000.*eco/.test(k))return 'SF2000 ECO';
  if(/pf2000.*eco/.test(k))return 'PF2000 ECO';
 }
 for(const k of [d.model,d.model_id,d.name_by_user,d.name].map(modelKey).map(k=>k.replace(/indevolt/g,'')))for(const model of ['SF2000','PF2000','SF1200'])if(k===modelKey(model))return model;
 return '';
};
const namesOf=e=>[e.translation_key,e.original_name,e.name,e.entity_id?.split('.')[1]].map(fold).filter(Boolean);
const named=(e,aliases)=>namesOf(e).some(n=>aliases.some(a=>n===a||n.endsWith('_'+a)));
const role=(aliases,unit)=>({aliases:aliases.split('|'),units:unit.split('|')});
const BATTERY_STATE_ALIASES=['lade_entladezustand_der_batterie','batterie_lade_entladezustand','battery_charge_discharge_state','battery_charging_discharging_state','battery_charge_discharge_status','battery_charging_discharging_status'];
const STANDBY_STATES=new Set(['standby','stand_by','idle','batterie_standby','battery_standby','ruhezustand','bereitschaft','leerlauf','not_charging_or_discharging','neither_charging_nor_discharging','kein_laden_oder_entladen','weder_laden_noch_entladen']);
const DEV_MATCH={
 solar_input_power:role('pv_eingangsleistung_gesamt|dc_eingangsleistung_gesamt|gesamt_pv_leistung|total_pv_power|pv_input_power|solar_input_power|total_dc_input_power','W'),
 output_home_power:role('ac_ausgangsleistung|ac_output_power|total_ac_output_power','W'),
 ac_input_power:role('ac_eingangsleistung|ac_input_power|total_ac_input_power','W'),
 battery_power:role('batterieleistung|battery_power|battery_total_power','W'),
 battery_state:{aliases:BATTERY_STATE_ALIASES,units:['']},
 output_pack_power:role('batterie_ladeleistung|battery_charge_power|charging_power','W'),
 pack_input_power:role('batterie_entladeleistung|battery_discharge_power|discharging_power','W'),
 electric_level:role('batterie_ladezustand|battery_soc|battery_state_of_charge|total_soc|total_battery_soc','%'),
 daily_production:role('tageserzeugung|daily_production|daily_pv_energy|daily_generation','kWh'),
 grid_voltage:role('netzspannung|grid_voltage','V'),
 grid_frequency:role('netzfrequenz|grid_frequency','Hz'),
 remaining_time:role('remaining_charge_discharge_time|restzeit_laden_entladen','min'),
 heat_state:role('heizung|heating_state','on/off'),
 hyper_tmp:role('geratetemperatur|device_temperature|inverter_temperature','°C'),
 total_kwh:role('nennkapazitat|rated_capacity|nominal_capacity|total_capacity|battery_capacity','kWh|Wh|MWh'),
 available_kwh:role('entladbare_kapazitat|dischargeable_capacity|available_discharge_capacity','kWh|Wh|MWh'),
 discharge_limit:role('entladegrenze|discharge_limit|discharge_cutoff_soc|min_soc','%'),
 aggr_solar:role('kumulierte_erzeugung|total_generation|total_pv_energy|cumulative_generation|total_solar_energy','kWh'),
 aggr_output_home:role('ac_ausgangsenergie_insgesamt|total_ac_output_energy|ac_output_energy_total','kWh'),
 aggr_ac_input:role('ac_eingangsenergie_insgesamt|total_ac_input_energy|ac_input_energy_total','kWh'),
 aggr_charge:role('batterie_gesamtladeenergie|total_battery_charge_energy|battery_total_charge_energy','kWh'),
 aggr_discharge:role('batterie_gesamtentladeenergie|total_battery_discharge_energy|battery_total_discharge_energy','kWh')
};
const METER_MATCH={
 netz_leistung:role('netzleistung|zahler_leistung|aktuelle_leistung|current_power|16_7_0|grid_power|total_active_power|total_power|active_power|leistung|power','W|kW|MW'),
 eco_netzbezug:role('1_8_0|netzbezug_gesamt|netzbezug|total_import_energy|imported_energy|energy_import|total_energy_import|total_active_energy|total_energy|energie|energy','Wh|kWh|MWh'),
 eco_einspeisung:role('2_8_0|netzeinspeisung_gesamt|netzeinspeisung|total_export_energy|exported_energy|energy_export|total_energy_export|total_active_returned_energy|returned_energy|energieeinspeisung|energy_returned','Wh|kWh|MWh'),
 netz_phase_a_leistung:role('phase_a_leistung|phase_l1_leistung|phase_a_power|phase_a_active_power|phase_l1_power|phase_l1|l1_power|l1_leistung','W|kW|MW'),
 netz_phase_b_leistung:role('phase_b_leistung|phase_l2_leistung|phase_b_power|phase_b_active_power|phase_l2_power|phase_l2|l2_power|l2_leistung','W|kW|MW'),
 netz_phase_c_leistung:role('phase_c_leistung|phase_l3_leistung|phase_c_power|phase_c_active_power|phase_l3_power|phase_l3|l3_power|l3_leistung','W|kW|MW')
};
const packNumber=e=>{
 for(const n of namesOf(e)){
  let m=n.match(/(?:^|_)(?:akkupack|battery_pack|pack|battery_module)_?(\d+)(?:_|$)/);
  if(m&&+m[1]>0&&+m[1]<=32)return +m[1];
  if(/(?:^|_)(?:haupt|hauptheizung|main_battery|main_pack|main)(?:_|$)/.test(n))return 1;
 }
 return 0;
};
const packMatch={
 soc_level:role('ladestand|ladezustand|soc|state_of_charge','%'),
 max_temp:role('temperatur|temperature|temp|max_temp','°C'),
 power:role('leistung|power','W'),
 batcur:role('stromstarke|strom|current|batcur','A'),
 total_vol:role('spannung|voltage|total_vol','V'),
 cycles:role('zyklen|cycles|cycle_count','cycles|'),
 mos_temp:role('mos_temperatur|mos_temperature|mos_temp','°C'),
 heating:role('heizung|heating|heating_state|hauptheizung','on/off')
};
function propose(entities,spec,states){
 const found=entities.filter(e=>{
  const id=e.entity_id,domain=id.split('.')[0],state=states[id],unit=state?.attributes?.unit_of_measurement??'';
  if(e.disabled_by||!state||!named(e,spec.aliases))return false;
  return spec.units.includes('on/off')?domain==='binary_sensor'&&['on','off','unavailable','unknown'].includes(state.state):
   (domain==='sensor'||(domain==='number'&&spec===DEV_MATCH.discharge_limit))&&spec.units.includes(unit);
 });
 return found.length===1?found[0].entity_id:'';
}
const idSet=entries=>new Set(entries.map(e=>e.entity_id));
const configuredIds=d=>[...Object.values(object(d.entities)),...list(d.pv_inputs).flatMap(p=>[p.power,p.energy]),...list(d.packs).flatMap(p=>Object.values(object(p.entities)))].filter(v=>typeof v==='string'&&v);
const overlaps=(values,ids)=>values.some(id=>ids.has(id));
function detectWizard(devices,entities){
 const groups=registryArray(devices).filter(d=>d?.id).map(d=>({
  id:d.id,label:title(d.name_by_user,title(d.name,title(d.model,'Gerät'))),model:modelFromDevice(d),
  descriptors:fold([d.manufacturer,d.model,d.name,d.name_by_user].join(' ')),
  entries:registryArray(entities).filter(e=>e?.device_id===d.id&&typeof e.entity_id==='string'&&/^[a-z0-9_]+\.[a-z0-9_]+$/.test(e.entity_id))
 }));
 const storage=[],meters=[];
 for(const g of groups){
  const platforms=new Set(g.entries.map(e=>e.platform));
  const isIndevolt=platforms.has('indevolt')||g.descriptors.includes('indevolt');
  const storageEvidence=g.model||g.entries.some(e=>named(e,DEV_MATCH.electric_level.aliases)||named(e,DEV_MATCH.battery_power.aliases));
  if(isIndevolt&&storageEvidence){storage.push(g);continue;}
  let type='';
  if((platforms.has('shelly')||g.descriptors.includes('shelly'))&&(/(?:pro_?3em|3em_?pro|3em|em_?50|shelly_?em)(?:_|$)/.test(g.descriptors)||g.entries.some(e=>named(e,METER_MATCH.netz_phase_a_leistung.aliases))&&g.entries.some(e=>named(e,METER_MATCH.netz_phase_c_leistung.aliases))))type='shelly';
  if(isIndevolt&&/(?:smart_?meter|zahler|meter)/.test(g.descriptors))type='indevolt';
  if(/eco_?tracker/.test(g.descriptors)||platforms.has('ecotracker'))type='ecotracker';
  if((platforms.has('solarman')||g.descriptors.includes('solarman'))&&/(?:_ir(?:_|$)|zahler|meter)/.test(g.descriptors))type='solarman_ir';
  if(type)meters.push({...g,type});
 }
 return {storage,meters};
}
function proposeDevice(group,model,sign,states){
 const dev={...newDevice(model),name:group.label,battery_sign:sign,ha_device_id:group.id,pv_inputs:[]};
 const main=group.entries.filter(e=>!packNumber(e));
 for(const [key,spec] of Object.entries(DEV_MATCH)){
  if(!hasPV(model)&&['solar_input_power','aggr_solar','daily_production'].includes(key))continue;
  const id=propose(main,spec,states);if(id)dev.entities[key]=id;
 }
 if(hasPV(model))for(let n=1;n<=16;n++){
  const power=propose(main,role('dc_eingangsleistung_'+n+'|pv_'+n+'_power|pv_power_'+n+'|pv_input_power_'+n+'|mppt_'+n+'_power|mppt_power_'+n,'W'),states);
  const energy=propose(main,role('dc_eingangsenergie_'+n+'|pv_'+n+'_energy|pv_energy_'+n+'|mppt_'+n+'_energy','kWh'),states);
  if(power||energy){while(dev.pv_inputs.length<n)dev.pv_inputs.push({power:'',energy:''});dev.pv_inputs[n-1]={power,energy};}
 }
 const warnings=[];
 const numbers=[...new Set(group.entries.map(packNumber).filter(Boolean))].sort((a,b)=>a-b);
 for(const n of numbers){
  const entries=group.entries.filter(e=>packNumber(e)===n);
  const pack={name:n===1?'Hauptakku':'Akkupack '+n,entities:{}};
  for(const [key,spec] of Object.entries(packMatch)){
   const filtered=key==='max_temp'?entries.filter(e=>!named(e,packMatch.mos_temp.aliases)):entries;
   const id=propose(filtered,spec,states);if(id)pack.entities[key]=id;
  }
  if(Object.keys(pack.entities).length)dev.packs.push(pack);
  if(n===1&&!pack.entities.soc_level)warnings.push('Haupt-Ladestand fehlt. In Einstellungen → Geräte & Dienste → Indevolt → Gerät den Haupt-Ladestand aktivieren, dann erneut suchen. Gesamt-SOC ist kein Hauptakku-SOC.');
 }
 if(!numbers.includes(1))warnings.push('Kein separater Hauptakku-Sensor erkannt. Haupt-Ladestand in der Indevolt-Integration prüfen und ggf. aktivieren.');
 for(const k of ['electric_level','battery_power','output_home_power','ac_input_power','total_kwh'])if(!dev.entities[k]&&!(k==='battery_power'&&dev.entities.output_pack_power&&dev.entities.pack_input_power))warnings.push('Nicht eindeutig erkannt: '+DEVICE_FIELDS.find(([key])=>key===k)[1]+'. Bei Bedarf manuell zuordnen.');
 if(hasPV(model)&&!dev.entities.solar_input_power&&!dev.pv_inputs.length)warnings.push('Keine PV-Leistung erkannt. PV-Eingänge im Expertenmodus prüfen.');
 return {dev,warnings};
}
function proposeMeter(group,states){
 const entities={};
 const totals=group.entries.filter(e=>!namesOf(e).some(n=>/(?:^|_)(?:phase|l[123]|scheinleistung|apparent|power_factor|reactive|leistungsfaktor|daily|taglich|today|monthly|month|yearly)(?:_|$)/.test(n)));
 for(const [key,spec] of Object.entries(METER_MATCH)){
  const s=group.type==='shelly'?spec:{...spec,aliases:spec.aliases.filter(a=>!['leistung','power','active_power','energie','energy','total_energy'].includes(a))};
  const pool=phaseRoles.includes(key)?group.entries:totals;
  // Do not match export energy to import even when the name ends in "energy".
  const relevant=key==='eco_netzbezug'?pool.filter(e=>!named(e,METER_MATCH.eco_einspeisung.aliases)&&!namesOf(e).some(n=>/(?:^|_)(?:export|returned|einspeisung)(?:_|$)/.test(n))):pool;
  const id=propose(relevant,s,states);if(id)entities[key]=id;
 }
 return entities;
}
const isEmptyPlaceholder=d=>!d.ha_device_id&&!configuredIds(d).length&&!d.name&&!d.short_name&&!d.stat_label&&!d.packs.length&&d.model==='SF2000'&&d.battery_sign==='charge_positive';
const fillBlank=(target,entries)=>{for(const [k,v] of Object.entries(entries))if(!target[k]&&v)target[k]=v;};
function mergeWizard(config,selected,meter,states,phaseSelection){
 const c=normalize(config),warnings=[],errors=[],reviews=[];
 if(selected.length&&c.devices.length===1&&isEmptyPlaceholder(c.devices[0]))c.devices=[];
 for(const {group,model,sign} of selected){
  const ids=idSet(group.entries);
  const matches=c.devices.filter(d=>d.ha_device_id===group.id||overlaps(configuredIds(d),ids));
  if(matches.length>1){errors.push(group.label+': mehrere vorhandene Karten-Geräte passen. Bitte im Expertenmodus prüfen.');continue;}
  const existing=matches[0];
  if(existing?.ha_device_id&&existing.ha_device_id!==group.id){errors.push(group.label+': vorhandene Zuordnung gehört zu einem anderen Gerät.');continue;}
  const result=proposeDevice(group,existing?.model||model,existing?.battery_sign||sign,states);
  warnings.push(...result.warnings.map(w=>group.label+': '+w));
  if(existing){
   const d=existing;d.ha_device_id=group.id;fillBlank(d.entities,result.dev.entities);
   for(let i=0;i<result.dev.pv_inputs.length;i++){
    const p=result.dev.pv_inputs[i];if(!d.pv_inputs[i])d.pv_inputs[i]={power:'',energy:''};
    fillBlank(d.pv_inputs[i],p);
   }
   for(const p of result.dev.packs){
    const same=d.packs.filter(q=>overlaps(Object.values(q.entities),new Set(Object.values(p.entities)))||q.name===p.name);
    if(same.length===1)fillBlank(same[0].entities,p.entities);
    else if(!same.length&&!d.packs.some(q=>!overlaps(Object.values(q.entities),ids)))d.packs.push(p);
    else warnings.push(group.label+': '+p.name+' nicht automatisch ergänzt; bestehende Akkuzuordnungen schützen. Im Expertenmodus prüfen.');
   }
   reviews.push({label:group.label+' – ergänzt, vorhandene Werte bleiben',device:d});
  }else{
   if(config.devices.some(d=>!isEmptyPlaceholder(d)))warnings.push(group.label+': neues Karten-Gerät, keine eindeutige Verbindung zur bisherigen Zuordnung. Prüfen, dass es nicht doppelt enthalten ist.');
   c.devices.push(result.dev);reviews.push({label:group.label+' – neu',device:result.dev});
  }
 }
 if(meter){
  const {group,sign}=meter,profile=c.meter_profiles[group.type],ids=idSet(group.entries);
  const configured=Object.values(profile.entities).filter(Boolean);
  if(configured.length&&(!overlaps(configured,ids)||configured.some(id=>!ids.has(id)))){
   errors.push('Das gewählte Zählerprofil enthält Zuordnungen außerhalb dieses Geräts. Expertenmodus verwenden, damit keine zwei Zähler vermischt werden.');
  }else{
   const proposed=proposeMeter(group,states);fillBlank(profile.entities,proposed);
   if(!configured.length)profile.sign=sign;
   c.meter_type=group.type;c.show_ecotracker=true;
   reviews.push({label:group.label+' – Netzleistung und Energiezähler',meter:profile});
   if(!profile.entities.netz_leistung&&!phaseRoles.every(k=>profile.entities[k]))warnings.push('Keine eindeutige Netzleistung oder vollständige drei Phasen des Hauptzählers erkannt. Die separate Phasenmessung ersetzt diese nicht. Zähler im Expertenmodus zuordnen.');
   if(!profile.entities.eco_netzbezug||!profile.entities.eco_einspeisung)warnings.push('Kumulative Bezugs-/Einspeisezähler fehlen teilweise. Statistik bleibt entsprechend leer.');
   warnings.push('Vorzeichen am tatsächlichen Zähler prüfen. Hausverbrauch nur berechnen, wenn alle AC-Quellen erfasst sind.');
  }
 }
 if(phaseSelection==='same'){
  c.phase_meter_type='same';
  reviews.push({label:'Phasen – Hauptzähler verwenden',meter:{sign:c.meter_profiles[c.meter_type]?.sign||'import_positive',entities:{}}});
 }else if(phaseSelection){
  const {group,sign}=phaseSelection,profile=c.phase_meter_profiles[group.type],ids=idSet(group.entries);
  const configured=Object.values(profile.entities).filter(Boolean);
  if(configured.some(id=>!ids.has(id))){
   errors.push('Das gewählte Phasenprofil enthält Zuordnungen außerhalb dieses Geräts. Bitte im Expertenmodus prüfen; vorhandene Zuordnungen bleiben erhalten.');
  }else{
   const proposed=proposeMeter(group,states);
   fillBlank(profile.entities,Object.fromEntries(phaseRoles.map(k=>[k,proposed[k]])));
   if(!configured.length){profile.sign=sign;profile.name=group.label;}
   c.phase_meter_type=group.type;c.show_phases=true;c.show_ecotracker=true;
   reviews.push({label:group.label+' – nur Phasenleistung',meter:profile});
   if(!phaseRoles.every(k=>profile.entities[k]))warnings.push(group.label+': Nicht alle Phasensensoren eindeutig erkannt. Fehlende Phasen bleiben ohne Wert.');
   warnings.push('Beide Messgeräte müssen denselben Netzanschluss messen. Vorzeichen der Phasen separat prüfen. Die Phasenquelle liefert keine Energiewerte.');
  }
 }
 return {config:c,warnings,errors,reviews};
}

class IndevoltEnergyCommunityFlexEditor extends HTMLElement {
 constructor(){super();this.attachShadow({mode:'open'});this.openSections=new Set(['general','dev0']);this._config=normalize({devices:[newDevice()]});this._ids=[];this._photoTokens={};this._photoMessages={}}
 connectedCallback(){this.render()}
 setConfig(config){
  const next=normalize(config);
  if(JSON.stringify(next)===JSON.stringify(this._config)&&this.shadowRoot.querySelector('.wrap'))return;
  this.rememberOpen();this._wizard=null;for(const key of PHOTO_FIELDS)if(next[key]!==this._config[key]){this._photoTokens[key]=Symbol();delete this._photoMessages[key];}this._config=next;this.render();
 }
 set hass(hass){
  this._hass=hass;
  const ids=Object.keys(hass?.states||{}).sort();
  if(ids.length===this._ids.length&&ids.every((id,i)=>id===this._ids[i]))return;
  this._ids=ids;this.refreshDatalist();
 }
 rememberOpen(){
  if(this._wizard||!this.shadowRoot.querySelector('.wrap'))return;
  this.openSections=new Set([...this.shadowRoot.querySelectorAll('details[data-section][open]')].map(e=>e.dataset.section));
 }
 refreshDatalist(){
  const dl=this.shadowRoot.querySelector('#indevolt-entities');
  if(dl)dl.innerHTML=this._ids.map(id=>`<option value="${esc(id)}"></option>`).join('');
 }
 get(path){return path.split('.').reduce((o,k)=>o?.[k],this._config)}
 input(path,label,kind='text',placeholder=''){
  const value=this.get(path);
  if(kind==='sign')return `<label class="field"><span>${esc(label)}</span><select data-path="${path}" data-kind="sign"><option value="charge_positive" ${value!=='discharge_positive'?'selected':''}>Positiv = Laden</option><option value="discharge_positive" ${value==='discharge_positive'?'selected':''}>Positiv = Entladen</option></select></label>`;
  if(kind==='meter')return `<label class="field"><span>${esc(label)}</span><select data-path="${path}" data-kind="meter">${METER_TYPES.map(([k,label])=>`<option value="${k}" ${meterType(value)===k?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`;
  if(kind==='phase-meter')return `<label class="field"><span>${esc(label)}</span><select data-path="${path}" data-kind="phase-meter">${PHASE_METER_TYPES.map(([k,label])=>`<option value="${k}" ${phaseMeterType(value)===k?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`;
  if(kind==='meter-sign')return `<label class="field"><span>${esc(label)}</span><select data-path="${path}" data-kind="meter-sign"><option value="import_positive" ${value!=='export_positive'?'selected':''}>Positiv = Netzbezug</option><option value="export_positive" ${value==='export_positive'?'selected':''}>Positiv = Einspeisung</option></select></label>`;
  if(kind==='layout')return `<label class="field"><span>${esc(label)}</span><select data-path="${path}" data-kind="layout">${LAYOUTS.map(([k,label])=>`<option value="${k}" ${layoutMode(value)===k?'selected':''}>${label}</option>`).join('')}</select></label>`;
  const type=kind==='boolean'?'checkbox':kind==='price'?'number':'text';
  const attr=kind==='entity'?' list="indevolt-entities" autocapitalize="off" autocomplete="off" spellcheck="false"':kind==='model'?' list="indevolt-models"':kind==='price'?' min="0" step="any"':'';
  return `<label class="${kind==='boolean'?'check':'field'}"><span>${esc(label)}</span><input data-path="${path}" data-kind="${kind}" type="${type}" ${kind==='boolean'?(value?'checked':''):`value="${esc(value??'')}" placeholder="${esc(placeholder)}"${attr}`}></label>`;
 }
 photoField(key,label){
  const photo=safePhoto(this._config[key]),embedded=photo.startsWith('data:');
  return `<div class="item photo-item"><strong>${esc(label)}</strong>${photo?`<img class="photo-preview" src="${esc(photo)}" alt="Vorschau des gewählten Hintergrunds">`:'<div class="photo-preview photo-empty">Neutraler Hintergrund</div>'}
   <label class="field"><span>Eigenes Foto auswählen</span><input type="file" accept="image/*" data-photo-file="${key}"></label>
   <label class="field"><span>Oder lokaler Bildpfad</span><input type="text" data-photo-path="${key}" placeholder="/local/mein-foto.jpg" value="${embedded?'':esc(photo)}" autocapitalize="off" spellcheck="false"></label>
   <p role="status">${esc(this._photoMessages[key]|| (embedded?'Foto ist in dieser Kartenkonfiguration eingebettet.':photo?'Lokales Foto eingestellt.':'Kein eigenes Foto ausgewählt.'))}</p>
   <button type="button" class="danger" data-photo-reset="${key}" ${photo?'':'disabled'}>Standard wiederherstellen</button></div>`;
 }
 updatePhoto(key,value,message=''){
  if(!PHOTO_FIELDS.includes(key))return;
  this._photoTokens[key]=Symbol();this._photoMessages[key]=message;
  const normalized=safePhoto(value);if(normalized)this._config[key]=normalized;else delete this._config[key];
  this.rememberOpen();this.openSections.add('photos');this.render();this.emit();
 }
 async choosePhoto(el){
  const key=el.dataset.photoFile,file=el.files?.[0];if(!file||!PHOTO_FIELDS.includes(key))return;
  const token=Symbol();this._photoTokens[key]=token;
  const mark=message=>{this._photoMessages[key]=message;const item=this.shadowRoot.querySelector('[data-photo-file="'+key+'"]')?.closest('.photo-item');if(item)item.querySelector('[role="status"]').textContent=message};
  mark('Foto wird vorbereitet …');
  try{const photo=await photoFromFile(file);if(this._photoTokens[key]!==token)return;this.updatePhoto(key,photo,'Foto eingebettet – Karte zum Übernehmen speichern.')}
  catch(error){if(this._photoTokens[key]!==token)return;mark(error?.message||'Foto konnte nicht eingefügt werden.');}
 }
 entityFields(base,fields){return `<div class="fields">${fields.map(([k,label])=>this.input(base+'.'+k,label,'entity','Entität auswählen/eingeben')).join('')}</div>`}
 details(id,label,content){return `<details data-section="${id}" ${this.openSections.has(id)?'open':''}><summary>${esc(label)}</summary><div class="section">${content}</div></details>`}
 button(action,label,di='',index='',danger=false){return `<button type="button" class="${danger?'danger':''}" data-action="${action}" data-device="${di}" data-index="${index}">${esc(label)}</button>`}
 async startWizard(){
  this.rememberOpen();
  const w={loading:true,storage:[],meters:[],selected:{},meter:'',meterSign:'import_positive',phaseMeter:'',phaseMeterSign:'import_positive',stage:'choose',message:''};
  this._wizard=w;this.render();
  const h=this._hass;
  try{
   const read=async(type,fallback)=>{
    try{
     if(typeof h?.callWS!=='function')throw new Error('no websocket');
     const result=await h.callWS({type});
     if(!Array.isArray(result))throw new Error('registry not available');
     return {data:result,partial:false};
    }catch{return {data:registryArray(fallback),partial:true};}
   };
   const [devices,entities]=await Promise.all([read('config/device_registry/list',h?.devices),read('config/entity_registry/list',h?.entities)]);
   if(this._wizard!==w)return;
   Object.assign(w,detectWizard(devices.data,entities.data));
   if(devices.partial||entities.partial)w.message='Geräteliste eventuell unvollständig. Als HA-Administrator erneut versuchen oder den Expertenmodus verwenden.';
   if(!w.storage.length&&!w.meters.length)w.message+=' Keine passenden Geräte gefunden. Zuerst die Geräteintegration in Home Assistant hinzufügen oder Entitäten manuell zuordnen.';
   // Only preselect a single device on a new, empty card.
   if(w.storage.length===1&&this._config.devices.every(isEmptyPlaceholder)){
    const g=w.storage[0];w.selected[g.id]={model:g.model,sign:'charge_positive'};
   }
  }catch{if(this._wizard===w)w.message='Geräte konnten nicht erkannt werden. Bitte manuell zuordnen.';}
  if(this._wizard===w){w.loading=false;this.render();}
 }
 wizardReview(){
  const w=this._wizard;if(!w||w.loading)return;
  const selected=w.storage.filter(g=>w.selected[g.id]).map(group=>({group,...w.selected[group.id]}));
  if(selected.some(d=>!MODELS.includes(d.model))){w.message='Bitte für jedes gewählte Gerät ein Modell auswählen.';this.render();return;}
  const group=w.meters.find(g=>g.id===w.meter);
  const phaseGroup=w.meters.find(g=>g.id===w.phaseMeter);
  const phaseSelection=w.phaseMeter==='same'?'same':phaseGroup?{group:phaseGroup,sign:w.phaseMeterSign}:null;
  if(!selected.length&&!group&&!phaseSelection)return;
  w.review=mergeWizard(this._config,selected,group?{group,sign:w.meterSign}:null,this._hass?.states||{},phaseSelection);
  w.stage='review';this.render();
 }
 wizardApply(){
  const w=this._wizard;
  if(!w||w.stage!=='review'||!w.review||w.review.errors.length)return;
  this._config=normalize(w.review.config);this._wizard=null;
  this.openSections=new Set(['general','photos']);
  this._wizardSuccess='Zuordnungen übernommen. Optional eigene Fotos hinzufügen. Zum endgültigen Speichern unten „Speichern“ wählen.';
  this.render();this.emit();
 }
 wizardMarkup(){
  const w=this._wizard;
  const signOptions=(value,meter=false)=> (meter?[['import_positive','Positiv = Netzbezug'],['export_positive','Positiv = Einspeisung']]:[['charge_positive','Positiv = Laden'],['discharge_positive','Positiv = Entladen']]).map(([k,label])=>`<option value="${k}" ${value===k?'selected':''}>${label}</option>`).join('');
  const b=(action,label,disabled=false)=>`<button type="button" class="${action==='review'||action==='apply'?'primary':''}" data-wizard-action="${action}" ${disabled?'disabled':''}>${label}</button>`;
  if(!w)return `<div class="item wizard"><h3>Einrichtungsassistent</h3><p>Geräte aus Home Assistant auswählen und passende Sensoren automatisch vorschlagen lassen. Die manuelle Konfiguration bleibt darunter verfügbar.</p>${this._wizardSuccess?`<p role="status">${esc(this._wizardSuccess)}</p>`:''}${b('start','Einrichtungsassistent starten')}</div>`;
  if(w.loading)return `<div class="item wizard"><h3>Einrichtungsassistent</h3><p role="status">Geräte und Entitäten werden gesucht …</p>${b('cancel','Zurück zum Expertenmodus')}</div>`;
  if(w.stage==='review'){
   const r=w.review,states=this._hass?.states||{};
   const show=(label,id)=>`<div class="mapping"><span>${esc(label)}</span><strong>${esc(states[id]?.attributes?.friendly_name||id)}</strong><small>${esc(id)}${!states[id]||['unknown','unavailable'].includes(states[id].state)?' · derzeit nicht verfügbar':''}</small></div>`;
   const fields=(values,fieldList)=>fieldList.filter(([k])=>values[k]).map(([k,label])=>show(label,values[k])).join('');
   const reviews=r.reviews.map(({label,device:d,meter:m})=>`<details><summary>${esc(label)} · ${d?configuredIds(d).length:Object.values(m.entities).filter(Boolean).length} Entitäten prüfen</summary><div class="section">${d?`<p>${esc(d.model)} · ${d.battery_sign==='charge_positive'?'Positiv = Laden':'Positiv = Entladen'} · ${d.pv_inputs.filter(p=>p.power||p.energy).length} erkannte PV-Eingänge · ${d.packs.length} Akkupacks</p>${fields(d.entities,DEVICE_FIELDS)}${d.pv_inputs.map((p,i)=>(p.power?show('PV '+(i+1)+' Leistung',p.power):'')+(p.energy?show('PV '+(i+1)+' Energie',p.energy):'')).join('')}${d.packs.map(p=>`<strong>${esc(p.name)}</strong>${fields(p.entities,PACK_FIELDS)}`).join('')}`: `<p>${m.sign==='import_positive'?'Positiv = Netzbezug':'Positiv = Einspeisung'}</p>${fields(m.entities,METER_FIELDS)}`}</div></details>`).join('');
   const notices=[...r.errors,...r.warnings];
   return `<div class="item wizard"><h3>2 · Zuordnung kontrollieren</h3><p>Nur eindeutige Entitäten wurden vorgeschlagen. Vorhandene Zuordnungen bleiben bestehen. Bei bestehenden Geräten bleiben auch Modell und Vorzeichen unverändert. Die folgenden Änderungen sind noch nicht übernommen. Öffne die Geräte, um alle Zuordnungen zu kontrollieren.</p>${notices.length?`<div class="notice"><strong>Bitte prüfen</strong><ul>${notices.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div>`:''}${reviews}<div class="actions">${b('back','Zurück')}${b('apply','Zuordnung übernehmen',!!r.errors.length||!r.reviews.length)}${b('cancel','Abbrechen')}</div></div>`;
  }
  const picked=w.storage.filter(g=>w.selected[g.id]),meter=w.meters.find(g=>g.id===w.meter),phaseMeter=w.meters.find(g=>g.id===w.phaseMeter);
  const items=w.storage.map((g,i)=>{const entry=w.selected[g.id];return `<div class="item"><label class="check"><span>${esc(g.label)}</span><input type="checkbox" data-wizard-device="${i}" ${entry?'checked':''}></label>${entry?`<label class="field"><span>Gerätemodell prüfen</span><select data-wizard-model="${i}"><option value="">Bitte Modell wählen</option>${MODELS.map(m=>`<option value="${esc(m)}" ${entry.model===m?'selected':''}>${esc(m)}</option>`).join('')}</select></label><label class="field"><span>Vorzeichen Akkuleistung (prüfen)</span><select data-wizard-sign="${i}">${signOptions(entry.sign)}</select></label>`:''}</div>`;}).join('');
  return `<div class="item wizard"><h3>1 · Geräte und Smart Meter auswählen</h3><p>Die Geräte müssen bereits in Home Assistant integriert sein. Es werden nur vorhandene Sensoren gelesen, keine Geräte gesteuert.</p>${w.message?`<p role="status">${esc(w.message)}</p>`:''}<strong>Indevolt-Speicher</strong>${items||'<p>Keine passenden Speicher erkannt.</p>'}<label class="field"><span>Netzleistung und Energiezähler (optional)</span><select data-wizard-meter><option value="">Bisherige Auswahl beibehalten / kein Zähler</option>${w.meters.map((g,i)=>`<option value="${i+1}" ${w.meter===g.id?'selected':''}>${esc(METER_TYPES.find(([k])=>k===g.type)[1]+' · '+g.label)}</option>`).join('')}</select></label>${meter?`<label class="field"><span>Vorzeichen Netzleistung (prüfen)</span><select data-wizard-meter-sign>${signOptions(w.meterSign,true)}</select></label>`:''}<label class="field"><span>Phasenquelle (optional)</span><select data-wizard-phase-meter><option value="">Bisherige Auswahl beibehalten</option><option value="same" ${w.phaseMeter==='same'?'selected':''}>Hauptzähler verwenden</option>${w.meters.map((g,i)=>`<option value="${i+1}" ${w.phaseMeter===g.id?'selected':''}>${esc(meterTypeLabel(g.type)+' · '+g.label)}</option>`).join('')}</select></label>${phaseMeter?`<label class="field"><span>Vorzeichen Phasenleistung (prüfen)</span><select data-wizard-phase-meter-sign>${signOptions(w.phaseMeterSign,true)}</select></label>`:''}<p>Beispiel: Ecotracker für Netzleistung und Energie, Shelly für L1–L3. Beide am selben Netzanschluss. Keine doppelte Energieerfassung. Fehlt ein Sensor, im Expertenmodus zuordnen.</p><div class="actions">${b('review','Sensoren vorschlagen',!picked.length&&!meter&&!phaseMeter&&w.phaseMeter!=='same'||picked.some(g=>!MODELS.includes(w.selected[g.id].model)))}${b('start','Erneut suchen')}${b('cancel','Expertenmodus')}</div></div>`;
 }
 bindWizard(){
  const root=this.shadowRoot;
  root.querySelectorAll('[data-wizard-action]').forEach(el=>el.addEventListener('click',()=>{
   const action=el.dataset.wizardAction;
   if(action==='start')this.startWizard();
   else if(action==='cancel'){this._wizard=null;this.render();}
   else if(action==='review')this.wizardReview();
   else if(action==='back'){this._wizard.stage='choose';this.render();}
   else if(action==='apply')this.wizardApply();
  }));
  root.querySelectorAll('[data-wizard-device]').forEach(el=>el.addEventListener('change',()=>{
   const w=this._wizard,g=w.storage[Number(el.dataset.wizardDevice)];
   if(el.checked)w.selected[g.id]={model:g.model,sign:'charge_positive'};else delete w.selected[g.id];this.render();
  }));
  root.querySelectorAll('[data-wizard-model]').forEach(el=>el.addEventListener('change',()=>{const w=this._wizard,g=w.storage[Number(el.dataset.wizardModel)];w.selected[g.id].model=el.value;this.render();}));
  root.querySelectorAll('[data-wizard-sign]').forEach(el=>el.addEventListener('change',()=>{const w=this._wizard,g=w.storage[Number(el.dataset.wizardSign)];w.selected[g.id].sign=el.value;}));
  root.querySelectorAll('[data-wizard-meter]').forEach(el=>el.addEventListener('change',()=>{const w=this._wizard;w.meter=w.meters[Number(el.value)-1]?.id||'';w.meterSign=this._config.meter_profiles[w.meters.find(g=>g.id===w.meter)?.type]?.sign||'import_positive';this.render();}));
  root.querySelectorAll('[data-wizard-meter-sign]').forEach(el=>el.addEventListener('change',()=>{this._wizard.meterSign=el.value;}));
  root.querySelectorAll('[data-wizard-phase-meter]').forEach(el=>el.addEventListener('change',()=>{const w=this._wizard;w.phaseMeter=el.value==='same'?'same':w.meters[Number(el.value)-1]?.id||'';w.phaseMeterSign=this._config.phase_meter_profiles[w.meters.find(g=>g.id===w.phaseMeter)?.type]?.sign||'import_positive';this.render();}));
  root.querySelectorAll('[data-wizard-phase-meter-sign]').forEach(el=>el.addEventListener('change',()=>{this._wizard.phaseMeterSign=el.value;}));
 }

 render(){
  const c=this._config;
  const general=this.details('general','Allgemein',`<div class="fields">${this.input('layout','Standardformat','layout')}${this.input('layout_key','Format-Profil (optional, für mehrere Karten)','text','default')}${this.input('location_label','Standortbezeichnung (optional)','text','z. B. Carport')}${this.input('price_per_kwh','Arbeitspreis (€/kWh)','price','optional')}${this.input('show_ecotracker','Smart Meter anzeigen','boolean')}${this.input('show_phases','Phasen anzeigen','boolean')}</div>`);
  const global=this.details('global','Manager und Hausverbrauch',this.entityFields('entities',GLOBAL_FIELDS.filter(([k])=>!['netz_leistung','eco_leistung','eco_netzbezug','eco_einspeisung',...phaseRoles].includes(k)))+this.input('estimate_house_power','Hausverbrauch automatisch berechnen','boolean')+'<p>Ein gültiger Hausverbrauchssensor hat Vorrang. Sonst Netzleistung + alle AC-Ausgänge − alle AC-Eingänge. Nur bei vollständig erfassten AC-Quellen und passenden Messpunkten nutzen; bei weiteren nicht erfassten Erzeugern/Speichern deaktivieren oder einen Hausverbrauchssensor zuordnen.</p>');
  const meterBase='meter_profiles.'+c.meter_type,phaseBase='phase_meter_profiles.'+c.phase_meter_type;
  const separatePhase=c.phase_meter_type!=='same';
  const meter=this.details('meter','Smart Meter / Zählerauswahl',
   `<div class="fields">${this.input('meter_type','Zählertyp (Hauptzähler)','meter')}</div><p>Ein Hauptzähler liefert Netzleistung, Bezug und Einspeisung. Optional einen zweiten Zähler nur für die Phasen auswählen. Beide müssen denselben Netzanschluss messen. Keine doppelte Energieerfassung.</p>`+
   (c.meter_type==='manual'?this.entityFields('entities',GLOBAL_FIELDS.filter(([k])=>['netz_leistung','eco_leistung','eco_netzbezug','eco_einspeisung',...phaseRoles].includes(k)))+
   '<p>Bestehende Zuordnung aus früheren Versionen. Für ein benanntes Profil oben den Zählertyp wählen.</p>':
   `<div class="fields">${this.input(meterBase+'.sign',separatePhase?'Vorzeichen des Hauptzählers':'Vorzeichen der Netzleistung und Phasen','meter-sign')}</div>`+this.entityFields(meterBase+'.entities',separatePhase?METER_FIELDS.map(([key,label])=>[key,phaseRoles.includes(key)?label+' · Hauptzähler':label]):METER_FIELDS)+
   '<p>Gesamt-Netzleistung hat Vorrang. Alternativ werden drei vollständig zugeordnete Phasen des Hauptzählers summiert. Für die Statistik kumulative Gesamtzähler verwenden (ggf. HA-Helfer). Fehlende Werte bleiben „—“. Hausverbrauch wird bei vollständiger Leistungsbilanz berechnet; unter Manager und Hausverbrauch anpassbar.</p>'+
   this.button('copy-legacy-meter','Bisherige Zuordnung in leere Felder übernehmen'))+
   `<div class="fields">${this.input('phase_meter_type','Phasenquelle (optional)','phase-meter')}</div>`+
   (separatePhase?`<div class="fields">${this.input(phaseBase+'.name','Anzeigename der Phasenquelle (optional)','text','z. B. Shelly Pro 3EM')}${this.input(phaseBase+'.sign','Vorzeichen der separaten Phasenleistung','meter-sign')}</div>`+this.entityFields(phaseBase+'.entities',PHASE_FIELDS)+
    '<p>Diese Quelle liefert nur L1–L3. Netzleistung, Statistik und Kosten bleiben beim Hauptzähler; kein automatischer Wechsel bei Ausfall.</p>'+
    this.button('copy-primary-phases','Phasen des gespeicherten Zählerprofils in leere Felder übernehmen'):'')
  );

  const photos=this.details('photos','Eigene Hintergrundbilder',`<p>Optional: Bilder vom Gerät auswählen oder einen lokalen Home-Assistant-Bildpfad eingeben. Gewählte Dateien werden für die Karte verkleinert und als Bilddaten in der Konfiguration gespeichert. Ohne Foto wird ein neutraler Hintergrund angezeigt.</p><div class="fields">${this.photoField('background_solar','Solaransicht')}${this.photoField('background_flow','Energiefluss')}</div>`);
  const devices=c.devices.map((d,i)=>{
   const base='devices.'+i;
   const name=title(d.name,title(d.model,'Indevolt'));
   const fields=this.details('dev'+i+'-entities','Geräte-Entitäten',this.entityFields(base+'.entities',hasPV(d.model)?DEVICE_FIELDS:DEVICE_FIELDS.filter(([k])=>!['solar_input_power','aggr_solar','daily_production'].includes(k)))+'<p>Ohne Messsensor wird die entladbare Restkapazität aus Kapazität, Ladezustand und Entladegrenze geschätzt. Die Entladegrenze wird bei eindeutigen Standard-Entitäts-IDs erkannt; andernfalls hier manuell zuordnen. Der Lade-/Entladezustand wird bei eindeutigen Standard-IDs ebenfalls erkannt; sonst den Status-Sensor hier zuordnen (nicht den Energie-Modus).</p>');
   const pv=this.details('dev'+i+'-pv','MPPT-/PV-Eingänge ('+d.pv_inputs.length+')',`
    ${d.pv_inputs.map((p,j)=>`<div class="item"><div class="row"><strong>PV ${j+1}</strong>${this.button('remove-pv','Entfernen',i,j,true)}</div><div class="fields">${this.input(base+'.pv_inputs.'+j+'.power','PV-Leistung (W)','entity','Entität auswählen/eingeben')}${this.input(base+'.pv_inputs.'+j+'.energy','Ertragszähler (kWh)','entity','Entität auswählen/eingeben')}</div></div>`).join('')}
    ${this.button('add-pv','+ MPPT-/PV-Eingang hinzufügen',i)}
   `);
   const packs=this.details('dev'+i+'-packs','Akkupacks ('+d.packs.length+')',`<p>Für den Hauptakku ggf. zuerst die Entität Haupt-Ladestand in der Indevolt-Integration aktivieren. Den Gesamt-SOC nicht als Hauptakku-SOC verwenden.</p>
    ${d.packs.map((p,j)=>this.details('dev'+i+'-pack'+j,title(p.name,'Akku '+(j+1)),`
     ${this.input(base+'.packs.'+j+'.name','Akku-Bezeichnung','text','z. B. Intern oder Zusatzakku 1')}
     ${this.entityFields(base+'.packs.'+j+'.entities',PACK_FIELDS)}
     <div class="actions">${this.button('remove-pack','Akku entfernen',i,j,true)}</div>`)).join('')}
    ${this.button('add-pack','+ Akku hinzufügen',i)}
   `);
   return this.details('dev'+i,'Gerät '+(i+1)+' · '+name,`<div class="fields">${this.input(base+'.model','Modell','model','SF2000 oder anderes Modell')}${this.input(base+'.name','Anzeigename (optional)','text','z. B. Indevolt Terrasse')}${this.input(base+'.short_name','Kurzname (optional)','text','z. B. Terrasse')}${this.input(base+'.stat_label','Statistik-Kürzel (optional)','text','z. B. T')}${this.input(base+'.battery_sign','Vorzeichen des Akkuleistungssensors','sign')}</div>
    ${fields}${hasPV(d.model)?pv:'<p>AC-/ECO-Modell ohne direkten PV-Anschluss.</p>'}${packs}<div class="actions">${this.button('remove-device','Gerät entfernen',i,'',true)}</div>`);
  }).join('');
  this.shadowRoot.innerHTML=`<style>:host{display:block;color:var(--primary-text-color,#202124);font:inherit}.wrap{display:grid;gap:12px;padding:4px 0}details{border:1px solid var(--divider-color,#d2d7dc);border-radius:10px;overflow:hidden}summary{cursor:pointer;padding:12px;font-weight:600;overflow-wrap:anywhere;background:var(--secondary-background-color,#f2f4f6)}.section{padding:10px;display:grid;gap:10px}.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:10px}.field{display:grid;gap:5px;font-size:13px;font-weight:500;min-width:0}.field input,.field select{box-sizing:border-box;min-width:0;width:100%;padding:10px;border:1px solid var(--divider-color,#aeb8bf);border-radius:6px;color:var(--primary-text-color,#202124);background:var(--card-background-color,#fff);font:inherit}.check{display:flex;align-items:center;justify-content:space-between;font-size:13px;background:var(--secondary-background-color,#f2f4f6);padding:10px;border-radius:6px}.row,.actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.row{justify-content:space-between}.item{border:1px solid var(--divider-color,#d2d7dc);border-radius:8px;padding:10px;display:grid;gap:9px}button{font:inherit;font-size:13px;padding:9px 12px;border:1px solid var(--primary-color,#1b92ae);border-radius:7px;cursor:pointer;color:var(--primary-text-color,#202124);background:var(--card-background-color,#fff);justify-self:start}button.danger{color:var(--error-color,#b3261e);border-color:var(--error-color,#b3261e)}button:disabled{opacity:.5;cursor:default}.photo-preview{width:100%;height:100px;object-fit:cover;border-radius:6px;box-sizing:border-box}.photo-empty{display:grid;place-items:center;background:linear-gradient(135deg,#214663,#102739);color:#eaf3f8;font-size:13px}.photo-item{min-width:0}h3,p{margin:0}p{font-size:13px;color:var(--secondary-text-color,#65717c);line-height:1.45}.wizard{border-color:var(--primary-color,#1b92ae)}.primary{background:var(--primary-color,#1b92ae);color:var(--text-primary-color,#fff);font-weight:bold}.mapping{display:grid;gap:3px;border-bottom:1px solid var(--divider-color,#d2d7dc);padding:6px 0;overflow-wrap:anywhere;font-size:13px}.mapping small{color:var(--secondary-text-color,#65717c)}.notice{border-left:3px solid var(--warning-color,#d69b29);padding:8px;font-size:13px}.notice ul{padding-left:18px;margin:6px 0}.notice li{margin:5px 0}</style>
   <div class="wrap"><datalist id="indevolt-entities"></datalist><datalist id="indevolt-models">${MODELS.map(m=>`<option value="${esc(m)}"></option>`).join('')}</datalist>
   ${this.wizardMarkup()}${this._wizard?'':`<h3>Expertenmodus · manuelle Konfiguration</h3>${general}${photos}${meter}${global}<h3>Indevolt-Geräte (${c.devices.length})</h3><p>Pro Gerät die tatsächlich vorhandenen PV-Eingänge und Akkus hinzufügen. Leere Entitäten zeigen keine Messwerte; entfernte Geräte oder Akkus werden nicht angezeigt.</p>
   ${devices}${this.button('add-device','+ Indevolt-Gerät hinzufügen')}`}</div>`;
  this.refreshDatalist();this.bindWizard();
  this.shadowRoot.querySelectorAll('input[data-path],select[data-path]').forEach(el=>el.addEventListener('change',()=>this.changed(el)));
  this.shadowRoot.querySelectorAll('button[data-action]').forEach(el=>el.addEventListener('click',()=>this.action(el.dataset)));
  this.shadowRoot.querySelectorAll('[data-photo-file]').forEach(el=>el.addEventListener('change',()=>this.choosePhoto(el)));
  this.shadowRoot.querySelectorAll('[data-photo-path]').forEach(el=>el.addEventListener('change',()=>{
   const value=el.value.trim(),safe=safePhoto(value);
   if(value&&(!safe||!safe.startsWith('/local/'))){el.setCustomValidity('Bitte einen lokalen Bildpfad wie /local/mein-foto.jpg eingeben.');el.reportValidity();return;}
   el.setCustomValidity('');this.updatePhoto(el.dataset.photoPath,safe);
  }));
  this.shadowRoot.querySelectorAll('[data-photo-path]').forEach(el=>el.addEventListener('input',()=>el.setCustomValidity('')));
  this.shadowRoot.querySelectorAll('[data-photo-reset]').forEach(el=>el.addEventListener('click',()=>this.updatePhoto(el.dataset.photoReset,'')));
 }
 emit(){
  this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:clone(this._config)},bubbles:true,composed:true}));
 }
 changed(el){
  const path=el.dataset.path.split('.'),key=path.pop(),target=path.reduce((o,k)=>o[k],this._config);
  let val=el.dataset.kind==='boolean'?el.checked:el.value;
  if(el.dataset.kind==='price'){
   if(val==='')val=null;else {val=Number(val);if(!Number.isFinite(val)||val<0){el.value=target[key]??'';return}}
  }
  target[key]=typeof val==='string'?val.trim():val;
  if(key==='meter_type'){this._config.meter_type=meterType(val);if(this._config.meter_type!=='manual')this._config.show_ecotracker=true;}
  if(key==='phase_meter_type'){this._config.phase_meter_type=phaseMeterType(val);if(this._config.phase_meter_type!=='same'){this._config.show_phases=true;this._config.show_ecotracker=true;}}
  if(key==='model'&&path[0]==='devices'){if(!hasPV(target.model)){target.pv_inputs=[];for(const k of ['solar_input_power','aggr_solar','daily_production'])delete target.entities[k];}else if(!target.pv_inputs.length)target.pv_inputs=newDevice(target.model).pv_inputs;}
  this.rememberOpen();this.render();this.emit();
 }
 action({action,device,index}){
  this.rememberOpen();
  const i=Number(device),j=Number(index),d=this._config.devices[i];
  if(action==='copy-legacy-meter'&&this._config.meter_type!=='manual'){
   const target=this._config.meter_profiles[this._config.meter_type].entities,old=this._config.entities;
   for(const [key] of METER_FIELDS)if(!target[key])target[key]=(key==='netz_leistung'?old.netz_leistung||old.eco_leistung:old[key])||'';
   this.openSections.add('meter');
  }
  else if(action==='copy-primary-phases'&&this._config.phase_meter_type!=='same'){
   const type=this._config.phase_meter_type,p=this._config.phase_meter_profiles[type],src=type==='manual'?this._config.entities:this._config.meter_profiles[type]?.entities;
   for(const k of phaseRoles)if(!p.entities[k]&&src?.[k])p.entities[k]=src[k];
   this.openSections.add('meter');
  }
  else if(action==='add-device'){const n=this._config.devices.length;this._config.devices.push(newDevice());this.openSections.add('dev'+n)}
  else if(action==='remove-device'&&d){this._config.devices.splice(i,1);this.openSections=new Set(['general',...this._config.devices.map((_,n)=>'dev'+n)])}
  else if(action==='add-pv'&&d&&hasPV(d.model)){d.pv_inputs.push({power:'',energy:''});this.openSections.add('dev'+i+'-pv')}
  else if(action==='remove-pv'&&d&&d.pv_inputs[j])d.pv_inputs.splice(j,1);
  else if(action==='add-pack'&&d){const n=d.packs.length;d.packs.push(newPack());this.openSections.add('dev'+i+'-packs');this.openSections.add('dev'+i+'-pack'+n)}
  else if(action==='remove-pack'&&d&&d.packs[j])d.packs.splice(j,1);
  else return;
  this.render();this.emit();
 }
}
if(!customElements.get('indevolt-energy-community-flex-editor'))customElements.define('indevolt-energy-community-flex-editor',IndevoltEnergyCommunityFlexEditor);
if(typeof window!=='undefined'){
 window.customCards=window.customCards||[];
 if(!window.customCards.some(card=>card.type==='indevolt-energy-community-flex'))window.customCards.push({type:'indevolt-energy-community-flex',name:'Indevolt Energy 1.0 Beta – Community Flex',description:'Flexible Indevolt-Geräteprofile (Beta), PV, AC, Speicher und Smart Meter mit Handy-, Tablet- und Rechner-Layout.'});
}
})();
