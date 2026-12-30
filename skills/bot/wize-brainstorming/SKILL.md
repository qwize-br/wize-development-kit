---
name: wize-brainstorming
description: "Use quando precisar gerar ideias divergentes e convergir para as melhores opções em qualquer fase de decisão."
---

# Brainstorming

> **No repository or terminal here?** Run this skill anyway. Read what the user pasted, attached or linked in place
> of the `.wize/` files. Deliver the artifact in the conversation, or as a document in the workspace when there is a
> place for one, titled with the file name this skill gives. Skip shell commands and say what you could not check.
> A `wize-*` name is another skill: load it when it is installed, otherwise go on without it.

# Brainstorming

**Goal.** Get past the obvious ideas and leave with one chosen direction and the reason for it. Useful early in Analysis and at any decision crossroad.

## 1. Frame

Settle two things in one message, with a recommendation for each:

- **The question.** Turn the topic into "How might we … so that …?". Too broad gives slogans; too narrow gives variations of one idea.
- **Your role.**

| Role | You | Choose it when |
|---|---|---|
| **Lead** | Ask creative questions; the user has the ideas | They know the domain better than you |
| **Partner** | Trade ideas one for one and build on theirs | Default |
| **Ideas** | Produce the list; they react | They are short on time or stuck |

Then open with a question that is already creative, about their case. "Which part of this would your customer pay to never see again?" starts a session; "What ideas do you have?" ends one.

## 2. Diverge

Work in short rounds, one technique per round, and change it when the ideas start to repeat:

- **Opposite**: how would we guarantee the worst result? Invert each answer.
- **Other field**: how does a hospital, an airline or a game solve this?
- **Extreme**: with one day? With no interface? For one single customer? For a million?
- **Remove**: take out the step everyone assumes is needed.
- **Other person**: the newcomer, the person who pays, the one who wants it to fail.
- **Combine**: join two ideas already on the list that have nothing in common.

Judging waits until step 3, for both sides: "yes, and" now, "but" later. The first ten ideas are usually the ones a competitor also has, so go on until at least fifteen, with some of them strange.

Log each idea as it appears, in the user's words, marked `(user)` or `(agent)`.

## 3. Converge

1. **Cluster.** Group similar ideas and name each group by what it bets on.
2. **Score.** Impact (1 to 5) and effort (1 to 5) for each cluster, with the reason in a few words. Show the scores as your guess and let the user correct them.
3. **Pick.** Up to three candidates. For each: one line, what has to be true for it to work, and the cheapest test.
4. **Decide.** Recommend one. The user chooses. Record why the others lost, so they do not come back next month.

If nothing is good, say so and go back to the question in step 1: the frame was probably wrong.

## Output

`.wize/knowledge/ideation/{topic}-{YYYY-MM-DD}.md`

```markdown
---
topic: {how might we …}
date: {YYYY-MM-DD}
status: chosen      # open | chosen | nothing-good
---
## Chosen direction
{one sentence}. Why: {reason}. First test: {cheapest check}.
## Also considered
- {candidate}: lost because {reason}
## Scores
| Cluster | Impact | Effort | Bets on |
|---|---|---|---|
## All ideas
- {idea} (user)
```

## Hand-off

> Direction chosen: {one sentence}. Next: `wize-grill` to test it, or `wize-product-brief` to write it down.

Roles and the opening question adapted from [BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD) (MIT).
