#!/usr/bin/env node
// captura.mjs · tira uma captura de uma página desenhada para conferir o resultado.
// Uso: node captura.mjs <pagina.html[?estatico|?t=2.5]> <saida.png> [--w 1200] [--h 900] [--full] [--wait 1.5]
import { writeFileSync } from 'node:fs';
import { launch, fileUrl } from './cdp.mjs';

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const [src, out] = a.filter((x, i) => !x.startsWith('--') && !(a[i - 1] || '').match(/^--(w|h|wait)$/));
if (!src || !out) { console.error('uso: node captura.mjs <pagina.html> <saida.png> [--w 1200] [--h 900] [--full] [--wait 1.5]'); process.exit(1); }
const w = +opt('w', 1200), h = +opt('h', 900);
const b = await launch({ width: w, height: h });
try {
  await b.goto(fileUrl(src));
  await b.eval('document.fonts.ready.then(()=>true)');
  await b.eval(`new Promise(r=>setTimeout(r, ${+opt('wait', 1.5) * 1000}))`);
  writeFileSync(out, await b.shot({ full: a.includes('--full') }));
  if (b.logs.length) console.error(b.logs.join('\n'));
  console.log(out);
} finally { await b.close(); }
