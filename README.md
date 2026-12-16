# WaterLeaf Travel Company

Website and dashboard for https://waterleaftravel.com, built by ADTS Technologies.

- `frontend/`: Next.js website and dashboard, exported as static files
- `backend/`: PHP API and MySQL schema
- `build-for-hostinger.sh`: builds both into `deploy/`, ready for Hostinger
- `DEPLOY.md`: hosting guide

Passwords are not stored here. On the live server the database settings are in
`private/config.php`, beside `public_html`. For local work, create
`backend/api/config.local.php` with the same constants as `backend/api/config.php`,
and `frontend/.env.development.local` with `NEXT_PUBLIC_API_URL`.

Do not re-import `backend/database/schema.sql` on the live database: it drops every table.
