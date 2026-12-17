# Receitas

Trechos para colar dentro de `T.ready().then(...)` de `modelos/pagina.html`. Os exemplos completos estão em `exemplos/demo.html` e `exemplos/video-8020.html`.

## 1. Painel de estado (onde estamos)
```js
var a = new T.Board(1160, 250);
M.trilho(a, 14, 24, 1132, [
  { titulo: 'PARTE\nUM', estado: 'ok', nota: 'o que já saiu' },
  { titulo: 'PARTE\nDOIS', estado: 'wip', nota: 'o que falta' },
  { titulo: 'PARTE\nTRÊS', estado: 'you', nota: 'o que você decide' },
  { titulo: 'PARTE\nQUATRO', estado: 'off', nota: 'depois da três' }
]);
var m = new T.Board(1160, 300);
M.matriz(m, 14, 10, 1132, ['DECIDIDO', 'FEITO', 'REVISADO', ['SUA', 'APROVAÇÃO'], 'NO AR'], [
  { titulo: 'PARTE UM', nota: 'detalhe', celulas: ['ok', 'ok', 'ok', 'you', '-'] },
  { titulo: 'PARTE DOIS', nota: 'detalhe', celulas: ['ok', 'em obra', '-', '-', '-'] }
], { lw: 400 });
```
Como ler: "Leia o carimbo embaixo de cada caixa." Legenda de cores logo abaixo.

## 2. Fluxo com boneco palito
```js
var f = new T.Board(1160, 480), G = 440, xs = [250, 450, 650, 850, 1050], starts = [];
f.line(30, G + 2, 1130, G + 2, { sw: 2, color: 'muted' });
xs.forEach(function (cx, i) {
  starts.push(f.cursor);
  f.text(cx, 62, (i + 1) + '. PARADA', { size: 19 });
  f.box(cx - 70, 92, 140, 128);
  if (i < xs.length - 1) f.arrow(cx + 78, 156, xs[i + 1] - 78, 156);
});
var moves = [[0, 86, G]];
xs.forEach(function (cx, i) { moves.push([starts[i] - 0.1, i ? xs[i - 1] - 60 : 86, G], [starts[i] + 1.1, cx - 60, G]); });
f.stick(86, G, { at: 0, s: 1.35, moves: moves, poses: [[0, 'em_pe'], [starts[4] + 1.1, 'comemora']] });
```
Para marcar o gargalo: `f.ring(cx, 156, 102, 80)` e uma nota vermelha acima.

## 3. Passo a passo
```js
var p = new T.Board(1160, 430);
p.stick(70, 380, { s: 1.3, poses: [[0, 'acena'], [2.2, 'aponta']], talk: [[0.6, 2.0]] });
p.say(8, 96, 136, 76, 'FRASE\nCURTA!', { size: 17, to: [64, 214] });
M.passoAPasso(p, 170, 40, 980, [
  { titulo: 'PASSO UM', texto: 'em poucas palavras', icone: 'envelope' },
  { titulo: 'PASSO DOIS', texto: 'em poucas palavras', icone: 'navegador' },
  { titulo: 'PASSO TRÊS', texto: 'em poucas palavras', desenho: function (b, cx, cy) { b.star(cx, cy, 26, { color: 'ok' }); } }
], { icone: 110 });
```

## 4. Comparação (antes e depois)
```js
M.antesDepois(b, 40, 40, 1080, 420,
  { titulo: 'ANTES', desenho: function (bb, x, y, w, h) { bb.stick(x + w / 2, y + h, { s: 1.8, pose: 'duvida', face: 'triste' }); } },
  { titulo: 'DEPOIS', desenho: function (bb, x, y, w, h) { bb.stick(x + w / 2, y + h, { s: 1.8, pose: 'comemora' }); } });
```
No vídeo vertical: `{ vertical: true }` empilha os dois quadros.

## 5. O número que importa
```js
b.bars(120, 40, 520, 300, [42, 64], { labels: ['A', 'B'], values: ['3%', '5%'], colors: ['muted', 'ok'], lsize: 20, vsize: 22 });
```
Ou `lineChart(x, y, w, h, valores, { labels })` para tendência. Escreva o valor em cima e pinte só a barra que conta a história.
