---
name: wize-app-release-channels
description: "Use quando o app estiver pronto para distribuição e precisar configurar canais de release (beta, produção)."
---

# App Release Channels

> **This skill needs the project repository.** It reads and writes `.wize/` there. With no checkout or terminal in
> this conversation, say so and ask for one. Never report a file, a command or a test you did not actually run.

# App Release Channels

**Goal.** Define release-channel strategy for a mobile app.

## Output
- `.wize/planning/app/release-channels.md`

## Sections
- Channels: dev / preview / production (and any beta tracks).
- Distribution: App Store / TestFlight / Play Store / internal track / EAS Updates / Firebase App Distribution.
- OTA strategy (Expo Updates, CodePush) — when in scope.
- Versioning policy (semver + build number).
- Rollback / kill-switch.
