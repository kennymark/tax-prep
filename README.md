# Tax Prep - Finance for Spanish Autónomos

A modern web application for managing personal and business finances, with a focus on tax preparation for Spanish autonomous workers (autónomos).

## Features

- **Dashboard**: Overview of financial metrics and recent transactions
- **Income Management**: Track and categorize income sources
- **Expense Tracking**: Monitor and categorize business expenses
- **Financial Reports**: Generate income statements and category breakdowns
- **Tax Preparation**: Quarterly Modelo 130 (IRPF) and IVA (Modelo 303) calculations
- **Invoice Management**: Create and manage invoices with IVA
- **Contact Management**: Store and manage client information
- **Dark Mode**: Light and dark theme support
- **PDF Export**: Export reports and invoices as PDFs

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Styling**: Tailwind CSS v4
- **UI**: shadcn/ui
- **Database**: Convex
- **Auth**: Convex + better-auth
- **Icons**: Lucide Icons
- **Forms**: React Hook Form
- **Dates**: date-fns
- **Notifications**: Sonner
- **Internationalization**: next-intl (English/Spanish)

## Getting Started

### Prerequisites

- Node.js 20+
- npm or pnpm

### Setup

1. **Clone and install dependencies**

   ```bash
   npm install
   ```

2. **Initialize Convex**

   ```bash
   npx convex dev
   ```

   Log in to Convex when prompted. This will create a new project and generate the `_generated` folder.

3. **Set environment variables**

   Copy `.env.local.example` to `.env.local` and fill in the values from the Convex dashboard. Then set the auth secret:

   ```bash
   npx convex env set BETTER_AUTH_SECRET=$(openssl rand -base64 32)
   npx convex env set SITE_URL http://localhost:3000
   ```

4. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

### Troubleshooting: "HTTP actions not enabled"

If you see "This Convex deployment does not have HTTP actions enabled" when signing up:

1. **Ensure Convex is running and deployed** – In a separate terminal, run:
   ```bash
   npx convex dev
   ```
   Wait until it shows "Convex functions ready" with no errors.

2. **Verify HTTP actions are deployed** – Open `https://<your-deployment>.convex.site/health` in your browser (replace with your `NEXT_PUBLIC_CONVEX_SITE_URL`). You should see `{"ok":true}`. If you get an error, the HTTP router wasn't deployed.

3. **Force a fresh deploy** – Stop `npx convex dev`, then run:
   ```bash
   npx convex deploy
   ```
   This pushes all functions including the HTTP router.

### First Run

1. Sign up for an account
2. Add income and expense entries
3. Create contacts for invoicing
4. Generate invoices and view tax summaries

## Internationalization (i18n)

This app uses `next-intl` with two locales:

- `en` (English)
- `es` (Spanish)

### How it works

- Messages live in `messages/en.json` and `messages/es.json`
- The active locale is read from the `locale` cookie
- If no valid locale cookie exists, the app defaults to `en`
- Users can switch language from the `LocaleSwitcher` in the UI

### Add or update translations

1. Add or update keys in `messages/en.json`
2. Mirror the same keys in `messages/es.json`
3. Use `useTranslations()` in components to read translated labels/messages
4. Keep key names stable to avoid runtime missing-message issues

## Deployment

### Convex (Backend)

1. **Create a production deployment** in the [Convex Dashboard](https://dashboard.convex.dev)
2. **Deploy your Convex functions**:
   ```bash
   npx convex deploy
   ```
3. **Set production environment variables** in the Convex Dashboard (Settings → Environment Variables):
   - `BETTER_AUTH_SECRET` – generate with `openssl rand -base64 32`
   - `SITE_URL` – your production URL (e.g. `https://your-app.vercel.app`)

### Vercel (Frontend)

1. **Push your code** to GitHub (or another Git provider)
2. **Import the project** in [Vercel](https://vercel.com) and connect your repo
3. **Add environment variables** in Vercel (Project Settings → Environment Variables):
   - `NEXT_PUBLIC_CONVEX_URL` – from Convex Dashboard (Production deployment URL)
   - `NEXT_PUBLIC_CONVEX_SITE_URL` – same URL but with `.site` instead of `.cloud` (e.g. `https://xxx.convex.site`)
   - `NEXT_PUBLIC_SITE_URL` – your Vercel URL (e.g. `https://your-app.vercel.app`)
4. **Optional: Auto-deploy Convex on push** – add `CONVEX_DEPLOY_KEY` (from Convex Dashboard → Settings → Deploy Key) to Vercel, and set the build command to:
   ```bash
   npx convex deploy --cmd 'npm run build'
   ```
   This deploys Convex before each Vercel build.

---

## Spain Tax Reference (Autónomo)

| Form       | Purpose              | Deadline                          |
| ---------- | -------------------- | --------------------------------- |
| Modelo 130 | Quarterly IRPF       | Q1: Apr 20, Q2: Jul 20, Q3: Oct 20, Q4: Jan 30 |
| Modelo 303 | Quarterly IVA        | Same as Modelo 130                |
| Modelo 100 | Annual IRPF return   | April–June                        |

## License

MIT
