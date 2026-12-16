<?php
declare(strict_types=1);
// Markdown summary of the website for AI assistants, built from the live dashboard content.
// Served at /llms.txt and for the homepage when a client asks for text/markdown.
require_once __DIR__ . '/lib.php';

$base = 'https://waterleaftravel.com';
$line = fn($v) => trim(preg_replace('/\s+/', ' ', (string)$v));
try {
    $s = get_settings();
    $packages = decode_rows(db()->query("SELECT * FROM packages WHERE status='published' ORDER BY sort_order, id")->fetchAll());
    $faqs = db()->query('SELECT question, answer FROM faqs WHERE is_published=1 ORDER BY sort_order, id')->fetchAll();
} catch (Throwable $e) {
    http_response_code(503);
    exit;
}

$o = '# ' . $line($s['site_name'] ?? 'WaterLeaf Travel Company') . "\n\n> " . $line($s['seo_home_description'] ?? '') . "\n\n" . $line($s['about_text'] ?? '') . "\n\n## Tour packages\n\n";
foreach ($packages as $p) {
    $o .= "- [{$line($p['title'])}]({$base}/packages/view/?slug={$p['slug']}): {$line($p['destination'])}, {$line($p['duration'])}, from INR " . number_format((int)$p['price']) . " per person. {$line($p['summary'])}\n";
}
$o .= "\n## Main pages\n\n- [Home]($base/): Overview, featured packages and current offer\n- [About us]($base/about/): Who we are and how we plan trips\n- [All tour packages]($base/packages/): Every package with prices\n- [Gallery]($base/gallery/): Photos of Kashmir and Ladakh\n- [Contact]($base/contact/): Enquiry form and contact details\n";
if ($faqs) {
    $o .= "\n## Frequently asked questions\n";
    foreach ($faqs as $f) $o .= "\n### {$line($f['question'])}\n\n{$line($f['answer'])}\n";
}
$o .= "\n## Contact\n\n- Enquiry form: $base/contact/\n";
foreach (['phone' => 'Phone', 'email' => 'Email', 'address' => 'Address', 'hours' => 'Hours'] as $k => $label) {
    if (!empty($s[$k])) $o .= "- $label: {$line($s[$k])}\n";
}

header('Content-Type: ' . (isset($_GET['md']) ? 'text/markdown' : 'text/plain') . '; charset=utf-8');
header('Vary: Accept');
header('Cache-Control: no-cache');
echo $o;
