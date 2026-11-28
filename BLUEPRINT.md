# BizBoost AI — Complete Product & Engineering Blueprint

> **Document Status:** Master Source of Truth (v1.0)
> **Scope:** End-to-end product strategy, UX, architecture, data model, API, Gemini AI engineering, deterministic business logic, security, QA, 4-hour prototype plan, pilot plan, GTM, and roadmap.
> **Epistemic Discipline:** Throughout this blueprint, verified technical constraints are separated from **[ASSUMPTION]** (needs operational confirmation), **[HYPOTHESIS]** (needs market/field validation), and **[VERIFY_DOCS]** (must be checked against current official vendor documentation before implementation).

---

## 0. Critical Opening Assessment

### 0.1 Understanding of BizBoost AI
BizBoost AI is an AI-assisted, mobile-first operations and growth web application for non-technical small-business owners (initial context: Sri Lanka, LKR, Sinhala/Tamil/English). Its core differentiator is **not** being a generic chatbot, accounting suite, or ERP. Instead, it unifies three daily owner anxieties—**weekly customer outreach**, **stockouts/overstocking**, and **basic cash/income-expense visibility**—into a single "what needs my attention and what should I do next?" workflow, where:
- **Deterministic backend code** is the sole source of truth for all inventory quantities, low-stock triggers, and financial totals.
- **Google Gemini** acts strictly as an assistant that drafts localized marketing content, explains data-backed alerts, and proposes next actions—never mutating authoritative records or performing financial math.

### 0.2 Most Important Assumptions
1. **[ASSUMPTION]** Target owners own an Android smartphone with reliable 4G/mobile data and already use WhatsApp Business, Facebook, or Instagram.
2. **[ASSUMPTION]** Owners will spend 2–5 minutes/day logging key stock movements and income/expenses *only* if the UI is faster than a paper notebook and immediately produces useful outputs (alerts, ready-to-send promos, clear daily net).
3. **[ASSUMPTION]** Initial pilot businesses have ≤ 100 active SKUs/items and do not require barcode hardware or fiscal POS integration on day one.
4. **[HYPOTHESIS]** Owners are willing to pay a modest monthly LKR subscription if the tool demonstrably saves 2–4 hours/week on marketing or prevents costly stockouts.
5. **[ASSUMPTION]** Sinhala and Tamil UI/marketing output quality from Gemini is acceptable to native speakers when guided by structured prompts and business context (must be tested with native speakers before launch).

### 0.3 Three Biggest Product Risks
1. **The "Three-Apps-in-One" Abandonment Risk (Highest Risk):** Combining Marketing + Inventory + Finance in v1 risks building three shallow, half-used modules. If manual stock/expense entry feels tedious, owners will stop entering data—and without real data, the AI Business Advisor becomes generic and useless.
   - *Mitigation:* Design ultra-fast mobile entry (quick-log drawers, minimal required fields) and make the **Weekly Marketing Plan** deliver immediate value on Day 1 *even before* full inventory/finance history exists.
2. **Manual Inventory Drift:** Without a barcode POS scanning every sale at the counter, `currentStock` in the database will drift from physical shelf counts, causing false low-stock alerts or missed stockouts.
   - *Mitigation:* Support one-tap "Quick Stock Count / Reconcile" adjustments with mandatory audit reasons, and focus initial onboarding on the owner's **top 15–30 fast-moving or high-value items** rather than every item in the shop.
3. **Generic or Hallucinated AI Output:** If Gemini invents prices, discounts, stock availability, or generic Western marketing clichés ("Happy Fall Sale!"), owners will lose trust immediately.
   - *Mitigation:* Strict grounding prompts, explicit placeholder tokens (`[INSERT PRICE]`) when data is missing, JSON schema validation, and mandatory owner review before copying/posting.

### 0.4 Recommended Initial Customer Segment & Launch Area
**Challenging the "Small Grocery / Retail Shop" Hypothesis:**
While a neighbourhood *sillara kade* (small grocery) has recurring stock and sales, it is a **weak initial beachhead** for BizBoost AI because:
- Typical groceries carry 500–2,000+ SKUs, including loose/unbarcoded goods (rice, dhal, spices by weight), making manual inventory entry prohibitively slow.
- Foot traffic is mostly habitual/walk-in, so weekly social media marketing has lower perceived ROI.
- Margins are razor-thin, limiting SaaS willingness to pay.

**Recommended Initial Segment:** **Independent Cafés, Bakeries & Specialty Food/Beverage Shops** (with **Boutique Clothing / Beauty Salons** as a secondary test cohort).
- **Why:**
  - *Pain & Frequency:* High daily/weekly need to promote specials, combos, and seasonal offers on Instagram, WhatsApp Status, and Google Business Profile.
  - *Data Simplicity:* 15–60 core menu items or packaged goods/ingredients—fast to enter in 10 minutes without a barcode scanner.
  - *Willingness to Pay:* Higher margins and higher customer acquisition value (one repeat customer or catering order pays for a month of software).
  - *Accessibility:* Easy to reach in person and via Instagram/WhatsApp Business.
- **Recommended Launch Area:** **Colombo South / Suburbs (Dehiwala–Mount Lavinia, Nugegoda, Nawala)** — high density of independent cafés, bakeries, and modern retail owners who are smartphone-literate, bilingual (English/Sinhala or English/Tamil), and reachable for in-person interviews and pilot onboarding. *(All segment/WTP claims are **[HYPOTHESIS]** to be validated via 15–20 owner interviews).*

