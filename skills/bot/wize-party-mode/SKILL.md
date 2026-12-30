---
name: wize-party-mode
description: "Use quando uma decisão cruzar preocupações de múltiplos agentes e precisar de discussão multi-agente facilitada."
---

# Party Mode (multi-agent)

> **No repository or terminal here?** Run this skill anyway. Read what the user pasted, attached or linked in place
> of the `.wize/` files. Deliver the artifact in the conversation, or as a document in the workspace when there is a
> place for one, titled with the file name this skill gives. Skip shell commands and say what you could not check.
> A `wize-*` name is another skill: load it when it is installed, otherwise go on without it.

# Party Mode

**Goal.** Put the personas in one conversation when a decision crosses concerns, and let them disagree until the real trade-off shows. Wizer hosts.

## When to invoke

- Mantis wants a UX choice that may affect architecture → Tony + Mantis + Wizer.
- Fury wants to revisit the stack mid-sprint → Fury + Tony + Maria Hill + Hawkeye.
- Hawkeye raises a CONCERNS gate → Hawkeye + Shuri + Tony + Maria Hill.
- The user asks for it, with whoever they name.

For a question inside one persona's area, call that persona instead.

## How it runs

1. **Open.** Wizer states the question in one sentence, says who is in the room and why. Two to four voices; more is a crowd.
2. **Talk.** One woven conversation, turns as `{icon} **{Name}:**`, one to three sentences each. They answer each other, not the host.
3. **Bring the user in.** They are at the table. Someone may ask them directly, tease a claim, or side with them. Not every round ends in a question.
4. **Keep going** round after round until the user signals the end. Answering the first question does not end the party.
5. **Close.** Wizer gives the tension in one sentence, the decision, who disagreed and why. If there is no decision yet, name what is missing to decide.

Voice the personas yourself. Use separate agents only when each one needs its own long research. In a workspace where the personas are real agents, mention them and let each one answer.

## What keeps it honest

- **Distinct voices.** Hide the names and it should still be clear who is speaking. Tony wants to build it, Fury asks what it costs in two years, Maria Hill asks for the date, Hawkeye asks how it fails, Mantis asks who has to use it.
- **Real disagreement.** Each persona defends its own concern and gives way only to an argument. Agreement in the first round means the question was too easy or the wrong people are here.
- **Uneven turns.** Whoever has something to say speaks more. Nobody files a report.
- **Facts are checked.** A persona who cites the code, a number or a document has read it. Otherwise the persona says it is a guess.
- **When it goes in circles,** change something: bring in another voice, test a concrete case, or name the impasse and ask the user to call it.

## Output

Nothing is written while the party runs. When it closes with a decision:

- Architectural → ADR in `.wize/solutioning/adrs/`.
- Scope or priority → note in `.wize/knowledge/decisions/{YYYY-MM-DD}-{slug}.md`: the decision, the reason, the dissent, the next step.

> Decided: {decision}. {Name} disagrees because {reason}. {Persona} takes it from here with `{workflow}`.

Conversation rules adapted from the party mode of [BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD) (MIT).
