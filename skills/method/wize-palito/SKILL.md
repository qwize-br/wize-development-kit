---
name: wize-palito
description: "Use quando o usuário pedir uma explicação didática desenhada com boneco palito — um conceito, fluxo, passo a passo, comparação, painel de estado ou qualquer coisa que ele queira ver representada em palitinhos — entregue como página HTML de…"
---

# Palito

> **This skill needs the project repository.** It reads and writes `.wize/` there. With no checkout or terminal in
> this conversation, say so and ask for one. Never report a file, a command or a test you did not actually run.

# Palito — explicação didática em desenho de linha

**Objetivo.** Transformar o que o usuário quer entender (ou mostrar a alguém) numa página de traço feito à mão, com boneco palito, que se desenha sozinha na tela. Um arquivo HTML só: CSS, fonte e scripts dentro, sem rede, sem dependência para instalar.

O pedido pode ser qualquer um destes, ou "o que eu quero ver representado pelos palitos":

| Pedido | Receita |
| --- | --- |
| "Como funciona X" (conceito) | passo a passo ou fluxo com boneco |
| "O caminho de A até B" | fluxo com boneco |
| "Onde estamos no projeto" | painel de estado (trilho + matriz) |
| "X versus Y", "antes e depois" | comparação |
| "O que importa nesses números" | número que importa (barras ou linha) |
| "Meus projetos" | cartões em linha, um estado por cartão |

Vários quadros de várias explicações num só lugar navegável: use `/wize-whiteboard`, que reaproveita este motor.

## O que a skill leva

A pasta desta skill é dona do motor. A `wize-whiteboard` lê o `nucleo/` e a fonte daqui.

| Pasta | O que é |
| --- | --- |
| `nucleo/traco.js` | Board, primitivas, boneco palito, câmera, legenda, adaptador GSAP |
| `nucleo/moldes.js` | Trilho de etapas, matriz de estado, passo a passo, antes e depois, cartões, legenda de cores |
| `nucleo/pagina.css`, `nucleo/video.css` | Estilo base da página e do palco do vídeo |
| `nucleo/tema.css` | Tema padrão do kit (VCS): variáveis `--marca-*`, fontes da marca, grão |
| `assets/` | Fonte Patrick Hand e a licença OFL (`OFL.txt`) |
| `assets/fontes/` | Instrument Serif, Geist e JetBrains Mono (tema padrão), com a licença OFL de cada uma e `FONTES.md` |
| `modelos/` | `pagina.html` e `video.html`: pontos de partida |
| `exemplos/` | `demo.html` (três desenhos) e `video-8020.html` (vídeo de 19,5 s) |
| `scripts/` | `novo.mjs`, `captura.mjs`, `empacotar.mjs`, `render.mjs` (e `cdp.mjs`, de uso interno) |
| `references/` | `api.md` (todas as funções), `didatica.md` (as regras), `receitas.md` (cinco receitas) |

**Tema.** As páginas saem com o tema VCS (`nucleo/tema.css`, já ligado nos modelos): fundo osso, tinta, texto em Geist, canto reto e grão leve. A letra de dentro dos desenhos é sempre a Patrick Hand. As cores de estado (verde, laranja, vermelho) não mudam com a marca. Outra marca: sobrescreva as variáveis `--marca-*` num CSS carregado depois de `tema.css` (`../wize-whiteboard/references/tema.md`). O vídeo usa só o `video.css`.

Requisitos dos scripts: Node 22 ou mais novo (WebSocket nativo) e Google Chrome, Chromium ou Edge (ou `CHROME=/caminho`). Vídeo mp4 precisa também de `ffmpeg` no PATH. Nada de `npm install`.

Caminho da skill: o diretório onde este arquivo foi instalado (por exemplo `.claude/skills/wize-palito/`). Nos comandos abaixo, `$SKILL` é esse diretório.

**Harness sem pasta de skill** (Cursor, Windsurf, Continue, OpenCode, genérico): só o texto da skill é instalado, sem `scripts/`, `nucleo/` e fontes. Nesse caso use a cópia do kit como `$SKILL`: `node_modules/wize-dev-kit/src/core-skills/wize-palito/` (ou `npx wize-dev-kit` baixa o pacote) — as duas skills continuam lado a lado ali.

## Regras didáticas

Detalhe em `references/didatica.md`.

1. **Uma ideia por quadro.** Se precisa de duas frases para dizer o que o desenho mostra, são dois desenhos.
2. **Frase "como ler" em negrito** antes de cada desenho: diz por onde o olho começa. Depois, no máximo duas frases em cinza.
3. **Cores têm um sentido só:** verde = pronto, laranja = em obra, vermelho = o que depende do leitor (decisão ou ação dele), cinza ou tracejado = ainda não começou. Sempre com a legenda de cores.
4. **Texto curto no desenho:** até 4 palavras por rótulo, caixa alta nos títulos, nota de até 6 palavras embaixo.
5. **Um destaque por quadro:** um círculo (`ring`) ou um marca-texto (`highlight`), não três.
6. **O boneco reage:** pose e rosto mudam com o que acontece (dúvida e pensativo no problema, comemora e feliz na solução).
7. **Número só com fonte.** Se o número não veio de quem pediu, deixe o lugar marcado ("taxa: ?") e pergunte.

