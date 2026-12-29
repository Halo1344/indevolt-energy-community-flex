import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const registry=new Map(),api={};
class Element{constructor(){this.clientWidth=390;}attachShadow(){this.shadowRoot={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]}}}
const context={api,HTMLElement:Element,window:{},customElements:{get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)},console};
const source=readFileSync('indevolt-energy-community-flex.js','utf8');
runInNewContext(source.replace('function updateLiveMarkup(root, markup){','api.patchChildren=patchChildren;\nfunction updateLiveMarkup(root, markup){'),context,{timeout:1000});
// Minimal DOM with real node identity and attribute semantics for the reconciliation algorithm.
class Node{
 constructor(name='#text',value=null,attrs={},children=[],namespaceURI=null){this.nodeName=name;this.nodeType=name==='#text'?3:name==='#root'?11:1;this.nodeValue=value;this.namespaceURI=namespaceURI;this._attrs=new Map();this.childNodes=children;this.scrollTop=0;for(const [k,v] of Object.entries(attrs))this.setAttributeNS(null,k,v);}
 get attributes(){return [...this._attrs.values()];}get lastChild(){return this.childNodes.at(-1);}
 key(ns,name){return `${ns||''}:${name}`;}
 hasAttributeNS(ns,name){return this._attrs.has(this.key(ns,name));}
 getAttributeNS(ns,name){return this._attrs.get(this.key(ns,name))?.value??null;}
 setAttributeNS(ns,name,value){const localName=name.split(':').at(-1);this._attrs.set(this.key(ns,localName),{namespaceURI:ns,name,localName,value});}
 removeAttributeNS(ns,name){this._attrs.delete(this.key(ns,name));}
 appendChild(node){this.childNodes.push(node);}
 replaceChild(node,prev){this.childNodes[this.childNodes.indexOf(prev)]=node;}
 removeChild(node){this.childNodes.splice(this.childNodes.indexOf(node),1);}
 cloneNode(deep){const n=new Node(this.nodeName,this.nodeValue,{},deep?this.childNodes.map(n=>n.cloneNode(true)):[],this.namespaceURI);for(const a of this.attributes)n.setAttributeNS(a.namespaceURI,a.name,a.value);return n;}
}
const el=(name,attrs,children,ns=null)=>new Node(name,null,attrs,children,ns),txt=value=>new Node('#text',value);
const svg='http://www.w3.org/2000/svg';
const battery=txt('99 %'),rect=el('rect',{width:'99',fill:'green'},[],svg),section=el('SECTION',{},[battery,el('svg',{},[rect],svg)]),detail=el('DETAILS',{open:''},[txt('Akkupack')]),card=el('HA-CARD',{class:'home'},[section,detail]),root=el('#root',{},[card]);
root.scrollTop=650;detail.scrollTop=23;
const newTree=el('#root',{},[el('HA-CARD',{class:'home'},[el('SECTION',{},[txt('98 %'),el('svg',{},[el('rect',{width:'98'},[],svg)],svg)]),el('DETAILS',{open:''},[txt('Akkupack 2')]),el('DIV',{},[txt('zusätzlich')])])]);
api.patchChildren(root,newTree);
assert.equal(root.childNodes[0],card);assert.equal(card.childNodes[0],section);assert.equal(section.childNodes[0],battery);assert.equal(section.childNodes[1].childNodes[0],rect);assert.equal(card.childNodes[1],detail);assert.equal(battery.nodeValue,'98 %');assert.equal(rect.getAttributeNS(null,'width'),'98');assert.equal(rect.hasAttributeNS(null,'fill'),false);assert.equal(root.scrollTop,650);assert.equal(detail.scrollTop,23);assert.equal(detail.hasAttributeNS(null,'open'),true);assert.equal(card.childNodes.length,3);
const slimmer=el('#root',{},[el('HA-CARD',{class:'home'},[el('SECTION',{},[txt('97 %')]),el('DETAILS',{},[txt('Akku')])])]);api.patchChildren(root,slimmer);assert.equal(card.childNodes.length,2);assert.equal(section.childNodes.length,1);assert.equal(detail.hasAttributeNS(null,'open'),false);assert.equal(battery.nodeValue,'97 %');
const Card=registry.get('indevolt-energy-community-flex'),c=new Card();c.preview=true;c.setConfig({devices:[{model:'SF3000 Hybrid Pro',entities:{electric_level:'sensor.soc'}}],show_ecotracker:false});let renders=0;const actualRender=c.render;c.render=function(){renders++;actualRender.call(this);};const h={states:{'sensor.soc':{state:'99',attributes:{unit_of_measurement:'%'}}}};
c.hass=h;assert.equal(renders,1);c.hass={...h,states:{...h.states,'sensor.other':{state:'42'}}};assert.equal(renders,1);h.states['sensor.soc'].state='98';c.hass=h;assert.equal(renders,2);assert.match(c.shadowRoot.innerHTML,/98 %/);h.states['sensor.soc'].state='unavailable';c.hass=h;assert.equal(renders,3);assert.equal(c.v('dev0_electric_level'),null);
console.log('OK: Live-DOM-Abgleich erhält Karte, Text-/SVG-Knoten und Details; Werte/Ausfälle werden aktualisiert, fremde Entitäten lösen kein Rendering aus.');
