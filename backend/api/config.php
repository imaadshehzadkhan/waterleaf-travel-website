<?php
// ─────────────────────────────────────────────────────────────
// WaterLeaf Travel — API configuration
// Edit these values after creating the database in Hostinger
// (hPanel → Databases → MySQL Databases).
// ─────────────────────────────────────────────────────────────

// A local override (not uploaded) wins if present — handy for development.
if (file_exists(__DIR__ . '/config.local.php')) {
    require __DIR__ . '/config.local.php';
    return;
}

// On Hostinger the real values live OUTSIDE public_html, in
// domains/<your-domain>/private/config.php, so no password sits in the website's code.
$private = dirname(__DIR__, 2) . '/private/config.php';
if (is_file($private)) {
    require $private;
    return;
}

define('DB_HOST', 'localhost');
define('DB_NAME', 'u000000000_waterleaf');   // e.g. u123456789_waterleaf
define('DB_USER', 'u000000000_admin');       // e.g. u123456789_admin
define('DB_PASS', 'CHANGE_ME');

// Where "new enquiry" alert emails go (can be overridden per form in the dashboard).
define('ADMIN_EMAIL', 'info@waterleaftravel.com');
// "From" address for alert emails — use a mailbox on your own domain.
define('MAIL_FROM', 'no-reply@waterleaftravel.com');

// Extra origins allowed to call the API (only needed if the site and API are on different domains).
define('ALLOWED_ORIGINS', []);

// How long an admin login stays valid (hours).
define('TOKEN_TTL_HOURS', 24 * 7);

// Folder for uploaded images (relative to this api folder) and its public URL path.
define('UPLOAD_DIR', __DIR__ . '/../uploads');
define('UPLOAD_URL', '/uploads');
