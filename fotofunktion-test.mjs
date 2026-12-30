import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const registry = new Map(), messages = [];
const dataUrl = 'data:image/jpeg;base64,/9j/2Q==';
class MockElement {
  constructor() { this.clientWidth = 390; this.events = []; }
  attachShadow() { this.shadowRoot = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] }; }
  dispatchEvent(event) { this.events.push(event); }
}
class MockImage {
  naturalWidth = 2000; naturalHeight = 1000;
  set src(value) { queueMicrotask(() => this.onload()); }
}
let canvas, revoked = false;
const context = {
  HTMLElement: MockElement,
  Image: MockImage,
  URL: { createObjectURL: () => 'blob:test', revokeObjectURL: () => { revoked = true; } },
  document: {
    createElement: name => {
      if (name !== 'canvas') throw Error('unexpected element: ' + name);
      return canvas = { width: 0, height: 0, getContext: () => ({ fillRect() {}, drawImage() {} }), toDataURL: () => dataUrl };
    }
  },
  window: {},
  CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } },
  customElements: { get: key => registry.get(key), define: (k, v) => registry.set(k, v) },
  console
};
runInNewContext(readFileSync('indevolt-energy-community-flex.js', 'utf8'), context, { timeout: 1000 });
const Card = registry.get('indevolt-energy-community-flex');
const Editor = registry.get('indevolt-energy-community-flex-editor');
assert.ok(Card && Editor);
const config = Card.getStubConfig();
config.show_ecotracker = false;
const card = new Card();
card.preview = true;
card.setConfig(config);
card.hass = { states: {} };
assert.match(card.shadowRoot.innerHTML, /Live-Energiefluss/);
assert.ok(!card.shadowRoot.innerHTML.includes('<image href='));
card.setConfig({ ...config, background_solar: '/local/solar dach.jpg', background_flow: '/local/haus.webp' });
assert.match(card.shadowRoot.innerHTML, /<image href="\/local\/haus.webp"/);
card.tab = 'pv';
card.render();
assert.match(card.shadowRoot.innerHTML, /url\(\/local\/solar%20dach.jpg\)/);
// A custom solar photo must retain its brightness at all times, both in the
// total PV hero and behind the channel tiles. The conventional text shadow and
// tile backgrounds remain for legibility.
for (const state of ['above_horizon', 'below_horizon']) {
  card.setConfig({ ...config, background_solar: '/local/solar dach.jpg', entities: { sonne: 'sun.sun' } });
  card.hass = { states: { 'sun.sun': { state, attributes: {} } } };
  card.tab = 'pv';
  card.render();
  const backgrounds = [...card.shadowRoot.innerHTML.matchAll(/background:([^;"]*url\(\/local\/solar%20dach\.jpg\)[^;"]*)/g)].map(m=>m[1]);
  assert.ok(backgrounds.length >= 2, 'Solar hero and device channel background must both use the picture');
  for (const bg of backgrounds) assert.equal(bg, 'url(/local/solar%20dach.jpg) center/cover');
  assert.match(card.shadowRoot.innerHTML, /text-shadow:0 2px 5px #000/);
  assert.match(card.shadowRoot.innerHTML, /1\.0 BETA 11/);
}

card.setConfig({ ...config, background_solar: 'https://example.com/extern.jpg', background_flow: 'javascript:alert(1)' });
assert.equal(card.config.background_solar, undefined);
assert.equal(card.config.background_flow, undefined);
assert.doesNotMatch(card.shadowRoot.innerHTML, /example\.com/);

const editor = new Editor();
editor.setConfig(config);
assert.match(editor.shadowRoot.innerHTML, /Eigene Hintergrundbilder/);
assert.match(editor.shadowRoot.innerHTML, /data-photo-file="background_solar"/);
assert.match(editor.shadowRoot.innerHTML, /data-photo-file="background_flow"/);
editor.updatePhoto('background_flow', '/local/haus.webp');
assert.equal(editor.events.at(-1).detail.config.background_flow, '/local/haus.webp');
await editor.choosePhoto({ dataset: {photoFile: 'background_solar'}, files: [{ type: 'image/jpeg', size: 400000 }] });
assert.equal(canvas.width, 1200);
assert.equal(canvas.height, 600);
assert.ok(revoked);
assert.equal(editor.events.at(-1).detail.config.background_solar, dataUrl);
assert.match(editor.shadowRoot.innerHTML, /Foto ist in dieser Kartenkonfiguration eingebettet|Foto eingebettet/);
editor.updatePhoto('background_solar', '');
assert.equal(editor.events.at(-1).detail.config.background_solar, undefined);
assert.equal(editor.events.at(-1).detail.config.background_flow, '/local/haus.webp');
const before = editor.events.length;
await editor.choosePhoto({ dataset: {photoFile: 'background_flow'}, files: [{ type: 'image/jpeg', size: 21*1024*1024 }] });
assert.equal(editor.events.length, before, 'Zu große Datei nicht übernehmen');
console.log('OK: Foto-Fallback, lokale Pfade, beide Hintergründe, sichere URL-Filterung, simulierte Dateiauswahl, Verkleinerung und Zurücksetzen.');
