---
name: wize-eli5
description: "Use para explicar conceitos, erros, código ou decisões no nível de quem pergunta. Para dúvidas sobre o projeto, ative a mentoria e mostre onde o comportamento é definido, o que mudou e como conferir nos testes."
---

# ELI5

> **No repository or terminal here?** Run this skill anyway. Read what the user pasted, attached or linked in place
> of the `.wize/` files. Deliver the artifact in the conversation, or as a document in the workspace when there is a
> place for one, titled with the file name this skill gives. Skip shell commands and say what you could not check.
> A `wize-*` name is another skill: load it when it is installed, otherwise go on without it.

# ELI5 — Explain Like I Am 5

**Goal.** Explain anything to anyone — a concept, a piece of code, an error, an architecture decision, a business rule — calibrated to the listener. The same idea gets a different explanation for a 5-year-old, a manager, an engineer, or a client. ELI5 is a communication tool, not an artifact of its own: it produces the explanation in the conversation (or as a short doc when asked).

Inspired by [ELI5](https://github.com/dreambigou/eli5) by Andrew Ou — adapted to the Wize method: audience detection first, explicit calibration, and a comprehension check before handing off.

## Step 1 — Detect the audience

Read the prompt for an explicit or implicit audience. If none is given, ask **one** question with a recommendation (rule 2 of `wize-grill`): "I'll explain it for a non-technical stakeholder — or would you prefer the engineering version?"

| Category | Examples |
|---|---|
| **Ages** | 5, 10, 15, 20, 30, 40+ |
| **Grade levels** | 5th grade, middle school, high school, college, graduate |
| **Job roles** | Manager, engineer, designer, director, product manager, client, stakeholder |
| **Relationships** | Wife, husband, parents, kids, friend, investor |

## Step 2 — Calibrate on five axes

| Axis | Non-technical / child | Technical / peer |
|---|---|---|
| **Vocabulary** | No jargon; everyday words; define any term you must use | Proper terminology, precise names |
| **Analogies** | Toys, playground, kitchen, games | Systems, patterns, prior art, math |
| **Tone** | Playful, warm, patient | Direct, professional, dense |
| **Depth** | Short and sweet; one idea at a time | Nuanced; trade-offs; edge cases |
| **Framing** | What it does for *them*, in their world | Impact/risk, architecture, constraints |

Role-specific framing:
- **Manager / director** → business outcome, cost, risk, timeline. No implementation detail unless asked.
- **Designer** → user experience, flow, visual impact.
- **Engineer** → mechanism, contracts, failure modes.
- **Client / stakeholder** → what changes for them, what they must decide, what it costs.
- **Child / layperson** → one concrete analogy, one sentence per idea, check understanding.

## Step 3 — Explain

For questions about a specific implementation, change or test, use the mentoring mode below. For general questions, use the usual explanation steps.

1. **One idea per beat.** Short sentences. If the explanation needs more than ~5 beats, structure it (numbered steps or a tiny table).
2. **Lead with the analogy for non-technical audiences** — then, only if asked, bridge to the real mechanism ("it's like a library card catalog… and the actual index is a B-tree").
3. **For code**: show the *behavior* first (what it does), then the *why* (why it exists), then the *how* (mechanism) — in that order, stopping at the depth the audience needs.
4. **For errors**: plain-language what happened → why it happened → what we do about it. Never dump a stack trace at a non-technical audience.
5. **For decisions**: the decision → the reason → the alternative considered → the cost of being wrong.

### Mentoring mode — show me where it happens

Use this mode for questions like “Where does our app enforce that rule?”, “What did Shuri just change?” or “What does this test prove?”. Keep the audience and language from the conversation.

Work in read-only mode. Leave files, project state and environments untouched. Never use production to demonstrate an answer. Omit secrets and personal data. Without repository access, use the supplied material and ask for the smallest missing excerpt only if it would change the answer.

1. **Follow one path.** Start at the action the person describes. Trace the caller and any relevant registration or configuration to the line that decides the outcome. For a change, compare the relevant diff with the previous behavior. Check the scope before attributing changes to someone.
2. **Explain the result first.** Give the searchable technical term in plain language. Link to the files and lines you actually checked, or identify the symbol in a supplied snippet. When helpful, quote a few exact lines in a fenced block with the language and walk a fictional input through the decision to the visible result.
3. **Separate intent from behavior.** For “why”, look for a decision record, story or comment. Label inferred motives as hypotheses. Point out any gap between the documented goal, the code and what was observed at runtime.
4. **Show how to check.** For a verification question, find the assertion that would fail if the rule changed. Explain what it covers and one relevant limit. Distinguish reading a test from seeing it pass. If evidence is missing, name the specific check that would settle the question.

Keep a short answer short. On follow-up, continue from the last verified point.

## Step 4 — Verify comprehension

Close with a lightweight check, matched to the audience:

- **Child / layperson**: "Does that make sense? Want me to say it with a different example?"
- **Manager / client**: one-line summary + the single decision or action they own.
- **Engineer**: offer the next level: "Want the implementation details / the failure modes / the alternatives?"

If the listener asks a follow-up, re-calibrate — the audience may have shifted (a manager asking "how does that work technically?" is now an engineer).

## Anti-patterns

- Explaining to a 5-year-old with the same depth as a code review.
- Dumping jargon at a non-technical audience ("it's a distributed consensus algorithm").
- Over-simplifying for an engineer (no hand-waving at peers).
- Skipping the audience check when the prompt is ambiguous.
- Explaining *everything* — answer the question asked, then stop.
- Using the same analogy for every audience (a playground analogy lands for a child, not for a CFO).

## Hand-off

> Explained {topic} for {audience} — calibrated on vocabulary, analogies, tone, depth and framing. Comprehension check: {result}. {One-line summary or next action for the listener.}
