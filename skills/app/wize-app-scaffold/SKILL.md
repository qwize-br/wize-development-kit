---
name: wize-app-scaffold
description: "Use quando precisar criar o scaffold inicial de um projeto mobile com a stack aprovada pelo Fury."
---

# App Scaffold

> **This skill needs the project repository.** It reads and writes `.wize/` there. With no checkout or terminal in
> this conversation, say so and ask for one. Never report a file, a command or a test you did not actually run.

# App Scaffold

**Goal.** Scaffold an empty-but-runnable mobile app per chosen runtime.

## Supported runtimes (catalog)
- React Native + Expo
- React Native bare
- Flutter
- SwiftUI (iOS native)
- Jetpack Compose (Android native)
- Capacitor / Ionic (hybrid)

## Steps
1. Runtime interview (Tony asks; Fury approves).
2. Run the runtime's create command (e.g., `npx create-expo-app`).
3. Wire up design tokens from `.wize/solutioning/design-system/tokens.json`.
4. Configure linter, formatter, test runner (Detox / Maestro placeholder).
5. Generate baseline navigation from `.wize/planning/ux/ux-design/`.
6. Commit "initial scaffold (story E00-S01)".
