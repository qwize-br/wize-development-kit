# API do núcleo (`traco.js` e `moldes.js`)

Coordenadas em unidades do desenho (no vídeo, pixels). Tempos em segundos. Cores por papel: `ink`, `ok`, `wip`, `you`, `muted`, `info`, `mark` (ou qualquer cor CSS). Larguras de traço (`sw`) são relativas ao traço base 3: `sw: 4` fica 33% mais grosso que o normal em qualquer tamanho.

## Board

```js
var b = new Traco.Board(largura, altura, {
  tema: 'papel' | 'lousa' | 'caderno', stroke: 3, wobble: 5.5, speed: 1, textSpeed: 26,
  boil: 0,            // trocas do tremido por segundo; 8 dá vida no vídeo
  bg: 'liso' | 'grade' | 'pauta',
  view: { w, h }      // tamanho da vista quando há câmera (vídeo)
});
b.mount(svgElement);  // cria os elementos; b.seek(t) posiciona o desenho no instante t
b.duration;           // fim do último traço ou movimento de câmera
b.drawIntervals();    // [[ini, fim]] com traço sendo feito (som de lápis)
```

### Tempo
- Cada chamada desenha depois da anterior (cursor). `b.at(t)` move o cursor; `b.wait(s)` espera; `b.mark('nome')` guarda o instante em `b.marks`.
- `b.together(fn)`: tudo dentro de `fn` começa junto.
- `b.within(t0, t1, fn)`: tudo dentro de `fn` cabe entre `t0` e `t1` (comprime; `{stretch:true}` também estica).
- `b.tempo(fator)`: acelera (2) ou desacelera (0.5) o que vier depois.
- Opções de qualquer primitiva: `{ at, delay, dur, speed, instant, color, sw, dash, silent }`.
- `b.cam(t, {x, y, w, h}, duracao)`: a câmera chega nesse retângulo em `t + duracao`.

### Primitivas
| Função | Desenha |
| --- | --- |
| `line(x1,y1,x2,y2)` · `path(d)` | linha, caminho SVG |
| `text(x,y,'A\nB',{size,anchor,rot,color})` | texto escrito da esquerda para a direita |
| `title(x,y,txt,{size})` | título com sublinhado |
| `box(x,y,w,h,{r,label,size,dash})` | caixa com rótulo centrado |
| `circle`, `ellipse`, `ring(cx,cy,rx,ry)` | círculo, elipse, laço "circulei" (vermelho por padrão) |
| `arrow(x1,y1,x2,y2,{bend,both,label})` | seta reta ou curva, ponta desenhada depois |
| `underline(x1,x2,y)` · `highlight(x1,x2,y,{h})` | sublinhado, marca-texto atrás |
| `brace(x1,x2,y)` · `vbrace(x,y1,y2)` | chave horizontal e vertical |
| `stamp(cx,cy,'PRONTO',{color,size})` | carimbo de estado inclinado |
| `say(x,y,w,h,txt,{to:[x,y]})` · `think(...)` | balão de fala e de pensamento |
| `cloud`, `envelope`, `browser`, `phone`, `button`, `input`, `doc` | objetos de tela e de fluxo |
| `burst`, `check`, `cross`, `key`, `bulb`, `clock`, `star`, `coin`, `target`, `cart`, `person` | ícones |
| `hatch(x,y,w,h,{gap})` | hachura (preenchimento à mão) |
| `axes`, `bars(x,y,w,h,valores,{labels,values,colors})`, `lineChart(...)` | gráficos |
| `funnel(x,y,w,h,[{label,note,color}])` · `stairs(x,y,w,h,rótulos)` | funil e escada |
| `icon(nome,cx,cy,tamanho)` | ícone pelo nome: envelope, navegador, celular, documento, chave, ideia, relogio, estrela, moeda, alvo, carrinho, nuvem, pessoa, check, x, grafico |

### Boneco palito
```js
b.stick(x, ychao, {
  s: 1,                                  // escala (altura ~120 × s)
  pose: 'em_pe', face: 'feliz',          // ou listas no tempo:
  poses: [[0, 'acena'], [2.5, 'aponta']], faces: [[0, 'feliz'], [4, 'surpreso']],
  moves: [[t, x, y], ...],               // anda entre pontos (pernas e braços balançam)
  talk: [[ini, fim]],                    // boca mexendo enquanto fala
  flip: true,                            // vira para a esquerda
  cabelo: 'espetado' | 'rabo', oculos: true, chapeu: true, name: 'ANA'
});
```
Poses: `em_pe`, `aponta`, `apresenta`, `acena`, `comemora`, `pensa`, `duvida`, `maos_na_cintura`, `segura`, `anda`. Rostos: `feliz`, `neutro`, `triste`, `surpreso`, `pensativo`, `bravo`. A troca de pose leva 0,35 s.

## Moldes (`Traco.moldes`)
- `trilho(b, x, y, w, [{titulo, estado, carimbo, nota}])` e `trilhoVertical(...)`; estados: `ok`, `wip`, `you`, `off`.
- `matriz(b, x, y, w, colunas, [{titulo, nota, celulas}], {lw})`; células: `'ok'`, `'you'`, `'-'` ou texto (laranja).
- `passoAPasso(b, x, y, w, [{titulo, texto, icone | desenho(b,cx,cy,tam)}], {vertical, icone})`.
- `antesDepois(b, x, y, w, h, {titulo, desenho(b,x,y,w,h), nota}, {...}, {vertical})`.
- `cartoes(b, x, y, w, [{n, titulo, texto, icone, estado}], {bh, size, tsize, setas})`: cartões em linha com número no canto, ícone e nota embaixo; `estado`: `ok`, `wip`, `you` ou nenhum (tinta).
- `legenda(b, x, y, [{cor, texto}])`.

## Página e vídeo
- `Traco.ready()`: espera a fonte carregar (meça e monte depois disso).
- `Traco.play(board, {onView, static, rate})`: toca na página em tempo real; devolve `{replay}`. Respeita "reduzir movimento" do sistema.
- `new Traco.Captions(div, [{t, d, text, words?}])` e `.seek(t)`: legenda que acende palavra por palavra.
- `Traco.gsapDrive(timeline, [board, legenda], inicio, duracao)`: liga a uma timeline GSAP pausada.
- Contrato da página de vídeo com `render.mjs`: `window.__ready` (Promise), `__duration`, `__seek(t)` (Promise), `__intervals`.
