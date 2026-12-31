<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-es-dark.svg">
    <img src="docs/assets/banner-es-light.svg" alt="Wize Development Kit: del brief al código probado, con 10 agentes de IA dentro de tu IDE." width="100%">
  </picture>
</p>

# Wize Development Kit

> **Kit de desarrollo asistido por IA, de ciclo completo** — lleva un proyecto del brief a la implementación testeada mediante 10 agentes especializados, con un Test Architect, un estudio de UX Whiteport y un Pentester de IA integrados. Funciona dentro de tu IDE con IA.

[![npm version](https://img.shields.io/npm/v/wize-dev-kit?color=blue)](https://www.npmjs.com/package/wize-dev-kit)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Status](https://img.shields.io/badge/status-beta-green)](#estado)
[![Repo](https://img.shields.io/badge/repo-qwize--br%2Fwize--development--kit-181717?logo=github)](https://github.com/qwize-br/wize-development-kit)

**🌐 Idiomas:** [English](README.md) · [Português (pt-BR)](README.pt-BR.md) · **Español**

---

## Resumen rápido

```bash
npx wize-dev-kit install
```

Elige tus perfiles y tu IDE; luego, en tu IDE con IA, di *"Activa a Wizer y dale el briefing del proyecto."* Wizer te guía por el agente adecuado en cada fase — brief, PRD, UX, arquitectura, código testeado — y (opcionalmente) ejecuta un pentest de IA sobre tu aplicación.

---

## Qué es

Wize Development Kit (WDK) es un **stack de agentes de IA** instalable que funciona dentro de tu IDE con IA (Claude Code, Cursor, Windsurf, Codex y otros) y escribe artefactos estructurados en una carpeta oculta `.wize/` de tu repositorio. Lleva un proyecto de **brief → PRD → estrategia de UX → arquitectura → implementación testeada**, y también puede **hacer pentest de la app en ejecución y planificar el sprint de remediación**.

Es **file-first y zero-runtime**: los agentes son skills en Markdown que tu IDE lee; el tooling es Node puro (una única dependencia npm — `prompts`, usada solo por el instalador; nada se añade a tu proyecto). Nada está simulado — cada paso lee el artefacto anterior y escribe uno real.

### El ciclo

Cada paso escribe un archivo en `.wize/` que la siguiente persona lee. Wizer dirige cada demanda al paso correcto.

```mermaid
flowchart TB
    subgraph plan["Análisis y planificación"]
        direction LR
        W(["Wizer<br/>dirige la demanda"]) --> B["Brief<br/>Pepper Potts"] --> P["PRD<br/>Maria Hill"] --> U["UX<br/>Mantis"]
    end
    subgraph build["Solución e implementación"]
        direction LR
        A["Arquitectura<br/>Nick Fury, Tony Stark"] --> S["Stories<br/>Tony Stark"] --> C["Código con TDD<br/>Shuri"] --> G{{"Gate de pruebas<br/>Hawkeye"}}
    end
    plan --> build
```

Peggy Carter (docs) trabaja en todas las fases, y Natasha Romanoff entra cuando el perfil Security está instalado. Un cambio pequeño y bien delimitado va directo a Shuri con `/wize-quick-dev`.

### Perfiles (combinables en monorepos)

| Perfil | Qué añade | Entradas en Claude Code |
|---|---|---|
| **Wize Dev Core** | Ciclo completo (análisis → plan → solución → implementación) + Test Architect + UX Whiteport + Agent Builder. Siempre instalado. | 80: 10 personas, el alias `/wize`, 67 workflows y skills |
| **Wize Web Dev** *(overlay)* | Scaffolds web, spec de landing page (objetivo de conversión, mensaje, criterios de gate), SEO, analytics, playbook WCAG para Mantis, Playwright/Vitest para Hawkeye. | +4: `wize-web-scaffold`, `wize-web-landing-page`, `wize-web-seo-audit`, `wize-web-deploy` |
| **Wize App Development** *(overlay)* | Scaffolds móviles, ficha de tienda, gate de revisión de App Store (auditoría de rechazo al publicar), directrices de plataforma (HIG / Material 3), Detox/Maestro para Hawkeye. | +4: `wize-app-scaffold`, `wize-app-store-listing`, `wize-app-store-review`, `wize-app-release-channels` |
| **Wize Security** *(overlay)* | **Pentester de IA.** Pipeline de pentest file-first (recon → enumerate → SAST → DAST → report) conducido por **Natasha Romanoff**, la persona `red-teamer`, con gate de alcance, clasificación OWASP/CVSS e informe ejecutivo. | +4: `wize-sec-scope`, `wize-sec-recon`, `wize-sec-enumerate`, `wize-sec-pentest` |

La última columna cuenta lo que un `install --targets claude-code` nuevo escribe en `.claude/skills/` en la v0.29.0. Core ya renderiza el archivo de persona de Natasha; sus cuatro skills de pentest vienen con Wize Security.

---

## Instalación

En cualquier repositorio, nuevo o existente (greenfield o brownfield):

```bash
npx wize-dev-kit install
```

O directamente desde GitHub (sin necesidad de npm):

```bash
npx github:qwize-br/wize-development-kit install
```

El instalador pregunta:

1. **Nombre del proyecto** — escrito en `.wize/config/project.toml`.
2. **Perfil(es)** — Core / +Web / +App / +Security (selección múltiple).
3. **IDE(s) objetivo** — Claude Code, Cursor, Windsurf, Codex, Continue, Kimi Code, Hermes, Kiro, OpenCode, Antigravity o fallback genérico (selección múltiple).
4. **Idiomas** — comunicación + salida de documentos.
5. **Tu nombre** — cómo deben dirigirse a ti los agentes (guardado en `user.toml`).
6. **Brownfield** — ofrece ejecutar `wize-document-project` para crear la baseline del código existente.

Tras instalar, abre tu IDE y di:

> "Activa a Wizer y dale el briefing del proyecto."

---

## Instalar desde Orca

Si trabajas en [Orca](https://orca.dev), un panel lateral instala el kit por ti. El plugin está en [`integrations/orca-plugin/`](integrations/orca-plugin/). Ejecuta `git init -b main` cuando la carpeta todavía no es un repositorio, muestra qué perfiles están instalados y abre una terminal con `npx wize-dev-kit install`, o con `hydrate` cuando añades perfiles a un kit ya instalado.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/orca-panel-dark.png">
    <img src="docs/assets/orca-panel-light.png" alt="Tres estados del panel Wize Kit en Orca: carpeta nueva sin Git, la misma carpeta después de la instalación y un kit instalado que recibe el perfil App." width="100%">
  </picture>
</p>

<p align="center"><em>Imagen ilustrativa: renderizada a partir de un mock del panel con datos de ejemplo, no es una captura del plugin en ejecución. El texto del panel está en portugués.</em></p>

```bash
git clone https://github.com/qwize-br/wize-development-kit.git
orca plugin install "$PWD/wize-development-kit/integrations/orca-plugin"
```

Orca lista los tres permisos que pide el plugin (`workspace:read`, `terminal:send`, `settings:own`) y muestra un fingerprint. Revísalos y ejecuta el mismo comando otra vez con `--approve <fingerprint>`. Necesita Orca 1.4.247 o más nuevo y un workspace local (sin SSH ni WSL).

El plugin tiene versión propia, que empieza en 0.1.0; los tags `vX.Y.Z` de este repositorio son releases del kit. No forma parte del paquete npm. Uso, configuración y permisos: [`integrations/orca-plugin/README.md`](integrations/orca-plugin/README.md) (en portugués).

---

## Harnesses soportados

Los 12 IDEs objetivo se renderizan desde la misma fuente; el formato y la mecánica varían por harness. **OpenCode** recibe la integración más profunda — la separación persona/workflow del kit se mapea sobre las primitivas propias de OpenCode (`mode: primary|subagent`, `agent:`, `subtask:`) en lugar de aplanarse en un único tipo de archivo.

| Harness | Salida | Destacado |
|---|---|---|
| **OpenCode** 🆕 | `.opencode/agents/` + `.opencode/commands/` | `mode: primary\|subagent` nativo; los comandos se vinculan automáticamente a su persona propietaria (`agent:`); los workers de fan-out corren aislados (`subtask: true`). [Docs →](docs/harnesses/opencode.md) |
| **Claude Code** | `.claude/skills/*/SKILL.md` | Formato Skill de Anthropic; fan-out ad-hoc vía Task/Agent tool (`wize-code-review`). [Docs →](docs/harnesses/claude-code.md) |
| **GitHub Copilot** 🆕 | `.github/skills/*/SKILL.md` + `.github/agents/*.agent.md` | Agent Skills standard para workflows/skills, **custom agents** para las 10 personas (seleccionables en el desplegable del chat); contexto always-on vía `AGENTS.md`; funciona en el cloud agent, code review, CLI, app y agent mode de VS Code/JetBrains. [Docs →](docs/harnesses/copilot.md) |
| **Codex** | `.agents/skills/*/SKILL.md` | Mismo formato Skill + `AGENTS.md` en la raíz. [Docs →](docs/harnesses/codex.md) |
| **Kimi Code** | `.kimi/skills/*/SKILL.md` | Mismo formato Skill; autodetecta árboles de skills de Claude/Codex. [Docs →](docs/harnesses/kimi-code.md) |
| **Hermes Agent** 🆕 | `.hermes/skills/*/SKILL.md` | Mismo formato Skill, project-local; trust gate (`hermes skills trust`); las skills del proyecto sobreescriben las de perfil. [Docs →](docs/harnesses/hermes.md) |
| **Kiro — AWS** 🆕 | `.kiro/skills/*/SKILL.md` | Estándar Agent Skills (agentskills.io); las skills de workspace sobrescriben las globales; activación automática por descripción, o `/wize-{code}`. [Docs →](docs/harnesses/kiro.md) |
| **Antigravity** | `.agent/skills/*/SKILL.md` | Mismo formato Skill + `AGENTS.md` en la raíz. [Docs →](docs/harnesses/antigravity.md) |
| **Cursor** | `.cursor/rules/*.mdc` | Reglas on-demand (`alwaysApply: false`), emparejadas por descripción. [Docs →](docs/harnesses/cursor.md) |
| **Windsurf** | `.windsurf/rules/*.md` | Markdown plano; el modo de activación se define dentro del IDE. [Docs →](docs/harnesses/windsurf.md) |
| **Continue.dev** | `.continue/prompts/*.prompt` | Slash commands con `invokable: true`. [Docs →](docs/harnesses/continue.md) |
| **Fallback genérico** | `.wize/agents/*.md` + `AGENTS.md` en la raíz | Para cualquier IDE sin adapter dedicado. [Docs →](docs/harnesses/generic.md) |

**OpenBot** es una app de agentes, no un objetivo de IDE, así que no entra en la cuenta anterior y no tiene entrada en `project.toml`. `npx wize-dev-kit openbot export` arma un `.zip` de importación con un agente por persona; `npx wize-dev-kit openbot sync` actualiza, después de cada actualización del kit, los agentes que ya importaste. [Docs →](docs/harnesses/openbot.md)

**Los bots** pueden importar las skills directo de este repositorio, sin instalador: [`skills/bot`](skills/bot) tiene las que funcionan sin proyecto (entrevista, brainstorming, investigación, brief, PRD, revisiones, traspaso, escritura). En agentes.chat, importa desde el enlace `https://github.com/qwize-br/wize-development-kit/tree/main/skills/bot`, o trae las personas como agentes con `npx wize-dev-kit openbot export --for agentes-chat`. En Claude Code, `/plugin marketplace add qwize-br/wize-development-kit` y `/plugin install wize-bot@wize`. [Docs →](docs/BOTS.md)

---

## El elenco

| # | Persona | Código | Rol |
|---|---|---|---|
| 1 | **Wizer** | `wize-orchestrator` | Orquestador, base de conocimiento, briefing, enrutamiento |
| 2 | **Pepper Potts** | `wize-agent-analyst` | Analista de Negocio + WDS Saga (brief de producto, trigger map) |
| 3 | **Peggy Carter** | `wize-agent-tech-writer` | Redactora Técnica (transversal) |
| 4 | **Maria Hill** | `wize-agent-pm` | Product Manager (PRD, epics, sprints) |
| 5 | **Mantis** | `wize-agent-ux-designer` | UX Designer + WDS Freya (escenarios, diseño, design system) |
| 6 | **Nick Fury** | `wize-agent-solution-strategist` | Estrategia de Solución, visión técnica, principios de NFR |
| 7 | **Tony Stark** | `wize-agent-architect` | Arquitecto de Sistemas (arquitectura, ADRs, epics, stories) |
| 8 | **Hawkeye** | `wize-agent-test-architect` | Test Architect — 6 gates (risk, design, trace, nfr, review, gate) |
| 9 | **Shuri** | `wize-agent-dev` | Desarrolladora Senior (TDD, código, refactor) |
| 10 | **Natasha Romanoff** | `wize-sec-red-teamer` (overlay de seguridad) | Red-Teamer / Pentester de IA — recon, SAST/DAST, pruebas ofensivas con alcance, informe |

Consulta [`ROSTER.md`](ROSTER.md) para personas, estilos y equivalencias con BMAD.

---

## Recorrido — un proyecto completo, de principio a fin

Cada paso es un slash command en tu IDE; cada persona lee el artefacto anterior antes de escribir el suyo.

```
1.  /wize-orchestrator          Wizer saluda, lee config, detecta el estado y enruta.

2.  /wize-grill                  Cualquier persona te entrevista hasta un entendimiento
                                compartido antes de redactar, en rondas cortas y
                                numeradas; cada pregunta trae respuesta recomendada
                                (ofrecida, nunca impuesta).
    /wize-product-brief         Pepper convierte la demanda bruta en brief.md.
    /wize-trigger-map           Pepper mapea psicología del usuario → metas de negocio (WDS).
    /wize-research              Pepper sintetiza evidencia externa (opcional).

3.  /wize-create-prd            Maria Hill escribe prd.md (metas, alcance, ACs).
    /wize-validate-prd          Maria Hill (+ Mantis/Fury) aprueba.

4.  /wize-ux-scenarios          Mantis conduce el diálogo WDS de 8 preguntas.
    /wize-ux-design             Mantis escribe specs de pantalla (un .md por pantalla).

5.  /wize-tech-vision           Fury elige la familia de stack + innegociables.
    /wize-nfr-principles        Fury escribe el presupuesto de NFR (perf, seg, a11y…).

6.  /wize-create-architecture   Tony escribe architecture.md + ADRs (8 pasos).
    /wize-design-system         Mantis escribe design-system/ (tokens + componentes).
    /wize-create-epics-and-stories
                                Tony divide epics → stories (cada una con ACs).

7.  /wize-sprint-planning       Maria Hill abre el sprint desde los epics/stories.
    /wize-tea-risk              Hawkeye construye el perfil global de riesgo.
    /wize-tea-design            Hawkeye escribe el test design de la próxima story.
    /wize-create-story          Tony escribe la siguiente story con los campos de
                                contrato: fuentes de verdad, restricciones,
                                validación, done-means.
    /wize-dev-story             Shuri implementa (TDD, IDs de AC en los commits) con
                                loop auto-verificable y guarda de 3 ciclos.
    /wize-tea-trace             Hawkeye mapea cada AC → tests.
    /wize-tea-review            Hawkeye ejecuta la revisión de la story.
    /wize-tea-gate              Hawkeye emite PASS / CONCERNS / FAIL / WAIVED.

8.  /wize-sprint-status         Maria Hill mantiene el snapshot diario actualizado.
    /wize-retrospective         Wizer facilita la retro al final de cada sprint.

Transversales:
    /wize-help                  Wizer te enruta: `next` (única acción siguiente),
                                `status` (snapshot del proyecto), `mission` (un
                                contrato de misión lleno para la persona ejecutora).
    /wize-check                 Checklist de avance de la demanda en vuelo: hecho
                                (con evidencia), en curso, lo que falta — luego
                                retoma el trabajo interrumpido.
    /wize-update                Mantenimiento del kit: hidrata un checkout sin skills,
                                prepara la rama del bump localmente y abre el PR
                                tras una confirmación de push.
    /wize-grill                 Entrevista-hasta-entendimiento antes de cualquier
                                paso de autoría. También ataca o defiende una idea.
    /wize-questionnaire         Preguntas para quien no está en la conversación (cliente,
                                jefe, especialista), listas para enviar y responder.
    /wize-handoff               Traspaso de una página a otra conversación, agente o
                                persona: estado verificado, próximos pasos, qué falló.
    /wize-eli5                  Adapta la explicación a quien pregunta. Ante dudas como
                                “¿Dónde veo esto en el código?”, la mentoría muestra
                                dónde se aplica la regla y cómo verificarla en las pruebas.
    /wize-no-ai-slop            Higiene de escrita para texto de usuario final:
                                elimina patrones de "AI slop" y palabras de relleno
                                preservando la voz del autor; cubre también commits y PRs.
                                También detecta slop.
    /wize-quick-dev             Shuri toma un arreglo pequeño sin el ciclo completo.
    /wize-pre-pr-check          Corre lint/format/build/tests unitarios localmente
                                antes de abrir un PR — falla rápido, cero costo de runner.
    /wize-correct-course        Re-planifica cuando un gate falla o el loop se
                                estanca (auto-disparado por la guarda de max-cycles;
                                también manual).
    /wize-code-review           Revisión adversarial antes del gate TEA de Hawkeye
                                (4 capas: ciega, casos-límite, sustracción, auditoría de AC).
    /wize-subtract              Revisión de diff enfocada solo en over-engineering:
                                lista de cortes (delete / stdlib / native / yagni /
                                shrink) + el total de líneas ahorrables. También es capa.
    /wize-debt                  Cosecha cada atajo deliberado marcado con `wize-debt:`
                                (techo + ruta de upgrade) en un ledger único, para que
                                "después" no se vuelva "nunca".
    /wize-palito                Explicación didáctica en dibujo de línea con muñeco de palitos
                                (HTML único sin conexión, mp4 opcional): concepto, flujo,
                                paso a paso, comparación, panel de estado.
    /wize-whiteboard            Varias explicaciones en palitos en una pizarra navegable
                                (franjas, lista lateral, zoom, flechas) y página de entrada
                                opcional; reutiliza el motor de wize-palito.
    /wize-pr-audit              Auditoría de confianza de un PR que no escribiste: modelo
                                de amenaza de entrada no confiable, ledger de claims,
                                gate de cambio hostil antes de ejecutar, supply-chain/CI.
    /wize-party-mode            Wizer reúne multi-persona para decisiones difíciles.
```

> Usa `/wize-help next` cuando tengas dudas — inspecciona `.wize/` y te dice la única acción siguiente.

---

## 🛡️ Overlay de seguridad — Pentester de IA

Con el perfil **Wize Security** instalado, **Natasha Romanoff** (`wize-sec-red-teamer`, la persona red-teamer) ejecuta un pentest file-first de tu proyecto y produce un informe listo para stakeholders.

### Cómo funciona

1. **Autoriza el objetivo.** Declaras hosts/URLs permitidos en un `.wize/security/scope.md` firmado (integridad por SHA-256). Cualquier cosa fuera de la allowlist es **rechazada y auditada** — la herramienta nunca toca un objetivo que no autorizaste.
2. **Ejecuta el pipeline.**
   ```
   /wize-sec-pentest                 # pasivo por defecto (chequeos read-only)
   /wize-sec-pentest --active        # habilita tooling ofensivo (sqlmap, ffuf)
   ```
   Encadena: **recon** (nmap) → **enumerate** (superficie HTTP) → **SAST** (secrets con gitleaks + deps con osv-scanner/grype) → **DAST** (nuclei, nikto, sqlmap, ffuf) → **report**.
3. **Lee el informe.** `report.md` + un `report.html` self-contained (offline, WCAG 2.2 AA) con:
   - **Puntuación de riesgo 0–100** + **briefing** ejecutivo (qué significa el riesgo para el negocio),
   - hallazgos clasificados por **CVSS v3.1** y **OWASP Top 10**, con secrets redactados,
   - **cobertura honesta** ("audit confidence" — qué se probó y qué no),
   - un **plan de acción priorizado** (P0/P1/P2).
4. **Planifica la corrección.** El scan genera `security-backlog.md` (epics de remediación agrupados por tema, trazables a los hallazgos) e imprime el comando exacto para convertirlo en un sprint:
   ```
   /wize-create-epics-and-stories --from .wize/security/security-backlog.md
   ```

### Garantías de diseño

- **Cero runtime propio** — solo built-ins de Node; ninguna dependencia npm nueva; el overlay nunca invoca una skill (imprime el comando para que tú/el agente lo ejecuten).
- **Los datos quedan locales** — informes y hallazgos se escriben en `.wize/security/`, nunca se suben a ningún lado.
- **Las herramientas se detectan, nunca se auto-instalan** — un preflight comprueba tu toolchain y genera un `install-pentest-tools.sh` consciente del SO (apt para nmap/nikto/sqlmap; releases de GitHub para gitleaks/nuclei/ffuf/osv-scanner; script oficial para grype). Una herramienta ausente degrada solo ese chequeo — el pipeline continúa.
- **Pasivo por defecto** — el tooling ofensivo (sqlmap/ffuf) solo corre con `--active`; flags peligrosas (`--dump`, `--os-shell`) son vetadas por una allowlist independiente del input.

> ⚠️ **Herramienta de doble uso.** Prueba solo sistemas que poseas o estés explícitamente autorizado a probar.

---

## Estructura de salida (en el repositorio objetivo)

```
.wize/
├── config/             # project.toml, user.toml, tea.toml
├── planning/           # brief, research, ux/, prd, tech-vision, nfr-principles
├── solutioning/        # architecture, adrs, epics, stories
├── implementation/     # sprint-status, retrospective, tea/{gates}
├── knowledge/          # docs y referencias de larga duración
├── security/           # scope.md, report.{md,html}, security-backlog.md (overlay de seguridad)
└── custom/             # agents/skills/workflows creados por Agent Builder
```

---

## Worktrees y actualizaciones automáticas

Un `git worktree` nuevo no tiene las skills generadas (están en el `.gitignore`). Un comando lo resuelve:

```bash
npx wize-dev-kit hydrate    # renderiza este checkout desde project.toml; no escribe en archivos rastreados
```

- El pin `kit_version` en `.wize/config/project.toml` decide qué kit renderiza el repo, para todo el equipo.
- `/wize` lee el pin e hidrata un checkout vacío sin preguntar. `hooks install` (Claude Code, Cursor) y `hooks print` (Orca, Codex) hacen lo mismo al crear el worktree. Una GitHub Action semanal abre el PR de bump.
- `update` prepara `chore/wize-kit-<versión>` en un worktree desechable. Nunca toca tu checkout ni la rama por defecto; `--pr` hace push y abre el PR. En un repo existente, ejecuta `npx wize-dev-kit@latest update --pr` una vez y haz el merge.
- Para desactivar la consulta al registry, usa `WIZE_DISABLE_UPDATE_CHECK=1`.

Guía completa: [`docs/WORKTREES.md`](docs/WORKTREES.md) (en inglés; también en [pt-BR](docs/WORKTREES.pt-BR.md)).

---

## Comandos de la CLI

```bash
npx wize-dev-kit install         # setup interactivo
npx wize-dev-kit update          # prepara la rama de bump del kit en un worktree temporal (--pr, --check, --in-place)
npx wize-dev-kit update --pr     # también hace push de la rama y abre el PR
npx wize-dev-kit hydrate         # renderiza un checkout/worktree nuevo desde el pin; nunca toca archivos rastreados
npx wize-dev-kit hooks <install|print>  # automatización opt-in: hydrate al crear worktree/sesión, PR semanal de bump
npx wize-dev-kit sync            # re-renderiza los adapters de IDE tras editar la config
npx wize-dev-kit list            # lista agentes, skills y workflows instalados
npx wize-dev-kit agent list      # lista agentes nativos + personalizados
npx wize-dev-kit agent create    # crea un nuevo agente personalizado (validado + dry-run)
npx wize-dev-kit agent edit <code>  # sobrescribe un agente nativo
npx wize-dev-kit workflow list   # lista workflows nativos + personalizados
npx wize-dev-kit workflow create # crea un nuevo workflow personalizado
npx wize-dev-kit doctor [--json] [--strict]  # diagnostica kit / proyecto / hidratación / adapters / gates
npx wize-dev-kit validate        # chequeos estructurales en los assets del kit
npx wize-dev-kit document-project [quick|initial_scan|full_rescan|deep_dive] [--resume] [--force] [--target <path>]
npx wize-dev-kit openbot export [--profiles a,b] [--lang pt-BR] [--out <dir>] [--for agentes-chat]  # zip del equipo para OpenBot o agentes.chat
npx wize-dev-kit openbot sync [--dry-run] [--adopt]  # actualiza en su lugar los agentes ya importados en OpenBot
npx wize-dev-kit uninstall       # elimina .wize/ (tu código queda intacto)
npx wize-dev-kit help            # referencia de comandos
npx wize-dev-kit version         # imprime la versión instalada del kit
npx wize-dev-kit version-check [--json] [--exit-code]  # pin, hidratación y registry; indica la siguiente acción (con caché; como máximo ~1,5 s de espera del registry)
```

---

## Documentación

- [`ARCH.md`](ARCH.md) — arquitectura completa: distribución, flujos, layout, instalador.
- [`ROSTER.md`](ROSTER.md) — personas con estilo, rol, equivalencias BMAD.
- [`AGENTS.md`](AGENTS.md) — el roster generado + el contexto operativo que las IDEs leen en la raíz del repo.
- [`DECISIONS.md`](DECISIONS.md) — registro de decisiones.
- [`CHANGELOG.md`](CHANGELOG.md) — historial de releases.
- [`docs/WORKTREES.md`](docs/WORKTREES.md) — worktrees, hydrate, hooks y el flujo de update (en inglés; también en [pt-BR](docs/WORKTREES.pt-BR.md)).
- [`docs/BOTS.md`](docs/BOTS.md) — skills en un bot: importación por enlace, agentes por zip, plugin de Claude Code.
- [`docs/harnesses/`](docs/harnesses/) — un doc por [harness soportado](#harnesses-soportados), en inglés + [pt-BR](README.pt-BR.md#harnesses-suportadas).
- [`integrations/orca-plugin/`](integrations/orca-plugin/) — el plugin de Orca que instala el kit desde un panel lateral ([Instalar desde Orca](#instalar-desde-orca)).

---

## Estado

**v0.12.1 — beta.** El método nunca produce estimaciones de desarrollo — ni horas, ni puntos, ni tallas de camiseta; una story se dimensiona solo por si cabe en un único PR. El ciclo completo (análisis → plan → solución → implementación) está montado con 10 agentes y una biblioteca estructurada de skills. Los releases recientes suman **contratos de misión** (`/wize-help mission`), **`wize-grill`** (entrevista-hasta-entendimiento antes de cualquier paso de autoría), **`wize-pre-pr-check`** (gate local de lint/format/build/tests unitarios antes de abrir un PR — cero costo de runner de CI) y **loop verification** en `wize-dev-story` (un loop de implementación auto-verificable con guarda de max-cycles que escala a `wize-correct-course`). El `security-overlay` (Pentester de IA) entrega un pipeline de pentest completo, un informe ejecutivo (puntuación de riesgo + briefing + plan de acción por IA) y planificación de remediación post-scan — validado de principio a fin contra una aplicación Laravel/PHP real. Los adapters de IDE para Claude Code, Cursor, Windsurf, Codex, Continue, Kimi Code, Hermes, OpenCode y Antigravity se regeneran automáticamente — [OpenCode](docs/harnesses/opencode.md) recibe wiring nativo de `mode`/`agent`/`subtask`, la integración más profunda de las 10.

---

## Inspiración y créditos

- [BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD) por Brian (BMad) Madison — ciclo ágil de IA, personas de agentes, patrón de instalador, sistema de módulos. La versión 7.3 también sirvió de base para el modo ataca/defiende y el registro de sesión de `/wize-grill`, y para las versiones actuales de brainstorming, elicitación, revisión adversarial y party mode.
- [Skills](https://github.com/mattpocock/skills) por Matt Pocock (MIT) — grill-me: rondas sobre las preguntas abiertas, hechos investigados, glosario escrito durante la entrevista; también la referencia de `/wize-handoff`, `/wize-questionnaire`, del comando en rojo de `/wize-investigate` y de los errores convertidos en chequeos en `/wize-retrospective`.
- [Whiteport Design Studio expansion](https://github.com/bmad-code-org/bmad-method-wds-expansion) — metodología UX-first, panteón nórdico (Saga, Freya), estructura de fases.
- [No AI Slop](https://github.com/petergyang/no-ai-slop) por Peter Yang — higiene de escrita que elimina patrones de AI slop sin aplanar la voz del autor; la inspiración para `/wize-no-ai-slop`.
- [unslop](https://github.com/michaelshimeles/skills/tree/main/unslop) por Lauren Tan (MIT) — chequeos de artefactos de chatbot, de actor oculto y de listas con etiqueta en negrita en `/wize-no-ai-slop`; ideas adaptadas, sin texto copiado.
- [greploop](https://github.com/michaelshimeles/skills/tree/main/greploop) (MIT, Copyright 2026 Greptile AI) — la idea de un bucle acotado y atado al SHA del head sobre el feedback de bots de review, hoy la sección "External reviewer feedback" de `wize-code-review`; ningún código portado.
- [apple-appstore-reviewer (awesome-copilot)](https://github.com/github/awesome-copilot/blob/main/skills/apple-appstore-reviewer/SKILL.md) — auditoría con mentalidad de reviewer para la submisión a App Store; la inspiración para `wize-app-store-review` (gate de publicación del overlay).
- [ELI5](https://github.com/dreambigou/eli5) por Andrew Ou — explicaciones calibradas al oyente; inspiración de `/wize-eli5`.
- [Ponytail](https://github.com/DietrichGebert/ponytail) por Dietrich Gebert — revisión orientada a la eliminación (`/wize-subtract`), el marcador de atajo `wize-debt:` con su ledger, y el encuadre medido de "menos código" detrás de la contabilidad de código de la retrospectiva. La reuse ladder del kit comparte los mismos peldaños.
- [my-skills — pr-audit](https://github.com/akitaonrails/my-skills/tree/master/pr-audit) por Fabio Akita — modelo de amenaza de entrada no confiable para PR, ledger de claims y gate de cambio hostil antes de la ejecución; la referencia detrás de `wize-pr-audit`.
- Fuentes incluidas con `/wize-palito` y `/wize-whiteboard`, todas bajo la [SIL Open Font License 1.1](https://openfontlicense.org) (los textos de las licencias van junto a los archivos en `src/core-skills/wize-palito/assets/`): [Patrick Hand](https://github.com/googlefonts/patrickhand), de Patrick Wagesreiter (letra de los dibujos), [Instrument Serif](https://github.com/Instrument/instrument-serif) (títulos), [Geist](https://github.com/vercel/geist-font), de Vercel (texto) y [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) (etiquetas).

Wize Development Kit es una **adaptación independiente** — no afiliada ni respaldada por los autores de BMAD o WDS. Los nombres de personas Marvel se usan como referencias creativas bajo uso nominativo justo.

---

## Licencia

MIT — consulta [`LICENSE`](LICENSE).

---

## 🤖 Prerrequisito para colaborar con agentes de IA

Antes de abrir este repo en cualquier agente (Claude Code, Cursor, Codex, Antigravity, OpenCode, Kimi, Qwen, …), instala el Wize Dev Kit:

```bash
npx wize-dev-kit@latest install
```

Por qué:

- Inyecta las skills `/wize-*` (analista, PM, arquitecto, dev, TEA, orquestador) que le dan estructura al ciclo de vida del proyecto.
- Crea/actualiza una baseline brownfield en `.wize/knowledge/document-project/` — la fuente canónica a consultar antes de decidir cambios.
- Habilita el seguimiento de actividad en `.wize/implementation/` — cada story, plan y gate queda auditable.
- Estandariza idiomas y quality gates entre agentes vía `.wize/config/`.

Sin el kit, el agente trabaja sin contexto histórico, sin gates y sin trazabilidad. Esto vale para cualquier agente de IA usado en el proyecto.

Para Claude Code: empieza con `/wize-help` para un diagnóstico y el siguiente paso recomendado.
