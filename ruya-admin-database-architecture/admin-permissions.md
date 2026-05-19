# Admin Permissions

RBAC powered by **Spatie Laravel Permission** with guard `admin`. Permissions are flat, namespaced strings; roles bundle permissions.

---

## 1. Permission Catalog

| Permission | Description |
|---|---|
| `dashboard.view` | Access dashboard overview & widgets |
| `billboards.view` | List & view billboards |
| `billboards.create` | Create new billboards |
| `billboards.update` | Edit billboards (incl. media, blackouts) |
| `billboards.delete` | Soft-delete / restore billboards |
| `billboards.feature` | Toggle featured, set priority |
| `services.view` | List & view services |
| `services.create` | Create services |
| `services.update` | Edit services |
| `services.delete` | Soft-delete services |
| `services.feature` | Feature services |
| `sponsored.view` | List sponsored ads |
| `sponsored.create` | Create sponsored ads |
| `sponsored.update` | Edit ads & slider settings |
| `sponsored.delete` | Delete ads |
| `locations.view` | View cities & districts |
| `locations.manage` | Create/update/delete cities & districts |
| `bookings.view` | View bookings |
| `bookings.update` | Edit booking fields, notes |
| `bookings.confirm` | Confirm / reject pending bookings |
| `bookings.cancel` | Cancel bookings |
| `bookings.delete` | Hard-delete bookings (rare) |
| `reviews.view` | View reviews |
| `reviews.moderate` | Approve / reject reviews |
| `reviews.delete` | Delete reviews |
| `users.view` | View customer accounts |
| `users.manage` | Block / unblock / edit users |
| `admins.view` | View admin accounts |
| `admins.manage` | Create / update / delete admins |
| `roles.manage` | Create / update roles & assign permissions |
| `settings.view` | View settings groups |
| `settings.update` | Update settings (excluding sensitive groups) |
| `settings.sensitive` | Update sensitive groups (whatsapp number, pricing, app versions) |
| `audit.view` | View audit log |
| `media.upload` | Upload media |
| `media.delete` | Delete media |
| `exports.run` | Run CSV/XLSX exports |

---

## 2. Roles & Bundles

### Super Admin
All permissions, including `*.delete`, `settings.sensitive`, `admins.manage`, `roles.manage`, `audit.view`. Cannot be demoted by anyone other than another Super Admin.

### Manager
Operational lead. Everything except:
- `admins.manage`, `roles.manage`
- `settings.sensitive`
- `bookings.delete`

### Sales Agent
Focused on bookings & customers.
- `dashboard.view`
- `billboards.view`
- `services.view`
- `sponsored.view`
- `bookings.view`, `bookings.update`, `bookings.confirm`, `bookings.cancel`
- `reviews.view`
- `users.view`, `users.manage`
- `exports.run`

### Content Editor
Manages catalog and marketing surfaces.
- `dashboard.view`
- `billboards.view`, `billboards.create`, `billboards.update`, `billboards.feature`
- `services.view`, `services.create`, `services.update`, `services.feature`
- `sponsored.view`, `sponsored.create`, `sponsored.update`
- `locations.view`, `locations.manage`
- `reviews.view`, `reviews.moderate`
- `media.upload`, `media.delete`
- `settings.view`

### Viewer (Read-only)
- `dashboard.view`
- `billboards.view`, `services.view`, `sponsored.view`, `locations.view`
- `bookings.view`, `reviews.view`, `users.view`
- `settings.view`

---

## 3. Permission Matrix

Legend: ● = full · ◐ = limited / view-only · ○ = none

| Capability | Super Admin | Manager | Sales | Content | Viewer |
|---|:-:|:-:|:-:|:-:|:-:|
| Dashboard | ● | ● | ● | ● | ◐ |
| Billboards (view) | ● | ● | ◐ | ● | ◐ |
| Billboards (write) | ● | ● | ○ | ● | ○ |
| Billboards (feature) | ● | ● | ○ | ● | ○ |
| Billboards (delete) | ● | ● | ○ | ○ | ○ |
| Services | ● | ● | ◐ | ● | ◐ |
| Sponsored Ads | ● | ● | ◐ | ● | ◐ |
| Locations | ● | ● | ◐ | ● | ◐ |
| Bookings (view) | ● | ● | ● | ◐ | ◐ |
| Bookings (confirm/cancel) | ● | ● | ● | ○ | ○ |
| Bookings (delete) | ● | ○ | ○ | ○ | ○ |
| Reviews moderation | ● | ● | ◐ | ● | ◐ |
| Customers | ● | ● | ● | ○ | ◐ |
| Admins & Roles | ● | ○ | ○ | ○ | ○ |
| Settings (general) | ● | ● | ○ | ◐ | ◐ |
| Settings (sensitive) | ● | ○ | ○ | ○ | ○ |
| Audit Log | ● | ◐ | ○ | ○ | ○ |
| Exports | ● | ● | ● | ● | ○ |

---

## 4. Implementation Notes

### Spatie wiring
```php
// AuthServiceProvider or seeder
Permission::create(['name' => 'billboards.view', 'guard_name' => 'admin']);
$role = Role::create(['name' => 'manager', 'guard_name' => 'admin']);
$role->givePermissionTo(['billboards.view', 'billboards.update', ...]);
```

### Route protection
```php
Route::middleware(['auth:admin', 'permission:billboards.update'])
     ->patch('/billboards/{id}', ...);
```

### Policy fallback
For Super Admin, register a `before` policy hook that returns `true` to short-circuit checks:
```php
Gate::before(fn ($admin) => $admin->hasRole('super-admin') ? true : null);
```

### Multi-permission gates
For endpoints requiring any-of: `middleware('permission:billboards.update|billboards.feature')`.

### Field-level restrictions
Some columns are admin-only (e.g., `notes_admin`, `confirmed_by`, `featured_priority`). These are filtered out of write requests via Form Requests based on permission checks.

---

## 5. Two-Factor Authentication

- Required for: Super Admin, Manager.
- Optional for other roles.
- TOTP via Laravel Fortify or a Spatie/Filament 2FA package.
- Backup codes stored hashed in `admins.two_factor_recovery_codes` (JSON, optional column).

---

## 6. Session & Token Policy

- Admin sessions: 8-hour idle timeout, 24-hour absolute timeout.
- API tokens (mobile users): rotated on each login; revocable from `/api/v1/admin/users/{id}` (admin force-logout).
- Failed login throttling: 5 attempts / 10 min / IP, then 15-min lockout.

---

## 7. Audit Coverage

Every permission gated action writes an `audit_logs` row with:
- `admin_id`
- `action` (e.g., `billboards.update`, `bookings.confirm`)
- `auditable_type` + `auditable_id`
- field diff (`old_values`, `new_values`)
- IP, user agent

Sensitive actions (`settings.sensitive`, `admins.manage`, `roles.manage`, `bookings.delete`) additionally trigger an email notification to all Super Admins.
