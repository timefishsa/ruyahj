# Admin Dashboard Structure

Production-ready admin panel for Ruya. Recommended stack: **Filament 3** (fastest path) or **Inertia + Vue 3** if the team prefers full custom UI. Either way, the structure below is identical.

---

## 1. Sidebar Navigation

```
DASHBOARD
  └─ Overview                       (/admin)

CONTENT
  └─ Billboards                     (/admin/billboards)
       ├─ All Billboards
       ├─ Standard Billboards
       ├─ LED / Video Billboards
       ├─ Featured Manager
       └─ Trash
  └─ Cities & Districts             (/admin/locations)
       ├─ Cities
       └─ Districts / Streets
  └─ Services                       (/admin/services)
       ├─ Design Services
       ├─ Marketing Services
       └─ Service Categories
  └─ Sponsored Ads                  (/admin/sponsored-ads)
       ├─ Active Slider
       ├─ All Ads
       └─ Slider Settings

BOOKINGS
  └─ All Bookings                   (/admin/bookings)
  └─ Standard Bookings              (/admin/bookings?type=standard)
  └─ LED Bookings                   (/admin/bookings?type=led_video)
  └─ Pending Confirmation           (/admin/bookings?status=pending)
  └─ Calendar View                  (/admin/bookings/calendar)
  └─ LED Daily Usage                (/admin/bookings/led-usage)

CUSTOMERS
  └─ Users                          (/admin/users)
  └─ Reviews & Ratings              (/admin/reviews)

MARKETING
  └─ Featured Manager               (/admin/featured)
  └─ Banners & Promotions           (/admin/promotions)

SYSTEM
  └─ Admins & Roles                 (/admin/admins)
       ├─ Admin Users
       ├─ Roles
       └─ Permissions
  └─ Settings                       (/admin/settings)
       ├─ General
       ├─ WhatsApp
       ├─ Social Links
       ├─ Booking Rules
       ├─ Pricing Tiers
       ├─ Media / Storage
       └─ App Versions
  └─ Audit Log                      (/admin/audit-log)
```

---

## 2. Dashboard Overview Page (`/admin`)

### KPI cards (top row)
| Card | Source |
|---|---|
| Total Billboards | `count(billboards) where visibility=public` |
| Available Today | `billboards` minus `bookings` overlapping today, status `confirmed` |
| Active LED Spots Today | `led_daily_usage.today` rows |
| Bookings This Month | `count(bookings where created_at this month)` |
| Pending Bookings | `count(bookings where status=pending)` |
| Revenue (MTD) | `sum(bookings.total_price where status in confirmed,completed)` |
| Avg Rating | `avg(reviews.rating where status=approved)` |
| Active Sponsored Ads | `count(sponsored_ads where active=true and within schedule)` |

### Widgets
1. **Bookings trend** — line chart, last 30 days, split by `standard` vs `led_video`.
2. **Revenue by city** — horizontal bar chart.
3. **Top 5 booked billboards** — table with code, title, bookings count, revenue.
4. **Recent bookings** — last 10 with status badge and quick actions (Confirm, Reject, Open WhatsApp).
5. **Recent reviews** — last 5, with approve/reject inline.
6. **System health** — pending media transcodes, failed jobs, storage usage.

### Filters (overview-wide)
- Date range (7d / 30d / 90d / custom)
- City
- Billboard type

---

## 3. Management Pages — Common Pattern

Every list page follows the same UX:

```
┌───────────────────────────────────────────────────────────┐
│  Title              [+ Create]  [Export CSV]  [Bulk ▾]    │
├───────────────────────────────────────────────────────────┤
│  Search ____________________   Filters: [City ▾][Type ▾]  │
│  Active chips: [Sana'a x] [LED x]   (clear all)            │
├───────────────────────────────────────────────────────────┤
│  ☐ Code   Title              City      Price  Status  ⋮   │
│  ☐ 10234  جسر الستين الجنوبي   صنعاء   12,000  Active  ⋮  │
│  ...                                                      │
├───────────────────────────────────────────────────────────┤
│  Showing 1–25 of 312        ◀  1  2  3 ... 13  ▶          │
└───────────────────────────────────────────────────────────┘
```

