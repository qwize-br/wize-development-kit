# Tema: aplicar a marca do usuário

O tema padrão do kit é o da VCS: fundo osso, tinta quase preta, verde escuro nas faixas e no cartão de abertura, canto reto, fio fino no lugar de sombra, grão leve, títulos em Instrument Serif, texto em Geist, rótulos em JetBrains Mono. Está em `../wize-palito/nucleo/tema.css`, uma variável por decisão, todas com prefixo `--marca-`.

Para outra marca, a chave `tema` do `quadro.json` (arquivo `.json`, arquivo `.css` ou objeto inline) sobrescreve o padrão. Exemplo completo: `exemplos/meus-projetos/tema-marca-exemplo.json`.

```json
{
  "cores": { "fundo": "#f6f1e7", "tinta": "#14233b", "superficie": "#a8321f" },
  "fontes": { "titulo": "Georgia, serif" },
  "arquivos_de_fonte": [ { "familia": "Minha Fonte", "arquivo": "fontes/minha.woff2", "peso": "400" } ],
  "canto": 10,
  "grao": 0,
  "css": "extra.css"
}
```

| Chave | O que muda |
| --- | --- |
| `cores.fundo`, `cartao`, `elevado` | fundo da tela, fundo dos quadros, faixas de realce |
| `cores.tinta`, `tinta-2`, `suave` | texto principal, secundário, apagado (e o traço do desenho) |
| `cores.grade`, `linha` | grade do fundo, fios e bordas |
| `cores.lateral`, `lateral-texto`, `lateral-suave` | lista lateral e blocos escuros |
| `cores.superficie`, `superficie-texto`, `superficie-suave` | título de faixa e cartão de abertura da entrada |
| `fontes.titulo`, `texto`, `mono` | pilha de fontes (CSS `font-family`) |
| `arquivos_de_fonte` | fontes da marca para **embutir** (`ttf`, `otf`, `woff`, `woff2`), sem rede |
| `canto` | raio dos cantos (número em px ou texto CSS); `0` é canto reto |
| `grao` | opacidade do grão, de `0` (sem) a `0.08` |
| `lateral_largura` | largura da lista lateral |
| `css` | CSS extra, carregado por último, para o que as variáveis não cobrem |

Regras:

- **As cores de estado do desenho não são da marca:** verde pronto, laranja em obra, vermelho depende do leitor. Não há variável para elas, de propósito.
- A letra de dentro dos desenhos continua sendo a Patrick Hand.
- As fontes da marca padrão só entram no HTML quando o tema não as troca (`fontes.titulo` troca a Instrument Serif; `texto`, a Geist; `mono`, a JetBrains Mono), então um tema próprio gera um arquivo menor.
- Só embuta fonte cuja licença permita (OFL, ou licença da própria marca). Nada de fonte de logotipo sem licença de uso público.
- A marca em texto (`marca` no JSON) é só um rótulo. O kit não leva logotipo.
- O mesmo tema serve à página de entrada. Para uma página única da `/wize-palito`, carregue seu CSS depois de `nucleo/tema.css`.
