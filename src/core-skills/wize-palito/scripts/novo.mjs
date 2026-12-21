#!/usr/bin/env node
// novo.mjs · cria a pasta de trabalho de uma explicação desenhada, já com o motor dentro.
// A pasta fica autossuficiente: funciona em qualquer harness, sem depender de onde a skill foi instalada.
// Uso: node novo.mjs <pasta> [--tipo pagina|video] [--titulo "TÍTULO"]
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const pasta = a.find((x, i) => !x.startsWith('--') && !(a[i - 1] || '').match(/^--(tipo|titulo)$/));
if (!pasta) { console.error('uso: node novo.mjs <pasta> [--tipo pagina|video] [--titulo "TÍTULO"]'); process.exit(1); }
const tipo = opt('tipo', 'pagina');
if (!['pagina', 'video'].includes(tipo)) { console.error('--tipo deve ser pagina ou video'); process.exit(1); }
const destino = resolve(pasta), arquivo = join(destino, tipo + '.html');
if (existsSync(arquivo)) { console.error(`${arquivo} já existe; escolha outra pasta ou apague o arquivo.`); process.exit(1); }

mkdirSync(destino, { recursive: true });
cpSync(join(raiz, 'nucleo'), join(destino, 'nucleo'), { recursive: true });
cpSync(join(raiz, 'assets'), join(destino, 'assets'), { recursive: true });
let html = readFileSync(join(raiz, 'modelos', tipo + '.html'), 'utf8').replaceAll('../nucleo/', 'nucleo/');
const titulo = opt('titulo');
if (titulo) html = html.replaceAll('TÍTULO EM CAIXA ALTA', titulo.toUpperCase()).replaceAll('TÍTULO', titulo);
writeFileSync(arquivo, html);
console.log(arquivo);
