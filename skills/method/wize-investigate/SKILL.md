---
name: wize-investigate
description: "Use quando um bug ou comportamento inesperado surgir e precisar de investigação estruturada com root cause analysis."
---

# Investigate

> **This skill needs the project repository.** It reads and writes `.wize/` there. With no checkout or terminal in
> this conversation, say so and ask for one. Never report a file, a command or a test you did not actually run.

# Investigate

**Goal.** Structured root-cause analysis for a failed test, regression, or unexpected behavior. Produces a written report so the team (and future-you) can retrace the steps.

Shuri drives. Hawkeye on call for test-specific analysis. Wizer is on call for cross-cutting impact.

## When to run

- A test fails and the cause is not obvious from the diff.
- A regression appears in production or CI.
- A user reports a bug with unclear repro steps.
- An incident triggers post-mortem.

## When NOT to run

- The cause is obvious from the diff → use `wize-quick-dev` to fix directly.
- A new feature is needed (use `wize-create-story`).
- A security finding is suspected (escalate immediately; do not investigate solo).

## Inputs

- The failing test, error log, or user report.
- The commit range since the last known-good state.
- The relevant story file (if any).
- A free-form description of the symptoms.

## Output

- `.wize/implementation/investigations/{YYYY-MM-DD}-{short-slug}.md` — a written report.

## Steps

### 1. Frame

One paragraph: what broke, when it was first noticed, who reported it, and how serious. If you cannot write this in 3 sentences, the report is too broad.

### 2. Get a red command

Before any hypothesis, have **one command that fails because of this bug, already run, with its output in the report**. It is what tells you the cause is found and, later, that the fix works. It has to be:

- **Red for this symptom.** It fails on the reported behavior, not on something next to it, and turns green when the bug is gone.
- **Deterministic.** For a flaky bug, loop it (`for i in $(seq 50)`) until it fails often enough to trust, and pin time, seed and order.
- **Fast.** Seconds. Go around the UI, the network and the build when you can.
- **Runnable by an agent.** No manual clicks.

Usual forms, cheapest first: a failing test, a `curl` against a local server, a CLI call with a saved input, a captured request replayed, a script that calls the function, a headless browser, `git bisect run`.

Then **shrink it**: remove input, configuration and steps while it stays red. What is left often points at the cause.

Record environment (OS, runtime version, branch), the command, expected vs. actual output. Remove secrets and personal data from pasted logs and captured requests.

If you cannot get red, stop here. Write "not reproducible after N attempts", what you tried, and what would help: access to the environment, a log, a real payload. Do not go on to hypotheses.

### 3. Hypothesize

List 3 to 5 root causes, ranked by likelihood. For each:
- What would explain the symptoms.
- A prediction that can fail: "if X is the cause, changing Y turns the command green". No prediction, no hypothesis.
- A 1-line test to confirm or refute.
- Confidence: low / medium / high.

### 4. Verify

For each hypothesis, run the 1-line test, changing one thing at a time. Record: confirmed / refuted / inconclusive. If all refuted, return to step 3 and re-rank.

Tag every temporary log with one prefix (`[DEBUG-a4f2]`), so a single `grep` finds them all. Remove them before you conclude.

### 5. Conclude

Pick the surviving root cause. State:
- **Root cause:** {description}.
- **Fix path:** {one paragraph: what to change and why}.
- **Effort:** S / M / L.
- **Risk of fix:** low / medium / high.
- **Regression test:** where the red command becomes a test, at the level where the bug really happens. If no level can hold it, say so: that is a finding about the design.
- **Recommended next step:** open a quick-dev, open a story, or escalate.

### 6. Hand off

Notify the next workflow:
- S / low risk → `/wize-quick-dev` (Shuri fixes directly).
- M+ or higher risk → `/wize-create-story` (new story for the fix).
- Escalation → `/wize-correct-course` (involve PM + Wizer).

## Output template

```markdown
---
date: 2026-06-16
author: Shuri
severity: high
related_story: E04-S02
related_test: test/document-project-classify.test.js
status: concluded
---

# Investigation — {short-slug}

## Frame
{one paragraph}

## Reproduce
**Red command:** `{command}` ({n} s, fails {k}/{n} runs)
**Environment:** {OS, runtime version, branch}
**Expected:** {x}
**Actual:** {y}

## Hypotheses
1. **{hypothesis}** — Confidence: high. Test: {1-liner}. Result: confirmed.
2. ...

## Conclude
- **Root cause:** {description}
- **Fix path:** {one paragraph}
- **Regression test:** {file and level}
- **Effort:** M
- **Risk of fix:** low
- **Next:** /wize-create-story (E04-S05)
```

## Anti-patterns Shuri rejects

- Reading code to build a theory before there is a red command. (The theory then picks the evidence.)
- Skipping the hypothesis ranking. (Ranking forces you to consider alternatives.)
- Stopping at "I think it's X" without the verification test. (Confirmation bias.)
- Mixing the investigation with the fix. (Investigate, then propose; do not edit code yet.)
- One-paragraph reports. (If it's a real investigation, it's at least 5 sections.)
- Sharing the report only in chat. (Always write to disk for archival.)

## Hand-off

> "Investigation concluded. Root cause: {summary}. Next: `/wize-create-story` (M+ fix) or `/wize-quick-dev` (S fix)."
