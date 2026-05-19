# Database Schema

MySQL 8 / MariaDB 10.6+. UTF8MB4. InnoDB. All tables include `created_at`, `updated_at`. Soft-deletable tables additionally include `deleted_at`.

Legend: **PK** primary key · **FK** foreign key · **U** unique · **I** indexed · **N** nullable.

---

## 1. `cities`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| name_ar | varchar(120) | I |
| name_en | varchar(120) | N |
| slug | varchar(140) | U |
| country_code | char(2) | default `YE` |
| latitude | decimal(10,7) | N |
| longitude | decimal(10,7) | N |
| ordering | unsignedInt | default 0 |
| active | boolean | default true |
| created_at / updated_at / deleted_at | timestamps | softDeletes |

## 2. `districts`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| city_id | bigInt | FK→cities, I |
| name_ar | varchar(160) | I |
| name_en | varchar(160) | N |
| slug | varchar(180) | U |
| type | enum | `street`, `district`, `bridge`, `intersection`, `mall`, `roundabout` |
| latitude | decimal(10,7) | N |
| longitude | decimal(10,7) | N |
| active | boolean | default true |
| timestamps | | |

## 3. `billboards`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| code | char(5) | U — public 5-digit code |
| slug | varchar(200) | U |
| title_ar | varchar(200) | |
| title_en | varchar(200) | N |
| description_ar | text | N |
| description_en | text | N |
| city_id | bigInt | FK→cities, I |
| district_id | bigInt | FK→districts, I, N |
| street | varchar(200) | N |
| address | varchar(255) | N |
| latitude | decimal(10,7) | N |
| longitude | decimal(10,7) | N |
| type | enum | `standard`, `led_video` |
| size | varchar(20) | e.g. `8x16`, `6x12` |
| size_width_m | decimal(5,2) | N |
| size_height_m | decimal(5,2) | N |
| face_count | tinyInt | default 1 |
| illuminated | boolean | default false |
| video_supported | boolean | default false |
| base_price | decimal(12,2) | per day (standard) |
| currency | char(3) | default `YER` |
| pricing_tier_id | bigInt | FK→pricing_tiers, N |
| inventory_quantity | unsignedInt | default 1 |
| available_daily_minutes | unsignedSmallInt | LED only, default 720 |
| display_hours_start | time | N |
| display_hours_end | time | N |
| status | enum | `available`, `coming_soon`, `reserved`, `maintenance` |
| visibility | enum | `public`, `hidden`, `draft` |
| featured | boolean | default false, I |
| featured_priority | unsignedInt | default 0 |
| featured_start_at | datetime | N |
| featured_end_at | datetime | N |
| rating_avg | decimal(3,2) | default 0 |
| rating_count | unsignedInt | default 0 |
| views_count | unsignedInt | default 0 |
| bookings_count | unsignedInt | default 0 |
| meta_title | varchar(180) | N |
| meta_description | varchar(255) | N |
| created_by | bigInt | FK→admins, N |
| timestamps | | softDeletes |

**Indexes:** `(visibility, status)`, `(city_id, type)`, `(featured, featured_priority)`, `(code)`, fulltext on `title_ar, description_ar`.

## 4. `billboard_media` (polymorphic via `media`)
We use a polymorphic `media` table (Spatie style) for all attachments. Schema:

### `media`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| model_type | varchar(160) | I |
| model_id | bigInt | I |
| collection | varchar(60) | e.g. `gallery`, `cover`, `video` |
| disk | varchar(40) | |
| path | varchar(255) | |
| filename | varchar(255) | |
| mime_type | varchar(120) | |
| size_bytes | unsignedBigInt | |
| width | unsignedInt | N |
| height | unsignedInt | N |
| duration_seconds | unsignedInt | N (video) |
| variants | json | thumb/card/full URLs |
| alt_text | varchar(255) | N |
| ordering | unsignedInt | default 0 |
| is_cover | boolean | default false |
| timestamps | | |

Composite index on `(model_type, model_id, collection)`.

## 5. `billboard_availability`
Used for **standard** billboards. One row per booked day.
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| billboard_id | bigInt | FK→billboards, I |
| date | date | I |
| booking_id | bigInt | FK→bookings, N |
| status | enum | `booked`, `blackout`, `maintenance` |
| timestamps | | |

**Unique:** `(billboard_id, date)`.

## 6. `led_daily_usage`
Used for **LED/video** billboards.
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| billboard_id | bigInt | FK→billboards, I |
| date | date | I |
| minutes_sold | unsignedSmallInt | default 0 |
| minutes_capacity | unsignedSmallInt | snapshot of `available_daily_minutes` at sale time |
| timestamps | | |

