---
name: wize-advanced-elicitation
description: "Use quando uma resposta do usuário parecer subespecificada e precisar de técnicas de elicitação (5 Whys, laddering, premortem) para aprofundar o entendimento."
---

# Advanced Elicitation

> **No repository or terminal here?** Run this skill anyway. Read what the user pasted, attached or linked in place
> of the `.wize/` files. Deliver the artifact in the conversation, or as a document in the workspace when there is a
> place for one, titled with the file name this skill gives. Skip shell commands and say what you could not check.
> A `wize-*` name is another skill: load it when it is installed, otherwise go on without it.

# Advanced Elicitation

**Goal.** Put pressure on one answer until it either gets stronger or falls. The answer can be the user's (too vague to act on) or yours (accepted too easily). One technique at a time, short, then back to the parent workflow.

Any persona can invoke it. `wize-grill` calls it when a rung comes back vague.

## Pick one technique by what is wrong

| What is wrong | Technique | How to run it |
|---|---|---|
| A symptom is presented as the problem | **5 Whys** | Ask why it happens, then why *that* happens. Stop at the first cause someone can act on; it rarely takes five. |
| A feature is requested with no reason | **Laddering** | "What does that let you do?" Climb from attribute to consequence to value. The rung where the user speaks about their work is the real requirement. |
| The plan sounds fine to everyone | **Premortem** | "It is six months from now and this failed. What happened?" Take the three most likely stories and ask what would have shown each one early. |
| Only one option was considered | **Strongest alternative** | Argue for the best competing option as its owner would. Say what would have to be true for it to win. |
| Everything rests on one belief | **Weakest assumption** | Name the assumption that breaks most of the plan if it is false, and the cheapest way to test it. |
| The solution came before the goal | **Rebuild from the goal** | Drop the solution. State the goal in one sentence and design from there. Compare the two. |
| A limit is taken as given | **Constraint flip** | Remove the limit (time, budget, legacy). See what changes, then ask how much of that survives with the limit back. |
| The idea is stuck | **SCAMPER** | Substitute, Combine, Adapt, Modify, Put to another use, Eliminate, Reverse. Use the two verbs that bite and skip the rest. |

Name the technique and the reason in one line before using it: "Premortem here: all three of you agreed in a minute."

## Running it

1. **Quote the answer** you are pressing, in one line.
2. **Apply one technique.** Ask with a recommended answer (rule 2 of `wize-grill`), or run it yourself when the input is already in the conversation.
3. **Say what changed.** What survived, what fell, and the new version of the answer in one sentence.
4. **Stop or go one more.** A second technique is worth it only if the first one moved the answer.

Keep it under 150 words per turn, unless the user asks for depth.

## Shortcuts

- **"direct"**: skip the reasoning and return only the improved answer.
- **"three ways"**: return three different approaches to the same answer, each with the case where it wins, and recommend one.
- **"list"**: show the table and let the user pick.

## Rules

- Being asked to reconsider is not evidence that the answer was wrong. If it holds, say it holds and why.
- Decisions already settled stay settled. Press the new part.
- A new version replaces the old one in the artifact. Do not leave both.

## Return

> {technique} on "{answer}": {what changed, or "it holds because …"}. Back to `{workflow}`.

Shortcuts adapted from the elicitation skill of [BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD) (MIT).
