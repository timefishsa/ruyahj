# API Endpoints Plan

REST + JSON. Versioned under `/api/v1`. Two surfaces:

- **Public API** — consumed by the Vue mobile app. Optional auth (Sanctum personal access tokens). Read-heavy.
- **Admin API** — consumed by the admin panel. Required auth (Sanctum, guard `admin`) + Spatie permissions.

Both surfaces use the same conventions.

---

## 1. Conventions

### Base URL
- Production: `https://api.ruya.ye/api/v1`
- Locale: `Accept-Language: ar` (default) or `en`.
- Currency: response prices always include `currency: "YER"`.

### Headers
| Header | Required | Notes |
|---|---|---|
| `Accept` | yes | `application/json` |
| `Authorization` | when authenticated | `Bearer <token>` |
| `Accept-Language` | optional | `ar` (default) / `en` |
| `X-App-Platform` | mobile | `ios` / `android` / `web` |
| `X-App-Version` | mobile | semver |

### Response envelope
```json
{
  "data": { ... } | [ ... ],
  "meta": { "pagination": { ... }, "filters": { ... } },
  "links": { "self": "...", "next": "...", "prev": "..." }
}
```
Errors:
```json
{
  "message": "Validation failed",
  "errors": { "start_date": ["تاريخ غير صالح"] },
  "code": "VALIDATION_ERROR"
}
```

### Pagination
Cursor pagination preferred for high-volume lists; offset for admin tables.
- Query: `?per_page=20&page=2` (offset) or `?per_page=20&cursor=eyJpZCI6MTAwfQ` (cursor).
- Max `per_page = 100`.

### Filtering
- Standard filter syntax: `?filter[city]=sanaa&filter[type]=led_video&filter[price_min]=1000&filter[price_max]=15000`.
- Sorting: `?sort=-featured_priority,price` (prefix `-` for desc).
- Search: `?q=الستين`.
- Field selection: `?fields=id,code,title_ar,price`.
- Include relations: `?include=city,district,media` (whitelisted per resource).

### Status codes
`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409` (conflict), `422` (validation), `429`, `500`.

### Rate limits
- Public unauthenticated: 60 req/min/IP.
- Authenticated user: 300 req/min.
- Admin: 1200 req/min.
- Booking create: 10 req/hour/IP+phone.

### Idempotency
Booking creation accepts `Idempotency-Key` header (UUID) to safely retry.

---

## 2. Public API (Mobile App)

### Discovery
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/bootstrap` | one-shot fetch: cities, settings, social links, current app version, slider |

### Sponsored Ads / Slider
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/sponsored-ads` | active ads sorted by `position` |
| POST | `/api/v1/sponsored-ads/{code}/view` | track impression (fire-and-forget) |
| POST | `/api/v1/sponsored-ads/{code}/click` | track click |

### Billboards
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/billboards` | listing with filters |
| GET | `/api/v1/billboards/featured` | featured-only fast endpoint |
| GET | `/api/v1/billboards/{code}` | detail by 5-digit code |
| GET | `/api/v1/billboards/{code}/availability?from=...&to=...` | availability per day (standard or LED) |
| GET | `/api/v1/billboards/{code}/reviews` | approved reviews |

Listing filters: `filter[city]`, `filter[district]`, `filter[type]`, `filter[size]`, `filter[price_min]`, `filter[price_max]`, `filter[rating_min]`, `filter[status]`, `filter[featured]`, `q`.

### Cities & Districts
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/cities` | all active cities |
| GET | `/api/v1/cities/{slug}/districts` | districts within a city |

### Services
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/services?group=design` | design services |
| GET | `/api/v1/services?group=marketing` | marketing services |
| GET | `/api/v1/services/categories?group=design` | categories for filter chips |
| GET | `/api/v1/services/{code}` | service detail |

### Bookings
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/bookings` | create a booking (returns whatsapp_url) |
| GET | `/api/v1/bookings/{booking_code}` | guest-fetchable status by code + phone |
| POST | `/api/v1/bookings/{booking_code}/cancel` | customer cancellation (within rules) |

