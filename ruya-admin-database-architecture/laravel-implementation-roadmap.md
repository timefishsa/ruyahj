# Laravel Implementation Roadmap

Sequenced build plan for Phase 3. Estimated split across ~6 milestones. No code is included here — this is the plan and the package shopping list.

---

## 0. Stack Decisions

| Concern | Choice | Rationale |
|---|---|---|
| Framework | **Laravel 11** | Latest LTS-grade, native HTTP kernel slimming |
| PHP | 8.3+ | Required by Laravel 11 |
| DB | MySQL 8 or MariaDB 10.6+ | Standard, Yemen hosting compatibility |
| Cache / queue | Redis | Sessions, cache tags, queues |
| Search (later) | Meilisearch | Lightweight Arabic-friendly full-text |
| Storage | S3-compatible (R2 / Spaces) | CDN-ready, low cost |
| Admin panel | **Filament 3** | Fastest path; matches `admin-dashboard-structure.md` |
| Auth (admin) | Filament + Spatie Permission | Built-in |
| Auth (mobile) | Laravel Sanctum + OTP | Token-based, phone-first |
| Media | Spatie MediaLibrary | Polymorphic, variants out of the box |
| Settings | spatie/laravel-settings *or* custom `settings` table | Custom matches our schema |
| Activity log | spatie/laravel-activitylog | Drop-in for `audit_logs` |
| Localization | Laravel's `__()` + `nikaia/translatable-eloquent` (or custom JSON columns) | Arabic / English |
| Backups | spatie/laravel-backup | Daily DB + media snapshots |
| Health | spatie/laravel-health | Uptime endpoint |
| Queue worker | Horizon | Visual queue dashboard |
| Monitoring | Sentry | Errors + performance |

---

## 1. Milestone 1 — Foundations

**Goal:** project boots, DB schema in place, RBAC ready, admins can log in.

1. `laravel new ruya-backend`, set timezone `Asia/Aden`, locale `ar`.
2. Install packages: `sanctum`, `spatie/laravel-permission`, `spatie/laravel-medialibrary`, `spatie/laravel-activitylog`, `filament/filament`.
3. Configure `.env` (DB, Redis, mail, S3, app URL).
4. Generate migrations matching `database-schema.md`:
   - cities, districts, billboards, billboard_availability, led_daily_usage, media (Spatie), service_categories, services, sponsored_ads, bookings, booking_items, reviews, users, admins, pricing_tiers, social_links, settings, audit_logs, favorites, app_versions.
5. Seed Spatie permissions & roles from `admin-permissions.md`.
6. Create first Super Admin via `db:seed`.
7. Boot Filament `/admin` panel; bind guard `admin`.

**Definition of done:** `php artisan migrate:fresh --seed` brings up a clean DB; Super Admin can log into Filament.

---

## 2. Milestone 2 — Catalog (Billboards, Locations, Services, Sponsored Ads)

**Goal:** all catalog entities CRUD-able from admin + readable via public API.

