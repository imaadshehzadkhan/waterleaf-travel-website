<?php
declare(strict_types=1);
// One-time setup: creates the first dashboard admin.
// Open https://yourdomain.com/api/setup.php once, create the admin, then DELETE this file.
require_once __DIR__ . '/lib.php';

$msg = '';
$ok = false;
try {
    $count = (int)db()->query('SELECT COUNT(*) FROM admins')->fetchColumn();
} catch (Throwable $e) {
    $count = -1;
    $msg = 'Cannot connect to the database. Check api/config.php and make sure schema.sql was imported.';
}

if ($count === 0 && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $name = trim((string)($_POST['name'] ?? ''));
    $email = strtolower(trim((string)($_POST['email'] ?? '')));
    $pass = (string)($_POST['password'] ?? '');
    if (!$name || !filter_var($email, FILTER_VALIDATE_EMAIL)) $msg = 'Please enter a name and a valid email.';
    elseif (strlen($pass) < 8) $msg = 'Password must be at least 8 characters.';
    else {
        db()->prepare('INSERT INTO admins (name, email, password_hash) VALUES (?,?,?)')->execute([$name, $email, password_hash($pass, PASSWORD_DEFAULT)]);
        $ok = true;
        $count = 1;
    }
}
?><!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>WaterLeaf — Setup</title>
<style>body{font-family:system-ui,sans-serif;background:#06231f;color:#e8f3ef;display:grid;place-items:center;min-height:100vh;margin:0}
.card{background:#0c332d;padding:32px;border-radius:16px;width:min(420px,90vw);box-shadow:0 20px 60px #0008}
input{width:100%;padding:12px;margin:6px 0 14px;border-radius:10px;border:1px solid #2d5d55;background:#06231f;color:#fff;box-sizing:border-box}
button{width:100%;padding:12px;border:0;border-radius:10px;background:#d4a64a;color:#1b1406;font-weight:700;cursor:pointer}
.m{padding:10px;border-radius:8px;background:#5b1d1d;margin-bottom:12px}.g{background:#1d5b3a}</style></head>
<body><div class="card">
<h2>WaterLeaf Dashboard Setup</h2>
<?php if ($msg): ?><div class="m"><?= htmlspecialchars($msg) ?></div><?php endif; ?>
<?php if ($ok): ?>
  <div class="m g">Admin created. You can now log in at <a style="color:#fff" href="/admin/login/">/admin/login</a>.<br><br><b>Now delete api/setup.php from the server.</b></div>
<?php elseif ($count > 0): ?>
  <p>Setup is already complete. Delete <code>api/setup.php</code> from the server.</p>
<?php elseif ($count === 0): ?>
  <form method="post">
    <label>Your name<input name="name" required></label>
    <label>Login email<input name="email" type="email" required></label>
    <label>Password (min 8 characters)<input name="password" type="password" minlength="8" required></label>
    <button>Create admin</button>
  </form>
<?php endif; ?>
</div></body></html>
