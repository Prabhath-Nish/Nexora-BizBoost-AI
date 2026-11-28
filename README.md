<p align="center">
  <img src="client/public/favicon.svg" alt="BizBoost AI Logo" width="84" height="84" />
</p>

<h1 align="center">BizBoost AI</h1>

<p align="center">
  <strong>Grow Smarter. Manage Better.</strong><br />
  An all-in-one, AI-powered business management platform built for small and medium businesses (SMEs) in Sri Lanka.
</p>

<p align="center">
  <a href="#what-is-bizboost-ai">Overview</a> •
  <a href="#key-features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#quick-start-run-locally">Quick Start</a> •
  <a href="#demo-accounts">Demo Accounts</a> •
  <a href="#deployment-notes">Deployment</a>
</p>

---

## What is BizBoost AI?

Running a small business often means juggling notebooks, spreadsheets, and multiple apps for stock, daily sales, and social media posts. **BizBoost AI** brings everything into one simple dashboard:

- **Track your stock** so you never run out of best-selling items.
- **Monitor your money (LKR)** with clear income, expense, and unpaid invoice tracking.
- **Create marketing campaigns with AI** in **English, Sinhala, and Tamil**.
- **Get smart business advice** tailored to your store's real numbers.

---

## Who Is It For?

BizBoost AI is designed for everyday business owners and teams, including:
- **Grocery Stores & Mini-Marts**
- **Cafés, Bakeries & Restaurants**
- **Clothing & Lifestyle Boutiques**
- **Salons, Pharmacies & Local Retail Shops**

---

## Key Features

### 1. Public Website & Secure Sign-In
- **Landing Page (`/`)**: Explains how BizBoost AI works, who it helps, and includes Privacy Policy (`/privacy-policy`) and Terms (`/terms`) pages.
- **Easy Sign-In (`/login`, `/register`, `/forgot-password`)**: Sign up with email & password or **Google Sign-In**, powered by Firebase Authentication.

### 2. Business Owner Workspace
- **Home Dashboard (`/dashboard`)**: Personalized greeting, LKR income/expense/cashflow summary, stock health, pending marketing tasks, and AI advisor highlights.
- **Smart Inventory (`/inventory`)**:
  - Add, edit, search, and filter products by category or SKU.
  - Record stock-in and stock-out movements with full history (`/inventory/history`).
  - Automatic low-stock and out-of-stock alerts (`/inventory/alerts`).
- **Financial Management (`/finance`)**:
  - Track daily income, expenses, and net profit in Sri Lankan Rupees (LKR).
  - Manage payment statuses (`Paid`, `Unpaid`, `Partial`) and export financial reports.
- **AI Marketing Assistant (`/marketing`)**:
  - Generate weekly marketing plans, social media captions, promotions, and customer review replies in **English, Sinhala, and Tamil**.
- **AI Business Advisor (`/advisor`)**: Get clear, actionable recommendations based on your live sales and inventory data.
- **Notifications & Settings (`/notifications`, `/settings`)**: Stay on top of unread alerts and update your business profile anytime.

### 3. Platform Admin Console
- **Admin Dashboard (`/admin`)**: A clean, role-protected (`ADMIN`) console with 3 focused tabs:
  - **Overview**: Platform-wide financials, inventory & AI usage, and database/system status.
  - **Users**: Search, filter by role (`OWNER`, `STAFF`, `ADMIN`), and activate or disable accounts.
  - **Businesses**: Monitor all registered businesses, product counts, stock status, income, and expenses.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, React Router v7, Tailwind CSS v4, Recharts, Lucide React, Firebase Web SDK |
| **Backend** | Node.js, Express, MongoDB & Mongoose, Firebase Admin SDK, Zod, Helmet, CORS, Express Rate Limit, Google Gemini API |
| **Testing** | Vitest, Supertest (backend), Testing Library + jsdom (frontend) |

---

## Project Structure