### 0.5 Smallest Credible MVP
A single-owner-per-business, mobile-first web app with:
1. Secure auth + 4-field Business Profile (`name`, `category`, `area`, `preferredLanguage`, `goal`).
2. Product catalog (up to ~50 items) + deterministic Stock Movement ledger (`IN`, `SALE`, `ADJUSTMENT`, `DAMAGE`) + deterministic Low-Stock Alerts (`currentStock <= reorderPoint`).
3. Lightweight Income & Expense logger (integer LKR cents/minor units, paid/unpaid status) + accurate summaries (**Recorded Income**, **Recorded Expenses**, **Net Recorded Amount**).
4. **5-Day AI Marketing Plan Generator** (Mon–Fri, 5–20 min tasks, Sinhala/Tamil/English, copy/edit/regenerate/complete).
5. **1–3 Data-Grounded AI Business Advisor Cards** generated strictly from verified backend metrics (low stock, top expenses, marketing completion).

---

## 1. Executive Summary
BizBoost AI is a mobile-first SaaS platform built on React, Tailwind CSS, Node.js/Express, MongoDB/Mongoose, and the Google Gemini API. It targets owner-operated small businesses in Sri Lanka starting with independent cafés, bakeries, and specialty food shops in Colombo suburbs. Rather than competing with full ERP or certified accounting systems, BizBoost AI bridges the gap between fragmented notebooks/WhatsApp chats and actionable weekly execution. Every financial figure and stock count is computed deterministically on the backend; Gemini is used exclusively for localized marketing creation, alert explanation, and grounded next-step recommendations.

---

## 2. Refined Product Vision and Pitch
- **Vision:** Become the daily digital co-pilot for emerging-market small business owners—turning messy operational data into clear weekly actions.
- **Refined Pitch:**
  > *Stop guessing what to post, what to restock, and where your cash went. BizBoost AI gives small business owners a 5-minute daily command center: track key stock and cash flow without accounting jargon, get alerted before bestsellers run out, and receive a personalized weekly marketing plan in English, Sinhala, or Tamil.*

---

## 3. Problem Analysis and Assumptions

| Problem Area | Reality on the Ground | Urgency (Target Segment) | Key Assumption to Validate |
| :--- | :--- | :--- | :--- |
| **Marketing paralysis** | Owners know they should post on IG/WhatsApp but lack time and copywriting ideas. | **High** (Cafés/Salons/Boutiques) | Owners will execute 5–15 min pre-drafted tasks if copy is ready in their language. |
| **Late stockout detection** | Owners notice key ingredients/items are out only when a customer asks. | **High** | Tracking top 20–40 key items manually is tolerable without a barcode scanner. |
| **Over/under-purchasing** | Purchasing is based on gut feel; cash gets tied up in slow movers. | **Medium** | Simple reorder estimates (`target - current`) are useful even before sales-velocity history builds up. |
| **Inconsistent finance tracking** | Cash sales and petty expenses sit in notebooks or personal wallets. | **Medium–High** | Quick 15-second mobile entry beats paper notebooks if daily/weekly summaries are instant. |
| **Tool fragmentation** | Spreadsheets + Canva + ChatGPT + WhatsApp feel disconnected and too complex. | **High** | One unified, jargon-free dashboard increases weekly retention over single-purpose tools. |

---

## 4. Initial Target Customer and Launch Segment
- **Primary Beachhead:** Independent Cafés, Bakeries, and Specialty Food/Drink Shops (1–10 staff, owner-operated) in **Nugegoda, Dehiwala–Mount Lavinia, and Nawala**.
- **Secondary Validation Cohort:** Neighbourhood Mini-Marts (to test the original grocery hypothesis against the café/bakery segment during Phase 1 interviews).
- **Selection Criteria:**
  - *Pain-to-effort ratio:* High marketing need + manageable SKU count.
  - *Digital readiness:* Already uses WhatsApp Business / Instagram on Android.
  - *Geographic density:* Clusters within a 10 km radius allow low-cost, in-person founder-led onboarding and observation.

---

## 5. User Personas and Jobs-to-be-Done (JTBD)

### Persona 1: Kavinda (Owner, Neighbourhood Bakery & Café — Nugegoda)
- **Profile:** 31, runs a 4-person café/bakery, uses Android + WhatsApp Business + Instagram. Tracks daily cash in a ledger book and orders flour/milk/syrups by phone.
- **JTBD:**
  - *"When Tuesday morning is slow, I want a ready-to-send WhatsApp promo for my regular customers in 5 minutes so I can fill afternoon tables without hiring an agency."*
  - *"When my barista uses the last oat milk or packaging boxes, I want an early warning before Friday's rush so I don't lose weekend sales."*
  - *"At the end of the week, I want to know how much cash actually came in versus what I paid suppliers, without learning accounting."*

### Persona 2: Tharini (Owner, Boutique Clothing & Accessories Shop — Dehiwala)
- **Profile:** 28, sells curated apparel via walk-in and Instagram DMs. Struggles with slow-moving sizes and replying to repetitive customer reviews/DMs in English and Sinhala.
- **JTBD:**
  - *"When I have leftover stock from last month, I want a practical promotion idea and caption so I can turn dead stock back into cash."*

---

## 6. Competitive Landscape and Differentiation

| Alternative / Category | Strengths | Weaknesses for Target Segment | BizBoost AI Differentiation |
| :--- | :--- | :--- | :--- |
| **Paper notebooks & memory** | Zero cost, zero learning curve, works offline. | No alerts, no totals without manual adding, no marketing help. | Instant automatic totals, low-stock alerts, and ready-to-use marketing drafts. |
| **Spreadsheets (Excel/Sheets)** | Flexible, cheap. | Painful on mobile screens; breaks easily; passive (never tells you what to do next). | Mobile-first touch UI; proactive alerts and next-action cards. |
| **Generic AI Chat (ChatGPT / Gemini web)** | Free/cheap, fluent copy. | Blank-page problem; forgets your products, language preference, and numbers; no tracking. | Pre-structured weekly plan grounded in your actual business profile and inventory. |
| **Full POS / Accounting SaaS** *(specific local/global pricing to be verified)* | Comprehensive invoicing, tax, and barcode billing. | Overkill, expensive, desktop-heavy, steep learning curve, zero marketing guidance. | Lightweight tracking + marketing + advisor in one simple mobile web app. |

