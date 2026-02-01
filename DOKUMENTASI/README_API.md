API Reference (singkat)

Authentication
- POST /login
  - Body: { username: string (email), password: string }
  - Response: { jwt: <token>, id_user, role, ... }
  - Use returned JWT as: Authorization: Bearer <jwt>

Users (admin only)
- POST /users (create) -> requires Authorization
- PUT /users/:id -> requires Authorization
- DELETE /users/:id -> requires Authorization

Kendaraan
- POST /kendaraan (petugas/admin/owner) -> check-in
  - include id_area to allocate area
- PUT /kendaraan/:id (petugas/admin/owner) -> update / checkout
  - when setting jam_keluar + tarif, server creates transaksi & struk
  - response includes { transaksiId, strukId, nomorStruk }

Struk
- GET /struk/:id (requires auth) -> get struk data
- GET /struk/:id/pdf (requires auth) -> download printable PDF

Reports
- GET /reports/transaksi?from=YYYY-MM-DD&to=YYYY-MM-DD (admin/owner) -> aggregated data
- GET /reports/transaksi/export?format=csv|pdf&from=...&to=... (admin/owner) -> export

Activity
- GET /activity (admin/owner) -> activity logs

Notes
- All mutating endpoints require JWT Authorization header now.
- Use admin credentials from sample DB to obtain JWT via /login.
