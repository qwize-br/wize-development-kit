---
name: wize-web-seo-audit
description: "Use quando o projeto web estiver no ar e precisar de auditoria de SEO."
---

# Web SEO Audit

> **This skill needs the project repository.** It reads and writes `.wize/` there. With no checkout or terminal in
> this conversation, say so and ask for one. Never report a file, a command or a test you did not actually run.

# Web SEO Audit

**Goal.** Audit SEO fundamentals before launch.

## Checks
- Sitemap + robots.txt
- Per-page meta (title, description, OG, Twitter card)
- Structured data (JSON-LD)
- Core Web Vitals: LCP, INP, CLS
- Hreflang (if multilingual)
- 404 / 500 pages

## Output
- `.wize/planning/web/seo-audit-{YYYY-MM-DD}.md` with findings + actions.
