# Ruya Marketing & Advertising — System Architecture (Phase 2)

> Planning document for backend, database, and admin dashboard.
> No Laravel code, migrations, or controllers are produced here.
> The mobile frontend (Vue 3) is already implemented and is the source of truth for product flows.

---

## 1. High-Level System Overview

The platform is a **multi-surface advertising marketplace** composed of:

1. **Public Mobile App (Vue 3)** — browsing, filtering, booking via WhatsApp.
2. **Admin Dashboard (Laravel + Blade/Inertia/Vue, TBD)** — content, inventory, bookings, settings.
3. **REST API Layer (Laravel)** — serves both the mobile app and the admin panel.
4. **Storage Layer** — MySQL/PostgreSQL for relational data, S3-compatible object storage for media.
5. **Notification Layer** — WhatsApp deep links (Phase 1), webhook/Cloud API (Phase 2+).

### Core Domains
- **Catalog** — billboards, design services, marketing services, categories.
- **Inventory & Availability** — calendar/slots for standard boards, daily minutes pool for LED.
- **Bookings** — leads + confirmed bookings, pricing, conflicts.
- **Marketing Surface** — sponsored ads slider, featured items, ratings.
- **Configuration** — settings, social links, WhatsApp number, slider speed.
- **Identity & Access** — admins, roles, permissions, optional end-user accounts.

---

## 2. Admin Dashboard Structure

### 2.1 Sidebar (Top → Bottom)

1. **Dashboard** (home)
2. **Billboards**
   - All Billboards
   - Featured Billboards
   - Categories / Types (LED, Regular, Bridge, Mall, Video)
   - Cities & Districts
   - Sizes (8x16, 6x12, 8x10, …)
   - Availability Calendar
3. **Bookings**
   - All Bookings
   - Standard Bookings
   - LED / Video Bookings
   - Pending / Confirmed / Cancelled
4. **Sponsored Ads**
   - Active Slider
   - Schedule / Ordering
   - Slider Settings (speed, autoplay)
5. **Design Services** (Designs & Creativity)
   - Items
   - Categories (Social Media, Motion, Video, Branding)
6. **Marketing Services**
   - Items (Facebook, TikTok, Snapchat, Instagram, Google Maps Ads)
   - Platforms
7. **Reviews & Ratings**
8. **Media Library**
9. **Users** (optional / future)
10. **Admins & Roles**
11. **Settings**
    - General (logo, app name, theme accents)
    - WhatsApp (number `967774786786`, template messages)
    - Social Links (FAB destinations)
    - Currency & Pricing rules
    - Booking rules (min days, advance booking)
    - LED rules (durations 10s/15s/30s, daily minutes pool)
12. **Audit Log**

### 2.2 Dashboard Home Widgets

- **KPI Cards:** Total Billboards, Available Now, Booked, Under Maintenance, Total Bookings (today / week / month), Revenue (calculated), Active Sponsored Ads.
- **Charts:**
  - Bookings per month (line)
  - Revenue per city (bar)
  - Billboard type distribution (donut)
  - Top 5 booked billboards (table)
- **Lists:**
  - Latest 10 booking leads
  - Expiring availability (boards becoming free in N days)
  - Low daily-minutes alerts (LED)
- **Quick Actions:** Add Billboard, Add Sponsored Ad, Add Service, Open Settings.

### 2.3 Management Page Pattern (reusable)

Every entity page follows:
- Filters bar (search, status, city, type, date range)
- Bulk actions (publish, hide, feature, delete)
- Sortable, paginated table
- Side drawer or modal for create/edit
- Detail page with tabs: **Overview / Media / Availability / Bookings / Reviews / Audit**

### 2.4 Admin Actions per Entity

| Entity | Actions |
|---|---|
| Billboard | Create, Edit, Duplicate, Toggle Visibility, Toggle Featured, Set Featured Priority, Set Rating Override, Upload Media, Edit Availability, Archive |
| Booking | View, Confirm, Cancel, Mark Paid, Mark Completed, Add Note, Resend WhatsApp |
| Sponsored Ad | Create, Edit, Reorder (drag), Toggle Active, Schedule Start/End, Set Link Type, Upload Image/Video |
| Service (Design/Marketing) | Create, Edit, Set Price, Toggle Visibility, Set Category, Reorder |
| Category | Create, Edit, Reorder, Toggle Visibility |
| City / District | Create, Edit, Toggle Visibility |
| Setting | Edit value, Reset to default |
| Admin | Invite, Assign Role, Disable, Reset Password |

### 2.5 Permissions (RBAC)

