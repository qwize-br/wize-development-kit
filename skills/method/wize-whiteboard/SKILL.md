---
name: wize-whiteboard
description: "Use quando o usuário quiser juntar várias explicações em palitinho num quadro branco navegável, estilo Miro, com faixas, lista lateral, zoom e setas, por exemplo os projetos em que ele trabalha, cada um com as suas explicações, e opcionalm…"
---

# Whiteboard

> **This skill needs the project repository.** It reads and writes `.wize/` there. With no checkout or terminal in
> this conversation, say so and ask for one. Never report a file, a command or a test you did not actually run.

# Whiteboard — quadro branco de explicações em palitinho

**Objetivo.** Reunir várias explicações desenhadas (as da `/wize-palito`) num único HTML navegável: faixas com título, um quadro por tópico, lista lateral clicável, arrastar, zoom, setas para trocar de quadro e "ver tudo". Opcionalmente gera também a **página de entrada** (menu) que aponta para o quadro e para outros arquivos.

Exemplo de uso: "monte um quadro com os meus projetos, cada um com as suas explicações". Cada projeto vira uma faixa; cada explicação, um quadro.

## Como reaproveita a `wize-palito`

A `wize-palito` é dona do motor (`nucleo/`, fonte, tema, `cdp.mjs`). Esta skill **não copia** nada disso: os scripts procuram a skill irmã `../wize-palito` (as skills do kit são instaladas lado a lado, em qualquer harness) e embutem o motor no HTML gerado. Outro lugar: `--motor <pasta>` ou a variável `WIZE_PALITO`. As duas skills fazem parte do Core e sempre vêm juntas.

`$SKILL` abaixo é o diretório desta skill instalada (por exemplo `.claude/skills/wize-whiteboard/`).

**Harness sem pasta de skill** (Cursor, Windsurf, Continue, OpenCode, genérico): só o texto da skill é instalado, sem `scripts/`, `nucleo/` e fontes. Nesse caso use a cópia do kit como `$SKILL`: `node_modules/wize-dev-kit/src/core-skills/wize-whiteboard/` (ou `npx wize-dev-kit` baixa o pacote) — as duas skills continuam lado a lado ali.

## O que a skill leva

| Caminho | O que é |
| --- | --- |
| `scripts/construir.mjs` | Lê o `quadro.json` e gera o HTML único (e a entrada, se pedida) |
| `scripts/conferir.mjs` | Abre num Chrome sem cabeça, testa a navegação de verdade e tira as capturas |
| `nucleo/quadro.js`, `quadro.css`, `indice.css` | Navegação e layout do quadro e da entrada |
| `references/formato.md` | O formato do `quadro.json`, campo a campo |
| `references/tema.md` | Como aplicar a marca do usuário (cores, fontes, canto, grão) |
| `exemplos/meus-projetos/` | Exemplo inventado: três projetos, sete quadros, entrada e um tema de outra marca |

Requisitos: `construir.mjs` roda em Node 20+, sem dependência. `conferir.mjs` precisa de Node 22+ e de Chrome, Chromium ou Edge (ou `CHROME=/caminho`).

## Regras didáticas

As mesmas da `/wize-palito` (`../wize-palito/references/didatica.md`), aplicadas a cada quadro:

1. **Uma ideia por quadro.** Duas ideias, dois quadros.
2. **Frase "como ler" em negrito** (`como_ler`) dizendo por onde o olho começa; depois, no máximo duas frases curtas em cinza (`texto`).
3. **Texto curto no desenho:** rótulos de até 4 palavras, em caixa alta.
4. **Um destaque por quadro** (`ring` ou `highlight`).
5. **Cores de estado com um sentido só:** verde pronto, laranja em obra, vermelho depende do leitor. A legenda fica fixa no canto do quadro.
6. **Número só com fonte.** Sem fonte, deixe "?" e pergunte.
7. **Faixa = um assunto** (um projeto, um tema). Evite faixas com mais de 6 quadros; divida.

