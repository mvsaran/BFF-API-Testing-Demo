# 🧪 BFF API Testing Demo
### *Test your Backend for Frontend API — No Real Backend. No Frontend. Just Tests.*

---

## 🚨 Problem Statement

> **"Our frontend team is blocked. The backend isn't ready. How do we test anything?"**

In modern software development, teams often face a critical bottleneck:

```
❌  Frontend team waits for backend to be ready
❌  Backend team waits for frontend to define contract
❌  QA team waits for both to write tests
❌  Integration issues discovered too late
❌  Deadline pressure + finger pointing = chaos
```

### The Real Pain Points

| Pain | Impact |
|------|--------|
| 🔴 Backend not ready | Frontend blocked, no API to call |
| 🔴 No contract defined | Mismatched response shapes at integration |
| 🔴 Can't test CRUD flows | No data layer = no meaningful tests |
| 🔴 Integration bugs caught late | Expensive to fix, delays release |
| 🔴 Each team works in silos | Wasted rework after merge |

---

## ✅ The Solution — BFF Mock Testing

> **Use a mock REST API server that behaves exactly like your real backend. Write real tests against it. Swap the URL when the backend is ready.**

```
┌──────────────────────────────────────────────────────────────────┐
│                      BEFORE (Blocked)                             │
│                                                                  │
│  [Frontend Team] ──── waits ────▶ [Backend Team - Not Ready]    │
│  [QA Team]       ──── waits ────▶ [Frontend + Backend - Both]   │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                      AFTER (Unblocked ✅)                         │
│                                                                  │
│  [Playwright Tests]                                              │
│       │  HTTP REST                                               │
│       ▼                                                          │
│  [json-server Mock]  ◀── db.json seed data                      │
│       │  :3001                                                   │
│       ├── GET/POST/PUT/PATCH/DELETE /users                       │
│       ├── GET/POST/PUT/PATCH/DELETE /products                    │
│       └── GET/POST/PUT/PATCH/DELETE /orders                      │
│                                                                  │
│  🔄 When backend is ready → change 1 line in .env → Done!       │
└──────────────────────────────────────────────────────────────────┘
```

### Benefits

```
✅  QA writes tests NOW — not after backend is ready
✅  API contract is defined by the test suite itself
✅  Integration bugs caught early, not at deployment
✅  Zero dependency on any running server or UI
✅  All teams work in parallel
✅  One URL change to switch to real backend
```

---

## 🏗️ Project Architecture

```
BFFTEST/
│
├── 📄 db.json                    ← Mock database (Users, Products, Orders)
├── 📄 db.seed.json               ← Auto-created seed snapshot (clean state)
├── 📄 json-server.json           ← Mock server config (port 3001, delay 100ms)
├── 📄 playwright.config.ts       ← Test runner config + project suites
├── 📄 global-setup.ts            ← 🚀 Starts mock server before tests
├── 📄 global-teardown.ts         ← 🛑 Stops mock server after tests
├── 📄 .env                       ← Base URL config (swap when real backend ready)
│
├── 📁 src/
│   ├── 📁 types/
│   │   └── index.ts              ← TypeScript types: User, Product, Order
│   ├── 📁 helpers/
│   │   └── apiClient.ts          ← Typed HTTP client (get/post/put/patch/delete)
│   └── 📁 factories/
│       ├── userFactory.ts        ← Faker-based User data builder
│       ├── productFactory.ts     ← Faker-based Product data builder
│       └── orderFactory.ts       ← Faker-based Order data builder
│
└── 📁 tests/
    ├── 📁 api/
    │   ├── users.spec.ts         ← 14 CRUD tests for /users
    │   ├── products.spec.ts      ← 18 CRUD + filter tests for /products
    │   └── orders.spec.ts        ← 17 CRUD + relational tests for /orders
    └── 📁 bff/
        └── bff-scenarios.spec.ts ← 6 end-to-end BFF integration scenarios
```

---

## 🛠️ Tech Stack

