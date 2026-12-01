# Running Sur-Mesure with Docker

Docker bundles Node.js and TeX Live (`pdflatex`), so you don't need either installed
locally. Back to the [README](../README.md).

> **The image does not include the `claude` CLI.** Discovery's AI web-search source and
> the qualification/scoring of scraped jobs need it, so they won't work in a container
> unless you install and authenticate it inside one yourself (`docker-compose.yml` shows
> how to bind-mount a host binary via `CLAUDE_CLI_PATH`). The API-based sources
> (France Travail, Arbeitnow, FreeHire), CV import and ATS scoring via Gemini/Claude work
> normally.

## Option A — `docker compose` (recommended, live-reload)

`docker-compose.yml` bind-mounts the project into the container, so the Vite dev server
picks up file changes immediately, just like running `npm start` locally.

```bash
docker compose up --build
```

- Use `--build` on the first run, or after changing `package.json`. After that, `docker compose up` is enough.
- Your files are mounted read-write. `node_modules` stays the one installed inside the image (anonymous volume), so your host's copy doesn't shadow it.
- It needs a `.env.local` file (see the README's [Full setup](../README.md#%EF%B8%8F-full-setup)), which `docker-compose.yml` reads via `env_file`.
- **Data location:** by default `data/` (CVs, jobs, discovered postings, logs) lives inside the repo and is gitignored. To keep it outside the repo, for example so a `git clean` can never touch it, create a `.env` file at the repo root (gitignored, separate from `.env.local`) containing `YARB_DATA_HOST_DIR=/absolute/path/on/your/host`.

> **Linux:** files the container creates under `data/` or `node_modules/` may end up
> owned by `root`, which then makes a plain `npm install` on the host fail with
> `EACCES`. Fix with `sudo chown -R "$USER" data node_modules`.

## Option B — plain `docker run` (one-off, no live-reload)

The container only sees the code copied in at build time, so rebuild the image after every code change.

```bash
docker build -t sur-mesure .

# With an existing .env.local:
docker run --rm -it -p 3000:3000 -p 3001:3001 --env-file .env.local sur-mesure

# Or pass keys directly:
docker run --rm -it -p 3000:3000 -p 3001:3001 \
  -e ANTHROPIC_API_KEY=your_anthropic_api_key \
  -e GEMINI_API_KEY=your_gemini_api_key \
  sur-mesure

# Persist data between runs:
docker run --rm -it -p 3000:3000 -p 3001:3001 --env-file .env.local \
  -v "$(pwd)/data:/yarb/data" sur-mesure
```

Then open http://localhost:3000.
