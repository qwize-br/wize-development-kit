---
name: wize-web-deploy
description: "Use quando o projeto web estiver pronto para deploy e precisar do playbook de publicação."
---

# Web Deploy Playbook

> **This skill needs the project repository.** It reads and writes `.wize/` there. With no checkout or terminal in
> this conversation, say so and ask for one. Never report a file, a command or a test you did not actually run.

# Web Deploy Playbook

**Goal.** Document the deploy path: provider, environments, secrets, rollback.

## Inputs
- `.wize/solutioning/architecture.md`
- `.wize/planning/nfr-principles.md` (cost, reliability)

## Output
- `.wize/solutioning/deploy/web-deploy.md`

## Sections
- Provider (Vercel / Cloudflare / Fly / self-hosted Coolify / etc.)
- Environments (dev / preview / prod)
- Secrets management
- Build/deploy commands
- Smoke checks
- Rollback procedure
