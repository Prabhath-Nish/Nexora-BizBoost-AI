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

<p align="center">
  <img src="https://img.shields.io/badge/Status-In%20Development-orange?style=for-the-badge" alt="Development Status" />
  <img src="https://img.shields.io/badge/AI-Powered-7C3AED?style=for-the-badge" alt="AI Powered" />
  <img src="https://img.shields.io/badge/Platform-Web%20Application-2563EB?style=for-the-badge" alt="Web Application" />
  <img src="https://img.shields.io/badge/Market-Sri%20Lanka-16A34A?style=for-the-badge" alt="Sri Lanka" />
</p>

<p align="center">
  <a href="#-about-the-project">About</a> •
  <a href="#-key-features">Features</a> •
  <a href="#-technology-stack">Tech Stack</a> •
  <a href="#-getting-started">Installation</a> •
  <a href="#-roadmap">Roadmap</a>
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

## 📌 About the Project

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

BizBoost AI is designed to help small business owners:

- Simplify everyday business operations.
- Monitor inventory and financial activities.
- Create marketing content more efficiently.
- Understand business performance.
- Receive intelligent recommendations.
- Make more informed business decisions.

Initially designed with Sri Lankan small businesses in mind, the platform aims to make intelligent business management more accessible and practical.

## 🎯 Vision

To empower small businesses with accessible AI technology and transform the way they manage, understand, and grow their businesses.

## 💡 Mission

To provide an integrated, user-friendly business platform that combines management tools, useful insights, and AI assistance in one place.

---

## ✨ Key Features

### 📊 1. Smart Business Dashboard

A centralized dashboard that gives business owners an overview of their business activities.

- Business performance overview.
- Income and expense summaries.
- Inventory statistics.
- Low-stock indicators.
- Marketing activity tracking.
- Important business notifications.

### 📦 2. Intelligent Inventory Management

Manage products and monitor stock movements efficiently.

- Product creation and management.
- Stock-in and stock-out operations.
- Stock adjustment and history.
- Low-stock and out-of-stock alerts.
- Minimum and target stock levels.
- Suggested reorder quantities.
- Product-level inventory tracking.

### 💰 3. Financial Management

Understand business finances through organized transaction tracking.

- Income management.
- Expense management.
- Paid, unpaid, and partially paid transactions.
- Payment history.
- Outstanding payment tracking.
- Financial summaries and reports.
- Date-based financial analysis.

### 📢 4. AI Marketing Assistant

Create marketing materials and organize promotional activities with AI assistance.

- AI-generated marketing ideas.
- Weekly marketing plans.
- Social media captions.
- Promotional content.
- Customer review reply suggestions.
- Multilingual content generation.
- Marketing activity management.

### 🧠 5. AI Business Advisor

Get business insights and actionable recommendations based on available business information.

- Inventory recommendations.
- Financial insights.
- Marketing opportunities.
- Business performance analysis.
- Growth suggestions.
- Supporting data for recommendations.

### 🔔 6. Smart Notifications

Stay informed about important business activities.

- Low-stock alerts.
- Out-of-stock notifications.
- Marketing reminders.
- Financial reminders.
- Notification read status.
- Notification resolution management.

### 🔐 7. Secure Authentication

Firebase Authentication is the selected authentication solution.

Planned and supported authentication capabilities include:

- Email and password authentication.
- Google Sign-In.
- Email verification.
- Password reset.
- Protected application routes.
- Backend Firebase ID token verification.

---

## 🖥️ Application Preview

The application is designed around a clean business dashboard and dedicated management pages.

Add your actual application screenshots in `docs/screenshots/` as development progresses.

| Dashboard | Inventory |
|---|---|
| `docs/screenshots/dashboard.png` | `docs/screenshots/inventory.png` |

| Finance | AI Marketing |
|---|---|
| `docs/screenshots/finance.png` | `docs/screenshots/marketing.png` |

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, React Router v7, Tailwind CSS v4, Recharts, Lucide React, Firebase Web SDK |
| **Backend** | Node.js, Express, MongoDB & Mongoose, Firebase Admin SDK, Zod, Helmet, CORS, Express Rate Limit, Google Gemini API |
| **Testing** | Vitest, Supertest (backend), Testing Library + jsdom (frontend) |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Business Owner] --> B[React Frontend]

    B --> C[Firebase Authentication]
    C -->|Firebase ID Token| D[Express Backend]

    D --> E[Authentication Middleware]
    E --> F[Business Logic and REST APIs]

    F --> G[(MongoDB Atlas)]
    F --> H[Gemini AI API]

    G --> I[Business Data]
    H --> J[AI Recommendations and Content]

    I --> B
    J --> B