Roles:
- **Super Admin** — everything.
- **Manager** — catalog + bookings + sponsored + services, no admins/settings.
- **Sales Agent** — bookings only (view/confirm/cancel).
- **Content Editor** — catalog + media, no bookings/finance.
- **Viewer** — read-only dashboard.

Permissions are granular (e.g. `billboards.create`, `billboards.feature`, `bookings.confirm`, `settings.update`).

---

## 3. Database Architecture

Naming: snake_case tables, plural; foreign keys `*_id`; timestamps on every table; soft deletes (`deleted_at`) on catalog and bookings.

### 3.1 Entity Map

```
cities ─< districts
cities ─< billboards >─ billboard_types
districts ─< billboards
billboards ─< billboard_media
billboards ─< billboard_availability
billboards ─< bookings
billboards ─< reviews
bookings ─< booking_items (for LED slot breakdown)
sponsored_ads (standalone, ordered)
service_categories ─< services
services ─< service_media
services ─< bookings (polymorphic: bookable)
users ─< bookings (optional)
admins ─< roles ─< permissions (pivot)
settings (key/value)
social_links
audit_logs
```

### 3.2 Tables & Key Fields

#### `cities`
- `id`, `name_ar`, `name_en`, `slug`, `sort_order`, `is_visible`, timestamps

#### `districts`
- `id`, `city_id` (FK), `name_ar`, `name_en`, `is_visible`, timestamps

#### `billboard_types`
- `id`, `key` (`led`, `regular`, `bridge`, `mall`, `video`), `name_ar`, `name_en`, `supports_video` (bool), `sort_order`, `is_visible`

#### `billboard_sizes`
- `id`, `label` (`8x16`, `6x12`, …), `width_m`, `height_m`, `sort_order`

#### `billboards`
Core inventory record.
| Field | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `code` | char(5) unique | 5-digit public code |
| `title_ar` / `title_en` | string | |
| `slug` | string unique | |
| `city_id` | FK cities | |
| `district_id` | FK districts | nullable |
| `street` | string | free text |
| `type_id` | FK billboard_types | |
| `size_id` | FK billboard_sizes | |
| `price_per_day` | decimal(12,2) | standard boards |
| `price_per_minute` | decimal(12,2) | LED/video |
| `currency` | char(3) | default `YER` / `SAR` |
| `rating` | decimal(2,1) | cached avg |
| `rating_override` | decimal(2,1) | admin override |
| `reviews_count` | unsigned int | cached |
| `featured` | bool | manual toggle |
| `featured_priority` | unsigned int | lower = earlier |
| `auto_feature_5_star` | bool | derived rule |
| `visibility` | enum: `public`, `hidden`, `draft` | |
| `status` | enum: `available`, `booked`, `coming_soon`, `maintenance` | |
| `inventory_quantity` | unsigned int | duplicate units |
| `daily_minutes_capacity` | unsigned int | LED only |
| `supported_durations` | json | e.g. `[10,15,30]` seconds |
| `video_supported` | bool | |
| `latitude` / `longitude` | decimal | |
| `description_ar` / `description_en` | text | |
| `cover_media_id` | FK billboard_media | nullable |
| `created_by` | FK admins | |
| timestamps + `deleted_at` | | |

#### `billboard_media`
- `id`, `billboard_id` (FK), `type` (`image`/`video`), `url`, `thumbnail_url`, `sort_order`, `is_cover` (bool), `duration_seconds` (nullable), timestamps

#### `billboard_availability`
Used for **standard boards** (date-range blocking).
- `id`, `billboard_id` (FK), `date_from`, `date_to`, `reason` (`booking`/`maintenance`/`hold`), `booking_id` (FK nullable), timestamps
- Unique-ish constraint via application logic; conflicts checked on insert.

#### `led_daily_usage` (LED only, minutes pool)
- `id`, `billboard_id` (FK), `date`, `minutes_used`, timestamps
- One row per (billboard, date). Used to compute `remaining_minutes = daily_minutes_capacity - minutes_used`.

