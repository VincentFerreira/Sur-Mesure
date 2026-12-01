# Security policy

## Supported versions

Only the latest release on `main` receives fixes.

## Reporting a vulnerability

Please **don't open a public issue** for security problems. Report them privately through
GitHub's [private vulnerability reporting](https://github.com/VincentFerreira/Sur-Mesure/security/advisories/new)
(*Security → Report a vulnerability*).

Include what you found, how to reproduce it, and its impact. You should get a first answer
within a week.

## Scope and known design limits

Sur-Mesure is a **single-user app meant to run on `localhost`**. A few behaviours are
deliberate and documented, so they aren't treated as vulnerabilities:

- **AI provider keys are embedded in the frontend bundle** (Vite `define`), because CV
  import and ATS scoring call Gemini/Anthropic from the browser. Never deploy the app on a
  public URL with real keys in `.env.local`.
- **The API server has no authentication**: anything that can reach port 3001 can read
  and write your data. Don't expose it to a network you don't trust.

Reports that show how a *remote* origin (for example a malicious web page open in your
browser) could reach the local API are in scope and very welcome.