**Unique:** `(billboard_id, date)`. Aggregated from `booking_items`.

## 7. `service_categories`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| group | enum | `design`, `marketing` |
| name_ar | varchar(120) | |
| name_en | varchar(120) | N |
| slug | varchar(140) | U |
| icon | varchar(60) | icon key |
| ordering | unsignedInt | default 0 |
| active | boolean | default true |
| timestamps | | |

## 8. `services`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| code | char(5) | U |
| slug | varchar(200) | U |
| category_id | bigInt | FK→service_categories, I |
| group | enum | `design`, `marketing` — denormalized for fast filter |
| platform | enum | N — `facebook`, `tiktok`, `snapchat`, `instagram`, `google_maps` |
| title_ar | varchar(200) | |
| title_en | varchar(200) | N |
| subtitle_ar | varchar(255) | N |
| description_ar | text | N |
| description_en | text | N |
| pricing_model | enum | `fixed`, `starting_from`, `quote_only` |
| base_price | decimal(12,2) | N |
| currency | char(3) | default `YER` |
| delivery_days | unsignedSmallInt | N |
| packages | json | N — array of {name, price, features[]} |
| features | json | N — bullet list |
| visibility | enum | `public`, `hidden`, `draft` |
| featured | boolean | default false |
| featured_priority | unsignedInt | default 0 |
| rating_avg | decimal(3,2) | default 0 |
| rating_count | unsignedInt | default 0 |
| created_by | bigInt | FK→admins, N |
| timestamps | | softDeletes |

## 9. `sponsored_ads`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| code | char(5) | U |
| title_ar | varchar(200) | |
| title_en | varchar(200) | N |
| subtitle_ar | varchar(255) | N |
| media_type | enum | `image`, `video` |
| media_id | bigInt | FK→media |
| link_type | enum | `internal`, `external`, `whatsapp`, `call`, `none` |
| link_target | varchar(500) | N |
| cta_label_ar | varchar(80) | N |
| starts_at | datetime | N |
| ends_at | datetime | N |
| position | unsignedInt | default 0 |
| active | boolean | default true |
| views_count | unsignedInt | default 0 |
| clicks_count | unsignedInt | default 0 |
| timestamps | | softDeletes |

## 10. `slider_settings` (singleton row or settings JSON)
Stored in `settings` table under key `slider`:
```json
{ "autoplay_ms": 4500, "loop": true, "show_dots": true, "pause_on_interaction": true, "max_items": 8 }
```

## 11. `bookings`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| booking_code | char(8) | U — public booking reference |
| user_id | bigInt | FK→users, N |
| customer_name | varchar(120) | snapshot |
| customer_phone | varchar(30) | snapshot, I |
| customer_email | varchar(180) | N |
| type | enum | `standard`, `led_video`, `service` |
| bookable_type | varchar(160) | polymorphic — `App\Models\Billboard` or `App\Models\Service` |
| bookable_id | bigInt | I |
| start_date | date | N (standard) |
| end_date | date | N (standard) |
| total_days | unsignedSmallInt | N |
| subtotal | decimal(12,2) | |
| discount_amount | decimal(12,2) | default 0 |
| tax_amount | decimal(12,2) | default 0 |
| total_price | decimal(12,2) | |
| currency | char(3) | default `YER` |
| status | enum | `pending`, `confirmed`, `in_progress`, `completed`, `cancelled`, `rejected` |
| payment_status | enum | `unpaid`, `partial`, `paid`, `refunded` |
| payment_method | enum | N — `cash`, `bank_transfer`, `card`, `other` |
| whatsapp_sent_at | datetime | N |
| whatsapp_message | text | N — snapshot of generated message |
| source | enum | `mobile`, `web`, `admin`, `whatsapp` |
| notes_customer | text | N |
| notes_admin | text | N |
| confirmed_by | bigInt | FK→admins, N |
| confirmed_at | datetime | N |
| cancelled_at | datetime | N |
| cancellation_reason | varchar(255) | N |
| timestamps | | softDeletes |

**Indexes:** `(status, created_at)`, `(bookable_type, bookable_id)`, `(customer_phone)`, `(start_date, end_date)`.

## 12. `booking_items`
Line items for LED spots, services, packages.
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| booking_id | bigInt | FK→bookings |
| item_type | enum | `standard_days`, `led_spot`, `service_package` |
| description | varchar(255) | |
| duration_seconds | unsignedSmallInt | N — 10/15/30 for LED |
| daily_play_count | unsignedSmallInt | N — plays/day for LED |
| daily_minutes | unsignedSmallInt | N — derived = duration_seconds×daily_play_count/60 |
| total_days | unsignedSmallInt | N |
| unit_price | decimal(12,2) | |
| quantity | unsignedInt | default 1 |
| line_total | decimal(12,2) | |
| meta | json | N |
| timestamps | | |