#### `bookings`
| Field | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `code` | char(5) unique | public reference |
| `bookable_type` / `bookable_id` | morph | billboard OR service |
| `customer_name` / `customer_phone` / `customer_email` | string | |
| `customer_user_id` | FK users | nullable |
| `mode` | enum: `standard`, `led` | |
| `date_from` / `date_to` | date | standard mode |
| `total_days` | unsigned int | standard mode |
| `total_minutes` | unsigned int | LED mode (across the campaign) |
| `daily_minutes` | unsigned int | LED mode |
| `spot_duration_seconds` | unsigned int | 10/15/30 |
| `subtotal` / `discount` / `total` | decimal(12,2) | |
| `currency` | char(3) | |
| `status` | enum: `lead`, `pending`, `confirmed`, `cancelled`, `completed` | |
| `source` | enum: `whatsapp`, `admin`, `web` | |
| `whatsapp_message` | text | auto-generated payload |
| `notes` | text | |
| `confirmed_at` / `cancelled_at` / `completed_at` | timestamp | |
| `created_by` | FK admins | nullable |
| timestamps + `deleted_at` | | |

#### `booking_items` (LED breakdown — optional but recommended)
- `id`, `booking_id` (FK), `date`, `minutes`, `spot_duration_seconds`, `unit_price`, `line_total`

#### `services` (Designs & Marketing — unified)
- `id`, `code` (char 5 unique), `category_id` (FK), `kind` (`design`/`marketing`), `title_ar`/`title_en`, `description_ar`/`description_en`, `starting_price`, `currency`, `rating`, `reviews_count`, `cover_url`, `platform_key` (FB/TikTok/Snap/IG/GMaps), `featured` (bool), `sort_order`, `visibility`, timestamps + `deleted_at`

#### `service_categories`
- `id`, `kind` (`design`/`marketing`), `name_ar`/`name_en`, `icon`, `sort_order`, `is_visible`

#### `service_media`
- `id`, `service_id` (FK), `type`, `url`, `thumbnail_url`, `sort_order`

#### `sponsored_ads`
- `id`, `title_ar`/`title_en`, `subtitle_ar`/`subtitle_en`, `media_type` (`image`/`video`), `media_url`, `thumbnail_url`, `link_type` (`internal`/`external`/`whatsapp`/`call`), `link_value`, `cta_label_ar`/`cta_label_en`, `sort_order`, `is_active`, `starts_at`, `ends_at`, timestamps

#### `slider_settings` (1 row or stored under `settings`)
- `autoplay`, `interval_ms`, `show_dots`, `loop`, `pause_on_hover`

#### `reviews`
- `id`, `reviewable_type`/`reviewable_id` (morph), `user_id` (nullable), `name`, `rating` (1–5), `comment`, `is_approved`, timestamps

#### `users` (public app accounts — optional/future)
- `id`, `name`, `phone` (unique), `email` (nullable, unique), `password`, `language`, `last_login_at`, timestamps

#### `admins`
- `id`, `name`, `email` (unique), `password`, `avatar_url`, `is_active`, `last_login_at`, timestamps

#### `roles`, `permissions`, `role_permissions`, `admin_roles`
Standard RBAC pivots.

#### `settings`
Key/value store: `key` (unique), `value` (json), `group`, `is_public`.
Examples: `whatsapp.number = "967774786786"`, `whatsapp.template.booking_standard = "..."`, `app.currency = "YER"`, `featured.auto_5_star = true`, `slider.interval_ms = 4000`.

#### `social_links`
- `id`, `platform` (`whatsapp`/`instagram`/`tiktok`/`facebook`/`x`/`youtube`/`phone`), `url`, `icon`, `sort_order`, `is_visible`

#### `audit_logs`
- `id`, `admin_id`, `action`, `auditable_type`/`auditable_id`, `before` (json), `after` (json), `ip`, `user_agent`, timestamps

---

## 4. Relationships (Eloquent-style)

```
City  hasMany Districts
City  hasMany Billboards
District belongsTo City, hasMany Billboards
BillboardType hasMany Billboards
BillboardSize hasMany Billboards
Billboard belongsTo City, District, Type, Size
Billboard hasMany Media, Availability, Bookings (morphMany), Reviews (morphMany)
Billboard hasOne CoverMedia
Service belongsTo ServiceCategory
Service hasMany Media, Bookings (morphMany), Reviews (morphMany)
Booking morphTo bookable (Billboard | Service)
Booking belongsTo User (nullable), Admin (createdBy)
Booking hasMany BookingItems
SponsoredAd standalone (ordered)
Admin belongsToMany Roles; Role belongsToMany Permissions
Setting standalone
SocialLink standalone
Review morphTo reviewable
```

---

## 5. Booking Logic

### 5.1 Standard Billboard Flow

1. User selects a billboard → opens **BookingSheet**.
2. Picks **date range** (or N days).
3. System computes `total_days = date_to - date_from + 1`, `total = total_days * price_per_day * inventory_quantity_selected`.
4. **Conflict check** against `billboard_availability` where reason in (`booking`,`maintenance`,`hold`).
5. On submit:
   - Create `bookings` row with `status = lead`, `source = whatsapp`.
   - Generate WhatsApp message via template `whatsapp.template.booking_standard`.
   - Deep-link to `wa.me/967774786786?text=…`.
