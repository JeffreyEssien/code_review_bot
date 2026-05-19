# Code Review Bot

An AI-powered code review assistant that watches your pull requests, asks Google Gemini for a structured review, posts the result back as a PR comment, and archives every review in a searchable dashboard.

Open a pull request → within seconds you get a Gemini-authored review on the PR (summary, quality score 0–100, severity-tagged issues with file + line references) and a row in the dashboard that you can revisit, re-run, or compare against.

```
┌─ GitHub PR ──► Action ──► POST /webhook ──┐
│                                           ▼
│                              Express ─► Gemini ─► Octokit ─► SQLite
│                                           │
│  Next.js dashboard ◄── /api/reviews ──────┘
```

## What it does

- **Reviews every PR automatically** — the GitHub Action fires on `opened`, `reopened`, and `synchronize`, signs the payload with HMAC-SHA256, and POSTs it to the backend.
- **Posts a structured comment** on the PR with a summary, a score, and grouped issues (high / medium / low severity) — each issue ties back to a file and line where possible.
- **Archives history** in SQLite so you can browse reviews across repos and PRs from one place.
- **Re-run on demand** — the dashboard's "Re-run review" button re-fetches the latest diff and asks Gemini for a fresh take without needing a new commit.
- **Dry-run mode** for local development (`DRY_RUN=true`) — runs the full pipeline but logs the comment instead of posting it.

## Stack

- **Backend** — Node 20 · Express · TypeScript · better-sqlite3 · @google/generative-ai (`gemini-2.5-flash`) · @octokit/rest
- **Dashboard** — Next.js 14 (App Router) · React 18 · Tailwind · Inter · lucide-react
- **CI/CD** — GitHub Actions · Docker · docker-compose

## Project layout

```
backend/         Express API — webhook receiver, Gemini client, GitHub client, SQLite store
dashboard/       Next.js UI — reviews list, detail page, stats, search/sort
.github/         The reusable workflow that triggers the bot on every PR
code-review-bot-demo/   A sample target repo used for end-to-end testing
docker-compose.yml      Spins up backend + dashboard together
```

## Local development

### 1. Backend
```bash
cd backend
cp .env.example .env       # fill in GEMINI_API_KEY, GITHUB_TOKEN, WEBHOOK_SECRET
npm install
npm run dev                # http://localhost:3001
```

`DRY_RUN=true` in `.env` skips posting to GitHub (logs the comment body instead).

### 2. Dashboard
```bash
cd dashboard
cp .env.example .env.local
npm install
npm run dev                # http://localhost:3000
```

### 3. Smoke test
```bash
cd backend && npm run smoke    # seeds one row, prints formatted comment preview
```

## Running with Docker
```bash
# from repo root, with GEMINI_API_KEY / GITHUB_TOKEN / WEBHOOK_SECRET exported
docker compose up --build
```

## Wiring up a real repository

1. **Deploy the backend** so GitHub can reach it (Fly.io, Railway, Render, a VPS). For local testing, expose it with ngrok:
   ```bash
   ngrok http 3001
   # copy the https URL, that's your REVIEW_BOT_URL
   ```
2. **Copy `.github/workflows/review.yml`** into the repo you want reviewed.
3. **Add two secrets** to that repo (Settings → Secrets and variables → Actions):
   - `REVIEW_BOT_URL` — public URL of the backend (no trailing slash)
   - `REVIEW_BOT_SECRET` — must match the backend's `WEBHOOK_SECRET`
4. Open a pull request. The Action POSTs to `/webhook`, signed with `X-Hub-Signature-256` (HMAC-SHA256 of the body using the shared secret). The backend verifies the signature, fetches the diff, runs Gemini, posts a comment, and stores the review.

One backend can serve any number of repos — just install the workflow + secrets in each one.

## Environment variables

### Backend (`backend/.env`)
| Var | Purpose |
| --- | --- |
| `PORT` | HTTP port (default 3001) |
| `GEMINI_API_KEY` | Google Generative AI key |
| `GITHUB_TOKEN` | PAT with `repo` scope — used to fetch diffs and post comments |
| `WEBHOOK_SECRET` | Shared secret with the GitHub Action |
| `DRY_RUN` | `true` to skip posting to GitHub |
| `DB_PATH` | SQLite path (default `./data/reviews.db`) |
| `NGROK_TOKEN` | Optional — only needed if you tunnel via ngrok locally |

### Dashboard (`dashboard/.env.local`)
| Var | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend base URL (default `http://localhost:3001`) |

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Liveness |
| `POST` | `/webhook` | Triggered by the Action. Verifies `X-Hub-Signature-256` against `WEBHOOK_SECRET` |
| `GET` | `/api/reviews` | List recent reviews |
| `GET` | `/api/reviews/:id` | Review detail with parsed issues |
| `POST` | `/api/reviews/:id/rerun` | Re-fetch the diff and re-run Gemini for the stored PR |

## Dashboard

The UI is a light, neutral Next.js app: gradient hero, four stat cards (total reviews, average quality, needs-attention count, last review), live search across PR title / repo / author, and a sort toggle (most recent ↔ highest score). Each review opens a detail page with the summary, severity-grouped issues (with per-issue copy buttons), and a re-run button.

## Roadmap

- **Multi-provider** — first-class Azure DevOps support (Service Hooks + PR Threads API)
- **GitHub App** flow so users can connect repos from the UI without writing YAML or pasting PATs
- **Per-repo filters** in the dashboard once multiple repos are connected