| Tool | Version | Role |
|------|---------|------|
| 🎭 **Playwright** | `^1.41.0` | HTTP API test runner — no browser needed for REST |
| 🗄️ **json-server** | `^0.17.4` | Instant mock REST API with full CRUD |
| 🎲 **@faker-js/faker** | `^8.4.1` | Realistic fake test data (names, emails, prices) |
| 🔷 **TypeScript** | `^5.3.3` | Type-safe requests and responses |
| 🔐 **dotenv** | `^16.4.1` | Environment variable management |

---

## 🚀 Step-by-Step Setup Guide

### Step 1 — Prerequisites

Make sure you have the following installed:

```bash
# Check Node.js version (need 18+)
node --version

# Check npm
npm --version
```

> 💡 Download Node.js from [nodejs.org](https://nodejs.org) if not installed.

---

### Step 2 — Install Dependencies

```bash
cd c:\Users\mvsar\Projects\BFFTEST

npm install
```

📦 This installs:
- `json-server` — the mock REST server
- `@playwright/test` — the test framework
- `@faker-js/faker` — test data generator
- All TypeScript tooling

---

### Step 3 — Install Playwright Browser

```bash
npx playwright install chromium
```

> ⚠️ Even though we're doing API tests (no browser UI), Playwright needs a minimal browser binary installed.

---

### Step 4 — Run All Tests

```bash
npm test
```

**What happens automatically:**

```
1. 🔄  db.json restored from db.seed.json (clean state)
2. 🚀  json-server starts on http://localhost:3001
3. ⏳  Setup waits until server responds (health check)
4. 🧪  All 58 tests run across 4 project suites
5. 🛑  json-server is killed cleanly
6. 📊  HTML report generated in playwright-report/
```

**Expected output:**

```
✅ Restored db.json from seed snapshot
🚀 Starting mock server (json-server)...
✅ Mock server is ready at http://localhost:3001

  58 passed (34.2s)

To open last HTML report run:
  npx playwright show-report
```

---

### Step 5 — View the HTML Report

```bash
npm run test:report
```

> 📊 Opens a rich interactive report showing all tests, timings, and request/response details.

---

### Step 6 — Explore the Mock API Manually

Start the server manually and browse it like a real API:

```bash
npm run start:mock
```

Then open in browser or use any HTTP client (Postman, curl, browser):

| URL | What you see |
|-----|-------------|
| `http://localhost:3001/users` | All users (JSON) |
| `http://localhost:3001/products` | All products |
| `http://localhost:3001/orders` | All orders |
| `http://localhost:3001/users?role=admin` | Filter admins |
| `http://localhost:3001/products?active=true` | In-stock only |
| `http://localhost:3001/orders?userId=2` | Orders for user 2 |
| `http://localhost:3001/products?_sort=price&_order=asc` | Sort by price |
| `http://localhost:3001/products?_page=1&_limit=3` | Pagination |

---

## 📋 Mock API Reference

### 👤 Users — `/users`

| Method | Endpoint | Description | Status |
|--------|----------|-------------|--------|
| `GET` | `/users` | List all users | `200` |
| `GET` | `/users?role=admin` | Filter by role | `200` |
| `GET` | `/users?_limit=5` | Limit results | `200` |
| `GET` | `/users/:id` | Get single user | `200` / `404` |
| `POST` | `/users` | Create user | `201` |
| `PUT` | `/users/:id` | Full replace | `200` |
| `PATCH` | `/users/:id` | Partial update | `200` |
| `DELETE` | `/users/:id` | Delete user | `200` / `404` |

### 📦 Products — `/products`

| Method | Endpoint | Description | Status |
|--------|----------|-------------|--------|
| `GET` | `/products` | List all products | `200` |
| `GET` | `/products?category=Electronics` | Filter by category | `200` |
| `GET` | `/products?active=true` | In-stock only | `200` |
| `GET` | `/products?_sort=price&_order=asc` | Sort ascending | `200` |
| `GET` | `/products?_page=1&_limit=5` | Paginate | `200` |
| `GET` | `/products/:id` | Get single product | `200` / `404` |
| `POST` | `/products` | Create product | `201` |
| `PUT` | `/products/:id` | Full replace | `200` |
| `PATCH` | `/products/:id` | Partial update | `200` |
| `DELETE` | `/products/:id` | Delete product | `200` |

### 🛒 Orders — `/orders`

| Method | Endpoint | Description | Status |
|--------|----------|-------------|--------|
| `GET` | `/orders` | List all orders | `200` |
| `GET` | `/orders?userId=2` | Orders by user | `200` |
| `GET` | `/orders?status=pending` | Filter by status | `200` |
| `GET` | `/orders?_sort=total&_order=desc` | Sort by total | `200` |
| `GET` | `/orders/:id` | Get single order | `200` / `404` |
| `POST` | `/orders` | Create order | `201` |
| `PUT` | `/orders/:id` | Full replace | `200` |
| `PATCH` | `/orders/:id` | Partial update | `200` |
| `DELETE` | `/orders/:id` | Delete order | `200` |

---

## 🧪 Test Coverage

### 📁 `tests/api/users.spec.ts` — 14 Tests

```
✅  GET /users → returns list with correct shape
✅  GET /users → all roles are valid
✅  GET /users?role=admin → filters by role
✅  GET /users?_limit=2 → pagination works
✅  GET /users/1 → returns single user
✅  GET /users/9999 → 404 for missing user
✅  POST /users → creates with generated data
✅  POST /users → creates admin user
✅  POST /users → duplicate email documents BFF contract
✅  PUT /users/2 → full replace
✅  PATCH /users/3 → partial update (phone only)
✅  PATCH /users/3 → updates role to admin
✅  DELETE /users/:id → deletes and confirms 404
✅  DELETE /users/9999 → 404 on missing user
```

### 📁 `tests/api/products.spec.ts` — 18 Tests

```
✅  GET /products → correct schema
✅  GET /products → all prices positive
✅  GET /products → all stocks non-negative
✅  GET /products?category=Electronics → category filter
✅  GET /products?category=Sports → sports filter
✅  GET /products?active=true → active only
✅  GET /products?active=false → inactive only
✅  GET /products?_limit=2&_page=1 → pagination
✅  GET /products?_sort=price&_order=asc → sorted
✅  GET /products/1 → single product
✅  GET /products/9999 → 404
✅  POST /products → active product created
✅  POST /products → out-of-stock product
✅  POST /products → price stored as number
✅  PUT /products/2 → full replace
✅  PATCH /products/3 → stock update
✅  PATCH /products/3 → deactivate product
✅  DELETE /products/:id → delete + 404 confirm
```

### 📁 `tests/api/orders.spec.ts` — 17 Tests

```
✅  GET /orders → correct schema
✅  GET /orders → valid status enum values
✅  GET /orders → positive integer quantities
✅  GET /orders → positive totals
✅  GET /orders?userId=2 → relational filter
✅  GET /orders?status=pending → status filter
✅  GET /orders?status=completed → completed filter
✅  GET /orders?_sort=total&_order=desc → sorted
✅  GET /orders/1 → single order
✅  GET /orders/9999 → 404
✅  POST /orders → pending order created
✅  POST /orders → completed order
✅  POST /orders → total stored correctly
✅  PUT /orders/2 → full replace
✅  PATCH /orders/1 → status→ shipped
✅  PATCH /orders/2 → cancel order
✅  DELETE /orders/:id → delete + 404 confirm
```

### 📁 `tests/bff/bff-scenarios.spec.ts` — 6 Integration Scenarios

```
🎯  Scenario 1: New user registers and places an order
     → Create user → Pick product → Place order → Verify

🎯  Scenario 2: Dashboard data aggregation
     → Parallel fetch → Calculate metrics (revenue, pending count)

🎯  Scenario 3: Order cancellation flow
     → Create → Ship → Cancel → Verify final state

🎯  Scenario 4: User order history with filtering
     → Load user → Fetch orders → Filter active → Calculate spend

🎯  Scenario 5: Inventory check before ordering
     → Check stock → Create order → Verify OOS product blocked

🎯  Scenario 6: Admin product management lifecycle
     → Create → Discount price → Restock → Archive → Verify unlisted
```

---

## 🏭 Test Data Factories

> 🚫 **No hardcoded test data** — every test uses generated data via Faker factories.

```typescript
// ❌ Bad practice (brittle, hardcoded)
const user = { name: "John Doe", email: "john@test.com", role: "customer" };

// ✅ Good practice (factory with overrides)
const user    = buildUser({ role: 'customer' });
const admin   = buildAdminUser();
const product = buildActiveProduct({ category: 'Electronics', price: 99.99 });
const order   = buildOrder(userId, productId, { quantity: 2 });
```

Each factory accepts **overrides** — use generated data where you don't care, override what matters for your test assertion.

---

## 🔄 Clean State Between Runs

```
First Run:
  db.json ──────────────▶ db.seed.json (snapshot created ✅)

Every Subsequent Run:
  db.seed.json ──────────▶ db.json (restored ✅)
  Tests run with fresh, predictable seed data
```

> 💡 This means CRUD tests that create/delete records never break other tests — each run starts identical.

---

## 🔧 Run Individual Suites

```bash
npm run test:users       # 👤 Users CRUD only    (14 tests)
npm run test:products    # 📦 Products CRUD only  (18 tests)
npm run test:orders      # 🛒 Orders CRUD only    (17 tests)
npm run test:bff         # 🎯 BFF scenarios only  (6 tests)
npm run test:ui          # 🖥️  Playwright UI mode (visual runner)
npm run test:debug       # 🔍 Step-through debugger
```

---

## 🔀 Migrating to a Real Backend

When your actual backend is ready — change **one line**:

```diff
# .env
-MOCK_BASE_URL=http://localhost:3001
+MOCK_BASE_URL=https://your-real-bff-api.com
```

Then in `playwright.config.ts`, remove the `globalSetup` and `globalTeardown` lines (no need to start/stop mock anymore).

```
✅  All 58 tests run against the real backend
✅  Zero test code changes required
✅  API contract already proven by mock tests
```

---

## 💡 Key Concepts Quick Reference

| Concept | How It's Done Here |
|---------|-------------------|
| **Mock REST API** | `json-server` reads `db.json` and creates full CRUD endpoints instantly |
| **Auto Start/Stop** | `global-setup.ts` spawns server, `global-teardown.ts` kills it |
| **Clean State** | `db.seed.json` snapshot restored before each run |
| **Typed Requests** | `ApiClient` class wraps Playwright's `request` context |
| **Realistic Data** | `@faker-js/faker` factories with overrides |
| **BFF Patterns** | Chained API calls that mimic what a real BFF orchestrates |
| **Parallel Dev** | QA tests now, backend team works independently |

---

## 📊 Final Results

```
╔════════════════════════════════════════════╗
║  BFF API Testing Demo — Test Results       ║
╠════════════════════════════════════════════╣
║  👤 Users CRUD Tests       → 14 ✅ PASSED  ║
║  📦 Products CRUD Tests    → 18 ✅ PASSED  ║
║  🛒 Orders CRUD Tests      → 17 ✅ PASSED  ║
║  🎯 BFF Integration Tests  →  6 ✅ PASSED  ║
╠════════════════════════════════════════════╣
║  🏆 Total: 58 / 58 PASSED (34.2s)         ║
╚════════════════════════════════════════════╝
```

---

## 📚 Resources

- [Playwright API Testing Docs](https://playwright.dev/docs/api-testing)
- [json-server GitHub](https://github.com/typicode/json-server)
- [Faker.js Documentation](https://fakerjs.dev/guide/)
- [BFF Pattern — Sam Newman](https://samnewman.io/patterns/architectural/bff/)

---

## ✍️ Author

**Saran Kumar**

> *"Test early. Test often. Don't wait for the backend."*

---
*Built with ❤️ using Playwright + json-server*