6. Admin confirms → status `confirmed` → insert `billboard_availability` rows blocking the range.

### 5.2 LED / Video Billboard Flow

1. User picks **spot duration** (10s / 15s / 30s) from `supported_durations`.
2. Picks **daily minutes** to display (e.g. 5 min/day).
3. Picks **date range**.
4. Total minutes = `daily_minutes * total_days`.
5. Price = `total_minutes * price_per_minute` (or tiered, see Settings).
6. **Capacity check** for each date: `remaining = daily_minutes_capacity - led_daily_usage.minutes_used >= daily_minutes`.
7. On submit:
   - Create `bookings` (mode=`led`) + `booking_items` per date.
   - WhatsApp message sent.
8. On confirm: increment `led_daily_usage.minutes_used` for each date.

### 5.3 Statuses

`lead → pending → confirmed → completed`
`* → cancelled` (any non-completed)

### 5.4 Pricing Rules (configurable)

- Tier discounts (e.g. >7 days = -5%, >30 days = -10%)
- LED bulk minutes discounts
- Currency conversion (single base currency per deployment)
- Tax / VAT field (optional, off by default)

### 5.5 Conflict Strategy

- DB-level: composite index on `(billboard_id, date_from, date_to)`.
- App-level: transactional check + insert.
- Holds: temporary `reason=hold` rows expire after N minutes (cron cleanup).

---

## 6. Featured & Visibility Logic

A billboard appears in the **Featured** rail if any of:
- `featured = true` AND `visibility = public` AND `status != maintenance`, OR
- `auto_feature_5_star = true` AND `rating >= 5.0` AND `visibility = public`.

Ordering: `featured_priority ASC`, then `rating DESC`, then `created_at DESC`.

Sponsored slider ordering: `sort_order ASC`, filtered by `is_active = true` and `starts_at <= now <= ends_at` (when set).

---

## 7. Media System

- **Storage:** S3-compatible (`disks.s3`), public read; thumbnails generated on upload.
- **Image pipeline:** original + `thumb` (400px) + `medium` (1080px).
- **Video pipeline:** original + `poster.jpg` (first frame) + `duration_seconds`.
- **Polymorphic media** could be used (`media` table with `mediable_type/id`), but starting with `billboard_media` + `service_media` is simpler and indexable. Promote to polymorphic later if Stories/Banners are added.
- **Upload endpoints:** signed URLs from admin → direct-to-S3 upload → callback to persist row.

---

## 8. API Planning (REST)

### 8.1 Conventions

- Base: `/api/v1`
- JSON, snake_case fields, ISO-8601 dates.
- Pagination: cursor-based (`?cursor=…&per_page=20`), with offset fallback (`?page=1`).
- Filtering: `filter[city_id]=3&filter[type]=led&filter[size]=8x16`.
- Sorting: `sort=-rating,price_per_day`.
- Search: `q=...`.
- Response envelope:
  ```json
  { "data": [...], "meta": { "next_cursor": "...", "total": 123 }, "links": {...} }
  ```
- Errors: RFC-7807 (`type`, `title`, `status`, `detail`, `errors`).
- Auth: `Authorization: Bearer <token>` for admin; mobile app uses public endpoints (no auth) for catalog; future user endpoints use Sanctum.

### 8.2 Public Endpoints (Mobile App)

```
GET  /api/v1/home                        → greeting payload, sponsored ads, featured, services preview
GET  /api/v1/sponsored-ads
GET  /api/v1/billboards                  ?filter[...]&sort=&q=&cursor=
GET  /api/v1/billboards/{code}
GET  /api/v1/billboards/{code}/availability?from=&to=
GET  /api/v1/cities
GET  /api/v1/districts?city_id=
GET  /api/v1/billboard-types
GET  /api/v1/sizes
GET  /api/v1/services?kind=design|marketing
GET  /api/v1/services/{code}
POST /api/v1/bookings                    (creates lead, returns WhatsApp URL)
GET  /api/v1/settings/public             (whatsapp number, slider settings, social links)
GET  /api/v1/social-links
```

### 8.3 Admin Endpoints

