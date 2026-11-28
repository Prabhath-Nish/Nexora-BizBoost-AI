# BizBoost AI

**Grow Smarter. Manage Better.**

BizBoost AI is an AI-powered business management platform built for small and medium businesses (SMEs) in Sri Lanka — including grocery stores, retail shops, restaurants and cafés, clothing boutiques, and salons. It unifies inventory tracking, LKR financial management, multilingual AI marketing tools (English, Sinhala, and Tamil), business intelligence, and a platform-wide admin monitoring console.

---

## Key Features

### Public Website & Authentication
- **Public Landing Page (`/`)**: Responsive marketing site with sticky navigation, feature highlights, workflow overview, target SME showcase, and legal pages (`/privacy-policy`, `/terms`).
- **Firebase Authentication (`/login`, `/register`, `/forgot-password`)**: Supports email/password sign-up & login, Google Sign-In, password reset, email verification, and automatic backend user/business synchronization via Firebase Admin SDK.

### Business Owner Workspace
- **Dashboard (`/dashboard`)**: Dynamic time-of-day greeting, LKR income/expense/net cashflow KPIs, inventory health, pending marketing tasks, and AI advisor highlights.
- **Smart Inventory (`/inventory`, `/inventory/add`, `/inventory/alerts`, `/inventory/history`)**: Product catalog with SKU/category/status filtering, stock-in and stock-out movement tracking, low-stock and out-of-stock alerts, and reorder suggestions.
- **Financial Management (`/finance`, `/finance/income`, `/finance/expenses`, `/finance/transactions`, `/finance/reports`)**: LKR cashflow overview, income & expense recording, payment status tracking (`Paid`, `Unpaid`, `Partial`), and transaction reporting.
- **AI Marketing Assistant (`/marketing`, `/marketing/content`, `/marketing/promotions`, `/marketing/reviews`)**: Weekly marketing plans, AI content draft generator, promotional campaigns, and customer review reply suggestions (English, Sinhala, and Tamil).
- **AI Business Advisor (`/advisor`)**: Actionable recommendations across inventory, finance, and marketing backed by live business metrics.
- **Notifications & Settings (`/notifications`, `/settings`)**: Unread stock/finance alerts and business profile configuration.

### Platform Administration
- **Admin Monitor Console (`/admin`)**: Role-gated (`ADMIN`) operations dashboard monitoring platform health, registered users (search, role filter, activate/disable), all tenant businesses with LKR revenue/expenses and low-stock counts, and cross-tenant activity feeds.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, React Router v7, Tailwind CSS v4, Recharts, Lucide React, Firebase Web SDK |
| **Backend** | Node.js, Express, MongoDB & Mongoose, Firebase Admin SDK, Zod, Helmet, CORS, Express Rate Limit, Gemini API |
| **Testing** | Vitest, Supertest (backend), Testing Library + jsdom (frontend) |

---

## Project Structure

```text
Nexora-BizBoost-AI/
├── client/                     # React + Vite frontend
│   ├── public/                 # Favicon, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── api/                # Centralized API client (Bearer ID token + 401 retry)
│   │   ├── components/         # Layout (Sidebar, TopBar), ProtectedRoute, reusable UI
│   │   ├── config/             # Firebase Web SDK initialization
│   │   ├── context/            # AuthContext (Firebase + MongoDB profile sync)
│   │   ├── pages/              # Landing, Auth, Dashboard, Inventory, Finance, Marketing, Advisor, Admin
│   │   ├── services/           # Firebase auth service & error mapping
│   │   └── tests/              # Auth & route verification tests
│   ├── .env.example
│   └── vercel.json             # SPA fallback rewrite for production hosting
└── server/                     # Node.js + Express backend
    ├── config/                 # Environment, MongoDB connection, Firebase Admin SDK
    ├── controllers/            # Route handlers
    ├── middleware/             # Auth, Admin role guard, rate limiter, error handler
    ├── models/                 # Mongoose schemas (User, Business, Product, Transaction, etc.)
    ├── routes/                 # Express routers (/api/*)
    ├── scripts/                # Database seeders (seedDemo.js)
    ├── services/               # Business logic & Gemini integration
    ├── tests/                  # Vitest + Supertest API test suites
    ├── validators/             # Zod request schemas
    └── .env.example
```

---

## Environment Setup

### 1. Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and configure:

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

### 2. Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env` and configure:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=your_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

---

## Running Locally

### Start Backend
```bash
cd server
npm install
npm run dev
```

### Start Frontend
```bash
cd client
npm install
npm run dev
```

- Frontend runs on `http://localhost:5173`
- Backend API runs on `http://localhost:5000/api` (health check: `GET /api/health`)

---

## Seeding Demo Accounts

With MongoDB and Firebase Admin SDK configured in `server/.env`, run:

```bash
cd server
npm run seed:demo
```

This idempotently provisions Firebase Authentication users and seeds MongoDB businesses, products, stock movements, LKR transactions, marketing plans, promotions, reviews, AI recommendations, and notifications:

| Role / Business | Email | Password |
| :--- | :--- | :--- |
| **Platform Admin** (`/admin`) | `admin@bizboost.lk` | `Admin@12345` |
| **FreshMart Grocery** (Customer) | `owner@freshmart.lk` | `Demo@12345` |
| **Ceylon Roast & Crumb** (Customer) | `nethmi@ceylonroast.lk` | `Demo@12345` |
| **Serendib Style Boutique** (Customer) | `tharini@serendibstyle.lk` | `Demo@12345` |

---

## Available Scripts

### Backend (`server/`)
- `npm run dev` — Start development server with `node --watch server.js`
- `npm start` — Start production server (`node server.js`)
- `npm run seed:demo` — Seed demo accounts into Firebase Auth and MongoDB
- `npm test` — Run backend Vitest + Supertest suite

### Frontend (`client/`)
- `npm run dev` — Start Vite dev server
- `npm run build` — Build production bundle into `client/dist/`
- `npm run preview` — Preview production build locally
- `npm test` — Run frontend Vitest + Testing Library suite

---

## API Modules

All backend routes are mounted under `/api`:

- `/api/health` — Service health & database status
- `/api/auth` — Firebase token verification, profile sync, logout
- `/api/business` — Business onboarding & profile settings
- `/api/products` & `/api/inventory` — Product CRUD, stock-in/out movements, alerts, history
- `/api/transactions` & `/api/finance` — LKR income/expense ledger, payments, summaries
- `/api/marketing` — Weekly plans, AI content drafts, promotions, review replies
- `/api/advisor` — AI business advisor recommendations
- `/api/notifications` — Stock & finance alerts
- `/api/dashboard` & `/api/analytics` — Dashboard & chart aggregations
- `/api/admin` — Admin-only (`role === 'ADMIN'`) platform overview, user management, business monitor, and audit feed

---

## Deployment Notes

- **Frontend (Vercel)**: `client/vercel.json` includes an SPA rewrite (`/(.*) -> /index.html`) so direct navigation and browser refreshes on deep routes work properly.
- **Firebase Google Sign-In**: Ensure your deployed frontend domain (e.g., `*.vercel.app` or custom domain) is added under **Firebase Console → Authentication → Settings → Authorized domains**.
- **Security**: Keep `server/.env` (Firebase Admin private key, MongoDB URI, Gemini API key) strictly server-side and never commit `.env` files.
