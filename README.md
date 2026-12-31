<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-en-dark.svg">
    <img src="docs/assets/banner-en-light.svg" alt="Wize Development Kit: from brief to tested code, with 10 AI agents inside your AI IDE." width="100%">
  </picture>
</p>

# Wize Development Kit

> **Full-lifecycle AI-assisted development kit** — takes a project from brief to tested implementation through 10 specialized agents, with a Test Architect, a Whiteport UX studio, and an AI Pentester embedded. Runs inside your AI IDE.

[![npm version](https://img.shields.io/npm/v/wize-dev-kit?color=blue)](https://www.npmjs.com/package/wize-dev-kit)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Status](https://img.shields.io/badge/status-beta-green)](#status)
[![Repo](https://img.shields.io/badge/repo-qwize--br%2Fwize--development--kit-181717?logo=github)](https://github.com/qwize-br/wize-development-kit)

**🌐 Languages:** **English** · [Português (pt-BR)](README.pt-BR.md) · [Español](README.es.md)

---

## TL;DR

```bash
npx wize-dev-kit install
```

Pick your profiles and IDE, then in your AI IDE say *"Activate Wizer and brief him on the project."* Wizer routes you through the right agent for each phase — brief, PRD, UX, architecture, tested code — and (optionally) runs an AI pentest of your app.

---

## What it is

Wize Development Kit (WDK) is an installable **AI agent stack** that runs inside your AI IDE (Claude Code, Cursor, Windsurf, Codex, and others) and writes structured artifacts to a hidden `.wize/` folder in your repo. It takes a project from **brief → PRD → UX strategy → architecture → tested implementation**, and can also **pentest the running app and plan the remediation sprint**.

It is **file-first and zero-runtime**: the agents are Markdown skills your IDE reads; the tooling is plain Node (a single runtime dependency, `prompts`, powers the interactive installer — nothing is added to your project). Nothing is mocked — every step reads the previous artifact and writes a real one.

### The lifecycle

Each step writes a file under `.wize/` that the next persona reads. Wizer routes every demand to the right step.

```mermaid
flowchart TB
    subgraph plan["Analysis and planning"]
        direction LR
        W(["Wizer<br/>routes the demand"]) --> B["Brief<br/>Pepper Potts"] --> P["PRD<br/>Maria Hill"] --> U["UX<br/>Mantis"]
    end
    subgraph build["Solutioning and implementation"]
        direction LR
        A["Architecture<br/>Nick Fury, Tony Stark"] --> S["Stories<br/>Tony Stark"] --> C["Code with TDD<br/>Shuri"] --> G{{"Test gate<br/>Hawkeye"}}
    end
    plan --> build
```

Peggy Carter (docs) works across all phases, and Natasha Romanoff joins when the Security profile is installed. A small, well-scoped change goes straight to Shuri through `/wize-quick-dev`.

### Profiles (combinable in monorepos)

| Profile | What it adds | Entries in Claude Code |
|---|---|---|
| **Wize Dev Core** | Full lifecycle (analysis → plan → solution → implementation) + Test Architect + Whiteport UX + Agent Builder. Always installed. | 80: 10 personas, the `/wize` alias, 67 workflows and skills |
| **Wize Web Dev** *(overlay)* | Web scaffolds, landing-page spec (conversion goal, message, gate criteria), SEO, analytics, WCAG playbook for Mantis, Playwright/Vitest for Hawkeye. | +4: `wize-web-scaffold`, `wize-web-landing-page`, `wize-web-seo-audit`, `wize-web-deploy` |
| **Wize App Development** *(overlay)* | Mobile scaffolds, store listing, App Store review gate (rejection-risk audit at publication), platform guidelines (HIG / Material 3), Detox/Maestro for Hawkeye. | +4: `wize-app-scaffold`, `wize-app-store-listing`, `wize-app-store-review`, `wize-app-release-channels` |
| **Wize Security** *(overlay)* | **AI Pentester.** File-first pentest pipeline (recon → enumerate → SAST → DAST → report) driven by **Natasha Romanoff**, the `red-teamer` persona, with a scope gate, OWASP/CVSS classification, and a stakeholder report. | +4: `wize-sec-scope`, `wize-sec-recon`, `wize-sec-enumerate`, `wize-sec-pentest` |

The last column counts what a fresh `install --targets claude-code` writes to `.claude/skills/` on v0.29.0. Core already renders Natasha's persona file; her four pentest skills come with Wize Security.

---

## Install

In any greenfield or brownfield repo:

```bash
npx wize-dev-kit install
```

Or straight from GitHub (no npm needed):

```bash
npx github:qwize-br/wize-development-kit install
```

The installer asks:

1. **Project name** — written into `.wize/config/project.toml`.
2. **Profile(s)** — Core / +Web / +App / +Security (multi-select).
3. **IDE target(s)** — Claude Code, Cursor, Windsurf, Codex, Continue, Kimi Code, Hermes, Kiro, OpenCode, Antigravity, or generic fallback (multi-select).
4. **Languages** — communication + document output.
5. **Your name** — how the agents should address you (saved to `user.toml`).
6. **Brownfield** — offers to run `wize-document-project` to baseline the existing codebase.

After install, open your IDE and say:

> "Activate Wizer and brief him on the project."

---

## Install from Orca

If you work in [Orca](https://orca.dev), a side panel can install the kit for you. The plugin lives in [`integrations/orca-plugin/`](integrations/orca-plugin/). It runs `git init -b main` when the folder is not a repository yet, shows which profiles are installed, and opens a terminal with `npx wize-dev-kit install`, or with `hydrate` when you add profiles to an installed kit.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/orca-panel-dark.png">
    <img src="docs/assets/orca-panel-light.png" alt="Three states of the Wize Kit panel in Orca: a new folder without Git, the same folder after the install, and an installed kit getting the App profile." width="100%">
  </picture>
</p>

<p align="center"><em>Illustrative image: rendered from a mock of the panel with sample data, not a capture of the plugin running. The panel text is in Portuguese.</em></p>

```bash
git clone https://github.com/qwize-br/wize-development-kit.git
orca plugin install "$PWD/wize-development-kit/integrations/orca-plugin"
```

Orca lists the three permissions the plugin asks for (`workspace:read`, `terminal:send`, `settings:own`) and prints a fingerprint. Check them and run the same command again with `--approve <fingerprint>`. It needs Orca 1.4.247 or newer and a local workspace (no SSH or WSL).

The plugin has its own version, starting at 0.1.0; the `vX.Y.Z` tags of this repository are kit releases. It is not part of the npm package. Usage, settings and permissions: [`integrations/orca-plugin/README.md`](integrations/orca-plugin/README.md) (in Portuguese).

---

## Supported harnesses

All 12 IDE targets render from the same source; format and mechanics differ per harness. **OpenCode** gets the deepest integration — the kit's persona/workflow split maps onto OpenCode's own primitives (`mode: primary|subagent`, `agent:`, `subtask:`) instead of being flattened into one file type.

| Harness | Output | Notable |
|---|---|---|
| **OpenCode** 🆕 | `.opencode/agents/` + `.opencode/commands/` | Native `mode: primary\|subagent`; commands auto-bind to their owning persona (`agent:`); fan-out workers run isolated (`subtask: true`). [Docs →](docs/harnesses/opencode.md) |
| **Claude Code** | `.claude/skills/*/SKILL.md` | Anthropic Skill format; ad-hoc Task/Agent-tool fan-out (`wize-code-review`). [Docs →](docs/harnesses/claude-code.md) |
| **GitHub Copilot** 🆕 | `.github/skills/*/SKILL.md` + `.github/agents/*.agent.md` | Agent Skills standard for workflows/skills, **custom agents** for the 10 personas (pickable in the chat dropdown); always-on context via `AGENTS.md`; works in the cloud agent, code review, CLI, app and VS Code/JetBrains agent mode. [Docs →](docs/harnesses/copilot.md) |
| **Codex** | `.agents/skills/*/SKILL.md` | Same Skill format + root `AGENTS.md`. [Docs →](docs/harnesses/codex.md) |
| **Kimi Code** | `.kimi/skills/*/SKILL.md` | Same Skill format; auto-detects Claude/Codex skill trees. [Docs →](docs/harnesses/kimi-code.md) |
| **Hermes Agent** 🆕 | `.hermes/skills/*/SKILL.md` | Same Skill format, project-local; trust gate (`hermes skills trust`); project skills override profile ones. [Docs →](docs/harnesses/hermes.md) |
| **Kiro — AWS** 🆕 | `.kiro/skills/*/SKILL.md` | Agent Skills standard (agentskills.io); workspace skills override global ones; auto-activates by description, or `/wize-{code}`. [Docs →](docs/harnesses/kiro.md) |
| **Antigravity** | `.agent/skills/*/SKILL.md` | Same Skill format + root `AGENTS.md`. [Docs →](docs/harnesses/antigravity.md) |
| **Cursor** | `.cursor/rules/*.mdc` | On-demand rules (`alwaysApply: false`), matched by description. [Docs →](docs/harnesses/cursor.md) |
| **Windsurf** | `.windsurf/rules/*.md` | Plain markdown; activation mode set inside the IDE. [Docs →](docs/harnesses/windsurf.md) |
| **Continue.dev** | `.continue/prompts/*.prompt` | `invokable: true` slash commands. [Docs →](docs/harnesses/continue.md) |
| **Generic fallback** | `.wize/agents/*.md` + root `AGENTS.md` | For any IDE without a dedicated adapter. [Docs →](docs/harnesses/generic.md) |

**OpenBot** is an agent app, not an IDE target, so it is not in the count above and has no entry in `project.toml`. `npx wize-dev-kit openbot export` builds an import `.zip` with one agent per persona; `npx wize-dev-kit openbot sync` refreshes the agents you already imported, after each kit update. [Docs →](docs/harnesses/openbot.md)

**Bots** can import the skills straight from this repository, with no installer: [`skills/bot`](skills/bot) has the ones that work without a project (interview, brainstorming, research, brief, PRD, reviews, handoff, writing). In agentes.chat, import from the link `https://github.com/qwize-br/wize-development-kit/tree/main/skills/bot`, or bring the personas as agents with `npx wize-dev-kit openbot export --for agentes-chat`. In Claude Code, `/plugin marketplace add qwize-br/wize-development-kit` and `/plugin install wize-bot@wize`. [Docs →](docs/BOTS.md)

---

## The roster

| # | Persona | Code | Role |
|---|---|---|---|
| 1 | **Wizer** | `wize-orchestrator` | Orchestrator, knowledge base, briefing, routing |
| 2 | **Pepper Potts** | `wize-agent-analyst` | Business Analyst + WDS Saga (product brief, trigger map) |
| 3 | **Peggy Carter** | `wize-agent-tech-writer` | Technical Writer (transversal) |
| 4 | **Maria Hill** | `wize-agent-pm` | Product Manager (PRD, epics, sprints) |
| 5 | **Mantis** | `wize-agent-ux-designer` | UX Designer + WDS Freya (scenarios, design, design system) |
| 6 | **Nick Fury** | `wize-agent-solution-strategist` | Solution Strategy, tech vision, NFR principles |
| 7 | **Tony Stark** | `wize-agent-architect` | System Architect (architecture, ADRs, epics, stories) |
| 8 | **Hawkeye** | `wize-agent-test-architect` | Test Architect — 6 gates (risk, design, trace, nfr, review, gate) |
| 9 | **Shuri** | `wize-agent-dev` | Senior Developer (TDD, code, refactor) |
| 10 | **Natasha Romanoff** | `wize-sec-red-teamer` (security overlay) | Red-Teamer / AI Pentester — recon, SAST/DAST, scoped offensive testing, reporting |

See [`ROSTER.md`](ROSTER.md) for personas, styles and BMAD equivalences.

---

## Walkthrough — a full project, end to end

Each step is a slash command in your IDE; each persona reads the previous artifact before writing its own.

```
1.  /wize-orchestrator          Wizer greets, reads config, detects state, routes you.

2.  /wize-grill                  Any persona interviews you to shared understanding
                                before drafting, in short numbered rounds; every question
                                has a recommended answer (offered, never forced).
    /wize-product-brief         Pepper turns raw demand into brief.md.
    /wize-trigger-map           Pepper maps user psychology → business goals (WDS).
    /wize-research              Pepper synthesizes external evidence (optional).

3.  /wize-create-prd            Maria Hill writes prd.md (goals, scope, ACs).
    /wize-validate-prd          Maria Hill (+ Mantis/Fury) signs off.

4.  /wize-ux-scenarios          Mantis runs the 8-question WDS dialog.
    /wize-ux-design             Mantis writes page specs (one .md per screen).

5.  /wize-tech-vision           Fury picks the stack family + non-negotiables.
    /wize-nfr-principles        Fury writes the NFR budget (perf, sec, a11y…).

6.  /wize-create-architecture   Tony writes architecture.md + ADRs (8 steps).
    /wize-design-system         Mantis writes design-system/ (tokens + components).
    /wize-create-epics-and-stories
                                Tony slices epics → stories (each has ACs).

7.  /wize-sprint-planning       Maria Hill opens the sprint from the epics/stories.
    /wize-tea-risk              Hawkeye builds the global risk profile.
    /wize-tea-design            Hawkeye writes test design for the next story.
    /wize-create-story          Tony writes the next story (contract fields: sources
                                of truth, restrictions, validation, done-means).
    /wize-dev-story             Shuri implements (TDD, AC IDs in commits) with a
                                self-verifying loop and a 3-cycle escalation guard.
    /wize-tea-trace             Hawkeye maps each AC → tests.
    /wize-tea-review            Hawkeye runs story review.
    /wize-tea-gate              Hawkeye emits PASS / CONCERNS / FAIL / WAIVED.

8.  /wize-sprint-status         Maria Hill keeps the daily snapshot updated.
    /wize-retrospective         Wizer facilitates retro at end of each sprint.

Cross-cutting:
    /wize-help                  Wizer routes you: `next` (single next action),
                                `status` (project snapshot), `mission` (a filled
                                mission contract for the executing persona).
    /wize-check                 Progress checklist for the demand in flight:
                                done (with evidence), in progress, what's left —
                                then resumes the interrupted work.
    /wize-update                Kit maintenance: hydrates a checkout with missing
                                skills, prepares the kit-bump branch locally, and
                                opens the PR after one push confirmation.
    /wize-grill                 Interview-to-understanding before any authoring step.
                                Also attacks or defends an idea on request.
    /wize-questionnaire         Questions for someone outside the conversation (client,
                                boss, specialist), ready to send and answer alone.
    /wize-handoff               One-page handoff to another conversation, agent or
                                person: checked state, next steps, what already failed.
    /wize-eli5                  Tailor explanations to the audience. For questions
                                like “Where is this rule enforced?”, mentoring mode
                                traces the code and shows how to check the tests.
    /wize-no-ai-slop            Writing hygiene for end-user-facing prose: removes
                                AI-slop patterns and filler while preserving the
                                writer's voice, and agent-written commit/PR text.
                                Detects slop on request.
    /wize-quick-dev             Shuri takes a small fix without the full ride.
    /wize-pre-pr-check          Run lint/format/build/unit tests locally before
                                opening a PR — fail fast, zero CI runner cost.
    /wize-correct-course        Re-plan when a gate fails or a loop stalls (auto-
                                triggered by the max-cycles guard; also manual).
    /wize-code-review           Adversarial peer review before Hawkeye's TEA gate
                                (4 layers: blind, edge case, subtraction, AC audit).
    /wize-subtract              Over-engineering-only review of a diff: ranked
                                delete-list (delete / stdlib / native / yagni /
                                shrink) + the net lines saved. Also a review layer.
    /wize-debt                  Harvest every deliberate `wize-debt:` shortcut
                                (ceiling + upgrade path) into one ledger, so a
                                deferral can't quietly become permanent.
    /wize-palito                Didactic explanation as a hand-drawn stick-figure page
                                (single offline HTML, optional mp4): concept, flow,
                                step by step, comparison, status panel.
    /wize-whiteboard            Several stick-figure explanations in one navigable
                                whiteboard (strips, side list, pan, zoom, arrows), plus
                                an optional entry page; reuses the wize-palito engine.
    /wize-pr-audit              Trust audit of a PR you did not write: untrusted-input
                                threat model, claim ledger, hostile-change gate before
                                executing, supply-chain/CI checks. Reports; never merges.
    /wize-party-mode            Wizer convenes multi-persona for hard calls.
```

> Use `/wize-help next` whenever you're unsure — it inspects `.wize/` and tells you the single next action.

---

## 🛡️ Security overlay — AI Pentester

When the **Wize Security** profile is installed, **Natasha Romanoff** (`wize-sec-red-teamer`, the red-teamer persona) runs a file-first pentest of your project and produces a stakeholder-ready report.

### How it works

1. **Authorize the target.** You declare allowed hosts/URLs in a signed `.wize/security/scope.md` (SHA-256 integrity). Anything outside the allowlist is **refused and audited** — the tool never touches a target you didn't authorize.
2. **Run the pipeline.**
   ```
   /wize-sec-pentest                 # passive by default (read-only checks)
   /wize-sec-pentest --active        # enables active exploit tooling (sqlmap, ffuf)
   ```
   It chains: **recon** (nmap) → **enumerate** (HTTP surface) → **SAST** (gitleaks secrets + osv-scanner/grype deps) → **DAST** (nuclei, nikto, sqlmap, ffuf) → **report**.
3. **Read the report.** `report.md` + a self-contained `report.html` (offline, WCAG 2.2 AA) with:
   - **Risk score 0–100** + executive **briefing** (what the risk means for the business),
   - findings classified by **CVSS v3.1** and **OWASP Top 10**, with redacted secrets,
   - **honest coverage** ("audit confidence" — what was and wasn't tested),
   - a **prioritized action plan** (P0/P1/P2).
4. **Plan the fix.** The scan emits `security-backlog.md` (remediation epics grouped by theme, traceable to findings) and prints the exact command to turn it into a sprint:
   ```
   /wize-create-epics-and-stories --from .wize/security/security-backlog.md
   ```

### Design guarantees

- **Zero runtime of its own** — Node built-ins only; no new npm dependency; the overlay never invokes a skill (it prints the command for you/the agent to run).
- **Data stays local** — reports and findings are written under `.wize/security/`, never uploaded anywhere.
- **Tools are detected, never auto-installed** — a preflight checks your toolchain and generates an OS-aware `install-pentest-tools.sh` (apt for nmap/nikto/sqlmap; GitHub releases for gitleaks/nuclei/ffuf/osv-scanner; official script for grype). Missing tools degrade a single check gracefully — the pipeline keeps going.
- **Default passive** — offensive tooling (sqlmap/ffuf) runs only with `--active`; dangerous flags (`--dump`, `--os-shell`) are vetoed by an allowlist regardless of input.

> ⚠️ **Dual-use tool.** Only test systems you own or are explicitly authorized to test.

---

## Output layout (in the target repo)

```
.wize/
├── config/             # project.toml, user.toml, tea.toml
├── planning/           # brief, research, ux/, prd, tech-vision, nfr-principles
├── solutioning/        # architecture, adrs, epics, stories
├── implementation/     # sprint-status, retrospective, tea/{gates}
├── knowledge/          # long-lived docs and references
├── security/           # scope.md, report.{md,html}, security-backlog.md (security overlay)
└── custom/             # agents/skills/workflows created by Agent Builder
```

---

## Worktrees & automatic updates

A new `git worktree` has no generated skills (they are gitignored). One command fixes it:

```bash
npx wize-dev-kit hydrate    # render this checkout from project.toml; writes no tracked file
```

- The `kit_version` pin in `.wize/config/project.toml` decides which kit renders the repo, for everyone.
- `/wize` reads the pin and hydrates a bare checkout without asking. `hooks install` (Claude Code, Cursor) and `hooks print` (Orca, Codex) do the same when a worktree is created. A weekly GitHub Action opens the bump PR.
- `update` prepares `chore/wize-kit-<version>` in a throwaway worktree. It never touches your checkout or the default branch; `--pr` pushes it and opens the PR. In an existing repo, run `npx wize-dev-kit@latest update --pr` once and merge.
- Opt out of registry checks with `WIZE_DISABLE_UPDATE_CHECK=1`.

Full guide: [`docs/WORKTREES.md`](docs/WORKTREES.md).

---

## CLI commands

```bash
npx wize-dev-kit install         # interactive setup
npx wize-dev-kit update          # prepare the kit-bump branch in a temp worktree (--pr, --check, --in-place)
npx wize-dev-kit update --pr     # also push the branch and open the PR
npx wize-dev-kit hydrate         # render a fresh checkout/worktree from the pin; never touches tracked files
npx wize-dev-kit hooks <install|print>  # opt-in automation: hydrate on worktree/session start, weekly bump PR
npx wize-dev-kit sync            # re-render IDE adapters after editing config
npx wize-dev-kit list            # list installed agents, skills and workflows
npx wize-dev-kit agent list      # list built-in + custom agents
npx wize-dev-kit agent create    # scaffold a new custom agent (validated + dry-run)
npx wize-dev-kit agent edit <code>  # override a built-in agent
npx wize-dev-kit workflow <create|list>  # scaffold or list custom workflows
npx wize-dev-kit doctor [--json] [--strict]  # diagnose kit / project / hydration / adapters / gates
npx wize-dev-kit validate        # structural checks on the kit assets
npx wize-dev-kit document-project [quick|initial_scan|full_rescan|deep_dive] [--resume] [--force] [--target <path>]
npx wize-dev-kit openbot export [--profiles a,b] [--lang pt-BR] [--out <dir>] [--for agentes-chat]  # zip of the team for OpenBot or agentes.chat
npx wize-dev-kit openbot sync [--dry-run] [--adopt]  # refresh agents already imported into OpenBot, in place
npx wize-dev-kit uninstall       # remove .wize/ (your code is left untouched)
npx wize-dev-kit help            # command reference
npx wize-dev-kit version         # print the installed kit version
npx wize-dev-kit version-check [--json] [--exit-code]  # pin, hydration and registry; names the next action (cached; at most ~1.5 s registry wait)
```

---

## Documentation

- [`ARCH.md`](ARCH.md) — full architecture: distribution, flows, layout, installer.
- [`ROSTER.md`](ROSTER.md) — personas with style, role, BMAD equivalences.
- [`AGENTS.md`](AGENTS.md) — the generated roster + operating context IDEs read at the repo root.
- [`DECISIONS.md`](DECISIONS.md) — decisions log.
- [`CHANGELOG.md`](CHANGELOG.md) — release history.
- [`docs/WORKTREES.md`](docs/WORKTREES.md) — worktrees, hydrate, hooks and the update flow.
- [`docs/BOTS.md`](docs/BOTS.md) — skills in a bot: import by link, agents by zip, Claude Code plugin.
- [`docs/harnesses/`](docs/harnesses/) — one doc per [supported harness](#supported-harnesses), in English + [pt-BR](README.pt-BR.md#harnesses-suportadas).
- [`integrations/orca-plugin/`](integrations/orca-plugin/) — the Orca plugin that installs the kit from a side panel ([Install from Orca](#install-from-orca)).

---

## Status

**v0.12.1 — beta.** The method never produces development estimates — no hours, points, or t-shirt sizes; a story is sized only by whether it fits a single PR. The full lifecycle (analysis → plan → solution → implementation) is wired with 10 agents and a structured skill library. Recent releases add **mission contracts** (`/wize-help mission`), **`wize-grill`** (interview-to-shared-understanding before any authoring step), **`wize-pre-pr-check`** (local lint/format/build/unit-test gate before opening a PR — zero CI runner cost), and **loop verification** in `wize-dev-story` (a self-checking implementation loop with a max-cycles guard that escalates to `wize-correct-course`). The `security-overlay` (AI Pentester) ships a complete pentest pipeline, a stakeholder report (risk score + briefing + AI action plan), and post-scan remediation planning — validated end-to-end against a real Laravel/PHP app. IDE adapters for Claude Code, Cursor, Windsurf, Codex, Continue, Kimi Code, Hermes, OpenCode, and Antigravity are regenerated automatically — [OpenCode](docs/harnesses/opencode.md) gets native `mode`/`agent`/`subtask` wiring, the deepest integration of the 10.

---

## Inspiration & credits

- [BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD) by Brian (BMad) Madison — agile AI lifecycle, agent personas, installer pattern, module system. Version 7.3 also informed the attack/defend mode and the session record of `/wize-grill`, and the current brainstorming, elicitation, adversarial review and party mode.
- [Skills](https://github.com/mattpocock/skills) by Matt Pocock (MIT) — grill-me: rounds over the open questions, facts looked up, the glossary written during the interview; also the reference for `/wize-handoff`, `/wize-questionnaire`, the red command in `/wize-investigate` and mistakes turned into checks in `/wize-retrospective`.
- [Whiteport Design Studio expansion](https://github.com/bmad-code-org/bmad-method-wds-expansion) — UX-first methodology, Norse pantheon (Saga, Freya), phase structure.
- [ELI5](https://github.com/dreambigou/eli5) by Andrew Ou — audience-calibrated explanations; the inspiration for `/wize-eli5`.
- [No AI Slop](https://github.com/petergyang/no-ai-slop) by Peter Yang — writing hygiene that removes AI-slop patterns without flattening the writer's voice; the inspiration for `/wize-no-ai-slop` (Peggy Carter & Mantis apply it to end-user-facing prose).
- [unslop](https://github.com/michaelshimeles/skills/tree/main/unslop) by Lauren Tan (MIT) — chatbot-artifact, actor-hiding and inline-header-list checks in `/wize-no-ai-slop`; ideas adapted, no text copied.
- [greploop](https://github.com/michaelshimeles/skills/tree/main/greploop) (MIT, Copyright 2026 Greptile AI) — the idea of a capped, head-SHA-tied loop over bot review feedback, now the "External reviewer feedback" section of `wize-code-review`; no code ported.
- [awesome-copilot's apple-appstore-reviewer](https://github.com/github/awesome-copilot/blob/main/skills/apple-appstore-reviewer/SKILL.md) — reviewer-mindset audit for App Store submission; the inspiration for `wize-app-store-review` (the app-overlay publication gate).
- [Ponytail](https://github.com/DietrichGebert/ponytail) by Dietrich Gebert — deletion-first review (`/wize-subtract`), the `wize-debt:` shortcut marker and its ledger, and the measured "less code" framing behind the retrospective's code accounting. The kit's reuse ladder shares its rungs.
- [akitaonrails's my-skills — pr-audit](https://github.com/akitaonrails/my-skills/tree/master/pr-audit) by Fabio Akita — untrusted-input PR threat model, claim ledger, and hostile-change gate before execution; the reference behind `wize-pr-audit`.
- Fonts bundled with `/wize-palito` and `/wize-whiteboard`, all under the [SIL Open Font License 1.1](https://openfontlicense.org) (license texts ship next to the files in `src/core-skills/wize-palito/assets/`): [Patrick Hand](https://github.com/googlefonts/patrickhand) by Patrick Wagesreiter (drawing lettering), [Instrument Serif](https://github.com/Instrument/instrument-serif) (titles), [Geist](https://github.com/vercel/geist-font) by Vercel (text) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) (labels).

Wize Development Kit is an **independent adaptation** — not affiliated with or endorsed by BMAD or WDS authors. Marvel persona names are used as creative references under nominative fair use.

---

## License

MIT — see [`LICENSE`](LICENSE).


---

## 🤖 Prerequisite for collaborating with AI agents

Before opening this repo in any agent (Claude Code, Cursor, Codex, Antigravity, OpenCode, Kimi, Qwen, …), install the Wize Dev Kit:

```bash
npx wize-dev-kit@latest install
```

Why:

- Injects the `/wize-*` skills (analyst, PM, architect, dev, TEA, orchestrator) that give the project lifecycle its structure.
- Creates/updates a brownfield baseline in `.wize/knowledge/document-project/` — the canonical source to consult before deciding on changes.
- Enables activity tracking in `.wize/implementation/` — every story, plan, and gate stays auditable.
- Standardizes languages and quality gates across agents via `.wize/config/`.

Without the kit, the agent works with no historical context, no gates, and no traceability. This holds for every AI agent used on the project.

For Claude Code: start with `/wize-help` for a diagnosis and the recommended next step.
