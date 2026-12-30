// Shared helpers used by all IDE adapters: kit traversal, asset parsing,
// and renderers for the Anthropic-style "SKILL.md" format (Claude Code,
// Antigravity, OpenAI Codex, Kimi Code all use it verbatim).
//
// Adapters that need a different format (Cursor .mdc, Windsurf, Continue,
// OpenCode) consume the parsed assets via collectAssets() and then render
// per their own conventions.

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { walkAgents, walkWorkflows, walkSkills } = require('./validators/walk.js');

// Shared block-scalar reader used by both readYamlField (agent.yaml) and
// readFrontmatter (skill.md / workflow.md). Returns { value, nextIndex }.
function readBlockScalar(lines, startIndex, folded) {
  const collected = [];
  let baseIndent = null;
  let i = startIndex;
  for (; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') { collected.push(''); continue; }
    const indent = line.match(/^(\s*)/)[1].length;
    if (indent === 0) break; // dedent to a sibling top-level key ends the block
    if (baseIndent === null) baseIndent = indent;
    collected.push(line.slice(baseIndent));
  }
  while (collected.length && collected[collected.length - 1] === '') collected.pop();
  if (folded) {
    const value = collected.reduce((acc, ln, idx) => {
      if (idx === 0) return ln;
      if (ln === '' || collected[idx - 1] === '') return acc + '\n' + ln;
      return acc + ' ' + ln;
    }, '').trim();
    return { value, nextIndex: i };
  }
  return { value: collected.join('\n').trim(), nextIndex: i };
}

function readYamlField(content, field) {
  const lines = content.split('\n');
  const keyRe = new RegExp('^' + field + ':\\s*(.*)$');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(keyRe);
    if (!m) continue;
    const inline = m[1].trim();

    // Block scalar (| literal, > folded) with optional chomp/indent indicator.
    const block = inline.match(/^([|>])[+-]?\d*\s*$/);
    if (block) {
      return readBlockScalar(lines, i + 1, block[1] === '>').value;
    }

    // Inline scalar: quoted or plain.
    const q = inline.match(/^"([^"]*)"$/) || inline.match(/^'([^']*)'$/);
    return (q ? q[1] : inline).trim();
  }
  return null;
}

function readFrontmatter(content) {
  if (!content.startsWith('---')) return {};
  const end = content.indexOf('\n---', 3);
  if (end === -1) return {};
  const lines = content.slice(3, end).split('\n');
  const out = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(/^([a-zA-Z_][a-zA-Z0-9_-]*):\s*(.*?)\s*$/);
    if (!m) continue;
    const key = m[1];
    const inline = m[2].trim();

    // Block scalar (| literal, > folded) with optional chomp/indent indicator.
    const block = inline.match(/^([|>])[+-]?\d*\s*$/);
    if (block) {
      const result = readBlockScalar(lines, i + 1, block[1] === '>');
      out[key] = result.value;
      i = result.nextIndex - 1; // -1 because the for loop will increment
      continue;
    }

    // Inline scalar: quoted or plain.
    const q = inline.match(/^"([^"]*)"$/) || inline.match(/^'([^']*)'$/);
    out[key] = (q ? q[1] : inline).trim();
  }
  return out;
}

function bodyAfterFrontmatter(content) {
  if (!content.startsWith('---')) return content;
  const end = content.indexOf('\n---', 3);
  if (end === -1) return content;
  return content.slice(end + 4).replace(/^\s+/, '');
}