```

### Architecture Overview

- **React Frontend:** User interface and business management experience.
- **Firebase Authentication:** User identity and authentication.
- **Express Backend:** API endpoints, business logic, validation, and authorization.
- **MongoDB Atlas:** Business profiles, products, financial records, and other application data.
- **Gemini API:** AI-powered content generation and business insights.

The backend verifies Firebase ID tokens before allowing access to protected business APIs.

---

## 📁 Project Structure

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

*This is the intended project organization. Update it to reflect the actual repository structure.*

---

## Quick Start (Run Locally)

### Prerequisites
- **Node.js** (v18 or newer)
- **MongoDB** (local or MongoDB Atlas)
- **Firebase Project** (with Email/Password and Google Sign-In enabled)
- **Google Gemini API Key** (optional — falls back to smart built-in suggestions if omitted)

### Step 1: Configure Environment Variables

**Backend (`server/.env`)** — copy `server/.env.example` to `server/.env`:
### Prerequisites

Install the following:

- Node.js (LTS version recommended).
- npm.
- Git.
- MongoDB Atlas account or compatible MongoDB deployment.
- Firebase project.
- Google Gemini API key (when using AI features).

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd BizBoost-AI
```

Replace the placeholder with your actual GitHub repository URL.

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

```bash
cd ../server
npm install
```

### 4. Configure Environment Variables

Create `client/.env`:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

VITE_API_URL=http://localhost:5000/api
```

**Frontend (`client/.env`)** — copy `client/.env.example` to `client/.env`:
```env
PORT=5000
NODE_ENV=development

MONGODB_URI=

FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

GEMINI_API_KEY=
```

### Step 2: Start the Backend
```bash
cd server
npm run dev
```
The API will run at `http://localhost:5000/api` (health check: `GET /api/health`).

### Step 3: Start the Frontend
```bash
cd client
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Demo Accounts

To populate sample businesses, products, transactions, marketing plans, and Firebase Auth users, run:

Security measures include:

- Firebase Authentication for identity management.
- Firebase Admin SDK for backend token verification.
- Business-level data ownership checks.
- Environment-based secret management.
- Backend request validation using Zod.
- API rate limiting.
- Secure error handling.
- Protection against unauthorized business data access.

**Important:** Firebase service account credentials and Gemini API keys must remain on the backend. Do not expose private credentials in frontend code or public repositories.

---

## 🧪 Testing

### Backend Tests

```bash
cd server
npm test
```

You can then sign in with any of these ready-to-use accounts:

| Role / Business | Email | Password |
| :--- | :--- | :--- |
| **Platform Admin** (`/admin`) | `admin@bizboost.lk` | `Admin@12345` |
| **FreshMart Grocery** (Owner) | `owner@freshmart.lk` | `Demo@12345` |
| **Ceylon Roast & Crumb** (Owner) | `nethmi@ceylonroast.lk` | `Demo@12345` |
| **Serendib Style Boutique** (Owner) | `tharini@serendibstyle.lk` | `Demo@12345` |

Run the tests and production build before submitting changes or deploying.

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

### Deployment Configuration

**Frontend – Vercel**

Configure the frontend environment variables, including:

```env
VITE_API_URL=https://YOUR-RENDER-BACKEND-URL/api
```

**Backend – Render**

Configure the backend environment variables:

```env
NODE_ENV=production
MONGODB_URI=
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
GEMINI_API_KEY=
```

Use the actual public backend URL and configure CORS to allow your deployed frontend domain.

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

### Initial Market

🇱🇰 Sri Lanka

The platform is designed with the following local requirements in mind:

- Sri Lankan Rupee (LKR) financial tracking.
- Local small-business workflows.
- English, Sinhala, and Tamil communication support.
- Accessible and practical business management tools.

---

## 🗺️ Development Roadmap

- **Frontend (Vercel)**: `client/vercel.json` handles SPA route rewrites (`/(.*) -> /index.html`). Set `VITE_API_BASE_URL` in Vercel Environment Variables (or `client/.env.production`) to your live backend URL ending in `/api`.
- **Backend (Render)**: Binds the HTTP port immediately on startup and connects to MongoDB Atlas with automatic retries. Add your Vercel domain(s) to `CORS_ORIGIN` if using custom domains.
- **Firebase Google Sign-In**: Add your live Vercel domain under **Firebase Console → Authentication → Settings → Authorized domains**.
- **Security**: Never commit `.env` files containing private keys, database URIs, or API secrets.

- [x] Backend foundation.
- [x] Authentication and business profile foundation (original implementation).
- [x] Inventory management foundation.
- [ ] Financial management.
- [ ] Marketing management.
- [ ] Firebase authentication migration.
- [ ] AI Business Advisor integration.
- [ ] Notification management.
- [ ] Dashboard and analytics integration.
- [ ] Complete frontend and backend integration.
- [ ] Security and production testing.
- [ ] Production deployment.

---

## 🤝 Contributing

Suggestions, improvements, and contributions are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Implement your changes.
4. Run relevant tests.
5. Commit your changes.
6. Submit a pull request.

---

## 📌 Project Information

| Item | Description |
|---|---|
| Project Name | BizBoost AI |
| Category | AI-Powered Business Management Platform |
| Initial Market | Sri Lanka |
| Currency | LKR |
| Frontend | React |
| Backend | Node.js and Express |
| Database | MongoDB Atlas |
| AI | Google Gemini |
| Tagline | Grow Smarter. Manage Better. |

---

## 📄 License

This project is currently under development.

An appropriate open-source or proprietary license should be added before distribution.

---

<p align="center">
  <strong>🚀 BizBoost AI</strong>
  <br />
  Empowering Small Businesses Through Intelligent Technology.
  <br /><br />
  <strong>Grow Smarter. Manage Better.</strong>
</p>