## 13. `reviews`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| user_id | bigInt | FK→users, N |
| reviewable_type | varchar(160) | polymorphic |
| reviewable_id | bigInt | I |
| rating | tinyInt | 1–5 |
| comment | text | N |
| status | enum | `pending`, `approved`, `rejected` |
| moderated_by | bigInt | FK→admins, N |
| moderated_at | datetime | N |
| timestamps | | softDeletes |

## 14. `users`
End customers (mobile app).
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| name | varchar(120) | |
| phone | varchar(30) | U, I |
| email | varchar(180) | U, N |
| password | varchar(255) | N — optional, OTP-first |
| city_id | bigInt | FK→cities, N |
| language | char(2) | default `ar` |
| status | enum | `active`, `blocked` |
| email_verified_at | datetime | N |
| phone_verified_at | datetime | N |
| last_seen_at | datetime | N |
| timestamps | | softDeletes |

## 15. `admins`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| name | varchar(120) | |
| email | varchar(180) | U |
| phone | varchar(30) | N |
| password | varchar(255) | |
| avatar_path | varchar(255) | N |
| two_factor_secret | text | N |
| status | enum | `active`, `disabled` |
| last_login_at | datetime | N |
| last_login_ip | varchar(45) | N |
| timestamps | | softDeletes |

## 16. RBAC (Spatie Permission)
Standard tables: `roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions`.
Guard: `admin`.

## 17. `pricing_tiers`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| name | varchar(80) | e.g. Premium, Standard, Economy |
| multiplier | decimal(5,2) | default 1.00 |
| applies_to_type | enum | N — `standard`, `led_video`, both |
| city_id | bigInt | FK→cities, N |
| active | boolean | default true |
| timestamps | | |

## 18. `social_links`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| platform | enum | `facebook`, `instagram`, `tiktok`, `snapchat`, `youtube`, `x`, `whatsapp`, `telegram` |
| url | varchar(500) | |
| label_ar | varchar(80) | N |
| icon | varchar(60) | N |
| ordering | unsignedInt | default 0 |
| visible | boolean | default true |
| timestamps | | |

## 19. `settings`
Key/value store. Group key into namespaces.
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| group | varchar(60) | e.g. `general`, `whatsapp`, `booking`, `slider` |
| key | varchar(120) | U with `group` |
| value | json | |
| type | enum | `string`, `int`, `bool`, `json`, `array` |
| description | varchar(255) | N |
| timestamps | | |

**Unique:** `(group, key)`.

## 20. `audit_logs`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| admin_id | bigInt | FK→admins, N |
| action | varchar(80) | `created`, `updated`, `deleted`, `featured`, `confirmed_booking`, ... |
| auditable_type | varchar(160) | I |
| auditable_id | bigInt | I |
| old_values | json | N |
| new_values | json | N |
| ip_address | varchar(45) | N |
| user_agent | varchar(255) | N |
| created_at | timestamp | I |

## 21. `favorites`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| user_id | bigInt | FK→users |
| favoritable_type | varchar(160) | |
| favoritable_id | bigInt | |
| created_at | timestamp | |

**Unique:** `(user_id, favoritable_type, favoritable_id)`.

## 22. `notifications` (Laravel default)
Standard Laravel notifications table for in-app + push.

## 23. `app_versions`
| Column | Type | Notes |
|---|---|---|
| id | bigIncrements | PK |
| platform | enum | `ios`, `android` |
| min_version | varchar(20) | |
| latest_version | varchar(20) | |
| force_update | boolean | default false |
| whats_new_ar | text | N |
| released_at | datetime | N |
| timestamps | | |

---

## Index Strategy Summary
- Hot lookups: `billboards.code`, `services.code`, `sponsored_ads.code`, `bookings.booking_code`, `users.phone`.
- Listing filters: composite `(visibility, status)`, `(city_id, type)`, `(featured, featured_priority desc)`.
- Date filters: `(start_date, end_date)` on bookings; `(billboard_id, date)` on availability.
- Fulltext on Arabic title/description columns for search.

## Storage Estimates (Year 1)
| Table | Est. rows | Notes |
|---|---|---|
| billboards | 500–2,000 | manageable |
| bookings | 10,000–50,000 | partition by year if >100k |
| billboard_availability | 100,000+ | one row per booked day |
| audit_logs | 500,000+ | archive >12 months to cold storage |
| media | 5,000–20,000 | files on S3 |