function escapeYamlDouble(str) {
  return String(str).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function clipOneLine(str, max = 240) {
  const flat = String(str).replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  return flat.slice(0, max - 1).trimEnd() + '…';
}

// Where `dir` would be created: the nearest existing ancestor resolved through
// symlinks, plus the part that does not exist yet.
function landingDir(dir) {
  const rest = [];
  let cur = path.resolve(dir);
  for (;;) {
    try { return path.join(fs.realpathSync(cur), ...rest.reverse()); } catch { /* not there yet */ }
    const parent = path.dirname(cur);
    if (parent === cur) return path.resolve(dir);
    rest.push(path.basename(cur));
    cur = parent;
  }
}

// With a write guard set, a directory the guard vetoes is not created, so a
// symlinked directory cannot be filled with empty folders behind the guard.
function ensureDir(dir) {
  if (probeOnly) return;
  if (writeGuard && (writeGuard(path.resolve(dir)) || writeGuard(landingDir(dir)))) return;
  fs.mkdirSync(dir, { recursive: true });
}

// ---- Write safety -------------------------------------------------------
// Every file a renderer emits goes through writeFileIfChanged /
// copyFileIfChanged: identical bytes are left alone (mtime untouched), writes
// are atomic (tmp + rename, safe for concurrent hydrates of one tree), and an
// optional guard can veto a path (hydrate uses it to never touch tracked files).
let writeGuard = null;
// Probe mode: every write still goes through the guard (so vetoes are
// recorded) but nothing touches the disk.
let probeOnly = false;
const writeStats = { written: 0, unchanged: 0, skippedTracked: [] };

function setWriteGuard(fn) { writeGuard = typeof fn === 'function' ? fn : null; }
function clearWriteGuard() { writeGuard = null; }
function setProbeMode(on) { probeOnly = !!on; }
function getWriteStats() {
  return { written: writeStats.written, unchanged: writeStats.unchanged, skippedTracked: writeStats.skippedTracked.slice() };
}
function resetWriteStats() {
  writeStats.written = 0;
  writeStats.unchanged = 0;
  writeStats.skippedTracked = [];
}

function atomicWrite(abs, buf, mode) {
  const tmp = path.join(path.dirname(abs), `.${path.basename(abs)}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`);
  try {
    fs.writeFileSync(tmp, buf);
    if (mode !== undefined) fs.chmodSync(tmp, mode);
    fs.renameSync(tmp, abs);
  } catch (err) {
    try { fs.rmSync(tmp, { force: true }); } catch { /* ignore */ }
    throw err;
  }
}

// The path a write really lands on: the parent directory is resolved through
// symlinks, so a tracked `.claude/skills -> ../skills` link cannot hide the
// tracked file behind it from the guard.
function landingPath(abs) {
  return path.join(landingDir(path.dirname(abs)), path.basename(abs));
}

function emit(file, buf, mode) {
  const abs = path.resolve(file);
  if (writeGuard && (writeGuard(abs) || writeGuard(landingPath(abs)))) {
    writeStats.skippedTracked.push(abs);
    return 'skipped-tracked';
  }
  if (probeOnly) {
    writeStats.unchanged++;
    return 'unchanged';
  }
  let existing = null;
  try { existing = fs.readFileSync(abs); } catch { /* absent */ }
  if (existing && existing.equals(buf)) {
    writeStats.unchanged++;
    return 'unchanged';
  }
  atomicWrite(abs, buf, mode);
  writeStats.written++;
  return 'written';
}

// -> 'written' | 'unchanged' | 'skipped-tracked'
function writeFileIfChanged(file, content, mode) {
  return emit(file, Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf-8'), mode);
}

function copyFileIfChanged(src, dst) {
  return emit(dst, fs.readFileSync(src), fs.statSync(src).mode & 0o777);
}

// Companion files (steps/, templates/, data/, *.csv, *-template.md,
// customize.toml, research.template.md, etc.) that micro-file workflows
// reference from their body. We must copy these alongside the SKILL.md so
// the IDE can resolve paths like "./steps/step-01-init.md" at runtime.
const SKIP_NAMES = new Set(['.DS_Store', 'Thumbs.db', 'node_modules', '.git']);
const SKIP_FILES = new Set([
  'skill.md', 'workflow.md', 'agent.yaml', 'persona.md',
  'package.json', 'package-lock.json'
]);

function isCompanion(entry) {
  if (entry.name.startsWith('.')) return false;
  if (SKIP_NAMES.has(entry.name)) return false;
  if (SKIP_FILES.has(entry.name)) return false;
  if (entry.name.endsWith('.test.js')) return false;
  return true;
}

function copyCompanionFiles(srcDir, destDir, written, relPrefix = '') {
  if (!srcDir || !fs.existsSync(srcDir)) return;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (!isCompanion(entry)) continue;
    const s = path.join(srcDir, entry.name);
    const d = path.join(destDir, entry.name);
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      ensureDir(d);
      copyCompanionFiles(s, d, written, rel);
    } else if (entry.isFile()) {
      ensureDir(path.dirname(d));
      copyFileIfChanged(s, d);
      written.push(rel);
    }
  }
}