```text
Nexora-BizBoost-AI/
├── client/                     # React + Vite web application
│   ├── public/                 # App logo (favicon.svg), robots.txt, sitemap.xml
│   ├── src/
│   │   ├── api/                # API client (handles auth tokens & retries)
│   │   ├── components/         # Sidebar, TopBar, ProtectedRoute, UI components
│   │   ├── config/             # Firebase Web SDK setup
│   │   ├── context/            # AuthContext (user & business profile state)
│   │   ├── pages/              # Landing, Auth, Dashboard, Inventory, Finance, Marketing, Advisor, Admin
│   │   ├── services/           # Firebase authentication helpers
│   │   └── tests/              # Frontend unit & routing tests
│   ├── .env.example            # Frontend environment template
│   └── vercel.json             # SPA routing config for Vercel
└── server/                     # Node.js + Express REST API
    ├── config/                 # Environment, MongoDB, Firebase Admin setup
    ├── controllers/            # Request handlers
    ├── middleware/             # Auth, Admin guard, rate limiting, error handling
    ├── models/                 # MongoDB schemas (User, Business, Product, Transaction, etc.)
    ├── routes/                 # API endpoints (/api/*)
    ├── scripts/                # Demo data seeder (seedDemo.js)
    ├── services/               # Business logic & Gemini AI integration
    ├── tests/                  # Backend API integration tests
    ├── validators/             # Zod input validation schemas
    └── .env.example            # Backend environment template
```

---

## Quick Start (Run Locally)

### Prerequisites
- **Node.js** (v18 or newer)
- **MongoDB** (local or MongoDB Atlas)
- **Firebase Project** (with Email/Password and Google Sign-In enabled)
- **Google Gemini API Key** (optional — falls back to smart built-in suggestions if omitted)

### Step 1: Configure Environment Variables

**Backend (`server/.env`)** — copy `server/.env.example` to `server/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_connection_string
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_admin_client_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
CORS_ORIGIN=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
```

**Frontend (`client/.env`)** — copy `client/.env.example` to `client/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=your_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### Step 2: Start the Backend
```bash
cd server
npm install
npm run dev
```
The API will run at `http://localhost:5000/api` (health check: `GET /api/health`).

### Step 3: Start the Frontend
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Demo Accounts

To populate sample businesses, products, transactions, marketing plans, and Firebase Auth users, run:

```bash
cd server
npm run seed:demo
```

You can then sign in with any of these ready-to-use accounts:

| Role / Business | Email | Password |
| :--- | :--- | :--- |
| **Platform Admin** (`/admin`) | `admin@bizboost.lk` | `Admin@12345` |
| **FreshMart Grocery** (Owner) | `owner@freshmart.lk` | `Demo@12345` |
| **Ceylon Roast & Crumb** (Owner) | `nethmi@ceylonroast.lk` | `Demo@12345` |
| **Serendib Style Boutique** (Owner) | `tharini@serendibstyle.lk` | `Demo@12345` |

---

## Useful Commands

### Backend (`server/`)
| Command | Description |
| :--- | :--- |
| `npm run dev` | Start backend in watch mode |
| `npm start` | Start backend for production |
| `npm run seed:demo` | Seed demo accounts into Firebase Auth & MongoDB |
| `npm test` | Run backend test suite |

### Frontend (`client/`)
| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle into `client/dist/` |
| `npm run preview` | Preview production build locally |
| `npm test` | Run frontend test suite |

---

## API Overview

All endpoints are served under `/api`:

- `/api/health` — Server health & database connection status
- `/api/auth` — Firebase token verification, profile sync, and logout
- `/api/business` — Business onboarding & profile settings
- `/api/products` & `/api/inventory` — Product management, stock movements, alerts, and history
- `/api/transactions` & `/api/finance` — LKR income/expense ledger, payments, and reports
- `/api/marketing` — Weekly plans, AI content drafts, promotions, and review replies
- `/api/advisor` — AI business advisor recommendations
- `/api/notifications` — Stock & finance alerts
- `/api/dashboard` & `/api/analytics` — Dashboard KPIs and financial analytics
- `/api/admin` — Admin-only (`role === 'ADMIN'`) platform overview, user management, and business monitoring

---

## Deployment Notes

- **Frontend (Vercel)**: `client/vercel.json` handles SPA route rewrites (`/(.*) -> /index.html`). Set `VITE_API_BASE_URL` in Vercel Environment Variables (or `client/.env.production`) to your live backend URL ending in `/api`.
- **Backend (Render)**: Binds the HTTP port immediately on startup and connects to MongoDB Atlas with automatic retries. Add your Vercel domain(s) to `CORS_ORIGIN` if using custom domains.
- **Firebase Google Sign-In**: Add your live Vercel domain under **Firebase Console → Authentication → Settings → Authorized domains**.
- **Security**: Never commit `.env` files containing private keys, database URIs, or API secrets.
