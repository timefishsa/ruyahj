# Mock JSON Structures

Production-shaped JSON examples for every entity and key API response. Use these as:

- Seed data for Laravel factories.
- Fixtures for the Vue mobile app while the backend is being built.
- A contract reference for frontend / backend alignment.

## Files

| File | Represents |
|---|---|
| `cities.json` | City rows |
| `districts.json` | District/street rows for a city |
| `billboards.json` | Mix of standard + LED billboards |
| `billboard-availability.json` | Per-day availability for one billboard |
| `led-daily-usage.json` | LED minutes-sold per day |
| `service-categories.json` | Design + marketing categories |
| `services.json` | Mix of design + marketing services with packages |
| `sponsored-ads.json` | Home slider items (image + video) |
| `bookings.json` | Standard, LED, and service bookings in various statuses |
| `booking-items.json` | Line items for the bookings above |
| `reviews.json` | Pending + approved reviews |
| `users.json` | End customers |
| `admins.json` | Admin accounts with roles |
| `roles-permissions.json` | RBAC seed: roles + permission bundles |
| `pricing-tiers.json` | Pricing tier definitions |
| `social-links.json` | Visible social links |
| `settings.json` | Grouped settings (general, whatsapp, booking, slider, ...) |
| `app-versions.json` | iOS / Android version gates |
| `api-bootstrap-response.json` | Sample `/api/v1/bootstrap` payload |
| `api-billboards-list-response.json` | Sample `/api/v1/billboards` paginated payload |
| `api-billboard-detail-response.json` | Sample `/api/v1/billboards/{code}` payload |
| `api-create-booking-request.json` | Sample `POST /api/v1/bookings` body |
| `api-create-booking-response.json` | Sample response with WhatsApp URL |
| `api-error-validation.json` | Sample 422 error envelope |
| `api-error-conflict.json` | Sample 409 booking conflict |

## Conventions

- All prices are in **YER**.
- All dates are ISO-8601 (`YYYY-MM-DD`); timestamps are ISO-8601 UTC with `Z`.
- 5-digit `code` fields are zero-padded strings.
- Polymorphic references use `{ "type": "billboard" | "service", "id": ..., "code": "..." }`.
