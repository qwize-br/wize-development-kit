---
name: wize-grill
description: "Use quando uma demanda chegar vaga e precisar de entrevista exaustiva para alcançar entendimento compartilhado antes de produzir qualquer artefato."
---

# Grill

> **No repository or terminal here?** Run this skill anyway. Read what the user pasted, attached or linked in place
> of the `.wize/` files. Deliver the artifact in the conversation, or as a document in the workspace when there is a
> place for one, titled with the file name this skill gives. Skip shell commands and say what you could not check.
> A `wize-*` name is another skill: load it when it is installed, otherwise go on without it.

# Grill

**Goal.** Interview the user about a demand until both sides reach **shared understanding**, before any artifact is drafted. Sharper answers make a sharper brief, PRD, epic, story, or plan. Grill also takes a plan or an idea that already exists and tests whether it holds.

Any persona about to author an artifact can invoke it: Pepper before a brief, Maria Hill before a PRD, Tony before epics/stories/architecture, Wizer when a demand arrives fuzzy. Wizer also **suggests** it from `/wize` (or `/wize-help`): always suggest, never force.

## The five rules

1. **Ask the frontier, in rounds.** The open decisions form a tree: some depend on others. The *frontier* is every question whose prerequisites are already settled. Ask the frontier in one numbered round, at most four questions, then wait. Each round of answers unlocks the next one.
2. **Every question ships with a recommendation.** State your recommended answer and a one-line reason, worded so that "yes" accepts it. The user confirms or corrects, which is far cheaper than answering from scratch.
3. **Facts are looked up; decisions are asked.** If the answer lives in the repo, `.wize/`, an attachment or the environment (stack, existing behavior, conventions, prior artifacts), fetch it. Only genuine decisions go to the user: trade-offs, priorities, scope calls. When the user states how something works and the source disagrees, show the contradiction before going on.
4. **Hold back what depends on an open answer.** If question B changes with the answer to A, B waits for the next round. Problem before scope, scope before validation.
5. **No drafting until confirmed.** Close with a compact summary of every decision made and ask for confirmation of shared understanding. Only then hand back to the authoring workflow.

## What a round looks like

```
Round 2 (after this one, about 3 questions left)

1. Who is the first user: the store manager or the cashier?
   Recommended: the manager. They feel the stock error; the cashier only sees it.
2. Does version 1 cover returns?
   Recommended: no. Returns are 4% of the volume in the report you sent.

"Yes" accepts both. Or answer by number: "1 cashier, 2 yes".
```

- One decision per question. "Which user, and which channel?" is two questions.
- A round of one is right when a single answer decides everything after it.
- A user who asks for one question at a time gets one question at a time.
- Accept partial answers. What was left out returns in the next round, unless it stopped mattering.

## Question ladder (dependency order)

Climb top-down; **skip any rung an existing artifact already answers** (brief, trigger map, PRD, architecture: check first, rule 3).

| Rung | Resolves | Feeds |
|---|---|---|
| 1. Problem | What hurts, for whom, what's the evidence it hurts | Brief vision / story context |
| 2. Outcome | The observable result that means "solved": metric, target, deadline | Success criteria / PRD goals |
| 3. Audience | Primary user (role + JTBD), who else is affected | Brief audience / trigger map |
| 4. Scope | What's in, what's explicitly out, non-goals | PRD scope table / story restrictions |
| 5. Constraints | Deadline, budget, compliance, integrations, protected behaviors | Brief constraints / restrictions |
| 6. Risks & assumptions | What, if wrong, changes the plan | PRD assumptions / risk profile |
| 7. Validation | How we'll verify: which checks, which ACs, what "done" means | ACs / validation contract |

When an answer comes back vague, apply a technique from `wize-advanced-elicitation` (5 Whys, laddering, premortem) to that one rung before moving on.

## Settle the words as you go

Two people agreeing on a word they define differently is the most expensive kind of agreement.