Reusable elements: search, multi-filter, sort, column toggle, bulk actions (delete, activate, deactivate, feature, export), per-row context menu, drawer or dedicated edit page.

---

## 4. Billboards Management

### List columns
`☐` | thumbnail | code | title | city · district | type | size | price | rating | featured (star) | visibility (eye) | status badge | actions

### Filters
- City (multi)
- District (multi, cascades from city)
- Type: `standard`, `led_video`
- Size (predefined chips)
- Price range (slider)
- Rating range
- Status: `available`, `coming_soon`, `reserved`, `maintenance`
- Featured: yes / no
- Visibility: public / hidden / draft

### Bulk actions
Activate, Deactivate, Feature, Unfeature, Change city, Export CSV, Soft delete.

### Create / Edit form (tabs)
1. **Basics** — title, code (auto-generate), type, city, district, street, size, GPS, description.
2. **Pricing** — base price, currency, pricing tier, LED per-spot pricing (10s/15s/30s) if type is `led_video`, weekend multiplier, ramadan multiplier.
3. **Inventory & Availability** — inventory_quantity, available_daily_minutes (LED), display_hours_start/end, blackout dates.
4. **Media** — drag-drop image/video gallery, cover selection, alt text.
5. **Visibility & Featured** — visibility, featured toggle, featured_priority (1–100), featured_start_at, featured_end_at.
6. **SEO & Meta** — slug, meta_title, meta_description.
7. **Activity** — audit log filtered to this billboard.

### Row actions
View public page • Edit • Duplicate • Toggle featured • Toggle visibility • Send WhatsApp test message • View bookings • Soft delete.

---

## 5. Featured Manager (`/admin/featured`)

A drag-and-drop reorderable list per entity type (Billboards, Services, Sponsored Ads). Shows current featured items with their `featured_priority`. Reordering updates priorities in bulk. Includes:
- "Auto-feature 5-star billboards" toggle.
- Schedule (featured_start_at / featured_end_at) per row.
- Preview button that opens the mobile view.

---

## 6. Sponsored Ads Manager

### List
Thumbnail · code · title · media type (image/video) · link type · position · active window · status · actions.

### Create / Edit
- Title, subtitle, public code.
- Media: image or video (one of).
- Link type: `internal`, `external`, `whatsapp`, `call`.
- Link target: route name / URL / phone.
- Schedule: `starts_at`, `ends_at`.
- Position: integer (drag to reorder).
- Active toggle.

### Slider Settings (sub-page)
- Autoplay speed (ms) — default 4500.
- Loop (bool).
- Show dots (bool).
- Pause on interaction (bool).
- Max items shown.

---

## 7. Services Management

Two list pages share the same template:

**Design Services** and **Marketing Services**. Columns: thumbnail · code · title · category · starting price · rating · featured · visibility · actions.

### Create / Edit
- Title, description, category, icon/cover image, gallery.
- Pricing model: `fixed`, `starting_from`, `quote_only`.
- Base price, optional packages (Basic / Pro / Enterprise) with bullet features.
- Delivery time (days).
- Visibility, featured, priority.
- Linked platform (for marketing services: facebook / tiktok / snapchat / instagram / google_maps).

### Service Categories
Simple CRUD: name_ar, name_en, icon, slug, ordering.

---

## 8. Cities & Districts

- Cities list: name_ar, name_en, slug, country (default YE), active, billboards count.
- Districts list: name, city, type (`street`, `district`, `bridge`, `intersection`, `mall`), active.

Map view (optional): pin all billboards using lat/lng.

---

## 9. Bookings Management

### List columns
booking_code · customer · billboard/service · type · dates · total · status · created_at · actions.

