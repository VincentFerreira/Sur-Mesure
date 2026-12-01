# Contributing

Thank you for your interest in Sur-Mesure! Bug reports, ideas and pull requests are all welcome.

## Setup

```bash
git clone https://github.com/VincentFerreira/Sur-Mesure.git
cd Sur-Mesure
npm install
npm run demo        # sample data + offline AI, no keys needed
```

For real use (your own keys, `pdflatex`, the `claude` CLI), see [Full setup](README.md#%EF%B8%8F-full-setup) in the README. Node.js ≥ 23 is required (see `.nvmrc`).

## Workflow

1. For anything non-trivial, open an issue first to discuss the change.
2. Create a branch: `git checkout -b feat/<short-description>`.
3. Make small, focused commits using [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `perf:`, `ci:`, `chore:`.
4. Before pushing, run:
   ```bash
   npx tsc --noEmit    # strict TypeScript
   npm run test        # Vitest unit/integration tests
   npm run test:e2e    # Playwright end-to-end tests
   ```
5. Open a pull request explaining what changed and why. If the UI changed, include a screenshot.

## Tests

| Command | What it runs |
|---|---|
| `npm run test` / `test:watch` / `test:coverage` | Vitest. `__tests__/` mirrors `lib/`, `services/`, `server/` |
| `npm run test:e2e` / `test:e2e:report` | Playwright (`tests/e2e/`), the source of truth for non-regression |

Playwright starts its own client and API on ports 3100/3101 with an isolated data dir and the offline `fake` providers. It never touches your `data/` and never calls a real AI API, so it can run alongside `npm start`.

E2E tests need `pdflatex` for the PDF-export specs (`PDFLATEX_PATH`, default `/usr/bin/pdflatex` under Playwright).

## README screenshots and GIF

The images in `docs/media/` are generated, not hand-made. After a visible UI change, regenerate them:

```bash
npx playwright install chromium   # first time only
npm run media                     # needs ffmpeg for the GIF
```

This boots the app on ports 3200/3201 against a throwaway copy of the demo dataset (`demo/demoData.js`), captures each page (`tests/media/capture.spec.ts`), records the hero tour, and converts it to `hero.gif` and `hero.mp4` (`scripts/video-to-gif.sh`). If you change the demo data, keep it fictional: no real people or employers, and only `example.com` URLs.

## Project map

The [README](README.md#%EF%B8%8F-architecture) gives the big picture. [CLAUDE.md](CLAUDE.md) is the detailed contributor map: architecture, domain vocabulary, AI-provider quirks, LaTeX template debugging. It's written for AI coding agents but is just as useful for humans.

## Adding a language

1. Add the language code to `LANGUAGE_CODES` in `lib/i18n.ts`.
2. Add its metadata to `LANGUAGES`.
3. Add all keys to `UI_TRANSLATIONS` and `LATEX_TRANSLATIONS`.
4. TypeScript reports every missing key at compile time.
