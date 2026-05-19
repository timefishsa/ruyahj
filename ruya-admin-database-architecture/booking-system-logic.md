# Booking System Logic

Two booking flavors share one table (`bookings`) but follow different availability and pricing rules.

---

## 1. Booking Types

| Type | Source entity | Inventory model | Pricing |
|---|---|---|---|
| `standard` | Billboard (`type=standard`) | Day-based; one row per booked day in `billboard_availability` | `base_price × days × multipliers` |
| `led_video` | Billboard (`type=led_video`) | Minutes-based; one row per (billboard,date) in `led_daily_usage` aggregating minutes_sold | `spot_unit_price × plays_per_day × days × multipliers` |
| `service` | Service | None (no calendar conflict) | Fixed / starting_from / quote |

---

## 2. Booking Lifecycle (State Machine)

```
            ┌────────────────────────┐
   create → │ pending                │
            └─────┬──────────┬───────┘
                  │          │
        admin confirm     admin reject
                  │          │
                  ▼          ▼
            ┌─────────┐  ┌──────────┐
            │confirmed│  │ rejected │ (terminal)
            └────┬────┘  └──────────┘
   on start_date │
                 ▼
            ┌─────────────┐
            │ in_progress │
            └────┬────────┘
   on end_date  │
                 ▼
            ┌────────────┐
            │ completed  │ (terminal)
            └────────────┘

   Any non-terminal state can transition → cancelled (terminal)
```

Triggers:
- `confirmed` releases the customer-facing booking code, freezes price, writes availability rows.
- `cancelled` / `rejected` releases availability rows immediately.
- `in_progress` and `completed` are scheduled jobs (daily at 00:05).

---

## 3. Standard Booking Flow

### Inputs from mobile app
```json
{
  "billboard_code": "10234",
  "start_date": "2026-06-01",
  "end_date":   "2026-06-10",
  "customer_name": "محمد علي",
  "customer_phone": "+967777123456",
  "notes": "تركيب يوم 1 يونيو"
}
```

### Server-side steps
1. **Resolve billboard** by `code`. Must be `visibility=public`, `status in (available, coming_soon)`, type `standard`.
2. **Validate dates**:
   - `start_date >= today + booking.advance_notice_hours`
   - `end_date >= start_date`
   - `total_days = end_date - start_date + 1`
   - `booking.min_days_standard <= total_days <= booking.max_days_standard`
3. **Check conflicts** in `billboard_availability`:
   ```sql
   SELECT date FROM billboard_availability
   WHERE billboard_id = ?
     AND date BETWEEN ? AND ?
     AND status IN ('booked','blackout','maintenance')
   ```
   If any rows returned and `booking.allow_overlapping = false` → reject with `409 Conflict` listing conflicting dates.
4. **Calculate price** (see §5).
5. **Persist** booking row with status `pending`, then bulk-insert `billboard_availability` rows for each day with `status=booked` and `booking_id=null` (held). Availability rows are written but counted as "soft holds" until `confirmed`.
6. **Generate WhatsApp message** and return deep link.

### Confirmation (admin)
- Updates booking status to `confirmed`.
- Updates the held availability rows to set `booking_id=this`.
- Sends customer WhatsApp confirmation via business template.

### Cancellation
- Deletes (or sets status `cancelled`) the corresponding `billboard_availability` rows.
- Frees the slot for other customers immediately.

---

## 4. LED / Video Booking Flow

### Inputs
```json
{
  "billboard_code": "10456",
  "start_date": "2026-06-01",
  "end_date":   "2026-06-15",
  "spot_duration_seconds": 15,
  "daily_play_count": 40,
  "customer_name": "...",
  "customer_phone": "..."
}
```

### Validation
1. Billboard must be `type=led_video` and `video_supported=true`.
2. `spot_duration_seconds ∈ booking.led.spot_durations` (default `[10, 15, 30]`).
3. `daily_play_count >= 1`.
4. Compute `daily_minutes = ceil(spot_duration_seconds * daily_play_count / 60)`.
5. For each date in range, ensure `led_daily_usage.minutes_sold + daily_minutes <= billboard.available_daily_minutes`. If any date over-capacity → `409 Conflict` with the offending dates and their remaining minutes.

### Pricing
LED billboards expose `led_spot_pricing` in `pricing_tiers` or directly on the billboard (`meta.led_pricing`):
```json
{
  "10": { "price_per_play": 50 },
  "15": { "price_per_play": 75 },
  "30": { "price_per_play": 140 }
}
```

`line_total_per_day = price_per_play(duration) × daily_play_count`
`subtotal = line_total_per_day × total_days × city_multiplier × season_multiplier`

### Persistence
- One `booking` row (`type=led_video`).
- One `booking_item` row (`item_type=led_spot`) with duration, plays/day, daily_minutes, total_days, line_total.
- For each date in the range, upsert into `led_daily_usage`:
  ```sql
  INSERT INTO led_daily_usage (billboard_id, date, minutes_sold, minutes_capacity)
  VALUES (?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE minutes_sold = minutes_sold + VALUES(minutes_sold)
  ```