- **Fuzzy or overloaded term.** Propose one precise name: "You say *account*. Is that the Customer or the User?"
- **Conflict with the glossary.** Call it out at once: "The glossary defines *cancellation* as the whole order; you just described one item. Which is it?"
- **Boundary between two concepts.** Invent a concrete case that sits on the line and ask which side it falls on.

Write a term down the moment it settles, in `.wize/knowledge/glossary.md` (created on the first term). A glossary holds words, not decisions or implementation:

```markdown
**Order**: what a **Customer** buys in one checkout.
_Avoid_: purchase, transaction
```

Offer an ADR (`.wize/solutioning/adrs/`) only when the decision is hard to reverse, surprising without its context, **and** the result of a real trade-off. Missing one of the three, it goes to the artifact's decision log.

## Calibration: how hard to grill

| Demand class | Depth |
|---|---|
| **Quick Dev** (bug fix, copy edit, dep bump) | Don't grill. One clarifying question max; grilling a typo fix is theater. |
| **Full Lifecycle, incremental** (new story in a known epic) | Short pass: rungs 4, 5, 7 only. The upstream rungs live in the PRD. |
| **Full Lifecycle, new value** (new feature, new product, new plan) | Full ladder. |

Momentum shortcut: after **two rounds accepted whole**, stop asking in rounds. State every remaining recommendation as one list and ask for a single confirmation.

## Testing an idea that already exists

The user can steer with plain words at any point:

| They say | You do |
|---|---|
| "attack this" / "ataca" | Argue against the idea and go for the central claim first. Give no ground until they end the mode. |
| "defend this" / "defende" | Argue for it as strongly as the facts allow. They attack. |
| "switch roles" / "troca" | Swap sides and carry on from the same point. |

Agreement has to be earned here: for each answer, either press the weak point or build on the strong one. Praise adds nothing. Ending with "this idea does not hold up, and here is why" is a good result.

## Where answers land

Route each decision to its home:

- **Decisions** → the target artifact's fields (brief sections, PRD scope/ACs, story restrictions/validation contract), in the artifact's own words, not chat quotes.
- **Unresolved questions** → the artifact's *Open questions*, each with owner + priority (`blocker` / `important` / `nice-to-know`). When the owner is not in the conversation, `wize-questionnaire` turns them into something to send.
- **Load-bearing trade-offs** → the artifact's decision log (or `DECISIONS.md` / an ADR when architectural).

**Keep a record** when there is no target artifact yet, when the session tests an idea, or when it will not finish today: `.wize/knowledge/ideation/{slug}.md`. Add one line to it the moment something settles, so another conversation can resume from the file alone.

```markdown
---
idea: {one line}
goal: {what this session should settle}
status: open        # open | hardened | killed | clarified
---
## Locked
- {decision}: {reason}
## Rejected
- {option}: {what killed it}
## Weak points
- {assumption still standing on nothing}
## Open
- {question}: {what it depends on}
```

To resume, read the record, say in two lines where it stopped, and ask the next frontier. What is under *Locked* stays closed unless new information arrives.

## Stop conditions

Stop grilling when **any** of these hits:

- The frontier is empty: every relevant rung is resolved or explicitly parked as an open question with an owner.
- The user says "enough" / "just go". Park the rest as open questions and proceed with your recommendations, flagged as assumptions.
- The summary is confirmed and shared understanding is reached.
- The idea is dead and both sides know why.

## Anti-patterns

- A question in the round that depends on another question in the same round.
- More than four questions at once, or a round with no way to accept everything in one word.
- Asking a fact `grep`, `.wize/` or the attachment would answer.
- A question without a recommendation ("So… what do you want?").
- Grilling a Quick Dev demand.
- Re-opening a confirmed decision without new information.
- Continuing to interrogate after confirmation. Grill is a phase, not a personality.

## Hand-off

> Shared understanding confirmed: {n} decisions captured, {m} open questions parked with owners. Handing back to {persona} / `{workflow}` to draft the {artifact}.

Rounds, frontier and inline glossary adapted from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT); attack/defend and the record from [BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD) (MIT).
