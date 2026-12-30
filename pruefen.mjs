import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

const filename = 'indevolt-energy-community-flex.js';
const source = readFileSync(filename, 'utf8');
const demo = readFileSync('vorschau.html', 'utf8');
const manifest = JSON.parse(readFileSync('hacs.json', 'utf8'));

assert.equal(manifest.filename, filename);
assert.ok(manifest.name);
assert.ok(source.includes("custom:indevolt-energy-community-flex"));
new Script(source, { filename });
const scripts = [...demo.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length, 2, 'Zwei Demo-Skripte erwartet');
for (const [i, match] of scripts.entries()) new Script(match[1], { filename: 'Demo-Skript-' + (i + 1) });
assert.equal(scripts[0][1].trim(), source.trim(), 'Demo und Installationsdatei müssen denselben Karten-Code enthalten');
assert.ok(readFileSync('index.html', 'utf8').includes('vorschau.html'));
for (const file of ['kartenkonfiguration.yaml', 'beispiel-ein-geraet.yaml']) {
  assert.match(readFileSync(file, 'utf8'), /^type:\s*custom:indevolt-energy-community-flex\s*$/m);
}
console.log('OK: HACS-Metadaten, JavaScript-Syntax, Demo-Skripte, Karten-Code-Gleichheit und YAML-Kartenkennung');
await import('./wizard-test.mjs');
