# Formato do `quadro.json`

Caminhos são relativos à pasta do JSON. Tudo é opcional, exceto o que está marcado.

```json
{
  "titulo": "Meus três projetos",
  "subtitulo": "frase curta na lateral",
  "marca": "texto pequeno acima do título",
  "idioma": "pt-BR",
  "saida": "quadro.html",
  "legenda_cores": true,
  "tema": "tema-minha-marca.json",
  "textos": { "proximo": "próximo →" },
  "faixas": [ { "titulo": "…", "quadros": [ { "titulo": "…", "desenho": "desenhos/x.js" } ] } ],
  "entrada": { "titulo": "…" }
}
```

## Topo

| Campo | Para quê |
| --- | --- |
| `titulo` (obrigatório) | título do quadro, na lateral e na aba |
| `subtitulo` | uma ou duas linhas sob o título na lateral |
| `marca` | rótulo em texto acima do título (lateral e entrada). Padrão: `VCS® · Vibe Coding Society`; `""` remove |
| `idioma` | atributo `lang` (padrão `pt-BR`) |
| `saida` | nome do HTML (padrão `quadro.html`); `--saida` na linha de comando vence |
| `legenda_cores` | `false` esconde a legenda fixa verde/laranja/vermelho |
| `tema` | caminho de um `.json` ou `.css`, ou o objeto de tema inline (`references/tema.md`) |
| `textos` | troca os textos da interface: `lista`, `anterior`, `proximo`, `verTudo`, `redesenhar`, `quadros`, `dica`, `ok`, `wip`, `you` |
| `faixas` (obrigatório) | lista de faixas |
| `entrada` | gera a página de entrada |

## Faixa

| Campo | Para quê |
| --- | --- |
| `titulo` (obrigatório) | título grande da faixa (caixa alta fica bem) |
| `subtitulo` | complemento em itálico |
| `cor` | marca a faixa com uma tira dessa cor e um traço na lista lateral. Sem `cor`, a faixa usa só o tema |
| `quadros` (obrigatório) | lista de quadros |

## Quadro

| Campo | Para quê |
| --- | --- |
| `titulo` (obrigatório) | título do quadro (até 60 caracteres) |
| `como_ler` | frase em **negrito** que diz por onde o olho começa |
| `texto` | até duas frases em cinza depois do `como_ler` |
| `desenho` | arquivo `.js`, `{ "arquivo", "altura", "descricao" }`, ou lista dessas formas (vários desenhos no mesmo quadro) |
| `altura` | altura do `Board` em unidades de desenho, de 80 a 2400 (padrão 360) |
| `descricao` | texto alternativo do desenho (padrão: o título) |
| `html` / `html_arquivo` | HTML livre (lista, tabela, links). Pode vir sozinho, sem desenho |
| `nota` | linha cinza abaixo do desenho |

### Arquivo de desenho

```js
module.exports = function (b, T, M) {
  // b: Board de 1160 × altura | T: Traco | M: Traco.moldes
  M.trilho(b, 14, 24, 1132, [{ titulo: 'ETAPA\nUM', estado: 'ok', nota: 'pronto' }]);
};
```

O script confere a sintaxe e exige o `module.exports =`. Erros em tempo de execução aparecem no console e `conferir.mjs` falha. O quadro só abre sem internet se o `html` livre não carregar nada de fora; o script avisa.

## Entrada (menu)

```json
"entrada": {
  "arquivo": "index.html",
  "marca": "…", "titulo": "…", "subtitulo": "…", "rodape": "…",
  "destaque": { "etiqueta": "Comece por aqui", "titulo": "…", "texto": "…", "botao": "Abrir o quadro →", "alvo": "quadro:1" },
  "ordem": [ { "titulo": "…", "texto": "…", "alvo": "quadro:3" } ],
  "secoes": [ { "titulo": "…", "texto": "…", "pasta": "docs/", "itens": [ { "titulo": "…", "texto": "…", "arquivo": "outro.html", "novo": true } ] } ]
}
```

- `alvo` aceita um arquivo (relativo à entrada) ou `quadro:N`, que abre o quadro no quadro N.
- Sem `destaque`: cartão grande apontando para o quadro. Sem `ordem`: o primeiro quadro de cada faixa (até 4). Sem `secoes`: um cartão por faixa, listando os quadros.
- `ordem` aceita também `{ "titulo": "…", "passos": [...] }`.
- A entrada usa o mesmo tema do quadro. `--entrada caminho.html` na linha de comando também a gera.
