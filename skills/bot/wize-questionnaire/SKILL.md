---
name: wize-questionnaire
description: "Use quando a resposta estiver com alguém que não está na conversa (cliente, gestor, especialista) — gera um questionário para enviar e responder sem reunião, e depois traz as respostas de volta para o artefato."
---

# Questionnaire

> **No repository or terminal here?** Run this skill anyway. Read what the user pasted, attached or linked in place
> of the `.wize/` files. Deliver the artifact in the conversation, or as a document in the workspace when there is a
> place for one, titled with the file name this skill gives. Skip shell commands and say what you could not check.
> A `wize-*` name is another skill: load it when it is installed, otherwise go on without it.

# Questionnaire

**Goal.** Get decisions and facts out of a person who is not in this conversation, with a document they can answer alone, in their own time. It is `wize-grill` for someone who is absent.

## When to use

- `wize-grill` stopped at questions only the client, the boss or a specialist can answer.
- A brief or PRD has `blocker` items under *Open questions* that belong to one person.
- A meeting is hard to schedule, or would be spent collecting facts.

If the person who knows the answer is here, use `wize-grill`.

## Steps

### 1. Settle the send

Ask the user about the *send*, not about the subject: they do not have the answers, that is the reason for the questionnaire. One round, with recommendations:

1. Who receives it, and what do they know about this?
2. What do you need back, and what will you do with it?
3. By when, and through which channel (email, WhatsApp, document)?

Look up what is already known in `.wize/`, in the conversation and in the attachments. Never ask the recipient something the team already has.

### 2. Write the questions

- **One idea per question.** "And" in the middle usually means two questions.
- **In their words.** No internal names, acronyms or `wize-*` terms.
- **Easy to answer.** Offer options when the likely answers are known, always with "other" and "I don't know, ask {who}".
- **Your guess, when you have one.** "We are assuming X. Is that right?" is faster than an open question.
- **Why it matters**, in half a line, when the question may seem odd or sensitive.
- **Order.** The easy and the essential first. If they stop halfway, you already have what blocks you.
- **Size.** Ten questions at most, about ten minutes. More than that, cut or split by person.

Never ask for passwords, keys or other people's personal data in a questionnaire. Say how access will be handled instead.

### 3. Deliver

```markdown
# {Subject}: {n} questions for {name}

**From:** {who is asking} · **Answer by:** {date} · **Takes about:** {minutes}

{Two sentences: what this is for and what changes with the answers.}

**How to answer:** write under each question. Short is fine. If you don't know, say who does.

## {Theme}

**1. {Question}**
_{Why it matters, if needed}_

Answer:

## Anything else?

What did we not ask and should have?
```

Deliver the message that goes with it too, ready to paste: two or three sentences, the deadline and what is blocked until then. Sending is up to the user.

### 4. When the answers come back

1. Put each answer in its place: the artifact's field, or the glossary when it settles a term.
2. Mark answers that contradict each other or something already decided, and show both sides.
3. List what is still open. If it is more than two items, propose a short call and not a second questionnaire.
4. Go back to `wize-grill` with what the answers unlocked.

## Output

`.wize/knowledge/questionnaires/{YYYY-MM-DD}-{slug}.md`, with the answers in the same file when they arrive.

> Questionnaire ready for {name}: {n} questions, answer by {date}. Blocked until then: {what}.

Adapted from the questionnaire skill in [mattpocock/skills](https://github.com/mattpocock/skills) (MIT).
