<div align="center">

# 📏 Sur-Mesure

**AI job search. One CV per job — measured, then tailored.**

Discover postings across several job boards, have each one scored against your actual CV,<br>
track every application in a kanban pipeline, and export a tailored LaTeX CV for the ones that matter.

[![CI](https://github.com/VincentFerreira/Sur-Mesure/actions/workflows/ci.yml/badge.svg)](https://github.com/VincentFerreira/Sur-Mesure/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/VincentFerreira/Sur-Mesure/graph/badge.svg)](https://codecov.io/gh/VincentFerreira/Sur-Mesure)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js ≥ 23](https://img.shields.io/badge/node-%E2%89%A523-brightgreen)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Built with Claude Code](https://img.shields.io/badge/Built_with-Claude_Code-D97757)](https://claude.com/claude-code)

[**Try the demo**](#-try-it-in-2-minutes) · [Features](#-features) · [Setup](#%EF%B8%8F-full-setup) · [FAQ](#-troubleshooting) · [Roadmap](#%EF%B8%8F-roadmap)

<img src="docs/media/hero.gif" alt="Sur-Mesure tour: scored job discovery, kanban pipeline, ATS report, insights dashboard and CV editor" width="900">

</div>

## Why Sur-Mesure?

Sending the same CV everywhere doesn't work: applicant tracking systems filter on keywords, and recruiters spend seconds per application. Tailoring each CV by hand works, but it doesn't scale.

Sur-Mesure turns this into a pipeline. It **finds** postings, **scores** how well your CV fits each one and why, **tells you what to change** — with concrete before/after rewrites — and **tracks** where every application stands. Everything runs locally; your data stays on your machine.

## 🚀 Try it in 2 minutes

No API key, no LaTeX install, no account needed:

```bash
git clone https://github.com/VincentFerreira/Sur-Mesure.git
cd Sur-Mesure
npm install
npm run demo
```

Then open **http://localhost:3000**. The demo starts with a sample persona, a dozen jobs across the pipeline, scored discoveries and a populated dashboard. It uses an offline 🧪 *Fake* AI provider, so every action works, but no score comes from a real model. The data lives in `data-demo/`, gets reset on each `npm run demo`, and never touches your real `data/`.

> Requires **Node.js ≥ 23**. When you're ready to use it for real, see [Full setup](#%EF%B8%8F-full-setup).

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🔎 Discovery
Searches France Travail, Arbeitnow, FreeHire (~50 ATS platforms such as Greenhouse and Lever) and the open web via Claude Code's WebSearch. Each posting arrives with a **0–100 fit score** and short signals explaining it: *CV aligned*, *Onsite only*, *Staffing agency*…

Dismissals sharpen future scoring: give a reason once, and similar postings rank lower next time.

</td>
<td width="50%"><img src="docs/media/discovery.png" alt="Discovery: scored job postings with fit signals"></td>
</tr>
<tr>
<td width="50%"><img src="docs/media/kanban.png" alt="Kanban pipeline with eight stages"></td>
<td width="50%" valign="top">

### 📋 Pipeline
An 8-stage pipeline, *Lead → To apply → Applied → Screening → Interview → Offer / Rejected / Archived*, shown as a drag-and-drop **kanban**, a filterable table or an agenda.

Priorities, appointments and follow-up dates on every job, plus a timeline of everything that happened.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🎯 ATS scoring
Link a CV to a job and get a **match score** with a projected score once fixes are applied, a **keyword breakdown** (present, partial, missing), **formatting checks**, and **concrete before/after rewrites**.

A score is flagged **stale** as soon as its CV changes. Duplicate the CV to tailor a copy for that one posting.

</td>
<td width="50%"><img src="docs/media/ats-report.png" alt="ATS report with keyword breakdown and rewrite suggestions"></td>
</tr>
<tr>
<td width="50%"><img src="docs/media/insights.png" alt="Insights dashboard"></td>
<td width="50%" valign="top">

### 📊 Insights
Fit distribution, **yield per source** (which board actually finds you good jobs), geography and remote breakdown, recurring signal themes, the keywords most often missing from your CV, and a **conversion funnel** with median time per stage.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📝 CV builder
A visual editor with live preview, no LaTeX knowledge needed. **AI import** from an existing PDF, **bilingual content** (FR/EN, per field), a CV library, and **PDF export** through an editable LaTeX template.

</td>
<td width="50%"><img src="docs/media/cv-editor.png" alt="CV editor with live preview"></td>
</tr>
<tr>
<td width="50%"><img src="docs/media/observability.png" alt="Observability: every AI call logged"></td>
<td width="50%" valign="top">

### 🔬 Observability
Every AI and CLI call the app makes is logged and browsable in near real time: provider, model, tokens, cost, duration, and the full prompt and response. Failures come with diagnostics, so you always know what the AI did and what it cost.

</td>
</tr>
</table>

## ⚙️ Full setup

### Prerequisites

| | Needed for | |
|---|---|---|
| **Node.js ≥ 23** | everything | [nodejs.org](https://nodejs.org) (see `.nvmrc`) |
| **Gemini or Claude API key** | CV import, ATS scoring, job extraction | [Google AI Studio](https://aistudio.google.com/app/apikey) · [Anthropic Console](https://console.anthropic.com/) |
| **Claude Code CLI** (`claude`), logged in | Discovery: web search and qualification of scraped jobs | [claude.com/claude-code](https://claude.com/claude-code) |
| **`pdflatex`** *(optional)* | PDF export | [TeX Live](https://tug.org/texlive/) · [MacTeX](https://www.tug.org/mactex/) |
| **France Travail credentials** *(optional, free)* | the France Travail source, entered in *Preferences* | [francetravail.io](https://francetravail.io) |

### Install and run

```bash
git clone https://github.com/VincentFerreira/Sur-Mesure.git
cd Sur-Mesure
npm install
cp .env.local.example .env.local   # then fill in your key(s)
npm start                          # Vite on :3000, API/PDF server on :3001
```

Open **http://localhost:3000**, then:

1. **CV Library** → import your PDF CV (AI extraction) or build one in the editor, then save it.
2. **Preferences** → set your job titles, locations and work modes, pick your sources, and link your CV so scoring judges real fit.
3. **Discovery** → launch a search, review the ranked results, import the good ones.
4. **Jobs** → compute an ATS score, apply the suggestions to a tailored copy of your CV, export the PDF, and move the card along.

<details>
<summary><b>Environment variables</b></summary>

`.env.local` (gitignored):

```env
GEMINI_API_KEY=your_gemini_api_key        # optional — Gemini provider
ANTHROPIC_API_KEY=your_anthropic_api_key  # optional — Claude provider
```

You only need the key(s) for the provider(s) you want to use. These are real process environment variables (not read from `.env.local`):

| Variable | Default | Purpose |
|---|---|---|
| `PDFLATEX_PATH` | `/Library/TeX/texbin/pdflatex` (macOS) | Path to `pdflatex`; use `/usr/bin/pdflatex` on most Linux distros |
| `CLAUDE_CLI_PATH` | `claude` on `PATH` | Path to the Claude Code CLI |
| `YARB_DATA_DIR` | `./data` | Where CVs, jobs and logs are stored |
| `VITE_ATS_PROVIDER=fake` | — | Adds the offline 🧪 *Fake* provider (used by tests and the demo) |
| `SCRAPER_PROVIDER=fake` | — | Offline Discovery source and qualifier (used by tests and the demo) |

</details>

<details>
<summary><b>Running with Docker</b></summary>

Docker bundles Node.js and TeX Live, so PDF export works out of the box:

```bash
docker compose up --build    # live-reload; reads .env.local
```

The image doesn't include the `claude` CLI, so Discovery's web search and job qualification need extra setup in a container. The API-based sources and ATS scoring work normally. See **[docs/docker.md](docs/docker.md)** for plain `docker run`, persistent data and keeping data outside the repo.

</details>

## 🔒 Privacy and data

- **Local-first.** CVs, jobs and logs are flat JSON and SQLite files under `data/`, with no external database and no telemetry.
- **AI calls go straight to the provider you picked, with your own credentials.** CV import and ATS scoring call Gemini or Anthropic from your browser, while Discovery runs your local `claude` CLI from the server. Your CV and the job description are sent with each request; nothing goes through a third-party server.
- ⚠️ **API keys are embedded in the frontend bundle** (Vite `define`). This is fine for a personal app on `localhost`, but **don't deploy Sur-Mesure on a public URL** with your keys in `.env.local`.

## 🩺 Troubleshooting

<details>
<summary><b>PDF export fails</b></summary>

The server looks for `pdflatex` at the macOS MacTeX path by default. On Linux, run `PDFLATEX_PATH=/usr/bin/pdflatex npm start`, or use Docker, which sets it for you.
</details>

<details>
<summary><b>A template change doesn't show up in the PDF</b></summary>

A custom template saved from the LaTeX panel (stored in your browser) overrides the built-in one. Reset it from the panel's **Template** tab.
</details>

<details>
<summary><b>Discovery finds nothing, or qualification fails</b></summary>

Web search and scoring of scraped jobs go through the Claude Code CLI. Check that `claude` is installed, logged in and on your `PATH` (or set `CLAUDE_CLI_PATH`). The **Observability** page shows the exact error of every failed call.
</details>

<details>
<summary><b>Port 3000 or 3001 already in use</b></summary>

Set `CLIENT_PORT` and `API_PORT`, for example `CLIENT_PORT=4000 API_PORT=4001 npm start`.
</details>

## 🗺️ Roadmap

- [ ] One-click "apply suggestions" that writes the ATS rewrites into a tailored CV copy
- [ ] More job sources (Welcome to the Jungle, LinkedIn exports)
- [ ] Multiple LaTeX templates to choose from
- [ ] Server-side AI proxy, so keys never reach the browser
- [ ] Packaged desktop build

Have an idea? [Open a feature request](https://github.com/VincentFerreira/Sur-Mesure/issues/new?template=feature_request.yml).

## 🏗️ Architecture

React 19 + Vite + Tailwind on the front end, with Zustand stores and optimistic updates. An Express server handles persistence, scraping and the `pdflatex` compilation, and stores data in flat JSON and SQLite. Gemini (`@google/genai`), Claude (`@anthropic-ai/sdk`) and the Claude Code CLI provide the AI.

<details>
<summary><b>Discovery pipeline diagram</b></summary>

![Discovery pipeline](docs/diagrams/decouverte-pipeline.png)
</details>

The domain model (`Cv`, `Job`, `Match`, `AtsResult`) is specified in [docs/spec-pipeline-postes.md](docs/spec-pipeline-postes.md) (in French), and [CLAUDE.md](CLAUDE.md) gives a contributor-oriented map of the codebase.

## 🤝 Contributing

Contributions are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) covers setup, tests (Vitest + Playwright) and regenerating these screenshots with `npm run media`. For larger changes, please open an issue first.

## 📄 License

[MIT](LICENSE) © Vincent Ferreira
