# WaterLeaf Travel — Deploying to Hostinger

The website is a **Next.js static export** (plain HTML/CSS/JS, no Node server needed) and the
dashboard data lives in **MySQL**, served by a small **PHP API** in `/api`. Both go into the same
`public_html` on Hostinger.

```
public_html/
├── index.html, about/, packages/, gallery/, contact/   ← website (static)
├── admin/                                              ← dashboard (static, talks to /api)
├── _next/, images/, videos/                            ← assets
├── api/            index.php, lib.php, config.php, setup.php
├── uploads/        images uploaded from the dashboard
└── .htaccess
```

## 1. Build the upload package (on your computer)

```bash
./build-for-hostinger.sh
```

This creates:

- `deploy/waterleaf-hostinger.zip` — everything that goes into `public_html`
- `deploy/database/schema.sql` and `deploy/database/seed.sql` — the database

> Set your real domain first so sitemap, canonical and social-share links are correct:
> `NEXT_PUBLIC_SITE_URL=https://yourdomain.com ./build-for-hostinger.sh`

## 2. Create the database (hPanel)

1. **hPanel → Databases → MySQL Databases** → create a database + user, note the
   database name, username and password (they look like `u123456789_waterleaf`).
2. **phpMyAdmin** → select the database → **Import** → `schema.sql`, then **Import** → `seed.sql`.

## 3. Upload the website

1. **hPanel → Files → File Manager → public_html** (delete Hostinger's default `default.php` if present).
2. Upload `waterleaf-hostinger.zip` → right-click → **Extract** into `public_html`.
3. Make sure hidden files were extracted (`.htaccess`, `api/.htaccess`, `uploads/.htaccess`).

## 4. Configure the API

Edit `public_html/api/config.php` in the File Manager:

```php
define('DB_NAME', 'u123456789_waterleaf');
define('DB_USER', 'u123456789_admin');
define('DB_PASS', 'your-db-password');
define('ADMIN_EMAIL', 'you@yourdomain.com');      // new-enquiry alerts
define('MAIL_FROM', 'no-reply@yourdomain.com');   // a mailbox on your domain
```

Set **PHP 8.1 or newer** in hPanel → Advanced → PHP Configuration.

## 5. Create the dashboard login

1. Open `https://yourdomain.com/api/setup.php` and create the admin account.
2. **Delete `api/setup.php`** from the File Manager afterwards.
3. Log in at `https://yourdomain.com/admin/login/`.

## 6. Go-live checklist

- [ ] SSL enabled (hPanel → Security → SSL). `.htaccess` already forces HTTPS.
- [ ] Dashboard → **Content & SEO → Contact & Social**: real phone, WhatsApp number, email,
      address, Google Maps embed link and social links (the starter values are placeholders).
- [ ] Dashboard → **Content & SEO → Homepage**: confirm the stats (travellers, years, rating,
      founded year). The starter numbers are placeholders.
- [ ] Replace the sample testimonials with real reviews.
- [ ] Review all 8 packages, prices and itineraries.
- [ ] Submit a test enquiry and confirm the alert email arrives (check spam the first time).
- [ ] Google Search Console → add the property → submit `https://yourdomain.com/sitemap.xml`.
- [ ] Google Analytics: add the GA4 tag to `frontend/src/app/layout.tsx` and rebuild, or use
      Hostinger's built-in integration.

## Updating the site later

- Content, packages, gallery, reviews, FAQs, forms and SEO text → **edit in the dashboard**, no rebuild.
- Design/code changes → run `./build-for-hostinger.sh` again and upload the new zip.
  **Don't overwrite `api/config.php` or the `uploads/` folder** on the server.

## Local development

```bash
# database (once)
mysql -uroot -e "CREATE DATABASE waterleaf CHARACTER SET utf8mb4"
mysql -uroot waterleaf < backend/database/schema.sql
mysql -uroot waterleaf < backend/database/seed.sql

# API on :8091 (uses backend/api/config.local.php, which is never uploaded)
php -S 127.0.0.1:8091 -t backend

# website on :3005 (frontend/.env.development.local points it at the API)
cd frontend && npm install && npm run dev -- -p 3005
```

Website content shown before the API responds comes from `frontend/src/data/seed.json`;
`seed.sql` is generated from the same file (`node frontend/scripts/gen-seed-sql.mjs`).

## Media credits

Photos: Unsplash (Unsplash License). Videos: Pexels (Pexels License). Both are free for commercial use;
replace with WaterLeaf's own photos and videos from the dashboard whenever available.

---
Website by **ADTS Technologies**
