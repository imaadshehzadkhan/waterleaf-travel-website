<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

// All dates in Indian Standard Time (Hostinger servers run on UTC)
date_default_timezone_set(defined('APP_TIMEZONE') ? APP_TIMEZONE : 'Asia/Kolkata');

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
        $pdo->exec("SET time_zone = '" . date('P') . "'");
    }
    return $pdo;
}

function cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = ALLOWED_ORIGINS;
    $isLocal = (bool)preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#', $origin);
    if ($origin && ($isLocal || in_array($origin, $allowed, true))) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function json_out($data, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $message, int $code = 400): never
{
    json_out(['ok' => false, 'error' => $message], $code);
}

function input(): array
{
    static $data = null;
    if ($data === null) {
        $raw = file_get_contents('php://input') ?: '';
        $data = json_decode($raw, true);
        if (!is_array($data)) {
            $data = $_POST;
        }
    }
    return $data;
}

function str_in(array $a, string $k, int $max = 5000): string
{
    $v = $a[$k] ?? '';
    if (is_array($v)) $v = implode(', ', $v);
    return mb_substr(trim((string)$v), 0, $max);
}

function require_method(string $m): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== $m) fail('Method not allowed', 405);
}

function slugify(string $s): string
{
    $s = strtolower(trim(preg_replace('/[^A-Za-z0-9]+/', '-', $s), '-'));
    return $s !== '' ? $s : 'item-' . time();
}

const JSON_COLS = ['gallery', 'highlights', 'inclusions', 'exclusions', 'itinerary', 'fields', 'data'];

function decode_row(?array $row): ?array
{
    if (!$row) return $row;
    foreach (JSON_COLS as $c) {
        if (array_key_exists($c, $row) && is_string($row[$c])) {
            $d = json_decode($row[$c], true);
            $row[$c] = $d ?? [];
        }
    }
    foreach (['id', 'price', 'old_price', 'is_featured', 'is_seasonal', 'sort_order', 'rating', 'is_published', 'is_active', 'contact_id', 'package_id', 'form_id', 'lead_id'] as $c) {
        if (isset($row[$c]) && is_numeric($row[$c])) $row[$c] = (int)$row[$c];
    }
    return $row;
}

function decode_rows(array $rows): array
{
    return array_map('decode_row', $rows);
}

function bearer_token(): string
{
    $h = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (!$h && function_exists('getallheaders')) {
        foreach (getallheaders() as $k => $v) {
            if (strtolower($k) === 'authorization') $h = $v;
        }
    }
    if (preg_match('/Bearer\s+([a-f0-9]{64})/i', $h, $m)) return strtolower($m[1]);
    // Fallback for CSV downloads opened in a new tab
    $t = $_GET['token'] ?? '';
    return preg_match('/^[a-f0-9]{64}$/', $t) ? $t : '';
}

function require_admin(): array
{
    $t = bearer_token();
    if (!$t) fail('Unauthorised', 401);
    $st = db()->prepare('SELECT a.id, a.name, a.email FROM admin_tokens t JOIN admins a ON a.id = t.admin_id WHERE t.token = ? AND t.expires_at > NOW()');
    $st->execute([hash('sha256', $t)]);
    $admin = $st->fetch();
    if (!$admin) fail('Session expired, please log in again', 401);
    return $admin;
}

function get_settings(): array
{
    $out = [];
    foreach (db()->query('SELECT skey, svalue FROM settings') as $r) $out[$r['skey']] = $r['svalue'];
    return $out;
}

function csv_out(string $filename, array $rows): never
{
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    $f = fopen('php://output', 'w');
    fwrite($f, "\xEF\xBB\xBF"); // Excel-friendly UTF-8 BOM
    if ($rows) {
        fputcsv($f, array_keys($rows[0]), ',', '"', '\\');
        foreach ($rows as $r) {
            // Neutralise spreadsheet formula injection
            $r = array_map(fn($v) => is_string($v) && preg_match('/^[=@\t\r]|^[+\-](?![\d\s()]+$)/', $v) ? "'" . $v : $v, $r);
            fputcsv($f, $r, ',', '"', '\\');
        }
    }
    fclose($f);
    exit;
}

function send_alert(string $to, string $subject, string $body): void
{
    if (!$to || !filter_var($to, FILTER_VALIDATE_EMAIL)) return;
    $headers = 'From: WaterLeaf Website <' . MAIL_FROM . ">\r\n" .
        "Content-Type: text/plain; charset=utf-8\r\n";
    @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers);
}
