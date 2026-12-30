#!/usr/bin/env node
/*
 * wize-dev-kit — CLI entry point
 * Subcommands: install, update, uninstall, list, sync, agent, workflow, help
 *
 * v0.15.0 — Full-lifecycle CLI with install, update, uninstall, list, sync,
 * agent, workflow, validate, doctor, and document-project commands. Adapters
 * render for 11 IDE targets. Security overlay ships with 8 tools.
 * `install --yes` now enables all harnesses + all overlays by default.
 */
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');
const { execSync } = require('node:child_process');
const prompts = require('prompts');
const { applyGitignore, generateUserToml, ALIAS_BY_TARGET } = require('./setup-helpers.js');
const { cmdUpdate } = require('./commands/update.js');
const { loadProjectConfig } = require('./toml.js');
const { resolveRoot } = require('./project-root.js');
const { renderTargets } = require('./render-targets.js');
const { printUpdateHintIfAny } = require('./version-check.js');
const { cmdVersionCheck } = require('./commands/version-check.js');
const { cmdHydrate } = require('./commands/hydrate.js');
const { writeMarker } = require('./marker.js');
const { cmdHooks } = require('./commands/hooks.js');
const {
  checkInstallRoot, conflictingFlags, installedPin, resolveProjectName, resolveUserName,
  baselineDecision, resolveUninstallRoot
} = require('./install-plan.js');
const { gitContext } = require('./git-context.js');
const { cmdSync: cmdSyncReal } = require('./commands/sync.js');
const { cmdAgentList, cmdAgentCreate, cmdAgentEdit } = require('./commands/agent.js');
const { cmdDoctor, adapterTargetPath } = require('./commands/doctor.js');
const { cmdDocumentProject } = require('./commands/document-project.js');
const { cmdOpenbot } = require('./commands/openbot.js');
const { compose: composeOnboarding } = require('./onboarding.js');

const INTERACTIVE = process.stdout.isTTY && process.stdin.isTTY;

const KIT_ROOT = path.resolve(__dirname, '..', '..');
const KIT_VERSION = require(path.join(KIT_ROOT, 'package.json')).version;

const TARGETS = [
  { code: 'claude-code', label: 'Claude Code (.claude/skills/)', default: true },
  { code: 'copilot', label: 'GitHub Copilot (.github/skills/ + .github/agents/)', default: false },
  { code: 'cursor', label: 'Cursor (.cursor/rules/)', default: false },
  { code: 'windsurf', label: 'Windsurf', default: false },
  { code: 'codex', label: 'Codex', default: false },
  { code: 'continue', label: 'Continue', default: false },
  { code: 'kimi-code', label: 'Kimi Code', default: false },
  { code: 'hermes', label: 'Hermes Agent (.hermes/skills/)', default: false },
  { code: 'kiro', label: 'Kiro — AWS (.kiro/skills/)', default: false },
  { code: 'opencode', label: 'OpenCode', default: false },
  { code: 'antigravity', label: 'Antigravity (CLI + IDE)', default: false },
  { code: 'generic', label: 'Generic fallback (.wize/agents/)', default: true }
];

const PROFILES = [
  { code: 'core', label: 'Wize Dev Core', required: true },
  { code: 'web-overlay', label: 'Wize Web Dev (overlay)', required: false },
  { code: 'app-overlay', label: 'Wize App Development (overlay)', required: false },
  { code: 'security-overlay', label: 'Wize Security (AI Pentester overlay)', required: false }
];

// Common BCP-47 short codes. Users can type any other value freely.
const LANGUAGES = [
  { code: 'en',    label: 'English' },
  { code: 'pt-BR', label: 'Português (Brasil)' },
  { code: 'pt-PT', label: 'Português (Portugal)' },
  { code: 'es',    label: 'Español' },
  { code: 'fr',    label: 'Français' },
  { code: 'de',    label: 'Deutsch' },
  { code: 'it',    label: 'Italiano' },
  { code: 'zh-CN', label: '中文 (简体)' },
  { code: 'ja',    label: '日本語' },
  { code: 'vi',    label: 'Tiếng Việt' }
];

const HELP = `wize-dev-kit v${KIT_VERSION}

Usage:
  wize-dev-kit <command> [options]

Commands:
  install                 Install the kit at the repo root (interactive); on an installed project it only hydrates.
  update                  Converge to this kit: pin kit_version + managed .gitignore + AGENTS block; prepares chore/wize-kit-<v> in a temp worktree (--pr pushes + opens PR).
  hydrate                 Render this checkout from project.toml (worktree-safe; never touches tracked files).
  hooks <install|print>   Opt-in automation: hooks install [--claude] [--cursor] [--github-action]; hooks print <orca|claude|cursor|codex|github-action>.
  version-check [--json]  Check project pin, hydration and registry; names the next action (scriptable).
  uninstall               Remove the kit from the current repo (preserves code).
  list                    List installed agents, skills and workflows.
  sync                    Regenerate IDE adapters for active targets.
  agent <create|list>     Manage agents (built-in or custom).
  workflow <create|list>  Manage workflows.
  validate                Run schema + lint + dry-run validators.
  doctor [--json] [--strict]  Diagnose the kit + project state (hydration, skew, leaks) and suggest fixes.
  openbot <export|sync>   Agents for the OpenBot app: export [--for openbot|agentes-chat] [--profiles a,b] [--lang pt-BR] [--out <dir>] [--json] writes an import .zip (profile bot: only what works without a repository); sync [--dry-run] [--adopt] [--allow-outside] [--strict] [--json] [--team <file>] [--agents-dir <dir>] [--profiles a,b] [--lang pt-BR] refreshes imported agents in place.
  document-project        Document the current repo (quick | initial_scan | full_rescan | deep_dive); existing files are kept unless --force.
  help                    Show this message.

Documentation:
  ${KIT_ROOT}/README.md
  ${KIT_ROOT}/ARCH.md
  ${KIT_ROOT}/ROSTER.md
`;

