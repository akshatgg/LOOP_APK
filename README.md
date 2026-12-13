# LOOP — Web App

**Give good clothes another life.** LOOP is an India-first, peer-to-peer marketplace for pre-loved fashion.
List a piece from your wardrobe in a few minutes; buyers find it by category, size and real measurements,
check exactly what condition it's in, pay at checkout and track it to their door.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Playwright](https://img.shields.io/badge/tested_with-Playwright-2EAD33?logo=playwright&logoColor=white)

> Backend: **[akshatgg/LOOP_API](https://github.com/akshatgg/LOOP_API)** (FastAPI + PostgreSQL). This app needs it running.

Mobile-first — every page is designed for a phone screen first and works in any modern browser.

---

## Features

**Shop**
- Home, category bar (T-shirts, Shirts, Jeans, Trousers, Dresses, Jackets, Ethnic wear, Sneakers, Bags, Accessories) and style browsing
- Search with filters (category, size, condition, price, brand, colour, style, city) and sorting
- Item page with photo gallery, **Condition Card** (grade, 9-point wear checklist, photo coverage, hygiene) and **Fit Confidence**
  (the garment's measurements compared with yours)
- Wishlist, bag grouped by seller, checkout with a clear fee breakdown, simulated UPI / card / net-banking payment

**Sell**
- 10-step listing wizard: photos → about → category & brand → size & colour → condition → measurements → hygiene → price → pickup → preview & publish
- Drafts save at every step; live price breakdown shows what the buyer pays and what you receive
- Seller hub: listings, orders (confirm → ready for pickup → track), offers, messages, earnings

**After the sale**
- Order tracking timeline, cancellations, reviews
- Messages between buyer and seller, offers and counter-offers
- Buyer protection: report a problem with evidence; the seller responds; an admin decides

**Accounts**
- Sign up / sign in with show-password toggle and live password rules, forgot / reset / change password
- Return to the page you were on after signing in; protected pages redirect to sign in
- Profile, addresses, saved body measurements, phone verification

**Admin**
- Dashboard, users, listings, orders, disputes, reports and audit log

Payments, courier updates and SMS / email are **simulated** in this preview and clearly labelled in the UI.

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router) · React 19 · TypeScript |
| Styling | Tailwind CSS v4 (design tokens via `@theme`) · lucide icons |
| Data | TanStack Query · typed API client per domain |
| Forms | React Hook Form + Zod |
| Tests | Playwright end-to-end journeys · ESLint · `tsc` |

## Getting started

Prerequisites: **Node 20+** and the [LOOP API](https://github.com/akshatgg/LOOP_API) running on port 8110.

```bash
# clone both repos side by side
git clone https://github.com/akshatgg/LOOP_API.git
git clone https://github.com/akshatgg/LOOP_APK.git

# 1. API + database (see the LOOP_API README)
cd LOOP_API && cp .env.example .env && ./dev_start.sh --seed

# 2. Web app — in a second terminal
cd LOOP_APK
cp .env.local.example .env.local     # API_ORIGIN=http://localhost:8110
npm install
npm run dev                          # http://localhost:5130
```

The app proxies `/api/*` and `/media/*` to the API (`next.config.ts` rewrites), so the browser talks to one origin
and the session cookie stays first-party.

**Demo logins** (sample data): buyer `aditya@sample.loop.test` · seller `rohan@sample.loop.test` — password `LoopDemo@123`;
admin `admin@loop.test` / `LoopAdmin@123`.

## Scripts

```bash
npm run dev          # dev server on :5130
npm run build        # production build
npm run start        # serve the production build on :5130
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npx playwright test  # end-to-end journeys (API with sample data + web must be running)
```

The Playwright suite walks the real journeys: sign up → list an item with the wizard → find it in the marketplace →
save and add to bag → simulated checkout → seller ships → buyer reports a problem → admin review, plus privacy checks,
phone-width layouts and the full sign-in / password flows.

## Share it over ngrok

```bash
ngrok config add-authtoken <your-token>      # once
./scripts/share-ngrok.sh                     # API + production build + tunnel, prints the public https URL
./scripts/share-ngrok.sh --dev               # with the dev server (hot reload)
./scripts/share-ngrok.sh --seed              # reset + load sample data first
NGROK_DOMAIN=your-name.ngrok-free.app ./scripts/share-ngrok.sh
```

It expects `LOOP_API` cloned next to this folder (or set `API_DIR`). Only the web app goes through the tunnel; the API
and database stay on localhost. Anyone with the URL can use the demo logins — share it only with people you trust.

## Project structure

```
src/
  app/                    routes — shop, items, explore, sell, seller, account, inbox, checkout, admin, auth pages
  components/ui/          design-system primitives (buttons, inputs, dialogs, toasts…)
  components/<area>/      feature components (product, sell, checkout, inbox, seller, admin, auth…)
  lib/api/                typed API client per domain
  lib/                    types, INR formatting, Zod schemas, auth context, query client
e2e/                      Playwright journeys + fixtures
scripts/share-ngrok.sh    public demo over ngrok
docs/                     product strategy and competitor research
```

## Documentation

- [docs/PRODUCT_STRATEGY.md](docs/PRODUCT_STRATEGY.md) — market research summary, positioning, MVP scope, business model, metrics
- [docs/research/competitor-research.md](docs/research/competitor-research.md) — competitor research with sources
- [Architecture & API contract](https://github.com/akshatgg/LOOP_API/blob/master/ARCHITECTURE.md) (in the API repo)

## Deploy

Deploy to Vercel or any Node host and set `API_ORIGIN=https://your-api-domain`. Put the web app and API on the same
site (for example `loop.in` and `api.loop.in`) so the `SameSite=Lax` session cookie works through the proxy.