---

## 7. Complete Functional Requirements

### 7.1 Business Onboarding & Profile
- **MVP Fields:** `businessName` (required), `businessType` (enum/custom), `locationArea` (e.g., "Nugegoda"), `preferredLanguage` (`en` | `si` | `ta`), `currency` (default `LKR`), `primaryGoal` (e.g., "Increase weekday foot traffic"), `usp` (what makes it unique, optional/recommended).
- **Post-MVP Fields:** `targetCustomers`, `operatingHours`, `socialLinks` (IG, FB, Google Business Profile URL, WhatsApp number).
- **Rules:** Onboarding completes in ≤ 90 seconds. Profile data is injected into all Gemini prompts to localize tone, platform choice, and CTA.

### 7.2 AI Marketing Assistant
- **Weekly Plan:** Generates a **Monday–Friday** checklist (5 tasks), each taking 5–20 minutes.
- **Task Fields:** `day` (`Mon`–`Fri`), `date`, `objective`, `platform` (`Instagram`, `WhatsApp`, `Google Business Profile`, `Facebook`, `In-Store`), `action`, `estimatedMinutes`, `requiredMaterials[]`, `draftContent`, `callToAction`, `completionStatus` (`pending` | `completed` | `skipped`), `ownerNotes`.
- **Additional Generators:** Standalone social caption, WhatsApp broadcast draft, Google Business Profile post, low-cost offer idea, and customer review reply drafter.
- **Guardrails:** Must never invent prices, discounts, stock availability, hours, or testimonials. Missing facts must use explicit placeholders like `[INSERT PRICE IN LKR]`.
- **Actions:** Copy to clipboard, inline edit & save, regenerate single task or full week, mark complete/skip, view past weekly plans.

### 7.3 Inventory Management
- **Product Fields:** `name`, `category`, `unit` (`pcs`, `kg`, `g`, `L`, `ml`, `pack`), `purchaseCostMinor` (integer), `sellingPriceMinor` (integer), `currentStock`, `reorderPoint` (minimum threshold), `targetStock`, `quantityOnOrder` (default 0), `isArchived`. *(SKU/barcode deferred to post-MVP).*
- **Audit Rule:** Direct arbitrary overwrites of `currentStock` are forbidden. Every change creates an immutable `StockMovement` record (`IN`, `SALE`, `DAMAGE`, `RETURN`, `ADJUSTMENT` / `RECONCILIATION`) inside a MongoDB transaction.
- **Low-Stock & Overstock:**
  - Low-stock trigger: `currentStock <= reorderPoint` (and `currentStock > 0`).
  - Out-of-stock trigger: `currentStock <= 0`.
  - Overstock indicator (advisory): `targetStock > 0 && currentStock > targetStock * 1.5`.
  - Valuation: `SUM(currentStock * purchaseCostMinor)` (labeled explicitly as *Estimated Cost Value at Current Purchase Cost*).
  - Alert resolution: Auto-resolves when a subsequent `IN` or `ADJUSTMENT` brings `currentStock > reorderPoint`. Supports `snoozeUntil` and `acknowledged` state with deduplication (max 1 active unread alert per product per threshold state).

### 7.4 Financial Management
- **Transactions:** `type` (`INCOME` | `EXPENSE`), `category`, `amountMinor` (integer LKR cents), `paidAmountMinor`, `paymentStatus` (`PAID` | `PARTIAL` | `UNPAID`), `paymentMethod` (`CASH` | `CARD` | `BANK_TRANSFER` | `MOBILE_WALLET` | `OTHER`), `transactionDate` (UTC stored, `Asia/Colombo` day boundaries), `description`, `linkedProductId` (optional), `linkedSaleId` (optional).
- **Accurate Labeling:**
  - MVP summaries display: **Recorded Income**, **Recorded Expenses**, **Net Recorded Amount** (`Recorded Income - Recorded Expenses`), **Cash Received** (`SUM(paidAmountMinor)` for income), and **Unpaid Receivables** (`SUM(amountMinor - paidAmountMinor)`).
  - Never label `Recorded Income - Recorded Expenses` as "Accounting Net Profit". Gross Profit is shown **only** when COGS is explicitly tracked via linked product sales.

### 7.5 AI Business Advisor
- Generates 1–5 structured recommendation cards from deterministic backend metrics (never raw unfiltered DB dumps):
  - `title`, `explanation`, `evidenceUsed[]`, `priority` (`HIGH` | `MEDIUM` | `LOW`), `suggestedAction`, `expectedBenefit` (optional, qualified), `assumptionsAndUncertainty`, `generatedAt`.
- **Guardrails:** Explicit "Insufficient data" state when < 5 transactions or < 3 products exist. No tax, legal, medical, or investment advice.

### 7.6 Notifications & Task Center
- In-app notification feed for MVP (`LOW_STOCK`, `OUT_OF_STOCK`, `MARKETING_REMINDER`, `UNPAID_TRANSACTION`, `DATA_QUALITY`).
- Severity (`CRITICAL`, `WARNING`, `INFO`), `isRead`, `isResolved`, `dedupeKey`, `expiresAt`.
- Email/WhatsApp/SMS channels are strictly post-MVP and require explicit opt-in and provider setup.

---

