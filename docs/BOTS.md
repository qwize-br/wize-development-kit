# Skills in a bot

🌐 **Languages:** **English** · [Português (pt-BR)](BOTS.pt-BR.md)

← [Back to README](../README.md)

Every kit skill is also in this repository as a ready `SKILL.md`, in [`skills/`](../skills/README.md). A bot or a harness that imports skills from GitHub can take them from there, with no installer, no Node and no project.

| Folder | What it has | For |
|---|---|---|
| [`skills/bot`](../skills/bot) | Interviews, brainstorming, research, briefs, PRD, reviews, handoff, writing | A bot with no repository |
| [`skills/method`](../skills/method) | The personas and the rest of the lifecycle; reads and writes `.wize/` | An agent that works on a checkout |
| [`skills/web`](../skills/web), [`skills/app`](../skills/app) | The two overlays | The same, for sites and apps |
| [`skills/security`](../skills/security) | Red-teamer and pentest pipeline | Only for targets authorized in `scope.md` |

Skills in `skills/bot` open with a short note: with no repository, they read what the person pasted or attached and deliver in the conversation. The others ask for the repository and refuse to report work they did not run.

## agentes.chat

**Skills only.** Import from a GitHub link:

```
https://github.com/qwize-br/wize-development-kit/tree/main/skills/bot
```

A link keeps the source, so later versions can arrive from the same place. Scripts that change wait for a person to approve them.

**The team, as agents.** Build a zip and import it in **Configurações → Importar e exportar**:

```bash
npx wize-dev-kit openbot export --for agentes-chat --profiles bot
```

- `--profiles bot` brings six agents (Wizer, Pepper Potts, Peggy Carter, Maria Hill, Mantis, Hawkeye) with the skills that work without a repository. Leave it out to bring the full team, for agents that have a computer with the project.
- The full persona goes in each agent's instructions, and the team roster in its memories.
- An import brings only the `SKILL.md` of each skill. The export writes the skill's text files (steps, templates) inside it, and lists the scripts it had to leave out.
- Skills arrive off. Turn them on for each agent.

**Using both?** Import the zip first and the link after. The link then updates the skills the agents already have. In the other order, the zip finds the names taken and the agents arrive without those skills.

## Claude Code

The repository is a plugin marketplace:

```
/plugin marketplace add qwize-br/wize-development-kit
/plugin install wize-bot@wize
```

| Plugin | Folders |
|---|---|
| `wize-bot` | `bot` |
| `wize-dev-kit` | `bot` + `method` |
| `wize-web`, `wize-app`, `wize-security` | the overlay of the same name |

For a team that shares a repository, `npx wize-dev-kit install` is still the better path: it pins the version in the project and renders for all 12 harnesses. Use one or the other in the same project, so each skill shows up once.

## Other harnesses

Copy the folders you want into the harness's skills folder (`.agents/skills/`, `.claude/skills/`, `.kimi/skills/`…). Each one stands alone. For OpenBot, see [its guide](harnesses/openbot.md).

## Changing a skill

`skills/` and `.claude-plugin/marketplace.json` are generated from `src/`. Edit the source, then:

```bash
npm run build:skills
```

`test/portable-skills.test.js` fails when the folder is behind. A skill goes to `skills/bot` when its frontmatter has `surface: chat`; use it only for a skill that delivers something useful with no repository and no terminal.