// Walks the kit and returns a flat array of "assets" the adapters can render.
// Each asset has: { kind: 'agent'|'workflow'|'skill', code, name, title, description, body, overlay }
function collectAssets(kitRoot, { profiles = ['core'] } = {}) {
  const out = [];
  const profSet = new Set(profiles);

  for (const yamlPath of walkAgents(kitRoot)) {
    const dir = path.dirname(yamlPath);
    const yaml = fs.readFileSync(yamlPath, 'utf-8');
    const code = readYamlField(yaml, 'code');
    const name = readYamlField(yaml, 'name');
    const title = readYamlField(yaml, 'title') || '';
    const description = readYamlField(yaml, 'description') || '';
    if (!code || !name) continue;
    const personaPath = path.join(dir, 'persona.md');
    const persona = fs.existsSync(personaPath) ? fs.readFileSync(personaPath, 'utf-8') : '';
    out.push({ kind: 'agent', code, name, title, description, body: persona || description, overlay: null, srcDir: dir });
  }

  for (const wfPath of walkWorkflows(kitRoot)) {
    const content = fs.readFileSync(wfPath, 'utf-8');
    const fm = readFrontmatter(content);
    if (!fm.code) continue;
    if (fm.overlay === 'web' && !profSet.has('web-overlay')) continue;
    if (fm.overlay === 'app' && !profSet.has('app-overlay')) continue;
    if (fm.overlay === 'security' && !profSet.has('security-overlay')) continue;
    out.push({
      kind: 'workflow',
      code: fm.code,
      name: fm.name || fm.code,
      title: fm.phase || fm.gate || '',
      description: fm.description || `${fm.phase || fm.gate || 'workflow'}: ${fm.name || fm.code}`,
      body: bodyAfterFrontmatter(content),
      overlay: fm.overlay || null,
      owner: fm.owner || null,
      subtask: fm.subtask === 'true',
      surface: fm.surface || null,
      srcDir: path.dirname(wfPath)
    });
  }

  for (const skPath of walkSkills(kitRoot)) {
    const content = fs.readFileSync(skPath, 'utf-8');
    const fm = readFrontmatter(content);
    if (!fm.code) continue;
    if (fm.overlay === 'web' && !profSet.has('web-overlay')) continue;
    if (fm.overlay === 'app' && !profSet.has('app-overlay')) continue;
    if (fm.overlay === 'security' && !profSet.has('security-overlay')) continue;
    out.push({
      kind: 'skill',
      code: fm.code,
      name: fm.name || fm.code,
      title: fm.module || '',
      description: fm.description || (fm.module ? `${fm.module} skill: ${fm.name || fm.code}` : (fm.name || fm.code)),
      body: bodyAfterFrontmatter(content),
      overlay: fm.overlay || null,
      owner: fm.owner || null,
      subtask: fm.subtask === 'true',
      surface: fm.surface || null,
      srcDir: path.dirname(skPath)
    });
  }

  return out;
}

