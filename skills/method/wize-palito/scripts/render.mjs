#!/usr/bin/env node
// render.mjs · renderiza uma página de vídeo desenhado em mp4, quadro a quadro.
// A página precisa expor: window.__ready (Promise), __duration (s), __seek(t) (Promise), __intervals ([[ini, fim]]).
// Uso:
//   node render.mjs <video.html> --w 1080 --h 1920 --out saida.mp4 [--fps 30] [--audio voz.mp3] [--sem-lapis]
//   node render.mjs <video.html> --w 1920 --h 1080 --stills 1.5,6,12 --out pasta/prefixo
// Precisa de Node 22+, Chrome (ou CHROME=/caminho) e ffmpeg no PATH (ou FFMPEG=/caminho).
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { launch, fileUrl } from './cdp.mjs';

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const src = a[0];
if (!src || src.startsWith('--')) { console.error('uso: node render.mjs <video.html> --w 1080 --h 1920 --out saida.mp4'); process.exit(1); }
const W = +opt('w', 1080), H = +opt('h', 1920), FPS = +opt('fps', 30), out = opt('out', 'saida.mp4');
const FF = process.env.FFMPEG || 'ffmpeg';
const sep = src.includes('?') ? '&' : '?';
const url = fileUrl(src) + `${sep}w=${W}&h=${H}`;

const b = await launch({ width: W, height: H });
try {
  await b.goto(url);
  const dur = +(await b.eval('Promise.resolve(window.__ready).then(()=>window.__duration)'));
  if (!dur) throw new Error('A página não expôs window.__duration');
  const stills = opt('stills');
  if (stills) {
    mkdirSync(dirname(out), { recursive: true });
    for (const t of stills.split(',').map(Number)) {
      await b.eval(`__seek(${t})`);
      const f = `${out}-${String(t).replace('.', '_')}.png`;
      writeFileSync(f, await b.shot()); console.log(f);
    }
  } else {
    const iv = (await b.eval('window.__intervals || []')) || [];
    const n = Math.ceil(dur * FPS);
    const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', 'pipe:0'];
    const voz = opt('audio');
    const lapis = !a.includes('--sem-lapis') && iv.length;
    let fc = [], maps = ['-map', '0:v'];
    if (lapis) {
      // som de lápis: ruído rosa filtrado, ligado só enquanto há traço sendo feito
      const ex = iv.map(([s, e]) => `between(t,${s.toFixed(3)},${e.toFixed(3)})*min(1,(t-${s.toFixed(3)})*25)*min(1,(${e.toFixed(3)}-t)*25)`).join('+');
      args.push('-f', 'lavfi', '-i', `anoisesrc=d=${dur}:c=pink:r=48000:a=0.9:s=7`);
      fc.push(`[1:a]highpass=f=1400,lowpass=f=7000,tremolo=f=14:d=0.65,volume='${ex}':eval=frame,volume=${opt('vol-lapis', '0.4')}[lp]`);
    }
    if (voz) args.push('-i', voz);
    const vi = lapis ? 2 : 1;
    if (lapis && voz) { fc.push(`[${vi}:a]volume=1[vz]`, `[vz][lp]amix=inputs=2:normalize=0:duration=first[a]`); }
    else if (lapis) fc.push(`[lp]anull[a]`);
    else if (voz) fc.push(`[${vi}:a]anull[a]`);
    if (fc.length) { args.push('-filter_complex', fc.join(';')); maps.push('-map', '[a]', '-c:a', 'aac', '-b:a', '160k'); }
    args.push(...maps, '-t', String(dur), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', opt('crf', '18'), '-preset', 'medium', '-r', String(FPS), '-movflags', '+faststart', out);
    mkdirSync(dirname(out) || '.', { recursive: true });
    const ff = spawn(FF, args, { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((res, rej) => ff.on('exit', (c) => (c === 0 ? res() : rej(new Error('ffmpeg saiu com ' + c)))));
    const t0 = Date.now();
    for (let i = 0; i < n; i++) {
      await b.eval(`__seek(${(i / FPS).toFixed(5)})`);
      const img = await b.shot({ format: 'jpeg', quality: 93 });
      if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % FPS === 0) process.stderr.write(`\r${i}/${n} quadros`);
    }
    ff.stdin.end(); await done;
    process.stderr.write(`\r${n}/${n} quadros em ${((Date.now() - t0) / 1000).toFixed(1)} s\n`);
    console.log(out);
  }
  if (b.logs.length) console.error(b.logs.join('\n'));
} finally { await b.close(); }
