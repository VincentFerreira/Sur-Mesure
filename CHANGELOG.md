# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-01

First public release.

### Added

**Getting started**
- `npm run demo`: try the app in two minutes with a fictional sample dataset and offline AI providers, with no API key, no LaTeX and no `claude` CLI needed. The data is isolated in `data-demo/`.
- README rebuilt around screenshots and a hero GIF, generated reproducibly by `npm run media` (Playwright + ffmpeg).
- `SECURITY.md`, `CODE_OF_CONDUCT.md` and `docs/docker.md`.

**Discovery**
- Multi-source job search: France Travail (in-app credentials), Arbeitnow, FreeHire (~50 ATS platforms) and AI web search through the Claude Code CLI.
- Automatic qualification: a 0–100 fit score, high/medium/low tiers and explanatory signals, judged against your linked CV.
- Learns from dismissal reasons. Configurable search budget and auto-dismiss threshold.

**Pipeline**
- Jobs tracked through `lead → to_apply → applied → screening → interview → offer / rejected / archived`.
- Table, drag-and-drop kanban and agenda views. Priorities, appointments, follow-ups and a timeline.
- Company pages.
- AI-assisted application texts and CV-experience matching per job.

**ATS scoring**
- Per-job CV match score with a projected score, keyword breakdown, formatting checks and concrete before/after rewrites.
- Staleness detection when the linked CV or the scoring prompt changes.
- Gemini, Claude and an offline deterministic provider. Gemini `RECITATION` / `SAFETY` / `MAX_TOKENS` failures are handled separately, with retries.

**Insights & observability**
- Dashboard: fit distribution, yield per source, geography and remote work, signal themes, missing keywords, and a conversion funnel with per-stage durations.
- Every AI and CLI call is logged with its provider, model, tokens, cost, duration, full prompt and response.

**CV builder**
- Visual editor with live preview, AI import from PDF, bilingual FR/EN content, a CV library and duplication.
- Certifications and personal-projects sections.
- PDF export through an editable LaTeX template with a selectable font. Raw `.tex` export.

**Tooling**
- Vitest unit/integration suite and a Playwright e2e suite, run in GitHub Actions CI with Codecov, Dependabot and `npm audit`.
- Docker image and `docker compose` setup with live reload.

### Fixed
- `escapeLatex` no longer double-escapes braces (`\textbackslash\{\}`).
- Gemini ATS analysis: truncated JSON and recitation cut-offs.
- The English translation of `previewLanguages`.
- `engines.node` now matches the real requirement (Node ≥ 23, for `node:sqlite`).

### Security
- Rate limiting on the `/compile` endpoint (10 req/min).
- TypeScript strict mode.

[Unreleased]: https://github.com/VincentFerreira/Sur-Mesure/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/VincentFerreira/Sur-Mesure/releases/tag/v1.0.0