```
/api/v1/admin/dashboard
/api/v1/admin/billboards               CRUD + /feature, /unfeature, /reorder, /media
/api/v1/admin/billboards/{id}/availability
/api/v1/admin/bookings                 CRUD + /confirm, /cancel, /complete
/api/v1/admin/sponsored-ads            CRUD + /reorder
/api/v1/admin/services                 CRUD + /reorder
/api/v1/admin/categories               CRUD
/api/v1/admin/cities                   CRUD
/api/v1/admin/districts                CRUD
/api/v1/admin/reviews                  /approve, /reject, /delete
/api/v1/admin/settings                 GET/PUT (group)
/api/v1/admin/social-links             CRUD + /reorder
/api/v1/admin/admins                   CRUD + roles
/api/v1/admin/audit-logs
/api/v1/admin/media/sign-upload
```

### 8.4 Resources / Transformers

Use Laravel API Resources. Examples:
- `BillboardResource` (list vs detail variants)
- `BillboardCardResource` (mobile-optimized)
- `BookingResource` (admin) / `BookingPublicResource` (mobile)
- `SponsoredAdResource`
- `ServiceResource`
- `SettingsPublicResource`

---

## 9. Public 5-Digit Codes

- `code` is a public, human-friendly identifier for billboards, services, and bookings.
- Generated via a `generateCode($table)` helper: random 5-digit, uniqueness check, retry.
- Copy-code button is already on the frontend; backend just needs to expose it on every entity.

---

## 10. Settings & WhatsApp

`settings` is a flat key/value table. Suggested keys:

```
whatsapp.number              = "967774786786"
whatsapp.template.standard   = "مرحبا، أود حجز لوحة {code} في {city} من {from} إلى {to} ..."
whatsapp.template.led        = "مرحبا، أود حجز لوحة LED {code} - مدة الإعلان {duration}s ..."
slider.autoplay              = true
slider.interval_ms           = 4000
slider.show_dots             = true
featured.auto_5_star         = true
booking.min_days             = 1
booking.max_advance_days     = 365
led.allowed_durations        = [10,15,30]
led.default_daily_minutes    = 5
currency.code                = "YER"
app.support_phone            = "+967774786786"
```

Admin edits these from the **Settings** page; mobile app reads via `/settings/public`.

---

## 11. Audit & Observability

- Every admin write logged in `audit_logs`.
- `created_by` / `updated_by` columns on key entities.
- Application logs via Laravel + daily rotation.
- Metrics: bookings/day, sponsored impressions (future), API latency.
- Health endpoint `/api/v1/health`.

---

## 12. Future Scalability

- **Polymorphic media table** when more entities (stories, banners) appear.
- **Search** — migrate `q` to Meilisearch/Typesense (Arabic tokenization).
- **Geo** — PostGIS or MySQL spatial for radius search (`?near=lat,lng&radius_km=5`).
- **Caching** — Redis for `home`, `sponsored-ads`, `settings.public`.
- **Queues** — image/video processing, WhatsApp Cloud API messages, daily availability rollover.
- **Multi-tenant** — add `tenant_id` if Ruya later resells the platform to agencies.
- **Localization** — already accounted for via `*_ar`/`*_en` columns; can later move to `translations` table.
- **Payments** — add `payments` table linked to `bookings` when online checkout is introduced (Tap/HyperPay/Tamara).
- **Notifications** — `notifications` table + WhatsApp Cloud API + SMS fallback.
- **Analytics** — event table for catalog views, slider clicks, booking funnel.

---

## 13. Admin Flow Examples

**Adding a Billboard**
Admin → Billboards → New → fills form (city, district, type, size, price) → uploads media → toggles featured + priority → publishes (`visibility=public`). Code is auto-generated.

**Handling a Booking Lead**
Booking arrives via `POST /bookings` (status=lead) → appears in Dashboard "Latest leads" → Sales Agent opens → calls customer → marks `confirmed` → availability rows inserted → optionally marks `paid`.

**Rotating Sponsored Ads**
Admin → Sponsored Ads → drag-reorder → toggles `is_active` → sets `starts_at`/`ends_at` → mobile slider updates on next fetch.

**Auto-featuring 5-star billboards**
Setting `featured.auto_5_star=true` → list endpoint unions `featured=true` with `rating>=5`, sorted by `featured_priority` then `rating`.

---

## 14. Deployment Notes (for later phases)

- Laravel 11 + PHP 8.3
- MySQL 8 or PostgreSQL 15
- Redis 7 (cache + queue)
- S3 / MinIO for media
- Nginx + PHP-FPM
- Horizon for queues, Telescope (staging only) for debugging
- CI: lint + unit/feature tests + migration check on PR

---

**End of Phase 2 document.** Next phase: scaffold Laravel project, generate migrations from this schema, then build admin dashboard UI.
