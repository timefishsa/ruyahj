# Database Relationships

Eloquent-style relationship map. All foreign keys use `ON DELETE RESTRICT` by default; pivot/availability tables use `ON DELETE CASCADE`.

---

## ERD (textual)

```
City ─┬─< District ─┬─< Billboard ─┬─< BillboardAvailability
      │             │              ├─< LedDailyUsage
      │             │              ├─< Media (polymorphic)
      │             │              ├─< Booking (polymorphic via bookable)
      │             │              ├─< Review (polymorphic via reviewable)
      │             │              └─< Favorite (polymorphic)
      │             │
User ─┼─< Booking ──┴─< BookingItem
      ├─< Review
      └─< Favorite

ServiceCategory ─< Service ─┬─< Booking (polymorphic)
                            ├─< Media (polymorphic)
                            └─< Review (polymorphic)

SponsoredAd ─── Media
PricingTier ─< Billboard
Admin ──< AuditLog
Admin ──< Booking (confirmed_by)
Admin ──< Review (moderated_by)
Role ─<─>─ Permission   (Spatie)
Admin ─<─>─ Role        (Spatie model_has_roles)

Settings (group/key) — standalone
SocialLinks — standalone
AppVersion — standalone
```

---

## Relationship Definitions

### City
- `hasMany(District)`
- `hasMany(Billboard)`
- `hasMany(PricingTier)`

### District
- `belongsTo(City)`
- `hasMany(Billboard)`

### Billboard
- `belongsTo(City)`
- `belongsTo(District)` *(nullable)*
- `belongsTo(PricingTier)` *(nullable)*
- `morphMany(Media, 'model')`
- `hasMany(BillboardAvailability)` — standard only
- `hasMany(LedDailyUsage)` — LED only
- `morphMany(Booking, 'bookable')`
- `morphMany(Review, 'reviewable')`
- `morphMany(Favorite, 'favoritable')`
- `belongsTo(Admin, 'created_by')` *(nullable)*

### BillboardAvailability
- `belongsTo(Billboard)`
- `belongsTo(Booking)` *(nullable — blackouts/maintenance have no booking)*

### LedDailyUsage
- `belongsTo(Billboard)`
- (aggregated from BookingItems; no direct FK back)

### ServiceCategory
- `hasMany(Service)`

### Service
- `belongsTo(ServiceCategory, 'category_id')`
- `morphMany(Media, 'model')`
- `morphMany(Booking, 'bookable')`
- `morphMany(Review, 'reviewable')`
- `morphMany(Favorite, 'favoritable')`
- `belongsTo(Admin, 'created_by')` *(nullable)*

### SponsoredAd
- `belongsTo(Media)` — one media (image OR video)

### Booking
- `belongsTo(User)` *(nullable — guest WhatsApp bookings)*
- `morphTo('bookable')` → Billboard | Service
- `hasMany(BookingItem)`
- `belongsTo(Admin, 'confirmed_by')` *(nullable)*
- `hasOne(Review)` through morph (a booking can become a review)

### BookingItem
- `belongsTo(Booking)`

### Review
- `belongsTo(User)` *(nullable)*
- `morphTo('reviewable')` → Billboard | Service
- `belongsTo(Admin, 'moderated_by')` *(nullable)*

### User
- `hasMany(Booking)`
- `hasMany(Review)`
- `hasMany(Favorite)`
- `belongsTo(City)` *(nullable)*

### Admin
- `belongsToMany(Role)` (Spatie)
- `hasMany(AuditLog)`
- `hasMany(Booking, 'confirmed_by')`
- `hasMany(Review, 'moderated_by')`

### Media (polymorphic)
- `morphTo('model')` → Billboard | Service | SponsoredAd | User | Admin

### Favorite (polymorphic)
- `belongsTo(User)`
- `morphTo('favoritable')` → Billboard | Service

### PricingTier
- `belongsTo(City)` *(nullable)*
- `hasMany(Billboard)`

### AuditLog
- `belongsTo(Admin)` *(nullable for system actions)*
- `morphTo('auditable')`

---

## Polymorphic Choices — Why

- **`bookable`** on Booking — One booking flow regardless of whether the target is a Billboard or a Service. Keeps `bookings` queries uniform and the admin UI consistent. Booking-type specifics live in `bookings.type` and `booking_items.item_type`.
- **`reviewable`** on Review — Same pattern; reviews work for both Billboards and Services.
- **`favoritable`** on Favorite — Users can favorite either entity.
- **`model`** on Media — All entities upload media through the same pipeline (Spatie Media Library compatible).

---

## Cascade Rules

| Parent → Child | onDelete | Reason |
|---|---|---|
| Billboard → BillboardAvailability | CASCADE | availability is meaningless without the billboard |
| Billboard → LedDailyUsage | CASCADE | same |
| Booking → BookingItem | CASCADE | items belong to the booking |
| User → Favorite | CASCADE | user's data |
| User → Booking | RESTRICT then nullify | preserve booking history; nullify `user_id` if user deleted |
| City → District | RESTRICT | block deletion if districts exist (use soft delete + reassignment) |
| City → Billboard | RESTRICT | same |
| ServiceCategory → Service | RESTRICT | reassign first |
| Admin → Booking (confirmed_by) | SET NULL | keep booking, drop admin reference |
| Admin → AuditLog | SET NULL | preserve audit history |

Soft deletes on parents (`billboards`, `services`, `users`, `cities`, `districts`) prevent accidental cascades; deletions are reversible from the admin trash.

---

## Pivot Tables

| Pivot | Members | Notes |
|---|---|---|
| `model_has_roles` | morph + role_id | Spatie |
| `model_has_permissions` | morph + permission_id | Spatie |
| `role_has_permissions` | role_id + permission_id | Spatie |
| `billboard_tag` *(optional later)* | billboard_id + tag_id | for search facets |
| `service_tag` *(optional later)* | service_id + tag_id | same |

---

## Foreign Key Naming

`{parent_table_singular}_id`. Examples: `city_id`, `district_id`, `billboard_id`, `service_id`, `booking_id`, `user_id`, `admin_id`, `pricing_tier_id`, `category_id` (services).

---

## Eager-Loading Defaults (controller layer)

- Billboard list: `with(['city:id,name_ar', 'district:id,name_ar,type', 'coverMedia'])`
- Billboard detail: `with(['city', 'district', 'media', 'pricingTier', 'reviews' => fn($q)=>$q->approved()->latest()->limit(10)])`
- Booking list: `with(['bookable:id,code,title_ar', 'user:id,name,phone'])`
- Booking detail: `with(['bookable.media', 'items', 'user', 'confirmedBy:id,name'])`
- Service list: `with(['category:id,name_ar,icon', 'coverMedia'])`