function logo() {
  return [
    '',
    '  ╭─────────────────────────────────────────────╮',
    '  │           Wize Development Kit              │',
    `  │                  v${KIT_VERSION.padEnd(8)}                   │`,
    '  ╰─────────────────────────────────────────────╯',
    ''
  ].join('\n');
}

// Pipe-safe line reader.
//
// `readline.question()` has two bugs that bite us when stdin is a pipe (e.g.
// `printf ... | wize-dev-kit install` or our CI smoke test):
//   1. Opening a new createInterface per call closes stdin on .close().
//   2. Even with a shared interface, the second `question` after a single
//      empty line ("\n") never resolves — readline's question machinery
//      stalls in non-TTY mode.
//
// We replace it with an event-based queue: subscribe to `line` once, push
// resolved promises in order. Empty lines are propagated as `""`. EOF is
// treated as end of the queue (remaining waiters resolve with `""`).
let _rl = null;
let _queue = [];
let _waiters = [];

function getRl() {
  if (_rl) return _rl;
  _rl = readline.createInterface({ input: process.stdin, terminal: false });
  _rl.on('line', (line) => {
    if (_waiters.length) _waiters.shift()(line);
    else _queue.push(line);
  });
  _rl.on('close', () => {
    while (_waiters.length) _waiters.shift()('');
  });
  process.on('exit', () => { if (_rl) { _rl.close(); _rl = null; } });
  return _rl;
}

function prompt(question) {
  process.stdout.write(question);
  getRl();
  // In interactive mode, discard any residual lines left by previous
  // prompts (e.g. the prompts library) so this prompt always waits for
  // fresh user input. In non-TTY / piped mode, those queued lines are
  // intentional input and must be consumed in order.
  if (INTERACTIVE) {
    _queue = [];
  }
  if (_queue.length) return Promise.resolve(_queue.shift().trim());
  return new Promise(resolve => _waiters.push((line) => resolve(line.trim())));
}

async function confirm(question, defaultYes = true) {
  if (INTERACTIVE) {
    const { value } = await prompts({
      type: 'confirm',
      name: 'value',
      message: question,
      initial: defaultYes
    });
    if (value === undefined) process.exit(130);
    return value;
  }
  const hint = defaultYes ? '[Y/n]' : '[y/N]';
  const ans = (await prompt(`${question} ${hint} `)).toLowerCase();
  if (!ans) return defaultYes;
  return ans.startsWith('y');
}

async function promptText(question, defaultValue = '') {
  if (INTERACTIVE) {
    const { value } = await prompts({
      type: 'text',
      name: 'value',
      message: question,
      initial: defaultValue
    });
    if (value === undefined) process.exit(130);
    return value.trim();
  }
  const ans = (await prompt(`${question} [${defaultValue}]: `)).trim();
  return ans || defaultValue;
}

async function promptTextMandatory(question, defaultValue = '') {
  if (INTERACTIVE) {
    if (defaultValue) {
      const { keep } = await prompts({
        type: 'confirm',
        name: 'keep',
        message: `${question} (use "${defaultValue}"?)`,
        initial: true
      });
      if (keep === undefined) process.exit(130);
      if (keep) return defaultValue;
    }
    const { value } = await prompts({
      type: 'text',
      name: 'value',
      message: question
    });
    if (value === undefined) process.exit(130);
    const trimmed = value.trim();
    if (trimmed) return trimmed;
    if (defaultValue) return defaultValue;
    return promptTextMandatory(question, defaultValue);
  }
  // Non-TTY: keep asking until non-empty.
  for (;;) {
    const ans = (await prompt(`${question}: `)).trim();
    if (ans) return ans;
    if (defaultValue) return defaultValue;
    console.log('Please provide a value.');
  }
}

async function select(label, choices, defaultValue) {
  if (INTERACTIVE) {
    const initial = choices.findIndex(c => c.value === defaultValue);
    const { picked } = await prompts({
      type: 'select',
      name: 'picked',
      message: label,
      choices: choices.map(c => ({ title: c.title, value: c.value, description: c.description })),
      initial: initial === -1 ? 0 : initial
    });
    if (picked === undefined) process.exit(130);
    return picked;
  }
  // Non-TTY fallback: return default.
  return defaultValue;
}