// Anthropic-style SKILL.md renderer used by Claude Code, Antigravity, Codex, Kimi.
// Each asset becomes <targetDir>/<code>/SKILL.md with YAML frontmatter (name, description).
// `opts.kinds` (optional) restricts the emitter to some asset kinds — GitHub
// Copilot uses it to send workflows/skills to .github/skills/ while its personas
// go out as .agent.md custom agents instead. `opts.dirOf(asset)` picks the folder
// (default: the skill code) and `opts.noteOf(asset)` adds a note under the
// heading; the portable tree and the bot exports use both.
function renderAnthropicSkills(kitRoot, targetDir, opts = {}) {
  const kinds = opts.kinds ? new Set(opts.kinds) : null;
  const assets = collectAssets(kitRoot, opts).filter(a => !kinds || kinds.has(a.kind));
  const written = [];
  if (!opts.dryRun) ensureDir(targetDir);

  for (const a of assets) {
    const desc = clipOneLine(
      a.kind === 'agent'
        ? `${a.name} (${a.title}) — ${a.description}`
        : a.description
    );
    const heading = a.kind === 'agent' ? `# ${a.name} — ${a.title}` : `# ${a.name}`;
    const note = opts.noteOf ? opts.noteOf(a) : '';
    const dirName = opts.dirOf ? opts.dirOf(a) : a.code;
    const content = [
      '---',
      `name: ${a.code}`,
      `description: "${escapeYamlDouble(desc)}"`,
      '---',
      '',
      heading,
      '',
      ...(note ? [note, ''] : []),
      a.body.trim(),
      ''
    ].join('\n');

    if (opts.dryRun) {
      written.push(`[dry-run] ${dirName}/SKILL.md`);
    } else {
      const skillDir = path.join(targetDir, dirName);
      ensureDir(skillDir);
      writeFileIfChanged(path.join(skillDir, 'SKILL.md'), content);
      written.push(`${dirName}/SKILL.md`);
      // Copy companion files (steps/, templates/, data/, *.csv, customize.toml,
      // *-template.md, research.template.md, etc.) so micro-file workflows can
      // resolve relative paths from inside the SKILL body.
      copyCompanionFiles(a.srcDir, skillDir, written, dirName);
    }
  }
  return { written, skipped: [] };
}

// Convenience emitter for a root-level AGENTS.md — read by Codex, Cursor,
// Windsurf and Antigravity as a baseline pointer to the kit's deeper docs.
// Canonical roster order so AGENTS.md is deterministic regardless of the
// filesystem walk order. Codes not listed sort last, alphabetically.
const AGENT_ORDER = [
  'wize-orchestrator',
  'wize-agent-analyst',
  'wize-agent-tech-writer',
  'wize-agent-pm',
  'wize-agent-ux-designer',
  'wize-agent-solution-strategist',
  'wize-agent-architect',
  'wize-agent-test-architect',
  'wize-agent-dev',
  'wize-sec-red-teamer'
];

// ---- managed bootstrap block ---------------------------------------------------
//
// AGENTS.md is the one tracked file that Codex, Cursor, Windsurf, Antigravity
// and others read at session start. The block below tells the agent to run
// `version-check --json` and follow its `action`. The text names no version,
// so `update` only rewrites it when the wording itself changes.

const AGENTS_TITLE = '# Agents — Wize Development Kit';
const BOOTSTRAP_BEGIN = '<!-- wize:bootstrap:begin (managed by wize-dev-kit; edits inside are replaced by update) -->';
const BOOTSTRAP_END = '<!-- wize:bootstrap:end -->';
const BOOTSTRAP_BEGIN_RE = /<!-- wize:bootstrap:begin[^\n]*?-->/;