- On cancellation, decrement `minutes_sold` for those dates (clamped at 0).

### Remaining display minutes (read API)
```
GET /api/v1/billboards/{code}/availability?from=2026-06-01&to=2026-06-30

{
  "billboard_code": "10456",
  "type": "led_video",
  "daily_capacity": 720,
  "days": [
    { "date": "2026-06-01", "minutes_sold": 180, "minutes_remaining": 540 },
    { "date": "2026-06-02", "minutes_sold": 0,   "minutes_remaining": 720 },
    ...
  ]
}
```

---

## 5. Pricing Calculation (shared)

```
subtotal      = base * units * tier_multiplier * city_multiplier * season_multiplier
discount      = subtotal * discount_percent   (admin only)
tax           = (subtotal - discount) * tax_rate   (default 0 in MVP)
total_price   = subtotal - discount + tax
```

Where `units` is:
- standard: `total_days`
- led_video: `daily_play_count × total_days`
- service: fixed quantity (usually 1)

`season_multiplier` examples (configurable in `settings.booking.season_multipliers`):
- Ramadan: 1.20
- Weekends (Fri-Sat): 1.10
- Eid week: 1.30

All multipliers are recorded in `booking_items.meta` as a JSON breakdown so the math is auditable later.

---

## 6. Conflict Detection — SQL Reference

### Standard billboard conflict check
```sql
SELECT date
FROM billboard_availability
WHERE billboard_id = :id
  AND status IN ('booked','blackout','maintenance')
  AND date BETWEEN :start AND :end
LIMIT 100;
```

### LED billboard capacity check
```sql
SELECT date,
       (SELECT available_daily_minutes FROM billboards WHERE id = :id) AS capacity,
       COALESCE(minutes_sold, 0) AS sold
FROM (
   SELECT DATE_ADD(:start, INTERVAL seq.n DAY) AS date
   FROM (/* numbers table or recursive CTE */) seq
   WHERE DATE_ADD(:start, INTERVAL seq.n DAY) <= :end
) d
LEFT JOIN led_daily_usage u
  ON u.billboard_id = :id AND u.date = d.date
HAVING sold + :requested_minutes > capacity;
```

In Laravel, this lives in a `BookingAvailabilityService::checkConflict(...)`.

---

## 7. WhatsApp Hand-off

After persistence (status `pending`), the API returns a `whatsapp_url`:

```
https://wa.me/967774786786?text=<URL-encoded message>
```

Default template (Arabic):

```
السلام عليكم ورحمة الله
رقم الحجز: {booking_code}
نوع الحجز: {type_label}
اللوحة: {billboard_title} (كود {billboard_code})
المدينة: {city_name}
{type_specific_lines}
الإجمالي: {total_price} ريال
الاسم: {customer_name}
الجوال: {customer_phone}
```

`type_specific_lines` is generated by the booking type:
- standard: `من {start_date} إلى {end_date} ({total_days} يوم)`
- led_video: `من {start_date} إلى {end_date} - {daily_play_count} تشغيلة/يوم × {spot_duration_seconds} ثانية`
- service: `الخدمة: {service_title}`

The exact templates are stored in `settings` (group=`whatsapp`) so admins can edit without a code deploy.

---

## 8. Background Jobs

| Job | Schedule | Purpose |
|---|---|---|
| `ConfirmedBookingsToInProgress` | daily 00:05 | move bookings whose `start_date <= today` from `confirmed` to `in_progress` |
| `InProgressBookingsToCompleted` | daily 00:10 | move bookings whose `end_date < today` from `in_progress` to `completed` |
| `RecalculateRatings` | hourly | recompute `rating_avg`, `rating_count` per entity from approved reviews |
| `AutoFeatureFiveStar` | daily 02:00 | set `featured=true` for billboards with `rating_avg >= 4.8` and `rating_count >= 10` |
| `ExpireSponsoredAds` | every 5 min | flip `active=false` after `ends_at` |
| `PruneAuditLogs` | weekly | archive entries older than 12 months |

---

## 9. Edge Cases & Rules

- **Same-day booking** is allowed if `now + booking.advance_notice_hours <= start_date_at(00:00)`.
- **Blackouts** (admin-set) take precedence over bookings — admins cannot book over an existing blackout without first removing it.
- **Maintenance windows** behave like blackouts.
- **Soft holds**: `pending` bookings reserve availability for `booking.pending_hold_hours` (default 24); a scheduled job auto-cancels stale pendings.
- **Multi-face billboards** (`face_count > 1`): treated as separate inventory slots; conflict check uses `inventory_quantity` as the cap per date.
- **Refunds**: out of MVP scope, but a `payment_status=refunded` value is reserved.