async function selectLanguage(label, defaultCode = 'en') {
  if (INTERACTIVE) {
    const choices = LANGUAGES.map(l => ({
      title: `${l.code.padEnd(6)} — ${l.label}`,
      value: l.code,
      description: l.code === defaultCode ? 'default' : undefined
    }));
    choices.push({ title: 'Other (type a custom BCP-47 code)…', value: '__custom' });
    const initial = LANGUAGES.findIndex(l => l.code === defaultCode);
    const { picked } = await prompts({
      type: 'select',
      name: 'picked',
      message: label,
      choices,
      initial: initial === -1 ? 0 : initial
    });
    if (picked === undefined) process.exit(130);
    if (picked === '__custom') {
      const { custom } = await prompts({
        type: 'text',
        name: 'custom',
        message: 'Type a BCP-47 language code (e.g. ko, ar, nl, ru)',
        initial: defaultCode,
        validate: v => /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(v) || 'use a valid code like "en" or "pt-BR"'
      });
      return custom || defaultCode;
    }
    return picked;
  }
  // Non-TTY fallback: number-driven.
  console.log(`\n${label}:`);
  LANGUAGES.forEach((l, i) => {
    const def = l.code === defaultCode ? '(default)' : '';
    console.log(`  ${String(i + 1).padStart(2)}. ${l.code.padEnd(6)} — ${l.label} ${def}`);
  });
  const ans = (await prompt(`Pick a number, type a code, or ENTER for ${defaultCode}: `)).trim();
  if (!ans) return defaultCode;
  const asNum = parseInt(ans, 10);
  if (!isNaN(asNum) && asNum >= 1 && asNum <= LANGUAGES.length) return LANGUAGES[asNum - 1].code;
  return ans;
}

async function multiSelect(label, items, isSelected = i => i.default) {
  if (INTERACTIVE) {
    const { picked } = await prompts({
      type: 'multiselect',
      name: 'picked',
      message: label,
      hint: '↑/↓ navigate · space toggle · enter confirm',
      instructions: false,
      choices: items.map(it => ({
        title: it.label + (it.required ? ' (required)' : ''),
        value: it.code,
        selected: it.required || isSelected(it),
        disabled: it.required
      }))
    });
    if (picked === undefined) process.exit(130);
    const codes = new Set(picked);
    for (const req of items.filter(i => i.required)) codes.add(req.code);
    return items.filter(it => codes.has(it.code));
  }
  // Non-TTY fallback.
  console.log(`\n${label}:`);
  items.forEach((it, i) => {
    const star = it.required ? '★ ' : '  ';
    const def = isSelected(it) ? '(default on)' : '';
    console.log(`  ${i + 1}. ${star}${it.label} ${def}`);
  });
  const ans = await prompt('Pick numbers (comma-separated) or ENTER for defaults: ');
  if (!ans) return items.filter(it => it.required || isSelected(it));
  const indices = ans.split(',').map(s => parseInt(s.trim(), 10) - 1).filter(i => !isNaN(i));
  const picked = indices.map(i => items[i]).filter(Boolean);
  for (const req of items.filter(i => i.required)) {
    if (!picked.includes(req)) picked.push(req);
  }
  return picked;
}

function isGitRepo(dir) {
  return gitContext(dir).isRepo;
}

function detectBrownfield(dir) {
  const signals = [];
  if (fs.existsSync(path.join(dir, 'package.json'))) signals.push('package.json');
  if (fs.existsSync(path.join(dir, 'pubspec.yaml'))) signals.push('pubspec.yaml');
  if (fs.existsSync(path.join(dir, 'Cargo.toml'))) signals.push('Cargo.toml');
  if (fs.existsSync(path.join(dir, 'go.mod'))) signals.push('go.mod');
  if (fs.existsSync(path.join(dir, 'src'))) signals.push('src/');
  return { brownfield: signals.length > 0, signals };
}

function mkdirp(p) {
  fs.mkdirSync(p, { recursive: true });
}

function writeIfMissing(file, content) {
  if (fs.existsSync(file)) return false;
  mkdirp(path.dirname(file));
  fs.writeFileSync(file, content, 'utf-8');
  return true;
}

const WIZE_DIRS = [
  '.wize',
  '.wize/config',
  '.wize/planning',
  '.wize/planning/ux',
  '.wize/planning/ux/ux-design',
  '.wize/planning/ux/design-system',
  '.wize/solutioning',
  '.wize/solutioning/adrs',
  '.wize/solutioning/epics',
  '.wize/solutioning/stories',
  '.wize/solutioning/design-system',
  '.wize/implementation',
  '.wize/implementation/tea',
  '.wize/implementation/tea/nfr',
  '.wize/knowledge',
  '.wize/knowledge/document-project',
  '.wize/knowledge/decisions',
  '.wize/custom',
  '.wize/custom/agents',
  '.wize/custom/skills',
  '.wize/custom/workflows'
];

function projectToml({ profiles, targets, communication_language, document_output_language, project_name }) {
  const profileLine = profiles.map(p => `"${p.code}"`).join(', ');
  const targetLine = targets.map(t => `"${t.code}"`).join(', ');
  return `# Wize Development Kit — project config
# Generated at install. Commit this file. Personal preferences live in user.toml.

[project]
name = "${project_name}"
kit_version = "${KIT_VERSION}"

[install]
profiles = [${profileLine}]
ide_targets = [${targetLine}]

[language]
# Language used when agents talk to the team in chat.
communication = "${communication_language}"
# Language used when agents write artifacts to disk
# (brief.md, prd.md, architecture.md, gate.md, etc.).
document_output = "${document_output_language}"

[paths]
output_root    = ".wize"
planning       = ".wize/planning"
solutioning    = ".wize/solutioning"
implementation = ".wize/implementation"
knowledge      = ".wize/knowledge"
`;
}