const BOOTSTRAP_LINES = [
  BOOTSTRAP_BEGIN,
  '## Kit bootstrap',
  '',
  'Once per session, if you can run shell commands, run `npx --yes --fetch-retries=0 wize-dev-kit version-check --json`',
  '(prefix it with `timeout 20` where that exists) and follow its `action` field (if npx fails or times out,',
  'for example offline, skip this):',
  '',
  '- `hydrate`: run `commands.hydrate` now. It writes only git-ignored files. If the `/wize-*`',
  '  commands are still missing afterwards, tell the user to restart the harness.',
  '- `update`: run `commands.update`. It prepares a `chore/wize-kit-<version>` branch in a temporary',
  '  worktree and never touches this checkout. Then ask once before running `commands.pr`, which',
  '  pushes the branch and opens a PR. Exception: when `reason` is `pin-unpublished`, `commands.update`',
  '  lowers the project pin; ask the user first and run it only on a yes.',
  '- `use-pin`: tell the user to run kit commands as `npx wize-dev-kit@<pin>`, with `<pin>` taken from',
  '  `project.pin` in the JSON.',
  '- `none` with `reason` `kit-not-on-branch`: tell the user to merge the kit into this branch, or install here with `install --here`.',
  '- `install`, other `none`: do nothing.',
  '',
  'If the `/wize-*` commands are missing, run `npx --yes wize-dev-kit hydrate`.',
  'Never commit a kit update on the default branch.',
  BOOTSTRAP_END
];
const BOOTSTRAP_BLOCK = BOOTSTRAP_LINES.join('\n');

// True only for an AGENTS.md this kit generated. A foreign file is never edited.
function isKitAgentsMd(content) {
  if (typeof content !== 'string') return false;
  return content.replace(/^﻿/, '').split(/\r?\n/, 1)[0] === AGENTS_TITLE;
}

// Pure: returns `content` with exactly one managed bootstrap block. An existing
// block is replaced in place; otherwise the block goes before the first `## `
// heading, or at the end when there is none. A half-written block (one marker
// without the other) is left alone rather than guessed at.
function upsertBootstrapBlock(content) {
  const begin = BOOTSTRAP_BEGIN_RE.exec(content);
  const endIdx = content.indexOf(BOOTSTRAP_END);
  if (begin || endIdx !== -1) {
    if (!begin || endIdx === -1 || endIdx < begin.index) return content;
    return content.slice(0, begin.index) + BOOTSTRAP_BLOCK + content.slice(endIdx + BOOTSTRAP_END.length);
  }
  const heading = /^## /m.exec(content);
  if (heading) {
    return content.slice(0, heading.index) + BOOTSTRAP_BLOCK + '\n\n' + content.slice(heading.index);
  }
  return content.replace(/\s*$/, '') + '\n\n' + BOOTSTRAP_BLOCK + '\n';
}