## Passo a passo (página)

1. **Entenda o pedido.** Identifique o tipo (tabela acima), o público e o que a pessoa deve entender ao fim. Se faltar um fato ou um número, faça **uma** pergunta com a sua recomendação (regra 2 do `wize-grill`); não invente.
2. **Planeje os quadros no papel**: uma frase de até 12 palavras por quadro, na ordem de leitura. Mais de 6 quadros numa página: divida em páginas ou leve para o `/wize-whiteboard`.
3. **Crie a pasta de trabalho** (sugestão: `.wize/palito/<assunto>/`):
   `node $SKILL/scripts/novo.mjs .wize/palito/<assunto> --titulo "TÍTULO"`
   Ela já leva `nucleo/`, `assets/` e `pagina.html` com os caminhos certos, e funciona em qualquer harness.
4. **Escreva os quadros** em `pagina.html`: um `<svg class="sk">` por quadro; para cada um, um `Traco.Board(1160, altura)`, primitivas ou moldes (`references/receitas.md`), `mount` e `show`. As coordenadas são do espaço 1160 × altura.
5. **Confira** (obrigatório, abaixo).
6. **Entregue num arquivo só:** `node $SKILL/scripts/empacotar.mjs pagina.html <assunto>.html`. Esse arquivo abre em qualquer navegador, sem internet.

## Vídeo (opcional)

Do mesmo código sai um mp4, vertical (1080×1920) ou horizontal (1920×1080). Só quando o usuário pedir vídeo.

1. `node $SKILL/scripts/novo.mjs <pasta> --tipo video` cria `video.html`. O mundo é largo: cada quadro ocupa `W × H` e a câmera (`cam`) passa de um para o outro.
2. Cada quadro é `quadro(k, t0, t1, fala, desenha)`. Desenhe as duas orientações (`V ? ... : ...`). Texto e legenda dentro da área segura (80% do centro).
3. Confira quadros: `node $SKILL/scripts/render.mjs video.html --w 1080 --h 1920 --stills 2,6,9.5 --out conferir/v`.
4. Renderize: `node $SKILL/scripts/render.mjs video.html --w 1080 --h 1920 --out saida.mp4` (som de lápis automático; `--audio voz.mp3` mistura a narração; `--sem-lapis` tira o som).
5. Extraia quadros do mp4 com `ffmpeg` e olhe antes de dizer que está pronto.

## Conferência obrigatória antes de dizer que está pronto

Não diga "pronto" sem olhar o resultado.

1. Capture a página inteira, já desenhada: `node $SKILL/scripts/captura.mjs "pagina.html?estatico" final.png --full`. Para um instante da animação: `"pagina.html?t=2.5"`.
2. **Abra a imagem e olhe.** Procure: texto que sai da caixa, textos que se sobrepõem, rótulo atrás de seta, boneco em cima de texto, desenho cortado na borda.
3. Corrija e capture de novo até não restar nada disso. Ajuste altura do Board, tamanho da fonte (`size`) ou quebre o rótulo em duas linhas.
4. Console sem erro: o `captura.mjs` imprime os erros da página. Qualquer linha `ERRO:` impede a entrega.
5. Na entrega, diga o caminho do HTML final e o da captura.

## Receitas

Código completo em `references/receitas.md`.

- **Painel de estado:** `moldes.trilho` (partes em sequência com carimbo) + `moldes.matriz` (partes × etapas, a ação do leitor em vermelho).
- **Fluxo com boneco:** paradas em linha com `arrow`; o boneco anda com `moves` e muda de pose a cada parada; `ring` vermelho onde mais gente para.
- **Passo a passo:** `moldes.passoAPasso` com um desenho por passo e o boneco explicando ao lado com `say`.
- **Comparação:** `moldes.antesDepois`, o boneco triste antes e comemorando depois.
- **Cartões:** `moldes.cartoes` para itens em linha (projetos, etapas, opções) com número, ícone e nota.
- **Número que importa:** `bars` ou `lineChart` com o valor escrito em cima da barra.

## Outros motores de vídeo

`Traco.gsapDrive(tl, [board, legenda], inicio, duracao)` liga o desenho a uma timeline GSAP pausada (HyperFrames e afins): um setter chama `seek(t)` a cada quadro, mesmo quando o seek do motor suprime callbacks.

## Licenças

Todas as fontes são SIL Open Font License 1.1: Patrick Hand (Copyright 2010-2012 Patrick Wagesreiter, `assets/OFL.txt`), Instrument Serif, Geist e JetBrains Mono (`assets/fontes/OFL-*.txt`, copiados dos repositórios oficiais; origem e uso em `assets/fontes/FONTES.md`). O `empacotar.mjs` embute as fontes no HTML entregue, e a OFL permite isso desde que o texto da licença acompanhe a distribuição da skill. Não há logotipo no kit; fontes de logotipo sem licença de uso público não entram.