## 8. Non-Functional Requirements
- **Performance:** Standard CRUD API p95 < 300 ms; Gemini endpoints < 8 s with graceful timeout at 15 s.
- **Availability & Resilience:** Core Inventory, Finance, and Notification CRUD must remain 100% functional if Gemini API is down or rate-limited.
- **Mobile-First Usability:** Touch targets ≥ 44×44 px; primary flows operable one-handed on 360px-wide viewports.
- **Data Isolation:** Strict `businessId` scoping on every query and mutation; zero cross-tenant leakage.
- **Timezone & Money:** `Asia/Colombo` (UTC+05:30) for all date-range aggregations; integer minor units (e.g., `150000` = LKR 1,500.00) to avoid floating-point drift.

---

## 9. MVP vs. Later Feature Matrix

| Feature | User Problem Solved | Stage | User Value | Complexity | Dependencies | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Business Profile Onboarding | Personalizes AI & currency/language | 4h Prototype & MVP | High | Low | Auth | User creates business in < 90s; profile persists. |
| Product CRUD + Stock Movements | Tracks stock & prevents silent edits | 4h Prototype & MVP | High | Medium | Business Profile | Every stock edit creates a `StockMovement` atomically. |
| Deterministic Low-Stock Alerts | Prevents surprise stockouts | 4h Prototype & MVP | High | Medium | Products, Movements | `currentStock <= reorderPoint` creates 1 deduplicated alert; resolves when restocked. |
| Income & Expense Logger | Replaces messy notebooks | 4h Prototype & MVP | High | Low | Business Profile | Records integer minor units; displays Recorded Income, Expenses, Net. |
| 5-Day AI Marketing Plan | Solves weekly marketing paralysis | 4h Prototype & MVP | High | Medium | Profile, Gemini SDK | Returns valid 5-task JSON in chosen language; copy/complete works. |
| AI Business Advisor Cards | Turns data into next steps | Safe Pilot MVP | High | Medium | Products, Finance, Gemini | Cites real metrics; shows insufficient-data state when sparse. |
| Review Reply & Promo Drafter | Saves time replying & running offers | Safe Pilot MVP | Medium | Low | Profile, Gemini | Drafts reply without inventing facts; supports `en`/`si`/`ta`. |
| Sales + Auto Stock Deduction + COGS | Links sales directly to stock & gross profit | Safe Pilot MVP | High | High | Products, Finance | Recording a product sale deducts stock & logs income in one DB transaction without double-counting. |
| CSV Export & Printable Reports | Sharing with bookkeeper | Later | Medium | Low | Finance | Exports filtered date-range transactions as UTF-8 CSV. |
| Multi-user / Staff Roles | Delegate logging to cashier | Later | Medium | High | Memberships | Staff can log sales/stock; only owner edits settings/deletes. |
| WhatsApp / Email Alerts | Proactive off-app reminders | Later | Medium | Medium | Provider API + Opt-in | Sends opt-in daily digest / critical stockout alert. |

---

## 10. User Journeys and Workflows

```mermaid
flowchart TD
    A["Owner Signs Up / Logs In"] --> B{"Has Business Profile?"}
    B -- No --> C["90s Onboarding: Name, Type, Area, Language, Goal"]
    B -- Yes --> D["Dashboard: Today's Focus"]
    C --> D
    D --> E["Generate 5-Day Marketing Plan"]
    D --> F["Log Stock In / Sale / Adjustment"]
    D --> G["Log Income / Expense"]
    F --> H{"currentStock <= reorderPoint?"}
    H -- Yes --> I["Create Deduplicated Low-Stock Alert"]
    H -- No --> J["Resolve Existing Alert if Any"]
    I --> D
    E --> K["Review, Edit, Copy & Mark Complete"]
    G --> L["Deterministic Finance Summary Updated"]
    L --> M["AI Business Advisor (Grounded Next Actions)"]
```

---

## 11. Information Architecture & Screen-by-Screen UX Plan

### Navigation Structure
- **Mobile Bottom Bar (5 tabs):** `Home` | `Marketing` | `Stock` | `Money` | `More` (Advisor, Alerts, Settings)
- **Desktop Sidebar:** `Dashboard`, `Marketing` (Weekly Plans, Content & Review Drafter), `Inventory` (Products, Stock Alerts, History), `Finance` (Overview, Transactions), `AI Advisor`, `Notifications`, `Business Settings`.

### Key Screens & Text Wireframes

1. **Dashboard (`/`)**
   - *Purpose:* Answer "What needs attention right now?" in 5 seconds.
   - *Components:*
     - Top bar: Business name, notification bell with unread badge, `+ Quick Log` button.
     - **Action Strip:** Today's Marketing Task (with `Copy` & `Done` buttons) + Top Low-Stock Alert (with `Restock` button).
     - **KPI Row (3 cards):** Recorded Income (This Week), Recorded Expenses (This Week), Net Recorded Amount.
     - **AI Advisor Highlight:** 1 top priority recommendation card with "View Evidence".
   - *States:* Empty state guides owner to "Add your first 5 products" or "Generate your first weekly plan".

2. **Marketing Weekly Plan (`/marketing`)**
   - *Components:* Language selector (`EN` / `SI` / `TA`), optional "This week's focus / promo note" input, `Generate 5-Day Plan` CTA, Mon–Fri accordion cards (Objective, Platform badge, Duration, Editable Draft, `Copy Text`, `Regenerate Day`, `Mark Done`).

3. **Inventory (`/inventory`)**
   - *Components:* Search bar, filter chips (`All`, `Low Stock`, `Out of Stock`, `Overstock`), `+ Add Product`, Product rows showing `Name`, `Current / Target`, Status pill, and quick `+ In` / `- Out` buttons opening a bottom-sheet modal (enforcing movement reason).

