---
name: wize-web-scaffold
description: "Use quando precisar criar o scaffold inicial de um projeto web com a stack aprovada pelo Fury."
---

# Web Scaffold

> **This skill needs the project repository.** It reads and writes `.wize/` there. With no checkout or terminal in
> this conversation, say so and ask for one. Never report a file, a command or a test you did not actually run.

# Web Scaffold

**Goal.** Scaffold an empty-but-runnable web app per chosen stack.

## Supported stacks (catalog)
- Next.js + React + Tailwind
- Vue / Nuxt + Tailwind
- SvelteKit
- Astro
- Remix
- Laravel + Vue (Inertia)
- Supabase backends
- Drizzle / Prisma ORMs

## Steps
1. Stack interview (Tony asks; Fury approves).
2. Run `npx create-{stack}` or the equivalent.
3. Wire up design tokens from `.wize/solutioning/design-system/tokens.json`.
4. Configure linter, formatter, and test runner.
5. Generate baseline routes from `.wize/planning/ux/ux-design/`.
6. Commit "initial scaffold (story E00-S01)".

## Output
- A bootable app + first commit.