1. Models with relationships per `database-relationships.md`.
2. Form Requests for validation.
3. Filament Resources for: City, District, Billboard, ServiceCategory, Service, SponsoredAd, PricingTier, SocialLink.
4. Billboard resource pages: tabs (Basics, Pricing, Inventory, Media, Featured, SEO, Activity).
5. Featured Manager page (drag-reorder using Filament's sortable + custom action).
6. Sponsored Ads reorderable list + slider settings page.
7. Public API endpoints:
   - `GET /billboards`, `/billboards/{code}`, `/billboards/featured`
   - `GET /cities`, `/cities/{slug}/districts`
   - `GET /services`, `/services/{code}`, `/service-categories`
   - `GET /sponsored-ads`, `/social-links`
   - `GET /bootstrap`
8. API Resources (transformers) per `api-endpoints-plan.md`.
9. Wire mobile app to live endpoints — replace `src/data/*.js` with `useFetch` composables that hit `/api/v1`.

**Definition of done:** the existing Vue mobile app runs end-to-end against the API for browsing.

---

## 3. Milestone 3 — Bookings & Availability

**Goal:** end-to-end booking with conflict detection, pricing, WhatsApp hand-off.

1. Implement `BookingAvailabilityService`:
   - `checkStandardConflict($billboard, $start, $end)`
   - `checkLedCapacity($billboard, $start, $end, $minutesPerDay)`
2. Implement `BookingPricingService`:
   - applies multipliers (city, season, pricing tier).
   - returns subtotal/discount/tax/total + breakdown JSON.
3. Implement `BookingService::create()`:
   - validates, computes, persists booking + items + availability rows / LED usage upserts.
   - generates `whatsapp_url`.
4. Public endpoints: `POST /bookings`, `GET /bookings/{code}`, `POST /bookings/{code}/cancel`.
5. Admin endpoints: list, confirm, reject, cancel, edit notes, resend WhatsApp.
6. Filament Booking resource:
   - list with status filters, calendar view, LED daily usage page.
   - detail page with timeline, price breakdown, WhatsApp preview.
7. Scheduled jobs from `booking-system-logic.md` §8.
8. Add idempotency support for `POST /bookings` via `Idempotency-Key`.

**Definition of done:** A booking flow from mobile app → API → admin confirm → WhatsApp message works end-to-end with proper conflict rejection.

---

## 4. Milestone 4 — Customers, Reviews, Notifications

1. User OTP auth (`/auth/otp/request`, `/auth/otp/verify`). SMS provider abstraction — start with a fake driver for dev.
2. `Favorite` model + `/me/favorites` endpoints.
3. Review submission (only on completed bookings).
4. Filament Review moderation queue with bulk approve/reject.
5. Notification class skeletons (in-app + future SMS/WhatsApp Business API):
   - `BookingPending`, `BookingConfirmed`, `BookingRejected`, `BookingCompleted`, `ReviewApproved`.
6. Recalculate ratings job.

---

## 5. Milestone 5 — Settings, Audit, Hardening

1. Settings UI (Filament tabs): General, WhatsApp, Social Links, Booking Rules, Pricing Tiers, Media, App Versions.
2. Audit log Filament page with diff viewer and filters.
3. spatie/activitylog wiring to `audit_logs` table (custom logger).
4. Rate limiting per `api-endpoints-plan.md`.
5. 2FA enforcement for Super Admin & Manager roles.
6. Backups (daily DB + S3 media snapshot).
7. Health endpoint `/up` + Sentry wiring.
8. Pen-test pass:
   - SQL injection (Eloquent only, no raw queries on user input).
   - File upload mime/size validation.
   - Mass assignment guards on all models.
   - Throttle on booking + login.
   - HTTPS enforced; HSTS.

---

## 6. Milestone 6 — Polish & Launch Prep

1. Performance pass:
   - DB indexes verified against slow query log.
   - Redis caching for `/bootstrap`, `/featured`, `/sponsored-ads`.
   - Eager-loading audit on N+1 candidates.
2. Locales finalized (ar primary, en optional).
3. CI: Pint (formatting), Larastan level 6, PHPUnit (services + happy-path features).
4. Staging deployment on preferred host.
5. Monitoring dashboards: queue depth, error rate, booking conversion.
6. Runbook docs:
   - "How to add a city / district"
   - "How to feature a billboard"
   - "How to refund / cancel a booking"
   - "Where to change the WhatsApp number"
   - "How to roll a force-update"

---

## 7. Conventions & Standards

- **Branching:** `main` (prod), `develop`, feature branches `feat/<scope>`.
- **Commits:** Conventional Commits.
- **PRs:** require Larastan green, tests green, at least one review.
- **Migrations:** one migration per logical change; never edit a shipped migration.
- **Models:** thin; business logic in `Services/*`.
- **Controllers:** thin; delegate to Services; return API Resources.
- **No raw queries** on user input. No `DB::raw($input)`.
- **Time:** store UTC; format with the user's locale at the edge.
- **Money:** always `decimal(12,2)`; never floats.
- **Soft deletes** on parent entities; hard delete only via specific Super Admin action.

---

## 8. Future Phases (post-launch)

- WhatsApp Business API integration (replace `wa.me` link with native business messages).
- Online payments (HesabPay, Floosak, Stripe-equivalent in region).
- Push notifications (FCM + APNs).
- Geo search with PostGIS or MySQL spatial index ("billboards near me").
- Meilisearch for instant Arabic search.
- Multi-tenant support if Ruya licenses the platform to other agencies.
- Public REST API tokens for partner integrations.
- Mobile app: iOS/Android native shells around Vue PWA, or full Capacitor rebuild.