function teaToml() {
  return `# Wize TEA (Hawkeye) — policy config
# Edit to flip to enforcing mode for CI gating.

[policy]
mode = "advisory"   # "advisory" | "enforcing"

[gates]
risk    = { granularity = "once-after-architecture" }
design  = { granularity = "per-story" }
trace   = { granularity = "per-story" }
nfr     = { granularity = "per-epic" }
review  = { granularity = "per-story" }
gate    = { granularity = "per-story" }
`;
}

function renderAdapters({ kitRoot, projectRoot, targets, profiles }) {
  return renderTargets({ kitRoot, projectRoot, targets, profiles }).adapters;
}

// Flags that never take a value: the next token stays positional.
const BOOLEAN_FLAGS = new Set([
  'yes', 'json', 'quiet', 'strict', 'check', 'dry-run', 'if-needed', 'no-delegate',
  'no-notice', 'no-render', 'in-place', 'pr', 'allow-downgrade', 'exit-code',
  'refresh', 'here', 'force', 'baseline', 'claude', 'cursor', 'github-action', 'adopt', 'allow-outside'
]);

// Parse --key value and --flag from an argv slice. Returns { flags, positional }.
function parseArgs(args) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const eq = key.indexOf('=');
      if (eq !== -1) {
        const name = key.slice(0, eq);
        const value = key.slice(eq + 1);
        // `--adopt=false` must not read as on: booleans take true/false/1/0.
        if (BOOLEAN_FLAGS.has(name) && /^(true|1)$/i.test(value)) flags[name] = true;
        else if (BOOLEAN_FLAGS.has(name) && /^(false|0)$/i.test(value)) flags[name] = false;
        else flags[name] = value;
      } else if (BOOLEAN_FLAGS.has(key)) {
        flags[key] = true;
      } else if (i + 1 < args.length && !args[i + 1].startsWith('--')) {
        flags[key] = args[++i];
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(a);
    }
  }
  return { flags, positional };
}

// Drops `--name value` / `--name=value` pairs, value included, so a
// sub-command's own option parser never sees them.
function stripValueFlags(args, names) {
  const out = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const key = a.startsWith('--') ? a.slice(2).split('=')[0] : null;
    if (key && names.includes(key)) {
      if (!a.includes('=') && i + 1 < args.length && !args[i + 1].startsWith('--')) i++;
      continue;
    }
    out.push(a);
  }
  return out;
}

function resolveProfiles(flags) {
  if (!flags.profiles) return null;
  const codes = flags.profiles.split(',').map(s => s.trim()).filter(Boolean);
  const resolved = [];
  for (const c of codes) {
    const p = PROFILES.find(p => p.code === c);
    if (p) resolved.push(p);
    else console.log(`⚠  perfil desconhecido: "${c}" — ignorado`);
  }
  if (resolved.length === 0) return null;
  return resolved;
}

function resolveTargets(flags) {
  if (!flags.targets) return null;
  const codes = flags.targets.split(',').map(s => s.trim()).filter(Boolean);
  const resolved = [];
  for (const c of codes) {
    const t = TARGETS.find(t => t.code === c);
    if (t) resolved.push(t);
    else console.log(`⚠  target desconhecido: "${c}" — ignorado`);
  }
  if (resolved.length === 0) return null;
  return resolved;
}

function resolveLang(flags) {
  if (!flags.lang) return null;
  const code = flags.lang.trim();
  if (/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(code)) return code;
  console.log(`⚠  código de idioma inválido: "${code}" — usando pt-BR`);
  return null;
}

// --yes quick install: everything on. All harnesses + all overlays, so
// `npx wize-dev-kit install --yes` is a true one-shot full install.
function defaultProfiles() {
  return PROFILES.slice();
}

function defaultTargets() {
  return TARGETS.slice();
}

