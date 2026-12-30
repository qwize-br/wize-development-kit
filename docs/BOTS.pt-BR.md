# Skills em um bot

🌐 **Idiomas:** [English](BOTS.md) · **Português (pt-BR)**

← [Voltar ao README](../README.pt-BR.md)

Toda skill do kit também está neste repositório como um `SKILL.md` pronto, em [`skills/`](../skills/README.md). Um bot ou harness que importa skills do GitHub pode pegar de lá, sem instalador, sem Node e sem projeto.

| Pasta | O que tem | Para |
|---|---|---|
| [`skills/bot`](../skills/bot) | Entrevista, brainstorming, pesquisa, brief, PRD, revisões, passagem de trabalho, escrita | Um bot sem repositório |
| [`skills/method`](../skills/method) | As personas e o resto do ciclo; lê e escreve em `.wize/` | Um agente que trabalha num checkout |
| [`skills/web`](../skills/web), [`skills/app`](../skills/app) | Os dois overlays | O mesmo, para sites e apps |
| [`skills/security`](../skills/security) | Red-teamer e pipeline de pentest | Só para alvos autorizados no `scope.md` |

As skills de `skills/bot` abrem com uma nota curta: sem repositório, elas leem o que a pessoa colou ou anexou e entregam na conversa. As outras pedem o repositório e se recusam a relatar trabalho que não rodaram.

## agentes.chat

**Só as skills.** Importe por um link do GitHub:

```
https://github.com/qwize-br/wize-development-kit/tree/main/skills/bot
```

O link guarda a origem, então as próximas versões podem chegar pelo mesmo lugar. Script que muda espera a aprovação de uma pessoa.

**O time, como agentes.** Gere um zip e importe em **Configurações → Importar e exportar**:

```bash
npx wize-dev-kit openbot export --for agentes-chat --profiles bot
```

- `--profiles bot` traz seis agentes (Wizer, Pepper Potts, Peggy Carter, Maria Hill, Mantis e Hawkeye) com as skills que funcionam sem repositório. Sem essa opção vem o time inteiro, para agentes que têm um computador com o projeto.
- A persona completa vai nas instruções de cada agente, e o elenco do time nas memórias.
- A importação traz só o `SKILL.md` de cada skill. O export escreve dentro dele os arquivos de texto da skill (passos, modelos) e lista os scripts que ficaram de fora.
- As skills chegam desligadas. Ligue em cada agente.

**Vai usar os dois?** Importe o zip primeiro e o link depois. Assim o link atualiza as skills que os agentes já têm. Na ordem contrária, o zip encontra os nomes ocupados e os agentes chegam sem essas skills.

## Claude Code

O repositório é um marketplace de plugins:

```
/plugin marketplace add qwize-br/wize-development-kit
/plugin install wize-bot@wize
```

| Plugin | Pastas |
|---|---|
| `wize-bot` | `bot` |
| `wize-dev-kit` | `bot` + `method` |
| `wize-web`, `wize-app`, `wize-security` | o overlay de mesmo nome |

Para um time que divide um repositório, `npx wize-dev-kit install` continua sendo o melhor caminho: fixa a versão no projeto e gera para as 12 harnesses. Use um ou outro no mesmo projeto, para cada skill aparecer uma vez só.

## Outras harnesses

Copie as pastas que quiser para a pasta de skills da harness (`.agents/skills/`, `.claude/skills/`, `.kimi/skills/`…). Cada uma funciona sozinha. Para o OpenBot, veja o [guia dele](harnesses/openbot.pt-BR.md).

## Para mudar uma skill

`skills/` e `.claude-plugin/marketplace.json` são gerados a partir de `src/`. Edite a fonte e rode:

```bash
npm run build:skills
```

`test/portable-skills.test.js` falha quando a pasta fica para trás. Uma skill vai para `skills/bot` quando o frontmatter tem `surface: chat`; use só em skill que entrega algo útil sem repositório e sem terminal.
