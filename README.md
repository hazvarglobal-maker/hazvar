# HAZVAR Projects

> **Skills. Ideas. Innovation.**

A production-ready multidisciplinary project development platform that connects students, fresh graduates, and professionals with real-world projects across **21+ technical domains**.

---

> [!CAUTION]
> ## ⚠️ This repository MUST be PRIVATE
> The `/data` directory stores **personal information** including names, phone numbers, email addresses, and uploaded CVs/portfolios. Never make this repository public. Grant access only to authorized team members.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Creating a GitHub Fine-Grained Token](#creating-a-github-fine-grained-token)
- [Deploying to Vercel](#deploying-to-vercel)
- [Connecting a Custom Domain](#connecting-a-custom-domain)
- [Data Backup](#data-backup)
- [Data Files (`/data`)](#data-files-data)
- [Known Limitations](#known-limitations)
- [License](#license)

---

## Features

### Public Website
- Scroll-based single-page design with animated particle background and globe
- Interactive 21-domain explorer with search, filters, and subfield modal
- Multi-step worker registration wizard (5 steps with progress bar)
- Client/lead project submission form
- Self-service profile update via edit token
- WhatsApp integration, SEO-optimized, fully responsive

### Admin Panel (`/admin`)
- Password-protected with session cookies
- Dashboard with KPI cards, Recharts visualizations, and activity feed
- Workers table with search, sort, pagination, filters, and CSV/JSON export
- Full worker profile with status management, notes, and change history
- Leads table + Kanban board with drag-and-drop status changes
- Worker-to-project matching with match scoring
- Projects tracking, activity log, settings, and global search (Cmd+K)
- ZIP backup export of all data

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS 3 |
| Animation | Framer Motion |
| Icons | lucide-react |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| Auth | iron-session (httpOnly cookies) |
| Data Layer | JSON files committed via GitHub REST API |
| Deployment | Vercel |

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm 9+
- Git

### Setup

```bash
# Clone the repo
git clone https://github.com/YOUR-USERNAME/hazvar-projects.git
cd hazvar-projects

# Install dependencies
npm install

# Copy env template
cp .env.example .env.local

# Edit .env.local with your values (see below)
# At minimum, set ADMIN_PASSWORD and SESSION_SECRET

# Seed sample data for preview
npx ts-node --project tsconfig.scripts.json scripts/seed.ts

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public site.
Open [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the admin panel.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GITHUB_TOKEN` | Prod | Fine-grained PAT with Contents read/write on this repo |
| `GITHUB_OWNER` | Prod | GitHub username or org |
| `GITHUB_REPO` | Prod | Repository name |
| `GITHUB_BRANCH` | No | Branch name (default: `main`) |
| `ADMIN_PASSWORD` | **Yes** | Password for `/admin` login. Use `npx ts-node scripts/hashPassword.ts <password>` to generate a bcrypt hash |
| `SESSION_SECRET` | **Yes** | 32+ character random string for cookie signing. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `NEXT_PUBLIC_SITE_URL` | No | Your deployed URL for OG tags (default: `http://localhost:3000`) |

> **Local dev:** If `GITHUB_TOKEN` is not set, the app falls back to reading/writing local `/data` files directly. No GitHub API calls are made.

---

## Creating a GitHub Fine-Grained Token

1. Go to [GitHub Settings → Developer Settings → Personal Access Tokens → Fine-grained tokens](https://github.com/settings/personal-access-tokens/new)
2. Set a descriptive name: `hazvar-data-access`
3. Set expiration (90 days recommended, then rotate)
4. Under **Repository access**, select **Only select repositories** and choose your HAZVAR repo
5. Under **Permissions → Repository permissions**:
   - **Contents**: Read and Write
   - **Metadata**: Read
6. Click **Generate token** and copy it to `GITHUB_TOKEN` in your `.env.local`

---

## Deploying to Vercel

1. Push your code to GitHub (the repo MUST be private)
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo
3. Set all environment variables in Vercel dashboard → Settings → Environment Variables
4. Deploy!

The `vercel.json` includes an `ignoreCommand` that prevents rebuilds when only `/data` files change (since those are updated via API, not code changes).

---

## Connecting a Custom Domain

1. In your Vercel project dashboard, go to **Settings → Domains**
2. Add your domain (e.g., `hazvar.com`)
3. Update your DNS:
   - For apex domain: Add an `A` record pointing to `76.76.21.21`
   - For subdomain: Add a `CNAME` record pointing to `cname.vercel-dns.com`
4. Vercel automatically provisions an SSL certificate
5. Update `NEXT_PUBLIC_SITE_URL` env var with your new domain

---

## Data Backup

### Manual backup
Download a ZIP of all data via the admin panel:
**Admin → Settings → Export/Backup → Download ZIP**

Or via API:
```bash
curl -b cookies.txt https://your-domain.com/api/admin/export -o backup.zip
```

### Automated backup
Since data lives in Git, every change is a commit. You can:
- Clone the repo regularly as a backup
- Set up GitHub Actions to archive `/data` to external storage

---

## Data Files (`/data`)

| File | Contents |
|------|----------|
| `workers.json` | Registered workers/experts with all profile data |
| `leads.json` | Client project submissions |
| `projects.json` | Projects created from leads |
| `activity-log.json` | Audit trail of all actions |
| `uploads/` | Uploaded CV and portfolio files |

> [!WARNING]
> These files contain **personal data** (names, phone numbers, emails, CVs). The repository MUST remain private. Never commit these files to a public repo.

---

## Known Limitations

1. **GitHub API as database** — Works well for low-to-moderate volume (~100 submissions/day). SHA conflicts are handled with 5-retry backoff. For higher volume, migrate to Supabase or Postgres. The data layer is behind a typed interface (`lib/githubDb.ts`) making swaps straightforward.

2. **File storage in Git** — Uploaded files increase repo size permanently. For production scale, consider Cloudflare R2 or Supabase Storage.

3. **No real-time email** — Edit tokens are shown on screen only. Add Resend or SendGrid for email delivery in a future phase.

4. **Single admin user** — No multi-admin or role-based access in this version.

5. **In-memory search** — All records loaded client-side for search/filter. Fine for hundreds of records; needs an index (Meilisearch) at thousands.

6. **In-memory rate limiting** — Resets on serverless cold starts. For production, use Upstash Redis.

---

## License

Proprietary — © 2026 HAZVAR Projects. All Rights Reserved.