async function cmdInstall(args) {
  const cwd = process.cwd();
  const { flags } = parseArgs(args);
  const dryRun = !!flags['dry-run'];
  const nonInteractive = !!flags.yes;

  const guard = checkInstallRoot({ cwd, flags });
  if (guard.status === 'nested') {
    console.error(`✖ ${guard.message}`);
    process.exit(1);
  }
  if (guard.status === 'primary') {
    if (nonInteractive) {
      console.log(`wize: ${guard.message}; skipping install`);
      return;
    }
    console.error(`✖ ${guard.message}`);
    process.exit(1);
  }
  if (guard.status === 'subdir') {
    if (nonInteractive) {
      console.error(`✖ ${guard.message}`);
      process.exit(1);
    }
    console.log(`\n⚠ ${cwd} não é a raiz do repositório git (${guard.toplevel}).`);
    const ok = await confirm('Instalar aqui mesmo assim?', false);
    if (!ok) process.exit(1);
  }

  // Existing project: never reconfigure. Hydrate this checkout and stop, so
  // `install --yes` stays safe in worktree hooks.
  if (guard.installed) {
    const pin = installedPin(cwd);
    const conflicts = conflictingFlags({ flags, root: cwd });
    if (conflicts.length) {
      console.error(`✖ ${conflicts.join(', ')} differ from .wize/config/project.toml: edit [install] in .wize/config/project.toml, then run hydrate`);
      process.exit(1);
    }
    console.log(`kit already installed (kit_version ${pin}): hydrating; run \`npx wize-dev-kit@latest update\` to refresh the managed .gitignore / AGENTS block`);
    if (dryRun) {
      console.log('[DRY-RUN] Executaria hydrate. Nenhum arquivo foi modificado.');
      return;
    }
    const r = cmdHydrate({
      kitRoot: KIT_ROOT,
      binary: KIT_VERSION,
      projectRoot: cwd,
      flags: { 'no-delegate': !!flags['no-delegate'], quiet: !!flags.quiet, 'no-notice': !!flags['no-notice'] }
    });
    process.exitCode = r.exitCode || 0;
    return;
  }

  console.log(logo());
  if (dryRun) console.log('[DRY-RUN] Nenhum arquivo será modificado.\n');
  console.log('Instalando Wize Development Kit em:', cwd);

  if (!isGitRepo(cwd)) {
    console.log('\n⚠ não é um repositório git. Inicialize o git primeiro ou prossiga por sua conta e risco.');
    if (nonInteractive) {
      console.log('Modo não-interativo: abortando. Use --yes apenas em repositórios git.');
      process.exit(1);
    }
    const ok = await confirm('Continuar mesmo assim?', false);
    if (!ok) process.exit(1);
  }

  const detection = detectBrownfield(cwd);
  if (detection.brownfield) {
    console.log(`\nSinais de brownfield detectados: ${detection.signals.join(', ')}`);
  } else {
    console.log('\nRepositório greenfield detectado.');
  }

  // Resolve flags or fall back to interactive prompts.
  let project_name, profiles, targets, communication_language, document_output_language, user_name, wantsGitignore;

  if (nonInteractive) {
    project_name = resolveProjectName({ flags, cwd, ctx: guard.ctx });
    profiles = resolveProfiles(flags) || defaultProfiles();
    targets = resolveTargets(flags) || defaultTargets();
    communication_language = resolveLang(flags) || 'pt-BR';
    document_output_language = resolveLang(flags) || communication_language;
    user_name = resolveUserName({ flags, cwd, nonInteractive: true });
    wantsGitignore = true;
  } else {
    const defaultProject = resolveProjectName({ flags, cwd, ctx: guard.ctx });
    project_name = (await promptText(`Nome do projeto`, defaultProject)) || defaultProject;
    profiles = await multiSelect('Selecione o(s) perfil(is) para instalar', PROFILES);
    targets = await multiSelect('Selecione o(s) IDE target(s)', TARGETS);

    communication_language = await selectLanguage(
      'Idioma de comunicação (como os agentes vão falar com você no chat)',
      'pt-BR'
    );
    document_output_language = await selectLanguage(
      `Idioma dos documentos (idioma usado nos arquivos gerados; ENTER para "${communication_language}")`,
      communication_language
    );

    const defaultName = resolveUserName({ flags, cwd }) || (os.userInfo().username || '').trim();
    user_name = await promptTextMandatory(
      'Como os agentes devem te chamar?',
      defaultName
    );

    wantsGitignore = await confirm(
      'Adicionar as entradas sugeridas ao .gitignore (user.toml + scratch + outputs de adapters)?',
      true
    );
  }

  // Show resolved config.
  console.log(`\nConfiguração:`);
  console.log(`  Projeto:       ${project_name}`);
  console.log(`  Perfis:        ${profiles.map(p => p.code).join(', ')}`);
  console.log(`  IDE targets:   ${targets.map(t => t.code).join(', ')}`);
  console.log(`  Idioma comm:   ${communication_language}`);
  console.log(`  Idioma docs:   ${document_output_language}`);
  if (user_name) console.log(`  Nome:          ${user_name}`);
  if (dryRun) console.log(`  Modo:          dry-run`);

  if (dryRun) {
    console.log('\n[DRY-RUN] Criaria estrutura .wize/:');
    for (const dir of WIZE_DIRS) console.log(`  - ${dir}/`);
    console.log(`[DRY-RUN] Escreveria .wize/config/project.toml`);
    console.log(`[DRY-RUN] Escreveria .wize/config/user.toml`);
    console.log(`[DRY-RUN] Escreveria .wize/config/tea.toml`);
    if (wantsGitignore) console.log(`[DRY-RUN] Atualizaria .gitignore`);
    console.log(`\n[DRY-RUN] Geraria adapters para: ${targets.map(t => t.code).join(', ')}`);
    console.log('\n[DRY-RUN] Concluído. Nenhum arquivo foi modificado.');
    return;
  }

  console.log('\nCriando estrutura .wize/...');
  for (const dir of WIZE_DIRS) mkdirp(path.join(cwd, dir));

  writeIfMissing(path.join(cwd, '.wize/config/project.toml'), projectToml({
    profiles, targets, communication_language, document_output_language, project_name
  }));
  writeIfMissing(path.join(cwd, '.wize/config/user.toml'), generateUserToml({ name: user_name }));
  writeIfMissing(path.join(cwd, '.wize/config/tea.toml'), teaToml());

  console.log('✓ .wize/ criado');
  console.log(`✓ perfis: ${profiles.map(p => p.code).join(', ')}`);
  console.log(`✓ ide targets: ${targets.map(t => t.code).join(', ')}`);
  if (user_name) console.log(`✓ user.toml: agentes vão te chamar de "${user_name}"`);

  if (profiles.some(p => p.code === 'security-overlay')) {
    console.log('\n⚠  security-overlay selecionado — uso autorizado apenas.');
    console.log('   Uso autorizado. Você é responsável por obter permissão antes de testar alvos que não são seus.');
    console.log('   O kit detecta alvos fora do scope.md e recusa automaticamente; ainda assim, use com responsabilidade.');
  }

  if (wantsGitignore) {
    const r = applyGitignore(cwd);
    if (r.changed) console.log(`✓ .gitignore ${r.mode} com o bloco wize-dev-kit`);
    else           console.log(`= .gitignore já está atualizado`);
  } else {
    console.log('= .gitignore não modificado (você optou por não adicionar as entradas sugeridas)');
  }

  console.log('\nGerando adapters IDE...');
  const renderResults = renderAdapters({
    kitRoot: KIT_ROOT,
    projectRoot: cwd,
    targets,
    profiles
  });
  for (const r of renderResults) {
    if (r.skipped) console.log(`  - ${r.code}: pulado (${r.reason})`);
    else if (r.error) console.log(`  ✖ ${r.code}: ${r.error}`);
    else console.log(`  ✓ ${r.code}: ${r.written + r.unchanged} arquivo(s) emitidos`);
  }
  if (!renderResults.some(r => r.error)) {
    writeMarker(cwd, {
      kit_version: KIT_VERSION,
      pin: KIT_VERSION,
      targets: targets.map(t => t.code),
      profiles: profiles.map(p => p.code),
      counts: {
        written: renderResults.reduce((n, r) => n + (r.written || 0), 0),
        unchanged: renderResults.reduce((n, r) => n + (r.unchanged || 0), 0),
        skipped_tracked: 0
      },
      delegated: false,
      rendered_with: KIT_VERSION
    });
  }

  const baseline = baselineDecision({ root: cwd, flags, brownfield: detection.brownfield });
  if (baseline.reason === 'env' && (detection.brownfield || flags.baseline)) {
    console.log('\nWIZE_SKIP_BASELINE=1 — baseline não será executado.');
  } else if (baseline.reason === 'exists') {
    console.log('\nBaseline já existe em .wize/knowledge/document-project/; não será executado (use --baseline ou `wize-dev-kit document-project`).');
  } else if (baseline.run) {
    if (!INTERACTIVE || nonInteractive) {
      console.log('\nInstalação não-interativa detectada; executando baseline rápido...');
      cmdDocumentProject({ kitRoot: KIT_ROOT, projectRoot: cwd, args: ['quick'], opts: { log: console.log } });
    } else {
      const mode = await select(
        'Documentar o repositório existente agora?',
        [
          { title: 'Baseline rápido (padrão, 6 arquivos)', value: 'quick' },
          { title: 'Scan inicial (documentos de padrão + condicionais)', value: 'initial_scan' },
          { title: 'Rescan completo (arquiva estado anterior, re-executa)', value: 'full_rescan' },
          { title: 'Pular documentação por enquanto', value: 'skip' }
        ],
        'quick'
      );
      if (mode !== 'skip') {
        cmdDocumentProject({ kitRoot: KIT_ROOT, projectRoot: cwd, args: [mode], opts: { log: console.log } });
      } else {
        console.log('\nDocumentação pulada. Execute `wize-dev-kit document-project` depois.');
      }
    }
  }

  console.log('\n──────────────────────────────────────────────────────────────');
  console.log('Concluído.');
  console.log('');
  console.log('⚠  Reinicie seu IDE — muitos harnesses carregam skills apenas na inicialização.');
  console.log(composeOnboarding(detection, profiles));
  console.log('');
  console.log('Mantenha o kit sincronizado:');
  console.log('  • `npx wize-dev-kit hydrate`    renderizar um checkout novo ou worktree (sem tocar em arquivos versionados)');
  console.log('  • `npx wize-dev-kit update --pr`  atualizar o kit numa branch isolada e abrir o PR');
  console.log('  • `npx wize-dev-kit hooks install`  hydrate automático ao criar worktrees');
  console.log('  • `npx wize-dev-kit sync`       re-renderizar adapters após editar config');
  console.log('  • `npx wize-dev-kit agent list | create | edit <code>`  gerenciar agentes');
  console.log('──────────────────────────────────────────────────────────────');
}