Create payload (standard):
```json
{
  "billboard_code": "10234",
  "type": "standard",
  "start_date": "2026-06-01",
  "end_date": "2026-06-10",
  "customer_name": "...",
  "customer_phone": "+967777123456",
  "notes": "..."
}
```
Create payload (LED):
```json
{
  "billboard_code": "10456",
  "type": "led_video",
  "start_date": "2026-06-01",
  "end_date": "2026-06-15",
  "spot_duration_seconds": 15,
  "daily_play_count": 40,
  "customer_name": "...",
  "customer_phone": "..."
}
```
Create payload (service):
```json
{
  "service_code": "20015",
  "type": "service",
  "package": "pro",
  "customer_name": "...",
  "customer_phone": "..."
}
```

Response includes `whatsapp_url` for client redirect.

### Reviews
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/reviews` | submit a review (requires completed booking) |

### Favorites (auth)
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/me/favorites` | list |
| POST | `/api/v1/me/favorites` | toggle by `{type, code}` |

### Auth (optional, OTP-first)
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/auth/otp/request` | `{phone}` |
| POST | `/api/v1/auth/otp/verify` | `{phone, code}` → token |
| GET | `/api/v1/me` | profile |
| PATCH | `/api/v1/me` | update profile |
| POST | `/api/v1/auth/logout` | revoke token |

### Misc
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/social-links` | visible social links |
| GET | `/api/v1/settings/public` | public-safe settings (whatsapp number, slider config) |
| GET | `/api/v1/app-versions/{platform}` | force-update check |

---

## 3. Admin API

All endpoints under `/api/v1/admin/*`. Require `auth:admin` + permission gate.

### Auth
| Method | Endpoint | Permission |
|---|---|---|
| POST | `/api/v1/admin/auth/login` | public |
| POST | `/api/v1/admin/auth/logout` | auth |
| GET | `/api/v1/admin/me` | auth |
| POST | `/api/v1/admin/auth/2fa/enable` | auth |

### Dashboard
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/admin/dashboard/overview` | `dashboard.view` |
| GET | `/api/v1/admin/dashboard/charts/bookings-trend` | `dashboard.view` |
| GET | `/api/v1/admin/dashboard/charts/revenue-by-city` | `dashboard.view` |

### Billboards (full CRUD)
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/admin/billboards` | `billboards.view` |
| POST | `/api/v1/admin/billboards` | `billboards.create` |
| GET | `/api/v1/admin/billboards/{id}` | `billboards.view` |
| PATCH | `/api/v1/admin/billboards/{id}` | `billboards.update` |
| DELETE | `/api/v1/admin/billboards/{id}` | `billboards.delete` |
| POST | `/api/v1/admin/billboards/{id}/restore` | `billboards.delete` |
| POST | `/api/v1/admin/billboards/{id}/duplicate` | `billboards.create` |
| POST | `/api/v1/admin/billboards/{id}/toggle-featured` | `billboards.feature` |
| POST | `/api/v1/admin/billboards/{id}/toggle-visibility` | `billboards.update` |
| POST | `/api/v1/admin/billboards/{id}/media` | `billboards.update` |
| DELETE | `/api/v1/admin/billboards/{id}/media/{mediaId}` | `billboards.update` |
| POST | `/api/v1/admin/billboards/reorder-featured` | `billboards.feature` |
| GET | `/api/v1/admin/billboards/{id}/availability` | `billboards.view` |
| POST | `/api/v1/admin/billboards/{id}/blackouts` | `billboards.update` |
| DELETE | `/api/v1/admin/billboards/{id}/blackouts/{date}` | `billboards.update` |

### Bookings
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/admin/bookings` | `bookings.view` |
| GET | `/api/v1/admin/bookings/{id}` | `bookings.view` |
| POST | `/api/v1/admin/bookings/{id}/confirm` | `bookings.confirm` |
| POST | `/api/v1/admin/bookings/{id}/reject` | `bookings.confirm` |
| POST | `/api/v1/admin/bookings/{id}/cancel` | `bookings.cancel` |
| PATCH | `/api/v1/admin/bookings/{id}` | `bookings.update` |
| GET | `/api/v1/admin/bookings/calendar?month=2026-06` | `bookings.view` |
| GET | `/api/v1/admin/bookings/led-usage?date=2026-06-01` | `bookings.view` |
| POST | `/api/v1/admin/bookings/{id}/resend-whatsapp` | `bookings.update` |

### Services
| Method | Endpoint | Permission |
|---|---|---|
| GET/POST/PATCH/DELETE | `/api/v1/admin/services[...]` | `services.*` |
| GET/POST/PATCH/DELETE | `/api/v1/admin/service-categories[...]` | `services.*` |
| POST | `/api/v1/admin/services/{id}/toggle-featured` | `services.feature` |

### Sponsored Ads
| Method | Endpoint | Permission |
|---|---|---|
| GET/POST/PATCH/DELETE | `/api/v1/admin/sponsored-ads[...]` | `sponsored.*` |
| POST | `/api/v1/admin/sponsored-ads/reorder` | `sponsored.update` |
| GET/PATCH | `/api/v1/admin/sponsored-ads/settings` | `sponsored.update` |

### Locations
| Method | Endpoint | Permission |
|---|---|---|
| GET/POST/PATCH/DELETE | `/api/v1/admin/cities[...]` | `locations.*` |
| GET/POST/PATCH/DELETE | `/api/v1/admin/districts[...]` | `locations.*` |

### Reviews
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/admin/reviews` | `reviews.view` |
| POST | `/api/v1/admin/reviews/{id}/approve` | `reviews.moderate` |
| POST | `/api/v1/admin/reviews/{id}/reject` | `reviews.moderate` |
| DELETE | `/api/v1/admin/reviews/{id}` | `reviews.delete` |

