# Daybook

Daybook is the web app for an accounting CRM. A firm keeps its people and its books in one place: sign in, manage the team, and, as the product grows, work the ledger from the same desk.

This frontend is in progress.

## What works now

- Sign in with the work email and password issued by the firm
- A session that stays after reload and ends when the access token expires
- An owner-only employee directory: search, add, edit, delete, and open a person from the row

## Still being built

- Ledger, invoices, bills, payments, and reports
- Access for admin, vendor, and customer roles
- Firm settings

## Requirements

- Node.js 20 or newer
- The Daybook API, served by default at `http://localhost:8686/api/v1`

## Setup

```bash
cp .env.example .env
npm install
npm run dev
```

The app opens at [http://localhost:5173](http://localhost:5173).

`.env` holds the values for your machine and is left out of git. `.env.example` lists the names so a new checkout can be configured. Add new keys to both files. Restart the dev server after changing `.env`.

## Environment

| Name | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API base URL, including the `/api/v1` prefix |

Only variables that start with `VITE_` are available in the browser.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local app |
| `npm run build` | Typecheck and build for production |
| `npm run preview` | Serve the production build |
| `npm run lint` | Run ESLint |

## Stack

React, TypeScript, Vite, Tailwind CSS, React Router, Redux Toolkit with redux-persist, TanStack Query, and Axios.
