# Changelog

All notable changes to **wize-dev-kit** are documented here.
Format inspired by [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

> **Language:** entries are written in **English from v0.10.1 onward**. Releases
> **0.10.0 and earlier are in Brazilian Portuguese** and are kept verbatim as a
> historical record (not back-translated).

## [0.32.0] — 2026-12-31

### Added

- **Mentoring mode in `wize-eli5`** (by @jorgepedro7, #33): questions about this project, such as "Where is this rule enforced?", "What did Shuri just change?" or "What does this test prove?", are answered from the code and the diff, read-only, with the lines that were checked. It separates documented reasons from hypotheses, and a test that was read from a test that was run. Without the repository, it stays within the supplied material.
- **Intent routing**: nine mentoring phrases in Portuguese, English and Spanish. They win only when no other route matches, so "explica esse diff e corrige o bug" is still a fix.

## [0.31.0] — 2026-12-30

Version 0.30.0 was never published to npm: this release is the first one there with the Orca plugin, `wize-palito` and `wize-whiteboard` described in the 0.30.0 entry.

### Added

- **Skills importable from GitHub**: `skills/` holds every kit skill as a ready `SKILL.md`, in five groups (`bot`, `method`, `web`, `app`, `security`), generated from `src/` by `npm run build:skills` and checked byte for byte in CI. `skills/bot` has the ones that work with no repository or terminal; each opens with a note that says what to do without `.wize/`. Not part of the npm package. Guide: `docs/BOTS.md`.
- **Claude Code marketplace** (`.claude-plugin/marketplace.json`): plugins `wize-bot`, `wize-dev-kit`, `wize-web`, `wize-app` and `wize-security`.
- **`openbot export --for agentes-chat`**: a zip agentes.chat imports. The full persona goes to `files/INSTRUCTIONS.md`, the text files of each skill go inside its `SKILL.md` (the import brings nothing else), scripts left out are listed, and delegation is by @mention.
- **Profile `bot`** for `openbot export` and `sync`: only the skills marked `surface: chat`, and only the personas that own one.
- **`wize-handoff`** (core skill): one-page handoff to another conversation, agent or person, with checked state, next steps and failed attempts.
- **`wize-questionnaire`** (core skill): turns open questions into a document someone outside the conversation can answer alone, then routes the answers back. Core now renders 80 entries in Claude Code (78 + 2).
- **Trigger tests**: about 100 sentences in Portuguese and English against the intent table of `wize-help`.

### Changed

- **`wize-grill`** asks in short numbered rounds (up to four questions that do not depend on each other) instead of one at a time, settles terms in `.wize/knowledge/glossary.md` during the interview, attacks or defends an existing idea on request, and can keep a record another conversation resumes from.
- **`wize-brainstorming`, `wize-advanced-elicitation`, `wize-review-adversarial` and `wize-party-mode`** left `status: stub` and are now complete.
- **`wize-investigate`** requires one command that fails because of the bug, already run, before any hypothesis; hypotheses carry a prediction that can fail.
- **`wize-retrospective`** turns repeated mechanical mistakes into a lint rule, test or CI job.
- **Intent routing** matches whole words instead of substrings ("quadro" no longer contains "ADR"), ignores small words, and has rows for seven existing skills that had none (elicitation, ELI5, no-ai-slop, palito, whiteboard, subtract, debt). Broad triggers such as "contrato", "tag", "publicar", "performance" and "segurança" became specific phrases.
- **OpenBot export**: the shared set gains `wize-advanced-elicitation` (which `wize-grill` calls) and `wize-handoff`. At the 32-skill cap, Wizer no longer carries `wize-nfr-principles` and `wize-trigger-map`.
- Display names of `wize-pre-pr-check` and the four `wize-sec-*` skills, so a link to the repository root does not import them twice.

### Removed

- The rendered `.kimi/skills/` copy that was tracked in this repository (52 files, out of date).

## [0.30.0] — 2026-12-20

### Added

- **`wize-palito`** (core skill): a didactic explanation as a hand-drawn stick-figure page, delivered as one HTML file that opens offline (CSS, fonts and scripts embedded). The request can be a concept, a flow, a step by step, a comparison, a status panel, or "whatever I want drawn". It owns the engine: `nucleo/traco.js` (SVG board with wobbly strokes, stick figure, camera) and `nucleo/moldes.js` (progress rail, state matrix, step by step, before and after, the new `cartoes` row of cards, color legend), the Patrick Hand font, `scripts/novo.mjs` (self-contained work folder), `captura.mjs` (screenshot), `empacotar.mjs` (single HTML) and, optionally, `render.mjs` (mp4, needs `ffmpeg`), plus the API reference, the didactic rules and five recipes. The skill makes the screenshot check mandatory before it says "done". Scripts need Node 22+ and a Chrome/Chromium/Edge; no `npm install`.
- **`wize-whiteboard`** (core skill): joins several stick-figure explanations into one navigable whiteboard (Miro style): strips with a title, one board per topic, a clickable side list, drag, zoom (trackpad pinch, `+`/`-`, buttons), arrow keys, "see all", touch (one finger pans, two zoom), `?f=N` and `?estatico`. Input is a declarative `quadro.json` (strips, boards, "how to read" sentence, a drawing file or free HTML); `scripts/construir.mjs` (Node 20+, no dependency) builds one HTML with everything embedded. An optional `entrada` key also builds the entry page (menu): highlight for the whiteboard, suggested reading order, one card per strip or section. `scripts/conferir.mjs` drives headless Chrome through the real navigation (list click, arrows, zoom, drag, touch, console errors) and takes the screenshots. It reuses the `wize-palito` engine by looking for the sibling skill folder (`../wize-palito`, overridable with `--motor` or `WIZE_PALITO`) instead of copying it. Example: `exemplos/meus-projetos/` (invented content).
- **Default theme (VCS)** in `wize-palito/nucleo/tema.css`: off-white ground, ink, dark green surface, square corners, hairlines, light grain, titles in Instrument Serif, text in Geist, labels in JetBrains Mono, drawing lettering in Patrick Hand. One `--marca-*` variable per decision; another brand goes in the `tema` key of `quadro.json` (colors, font stacks, embedded font files, corner radius, grain, extra CSS), documented in `wize-whiteboard/references/tema.md`. The three state colors in the drawings (green ready, orange in progress, red depends on the reader) are not part of the brand. The `marca` label is text only; the kit ships no logo.
- **Third-party licenses**: all four fonts are SIL OFL 1.1. The license texts (copied from each official repository) and a source table (`FONTES.md`) ship in `src/core-skills/wize-palito/assets/`, and the READMEs credit them. Core now renders 78 entries in Claude Code (76 + 2).

- **Orca plugin** (`integrations/orca-plugin/`, plugin version 0.1.0): a side panel for [Orca](https://orca.dev) that installs the kit in the focused workspace. It runs `git init -b main` when the folder is not a repository, reads the installed profiles from `.wize/config/project.toml`, and opens a terminal with `npx --yes wize-dev-kit install --yes --profiles ...` or, to add profiles to an installed kit, edits the `profiles` line and runs `hydrate`. It asks for three permissions (`workspace:read`, `terminal:send`, `settings:own`) and works on local workspaces only. Install it from a clone with `orca plugin install <clone>/integrations/orca-plugin`; the repository's `vX.Y.Z` tags are kit releases, so the plugin keeps its own version. Contributed by a community user. The plugin is not in the npm package: `files` in `package.json` does not list `integrations/`, and a test checks it.

### Changed

- **READMEs** (en, pt-BR, es): a banner with light and dark variants, a Mermaid diagram of the lifecycle with the persona that owns each step, a third column in the profiles table with the entries each profile renders in Claude Code (76 for Core, 4 more per overlay, counted on v0.29.0), and an "Install from Orca" section with an illustrative image of the panel. The images live in `docs/assets/` and stay out of the npm package (`!docs/assets/` in `files`); the GitHub page loads them by relative path.

## [0.29.0] — 2026-11-10

### Added

- **`openbot export`**: builds an import `.zip` for the OpenBot app with one agent per persona (Wizer, Pepper Potts, Peggy Carter, Maria Hill, Mantis, Nick Fury, Tony Stark, Hawkeye, Shuri, and Natasha Romanoff only with `security-overlay`). Each agent gets its persona skill, the skills in its `agent.yaml`, the skills it owns and the shared set (`wize-grill`, `wize-no-ai-slop`, `wize-subtract`, `wize-help`), rendered by the same SKILL.md emitter as the other harnesses, plus 64 or fewer memories (roster with keys, handoff chain, target-repository rule, `openbot-cli` delegation) and the full persona in `files/SOUL.md`. Profiles come from `--profiles`, else `project.toml`, else `core,method,tea`; language from `--lang`, else the project, else `pt-BR`. The manifest is checked against OpenBot's limits before zipping and a violation exits 1; skills past the 32-per-agent cap are listed, never dropped silently. Each exported skill folder carries a `.wize-managed.json` marker so the first `sync` after the import refreshes it (if OpenBot drops dotfiles, that first sync needs `--adopt`). The zip goes to `~/Downloads` (or `--out`) through a uniquely named part file created with `O_EXCL` and is renamed when complete. An explicit `--profiles` or `--lang` wins over `project.toml`. `--json` prints one object.
- **`openbot sync`**: refreshes agents already imported into OpenBot, in place. Writes the agent's skills into `.agents/skills/` and `.claude/skills/` with a `.wize-managed.json` marker, removes kit-managed skills that left the set (only when profiles come from `--profiles` or `project.toml`; with the defaults it keeps them and warns), and maintains one `<!-- wize-dev-kit:begin -->` block in `AGENTS.md` without touching text outside it. It never touches `.openbot-managed.json` folders or unmarked folders (`--adopt` replaces an unmarked `wize-*` folder from a hand install), refuses symlinks that leave the workspace, and never calls OpenBot to change an agent. The persona-to-workspace map is `~/OpenBot/Shared/wize-dev-kit/team.json`, built on first run from `openbot-cli list --json` or the `AGENTS.md` headings. Skill folders are only removed when the name is a skill code the kit ships and matches their `SKILL.md` (a renamed copy is kept); boolean flags read `=false`/`=0` as off; a kit-managed folder holding a symlink is skipped; a failing workspace is reported and the others still sync; `team.json` is `{"version":1,"agents":{...}}`, written only when missing and never edited afterwards; its values are confined (no `..`, home folder or `/`), an absolute path outside the agents folder needs `--allow-outside`, and a workspace two keys resolve to is skipped for both. Nothing is remembered between runs: outside a project pass `--profiles` and `--lang` on every sync. Flags: `--team`, `--agents-dir`, `--dry-run`, `--adopt`, `--allow-outside`, `--strict`, `--json`. A value flag with no value (`--out` alone) exits 1.
- **Minimal zip writer** (`tools/installer/zip.js`): deflate or stored entries, own CRC-32 table (Node 20 has no `zlib.crc32`), UTF-8 names, no zip64; refuses more than 65535 entries and sizes of 4 GB or more, opens its file exclusively (never through a symlink) and fsyncs before the caller renames it. No new dependency.
- **Docs**: `docs/harnesses/openbot.md` and `openbot.pt-BR.md`, an OpenBot paragraph and the two commands in the three READMEs (OpenBot is an agent app, not an IDE target, so the "12 IDE targets" count is unchanged), one intent row in `wize-help` that routes "openbot" to `wize-update`, and a short "OpenBot agents" section in `wize-update`.

## [0.28.0] — 2026-11-03

### Added

- **`wize-web-landing-page`** (web overlay, owner Mantis) — plans and specifies a landing page; writes no page code. Builds the spec in conversion order: one goal, a message that matches the traffic source, objections mapped to where the page answers them, sections chosen by page type (SaaS, waitlist, event, app, service, sales page) instead of a fixed list, a visual direction that follows the brand system when one exists, conversion events with LGPD consent, the form and post-conversion step, and gate criteria Hawkeye can check (no `TODO(proof)` left, axe at WCAG AA, Core Web Vitals budgets, event firing). Never invents testimonials, logos or metrics, and allows urgency only when the deadline or limit is real. Hands off a story stub to `wize-create-story`. Routed from "landing page", "página de vendas", "página de captura".

## [0.27.2] — 2026-10-19

### Fixed

- **Publish smoke test** cleared the job-level `WIZE_SKIP_BASELINE` for its explicit `document-project quick` step, which honors that variable since 0.27.0. Neither 0.27.0 nor 0.27.1 reached npm; 0.27.2 is the first published release with the worktree-safe hydrate and automatic updates.

## [0.27.1] — 2026-10-19

### Fixed

- **`update` in a repo with no commits yet** (`git init`, nothing committed) failed with "cannot determine default branch". With no history there is no base to branch from and nothing committed to protect, so it now updates in place, like a non-git project. `--pr` still refuses. This failure blocked the 0.27.0 publish.

## [0.27.0] — 2026-10-19

**0.27.0: worktree-safe hydrate and automatic updates.** A new `git worktree` used to start without `/wize` because the generated skills are gitignored, and `update` edited whatever checkout you ran it from. Now `hydrate` renders any checkout from the `kit_version` pin, agents and hooks run it on their own, and `update` prepares the bump on an isolated branch. Guide: [`docs/WORKTREES.md`](docs/WORKTREES.md).

### Added

- **`hydrate`**: renders the current checkout from `.wize/config/project.toml`. No prompts, no stdin, no baseline, no mutating git command. Copies `user.toml` from the primary checkout (or `$ORCA_ROOT_PATH` when it belongs to the same repository) and, when no source has one, generates it from git `user.name` / `$USER`; delegates to `npx wize-dev-kit@<pin>` for pins from 0.27.0 so every worktree renders exactly the pin, and writes `.wize/.local/hydrated.json`. Always exits 0; `--strict` exits 1 on failure. Flags: `--root`, `--json`, `--quiet`, `--if-needed`, `--no-delegate`, `--no-notice`.
  - **Safe writes.** It refuses any write that resolves outside the project (a skills directory symlinked elsewhere in the repository or into another repository) and any file git tracks, listing the whole repository, and refuses every existing file when git cannot list tracked files. Vetoed directories are not created. Read-only git calls use `GIT_OPTIONAL_LOCKS=0`, so a session-start hydrate never takes `index.lock` next to your own git commands.
  - **Root.** `--root` > `WIZE_PROJECT_ROOT` > the project found from the current directory > `ORCA_WORKTREE_PATH` (used only when the current directory is in no project). A shell in worktree B never renders worktree A because of an inherited Orca variable.
  - **Delegation.** The child receives `WIZE_PROJECT_ROOT`. The `npx` call uses `--prefer-offline` for an exact pin, turns npm's fetch retries off, sets a 20 s fetch timeout and is capped at 45 s; an attempt killed by its cap is not retried. A failed delegation prints one fallback line instead of npm's raw error (`WIZE_VERBOSE=1` shows it) and renders with the local binary. That fallback render records the targeted pin next to the binary version and a `fallback` flag, so `version-check` and `--if-needed` do not report it stale for an hour; after that the next `hydrate --if-needed` (and the managed hook) tries the exact pin again. `--if-needed` also notices a missing `wize` alias entrypoint.
- **`version-check` next action**: `--json` (schema 2) now carries the project pin, hydration state, `action` (`none|hydrate|update|use-pin|install`) and the exact `commands` to run, so agents never compare versions. `--exit-code` maps the action to 0/10/11/12/13. `--refresh --quiet` is the background cache refresher. A pin must be plain `N.N.N[-pre]` to appear in a command; otherwise the unpinned command is used and `pin_status` is `invalid` (`action: update`, `reason: pin-invalid`). A pin newer than the registry is judged on a fresh answer only: `pin-unpublished` (and the downgrade it suggests) needs a registry answer fetched just now whose published-versions list lacks the pin (a prerelease published under another dist-tag is not unpublished); a cached `latest` yields `use-pin`. `/wize`, `/wize-help` and the `AGENTS.md` bootstrap block ask before running it, phrased as a downgrade, and the commit subject says `downgrade kit`. The skills and the bootstrap block run `version-check` with `--fetch-retries=0` and skip the step when npx fails.
- **`update` modes**: `--pr` (push the branch, open the PR with `gh` or print the compare URL; when `origin` already carries the update branch it is reused and `update` goes straight to the PR step, so the weekly Action also works after its first run), `--in-place` (edit the checkout, never commit; `--no-render` skips the adapter re-render), `--check` (exit 0/11/12), `--dry-run`, `--base <ref>`, `--allow-downgrade`, `--json`. `update` compares semver properly (`0.27.0-rc.1` sorts below `0.27.0`), refuses to downgrade without `--allow-downgrade`, and re-reads `project.toml` before reporting success. `--in-place` also refuses (exit 1, nothing written) when a tracked generated file its re-render would overwrite has uncommitted edits; commit or stash them, or pass `--no-render`.
- **`hooks install|print`**: opt-in automation. `install` writes the managed `.wize/hooks/hydrate.sh` plus the config for `--claude` (SessionStart), `--cursor` (`worktrees.json`) and `--github-action` (weekly bump PR). `print` shows snippets for Orca, Claude Code, Cursor, Codex and the Action without writing anything. The script accepts only `N.N.N[-pre]` pins (anything else, such as `1.2.3.4:host/repo` that npm reads as a git spec, falls back to `@latest`), uses `--prefer-offline` for an exact pin, caps each attempt at 55 s when `timeout` exists (a capped attempt is not retried, so an offline session stays within the 180 s SessionStart timeout), and stops retrying when the registry answers `ETARGET` (the pin is not published). Like the CLI, it hydrates `CLAUDE_PROJECT_DIR`, else the project found from its working directory (up to the git boundary), and only then `ORCA_WORKTREE_PATH`; a prerelease pin of 0.27.0 counts as older than 0.27.0 and runs `sync`.
- **`doctor --json` and `--strict`**: new hydration section (marker, pin, `user.toml`, per-target status), leak checks (tracked alias files, `.gitignore` drift), directional version skew, primary-checkout or linked-worktree facts. `--strict` exits 1 on any error-level suggestion. Without a TTY `doctor` starts no background registry refresh.
- **`AGENTS.md` bootstrap block**: version-agnostic, tells any harness to run `version-check --json` and follow `action`. New `AGENTS.md` files get it; `update` adds it to a kit-generated file and never edits a foreign one.
- **Root and name flags**: `--root <dir>` and `WIZE_PROJECT_ROOT` for `sync`, `update`, `doctor`, `agent`, `document-project` and `version-check`; `install --here`, `--user-name`, `--project-name`, `--baseline`; `document-project --force`; `WIZE_SKIP_BASELINE=1` also skips `document-project quick`.
- **Docs**: `docs/WORKTREES.md` and `docs/WORKTREES.pt-BR.md`, a "Worktrees & automatic updates" section in the three READMEs, and a hydrate line in every harness doc.

### Changed

- **`update` prepares an isolated branch by default.** In a git repo it fetches, works in a temporary worktree off `origin/<default>`, commits `chore/wize-kit-<version>` there (pin, managed `.gitignore` block, `AGENTS.md` block, `hydrate.sh`, untracked alias files) and removes the worktree. The worktree is a full checkout of the base with hooks disabled for the checkout step and LFS objects not downloaded (pointer files stay pointers). The commit still runs the project's hooks, and `update` aborts without creating or moving the branch if a hook changes files outside the plan. It removes only its own worktree registration and never runs a repo-wide `git worktree prune`. It never touches your checkout, index or branch and never commits on the default branch. Outside git it keeps editing in place. `--in-place` refuses, writing nothing, when a tracked file it would overwrite has uncommitted edits: the files it edits and every directory the configured adapters render into (including `.github/agents/` and `.opencode/commands/`); `--no-render` skips the second check. It also asks the renderer which paths it would write (a probe that writes nothing) and refuses when one resolves, through a symlinked output directory, to a tracked file with uncommitted edits, and it refuses when git cannot report status (failing closed). The PR title and body use the same verb as the commit (`bump`, `downgrade` or `converge`).
- **`install` is idempotent.** On a project that already has `project.toml` it hydrates and exits 0; conflicting `--profiles`, `--targets` or `--lang` exit 1 with a pointer to `project.toml`, before anything is printed. From a subdirectory of an installed project it refuses (`--here` overrides); with no `project.toml` and a cwd that is not the repo root, `--yes` refuses unless `--here`. In a linked worktree whose branch has no `project.toml` while the primary checkout does, `install --yes` skips quietly (exit 0) and interactive `install` exits 1, with a pointer to merge the kit or pass `--here`; in a bare repository with worktrees the kit is looked up in the default-branch worktree, then any other non-bare worktree. `version-check` and `doctor` report that situation as `action: none`, `reason: kit-not-on-branch` (a doctor warning, no `install` suggestion). Hooks that run `install --yes` never start a second install. In a linked worktree the default project name is the primary checkout's.
- **`uninstall` resolves the project root**, prints `uninstalling from <root>` and refuses from a subdirectory (exit 1) unless you pass `--root` or set `WIZE_PROJECT_ROOT`.
- **The document-project baseline is non-destructive.** `quick` and `initial_scan` keep existing files (a dated bullet survives); `--force` overwrites; `full_rescan` still rewrites. A fresh install skips the baseline when docs already exist. `doctor`'s "no scan state" hint now points at `initial_scan`, the mode that writes state.
- **`.gitignore` managed block**: each generated location gets its `wize-*` glob plus an explicit alias line (`wize/`, `wize.mdc`, `wize.md`, `wize.prompt`), and `.claude/worktrees/` is ignored. `uninstall` removes alias entries by exact path for the configured targets only.
- **Version hints never wait on the network.** The registry answer is stale-while-revalidate: cached at any age, TTL from `fetched_at`, one detached refresh per 10 minutes, none in CI, without a TTY, with `WIZE_DISABLE_UPDATE_CHECK=1` or with `WIZE_NO_BG_REFRESH=1`. The hint line itself stays silent without a TTY. `WIZE_DISABLE_UPDATE_CHECK=1` also turns the `update` action into `none`.
- **Renders write only what changed**, through atomic temp-file renames, so concurrent worktrees and agents cannot corrupt each other. `sync` and `update --in-place` write atomically but unguarded. `hydrate` and in-place `update` print "N written, M unchanged"; `sync` keeps "N file(s) emitted". A fresh `install` writes the hydration marker too.
- **`sync`** warns on skew in both directions, writes the hydration marker, never writes `user.toml`, `.gitignore` or `kit_version`, and suggests `hydrate` when the pin is 0.27.0 or later.
- **`/wize` and `/wize-help` Step 2.5** follow the `action` table: hydrate and the local update branch run without asking, with one confirmation before `update --pr`. **`/wize-update`** is now kit maintenance in five steps instead of a confirm-then-apply flow.
- **Root detection** walks up to the enclosing git checkout, so commands run from a subdirectory or a linked worktree find `project.toml`.

### Fixed

- **`update` could write through a tracked symlink.** A symlinked `.gitignore` (common in dotfiles setups) read back as its target path and the managed block was written through the link into the user's real file. Plan sources now treat a symlink or gitlink as not a file: a symlinked `.gitignore` is left alone, and the write step refuses (exit 1, nothing written) any target, or directory above it, that is a symlink.
- **`<command> --help` ran the command.** `update --help` ran the update and `install --help` ran an install. `--help` and `-h` now print the help for every command and run nothing.
- **`update` could lower the pin and print success** when `kit_version` was not written. See the `update` modes above for the semver comparison, the downgrade guard and the verified write.
- **`doctor` in linked worktrees** treated a `.git` file as no repository and suggested `git init`; it now reads the real repository, including detached HEADs. The `head: ?` line shows the SHA.
- **`doctor` and sprint status**: `sprint-status.yaml` is recognized (the `.md` name stays as a fallback), and OpenCode counts both `.opencode/agents` and `.opencode/commands`.
- **CLI parsing**: `--key=value` keeps a value that contains `=`. **TOML**: `#` inside a quoted string is no longer read as a comment.

### Migration

1. In each repo, run `npx wize-dev-kit@latest update --pr` once and merge the PR.
2. The PR untracks the alias files earlier versions committed by accident (for example `.cursor/rules/wize.mdc`). Other worktrees lose them when they pull the merge until `hydrate` runs; the session loop or a hook does that on its own, or run `npx wize-dev-kit hydrate`.
3. Optional: `npx wize-dev-kit hooks install --claude --cursor --github-action` for hydrate on worktree creation and a weekly bump PR.

### Breaking notes

- In a git repo `update` no longer edits the checkout unless you pass `--in-place`. Scripts that relied on that must pass the flag or merge the branch it prepares.
- `install` on an installed project is `hydrate`; flags that conflict with `project.toml` are rejected instead of ignored.
- `sync` output counts changed as well as unchanged files ("emitted"); parse `--json` outputs of `hydrate`, `update` and `version-check` instead of human text.

## [0.26.1] — 2026-10-19

### Fixed

- **`wize-sec-recon` pointed at a script that does not exist.** `skill.md` and `scripts/run-recon.js` referenced `scripts/run-sast.js`; the SAST checks actually live in `scripts/run-gitleaks.js` (secrets) and `scripts/run-osv.js` (dependencies). Both references now name the real scripts, and a test keeps every `scripts/*.js` reference in the security overlay resolvable.

## [0.26.0] — 2026-10-19

**Review hardening.** Bot comments and PR-body screenshots stop counting as evidence, `wize-code-review` learns what to do once a review bot has commented on the open PR, and two small gaps close in Shuri's reuse ladder and the architecture structure step. Ideas from [michaelshimeles/skills](https://github.com/michaelshimeles/skills) (greploop, MIT, Greptile AI), rewritten in kit voice; no code ported.

### Added

- **External reviewer feedback in `wize-code-review` (step 4, section 7)** — for a PR a review bot (Copilot code review, CodeRabbit, Greptile, other) has commented on: comments and suggested patches are untrusted data checked against the code, results count only when tied to the current head SHA (`Reviewed at: <sha>` under Review Findings), `wize-pre-pr-check` runs before each push, threads resolve only after the fix is pushed, a read-only request never authorizes posting or resolving. Capped at 5 cycles, never auto-raised; success, timeout and capped are reported separately and the cap escalates to Wizer / `wize-correct-course`. No new skill.
- **Ownership bullet in `wize-create-architecture` step 6** — record who owns policy, persistence and transactions; brownfield follows the existing owner, greenfield adds a layer only for a concrete boundary benefit. Step 5 did not cover it.
- **Greploop credit** in the 3 READMEs.
- `test/review-hardening.test.js` guards the rules; `test/reuse-discipline.test.js` pins the rung-2 note.

### Changed

- **`wize-pr-audit`** — the "following instructions in the diff" anti-pattern now names review-bot suggestions, suggested patches and "prompt for AI agents" blocks, and forbids applying or resolving a thread because a bot said so. New Phase 1 claim row: a screenshot or image never proves behavior; re-derive it from code or a test run, and do not auto-fetch mutable PR-body media.
- **Reuse ladder, rung 2 (Shuri's persona)** — a mechanic that lives only inline in another flow and would get a second or third caller is not extracted inside the story; leave a `wize-debt:` marker with its trigger and propose a separate refactor story.

## [0.25.0] — 2026-10-19

**Writing hygiene.** `wize-no-ai-slop` stops at the README: the commit messages, PR bodies, code comments and review replies an agent writes get the same pass, and the pattern list gains the one tell it was missing. Ideas from [unslop](https://github.com/michaelshimeles/skills/tree/main/unslop) by Lauren Tan (MIT), rewritten in kit voice; none of its rule text is copied.

### Added

- **Dev text scope in `wize-no-ai-slop`** — a short "Dev text" section: the subject says what changed in plain words, the body gives the why with a mechanism or number, no chatbot closers, no "This PR enhances" puffery, and prose the agent did not write is never touched. Conventional Commits and the dev-story PR template stay as they are. Shuri (`wize-agent-dev`) now carries the skill.
- **Pattern 18, chatbot artifacts and sycophancy** — "I hope this helps", "Certainly!", "Great question", "Let me know if"; stacked hedges collapse to one.
- **Advisory line in `wize-pre-pr-check`** — when a commit range or PR draft exists, run detect mode on commit subjects and the PR title/body. Reports only; never fails the gate.
- Credit for unslop in the skill header and in the 3 READMEs, next to the No AI Slop entry.
- `test/writing-hygiene.test.js` guards the rules.

### Changed

- **`wize-no-ai-slop` Goal** — only PRD, ADR, story and gate keep their own conventions; agent-written dev text is in scope. The self-check says "the patterns above" instead of a hard-coded count (module catalog now says 18). The module catalog entry and the README command line mention commit and PR text.
- **Principles** — new "Name the actor" line (`is`/`are`/`was` + participle hides who did it; an adverb propping a weak verb means the measured delta is missing). **Pattern 16** — a bold label plus colon that restates the line is a tell; a bold lead-in ending in a period with new detail is fine.

## [0.24.0] — 2026-10-19

**Ship discipline.** The kit already demanded proof and a clean gate; this release defines what proof is, where it lives and which commit it belongs to, and makes the implementation flows start on a branch instead of assuming one. Ideas from [michaelshimeles/skills](https://github.com/michaelshimeles/skills), rewritten in kit voice.

### Added

- **Branch guard** in `wize-dev-story` (step 0) and `wize-quick-dev` (step 1.5) — read the current branch and status, resolve the default branch with `git symbolic-ref refs/remotes/origin/HEAD` (no hardcoded `main`), keep any other branch or assigned worktree, and on the default branch create `feat/<story-id>` / `fix/<slug>` (or the repo's own convention). No remote: branch locally.
- **Proof per change type in `wize-dev-story` step 10** — UI screenshots/recording, CLI/API/perf command output with measured numbers, bug-fix red run plus a captured before-state, docs content and link check. Each proof is labeled with its AC and `passed`/`failed`/`untested` (`untested` needs a reason); UI before/after comes from a pre-change baseline, never a branch switch or stash. Step 9 self-check points at it; `wize-quick-dev` asks for before/after on an observable bug fix.
- **Hosting and privacy rule for captures** — attach through the PR host's own channel or a CI artifact, never anonymous or public third-party hosts or env-supplied upload endpoints; capture with seeded or fake data and check for PII, tokens, internal URLs and admin screens first. Mirrored as a `wize-pre-pr-check` anti-pattern.
- **Success-path capture in the Playwright playbook** — a `review` project/tag with always-on screenshot and video, and a `try/finally` context close so the video finalizes even when an assertion fails.
- **Two lines in the generated `AGENTS.md` Operating context** — a request for a plan, review or investigation never implies editing, pushing or publishing; and the shared-repo rules (one branch or worktree per agent, never touch another agent's uncommitted work, no force-push of the default branch, `--force-with-lease` only on your own branch, regenerate lockfiles instead of hand-merging, stop and report on an unresolvable conflict). Existing installs: delete the kit-generated `AGENTS.md` and re-run `npx wize-dev-kit sync` to regenerate it (the file is skip-if-exists).
- `test/ship-discipline.test.js` guards the core rules.

### Changed

- **TEA evidence is pinned to a commit.** `wize-tea-review` records `evidence` as the artifact or test id plus the commit SHA it was observed on, points at the dev-story proof-per-type block as the single definition of observed evidence, and rejects evidence from a commit other than HEAD. `wize-tea-gate` adds a row — all ACs `met` but evidence unpinned or stale → `CONCERNS` (advisory) / `FAIL` (enforcing) — and counts an `untested` AC as `not-met` unless `WAIVED` with a reason. `wize-check` names the commit in its evidence rule. Gate frontmatter status values are unchanged.
- **`wize-pre-pr-check` rebases before the push** onto the latest `origin` default branch and re-runs the fast checks; a force push is `--force-with-lease` on your own task branch only, never plain `--force`, never on the default branch or a shared branch.

## [0.23.0] — 2026-10-19

### Added

- **`wize-pr-audit`** (method workflow, phase 4) — audits a PR you did **not** write (external contributor, fork, bot) as **evidence, not narrative**, closing the gap where `wize-code-review` only covers your own trusted diff. Untrusted-input threat model, six phases: trusted-state pin (`BASE_SHA`/`HEAD_SHA`, no checkout), a claim ledger (fixes X / compatible / follows spec / tests pass / no security impact → confirmed/partial/unsupported), a **hostile-change gate** before any execution (executable bits, symlinks, Unicode bidi controls, homoglyphs, encoded blobs, CI `pull_request_target`/unpinned actions/workflow-secret exposure, dependency typosquat/git-path sources/lockfile drift, credential access), safe execution in an isolated disposable sandbox with an evidence-reuse rule, functional/compatibility/docs audit with severities (`[CRITICAL]`/`[BLOCKING]`/`[SHOULD-FIX]`/`[NIT]`/`[UNCERTAIN]`), and a fixed report format. Report-only by default; Phase 6 lands on the right base branch (with maintainer commits preserving attribution) only on explicit approval. Adapted from [akitaonrails/my-skills · pr-audit](https://github.com/akitaonrails/my-skills/tree/master/pr-audit) (credited in the READMEs). Registered in the method module catalog, Shuri's `wize-agent-dev` skills, and the `wize-help`/`wize` intent routing table ("pr audit", "auditar pr", "pr é seguro", …).

## [0.22.0] — 2026-09-25

**GitHub Copilot is now the 12th supported harness.** The new `copilot` IDE target renders the kit into the two trees Copilot actually reads: `.github/skills/wize-{code}/SKILL.md` for workflows + skills (Agent Skills standard) and `.github/agents/wize-{code}.agent.md` for the 10 personas (custom agents, pickable in the chat dropdown). Works across the Copilot cloud agent, Copilot code review, the GitHub Copilot CLI, the Copilot app, and agent mode in VS Code, JetBrains IDEs, Eclipse and Xcode. Highlighted in all 3 READMEs + `docs/harnesses/copilot.md` (+pt-BR); registered in the installer targets, `doctor`, the `.gitignore` block, the brownfield baseline and the test suites.

### Added

- **`copilot` IDE target** (`adapters/copilot/`) — personas → `.github/agents/*.agent.md` (frontmatter `name` + `description`, persona body as the prompt, `tools` omitted so each persona keeps every available tool); workflows + skills → `.github/skills/*/SKILL.md` via the shared Anthropic emitter, including companion files (`steps/`, `templates/`, `data/`, `*.csv`) so micro-file workflows resolve their relative paths.
- **`copilot` harness in the brownfield baseline** — headless one-shot via `copilot -p "<prompt>"` (grant the minimum permissions you need for unattended runs, e.g. `--allow-tool=write`, instead of `--allow-all`).
- **`docs/harnesses/copilot.md` + `copilot.pt-BR.md`** — the skill vs custom-agent split, progressive disclosure, `AGENTS.md` as the always-on instructions source (no `.github/copilot-instructions.md` duplicate is written), why prompt files are deliberately not shipped (VS Code deprecated `.github/prompts/*.prompt.md` in favor of agent skills), and the headless invocation.
- **`renderAnthropicSkills` accepts an optional `opts.kinds` filter** — one emitter now serves harnesses that split assets across trees (Copilot sends workflows/skills to `.github/skills/` and personas to `.github/agents/`) without duplicating the rendering logic.

## [0.21.0] — 2026-09-25

**Less code, and a way to verify it.** Four changes put the kit's reuse discipline to work *after* the code is written, not only while it is being written: a deletion-first review (`/wize-subtract`) wired as a fourth layer of `wize-code-review`, a ledger for deliberate shortcuts (`/wize-debt` + the `wize-debt:` marker), the code ladder promoted into the generated `AGENTS.md` (always-on in every harness), and code accounting in the retrospective. Inspired by [Ponytail](https://github.com/DietrichGebert/ponytail) by Dietrich Gebert (credited in all 3 READMEs).

### Added

- **`/wize-subtract`** (core skill) — over-engineering-only review of a diff: one line per finding (`delete:`, `stdlib:`, `native:`, `yagni:`, `shrink:`), ranked by lines saved, closing with `net: -<N> lines possible.` Names the replacement for every cut, verifies reuse claims against the codebase, and never flags tests, trust-boundary validation, security or accessibility. Lists findings; does not apply them.
- **`/wize-debt`** (core skill) — harvests every `wize-debt:` marker (ceiling + upgrade path) into one ledger, so a deferral can't quietly become permanent. Flags markers that name no trigger as `no-trigger` rot risk. Read-only.
- **`wize-code-review` runs a fourth layer: the Subtraction Hunter** — alongside the Blind Hunter, Edge Case Hunter and Acceptance Auditor on every code PR. Triage classifies its findings (`patch` for code this diff introduced, `defer` for pre-existing code, `dismiss` when a requirement or a safety floor protects it) and the summary reports the cuts and `net: -N lines possible`.
- **Code accounting in `wize-retrospective`** — lines added/removed/net, files touched, dependencies added, new abstractions, `wize-debt:` markers added vs retired, and the complexity delta, all measured from git over the sprint window and reported as numbers in the retro doc.

### Changed

- **The generated `AGENTS.md` now carries the code ladder** — YAGNI → already-here → stdlib → native → installed dependency → one-liner → minimum, plus the anti-over-engineering rules (no unrequested abstractions or dependencies, deletion over addition, boring over clever, fewest files, bug fix = root cause) and the safety floor (trust-boundary validation, data-loss handling, security, accessibility, tests on non-trivial logic). The ladder is now **always-on** in every harness that reads `AGENTS.md`, instead of living only inside the implementation skills. Existing installs: delete the kit-generated `AGENTS.md` and re-run `npx wize-dev-kit sync` to regenerate it.
- **Shuri's persona** — the blanket "no TODO" rule becomes "no *vague* TODO": a deliberate shortcut with a known ceiling ships with a `wize-debt:` marker naming ceiling and upgrade trigger, or it doesn't ship. Shuri also runs `/wize-subtract` on her own diff before opening the PR.

### Fixed

- **Validator: descriptions with escaped quotes** — the kit's frontmatter parser reads double-quoted scalars with `/^"([^"]*)"$/`, so a `description` containing `\"` was parsed with its wrapping quotes and re-escaped on render (visible in every harness). `npm run validate` now fails that pattern, with the fix spelled out.

## [0.20.0] — 2026-09-18

### Added

- **`wize-app-store-review`** (app overlay workflow) — the publication gate the app-overlay was missing. Hawkeye audits the app's code and metadata as an App Store reviewer **after** `wize-app-store-listing` and **before** prod go-live via `wize-app-release-channels`: top rejection risks first (permissions, privacy manifest, IAP/restore, sign-in compliance, metadata mismatch, minimum functionality), compliance checklist by area with conditional Guideline checks (1.2 UGC, 4.3(b) spam, 4.5.3 Apple services), fixed report structure (executive summary, risk register P0–P3, detailed findings, reviewer-experience checklist, suggested "App Review Notes" for App Store Connect), then a fix pass handed to Shuri. Gate rule: no prod submission while any P0/P1 is open (or the user documents a `WAIVED`). Adapted from [awesome-copilot's apple-appstore-reviewer](https://github.com/github/awesome-copilot/blob/main/skills/apple-appstore-reviewer/SKILL.md) (MIT, credited in the READMEs). New artifact: `.wize/planning/app/app-store-review-report.md` (also registered in `wize-help`/`wize` ship stages and `ARCH.md`).

## [0.19.0] — 2026-09-18

### Added

- **`wize-no-ai-slop`** (core skill) — writing hygiene for end-user-facing prose, adapted from [no-ai-slop](https://github.com/petergyang/no-ai-slop) by Peter Yang (MIT, credited in the READMEs). Two jobs: apply while writing (17 AI-slop patterns to cut — binary contrasts, throat-clearing, faux-insight setups, importance puffery, weasel attribution, fake-profound kickers, formatting slop, etc. — plus banned filler words, voice preservation, portability test) and detect on request (name each pattern with a quoted line; no rewriting, no guessing AI authorship). Wired into Peggy Carter (`wize-agent-tech-writer`) and Mantis (`wize-agent-ux-designer`) agent skills + persona styles; registered in the core module catalog; rendered by all 11 harness adapters.

## [0.18.0] — 2026-09-18

### Added

- **`wize-update`** (orchestrator skill) + **`wize-dev-kit version-check`** (CLI) — an agent-facing way to ask "is there a newer kit?" without hitting the network on every invocation. `version-check --json` reads a local 1h cache first, caps any registry call at ~1.5s, and degrades to `{"latest":null}` silently when offline; it honors `WIZE_DISABLE_UPDATE_CHECK=1` like the existing opportunistic hint. `wize-help`/`wize`'s proactive version-skew check (Step 2.5) now calls it instead of a live `npm view` on every invocation, says the hint at most once per conversation, and points to `/wize-update` — which shows the version jump + changelog excerpt, asks for a one-line confirmation, then runs `npx wize-dev-kit@latest update` and relays the result. Intent phrases: "atualizar o kit", "tem atualização", "nova versão do kit".

## [0.17.0] — 2026-09-08

**Kiro (AWS) is now the 11th supported harness.** New `kiro` IDE target renders the kit's agents/skills/workflows as Kiro workspace skills at `.kiro/skills/wize-{code}/SKILL.md`, following the open [Agent Skills standard](https://agentskills.io) — the same folder + `SKILL.md` (frontmatter `name`/`description`) shape as Claude Code/Codex/Kimi Code/Hermes. Kiro's default agent auto-loads workspace skills (workspace wins over `~/.kiro/skills/` globals), uses progressive disclosure (name + description at startup, full body on description match or `/wize-{code}`), and reads `.kiro/steering/` separately for always-on context. The Kiro CLI (`kiro-cli chat --no-interactive --trust-all-tools "<prompt>"`) is registered in the installer's brownfield baseline for headless runs. Highlighted in all 3 READMEs + `docs/harnesses/kiro.md` (+pt-BR); registered in the installer targets, `doctor`, `.gitignore` block, and test suites.

### Added

- **`kiro` IDE target** (`adapters/kiro/`) — renders via the shared Anthropic emitter to `.kiro/skills/`; companion files (`steps/`, `templates/`, `data/`) copied alongside `SKILL.md`. Selectable in `npx wize-dev-kit install` / `sync`; `install --yes` enables it along with the other 10 harnesses.
- **`kiro-cli` harness** in the brownfield baseline — headless one-shot runs via `kiro-cli chat --no-interactive --trust-all-tools` (requires `KIRO_API_KEY`).
- **`docs/harnesses/kiro.md` + `kiro.pt-BR.md`** — workspace vs global scope, progressive-disclosure activation, steering caveat, custom-agents `skill://` resources caveat, and headless usage.

## [0.16.1] — 2026-09-02

**Publish fix.** The `0.16.0` release was published from a stale commit (missing the Hermes adapter and `wize-check`). `0.16.1` republishes the full `main` history plus `/wize-eli5`; `0.16.0` is deprecated on npm.

## [0.16.0] — 2026-09-02

**`/wize-eli5` — explain anything to anyone.** New core skill that detects the audience (age, grade level, job role, relationship) and calibrates vocabulary, analogies, tone, depth and framing to the listener — a concept, code, error, or decision explained for a 5-year-old, a manager, an engineer, or a client. Inspired by [ELI5](https://github.com/dreambigou/eli5) by Andrew Ou (credited in all 3 READMEs). Registered in the core module catalog; rendered by all 10 harness adapters (Claude Code, Antigravity, Codex, Kimi Code, Hermes, Cursor, Windsurf, Continue, OpenCode, Generic).

### Added

- **`wize-eli5` core skill** (`src/core-skills/wize-eli5/skill.md`) — audience detection → five-axis calibration (vocabulary, analogies, tone, depth, framing) → explanation → comprehension check; role-specific framing (manager, designer, engineer, client, child) and anti-patterns.
- **READMEs (en/pt-BR/es)** — `/wize-eli5` listed in the cross-cutting commands walkthrough; ELI5 credited in the Inspiration & credits section.

## [0.15.0] — 2026-09-02

**Hermes Agent is now the 10th supported harness.** New `hermes` IDE target renders the kit's agents/skills/workflows as project-local skills at `.hermes/skills/wize-{code}/SKILL.md` (Anthropic-compatible format, same as Claude Code/Codex/Kimi Code). Hermes discovers project skills at the git root, loads them only when the repo is trusted (`hermes skills trust`), and lets trusted project skills override same-named profile skills — vendored repo skills win inside their repo. Hermes also reads root `AGENTS.md` as project context, and its CLI (`hermes -z "<prompt>"`) is registered in the installer's brownfield baseline for headless runs. Highlighted in all 3 READMEs + `docs/harnesses/hermes.md` (+pt-BR); registered in the installer targets, `doctor`, `.gitignore` block, and 4 test suites.

### Added

- **`hermes` IDE target** (`adapters/hermes/`) — renders via the shared Anthropic emitter to `.hermes/skills/`; companion files (`steps/`, `templates/`, `data/`) copied alongside `SKILL.md`. Selectable in `npx wize-dev-kit install` / `sync`; `install --yes` now enables 10 harnesses.
- **`docs/harnesses/hermes.md` + `hermes.pt-BR.md`** — output layout, trust-gate setup (`hermes skills trust` / `skills.trusted_project_dirs`), precedence rules, and headless usage.

### Changed

- **Installer** — `TARGETS` gains `hermes`; `adapterTargetPath()` maps it to `.hermes/skills` (also covers `uninstall`); `.gitignore` block ignores `.hermes/skills/wize-*`; brownfield `baseline.js` detects the `hermes` CLI and runs `hermes -z` headlessly.
- **Docs** — README (en/pt-BR/es) harness tables and summaries now list **10** IDE targets, with Hermes highlighted as new; `AGENTS.md` (repo + generated template) lists Hermes among the harnesses that read it.
- **Tests** — adapter emit/companion coverage, structure, `install --yes` full-defaults, and `doctor` path mapping all now include `hermes`.

## [0.14.0] — 2026-08-31

**`wize-check` — progress checklist with evidence.** A read-only orchestrator skill (owner: Wizer) that answers "where are we, what's done, what's left" mid-session without advancing or re-planning the work. The **evidence rule** is the core: an item only reaches *Done* with a commit, `file:line`, a passed command, a recorded gate, or a merged PR — intent and plans are never evidence. Done condition comes first: if it is not explicit, the skill states the assumed criterion and asks for confirmation instead of inventing a destination. After reporting, it resumes the interrupted work. Modes: default, `now`, `save` (`.wize/implementation/checks/`), `{topic}`. Registered in the orchestrator catalog, the intent routing table (Meta), all 9 harness adapters, READMEs (3 languages) and CHANGELOG. Suite green (539 tests, validate 80 files).

### Added

- **`wize-check`** (orchestrator skill) — read-only progress checklist for the demand in flight: objective (done condition), where we are, done / in progress / left / blocked, and one next step. Enforces an **evidence rule** (an item only reaches *Done* with a commit, `file:line`, a command that passed, or a recorded gate) so progress is never overstated, then **resumes the interrupted work**. Modes: default, `now`, `save`, `{topic}`. Complements `wize-sprint-status` (sprint detail), `wize-checkpoint-preview` (continue/pivot decision) and `wize-correct-course` (re-plan) without replacing any of them. Intent phrases: "checklist", "o que falta", "o que já foi feito", "acompanhamento", "me atualiza", "cadê que paramos", "what's left".

## [0.13.0] — 2026-08-28

**`install --yes` now installs everything.** The quick install (`npx wize-dev-kit install --yes`) previously defaulted to the core profile and the Claude Code + generic harnesses only. It now enables **all 4 profiles** (core + web-overlay + app-overlay + security-overlay) and **all 9 harnesses** (claude-code, cursor, windsurf, codex, continue, kimi-code, opencode, antigravity, generic) — a true one-shot full install. Explicit `--profiles` / `--targets` flags still narrow the selection.

### Changed

- **`install --yes` defaults** — `defaultProfiles()` and `defaultTargets()` now return the full set instead of core-only / claude-code+generic. One command boots every harness and every overlay.

## [0.12.1] — 2026-08-08

**Pre-PR Check — gate local antes de abrir PR.** Nova skill core para rodar lint, format, build e testes unitários localmente antes de submeter código, evitando ciclagem cara de CI no Actions. Agnóstica de tecnologia (detecta stack via `package.json`, `composer.json`, `Cargo.toml`, etc.). Registrada em todos os 9 harness adapters.

### Added

- **`wize-pre-pr-check`** (core skill) — gate local que detecta a stack do projeto e roda checks rápidos (lint, format, type-check, build, unit tests) antes de `git push` ou abertura de PR. Pare no primeiro erro. Complementa o CI; não substitui testes de integração/E2E. Description: *"Quando for abrir um Pull Request ou PR leia."*

## [0.12.0] — 2026-08-08

**Intent-first UX overhaul (Epic 09).** The kit now routes by user intent, not just by lifecycle phase. 10 stories across 3 sprints: block-scalar parser fix, intent descriptions on all 68 skills, 56-entry intent routing table, `/wize` primary alias, onboarding one-liner, research dispatcher, `--sign-scope`, non-interactive install + honest uninstall, release/changelog skills, CI on push/PR. Suite green (532 tests, validate 78 files).

### Added

- **`/wize` alias** — primary entry point; `/wize-help` remains canonical. Onboarding reduced to `→ /wize`.
- **Intent routing table** — 56 intent phrases mapped to skills in `wize-help` (e.g., "concorrência" → `wize-market-research`). Falls back to phase heuristic only when ambiguous.
- **Intent descriptions** — all 68 skills/workflows carry a one-sentence `description:` telling the harness WHEN to invoke them. Block-scalar parser (`|`, `>`) now supported.
- **`wize-sec-scope`** — guided scope creation for the security overlay (4 questions → `scope.md` + signed hash).
- **`--sign-scope`** flag on `wize-sec-pentest` — recomputes SHA-256 without manual editing.
- **Non-interactive install** — `install --profiles core,security --targets claude-code --yes` for CI/scripted installs. `--dry-run` supported.
- **Honest uninstall** — removes rendered adapter directories (`.claude/skills/`, `.cursor/rules/`, etc.) in addition to `.wize/`. `--dry-run` supported.
- **`wize-release`** skill — version bump + changelog + git tag from gated stories.
- **`wize-changelog`** skill — Keep a Changelog format generated from done stories.
- **CI workflow** — `.github/workflows/ci.yml` runs `npm test` + `npm run validate` on push/PR against Node 20.x and 22.x.
- **Tool contract tests** — smoke tests for nmap, gitleaks, osv-scanner, grype, nuclei, nikto, sqlmap, ffuf (skip if absent, catch CLI drift).

### Changed

- **`wize-research`** — now a dispatcher that classifies intent and delegates to `wize-market-research`, `wize-domain-research`, or `wize-technical-research`.
- **Phase labels** — normalized across all workflows (`2-plan-workflows` → `2-plan`, `2-to-3-boundary` → `3-solutioning`).
- **Onboarding** — contextual one-liner (`→ /wize`) instead of multi-line menu. Detects brownfield/security-overlay.
- **AGENTS.md template** — references `/wize` as primary, `/wize-help` as canonical.

### Fixed

- **Block scalar parser** — `readFrontmatter` now handles `|`, `>`, `|-`, `|+`, `|2` and chomp indicators. Fixes the `— |` bug that corrupted all 10 persona descriptions.

## [0.11.0] — 2026-08-06

**No-estimates policy.** The method now refuses to produce development estimates at any step — no hours, days, story points, or S/M/L/XL t-shirt sizes. Following the BMAD stance already stated in the architecture skill ("AI development speed has fundamentally changed"), estimates are treated as noise that only burns time and tokens. The only sizing signal that remains is binary: **does a story fit one PR? If not, slice it.** Suite green (417 tests, validate 74 files).

### Removed

- **`estimate` frontmatter field** from the story and epic templates (`wize-create-story`, `wize-create-epics-and-stories`).
- **`estimateFor()`** helper and the `- **Estimativa:**` / `est S|M|L` output from the security remediation backlog (`security-overlay/_shared/backlog.js`) — the red-teamer's remediation epics/stories no longer carry a size estimate.
- **"Estimation rough guide"** (S ≤ 4h, M 4h–1d, …) from `wize-create-story`.

### Changed

- **INVEST** — the "Estimable" letter is dropped on purpose across `wize-create-prd`, `wize-validate-prd`, `wize-create-story`, and `wize-create-epics-and-stories`. "Small (≤ 1 PR)" is now the only sizing test.
- **`wize-sprint-planning`** — planning is by story count and priority, not velocity or person-day math; "Optimistic velocity" anti-pattern replaced with "don't estimate."
- **`wize-retrospective`** — the dashboard reports stories committed vs shipped (a count) instead of velocity; the example retro no longer references M/L estimates.
- **`wize-checkpoint-preview`** — the snapshot records "Commits so far" instead of "Time spent"; triggers refer to "larger stories," not "M/L stories."
- **`wize-help`** — the Quick Dev classifier drops the "~≤1h" time threshold; it now reads "trivially scoped."
- Each affected skill carries an explicit **"No estimates"** note so the rule holds when the skill is loaded standalone.

## [0.10.1] — 2026-08-02

Documentation polish + tooling fixes. The security-overlay persona gets a Marvel name; the README (3 languages) is aligned to v0.10.1; a rendering bug and the test glob are fixed; CI is added. Suite green (418 tests — the security-overlay suite now runs under `npm test`).

### Added

- **CI** (`.github/workflows/ci.yml`) — runs `npm test` + `npm run validate` on pushes to `main` and on pull requests, Node 20/24 matrix. Previously only `publish.yml` existed (tag-triggered), which let regressions slip through locally.
- **`Natasha Romanoff` persona** — the 10th persona (security overlay, opt-in) gets a Marvel display name, aligned with the other 9. The `code` stays `wize-sec-red-teamer` (invocation/directory remain stable). Deadpool was evaluated and rejected: the name acts as an instruction inside the rendered SKILL.md and clashes with the overlay's consent / scope-gate design.

### Fixed

- **Rendered descriptions ended in `— |`** across all 9 adapters — `readYamlField` (render-shared) didn't parse block scalars (`description: |`), capturing the literal `|`. It now reads block scalars (literal and folded); a regression test was added. `AGENTS.md`, `.cursor/`, `.kimi/`, `.opencode/`, and the generic adapters were re-rendered.
- **`npm test` skipped the security-overlay suite** — the `test/*.test.js` glob wasn't recursive, so `test/security-overlay/**` (26 files, 8 with stale assertions) never ran under `test` / `prepublishOnly` / publish. The glob is fixed; the 8 stale assertions were updated to the current contract (multi-script phases, severity-based nuclei, `env bash` shebang, the osv manifest guard).

### Changed

- **Generated `AGENTS.md`** — the roster is now ordered deterministically (canonical roster order) and the overlay persona is marked `(security-overlay, opt-in)`.
- **README (en/pt-BR/es)** — status bumped to v0.10.1; documented `wize-grill`, mission contracts (`/wize-help mission`), loop verification + max-cycles guard, `wize-correct-course`, `wize-sprint-planning`, `wize-create-story`; fixed the 10th persona's Code column in the roster, the installer prompt list (7 prompts), and the `list` description; removed the pt-BR section leaked into the English README.
- **`ROSTER.md` / `ARCH.md` / `DECISIONS.md`** — `Natasha Romanoff` persona; ARCH no longer calls itself "proposal / pre-build"; new Phase 10 in the decisions log (D10.1–D10.5).

## [0.10.0] — 2026-07-31

Entrada da demanda ganha entrevista estruturada (**`wize-grill`**, adaptado do princípio grill-me) e o loop de implementação ganha verificação automática com guardas de ciclo. Suite verde (246 testes, validate 74 arquivos).

### Added

- **`wize-grill`** (nova skill core) — entrevista exaustiva do usuário até entendimento compartilhado, antes de redigir briefs, PRDs, epics, stories ou planos. 5 regras: uma pergunta por vez · toda pergunta traz resposta recomendada · fatos são buscados no repo/`.wize/` (só decisões vão ao usuário) · árvore de decisão em ordem de dependência · nada de redigir antes da confirmação. Question ladder de 7 degraus (problema → outcome → audiência → escopo → constraints → riscos → validação) mapeada aos campos dos artefatos; profundidade calibrada por classe (Quick Dev nunca é grelhado; incremental usa passe curto; new value usa a escada inteira); atalho de momentum (3 "como você recomenda" seguidos → modo batch). Sem artefato próprio: decisões vão para os campos do artefato alvo, pendências viram Open questions com dono.
- **`wize-dev-story`** — Step 7.5 "Loop verification": auto-check antes de declarar o loop concluído (evidência de iteração no `git log`, mapa AC→teste completo, todos os testes de AC verdes) com retorno ao passo correto em caso de falha, e **max-cycles guard** (mesmo AC falhando 3+ ciclos → escala pra Wizer). Step 11 ganha **loop-back protocol** para findings de gate (blocking → volta ao Red; non-blocking → corrige no mesmo PR) com max-retry guard.
- **`wize-correct-course`** — auto-trigger pelo max-cycles guard e monitor de staleness, além da invocação manual.

### Changed

- **`wize-help`** — sugere `wize-grill` (sempre sugestivo, nunca imposto): no Step 2 quando a demanda difusa ruma a um passo de autoria, no Step 4 como oferta, e em `/wize-help mission` antes de emitir um contrato oco (Objective/Scope/ACs sem resposta no estado do projeto).
- **`wize-product-brief` / `wize-create-prd` / `wize-create-epics-and-stories`** — ganchos de grill nos pontos de autoria: mais de uma decisão aberta → oferecer entrevista em vez de chutar; respostas caem direto nos campos do artefato.
- **`wize-spec`** — modo guided referencia o protocolo grill (uma pergunta por turno, recomendação anexada).

## [0.9.0] — 2026-07-14

A cadeia do WDK passa a operar por **mission contracts** — cada etapa declara objetivo, fontes de verdade, escopo, critérios de aceite, contratos de execução/validação e persistência em `.wize/`, no formato que modelos de longo horizonte executam melhor. Suite verde (246 testes, validate 73 arquivos).

### Added

- **`/wize-help mission`** — novo modo do Wizer: emite um mission contract preenchido a partir do estado do projeto (classe Quick Dev/Full Lifecycle, objetivo, fontes de verdade, escopo & limites, ACs, contratos de execução e validação, persistência, tier de subagentes), pronto para entregar à persona executora. Para Quick Dev, colapsa para a forma mínima.
- **`wize-dev-story`** — seção "Operating contract" (inspecionar antes de editar, reuse ladder, evidência real de comandos, nunca parar no planejamento) e **Final report** estruturado em 9 itens (rota, resumo, arquivos, mapa AC→teste, comandos + resultados, artefatos `.wize/`, decisões, riscos residuais, próxima ação). Pre-PR check exige mapa AC→teste completo e nomeia explicitamente qualquer check que não rodou e por quê.
- **`wize-quick-dev`** — "Operating contract (light)" com re-roteamento obrigatório para Full Lifecycle se a mudança crescer além de ~1h ou tocar feature/arquitetura/UX/segurança, e **Done report** compacto de 4 linhas.
- **`wize-create-epics-and-stories` / `wize-create-story`** — templates de story ganham campos de contrato: **Sources of truth**, **Restrictions** (out-of-scope + comportamentos protegidos + compatibilidade + segurança), **Validation contract** (mapa AC→teste + checks obrigatórios) e **Done means**. Story sem esses campos não está ready-for-dev.
- **Seleção de tier de modelo em fan-out** — persona do Wizer e AGENTS.md orientam a casar o tier do modelo com a tarefa ao despachar subagentes (leve para trabalho mecânico, padrão para implementação/revisão, alto só para arquitetura/decisões críticas/revisão adversarial final), passando o tier explicitamente quando o harness permitir. Apenas tiers genéricos — sem nomes de modelos de vendor no kit.

### Changed

- **`wize-help` Step 2** — a triagem quick-dev deixou de ser um "atalho" e virou decisão de contrato explícita (tabela Quick Dev vs Full Lifecycle + "nunca use Quick Dev para fugir dos artefatos; em dúvida, pergunte").
- **`renderAgentsMd` + `AGENTS.md`** — o AGENTS.md gerado ganha bloco "Operating context": tratar `.wize/` + AGENTS.md + skills como instrução operacional e memória persistente (file-first), classificar a demanda via `/wize-help` antes de editar, e a nota de tier de subagentes. `AGENTS.md` da raiz regenerado pelo emitter (roster agora inclui a persona `red-teamer`, que faltava).

## [0.8.1] — 2026-07-12

Release de alinhamento: documentação ↔ realidade, fecho do ciclo ágil e `/wize-help` corrigido. Sem novas features de produto; suite verde (246 testes, validate 73 arquivos).

### Fixed

- **`/wize-help` roteava contra o arquivo errado.** Lia `.wize/implementation/sprint-status.md`, mas o canônico é `sprint-status.yaml` — toda detecção de Fase 4 falhava e projetos em sprint eram re-roteados para o começo. Reescrito e re-renderizado para todos os adapters: agora lê o `.yaml`, conhece o atalho `wize-quick-dev`, inclui os gates `wize-validate-prd` e `wize-check-implementation-readiness`, a persona `red-teamer` e os workflows de overlay, tem branch para gate FAIL → `wize-correct-course`, e não anuncia mais o alias `/wize` inexistente. Mais conciso (heurístico em tabela única).
- **Schemas rejeitavam os assets do security-overlay já publicados.** `agent.schema.json` passa a aceitar `code: wize-sec-*` e `module: security-overlay`; `workflow.schema.json` aceita `overlay: security`.

### Docs

- **Baseline `wize-document-project` atualizado** (estava congelado em v0.3.0 apesar do "refresh" de 2026-07-04): versão, contagem de agentes (10), core skills (10), testes (24 arquivos / 246), LOC, commits e subcomandos de CLI. Riscos e perguntas obsoletas removidos.
- **README.es** trazido à paridade com en/pt-BR (estava em 0.7.0, sem a seção de harnesses). Nos três READMEs: removida a pergunta de "output folder" (o instalador não pergunta), corrigida a afirmação sobre dependências npm (`prompts`), e documentados os comandos `list` e `workflow`.
- **ARCH.md / DECISIONS.md / ROSTER.md / AGENTS.md e os 9 READMEs de adapter** atualizados para 4 profiles, a 10ª persona (`red-teamer`) e os paths reais de cada adapter; decisão Fase 9 registrada.
- **PRD / architecture / readiness**: contagem de ACs corrigida (30), stubs de template vazios removidos, notas de snapshot 0.6.0.

### Cycle

- **Registro ágil reconciliado.** `sprint-status.yaml` regenerado contra a árvore real (8 epics / 27 stories, todas `done`); epics `01`–`07` fechados; releases 0.7.x/0.8.0 registradas em `quick-dev-log.md` e `sprint-status.md`; `backlog.md` atualizado.
- **Épico E09 aberto** ("Melhor aproveitamento de components e intenção do usuário") em `.wize/solutioning/epics/09-ux-intent.md`, com 8 stories verificadas contra o código; relatório completo em `REVIEW-2026-07-11.md`.

## [0.8.0] — 2026-07-04

### Added

- **OpenCode: commands agora rodam sob a persona dona.** O adapter deriva `agent: <code>` do `owner:` de cada workflow/skill (código, nome de exibição ou combinações "X + Y"), então `/wize-dev-story` já ativa o system prompt da Shuri em vez de depender de qual agente estava ativo.
- **OpenCode: fan-out isolado nativamente.** `wize-review-adversarial` e `wize-review-edge-case-hunter` — os dois workers nomeados que o `wize-code-review` dispara em paralelo — ganham `subtask: true`, isolando-os do contexto de quem invoca independentemente do chamador.
- **Escada de reuso (YAGNI) na persona da Shuri.** Antes de escrever código novo: precisa existir? já está no repo? a stdlib resolve? é nativo da plataforma? uma dependência instalada resolve? é uma linha? Só então código novo — referenciada por `wize-dev-story` e `wize-quick-dev`.
- **Padrão de fan-out de subagentes documentado na persona do Wizer**, generalizado a partir do `wize-code-review`: nomear cada worker, escopar contexto, despachar pela primitiva nativa do harness (Task/Agent tool no Claude Code; `mode`/`subtask` no OpenCode; geração de prompts + fallback manual nos demais), tolerar falha parcial.
- **`docs/harnesses/`** — um doc por harness suportada (9 adapters, em inglês + pt-BR), com overview curto e tabela no README apontando pra cada um. `package.json` passa a publicar `docs/` no pacote npm.

### Fixed

- **Instalador não tenta mais abrir a harness detectada ao final do `install`.** Em vez do prompt "abrir agora com Wizer?", sugere o comando inicial certo pro estado do repo (greenfield/brownfield) via `composeOnboarding`.
- Comentário desatualizado no adapter do Kimi Code, que ainda citava o path antigo do Codex (`.codex/skills/`).

## [0.7.3] — 2026-06-27

### Fixed

- **Codex adapter alinhado com a documentação pública da OpenAI.** O target `codex` voltou a renderizar skills em `.agents/skills/`, que é o diretório documentado para skills locais de repositório no Codex. A regressão em `0.7.2` tinha movido a saída para `.codex/skills/`, o que quebrou o carregamento das skills no harness real.
- **Doctor, smoke tests e `.gitignore` corrigidos para o path canônico do Codex.**

## [0.7.2] — 2026-06-27

### Fixed

- **Codex adapter path corrigido.** O instalador e o `sync` agora renderizam as skills do target `codex` em `.codex/skills/`, alinhado com o harness usado no projeto. Antes, o kit escrevia em `.agents/skills/`, o que deixava o install aparentemente bem-sucedido, mas sem as skills serem carregadas no Codex.
- **Diagnóstico e smoke alinhados ao Codex real.** `doctor`, `.gitignore`, smoke tests e testes de adapters passaram a validar `.codex/skills/`, evitando falso positivo no suporte multi-harness.

## [0.7.1] — 2026-06-21

### Changed

- **README reescrito** com TL;DR, perfil **Wize Security** na tabela, seção dedicada do AI Pentester (como funciona + garantias de design), roster com 10 agentes (red-teamer), `.wize/security/` no layout e status atualizado para v0.7.x.

### Added

- **Traduções do README:** `README.pt-BR.md` (Português) e `README.es.md` (Español), com seletor de idioma cruzado. Incluídos no pacote npm.

## [0.7.0] — 2026-06-21

### Added

- **Post-scan remediation planning (security-overlay).** Ao fim do `wize-sec-pentest`, o overlay traduz os findings em um backlog de correção pronto para `wize-create-epics-and-stories`.
  - **`security-backlog.md`** gerado em `.wize/security/`: findings agrupados por tema (ex.: 97 secrets → 1 epic de rotação, não 97 stories), priorizados **P0/P1/P2** pela pior severidade do grupo, estimados S/M/L, com rastreabilidade aos findings de origem + `scope_sha256` e DoD ("re-rodar scan e confirmar finding ausente").
  - Epics semeados pelo action plan do `ai-insights.json` quando presente.
  - **Call-to-action** com o comando exato (`/wize-create-epics-and-stories --from .wize/security/security-backlog.md`) impresso no terminal, no `report.md` e como banner no `report.html`.
  - Mantém **zero runtime próprio**: o overlay gera o backlog e imprime o comando; o usuário/agente é quem executa a skill de planejamento (o Node nunca invoca skills).

## [0.6.0] — 2026-06-20

### Added

- **`security-overlay` — AI Pentester (novo profile opcional).** Pipeline file-first de pentest que roda no harness do usuário (zero runtime próprio, zero dependência npm nova). Selecionável no instalador como `security-overlay`.
  - **Persona `red-teamer`** + orquestradora `wize-sec-pentest` que encadeia recon → enumerate → SAST → DAST → report.
  - **Gate de escopo** (`.wize/security/scope.md`, allowlist assinada com SHA-256): toda ação ofensiva é verificada por fase; alvo fora do escopo é recusado e auditado em `.refusals.log`. Default passivo; exploit ativo só com `--active`.
  - **Allowlist de flags por ferramenta** (`data/tool-allowlist.json`): `--dump`/`--os-shell` e afins nunca chegam ao `execFile`, independente do input.
  - **SAST**: secrets via gitleaks (com redação `***REDACTED***`) + dependências vulneráveis via osv-scanner/grype (CVE + CVSS).
  - **DAST**: nuclei, nikto (safe checks), sqlmap e ffuf (content discovery), gated por `--active` quando ofensivos.
  - **CVSS v3.1** zero-dep + tagger **OWASP Top 10 (2021)**.
  - **Relatório** `report.md` + `report.html` self-contained (CSS inline, offline, WCAG 2.2 AA): risk score 0–100, briefing executivo, plano de ação P0/P1/P2, cobertura honesta do teste (audit confidence), recomendação por finding.
  - **AI insights**: o renderer consome `ai-insights.json` escrito pelo LLM do harness (briefing + recomendações), sem chamada externa — dados ficam locais.
  - **Preflight** (Epic 08): detecta SO/arch/package-manager e gera `install-pentest-tools.sh` com a fonte correta por ferramenta (apt para nmap/nikto/sqlmap; GitHub release para gitleaks/nuclei/ffuf/osv-scanner; script oficial para grype).
- Documentação completa do overlay em `.wize/planning` e `.wize/solutioning` (brief, PRD, tech-vision, NFR, architecture, 4 ADRs, 8 epics, 26+ stories).

## [0.5.0] — 2026-06-17

### Added

- **Onboarding real.** `wize-onboarding` is no longer a stub; reads `.wize/config/{project,user}.toml` and detects state S0–S4, then routes to the right next workflow with explicit hand-off copy.
- **`wize-correct-course`** (4-implementation) — react when a sprint drifts. 5 sections: detect, classify (cut / re-route / escalate), propose, confirm with human, update `sprint-status.yaml`. Logs to `course-corrections.md`.
- **`wize-edit-prd`** (2-plan) — update `.wize/planning/prd.md` without rewriting. 4 edit types (AC, scope, non-goal, decision) with mandatory `prd-changelog.md` row per change.
- **`wize-project-context`** (3-solutioning) — consolidates brief + PRD + UX + architecture + ADRs + risk profile into `.wize/knowledge/project-context.md`. 5 sections, one canonical source for other agents.
- **`wize-checkpoint-preview`** (4-implementation) — pause mid-story to validate direction. Records snapshot + decision in `checkpoints/{story_id}.md`.
- **`wize-investigate`** (4-implementation) — structured RCA: frame, reproduce, hypothesize (top 3), verify, conclude. Report in `investigations/{date}-{slug}.md`.
- **`wize-qa-generate-e2e-tests`** (tea) — translates UX screens + ACs into concrete E2E cases with P0/P1/P2 priority. Output in `tea/e2e-cases/{screen}.md`.
- **`wize-review-edge-case-hunter`** (core) — focused edge-case pass. 4 areas (input, state, time/race, integration) with top-5 P0 ranking.
- **`wize-index-docs`** (core) — rebuilds `.wize/knowledge/index.md` from the actual tree, 5 sections.
- **`wize-editorial-review-prose` + `wize-editorial-review-structure`** (core) — Peggy Carter's review skills. Voice/jargon/hedging/pronouns; missing/misordered/heading-level/empty.
- **`wize-customize`** (core) — guided override of built-in agents/skills/workflows via `.wize/custom/{type}/{code}/customize.toml`.
- Sprint tracking: `.wize/implementation/sprint-status.yaml` (YAML state machine) plus human-readable `.wize/implementation/sprint-status.md`. 4 sprints closed (S1–S4).
- Backlog: `.wize/implementation/backlog.md` with prioritized list of missing agile workflows.
- TEA risk profile: 17 risks catalogued, all HIGH-impact mitigated.

### Changed

- **`wize-sprint-planning` hand-off** now suggests `/loop /wize-dev-story` so the dev loop runs across the sprint's `ready-for-dev` queue without re-invoking the workflow per story.
- IDE adapters now copy companion files (`steps/`, `templates/`, `data/`, `*.csv`, `*-template.md`, `customize.toml`, `research.template.md`) alongside the SKILL.md. Anthropic-family adapter emit count: 63 → 119 per run.

### Fixed

- Installer: the "How should the agents call you?" prompt is always surfaced (was being skipped when the user name was inferred from the OS). Uses `prompts` library consistently for text + confirm inputs; no more residual stdin.
- IDE adapters: micro-file workflows like `wize-create-architecture` previously rendered only their SKILL.md, dropping the entire `steps/` folder. Now all 4 Anthropic-family adapters copy siblings.

### Tests

- 233 passing (was 222). New: 4 Anthropic-family companion-file tests + 1 sprint-planning hand-off regression test.

## [0.4.1] — 2026-06-13

### Fixed

- Installer no longer skips the "How should the agents call you?" prompt due to residual input from previous `prompts`-library questions.

### Added

- Interactive install now detects AI harness CLIs on PATH and offers to launch `/wize-orchestrator` directly, showing the exact command (e.g. `claude -p /wize-orchestrator`).

## [0.4.0] — 2026-06-13

Adapts four BMAD Method step-based flows into the Wize universe: spec, architecture, code review, and research.

### Added

- **`wize-spec`** (core skill) — distills any intent input into a canonical five-field `SPEC.md` (Why, Capabilities, Constraints, Non-goals, Success signal) plus optional companion files. Includes template and headless response schemas.
- **Vertical research skills** under `src/method-skills/1-analysis/`:
  - `wize-market-research` — 6-step competition and customer research.
  - `wize-domain-research` — 6-step industry, regulatory, and trend research.
  - `wize-technical-research` — 6-step technology and architecture research.
- Registered new skills in `src/core-skills/module.yaml` and `src/method-skills/module.yaml`.

### Changed

- **`wize-create-architecture`** rewritten as an 8-step micro-file workflow: init → context → starter → decisions → patterns → structure → validation → complete. Old monolithic body archived in `.wize/knowledge/decisions/`.
- **`wize-code-review`** rewritten as a 4-step adversarial triage workflow: gather-context → review (Blind Hunter, Edge Case Hunter, Acceptance Auditor) → triage → present. Integrates with existing `wize-review-adversarial` and `wize-review-edge-case-hunter`.
- `README.md`, `DECISIONS.md`, and `.wize/knowledge/decisions/ADR-001-bmad-steps-import.md` document the import rationale and scope.
- `test/workflow-bodies.test.js` allowlists the short research dispatcher workflows.

### Tests

- Total: **222 passing**.

## [0.3.1] — 2026-06-13

Expands `wize-document-project` from a single lightweight baseline into a multi-mode documentation engine with project-type classification, resume state, and BMAD-equivalent templates.

### Added — `wize-document-project` engine

- **CLI modes:** `quick`, `initial_scan`, `full_rescan`, `deep_dive` via `wize-dev-kit document-project [mode]`.
- **Project-type classification:** `documentation-requirements.csv` with 12 types + `classifyProject()` module; detects monolith, multi-part repos, and the kit itself as `cli` + `library`.
- **JSON state file:** `project-scan-report.json` with schema, init/load/update/archive helpers, and `--resume` support.
- **Batch scanner:** subfolder-sized scans that skip noise directories and flag files >5000 LOC.
- **Master index renderer:** `index.md` with links + `_(To be generated)_` markers for missing conditional docs.
- **Deep-dive mode:** folder, file, feature, `api_group`, `component_group` targets with typed resolution.
- **11 BMAD-equivalent templates:** index, project-overview, source-tree-analysis, architecture, component-inventory, development-guide, api-contracts, data-models, deployment-guide, contribution-guide, deep-dive.

### Added — integration

- `doctor` now reports scan-state age, `index.md` "To be generated" marker count, and suggests `document-project` / `wize-refresh-knowledge` when stale.
- Brownfield installer prompts for documentation mode (quick / initial_scan / full_rescan / skip) with non-TTY fallback to quick.
- `wize-tea-risk` workflow adds documentation gaps as a risk category.
- CI smoke E2E now runs `wize-dev-kit document-project quick` and asserts the 6 baseline files.
- `README.md` and `ARCH.md` updated to describe the new engine and current maturity.

### Tests

- Total: **219 passing** (was 115).

## [0.3.0] — 2026-06-12

Adds a single-command diagnostic plus traceable GitHub Releases on every tag.

### Added — `wize-dev-kit doctor`

Single-command snapshot of kit + project + environment, plus a ranked list of suggestions. Designed to be the first command a new developer runs in an unfamiliar wize-enabled repo, and the go-to command when something looks off. Sections covered:

- **Kit versions** (installed, project-pinned in `kit_version`, registry-latest) — flags drift between any of them.
- **Project** — name, profiles, IDE targets, languages, current phase (heuristic: brief → trigger-map → PRD → UX → tech-vision → architecture → stories → risk profile → sprint planning → implementation).
- **IDE Adapters** — file count per target (`.claude/skills/`, `.cursor/rules/`, etc.). Flags adapters that didn't render and points at `wize-dev-kit sync`.
- **TEA gates** — counts PASS / CONCERNS / FAIL / WAIVED across `gate.md` files in `.wize/implementation/tea/`. Flags any FAIL or CONCERNS.
- **Knowledge baseline** — `last_refreshed` age per `document-project/*.md` file, plus inline-note count in `_pending.md`. Suggests `wize-refresh-knowledge` when files go stale (> 60 days) or pending notes pile up (≥ 5).
- **Harness CLIs on PATH** — claude / codex / opencode, with detected install paths.
- **Git** — branch / head, repo presence.

Implementation in `tools/installer/commands/doctor.js`. 11 new unit tests cover phase detection, gate counting, knowledge parsing, adapter path mapping, and end-to-end run on a minimal install.

Output is plain text (no colors) so it's grep-friendly and pipe-friendly. Section headers are stable for editors / dashboards to parse.

### Added — GitHub Release on every tag

After a successful `npm publish` from a `v*` tag, the workflow now:

1. Extracts the matching version's CHANGELOG entry (`## [VERSION]` to the next `## [`) with a small awk filter.
2. Creates a GitHub Release at the tag using `softprops/action-gh-release@v2`, with the CHANGELOG entry as the release body.
3. If no CHANGELOG entry is found for the version, falls back to GitHub's auto-generated notes.

Pre-release tags (`-alpha`, `-beta`, `-rc`) are marked as pre-release automatically. Requires `permissions: contents: write` (added to the publish job).

### Tests

- Total: **115 passing** (was 104).

## [0.2.5] — 2026-06-12

Fixes a real install-time bug that bit non-TTY users (CI smoke + anyone piping input into `wize-dev-kit install`).

### Fixed

- **Non-TTY prompt stall.** The CLI's `prompt()` helper created a new `readline.createInterface` per call and used `rl.question()`. Both choices misbehave in pipe mode: per-call interfaces close stdin on the first `rl.close()`, and even with a shared interface `readline.question` stalls when it has to read an empty line in non-TTY mode (Node 24 behavior). After step 1 of `install` (project name), every subsequent prompt would hang silently. Replaced with an event-based line reader: subscribe once to `line`, push waiters in order, propagate empty lines as `""`, treat EOF as "remaining waiters resolve empty". `printf '...\n\n\n\n\nName\n\n' | wize-dev-kit install` now runs cleanly to completion.

### Notes

This was the actual cause behind the CI smoke E2E loop. The 0.2.4 fix to the smoke script (using `npm install <tarball>` instead of `npx <tarball>`) was correct, but the underlying CLI couldn't accept piped input either, so the smoke kept failing at the second prompt. With both fixed, the smoke runs end-to-end.

## [0.2.4] — 2026-06-12

CI-only hotfix to actually unblock the publish pipeline. Surface area of wize-dev-kit unchanged.

### Fixed

- Smoke E2E step used `npx --yes "$tarball" install`. On the GitHub Actions runner that path is interpreted as a shell command, which tries to **execute the tarball directly** before npx ever extracts it — exit code 126, `Permission denied`. Rewrote the step to: install the tarball into a throwaway project via `npm install <tarball>`, then invoke `$NODE_MODULES/.bin/wize-dev-kit` directly. `npm install` extracts the archive properly and sets the bin executable bit, so the rest of the smoke (`install` → assertions → `update` → `agent list`) runs cleanly. Same coverage, named-per-check error messages, and now also sets `WIZE_DISABLE_UPDATE_CHECK=1` so the registry isn't probed mid-smoke.

## [0.2.3] — 2026-06-11

Hotfix: 0.2.1 and 0.2.2 publish workflows hung because `test/version-check.test.js` had a sync/async bug in its test scaffolding. CI's smoke E2E never started for those releases. This release fixes the test and re-runs the same smoke for 0.2.2 + 0.2.3.

### Fixed

- `withTempCacheHome` helper in `test/version-check.test.js` was synchronous (`return fn(dir)`), so its `finally` block restored the env var before the async callback's `writeCache` resolved. The cache lookup inside the callback then landed in the real `~/.cache/wize-dev-kit/`, contaminating subsequent test runs and intermittently failing the `getLatestVersion returns the cached value when fresh` assertion. Fix: make the helper `async` and `return await fn(dir)`. Confirmed locally + ensures CI doesn't get a stuck cache file across tags.

### Notes

No surface area changed; behavior of `wize-dev-kit` itself is identical to 0.2.2. The bump exists only so the publish workflow re-runs cleanly.

## [0.2.2] — 2026-06-11

Closes the "documentation always stale" gap: inline knowledge captures per story, Hawkeye enforces, sprint-end refresh consolidates. Plus auto-update nudges on the CLI and Wizer.

### Added — knowledge stays current

- **`wize-dev-story` step 8 — Knowledge update (inline).** After commits and before pre-PR check, Shuri checks whether the story touched any of the 5 baseline axes (architecture / conventions / risk-spots / dependencies / overview) and, if yes, adds 1–3 dated bullets to the matching `.wize/knowledge/document-project/*.md` file — same PR. ~60 seconds when applicable; skipped otherwise.
- **`wize-quick-dev` step 5 — Knowledge update (only if applicable).** Quick-dev rarely touches axes; when it does (dep bump that shifts API, rename that breaks a contract), one line lands in the relevant doc.
- **`wize-tea-review` step 5 — Knowledge update check.** Hawkeye walks the diff. Touched-but-not-updated stories get a `KN-NN` finding. `tea-review` frontmatter now carries `knowledge_axes_touched` + `knowledge_axes_updated`.
- **`wize-tea-gate` decision rule extended.** When `knowledge_axes_touched ≠ knowledge_axes_updated`, recommendation flips to `CONCERNS` (advisory) or `FAIL` (enforcing). Example `KN-NN` finding shape documented in the canonical YAML.
- **`wize-refresh-knowledge` (new workflow).** Sprint-end consolidation: Pepper + Peggy roll the dated bullets accumulated through the sprint into the narrative prose of each axis file, demote stale claims to a `Deprecated` section, freeze a snapshot at `.wize/knowledge/document-project/_history/{YYYY-Qn}/sprint-{N}.md`, and stamp `last_refreshed` in each file. Triggered when `wize-help next` detects the sprint emptied.
- **`wize-document-project` — Update mode section.** Documents the two-cadence loop (inline-per-story + sprint-refresh) and the file frontmatter convention (`last_refreshed`).

### Added — proactive nudges

- **`wize-help` skill — version-skew detection.** Wizer now reads `kit_version` from `.wize/config/project.toml`, compares with the installed package version and (via Bash tool when available) the registry, and proactively suggests `npx wize-dev-kit@latest update` when behind. Worded as a single short line, never as a banner.
- **`wize-help` skill — sprint-end detection.** Heuristic refined: when sprint-status shows all stories gated and no `ready-for-dev` left, the next-step recommendation is `wize-retrospective` + `wize-refresh-knowledge`, not just retro.
- **CLI version check (camera 1).** `wize-dev-kit list / sync / agent / workflow / help` now print a one-line `↑ Update available: X → Y` at the top when a newer version sits in the npm registry. Cached for 1 hour, 1.5s network timeout, silent on offline / non-TTY / `WIZE_DISABLE_UPDATE_CHECK=1`. Never blocks. New module `tools/installer/version-check.js`.

### Tests

- Total: **104 passing** (was 94 in 0.2.1).
- 10 new tests in `test/version-check.test.js` covering semver compare, cache freshness, fetch fallback (offline + non-2xx), TTY guard, env disable.

### Files

- `src/method-skills/1-analysis/wize-refresh-knowledge/workflow.md` (new).
- `tools/installer/version-check.js` (new).
- Edits to `wize-dev-story`, `wize-quick-dev`, `wize-tea-review`, `wize-tea-gate`, `wize-help` skill, `wize-document-project`, `tools/installer/wize-cli.js`.

## [0.2.1] — 2026-06-11

Focused polish: brownfield baseline finally runs end-to-end through a detected harness CLI, CI publishes without the deprecated-config warning, and every release is now smoke-tested before going up.

### Added

- **Brownfield baseline runs real now.** When the installer detects existing code and you accept the `Run wize-document-project?` prompt, it now scans your PATH for an AI harness CLI (Claude Code, then Codex, then OpenCode), prioritizes whichever you selected as an IDE target, asks you to confirm the headless invocation, and spawns it with the right flags (`claude -p`, `codex exec`, `opencode run`). If no harness CLI is on PATH, the installer prints the exact command you can run later in your IDE. Set `WIZE_SKIP_BASELINE=1` to disable the headless run entirely (used by CI and unattended setups).
- `tools/installer/baseline.js` — exports `detectHarnessCli`, `runHeadlessBaseline`, `manualInstructions`, `defaultPrompt`. Self-contained, no extra deps; uses a manual PATH walk for hermetic, cross-platform detection.
- 7 new unit tests covering detection priority, PATH isolation, the skip-baseline env, and instruction strings.

### Fixed

- CI publish workflow now strips the deprecated `always-auth=false` line from the runner's `.npmrc` before installing. Removes the `npm warn Unknown user config "always-auth"` noise that appeared in every 0.2.0 publish log. See actions/setup-node#1129.

### Added — CI

- **Smoke E2E before publish.** The workflow now packs the tarball, installs it in a temp git repo via `npx`, and asserts that `.wize/`, the Claude adapter SKILL.md, generic AGENTS-equivalent, `kit_version` in `project.toml`, `update`, and `agent list` all work — exactly like a user would experience. Fails the release if anything is off, so we never publish a broken tarball again.
- Sets `WIZE_SKIP_BASELINE=1` in the smoke step so the harness-run prompt doesn't try to spawn `claude` inside GitHub's runner.

### Tests

- Total now **94 passing** (was 87 in 0.2.0).

## [0.2.0] — 2026-06-11

First release that delivers the lifecycle end-to-end. Workflows have real bodies; CLI commands work for real; the team has a Walkthrough to follow.

### Added — CLI

- **`wize-dev-kit update`** — refreshes an installed kit to the version resolved by `node_modules/wize-dev-kit`. Re-runs every active IDE adapter, preserves `.wize/config/user.toml`, re-applies the suggested `.gitignore` block, and writes the new `kit_version` into `.wize/config/project.toml`. Prints the relevant CHANGELOG excerpt between the previous and current version.
- **`wize-dev-kit sync`** — re-renders adapter outputs for whatever `ide_targets` the project opted into. Cheap idempotent call after editing config or running `agent create`.
- **`wize-dev-kit agent list`** — lists every built-in agent (9) plus any custom or override agents the project added.
- **`wize-dev-kit agent create`** — interactive scaffold of a new custom agent. Validates `code` shape, checks for collisions with built-ins, does a dry-run write+read, then persists to `.wize/custom/agents/{code}/{agent.yaml, persona.md}`. Non-TTY callers can pass a spec via API (`fromSpec`).
- **`wize-dev-kit agent edit <code>`** — writes a `customize.toml` override for an existing built-in agent into `.wize/custom/agents/{code}/`.

### Added — UX

- **End-of-install message** now ends with: "Restart your IDE — many harnesses load skills only at startup." plus a quick-reference to the new CLI commands (`update`, `sync`, `agent list`).
- **README walkthrough** — a complete end-to-end slash-command map from `/wize-orchestrator` through `/wize-tea-gate`, plus a new "CLI commands" reference section.

### Changed — workflows now have real bodies

22 workflows that were ≈ 30–50-line stubs in 0.1.x now ship 100–250 lines of working method, examples, anti-patterns, and YAML schemas. Tone aligned with the 0.1.5 playbooks (dense, opinionated, citable).

- **Analysis (Pepper):** `wize-product-brief`, `wize-trigger-map`, `wize-research`, `wize-prfaq`, `wize-document-project`.
- **Plan (Maria Hill + Mantis):** `wize-create-prd`, `wize-validate-prd`, `wize-ux-scenarios`, `wize-ux-design`.
- **Strategy + Solutioning (Fury + Tony + Mantis):** `wize-tech-vision`, `wize-nfr-principles`, `wize-create-architecture`, `wize-design-system`, `wize-create-epics-and-stories`, `wize-check-implementation-readiness`.
- **TEA gates (Hawkeye):** `wize-tea-risk`, `wize-tea-design`, `wize-tea-trace`, `wize-tea-nfr`, `wize-tea-review`, `wize-tea-gate` — each with canonical YAML frontmatter + concrete examples.
- **Implementation (Shuri + Hill + Wizer):** `wize-create-story`, `wize-dev-story`, `wize-quick-dev`, `wize-sprint-planning`, `wize-sprint-status`, `wize-retrospective`, `wize-code-review`.

### Added — engineering

- `tools/installer/commands/{update,sync,agent}.js` — modular command implementations with a minimal TOML reader for the `project.toml` subset.
- `test/cli-commands.test.js` — coverage for update / sync / agent list / agent create / agent edit (10 tests).
- `test/workflow-bodies.test.js` — guards that every workflow.md has ≥ 1.5 KB body and ≥ 4 H2 sections, with an explicit allow-list for intentionally short workflows (overlay scaffolds, builder helpers, orchestrator helpers).
- Test count: **87 passing** (was 33).

### Notes

This release closes JTBD backlog categories 3 (CLI commands real) and 2 (workflows with body) plus 4 (end-of-install UX, README walkthrough). Categories 5 (CI hygiene incl. smoke E2E) and 6 (monorepo routing, TEA enforcing helper) remain on the roadmap.

## [0.1.5] — 2026-06-01

### Added — promises kept

All files that previous releases declared in `module.yaml` but never shipped are now in the kit, with real content (not placeholders).

**Web overlay playbooks** (`src/web-overlay/playbooks/`):

- `wcag-aa.md` — WCAG 2.2 AA checklist for Mantis, with the newer SCs (2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8) and an audit toolchain.
- `responsive-breakpoints.md` — mobile-first stack with container queries, fluid typography (`clamp`), layout primitives (Stack/Cluster/Switcher/Sidebar/Grid/Cover/Frame), image strategy.
- `semantic-html.md` — landmarks, headings, the 12 must-reach-first elements, ARIA rules, common widget patterns with minimum ARIA, anti-patterns.
- `playwright-vitest.md` — Hawkeye's split (70/20/10), Vitest + Testing Library + MSW setup, Playwright POM pattern, selector hierarchy (role → label → text → testid), CI sketch, anti-patterns.
- `web-perf-budgets.md` — Core Web Vitals targets, baseline budgets per resource class, image/font strategy, third-party audit checklist, critical rendering path snippet, lighthouse-ci config, field measurement via `web-vitals` beacon.

**App overlay playbooks** (`src/app-overlay/playbooks/`):

- `apple-hig.md` — POUR-equivalent four principles, layout (status bar/nav/tab/safe-area), navigation patterns, SF Symbols, Dynamic Type, motion, common idioms, iPad specifics, do-not list.
- `material-design-3.md` — pillars, color/type/shape tokens, elevation-by-color, component starter set, adaptive windows (Compact/Medium/Expanded/Large), motion + reduced motion, Material You theming.
- `touch-targets-and-gestures.md` — minimums per platform (iOS 44pt / Android 48dp / web 24px), hit-area snippets per stack, thumb reach zones, reserved gestures, multi-touch, drag-and-drop with keyboard fallback, haptics, reduce-motion.
- `permissions-ux.md` — the four states (not-determined/granted/denied/limited), pre-flight pattern, per-permission guidance (camera/photos/location/notifications/contacts/BLE/health/tracking), denied-state UI + Settings deep-link, copy template.
- `detox-maestro.md` — when to pick each, Maestro YAML + cloud, Detox config + `testID` discipline, cross-platform CI sketch, flakiness rules, critical journeys to cover.
- `mobile-perf-budgets.md` — cold/warm start, TTI, FPS, jank, app size, memory, battery; per-platform targets; size reductions that work; build-time + field measurement.
- `device-matrix.md` — three buckets (floor/volume/ceiling), 2026 iOS + Android matrices, cloud farm comparison, accessibility runs, network conditions, locale coverage.

**Stack catalogs**:

- `src/web-overlay/stack-catalog.md` — Tony's reference for the web architecture interview: frameworks (Next/Nuxt/SvelteKit/Astro/Remix/SPA/Laravel-Inertia), back-end (Supabase/PlanetScale/Drizzle/Prisma/tRPC/GraphQL), auth, hosting, styling, state, forms; ADR record path.
- `src/app-overlay/stack-catalog.md` — Tony's mobile architecture reference: frameworks (RN+Expo / RN bare / Flutter / SwiftUI / Compose / Compose-Multiplatform / Capacitor / native+KMP), build & release, auth, data/sync, state, storage, push, analytics, anti-patterns; ADR record path.

### Added — tests

- `test/playbooks-and-catalogs.test.js`: guards that every playbook declared in an overlay `module.yaml` exists on disk, has frontmatter, and is non-trivial (> 400 chars). Stack catalog presence + size also asserted. Total tests now: **39** (was 33).

### Notes

This release closes Category 1 of the backlog ("promessas vazias"). Categories 2–6 (workflow bodies, `update`/`sync`/`agent create` CLI, polish, Node-24 CI, OIDC return, monorepo & TEA-enforcing) remain on the roadmap.

## [0.1.4] — 2026-06-01

### Added

- **`user_name` prompt at install time.** The installer asks "How should the agents call you?" (default = `$USER`), and persists the answer to `.wize/config/user.toml` under `[user] name`. Wizer and `wize-help` read this file and greet the user by name (e.g., *"Welcome back, [USER_NAME]. {project} — {profiles}. Next: …"*).
- **Opt-in suggested `.gitignore` block.** The installer asks whether to apply the suggested entries. When accepted, an idempotent block is injected between `# >>> wize-dev-kit (managed) >>>` and `# <<< wize-dev-kit (managed) <<<` markers covering: per-developer files (`user.toml`, `scratch/`, `.local/`, `quick-dev-log.md`) and the generated IDE adapter outputs (`.claude/skills/wize-*`, `.agent/skills/wize-*`, `.cursor/rules/wize-*.mdc`, etc.). Re-running install only updates lines between the markers; everything outside is untouched. Declining keeps `.gitignore` exactly as it was.
- `tools/installer/setup-helpers.js`: pure-ish helpers for `applyGitignore()` (create / append / replace / unchanged) and `generateUserToml()`.
- 8 new unit tests covering gitignore idempotency (create, append, idempotent re-run, stale-block replace, dry-run) and user.toml generation (name, escaping, optional role). Total: 33 passing.

### Changed

- Wizer (orchestrator) persona and `wize-help` skill now instruct the agent to read `.wize/config/user.toml` and use `[user] name` when greeting.
- `project.toml` template comment clarifies "personal preferences live in user.toml".

### Recommended layout (for a team repo)

Commit: `.wize/config/project.toml`, `.wize/config/tea.toml`, `.wize/planning/`, `.wize/solutioning/`, `.wize/implementation/tea/`, `.wize/implementation/retrospective/`, `.wize/knowledge/`, `.wize/custom/`, `AGENTS.md`.
Ignore (handled by the suggested block): `.wize/config/user.toml`, `.wize/scratch/`, `.wize/.local/`, `.wize/implementation/quick-dev-log.md`, and all generated adapter outputs (each developer runs `npx wize-dev-kit install` for their own IDE target).

## [0.1.3] — 2026-06-01

### Added

- **All 9 IDE adapters now ship real renderers** (previously 8 of them were stub printers). Each adapter writes files at the canonical path each harness expects:
  - **Claude Code** → `.claude/skills/wize-{code}/SKILL.md`
  - **Antigravity (Google)** → `.agent/skills/wize-{code}/SKILL.md` (singular `.agent`; `.antigravitycli/` is the CLI's own state and is left untouched)
  - **OpenAI Codex CLI** → `.agents/skills/wize-{code}/SKILL.md`
  - **Moonshot Kimi Code** → `.kimi/skills/wize-{code}/SKILL.md`
  - **Cursor** → `.cursor/rules/wize-{code}.mdc` (with `description`, `globs`, `alwaysApply` frontmatter)
  - **Windsurf (Codeium)** → `.windsurf/rules/wize-{code}.md`
  - **Continue.dev** → `.continue/prompts/wize-{code}.prompt` (`invokable: true` → slash command)
  - **OpenCode (sst/opencode)** → `.opencode/agents/wize-{code}.md` (personas, with `mode: primary` for Wizer and `mode: subagent` for the others) + `.opencode/commands/wize-{code}.md` (workflows/skills as slash commands)
  - **Generic fallback** → `.wize/agents/wize-{code}.md` + a root `AGENTS.md` baseline (read by Codex, Cursor, Windsurf and Antigravity even without their dedicated adapter)
- New shared module `tools/installer/render-shared.js` centralizes kit traversal, asset parsing, and the Anthropic-style SKILL.md emitter reused by Claude Code, Antigravity, Codex and Kimi adapters.
- Adapter test suite expanded from 12 → 25 passing tests, with one sanity test per adapter plus format-specific checks (Cursor frontmatter shape, Continue `invokable: true`, OpenCode primary/subagent mode split, generic AGENTS.md emission).

### Fixed

- Antigravity adapter previously created/touched nothing useful. It now emits skills at the correct location (`.agent/skills/`) and explicitly avoids `.antigravitycli/` (CLI state, owned by the Antigravity CLI itself).

### Notes

- Several harnesses inject custom skills at session startup; you may need to restart the IDE after `wize-dev-kit install` for slash commands to appear.

## [0.1.2] — 2026-05-31

### Added

- **Claude Code adapter is now functional.** `npx wize-dev-kit install` (when `claude-code` is selected as IDE target) generates `.claude/skills/wize-*/SKILL.md` for every agent, workflow and skill in the kit. Each SKILL.md uses the Claude Code skill frontmatter so the slash menu picks up `/wize-orchestrator`, `/wize-product-brief`, `/wize-create-prd`, `/wize-tea-gate`, etc.
- **`wize-help` reworked as an orchestrator-aware skill.** Moved from `core-skills/` to `orchestrator-skills/`. The skill instructs Wizer to read `.wize/config/project.toml` plus the state of `.wize/planning/`, `.wize/solutioning/`, `.wize/implementation/` and reply with a phase-aware "what to do next" answer. Four modes: default, `next`, `status`, `personas`.
- **Interactive prompts in the installer.** Profile and IDE-target selection now use arrow-keys + space (checkbox) via the `prompts` dependency. Non-TTY environments fall back to the previous number-based prompt automatically (preserves CI scriptability).
- Adapter test suite (`test/adapter-claude-code.test.js`) covering: per-agent SKILL.md emission, overlay-gate behavior (core-only vs full), `wize-help` content checks, dry-run safety.

### Changed

- Profile gating now lives inside the Claude Code adapter: overlay workflows (`wize-web-*`, `wize-app-*`) are only emitted when the corresponding overlay is in the selected profiles.

### Dependencies

- Added `prompts@^2.4.2` (1 sub-dependency, ~5 KB). Only used by the interactive installer; not bundled into the kit's runtime artifacts.

## [0.1.1] — 2026-05-31

### Changed

- `README.md`: `Install` section now appears right after the badges (was buried in the middle).
- `ROSTER.md`: rewritten entirely in English; Wizer's motto no longer references a personal name — now reads "I know the qwize methodology, I know the project — I activate the right agent."
- Installer: now asks **two** language questions separately (BMAD parity):
  - **Communication language** — how agents talk to you in chat.
  - **Document output language** — language used in generated files (`brief.md`, `prd.md`, `architecture.md`, gates, etc.).
  - Both stored under `[language]` in `.wize/config/project.toml`.
  - Includes a curated catalog of common BCP-47 codes (en, pt-BR, pt-PT, es, fr, de, it, zh-CN, ja, vi) with free-text fallback for any other locale.
- `package.json`: corrected `repository`, `homepage`, `bugs` to point at `qwize-br/wize-development-kit` (was `qwize/wize-dev-kit`).
- `package.json`: added `prepublishOnly` running tests + structural validators.

### Added

- `.github/workflows/publish.yml`: GitHub Actions workflow that publishes to npm on tag push (`v*`) using **Trusted Publishing** (OIDC). No long-lived `NPM_TOKEN` secret. Emits `--provenance` attestation.

## [0.1.0] — 2026-05-31

### Added

- Initial skeleton (v0.1.0 scaffold).
- 9-persona Marvel roster: Wizer, Pepper Potts, Peggy Carter, Maria Hill, Mantis, Nick Fury, Tony Stark, Hawkeye, Shuri.
- Three profile structure: Wize Dev Core + Wize Web Dev overlay + Wize App Development overlay.
- Test Architect (Hawkeye) with 6 canonical gates: risk, design, trace, nfr, review, gate.
- Whiteport Design Studio embedded: Pepper absorbs Saga (Analyst), Mantis absorbs Freya (Designer).
- Agent Builder skill set: `wize-create-agent`, `wize-create-skill`, `wize-create-workflow`.
- Multi-IDE adapters: Claude Code, Cursor, Windsurf, Codex, Continue, Kimi Code, OpenCode, Antigravity, generic fallback.
- Installer CLI skeleton with greenfield/brownfield detection.

### References

- Inspired by [BMAD Method v6.8.0](https://github.com/bmad-code-org/BMAD-METHOD).
- WDS module inspired by [bmad-method-wds-expansion](https://github.com/bmad-code-org/bmad-method-wds-expansion).

[Unreleased]: https://github.com/qwize-br/wize-development-kit/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/qwize-br/wize-development-kit/compare/v0.2.5...v0.3.0
[0.2.5]: https://github.com/qwize-br/wize-development-kit/compare/v0.2.4...v0.2.5
[0.2.4]: https://github.com/qwize-br/wize-development-kit/compare/v0.2.3...v0.2.4
[0.2.3]: https://github.com/qwize-br/wize-development-kit/compare/v0.2.2...v0.2.3
[0.2.2]: https://github.com/qwize-br/wize-development-kit/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/qwize-br/wize-development-kit/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/qwize-br/wize-development-kit/compare/v0.1.5...v0.2.0
[0.1.5]: https://github.com/qwize-br/wize-development-kit/compare/v0.1.4...v0.1.5
[0.1.4]: https://github.com/qwize-br/wize-development-kit/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/qwize-br/wize-development-kit/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/qwize-br/wize-development-kit/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/qwize-br/wize-development-kit/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/qwize-br/wize-development-kit/releases/tag/v0.1.0
