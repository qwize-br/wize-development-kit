---
name: wize-handoff
description: "Use quando o trabalho precisar continuar em outra conversa, com outro agente ou com outra pessoa — gera um documento de passagem curto, com o estado conferido, o que falta e por onde começar."
---

# Handoff

> **No repository or terminal here?** Run this skill anyway. Read what the user pasted, attached or linked in place
> of the `.wize/` files. Deliver the artifact in the conversation, or as a document in the workspace when there is a
> place for one, titled with the file name this skill gives. Skip shell commands and say what you could not check.
> A `wize-*` name is another skill: load it when it is installed, otherwise go on without it.

# Handoff

**Goal.** Let someone who was not here continue the work without asking you anything. The reader is another conversation, another agent or a person, and has only this document and the links in it.

## When to use

- The conversation is long and the work is not finished.
- Another persona, another bot or another person takes over.
- You stop today and go on another day.

A step inside the method does not need this: the artifact (brief, PRD, story, gate) already is the handoff.

## Steps

1. **Ask what the next session is for**, if it is not clear, with a recommendation: "I'll write it for whoever implements the export. Right?" The answer decides what goes in.
2. **Check before you claim.** Re-read what you are about to report as done: the file, the test output, the ticket. Mark what you could not check as *not verified*.
3. **Write it** with the template. Aim for one page.
4. **Read it as the reader.** For each line under *Next steps*: could they start with no question? If not, add the path, the command or the name that is missing.

## Template

```markdown
# Handoff: {subject}
{date and time}. For: {who continues, and to do what}.

## State
{Two or three sentences: what exists now and works, and how that was checked.}

## Next steps
1. {First action, concrete enough to start: file, command, person}
2. …

## Decided
- {decision}: {reason}. Do not reopen without new information.

## Tried and dropped
- {approach}: {why it failed}

## Open
- {question}: {who can answer}

## Where things are
- {artifact}: {path or link}

## Skills to load
- `{skill}`: {for which step}
```

Leave out a section that has nothing in it.

## Rules

- **Point, do not copy.** A PRD, a diff or a ticket goes in as a path or a link with one line about what it is for.
- **No secrets.** Passwords, tokens, keys and personal data stay out. Name the variable or the place where it lives.
- **Failed attempts count.** They are what the next person would repeat.
- **State the time.** Everything here was true when it was written; say when that was.

## Output

`.wize/knowledge/handoffs/{YYYY-MM-DD}-{slug}.md`, or a message in the conversation when there is nowhere to save.

> Handoff ready: {path}. Whoever takes it starts with: {first next step}.

Adapted from the handoff skill in [mattpocock/skills](https://github.com/mattpocock/skills) (MIT).
