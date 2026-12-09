'use strict';
/**
 * The Orca plugin (integrations/orca-plugin) and the README visuals:
 * the plugin stays out of the npm package, keeps its three permissions,
 * and every local image the READMEs point at exists and is light.
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const KIT = path.resolve(__dirname, '..');
const READMES = ['README.md', 'README.pt-BR.md', 'README.es.md'];
const read = f => fs.readFileSync(path.join(KIT, f), 'utf-8');

test('the Orca plugin manifest keeps its version and its three permissions', () => {
  const manifest = JSON.parse(read('integrations/orca-plugin/orca-plugin.json'));
  assert.strictEqual(manifest.id, 'wize-kit-installer');
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.deepStrictEqual(manifest.capabilities.map(c => c.kind).sort(), ['settings:own', 'terminal:send', 'workspace:read']);
  for (const f of [manifest.main, ...manifest.contributes.panels.map(p => p.entry)]) {
    assert.ok(fs.existsSync(path.join(KIT, 'integrations/orca-plugin', f)), `missing plugin file: ${f}`);
  }
});

test('npm pack leaves out the plugin and the README images', () => {
  const out = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: KIT, encoding: 'utf-8', shell: process.platform === 'win32' });
  const files = JSON.parse(out)[0].files.map(f => f.path);
  assert.ok(files.includes('README.md') && files.some(f => f.startsWith('docs/harnesses/')), 'sanity: the pack lists the docs');
  assert.deepStrictEqual(files.filter(f => f.startsWith('integrations/') || f.startsWith('docs/assets/')), []);
});

test('READMEs show the banner, the lifecycle diagram and the Orca section, with images that exist', () => {
  const heading = { 'README.md': /^## Install from Orca$/m, 'README.pt-BR.md': /^## Instalar pelo Orca$/m, 'README.es.md': /^## Instalar desde Orca$/m };
  for (const f of READMES) {
    const text = read(f);
    assert.match(text, heading[f], `${f}: Orca section`);
    assert.match(text, /```mermaid\nflowchart TB\n/, `${f}: lifecycle diagram`);
    assert.ok(text.includes('](integrations/orca-plugin/README.md)'), `${f}: link to the plugin README`);
    const images = [...text.matchAll(/(?:src|srcset)="(docs\/assets\/[^"]+)"/g)].map(m => m[1]);
    assert.strictEqual(images.length, 4, `${f}: banner and panel, light and dark`);
    for (const img of images) {
      const file = path.join(KIT, img);
      assert.ok(fs.existsSync(file), `${f}: missing image ${img}`);
      assert.ok(fs.statSync(file).size < 300 * 1024, `${f}: ${img} is 300 KB or more`);
    }
  }
});