### Status pipeline
`pending` → `confirmed` → `in_progress` → `completed` | (any) → `cancelled` | `rejected`

### Filters
Status, type, billboard, customer phone, date range (created_at OR booking date), city, payment_status.

### Booking detail page
- Customer info (name, phone, WhatsApp link)
- Linked entity (billboard or service) with quick view
- Booking items breakdown
- Price calculation breakdown (base × days, multipliers, discounts, total)
- LED-specific: spots × duration × daily minutes table
- Status timeline (with timestamps & actor)
- WhatsApp message preview & "Resend" button
- Internal notes (admin only)
- Audit log

### Calendar View
Month/week view. Drag to create blackouts. Click a billboard row to see its bookings as bars. Color-coded by status.

### LED Daily Usage View
For LED billboards: table `billboard × date` showing `minutes_sold / available_daily_minutes` with bar visualization, drill-down to underlying bookings.

---

## 10. Reviews & Ratings

List: customer · entity · rating · comment · status · created_at · actions.
Statuses: `pending`, `approved`, `rejected`.
Bulk approve / reject. When approved, recalculates parent entity rating average.

---

## 11. Users (Customers)

List: name · phone · city · total_bookings · total_spent · last_seen · status.
Detail: profile, bookings history, reviews, devices, notes.
Actions: block / unblock, reset password (if web account), send WhatsApp.

---

## 12. Admins & Roles

- **Admin Users** — list of admin accounts, role badges, last login, 2FA status.
- **Roles** — CRUD for roles (Super Admin / Manager / Sales Agent / Content Editor / Viewer).
- **Permissions** — read-only list of all permissions in the system, grouped (`billboards.*`, `bookings.*`, etc.).

See `admin-permissions.md` for full matrix.

---

## 13. Settings

Grouped key/value store, edited via tabs:

### General
- App name (ar/en)
- Logo, favicon
- Primary phone, support email
- Default city
- Default language
- Maintenance mode toggle

### WhatsApp
- `whatsapp.booking_number` — default `967774786786`
- `whatsapp.message_template_standard`
- `whatsapp.message_template_led`
- `whatsapp.message_template_service`
- Auto-include booking code, customer name, total.

### Social Links
List of social profiles (Facebook, Instagram, TikTok, Snapchat, YouTube, X). Each: platform, url, icon, ordering, visible.

### Booking Rules
- `booking.min_days_standard` (default 1)
- `booking.max_days_standard` (default 365)
- `booking.advance_notice_hours` (default 2)
- `booking.allow_overlapping` (default false)
- `booking.weekend_multiplier`
- `booking.ramadan_multiplier`
- `booking.led.spot_durations` (10, 15, 30)
- `booking.led.daily_window` (06:00–23:59)
- `booking.led.default_daily_minutes` (720)

### Pricing Tiers
CRUD: name, multiplier, applies to (billboard type, city).

### Media / Storage
- Disk driver (local / s3)
- Max upload size
- Allowed mime types
- Image variants config
- Video transcoding queue status

### App Versions
- iOS / Android minimum versions
- Force update flag
- What's new message (per platform)

---

## 14. Audit Log

Filterable feed: actor, action (`created` / `updated` / `deleted` / `featured` / `confirmed_booking` / etc.), model + ID, IP, timestamp. Click a row to see field-level diff.

---

## 15. Admin UX Standards

- All destructive actions require a typed confirmation (`type "DELETE" to confirm`).
- All forms have client-side + server-side validation with Arabic error messages.
- All tables: sortable headers, sticky first column on mobile, column visibility toggle, saved-view presets.
- All pages: breadcrumbs, contextual help icon, keyboard shortcuts (`/` focus search, `n` new item, `e` edit).
- Dark mode supported.
- RTL layout for Arabic, LTR for English (admin language toggle in header).
- Every list supports CSV + XLSX export of the current filtered view.
