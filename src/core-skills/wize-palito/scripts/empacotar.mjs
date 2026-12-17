#!/usr/bin/env node
// empacotar.mjs · junta a página, o CSS, a fonte e os scripts num HTML só (abre em qualquer lugar, sem rede).
// Uso: node empacotar.mjs <pagina.html> <saida.html>
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('uso: node empacotar.mjs <pagina.html> <saida.html>'); process.exit(1); }
const base = dirname(resolve(src));
let html = readFileSync(src, 'utf8');
const css = (href) => {
  const p = resolve(base, href), dir = dirname(p);
  return readFileSync(p, 'utf8').replace(/url\("?([^")]+\.ttf)"?\)/g, (_, f) => `url(data:font/ttf;base64,${readFileSync(resolve(dir, f)).toString('base64')})`);
};
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, h) => `<style>\n${css(h)}\n</style>`);
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, s) => `<script>\n${readFileSync(resolve(base, s), 'utf8')}\n</script>`);
writeFileSync(out, html);
console.log(out, (html.length / 1024).toFixed(0) + ' KB');