// AGENTS.md signature — used to detect whether the file was generated by the kit.
const AGENTS_SIGNATURE = '# Agents — Wize Development Kit';

function isKitAgentsMd(filePath) {
  if (!fs.existsSync(filePath)) return false;
  try {
    const head = fs.readFileSync(filePath, 'utf-8').slice(0, 200);
    return head.includes(AGENTS_SIGNATURE);
  } catch { return false; }
}

// Delete wize-* entries from an adapter target directory. Returns count of
// removed items (files + dirs). Safe: only deletes entries whose name starts
// with "wize-".
function cleanAdapterTarget(targetDir) {
  if (!fs.existsSync(targetDir)) return 0;
  let count = 0;
  let entries;
  try { entries = fs.readdirSync(targetDir); } catch { return 0; }
  for (const name of entries) {
    if (!name.startsWith('wize-')) continue;
    const full = path.join(targetDir, name);
    try {
      fs.rmSync(full, { recursive: true, force: true });
      count++;
    } catch { /* skip permission errors */ }
  }
  return count;
}

async function cmdUninstall(args) {
  const { flags } = parseArgs(args || []);
  const dryRun = !!flags['dry-run'];
  const target = resolveUninstallRoot({ cwd: process.cwd(), flags, env: process.env });
  const root = target.root;

  console.log(`uninstalling from ${root}`);
  if (target.refused) {
    console.error(`✖ run from ${root} or pass --root ${root}`);
    process.exit(1);
  }

  if (dryRun) console.log('[DRY-RUN] Nenhum arquivo será removido.\n');

  const wizeDir = path.join(root, '.wize');
  if (!fs.existsSync(wizeDir)) {
    console.log('Nenhuma pasta .wize/ encontrada aqui.');
    return;
  }

  // Read project.toml to discover which IDE targets were configured.
  let ideTargets = [];
  try {
    const cfg = loadProjectConfig(root);
    ideTargets = (cfg.install && cfg.install.ide_targets) || [];
  } catch { /* project.toml may be missing or corrupt */ }

  // Build the list of what would be removed.
  const toRemove = [];

  // 1. Adapter target dirs (wize-* entries).
  const adapterDirs = [];
  for (const code of ideTargets) {
    const dir = adapterTargetPath(code, root);
    if (!dir) continue;
    if (!fs.existsSync(dir)) continue;
    let entries;
    try { entries = fs.readdirSync(dir); } catch { continue; }
    for (const name of entries) {
      if (!name.startsWith('wize-')) continue;
      adapterDirs.push({ target: code, dir, name, full: path.join(dir, name) });
    }
  }
  // The `wize` alias entrypoints do not start with "wize-": remove them by
  // exact path, never by prefix.
  for (const code of ideTargets) {
    for (const alias of ALIAS_BY_TARGET[code] || []) {
      const full = path.join(root, alias.replace(/\/$/, ''));
      try { fs.lstatSync(full); } catch { continue; }
      adapterDirs.push({ target: code, dir: path.dirname(full), name: alias, full, alias: true });
    }
  }

  // 2. .wize/ directory.
  toRemove.push({ kind: 'diretório', path: wizeDir, label: '.wize/' });

  // 3. AGENTS.md if kit-generated.
  const agentsMd = path.join(root, 'AGENTS.md');
  if (isKitAgentsMd(agentsMd)) {
    toRemove.push({ kind: 'arquivo', path: agentsMd, label: 'AGENTS.md' });
  }

  // Show what will be removed.
  if (adapterDirs.length > 0) {
    console.log('Arquivos de adapter que serão removidos:');
    const byTarget = {};
    for (const a of adapterDirs) {
      byTarget[a.target] = byTarget[a.target] || [];
      byTarget[a.target].push(a.name);
    }
    for (const [code, names] of Object.entries(byTarget)) {
      console.log(`  ${code}: ${names.length} entrada(s) (${names.slice(0, 5).join(', ')}${names.length > 5 ? '...' : ''})`);
    }
    const aliases = adapterDirs.filter(a => a.alias);
    if (aliases.length > 0) {
      console.log(`  alias wize (caminho exato): ${aliases.map(a => path.relative(root, a.full)).join(', ')}`);
    }
  } else {
    console.log('Nenhum arquivo de adapter wize-* encontrado.');
  }

  console.log(`\nSerá removido:`);
  for (const item of toRemove) {
    console.log(`  - ${item.label} (${item.kind})`);
  }
  if (adapterDirs.length > 0) {
    console.log(`  - ${adapterDirs.length} entrada(s) wize-* nos diretórios de adapter`);
  }

  if (dryRun) {
    console.log('\n[DRY-RUN] Concluído. Nenhum arquivo foi removido.');
    return;
  }

  const totalItems = toRemove.length + adapterDirs.length;
  if (totalItems === 0) {
    console.log('\nNada para remover.');
    return;
  }

  const ok = await confirm(`\nRemover ${totalItems} item(ns)? O código-fonte do seu projeto não será afetado.`, false);
  if (!ok) {
    console.log('Cancelado.');
    return;
  }

  // Capture AGENTS.md status before deletion.
  const hadAgentsMd = isKitAgentsMd(agentsMd);

  // Delete adapter entries first.
  let adapterCount = 0;
  for (const a of adapterDirs) {
    try {
      fs.rmSync(a.full, { recursive: true, force: true });
      adapterCount++;
    } catch (err) {
      console.log(`  ✖ erro ao remover ${a.name}: ${err.message}`);
    }
  }

  // Delete .wize/ and AGENTS.md.
  for (const item of toRemove) {
    try {
      fs.rmSync(item.path, { recursive: true, force: true });
    } catch (err) {
      console.log(`  ✖ erro ao remover ${item.label}: ${err.message}`);
    }
  }

  console.log(`\n✓ Removido: .wize/ + ${adapterCount} entrada(s) de adapter`);
  if (hadAgentsMd) console.log('✓ AGENTS.md removido');
  console.log('\nO código-fonte do seu projeto não foi alterado.');
}

