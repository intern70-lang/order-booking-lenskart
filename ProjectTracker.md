# Service Marketplace Platform — Project Tracker

**Stack**: Laravel 13 + MySQL + React + Inertia.js + Ant Design + TailwindCSS
**Status as of**: Phase 1 (Admin Portal) in progress — Client & Worker portals not started
**Stripe**: Deferred to a later phase (do not implement yet)

---

## 1. Core Business Concepts (Source of Truth)

- **Credits = the app's currency.** All pricing, wallets, transactions, and order totals are denominated in **credits**, never raw currency.
- **Credit Packages** (admin-managed): define how real money converts to credits. Example: `price_cents = 1000` (i.e. $10.00) → `base_credits = 50000` (admin sets this ratio per package, plus optional `bonus_credits`).
- **Order total in credits** = `service.base_credit_cost + Σ(selected service_step_option.credit_cost)`. The legacy `orders.amount` (currency decimal) is being **replaced/repurposed** — `orders.credits_used` becomes the single source of truth for order cost.
- **Transactions table is the single ledger** for everything: credit purchases (top-ups), credit spends (order placement), revision charges, refunds. No module should mutate `clients.credits` / `clients.wallet_balance` without writing a corresponding `transactions` row.
- **Worker portal has NO credit/wallet visibility** — credits are a client-facing concept only.
- **Admin-first build order** — Client & Worker portals are documented below as the full roadmap, but are NOT YET STARTED. Every Admin module should still be built with the *future* client/worker linkage in mind (e.g., don't hardcode admin-only assumptions into shared services).

---

## 2. Role System — CONFIRMED ✅

Standardize on the `roles` / `user_roles` pivot tables (`User::roles()`, `hasRole()`, `isAdmin()`, `isWorker()`, `isClient()`, checked by `RoleMiddleware`). Drop `users.role_type` entirely — it is unused dead weight.

**Action items**:
1. Migration to drop `users.role_type` column.
2. Apply `role:admin` middleware to the `admin` route group (`routes/web.php` admin prefix group).
3. Audit all seeders/factories to ensure `user_roles` rows are created for every user (admin, worker, client). `RegisterController@store` already attaches `client` role on signup — confirm admin/worker accounts created via Admin UI also get correct pivot rows.

---

## 3. Current State Snapshot (Admin Portal)

### 3.1 Database — Existing Tables

| Table | Status | Notes |
|---|---|---|
| `users` | OK | Has unused `role_type` enum — see Section 2 |
| `password_reset_tokens`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs` | OK | Laravel defaults |
| `roles`, `user_roles` | OK | Pivot-based role system |
| `workers` | OK | Has `skills` (string, legacy?) AND `selected_skills` (json) AND `skill_group_id` + `assignedSkills` pivot — possible redundancy, see Section 6 |
| `categories` | OK | name, slug, description |
| `services` | OK | Updated with `base_credit_cost`, `service_image`, `delivery_days`, `free_revisions`, `extra_revision_cost` |
| `service_steps` | OK | name, description, type (radio/etc), is_required, sort_order |
| `service_step_options` | OK | label, description, `credit_cost`, is_default, sort_order |
| `dynamic_form_templates` | OK | Linked to category OR service (nullable FKs) |
| `dynamic_fields` | OK | Full field config: type, validation_rules, options, sort_order, etc. |
| `orders` | PARTIAL | Has `credits_used` (int, currently unused/unpopulated) AND `total_amount` (decimal, legacy) — needs consolidation, see Section 6 |
| `order_field_values` | OK | Stores dynamic field answers per order |
| `order_deliverables` | OK | File uploads per order |
| `transactions` | EXISTS BUT UNUSED | Generic ledger table — not yet written to by any code path |
| `audit_logs` | EXISTS, UNUSED | No code writes to it yet |
| `notifications` | EXISTS, UNUSED | No code writes to it yet |
| `skill_groups`, `skills`, `service_skill` | OK | Skill taxonomy + service eligibility |
| `clients` | PARTIAL | Has `credits` (int) + `wallet_balance` (decimal) directly on table — see Section 4 for redesign plan |
| `credit_packages` | **BROKEN** | 4 duplicate migrations, all create only `id`, `created_at`, `updated_at`. No real columns. Must be fixed. |

### 3.2 Missing Tables (not yet created)

- `order_selections` (snapshot of which service step options were chosen + their credit cost, per order)
- `revisions` (revision requests: order_id, message, status, extra_charge_applied)
- `reviews` (rating + review text on completion)
- `escalations` (client-raised issues + admin resolution)
- `order_comments` (client/worker communication thread)
- `holidays` (public holidays for delivery-day calculations)
- `settings` (key-value platform config)
- `payments` (deferred until Stripe phase)

### 3.3 Backend — What Exists

**Controllers** (all `app/Http/Controllers/Admin/`): `CategoryController`, `ServiceController`, `SkillController` (handles skills + skill groups), `WorkerController`, `ClientController`, `OrderController`, `UserController`, `DashboardController`. Plus `Auth/RegisterController`.

**Services** (`app/Services/Admin/`): `CategoryService`, `ServiceService`, `WorkerService`, `ClientService`, `OrderService`, `UserService`, `DashboardService`, `SkillService`, `SkillGroupService` — all thin pass-throughs to repositories.

**Repositories** (`app/Repositories/`): `CategoryRepository`, `ServiceRepository`, `WorkerRepository`, `ClientRepository`, `OrderRepository`, `UserRepository`, `SkillRepository`, `SkillGroupRepository`.

**Form Requests**: Full validation coverage for Category, Service, Worker, SkillGroup, Skill, Client (Store/Update/AddCredits/AddWallet), User.

**Middleware**: `RoleMiddleware` (pivot-based, not yet applied to routes), `HandleInertiaRequests`.

**Missing entirely**: Policies, Events, Listeners, Notifications classes (all empty directories or non-existent).

### 3.4 Frontend — What Exists

**Pages** (`resources/js/Pages/Admin/`): `Dashboard.jsx`, `Categories.jsx`, `CategorySchemaBuilder.jsx`, `Services.jsx`, `ServiceForm.jsx`, `Skills.jsx`, `Users.jsx`, `Workers.jsx`, `Clients.jsx`, `Clients/Show.jsx`, `Orders.jsx`, `Orders/Show.jsx`. Plus `Auth/Login.jsx`, `Auth/Register.jsx`, `Home.jsx`.

**Components**: `DynamicFormBuilder.jsx`, `DynamicFormRenderer.jsx` (⚠️ uses `Space` without importing it — fix needed), `CategoryModal`, `UserModal`, `WorkerModal`, `SkillGroupModal`, `SkillModal`, `FormInput`, `FormTextarea`, `DataTable`, `PageHeader`, `StatusBadge`, `StatsCard`, `LineChart`.

**Layout**: `AdminLayout.jsx` — sidebar already lists links for Transactions, Reports, Notifications, Audit Logs, Settings — **but these routes/pages don't exist yet** (dead links).

**`Pages/Client`** and **`Pages/Worker`**: do not exist.

### 3.5 Critical Gaps Identified

1. **Credit Packages table is non-functional** (Section 3.1) — top priority fix.
2. **No order-total calculation** — `services.base_credit_cost` + `service_step_options.credit_cost` are stored but never summed into `orders.credits_used`.
3. **`orders` table has both `total_amount` (currency) and `credits_used` (int)** — needs to consolidate to credits-only.
4. **`clients.credits` / `clients.wallet_balance`** — two separate numeric fields for what should likely be one credit balance; `admin.clients.addCredits`/`addWallet` write directly to these with **no transaction log**.
5. **`transactions` table unused** — nothing writes to it.
6. **Dead sidebar links** in `AdminLayout.jsx` for Transactions/Reports/Notifications/Audit Logs/Settings.
7. **Role system duplication** (Section 2).
8. **No Client or Worker portal** at all — routes, layouts, pages all absent.

---

## 4. Credit System Redesign Plan

### 4.1 `clients` table consolidation

Current: `credits` (int) + `wallet_balance` (decimal) — two numbers for what is conceptually one balance.

**Decision needed**: collapse into a single `credits` integer balance (drop `wallet_balance`), since credits = the app's currency and nothing should be tracked separately in raw currency on the client record. All "money" only exists at the `credit_packages` conversion boundary (cents → credits) and in `transactions.amount` (for purchase records, to know how much real money a top-up was worth).

> If you'd rather keep `wallet_balance` for a different purpose, flag it — but current recommendation is to drop it and rely on `credits` + `transactions` for everything.

### 4.2 `credit_packages` — fix and finalize

Rebuild with real columns:

| Column | Type | Notes |
|---|---|---|
| `id` | bigint unsigned PK | |
| `name` | varchar(255) | e.g. "Starter Pack" |
| `price_cents` | unsigned integer | real-money price in cents, e.g. `1000` = $10.00 |
| `base_credits` | unsigned integer | credits granted, e.g. `50000` |
| `bonus_credits` | unsigned integer, default 0 | extra credits as a promo |
| `is_active` | boolean, default true | |
| `sort_order` | integer, default 0 | for display ordering |
| `created_at` / `updated_at` | timestamps | |

This matches the "Create Credit Package" screen already designed (Package Name, Price in cents, Base Credits, Bonus Credits, Status).

### 4.3 `transactions` — becomes the single ledger

Existing columns (`id, order_id, user_id, type, amount, currency, status, metadata, created_at, updated_at`) are mostly fine. Required usage going forward:

| `type` value | When created | `amount` meaning | `order_id` |
|---|---|---|---|
| `credit_purchase` | Admin manually adds credits, OR future top-up via package | Real-money value if from a package (price_cents/100), else null | null |
| `credit_spend` | Order placed | null (credits-only movement) | set to the order |
| `revision_charge` | Extra revision requested beyond free limit | null | set to the order |
| `refund` | Admin cancels order with refund | null | set to the order |

`metadata` (json/text) can store `{ "credits": ±N, "credit_package_id": X }` etc. — **every credit balance change must come with a matching `transactions` row.**

### 4.4 `WalletService` (new)

Centralize all credit balance mutations here — no controller/repository should touch `clients.credits` directly anymore.

- `getBalance(Client $client): int`
- `addCredits(Client $client, int $credits, string $type, ?int $orderId = null, array $metadata = []): Transaction` — atomic increment + transaction row
- `spendCredits(Client $client, int $credits, string $type, ?int $orderId = null, array $metadata = []): Transaction` — throws `InsufficientCreditsException` if balance too low; atomic decrement + transaction row

Refactor `ClientController::addCredits`/`addWallet` and `ClientRepository::addCredits`/`addWalletBalance`/`deductCredits`/`deductWalletBalance` to route through this service.

### 4.5 Order total calculation

New logic (likely in `OrderService` or a new `OrderPricingService`):

```
order.credits_used = service.base_credit_cost
                    + Σ(credit_cost of each selected service_step_option)
```

- Computed at order creation time and **snapshotted** into `order_selections` (new table — see Section 3.2) so historical orders aren't affected by later service price changes.
- `orders.total_amount` (currency decimal) should be deprecated/removed once `credits_used` is the sole total. Confirm before dropping — check if any existing code reads `total_amount`.

### 4.6 Reports / Revenue (future)

Once `transactions` is populated correctly, the Revenue Report (Section 7, Phase 13) reads `SUM(credits)` from `credit_spend` transactions and `SUM(credits_used)` from `completed` orders — these should reconcile.

---

## 5. Module-by-Module Status & Plan

Legend: ✅ Done · 🟡 Partial (needs fixes) · ⬜ Not Started

| # | Module | Status | Notes / Next Steps |
|---|---|---|---|
| 1 | Auth (Login/Register) | ✅ | Login/Register complete; non-admins redirect to coming soon |
| 2 | Role System | ✅ | `role_type` dropped, pivot system + middleware applied |
| 3 | Categories | ✅ | CRUD + Dynamic Form Schema link working |
| 4 | Dynamic Form Engine | ✅ | Templates + Fields + Builder + Renderer working |
| 5 | Services + Service Steps/Options | ✅ | CRUD works, pricing logic calculates order total |
| 6 | Workers | ✅ | CRUD + skills/skill groups working; check `skills` (string) vs `selected_skills` (json) redundancy |
| 7 | Clients | 🟡 | CRUD works; credit/wallet fields need consolidation (Section 4.1) |
| 8 | **Credit Packages** | 🔴 | **Broken migrations — rebuild per Section 4.2. Top priority.** |
| 9 | Wallet / Transactions / Credit System | 🔴 | `transactions` table unused; `WalletService` doesn't exist; build per Section 4.3–4.4 |
| 10 | Orders (Admin: list/show/assign/cancel) | 🟡 | Basic admin CRUD works; missing order total calc, order_selections, revisions, reviews, comments, escalations |
| 11 | Order Total Calculation | 🔴 | Build per Section 4.5 |
| 12 | Comments / Revisions / Reviews | ⬜ | Tables + logic not started |
| 13 | Escalations | ⬜ | Table + module not started |
| 14 | Transactions Page (Admin UI) | ⬜ | Sidebar link is dead — page doesn't exist |
| 15 | Reports | ⬜ | Sidebar link is dead — page doesn't exist |
| 16 | Notifications (in-app) | ⬜ | Table exists, unused; no Notification classes, no UI page (sidebar link dead) |
| 17 | Audit Logs | ⬜ | Table exists, unused; no UI page (sidebar link dead) |
| 18 | Settings | ⬜ | Table doesn't exist; sidebar link dead |
| 19 | Public Holidays | ⬜ | Table + module not started |
| 20 | Client Portal (all modules) | ⬜ | Not started — see Section 7 roadmap |
| 21 | Worker Portal (all modules) | ⬜ | Not started — see Section 7 roadmap |
| 22 | Stripe Integration | ⏸ DEFERRED | Explicitly skipped for now |

---

## 6. Immediate Cleanup Items (do alongside next module work)

- [x] Fix `DynamicFormRenderer.jsx` — missing `Space` import from `antd`.
- [ ] Audit `workers.skills` (string) vs `workers.selected_skills` (json) vs `assignedSkills` pivot — pick one, remove redundant columns/relations.
- [ ] Decide fate of `orders.total_amount` vs `orders.credits_used` (Section 4.5).
- [x] Remove or implement the dead sidebar links in `AdminLayout.jsx` (Transactions, Reports, Notifications, Audit Logs, Settings) — don't leave 404s.
- [x] Apply `RoleMiddleware` to admin route group once Section 2 decision is finalized.

---

## 7. Full Roadmap (Phases) — Admin-First, Client/Worker as Future Phases

> Admin Portal is the current focus. Phases 9+ are the full original vision and should inform how Admin-side services/models are designed now (e.g., `WalletService`, `OrderPricingService` should be reusable by Client portal later without rework).

**Phase 1** — Foundation & Admin Shell: Auth, roles, layouts, shared components. *(done)*

**Phase 2** — Categories + Dynamic Form Engine. *(done)*

**Phase 3** — Services + Service Steps/Options. *(done)*

**Phase 4** — Workers + Skills. *(done)*

**Phase 5** — Clients (admin view). *(done, needs credit field consolidation)*

**Phase 6** — Credit System: fix Credit Packages, build WalletService, wire Transactions ledger, build Order Total Calculation. *(🔴 next priority block)*

**Phase 7** — Orders core completion: `order_selections`, snapshot pricing into orders, Admin Assign/Reassign Worker (already partially done), Order Detail full bento layout with credits breakdown.

**Phase 8** — Comments, Revisions (with extra-charge via WalletService), Reviews, Escalations.

**Phase 9** — Admin Transactions page, Reports (revenue/order/customer/service), Audit Logs page, Notifications system + UI, Settings page, Public Holidays.

**Phase 10** — Client Portal: layout/sidebar, Dashboard, Browse Services, Service Details (steps + dynamic forms + live credit total), Cart, Checkout (spend via WalletService), Orders list/detail, Wallet page (balance + manual top-up via admin for now, Stripe later), Transactions, Notifications, Profile. *(✅ Done)*

**Phase 11** — Worker Portal: layout/sidebar, Dashboard, Assigned Orders, Start Work / Submit Deliverables, Completed Orders, Comments, Notifications, Profile. **No credit/wallet visibility anywhere in this portal.** *(✅ Done)*

**Phase 12 (deferred)** — Stripe integration: `payments` table, Checkout session creation, webhook handling, idempotent credit top-ups replacing/supplementing the admin-manual top-up from Phase 10.

---

## 8. Open Questions for User

1. **Role system**: Confirm dropping `users.role_type` and standardizing on `roles`/`user_roles` pivot + `RoleMiddleware` (Section 2). ⏳ Awaiting confirmation.
2. **`clients.wallet_balance`**: Confirm collapsing into a single `credits` integer balance, dropping `wallet_balance` (Section 4.1). ⏳ Awaiting confirmation.
3. **`orders.total_amount`**: Confirm it can be deprecated/dropped once `credits_used` is fully wired (Section 4.5), pending a check for existing usages.
