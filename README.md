# 📈 Signalist — Stock Market Analyzer

A full-stack stock market dashboard built with **Next.js 15**, **MongoDB**, and **TradingView** widgets. Track markets in real time, build a personal watchlist, set price alerts, and get AI-powered daily market summaries by email.

Built and maintained by **Bhavnish**.

![Dashboard preview](public/assets/images/dashboard.png)

## ✨ Features

- **Live market dashboard** — market overview, sector heatmap, top stories and market quotes powered by embedded TradingView widgets.
- **Stock details page** — candlestick charts, technical analysis, company profile and financials for any ticker.
- **Global stock search** — fast, debounced search (`⌘K` / `Ctrl+K`) over thousands of tickers via the Finnhub API.
- **Personal watchlist** — add or remove any stock, with live price, % change, market cap and P/E ratio pulled straight from Finnhub.
- **Price alerts** — create "price goes above/below" alerts on any stock in your watchlist and manage them from a dedicated panel.
- **Watchlist-aware news feed** — headlines relevant to the stocks you're tracking.
- **Authentication** — email/password auth via `better-auth`, with a personalized onboarding flow (investment goals, risk tolerance, preferred industry).
- **Automated emails** — welcome email on sign-up and an AI-generated (Gemini) daily market summary, sent via Inngest background jobs.

## 🛠️ Tech Stack

| Layer      | Tech                                                        |
|------------|--------------------------------------------------------------|
| Framework  | Next.js 15 (App Router, Server Actions, Turbopack)           |
| Language   | TypeScript, React 19                                          |
| Styling    | Tailwind CSS v4, shadcn/ui, Radix UI                          |
| Database   | MongoDB + Mongoose                                             |
| Auth       | better-auth                                                    |
| Market data| Finnhub API, TradingView embedded widgets                     |
| Jobs/AI    | Inngest, Google Gemini                                        |
| Email      | Nodemailer                                                     |

## 🚀 Getting Started

### 1. Clone & install

```bash
git clone https://github.com/<your-username>/Stock-Market-Analyzer.git
cd Stock-Market-Analyzer
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

| Variable | Where to get it |
|---|---|
| `MONGODB_URI` | [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free cluster, or a local MongoDB instance |
| `BETTER_AUTH_SECRET` | Any random string — e.g. `openssl rand -hex 32` |
| `BETTER_AUTH_URL` | `http://localhost:3000` for local dev |
| `FINNHUB_API_KEY` / `NEXT_PUBLIC_FINNHUB_API_KEY` | Free API key from [finnhub.io](https://finnhub.io) |
| `NODEMAILER_EMAIL` / `NODEMAILER_PASSWORD` | A Gmail address + [app password](https://myaccount.google.com/apppasswords) (or any SMTP account) |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/) API key |
| `INNGEST_EVENT_KEY` / `INNGEST_SIGNING_KEY` | Only needed in production — [inngest.com](https://www.inngest.com/) |

### 3. Run the app

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000). You'll be redirected to `/sign-up` to create an account.

### 4. (Optional) Run the Inngest dev server

For local background jobs (welcome emails, daily news summaries):

```bash
npx inngest-cli@latest dev
```

## 📂 Project Structure

```
app/
  (auth)/          # Sign in / sign up
  (root)/          # Authenticated app: dashboard, stock details, watchlist
  api/inngest/      # Inngest webhook route
components/         # UI + feature components
database/            # Mongoose models
lib/actions/          # Server actions (auth, watchlist, alerts, Finnhub, users)
lib/inngest/           # Background jobs & AI prompts
hooks/                  # Custom React hooks
```

## 📦 Building for Production

```bash
npm run build
npm run start
```

## 📄 License

MIT — see [LICENSE](./LICENSE).
