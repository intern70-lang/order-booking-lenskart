# TODO - Order Booking Lenskart (SaaS Enterprise)

## Phase 1: Database + Models foundation (missing tables)
- [ ] Add initial migrations for portal/user roles + core domain:
  - [ ] categories, services
  - [ ] dynamic fields + validations (template-driven)
  - [ ] orders (status workflow) + order_field_values
  - [ ] workers profile (or role-based) + order assignment fields
  - [ ] transactions + wallets
  - [ ] order deliverables + comments/reviews
  - [ ] audit_logs + notifications (domain-level)
- [ ] Add Eloquent models with relationships:
  - [ ] Order, Transaction, Worker (and Category, Service)
  - [ ] Field/template models and value models
- [ ] Update existing code references to match model/table names.

## Phase 2: Admin dashboard from DB (remove mocks)
- [ ] Extend DashboardService to compute real DB-backed values:
  - [ ] recent orders
  - [ ] top workers
  - [ ] top services
- [ ] Update AdminDashboard.jsx to render using props (no MOCK arrays).

## Phase 3: Centralized modal architecture (React + Ant Design)
- [ ] Create reusable ConfirmationModal.jsx
- [ ] Create reusable EntityModal.jsx (create/edit wrapper)
- [ ] Wire at least one dashboard flow to use the modal (placeholder acceptable initially).

## Phase 4: Policies + Form Requests + Service/Repository scaffolding
- [ ] Add Form Requests for order creation, admin assignment, deliverables upload.
- [ ] Add Policies for admin/worker/client constraints.
- [ ] Add events/listeners (audit logs + notifications) and queue stubs.

## Phase 5: Migrate & verify
- [ ] Run `php artisan migrate`
- [ ] Run `npm run dev`
- [ ] Fix any runtime errors from missing tables/fields.

