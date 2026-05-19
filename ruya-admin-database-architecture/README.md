# Ruya Marketing & Advertising — Admin & Database Architecture

**Phase:** 2 — Planning & Architecture (pre-backend)
**Status:** Ready for Laravel implementation
**Owner:** Backend / Platform Team

This package is the single source of truth for the backend and admin dashboard that will power the existing Vue 3 mobile frontend of **Ruya Marketing & Advertising**. It contains no application code — only planning, schemas, contracts, and structured documentation.

---

## What is Ruya?

Ruya is a Yemen-based marketing & advertising platform offering:

1. **Billboards rental** — standard static billboards and LED/video billboards across multiple cities (Sana'a, Aden, Taiz, Hodeidah, Ibb, etc.).
2. **Designs & Creativity services** — social media design, motion graphics, video editing, brand identity.
3. **Marketing & Advertising services** — Facebook / TikTok / Snapchat / Instagram / Google Maps ad campaigns.
4. **Booking via WhatsApp** — all bookings are funneled to `+967 774 786 786` with auto-generated message templates. No online payments in MVP.

The mobile app is RTL Arabic, mobile-first, with a sponsored ads slider, featured billboards, services catalog, and a booking bottom-sheet.

---

## Package Contents

| File | Purpose |
|---|---|
| `README.md` | This overview, conventions, glossary, and reading order. |
| `admin-dashboard-structure.md` | Sidebar, sections, widgets, KPIs, filters, admin actions. |
| `database-schema.md` | All tables, columns, types, enums, indexes. |
| `database-relationships.md` | ERD-style relationship map, foreign keys, pivot tables. |
| `booking-system-logic.md` | Standard vs LED booking flows, availability, pricing, conflicts. |
| `api-endpoints-plan.md` | REST contract: public mobile API + admin API, filters, pagination. |
| `admin-permissions.md` | Roles, permission matrix, RBAC strategy. |
| `laravel-implementation-roadmap.md` | Step-by-step Laravel build plan, milestones, packages, conventions. |
| `mock-json-structures/` | Realistic JSON payloads for every entity and key API response. |

Recommended reading order: `README` → `database-schema` → `database-relationships` → `booking-system-logic` → `api-endpoints-plan` → `admin-dashboard-structure` → `admin-permissions` → `laravel-implementation-roadmap`.

---

## Project Conventions

### Naming
- **Tables:** `snake_case`, plural (`billboards`, `booking_items`).
- **Columns:** `snake_case`, singular. FKs end in `_id` (`city_id`).
- **Enums:** lowercase snake_case (`pending`, `confirmed`, `led_video`).
- **Timestamps:** all tables include `created_at`, `updated_at`. Soft-deletable tables also include `deleted_at`.
- **Public codes:** 5-digit zero-padded string `code` on every public-facing entity (billboards, services, sponsored ads, bookings). Stored as `CHAR(5)` and unique per entity type.

### Identifiers
- Internal PKs: `bigIncrements` (`id`).
- Public references in URLs/WhatsApp: `code` (5-digit) — never expose internal IDs to end users.

### Localization
- Primary content language: **Arabic (ar)**.
- All user-visible text columns support Arabic + optional English variant (e.g. `title_ar`, `title_en`). Where a single column is shown, it is Arabic by default.
- `collation: utf8mb4_unicode_ci`, `charset: utf8mb4`.

### Money
- All prices stored as `DECIMAL(12,2)` in **YER (Yemeni Rial)** by default. A `currency` column on bookings allows future multi-currency.
- Never use floats for money.

### Time
- Server timezone: `UTC` for storage. Display timezone: `Asia/Aden` (UTC+3).
- LED daily window default: `06:00–23:59` local time (configurable in settings).

### Media
- All uploads go through a single `media` polymorphic table (Spatie Media Library compatible).
- Storage: Laravel `public` disk in dev; S3-compatible (Cloudflare R2 / DigitalOcean Spaces) in production.
- Image variants: `thumb` (400px), `card` (800px), `full` (1600px). Videos transcoded to MP4 H.264.

### Soft Deletes
Enabled on: `billboards`, `services`, `bookings`, `sponsored_ads`, `cities`, `districts`, `users`, `admins`.

### Audit
Every admin write is logged in `audit_logs` (actor, action, model, before/after diff, IP, user agent).

---

## Glossary

| Term | Meaning |
|---|---|
| **Billboard** | A physical advertising surface. Two kinds: `standard` (static print) and `led_video` (digital LED screen). |
| **Spot** | A single play of a video on an LED billboard. Duration: 10s / 15s / 30s. |
| **Daily Minutes Pool** | Total minutes per day an LED billboard can sell across all spots (e.g., 720 min/day). |
| **Booking** | A reservation created from the mobile app, finalized through WhatsApp. |
| **Sponsored Ad** | Banner shown in the home slider — image or video, links to internal page / external URL / WhatsApp / phone call. |
| **Service** | A non-billboard offering: design package or marketing-campaign package. |
| **Featured** | Manual or automatic flag that elevates a billboard/service in lists. 5-star items auto-feature. |
| **Public Code** | 5-digit string shown in UI and WhatsApp messages, copyable. |

---

## Phase 2 Deliverables (this package)

- [x] Complete admin dashboard structure
- [x] Full database schema with field types and indexes
- [x] Relationship map
- [x] Booking logic (standard + LED)
- [x] Permission matrix and RBAC
- [x] REST API plan
- [x] Mock JSON for every entity
- [x] Laravel implementation roadmap

## Not in this phase
- Laravel code, migrations, controllers, models
- Real authentication implementation
- Frontend changes
- Deployment scripts

---

## Next Phase (Phase 3)
1. Scaffold Laravel 11 project with Sanctum + Spatie Permission.
2. Generate migrations from `database-schema.md`.
3. Implement models, factories, seeders using `mock-json-structures/`.
4. Build API resources following `api-endpoints-plan.md`.
5. Build Filament (or Inertia + Vue) admin panel following `admin-dashboard-structure.md`.
6. Wire mobile frontend to live API (replace `src/data/*` mock files).