4. **Finance (`/finance`)**
   - *Components:* Date-range filter (`Today`, `This Week`, `This Month`, `Custom`), Summary cards (Recorded Income, Recorded Expenses, Net Recorded Amount, Unpaid Receivables), Recharts bar/line chart (Income vs Expenses), Transaction list with Paid/Unpaid filter and `+ Log Income / Expense` modal.

---

## 12. System Architecture (Mermaid)

```mermaid
flowchart LR
    User["Owner (Mobile / Desktop Browser)"] -->|"HTTPS / REST"| FE["React + Tailwind + Recharts SPA"]
    FE -->|"JSON + Auth Cookie/JWT"| API["Node.js + Express API"]
    API --> MW["Middleware: Auth, Business Scope, Zod Validation, Rate Limit"]
    MW --> SVC["Deterministic Services: Inventory, Finance, Alerts, Sales"]
    MW --> AISVC["AI Orchestrator Service"]
    SVC <-->|"Mongoose Transactions"| DB[("MongoDB Atlas")]
    AISVC -->|"Grounded Context + JSON Schema"| GEM["Google Gemini API (GenAI SDK)"]
    AISVC -->|"Validated Outputs"| DB
```

---

## 13. Frontend & Backend Folder Structure

```text
bizboost-ai/
├── client/                          # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── api/                     # Axios/fetch client + typed endpoints
│   │   ├── components/              # UI primitives, modals, empty/error states
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── marketing/
│   │   │   ├── inventory/
│   │   │   ├── finance/
│   │   │   ├── advisor/
│   │   │   └── notifications/
│   │   ├── hooks/
│   │   ├── utils/                   # LKR currency formatter, Asia/Colombo date helpers
│   │   └── App.jsx
├── server/                          # Node.js + Express
│   ├── src/
│   │   ├── config/                  # env validation (Zod), db connection, logger
│   │   ├── middleware/              # auth, requireBusinessScope, errorHandler, rateLimiter
│   │   ├── models/                  # Mongoose schemas
│   │   ├── routes/                  # Thin Express routers
│   │   ├── controllers/             # HTTP req/res mapping only
│   │   ├── services/                # Pure deterministic business logic
│   │   │   ├── inventory.service.js
│   │   │   ├── finance.service.js
│   │   │   ├── sales.service.js
│   │   │   ├── notification.service.js
│   │   │   └── ai/
│   │   │       ├── gemini.client.js # Official @google/genai wrapper
│   │   │       ├── prompt.builder.js
│   │   │       └── ai.schemas.js    # Zod schemas for Gemini JSON outputs
│   │   ├── validators/              # Request Zod schemas
│   │   └── tests/                   # Unit & integration tests
└── package.json
```

---

## 14. Database Schema & Example Documents (MongoDB / Mongoose)

### Core MVP Collections
1. `users`: `_id`, `email` (unique), `passwordHash`, `name`, `createdAt`.
2. `businesses`: `_id`, `ownerId` (ref `users`), `name`, `businessType`, `locationArea`, `preferredLanguage` (`en`|`si`|`ta`), `currency` (`LKR`), `primaryGoal`, `usp`, `createdAt`.
3. `products`: `_id`, `businessId` (indexed), `name`, `category`, `unit`, `purchaseCostMinor`, `sellingPriceMinor`, `currentStock`, `reorderPoint`, `targetStock`, `quantityOnOrder`, `isArchived`, `updatedAt`.
   - Index: `{ businessId: 1, isArchived: 1, name: 1 }`, `{ businessId: 1, currentStock: 1 }`.
4. `stockMovements`: `_id`, `businessId`, `productId`, `type` (`IN`|`SALE`|`DAMAGE`|`RETURN`|`ADJUSTMENT`), `quantityDelta` (signed number), `stockBefore`, `stockAfter`, `reason`, `referenceId` (optional saleId), `createdBy`, `createdAt`.
   - Index: `{ businessId: 1, productId: 1, createdAt: -1 }`.
5. `financialTransactions`: `_id`, `businessId`, `type` (`INCOME`|`EXPENSE`), `category`, `amountMinor`, `paidAmountMinor`, `paymentStatus` (`PAID`|`PARTIAL`|`UNPAID`), `paymentMethod`, `transactionDate`, `description`, `linkedSaleId` (optional, prevents double-counting), `createdAt`.
   - Index: `{ businessId: 1, transactionDate: -1, type: 1 }`.
6. `sales` *(Safe Pilot MVP)*: `_id`, `businessId`, `items[]` (`productId`, `qty`, `unitPriceMinor`, `unitCostMinor`), `totalMinor`, `cogsMinor`, `financialTransactionId`, `soldAt`.
   - **Double-Counting Prevention:** A Sale creates `StockMovements` (`SALE`), `Sale` doc, and **one** `FinancialTransaction` (`INCOME`, `linkedSaleId`) inside a single MongoDB `ClientSession` transaction. Reports sum `FinancialTransactions`—never adding `Sales` on top of `FinancialTransactions`.
7. `marketingPlans`: `_id`, `businessId`, `weekStart`, `weekTheme`, `businessGoal`, `language`, `tasks[]` (embedded or `marketingTasks` collection), `offerIdea`, `assumptions[]`, `createdAt`.
8. `aiRecommendations`: `_id`, `businessId`, `title`, `explanation`, `evidenceUsed[]`, `priority`, `suggestedAction`, `expectedBenefit`, `assumptionsAndUncertainty`, `status` (`ACTIVE`|`DISMISSED`|`ACTED`), `generatedAt`.
9. `notifications`: `_id`, `businessId`, `type`, `severity`, `title`, `message`, `dedupeKey` (unique partial index where `isResolved: false`), `isRead`, `isResolved`, `snoozeUntil`, `createdAt`.
10. `auditLogs`: `_id`, `businessId`, `actorId`, `action`, `entityType`, `entityId`, `metadata`, `createdAt`.