### Users
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/admin/users` | `users.view` |
| GET | `/api/v1/admin/users/{id}` | `users.view` |
| POST | `/api/v1/admin/users/{id}/block` | `users.manage` |
| POST | `/api/v1/admin/users/{id}/unblock` | `users.manage` |

### Admins & Roles
| Method | Endpoint | Permission |
|---|---|---|
| GET/POST/PATCH/DELETE | `/api/v1/admin/admins[...]` | `admins.manage` |
| GET/POST/PATCH/DELETE | `/api/v1/admin/roles[...]` | `roles.manage` |
| GET | `/api/v1/admin/permissions` | `roles.manage` |

### Settings
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/admin/settings` | `settings.view` |
| GET | `/api/v1/admin/settings/{group}` | `settings.view` |
| PATCH | `/api/v1/admin/settings/{group}` | `settings.update` |

### Audit Log
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/admin/audit-logs` | `audit.view` |

### Media
| Method | Endpoint | Permission |
|---|---|---|
| POST | `/api/v1/admin/media/upload` | per parent resource |
| DELETE | `/api/v1/admin/media/{id}` | per parent resource |
| POST | `/api/v1/admin/media/{id}/reorder` | per parent resource |
| POST | `/api/v1/admin/media/{id}/set-cover` | per parent resource |

---

## 4. Resource Transformers (output shape)

### BillboardResource (mobile list)
```json
{
  "id": 12,
  "code": "10234",
  "title": "جسر الستين الجنوبي",
  "type": "standard",
  "size": "8x16",
  "city": { "id": 1, "name": "صنعاء", "slug": "sanaa" },
  "district": { "id": 4, "name": "جوار الجامعة", "type": "street" },
  "price": 12000,
  "currency": "YER",
  "rating": 4.8,
  "status": "available",
  "featured": true,
  "cover_image": "https://cdn.../card.jpg",
  "is_favorited": false
}
```

### BillboardResource (mobile detail) — adds:
`description`, `gallery[]`, `latitude`, `longitude`, `available_daily_minutes`, `video_supported`, `display_hours_start`, `display_hours_end`, `reviews_preview[]`, `availability_summary`.

### BookingResource
```json
{
  "booking_code": "BK-58213",
  "type": "led_video",
  "status": "pending",
  "created_at": "...",
  "billboard": { "code": "10456", "title": "..." },
  "start_date": "2026-06-01",
  "end_date": "2026-06-15",
  "total_days": 15,
  "items": [
    { "type": "led_spot", "duration_seconds": 15, "daily_play_count": 40, "line_total": 45000 }
  ],
  "subtotal": 45000, "discount": 0, "tax": 0, "total_price": 45000,
  "currency": "YER",
  "whatsapp_url": "https://wa.me/967774786786?text=..."
}
```

---

## 5. Caching

- `GET /bootstrap`, `/cities`, `/services/categories`, `/social-links`, `/settings/public` — HTTP cache `Cache-Control: public, max-age=300`, server-side Redis tag `meta`.
- Billboard list — Redis tag `billboards`, invalidate on any billboard write.
- Featured endpoints — tag `featured`, hard TTL 60s.

---

## 6. Webhooks (future)

Reserved namespace `/api/v1/webhooks/{provider}` for future payment / SMS providers. Not in MVP.