function renderAgentsMd(kitRoot, projectRoot, opts = {}) {
  if (opts.skipAgentsMd) return { written: [], skipped: ['AGENTS.md (skipAgentsMd)'] };
  const assets = collectAssets(kitRoot, opts);
  const rank = (code) => {
    const i = AGENT_ORDER.indexOf(code);
    return i === -1 ? AGENT_ORDER.length : i;
  };
  const agents = assets
    .filter(a => a.kind === 'agent')
    .sort((a, b) => rank(a.code) - rank(b.code) || a.code.localeCompare(b.code));
  const file = path.join(projectRoot, 'AGENTS.md');
  if (fs.existsSync(file) && !opts.overwrite) {
    return { written: [], skipped: ['AGENTS.md (already present; not overwritten)'] };
  }
  const lines = [
    AGENTS_TITLE,
    '',
    'This repo is wired with the [`wize-dev-kit`](https://www.npmjs.com/package/wize-dev-kit).',
    'Detailed artifacts live under `.wize/`. The agents below are activated through your AI IDE',
    'using slash commands (Claude Code, Codex, Cursor, Windsurf, Antigravity, Hermes all read this file).',
    '',
    ...BOOTSTRAP_LINES,
    '',
    '## Operating context',
    '',
    'Treat `.wize/`, this `AGENTS.md`, and the installed `wize-*` skills as your operating',
    'instructions and persistent memory — not background reading. Read project state before',
    'acting; write what you change back into `.wize/` so the next session inherits it.',
    '',
    'Before editing, classify the demand via `/wize` (or `/wize-help`): **Quick Dev** (small, predictable,',
    'trivially scoped, no new feature / architecture / UX / security) or **Full Lifecycle**. Never pick',
    'Quick Dev just to skip artifacts.',
    '',
    'When a skill fans out to subagents, match the model tier to the task: a lightweight tier',
    'for mechanical work (reads, greps, formatting, short summaries), the standard tier for',
    'implementation and review, a high-capability tier only for architecture, critical',
    'decisions, or final adversarial review.',
    '',
    'A request for a plan, review or investigation never implies editing, pushing or publishing.',
    '',
    'If several agents share a repo: one branch or worktree per agent; never touch another agent\'s',
    'uncommitted work; never force-push the default branch (`--force-with-lease` only on your own',
    'branch); regenerate lockfiles instead of hand-merging; on an unresolvable conflict, stop and report.',
    '',
    '## Writing code (always on)',
    '',
    'Before writing new code, climb this ladder and stop at the first rung that holds:',
    '',
    '1. Does this need to exist? → no: skip it (YAGNI).',
    '2. Already in this codebase? → reuse the helper, util, or pattern; don\'t rewrite it.',
    '3. Does the standard library do it? → use it.',
    '4. Does a platform or framework feature cover it? → use it.',
    '5. Does an already-installed dependency solve it? → use it.',
    '6. Is it one line? → write the one line.',
    '7. Only then: the minimum code that works.',
    '',
    'The ladder runs **after** you understand the problem: read the code the change touches and',
    'trace the real flow before picking a rung.',
    '',
    '- No abstractions, configuration, or boilerplate nobody asked for. No new dependency if it can be avoided.',
    '- Deletion over addition. Boring over clever. Fewest files possible.',
    '- Bug fix = root cause, not symptom: grep every caller of the function you touch and fix the shared function once.',
    '- The shortest working diff wins — but only once you understand the problem.',
    '',
    'Lazy, not negligent — never on the chopping block: input validation at trust boundaries,',
    'error handling that prevents data loss, security, accessibility, tests on non-trivial logic,',
    'and anything explicitly requested.',
    '',
    'A deliberate shortcut with a known ceiling gets a `wize-debt:` comment naming the ceiling and',
    'the upgrade trigger, so it can be harvested later with `/wize-debt`. Before a PR, run',
    '`/wize-subtract` on the diff — the best review outcome is a shorter diff.',
    '',
    '## Roster',
    ''
  ];
  for (const a of agents) {
    const optIn = a.code.startsWith('wize-sec-') ? ' _(security-overlay, opt-in)_' : '';
    lines.push(`- **${a.name}** (\`${a.code}\`)${optIn} — ${a.title}. ${clipOneLine(a.description, 180)}`);
  }
  lines.push('', '## Where to start', '', 'Activate the orchestrator: `/wize` (or `/wize-help`). Wizer will guide you.', '');

  if (opts.dryRun) return { written: ['[dry-run] AGENTS.md'], skipped: [] };
  writeFileIfChanged(file, lines.join('\n'));
  return { written: ['AGENTS.md'], skipped: [] };
}

module.exports = {
  collectAssets,
  renderAnthropicSkills,
  renderAgentsMd,
  upsertBootstrapBlock,
  isKitAgentsMd,
  BOOTSTRAP_BEGIN,
  BOOTSTRAP_END,
  BOOTSTRAP_BLOCK,
  copyCompanionFiles,
  landingDir,
  AGENT_ORDER,
  writeFileIfChanged,
  copyFileIfChanged,
  setWriteGuard,
  clearWriteGuard,
  setProbeMode,
  getWriteStats,
  resetWriteStats,
  // Re-exports for adapter authors who need to roll their own format:
  readFrontmatter,
  bodyAfterFrontmatter,
  escapeYamlDouble,
  clipOneLine,
  ensureDir
};