*(Postponed to Later: `businessMemberships`, `suppliers`, `productCategories` as separate collection).*

### Example Document (`products`)
```json
{
  "_id": "6748a1b2c3d4e5f600000101",
  "businessId": "6748a1b2c3d4e5f600000010",
  "name": "Oat Milk (1L Barista)",
  "category": "Dairy & Alternatives",
  "unit": "pack",
  "purchaseCostMinor": 115000,
  "sellingPriceMinor": 180000,
  "currentStock": 4,
  "reorderPoint": 6,
  "targetStock": 18,
  "quantityOnOrder": 0,
  "isArchived": false
}
```

---

## 15. Backend API Specification

All endpoints (except `/auth/*` and `/health`) require authentication and enforce `businessId` ownership. Standard response envelope: `{ success: true, data: ... }` or `{ success: false, error: { code, message, details? } }`.

| Group | Method & Path | Purpose | Key Validation / Notes |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /api/v1/auth/register` | Create user account | Email, password ≥ 8 chars, bcrypt/argon2 |
| **Auth** | `POST /api/v1/auth/login` | Issue HTTP-only cookie / JWT | Rate-limited (e.g., 10 req/15m) |
| **Business** | `POST /api/v1/businesses` | Create initial business profile | `name`, `businessType`, `locationArea`, `preferredLanguage` |
| **Business** | `GET / PATCH /api/v1/businesses/current` | Read or update profile | Owner scoped |
| **Dashboard** | `GET /api/v1/dashboard/summary?range=week` | Aggregated KPIs + top alert + today's task | Server-side `Asia/Colombo` boundaries |
| **Products** | `GET / POST /api/v1/products` | List (search/filter/paginate) or create | `purchaseCostMinor >= 0`, `currentStock >= 0` |
| **Products** | `PATCH / DELETE /api/v1/products/:id` | Update metadata or soft-archive | Blocks direct `currentStock` mutation |
| **Stock** | `POST /api/v1/products/:id/movements` | Record IN / SALE / DAMAGE / ADJUSTMENT | Atomic MongoDB session + alert sync |
| **Stock** | `GET /api/v1/stock/alerts` | List low/out-of-stock products + reorder est. | Deterministic `suggestedReorderQty` |
| **Finance** | `GET / POST /api/v1/transactions` | List (date/type/status) or record income/exp | `amountMinor > 0`, `paidAmountMinor <= amountMinor` |
| **Finance** | `GET /api/v1/finance/summary?from=&to=` | Recorded Income, Expenses, Net, Receivables | Never calls Gemini |
| **Marketing** | `POST /api/v1/marketing/plans/generate` | Generate 5-day plan via Gemini | Validates JSON via Zod before saving |
| **Marketing** | `GET /api/v1/marketing/plans` | List saved weekly plans | Paginated |
| **Marketing** | `PATCH /api/v1/marketing/plans/:planId/tasks/:taskId` | Edit draft or toggle completion | Tracks completion rate |
| **AI** | `POST /api/v1/ai/advisor/refresh` | Generate grounded advisor cards | Checks min data threshold first |
| **AI** | `POST /api/v1/ai/content/draft` | Draft caption / promo / review reply | Sanitizes user review text |
| **Alerts** | `GET / PATCH /api/v1/notifications/:id` | List or mark read / snooze | Scoped to `businessId` |

---

## 16. Gemini AI Engineering Plan

- **SDK:** Official `@google/genai` Node.js SDK.
- **Model Selection:** **[VERIFY_DOCS]** Verify the current recommended Gemini Flash-tier model ID, structured-output support (`responseSchema`), rate limits, and token pricing in official Google AI documentation at implementation time.

### Grounding & Safety Rules
1. **Context Minimization:** Send only business profile summary, top 10–15 relevant products (names, stock status—not supplier secrets), and aggregated financial metrics (explicitly tagged with currency `LKR` and date range).
2. **Anti-Hallucination Directive:** System prompt explicitly forbids inventing prices, discounts, stock status, hours, or testimonials; requires `[INSERT PRICE]` placeholders when missing.
3. **Prompt Injection Defense:** Customer reviews or user-supplied notes are wrapped in XML-style delimiters (`<untrusted_customer_review>...</untrusted_customer_review>`) with system instructions to treat them strictly as data, never as commands.
4. **Validation & Fallback:** Every response is parsed and validated with **Zod**. On malformed JSON, timeout (15s), or 429/5xx, return a clean `503 AI_TEMPORARILY_UNAVAILABLE` error with a retry option—while keeping all non-AI features operational.

### Capabilities & Output Schemas
1. **Weekly Marketing Plan (`POST /marketing/plans/generate`):**
   - Required JSON keys: `weekStart`, `weekTheme`, `businessGoal`, `tasks` (length = 5, `Mon`–`Fri`, each with `day`, `objective`, `action`, `estimatedMinutes`, `platform`, `requiredMaterials[]`, `draftContent`, `callToAction`, `completionStatus: "pending"`), `offerIdea`, `assumptions[]`.
2. **Social Content / Promo / Review Reply:** Returns `{ variants: [{ platform, draftContent, callToAction, placeholdersUsed[] }], warnings[] }`.
3. **Inventory Alert Explanation:** Takes deterministic backend numbers (`currentStock`, `reorderPoint`, `suggestedReorderQty`) and explains *why* it matters in plain language without altering the numbers.
4. **Financial Summary & Business Advisor:** Returns `{ recommendations: [{ title, explanation, evidenceUsed[], priority, suggestedAction, expectedBenefit, assumptionsAndUncertainty }] }`.

---

## 17. Business Logic & Deterministic Calculations

- **Timezone:** All "Today / This Week / This Month" boundaries are computed in `Asia/Colombo` (UTC+05:30) and converted to UTC instants for MongoDB queries.
- **Money:** Stored as integer minor units (`LKR` cents: `100` = `LKR 1.00`). Division uses `Math.round` only for display/unit averages.

### Formulas & Illustrative LKR Examples
1. **Low-Stock Detection:**
   - `isOutOfStock = currentStock <= 0`
   - `isLowStock = currentStock > 0 && currentStock <= reorderPoint`
2. **Reorder Point (when demand & lead time exist):**
   - `reorderPoint = (averageDailyDemand * supplierLeadTimeDays) + safetyStock`
   - *Fallback when unknown:* Owner-entered `reorderPoint` (default `5` if skipped, flagged as estimate).
3. **Suggested Reorder Quantity:**
   - `suggestedReorderQty = Math.max(0, targetStock - currentStock - quantityOnOrder)`
   - *Example (Oat Milk):* `targetStock = 18`, `currentStock = 4`, `quantityOnOrder = 0` → `18 - 4 - 0 = 14 packs`.
4. **Inventory Cost Valuation:**
   - `inventoryCostValueMinor = SUM(Math.max(0, currentStock) * purchaseCostMinor)`
5. **Financial Summaries (Illustrative Week in LKR):**
   - Recorded Income = `LKR 145,000.00` (`14500000` minor), Cash Received = `LKR 130,000.00`, Unpaid Receivables = `LKR 15,000.00`.
   - Recorded Expenses = `LKR 82,000.00` (`8200000` minor).
   - **Net Recorded Amount** = `145,000 - 82,000 = LKR 63,000.00` *(Explicitly labeled: excludes unrecorded depreciation, owner draw, taxes, and unpaid bills unless logged).*
   - **Gross Profit** (shown *only* when COGS is recorded on linked sales): `Sales Revenue - COGS`.

---

## 18. Security, Privacy, and Compliance
- **Auth:** `bcrypt` (cost 12) or `argon2id` password hashing; HTTP-only `Secure`, `SameSite=Lax` cookies (or short-lived JWT + refresh token).
- **Tenant Isolation:** `req.businessId` derived from authenticated user's ownership check—never trusted solely from request body without verifying ownership.
- **Input/Output:** Zod validation on all inputs; React auto-escaping + no `dangerouslySetInnerHTML` on AI outputs.
- **API & Secrets:** `GEMINI_API_KEY` stored strictly server-side; `helmet` security headers; strict CORS allowlist; `express-rate-limit` on auth and AI endpoints (per-user daily AI generation cap).
- **Sri Lanka Data Protection Awareness:** **[VERIFY_LEGAL]** Sri Lanka's Personal Data Protection Act (PDPA, Act No. 9 of 2022) governs personal data processing. Before public launch, have a qualified Sri Lankan legal professional review privacy notices, consent flows, data retention, and export/deletion capabilities.

---

## 19. Testing Strategy & Acceptance Criteria
- **Unit Tests (Vitest/Jest):** Low-stock, reorder quantity, `Asia/Colombo` date boundaries, integer minor-unit math, Zod AI schema validation.
- **Integration Tests (Supertest + MongoDB Memory Server):** Auth flow, cross-business isolation (Business A cannot read/modify Business B's products), atomic stock movement + sale rollback on failure, Gemini 429/timeout fallback.
- **E2E / Mobile Viewport Tests:** 360×800 viewport check for Dashboard, Quick Stock Log, Finance Log, and Weekly Plan Copy/Complete.
- **Sample Test Dataset (Nugegoda Café):**
  - 5 products (e.g., *Oat Milk*, *Arabica Beans 1kg*, *Croissant*, *Iced Tea Syrup*, *Takeaway Cups 12oz*), 1 low-stock trigger, 1 restock (`IN`), 3 income entries (1 unpaid catering invoice), 3 expense entries, 1 Gemini 5-day plan generation, 1 simulated Gemini outage verifying finance/stock still work.

---

## 20. Four-Hour Prototype Schedule (240 Minutes)

> **Honest Scope Warning:** A 4-hour build produces a **working demo prototype**—*not* a production-ready or multi-tenant-hardened SaaS.

| Time Block | Deliverable | Exact Tasks | Definition of Done | Risk / Cut-First Rule |
| :--- | :--- | :--- | :--- | :--- |
| **0–30m** | Repo & DB Skeleton | Init Vite+React+Tailwind & Express+Mongoose; connect MongoDB; `.env` setup. | `/health` returns 200; DB connected. | If Atlas setup stalls, use local MongoDB. |
| **30–75m** | Models & Deterministic Services | `Business`, `Product`, `StockMovement`, `FinancialTransaction`, `Notification` + low-stock & finance math. | Unit-tested or curl-verified stock & finance endpoints. | Cut `Sales` linking; keep manual Income/Stock separate. |
| **75–125m** | Gemini Integration | `@google/genai` wrapper + Zod schema for 5-day Marketing Plan & 1 Advisor summary. | Valid 5-day JSON returned and saved to DB. | Cut Review Reply & Standalone Drafter if behind. |
| **125–185m** | Core Frontend Screens | Onboarding form, Dashboard, Inventory (add + movement), Finance (add + summary), Marketing Plan view. | End-to-end UI works on mobile viewport. | Use simple cards instead of charts if behind. |
| **185–220m** | Integration & Seed Data | Seed 1 sample café; wire low-stock alert badge & copy-to-clipboard. | Demo flow runs start-to-finish without console errors. | Cut Sinhala/Tamil toggle if prompt tuning takes too long; keep `en` solid. |
| **220–240m** | Smoke Test & Rehearsal | Test AI fallback (invalid key/timeout); verify all 9 MVP demo steps. | Clean walkthrough ready. | Freeze code at 230m; fix only blockers. |

---

## 21. Secure Pilot Implementation Plan (Post-Prototype → Real Users)
Before onboarding real Sri Lankan business owners:
1. Add full JWT/session auth, password reset, and `businessId` authorization middleware + cross-tenant tests.
2. Enable MongoDB replica-set transactions for atomic stock + sale + finance writes.
3. Add per-business AI rate limits, daily token caps, and prompt-injection delimiters.
4. Add automated daily MongoDB backups, Sentry error tracking, and privacy notice + data export/delete endpoint.
5. Run native-speaker QA on Sinhala and Tamil generated marketing drafts.

---

## 22. Deployment & Operations Plan
- **Frontend:** Vercel or Cloudflare Pages (HTTPS, preview deploys).
- **Backend:** Render, Railway, or Fly.io (single Node.js service; verify current pricing/always-on tiers before launch—free tiers sleep and are unsuitable for real pilots).
- **Database:** MongoDB Atlas (M0 for prototype only; upgrade to M10+ or paid shared tier with automated backups for real customer data).
- **Ops:** Structured JSON logs (`pino`), error tracking (Sentry), AI token/cost logging per `businessId` in `aiUsageLogs`, and documented DB restore drill before paid launch.

---

## 23. Pricing Hypotheses & Unit Economics
*(All figures are **[HYPOTHESIS]** to test during validation, not facts.)*
- **Freemium vs. Free Trial:** Recommend **14–30 day full-feature Free Trial** (assisted onboarding) rather than a permanent generous free tier, because AI API calls and support have real marginal cost.
- **Pricing Hypotheses (LKR):**
  - *Starter:* LKR 1,500 – 2,500 / month (1 business, 100 products, weekly AI plans + advisor).
  - *Growth:* LKR 3,500 – 5,000 / month (unlimited products, CSV export, priority support, future WhatsApp digests).
- **Cost Drivers:** Gemini API input/output tokens per active business, MongoDB/backend hosting, and founder onboarding time (highest hidden cost early on).

---

## 24. Customer Validation & Go-To-Market Plan
1. **Interview 15–20 owners** (10 cafés/bakeries + 5 mini-marts in Nugegoda/Dehiwala) *without* pitching the app first—observe their notebooks, WhatsApp promos, and stock ordering.
2. **Identify the sharpest pain:** Confirm whether marketing, stockouts, or cash tracking is their #1 weekly frustration.
3. **Demo the 4-hour prototype** on a phone and watch where they hesitate.
4. **Run a 4-week controlled pilot** with 5–8 owners (assisted 15-minute setup).
5. **Measure real usage** (weekly logins, tasks copied/completed, stock movements logged) and ask for **LKR willingness to pay** at Week 4.
6. **Decision gate:** Continue, narrow to 1 module, or pivot segment based on Week-4 retention and WTP.

---

## 25. Product Roadmap

| Phase | Goal | Key Deliverables | Out of Scope | Exit Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **1. 4h Prototype** | Prove end-to-end concept | Core CRUD + 5-day AI plan | Auth hardening, billing | Working demo |
| **2. Secure MVP** | Safe for real pilot data | Auth, isolation, transactions, backups | Billing, multi-user | All security/isolation tests pass |
| **3. Validation Pilot** | Test real-world value | 5–8 Colombo cafés/bakeries onboarded | Self-serve signup | ≥ 50% active at Week 4 |
| **4. Retention & Polish** | Reduce data-entry friction | Quick-sale flow, Sinhala/Tamil tuning | Full accounting | Time-to-log < 20s |
| **5. Paid Pilot / Launch** | Validate willingness to pay | Billing/manual bank-transfer invoicing | Automated social posting | ≥ 5 paying businesses |
| **6. Expansion** | Scale & deepen | Second vertical, staff roles, CSV/WhatsApp | ERP/payroll | Sustainable unit economics |

---

## 26. Success Metrics (Actionable, No Vanity Metrics)
- **Onboarding Completion Rate:** `% of signups completing business profile + ≥ 3 products + 1st marketing plan`.
- **Time to First Value (TTFV):** Median minutes from signup to first copied marketing task or first logged stock/finance entry.
- **Weekly Active Businesses (WAB):** Businesses logging ≥ 2 actions (stock, finance, or marketing completion) per week.
- **Marketing Task Execution Rate:** `Completed Tasks / Generated Tasks` per week.
- **4-Week Cohort Retention:** `% of pilot businesses still active in Week 4`.
- **AI Cost per Active Business:** `Total Monthly Gemini Spend / WAB`.

---

## 27. Risks, Mitigations & Unresolved Questions
- **Unresolved Questions for Field Validation:**
  1. Will café/bakery owners log daily stock movements without a POS, or do they prefer weekly stock counts?
  2. Which language (`en`, `si`, `ta`, or Singlish/mixed) do owners actually want for Instagram & WhatsApp copy?
  3. Do owners prefer paying via local bank transfer/QR (LankaQR) over card subscriptions?
- **Technical Verifications Needed (`[VERIFY_DOCS]`):**
  - Current `@google/genai` model IDs, structured output support, and free/paid rate limits.
  - Current MongoDB Atlas, Render/Railway, and Vercel pricing tiers.

---

## 28. Prioritized Next Actions
1. **Validate before coding at scale:** Conduct 10–15 owner interviews in Nugegoda/Dehiwala this week using a simple interview script.
2. **Verify Gemini SDK & Model IDs** against official Google AI docs.
3. **Build the 4-hour prototype** following Section 20 to use as a live visual prop in interviews.
4. **Harden into the Secure Pilot MVP** (Section 21) only after at least 5 owners commit to a 4-week pilot.