function cmdList() {
  console.log(logo());
  console.log('Agents:');
  const list = [
    ['wize-orchestrator', 'Wizer'],
    ['wize-agent-analyst', 'Pepper Potts'],
    ['wize-agent-tech-writer', 'Peggy Carter'],
    ['wize-agent-pm', 'Maria Hill'],
    ['wize-agent-ux-designer', 'Mantis'],
    ['wize-agent-solution-strategist', 'Nick Fury'],
    ['wize-agent-architect', 'Tony Stark'],
    ['wize-agent-test-architect', 'Hawkeye'],
    ['wize-agent-dev', 'Shuri']
  ];
  for (const [code, name] of list) console.log(`  ${code.padEnd(36)} ${name}`);
  console.log(`  ${'wize-sec-red-teamer'.padEnd(36)} Natasha Romanoff  (security-overlay, opt-in)`);

  console.log('\nWorkflows directories:');
  const phases = ['1-analysis', '2-plan', '3-solutioning', '4-implementation'];
  for (const phase of phases) {
    const dir = path.join(KIT_ROOT, 'src/method-skills', phase);
    if (!fs.existsSync(dir)) continue;
    console.log(`  ${phase}:`);
    for (const entry of fs.readdirSync(dir)) {
      if (entry.startsWith('wize-')) console.log(`    - ${entry}`);
    }
  }
}

