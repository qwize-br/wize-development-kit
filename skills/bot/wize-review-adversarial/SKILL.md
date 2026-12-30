---
name: wize-review-adversarial
description: "Use quando um artefato (story, arquitetura, PRD) precisar de revisão adversarial — testar a ideia sob quatro personas hostis."
---

# Adversarial Review

> **No repository or terminal here?** Run this skill anyway. Read what the user pasted, attached or linked in place
> of the `.wize/` files. Deliver the artifact in the conversation, or as a document in the workspace when there is a
> place for one, titled with the file name this skill gives. Skip shell commands and say what you could not check.
> A `wize-*` name is another skill: load it when it is installed, otherwise go on without it.

# Adversarial Review

**Goal.** Find what breaks before it ships. Reads an artifact (story, architecture, PRD, brief, plan, prose, diff) as four people who want it to fail. Used by Hawkeye on stories/architecture, by Peggy on prose, and by `wize-code-review` as the Blind Hunter.

## Method

Read the whole artifact once before judging. Then make one pass per reader, each looking for what is **missing** as well as what is wrong:

1. **You hate this idea.** What are the three strongest reasons it fails? Which claim has no evidence behind it?
2. **You maintain it for 3 years.** What hurts to change, to operate, to pay for? What does nobody own?
3. **You're an attacker.** What can be abused, leaked, forged, exhausted? What does it trust without checking?
4. **You're a new hire.** What is ambiguous? Where would two people build two different things from the same sentence?

Skip a reader who has nothing to work with (an attacker reading a style guide) and say you skipped it.

## Findings

| Field | Content |
|---|---|
| **Where** | `file:line`, section or heading; "general" when it spans everything |
| **Trigger** | The situation in which it goes wrong, in one line |
| **Consequence** | What happens to whom if it ships like this |
| **Fix** | The concrete change: the sentence to add, the guard, the cut |

Each finding needs all four. A finding with no trigger is an opinion; drop it or turn it into a question.

Then triage, most serious first:

- **Blocks**: do not go on without solving it.
- **Fix**: solve it in this version.
- **Accept**: real, but cheaper to live with. Say who accepts it.

## Before you deliver

- Try to refute each finding with the artifact itself. The answer may be two sections below.
- Merge findings that share one cause.
- There is no quota. Zero findings is a valid result after a second pass over readers 1 and 3; say what you checked. Inventing findings to fill a list costs the reader more than missing one.

## Output

Append to the source artifact, under `## Adversarial review` with the date. When a workflow called this skill, return the findings to it and leave the artifact alone.

> {n} findings: {b} block, {f} to fix, {a} to accept. The one that matters most: {one line}.

Finding fields adapted from the review lenses of [BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD) (MIT).