## Passo a passo

1. **Descubra o recorte.** O que entra no quadro (quais projetos, quais explicações) e para quem. Se faltar, faça **uma** pergunta com a sua recomendação. Liste os projetos olhando o repositório e o `.wize/` antes de perguntar o que dá para descobrir sozinho.
2. **Planeje faixas e quadros no papel:** uma faixa por assunto, um quadro por ideia, na ordem de leitura. Título do quadro com até 60 caracteres.
3. **Crie a pasta de trabalho** (sugestão: `.wize/palito/quadro/`) com `quadro.json` e uma pasta `desenhos/`. Parta de `exemplos/meus-projetos/`.
4. **Escreva os desenhos.** Cada desenho é um arquivo `.js` terminando em `module.exports = function (b, T, M) { ... }`, em que `b` é um `Board` de 1160 × altura (receitas em `../wize-palito/references/receitas.md`, funções em `api.md`). Quadro sem desenho usa `html` livre. Se já existe uma página da `/wize-palito`, leve o código de cada quadro para um `.js`.
5. **Tema.** O padrão é o do kit (VCS). Para outra marca, siga `references/tema.md`.
6. **Gere:** `node $SKILL/scripts/construir.mjs quadro.json` (gera `quadro.html`; com a chave `entrada` no JSON, gera também `index.html`). Os avisos do script (sem `como_ler`, título longo, recurso da internet) são trabalho a corrigir, não ruído.
7. **Confira** (obrigatório, abaixo).
8. **Entregue** os caminhos do quadro e da entrada. São arquivos únicos: abrem com duplo clique, sem internet.

## Página de entrada (opcional)

Peça quando o quadro for parte de um conjunto de arquivos. Chave `entrada` no `quadro.json`. Sem configurar mais nada, sai um índice com: destaque para o quadro, ordem sugerida de leitura (o primeiro quadro de cada faixa) e um cartão por faixa listando os quadros. Para apontar para outros arquivos (um PDF, outra página), use `secoes[].itens[].arquivo`. Detalhe em `references/formato.md`.

## Conferência obrigatória antes de dizer que está pronto

Não diga "pronto" sem olhar o resultado.

1. `node $SKILL/scripts/conferir.mjs quadro.html --pasta capturas --quadros 1,3`
   Testa de verdade: clique na lista, setas, botões, ver tudo, zoom (teclado, botão e pinça do trackpad), arrastar com o mouse, toque com um e dois dedos, `?f=N`, `?estatico` e erros de console. Termina com código 1 se algo não responder.
2. **Abra as capturas** (`visao-geral.png` e `quadro-N.png`) e olhe. Procure texto que sai da caixa, textos sobrepostos, rótulo atrás de seta, desenho cortado.
3. Corrija o `.js` do desenho (altura, `size`, quebra de linha), gere de novo e capture de novo, até não sobrar nada disso.
4. A página de entrada: `node ../wize-palito/scripts/captura.mjs index.html entrada.png --full` e olhe também.
5. Na entrega, diga o caminho dos HTML e das capturas.

## Atalhos do quadro

Arrastar move; pinça do trackpad, ⌘/Ctrl + rolagem ou `+` e `-` dão zoom; `←` `→` (ou espaço) trocam de quadro; `0` ou Esc mostram tudo; `Home` e `End` vão ao primeiro e ao último; duplo clique num quadro foca nele; no toque, um dedo move e dois dedos dão zoom. `quadro.html?f=3` abre no quadro 3; `?estatico` mostra os desenhos prontos, sem animar.

## Licenças

As fontes do tema padrão (Instrument Serif, Geist, JetBrains Mono) e a Patrick Hand são SIL OFL 1.1; os textos estão em `../wize-palito/assets/` e `../wize-palito/assets/fontes/`, com a tabela de origem em `FONTES.md`. O HTML gerado embute as fontes; mantenha as licenças junto quando redistribuir a pasta.