function cmdSync(projectRoot) {
  return cmdSyncReal({ kitRoot: KIT_ROOT, projectRoot });
}

function cmdAgent(args, projectRoot) {
  const sub = args[0] || 'list';
  const rest = args.slice(1);
  const ctx = { kitRoot: KIT_ROOT, projectRoot };
  if (sub === 'list')   return cmdAgentList(ctx);
  if (sub === 'create') return cmdAgentCreate(ctx);
  if (sub === 'edit')   return cmdAgentEdit({ ...ctx, code: rest[0] });
  console.log(`Unknown agent subcommand: ${sub}`);
  console.log('Available: list | create | edit <code>');
}

function cmdWorkflow(args) {
  const sub = args[0] || 'list';
  if (sub === 'list') return cmdList();
  if (sub === 'create') {
    console.log('(stub) Interactive workflow creation. See src/builder-skills/wize-create-workflow/workflow.md.');
    return;
  }
  console.log(`Unknown workflow subcommand: ${sub}`);
}

function cmdValidate() {
  require('./validators/run-all.js')(KIT_ROOT);
}

// Commands worth nudging the user about when a newer version exists. Skipped
// for `update` (already updating), `install` (already setting up), `uninstall`
// (already leaving), `validate` (developer-tool), `hydrate` (runs unattended
// in worktree hooks and prints its own notice) and `version` (the user is
// already asking about versions). The hint never waits on the network.
const HINT_COMMANDS = new Set(['list', 'sync', 'agent', 'workflow', 'help', 'doctor', 'document-project']);

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const { flags } = parseArgs(rest);
  const rootFor = () => resolveRoot({ flags, env: process.env, cwd: process.cwd(), forCommand: cmd });
  const hint = () => printUpdateHintIfAny(KIT_VERSION, { projectRoot: rootFor(), argv: process.argv.slice(2) });
  if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h') {
    await hint();
    console.log(HELP);
    return;
  }
  // `<command> --help` never runs the command: update, sync, hydrate, install
  // and uninstall all change files.
  if (rest.includes('--help') || rest.includes('-h')) {
    console.log(HELP);
    return;
  }
  if (HINT_COMMANDS.has(cmd)) {
    await hint();
  }
  switch (cmd) {
    case 'install':   return cmdInstall(rest);
    case 'update': {
      const r = await cmdUpdate({ kitRoot: KIT_ROOT, projectRoot: rootFor(), opts: flags });
      process.exitCode = r.exitCode || 0;
      return;
    }
    case 'hydrate': {
      let exitCode = 0;
      try {
        const r = cmdHydrate({ kitRoot: KIT_ROOT, binary: KIT_VERSION, projectRoot: rootFor(), flags });
        exitCode = r.exitCode;
      } catch (err) {
        console.error(`wize: hydrate: ${err && err.message ? err.message : err}; run: npx --yes wize-dev-kit@latest hydrate`);
        exitCode = flags.strict ? 1 : 0;
      }
      process.exitCode = exitCode;
      return;
    }
    case 'hooks': {
      const r = cmdHooks({ projectRoot: rootFor(), args: parseArgs(rest).positional, flags });
      process.exitCode = r.exitCode || 0;
      return;
    }
    case 'version-check': {
      const r = await cmdVersionCheck({
        currentVersion: KIT_VERSION,
        kitRoot: KIT_ROOT,
        projectRoot: rootFor(),
        json: !!flags.json,
        refresh: !!flags.refresh,
        quiet: !!flags.quiet,
        exitCode: !!flags['exit-code']
      });
      process.exitCode = r.exitCode || 0;
      return;
    }
    case 'uninstall': return cmdUninstall(rest);
    case 'list':      return cmdList();
    case 'sync':      return cmdSync(rootFor());
    case 'agent':     return cmdAgent(stripValueFlags(rest, ['root']), rootFor());
    case 'workflow':  return cmdWorkflow(rest);
    case 'validate':  return cmdValidate();
    case 'doctor': {
      const r = await cmdDoctor({ kitRoot: KIT_ROOT, projectRoot: rootFor(), opts: { json: !!flags.json, strict: !!flags.strict } });
      process.exitCode = r.exitCode || 0;
      return;
    }
    case 'document-project':
      return cmdDocumentProject({
        kitRoot: KIT_ROOT,
        projectRoot: rootFor(),
        args: stripValueFlags(rest, ['root']),
        opts: { log: console.log }
      });
    case 'openbot': {
      const r = cmdOpenbot({ kitRoot: KIT_ROOT, projectRoot: rootFor(), args: parseArgs(rest).positional, flags });
      process.exitCode = r.exitCode || 0;
      return;
    }
    case 'version':
    case '--version':
    case '-v':
      console.log(`wize-dev-kit v${KIT_VERSION}`);
      return;
    default:
      console.log(`Unknown command: ${cmd}\n`);
      console.log(HELP);
      process.exit(1);
  }
}

main().catch(err => {
  console.error('\n✖ wize-dev-kit failed:', err && err.message ? err.message : err);
  process.exit(1);
});
