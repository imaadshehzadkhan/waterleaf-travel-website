<?php
declare(strict_types=1);

// WaterLeaf Travel — REST-ish API.  All calls: /api/index.php?r=<route>
require_once __DIR__ . '/lib.php';

cors();

set_exception_handler(function (Throwable $e) {
    error_log('[waterleaf] ' . $e->getMessage());
    fail('Server error. Please try again.', 500);
});

$r = preg_replace('/[^a-z_.]/', '', strtolower($_GET['r'] ?? ''));
$pdo = db();

switch ($r) {

    // ═════════════════════════ PUBLIC ═════════════════════════

    case 'site': {
        $packages = decode_rows($pdo->query("SELECT * FROM packages WHERE status='published' ORDER BY sort_order, id")->fetchAll());
        json_out([
            'ok' => true,
            'settings' => get_settings(),
            'packages' => $packages,
            'gallery' => decode_rows($pdo->query('SELECT id, image, caption, category FROM gallery ORDER BY sort_order, id')->fetchAll()),
            'testimonials' => decode_rows($pdo->query('SELECT id, name, location, rating, trip, text, image FROM testimonials WHERE is_published=1 ORDER BY sort_order, id')->fetchAll()),
            'faqs' => decode_rows($pdo->query('SELECT id, question, answer FROM faqs WHERE is_published=1 ORDER BY sort_order, id')->fetchAll()),
            'forms' => decode_rows($pdo->query('SELECT id, slug, name, fields, confirmation_message FROM forms WHERE is_active=1')->fetchAll()),
        ]);
    }

    case 'submit': {
        require_method('POST');
        $in = input();
        if (!empty($in['website'])) json_out(['ok' => true, 'message' => 'Thank you!']); // honeypot
        $data = is_array($in['data'] ?? null) ? $in['data'] : [];

        $st = $pdo->prepare('SELECT * FROM forms WHERE slug = ? AND is_active = 1');
        $st->execute([str_in($in, 'form', 80) ?: 'contact']);
        $form = decode_row($st->fetch() ?: null);
        if (!$form) fail('This form is not available right now.');

        // Validate against the form's own field definitions
        $clean = [];
        foreach ($form['fields'] as $f) {
            $name = (string)($f['name'] ?? '');
            if ($name === '') continue;
            $val = str_in($data, $name, 2000);
            if (!empty($f['required']) && $val === '') fail(($f['label'] ?? $name) . ' is required.');
            if ($val !== '' && ($f['type'] ?? '') === 'email' && !filter_var($val, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address.');
            if ($val !== '' && ($f['type'] ?? '') === 'tel' && !preg_match('/^[0-9+()\-\s]{7,20}$/', $val)) fail('Please enter a valid phone number.');
            $clean[$name] = $val;
        }
        $name = $clean['name'] ?? '';
        $email = strtolower($clean['email'] ?? '');
        $phone = $clean['phone'] ?? '';
        if ($email === '' && $phone === '') fail('Please share a phone number or email so we can reach you.');

        $packageId = null;
        $packageTitle = '';
        if (!empty($in['package_id'])) {
            $ps = $pdo->prepare('SELECT id, title FROM packages WHERE id = ?');
            $ps->execute([(int)$in['package_id']]);
            if ($p = $ps->fetch()) { $packageId = (int)$p['id']; $packageTitle = $p['title']; }
        }
        $sourcePage = str_in($in, 'source_page', 255);
        $sourceType = $packageId ? 'package' : (str_in($in, 'utm_campaign', 120) ? 'campaign' : 'form');

        $pdo->beginTransaction();
        // Find or create the contact (match by email, then phone)
        $contactId = null;
        if ($email !== '') {
            $s = $pdo->prepare('SELECT id FROM contacts WHERE email = ? LIMIT 1'); $s->execute([$email]);
            $contactId = $s->fetchColumn() ?: null;
        }
        if (!$contactId && $phone !== '') {
            $digits = preg_replace('/\D/', '', $phone);
            $s = $pdo->prepare("SELECT id FROM contacts WHERE REPLACE(REPLACE(REPLACE(phone,' ',''),'-',''),'+','') LIKE ? LIMIT 1");
            $s->execute(['%' . substr($digits, -10)]);
            $contactId = $s->fetchColumn() ?: null;
        }
        $interest = $packageTitle ?: ($form['name'] ?? '');
        if ($contactId) {
            $pdo->prepare("UPDATE contacts SET name = IF(name='', ?, name), email = IF(email='', ?, email), phone = IF(phone='', ?, phone),
                interests = TRIM(BOTH ', ' FROM IF(LOCATE(?, interests) > 0, interests, CONCAT(interests, ', ', ?))) WHERE id = ?")
                ->execute([$name, $email, $phone, $interest, $interest, $contactId]);
        } else {
            $pdo->prepare('INSERT INTO contacts (name, email, phone, interests, source) VALUES (?,?,?,?,?)')
                ->execute([$name, $email, $phone, $interest, $sourcePage ?: $form['slug']]);
            $contactId = (int)$pdo->lastInsertId();
        }

        $pdo->prepare('INSERT INTO leads (contact_id, form_id, package_id, name, email, phone, travel_date, travellers, message, data, source_page, source_type, utm_source, utm_campaign)
                       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
            ->execute([
                $contactId, $form['id'], $packageId, $name, $email, $phone,
                $clean['travel_date'] ?? '', $clean['travellers'] ?? '', $clean['message'] ?? '',
                json_encode($clean, JSON_UNESCAPED_UNICODE), $sourcePage, $sourceType,
                str_in($in, 'utm_source', 120), str_in($in, 'utm_campaign', 120),
            ]);
        $leadId = (int)$pdo->lastInsertId();
        $pdo->commit();

        // Instant email alert
        $lines = ["New enquiry #$leadId from the website", '', 'Form: ' . $form['name']];
        if ($packageTitle) $lines[] = 'Package: ' . $packageTitle;
        $lines[] = 'Page: ' . $sourcePage;
        foreach ($clean as $k => $v) if ($v !== '') $lines[] = ucfirst(str_replace('_', ' ', $k)) . ': ' . $v;
        send_alert($form['notify_email'] ?: ADMIN_EMAIL, 'New enquiry: ' . ($name ?: $phone) . ($packageTitle ? " — $packageTitle" : ''), implode("\n", $lines));

        json_out(['ok' => true, 'message' => $form['confirmation_message']]);
    }

    // ═════════════════════════ AUTH ═════════════════════════

    case 'login': {
        require_method('POST');
        $in = input();
        $st = $pdo->prepare('SELECT * FROM admins WHERE email = ?');
        $st->execute([strtolower(str_in($in, 'email', 190))]);
        $a = $st->fetch();
        if (!$a || !password_verify((string)($in['password'] ?? ''), $a['password_hash'])) {
            usleep(800000);
            fail('Incorrect email or password', 401);
        }
        $token = bin2hex(random_bytes(32));
        $pdo->prepare('DELETE FROM admin_tokens WHERE expires_at < NOW()')->execute();
        $pdo->prepare('INSERT INTO admin_tokens (token, admin_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? HOUR))')
            ->execute([hash('sha256', $token), $a['id'], TOKEN_TTL_HOURS]);
        json_out(['ok' => true, 'token' => $token, 'admin' => ['id' => (int)$a['id'], 'name' => $a['name'], 'email' => $a['email']]]);
    }

    case 'logout': {
        $t = bearer_token();
        if ($t) $pdo->prepare('DELETE FROM admin_tokens WHERE token = ?')->execute([hash('sha256', $t)]);
        json_out(['ok' => true]);
    }
}

// ═════════════════════════ ADMIN (token required) ═════════════════════════
$admin = require_admin();
$in = input();

switch ($r) {

    case 'me':
        json_out(['ok' => true, 'admin' => $admin]);

    case 'password': {
        require_method('POST');
        $st = $pdo->prepare('SELECT password_hash FROM admins WHERE id = ?'); $st->execute([$admin['id']]);
        if (!password_verify((string)($in['current'] ?? ''), (string)$st->fetchColumn())) fail('Current password is incorrect');
        $new = (string)($in['new'] ?? '');
        if (strlen($new) < 8) fail('New password must be at least 8 characters');
        $pdo->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $admin['id']]);
        json_out(['ok' => true]);
    }

    // ───────── Dashboard home ─────────
    case 'stats': {
        $one = fn(string $sql) => (int)$pdo->query($sql)->fetchColumn();
        $byDay = $pdo->query("SELECT DATE(created_at) d, COUNT(*) c FROM leads WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY) GROUP BY DATE(created_at)")->fetchAll(PDO::FETCH_KEY_PAIR);
        $series = [];
        for ($i = 13; $i >= 0; $i--) { $d = date('Y-m-d', strtotime("-$i day")); $series[] = ['date' => $d, 'count' => (int)($byDay[$d] ?? 0)]; }
        json_out([
            'ok' => true,
            'cards' => [
                'new_leads' => $one("SELECT COUNT(*) FROM leads WHERE stage='new'"),
                'enquiries_week' => $one('SELECT COUNT(*) FROM leads WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'),
                'followups_today' => $one("SELECT COUNT(*) FROM followups WHERE status='pending' AND DATE(due_at) = CURDATE()"),
                'followups_overdue' => $one("SELECT COUNT(*) FROM followups WHERE status='pending' AND due_at < NOW() AND DATE(due_at) < CURDATE()"),
                'live_packages' => $one("SELECT COUNT(*) FROM packages WHERE status='published'"),
                'contacts' => $one('SELECT COUNT(*) FROM contacts'),
                'converted' => $one("SELECT COUNT(*) FROM leads WHERE stage='converted'"),
                'total_leads' => $one('SELECT COUNT(*) FROM leads'),
            ],
            'stages' => $pdo->query('SELECT stage, COUNT(*) c FROM leads GROUP BY stage')->fetchAll(PDO::FETCH_KEY_PAIR),
            'sources' => $pdo->query('SELECT source_type, COUNT(*) c FROM leads GROUP BY source_type')->fetchAll(PDO::FETCH_KEY_PAIR),
            'series' => $series,
            'recent_leads' => decode_rows($pdo->query('SELECT l.id, l.name, l.phone, l.stage, l.source_type, l.created_at, p.title package FROM leads l LEFT JOIN packages p ON p.id=l.package_id ORDER BY l.id DESC LIMIT 6')->fetchAll()),
            'today_followups' => decode_rows($pdo->query("SELECT f.*, c.name contact_name, c.phone contact_phone FROM followups f JOIN contacts c ON c.id=f.contact_id WHERE f.status='pending' AND DATE(f.due_at) <= CURDATE() ORDER BY f.due_at LIMIT 8")->fetchAll()),
        ]);
    }

    // ───────── Packages ─────────
    case 'packages':
        json_out(['ok' => true, 'items' => decode_rows($pdo->query('SELECT p.*, (SELECT COUNT(*) FROM leads l WHERE l.package_id=p.id) leads FROM packages p ORDER BY sort_order, id')->fetchAll())]);

    case 'package.save': {
        require_method('POST');
        $id = (int)($in['id'] ?? 0);
        $title = str_in($in, 'title', 190);
        if ($title === '') fail('Title is required');
        $slug = slugify(str_in($in, 'slug', 190) ?: $title);
        $chk = $pdo->prepare('SELECT id FROM packages WHERE slug = ? AND id <> ?'); $chk->execute([$slug, $id]);
        if ($chk->fetch()) $slug .= '-' . substr((string)time(), -4);
        $arr = fn($k) => json_encode(array_values(array_filter((array)($in[$k] ?? []), fn($x) => $x !== '' && $x !== null)), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $vals = [
            $title, $slug, str_in($in, 'destination', 255), str_in($in, 'category', 60), str_in($in, 'duration', 60),
            max(0, (int)($in['price'] ?? 0)), ($in['old_price'] ?? '') === '' || $in['old_price'] === null ? null : (int)$in['old_price'],
            str_in($in, 'image', 255), $arr('gallery'), str_in($in, 'summary', 3000),
            $arr('highlights'), $arr('inclusions'), $arr('exclusions'), $arr('itinerary'),
            !empty($in['is_featured']) ? 1 : 0, !empty($in['is_seasonal']) ? 1 : 0,
            ($in['status'] ?? '') === 'published' ? 'published' : 'draft', (int)($in['sort_order'] ?? 0),
        ];
        $cols = 'title=?, slug=?, destination=?, category=?, duration=?, price=?, old_price=?, image=?, gallery=?, summary=?, highlights=?, inclusions=?, exclusions=?, itinerary=?, is_featured=?, is_seasonal=?, status=?, sort_order=?';
        if ($id) {
            $pdo->prepare("UPDATE packages SET $cols WHERE id=?")->execute([...$vals, $id]);
        } else {
            $pdo->prepare("INSERT INTO packages SET $cols")->execute($vals);
            $id = (int)$pdo->lastInsertId();
        }
        json_out(['ok' => true, 'id' => $id, 'slug' => $slug]);
    }

    case 'package.status': {
        require_method('POST');
        $pdo->prepare('UPDATE packages SET status=? WHERE id=?')->execute([($in['status'] ?? '') === 'published' ? 'published' : 'draft', (int)($in['id'] ?? 0)]);
        json_out(['ok' => true]);
    }

    case 'package.delete':
        require_method('POST');
        $pdo->prepare('DELETE FROM packages WHERE id=?')->execute([(int)($in['id'] ?? 0)]);
        json_out(['ok' => true]);

    // ───────── Uploads ─────────
    case 'upload': {
        require_method('POST');
        $f = $_FILES['file'] ?? null;
        if (!$f || $f['error'] !== UPLOAD_ERR_OK) fail('Upload failed');
        if ($f['size'] > 8 * 1024 * 1024) fail('Image must be under 8 MB');
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
        $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'][$mime] ?? null;
        if (!$ext || !@getimagesize($f['tmp_name'])) fail('Only JPG, PNG, WEBP or GIF images are allowed');
        if (!is_dir(UPLOAD_DIR)) mkdir(UPLOAD_DIR, 0755, true);
        $name = date('Ymd') . '-' . bin2hex(random_bytes(6)) . '.' . $ext;
        if (!move_uploaded_file($f['tmp_name'], UPLOAD_DIR . '/' . $name)) fail('Could not save the image');
        json_out(['ok' => true, 'url' => UPLOAD_URL . '/' . $name]);
    }

    // ───────── Leads ─────────
    case 'leads':
    case 'leads.export': {
        $where = ['1=1']; $args = [];
        if ($q = str_in($_GET, 'q', 100)) { $where[] = '(l.name LIKE ? OR l.email LIKE ? OR l.phone LIKE ? OR l.message LIKE ?)'; array_push($args, "%$q%", "%$q%", "%$q%", "%$q%"); }
        foreach (['stage' => 'l.stage', 'source_type' => 'l.source_type'] as $k => $col) if ($v = str_in($_GET, $k, 40)) { $where[] = "$col = ?"; $args[] = $v; }
        foreach (['form_id' => 'l.form_id', 'package_id' => 'l.package_id', 'contact_id' => 'l.contact_id'] as $k => $col) if (!empty($_GET[$k])) { $where[] = "$col = ?"; $args[] = (int)$_GET[$k]; }
        if ($v = str_in($_GET, 'from', 10)) { $where[] = 'l.created_at >= ?'; $args[] = $v . ' 00:00:00'; }
        if ($v = str_in($_GET, 'to', 10)) { $where[] = 'l.created_at <= ?'; $args[] = $v . ' 23:59:59'; }
        $st = $pdo->prepare('SELECT l.*, p.title package, f.name form FROM leads l LEFT JOIN packages p ON p.id=l.package_id LEFT JOIN forms f ON f.id=l.form_id WHERE ' . implode(' AND ', $where) . ' ORDER BY l.id DESC LIMIT 1000');
        $st->execute($args);
        $rows = $st->fetchAll();
        if ($r === 'leads.export') {
            csv_out('waterleaf-leads-' . date('Y-m-d') . '.csv', array_map(fn($l) => [
                'ID' => $l['id'], 'Date' => $l['created_at'], 'Name' => $l['name'], 'Phone' => $l['phone'], 'Email' => $l['email'],
                'Stage' => $l['stage'], 'Source' => $l['source_type'], 'Form' => $l['form'], 'Package' => $l['package'], 'Page' => $l['source_page'],
                'Travel date' => $l['travel_date'], 'Travellers' => $l['travellers'], 'Message' => $l['message'], 'Campaign' => $l['utm_campaign'], 'Notes' => $l['notes'],
            ], $rows));
        }
        json_out(['ok' => true, 'items' => decode_rows($rows)]);
    }

    case 'lead.update': {
        require_method('POST');
        $id = (int)($in['id'] ?? 0);
        $stages = ['new', 'contacted', 'qualified', 'proposal', 'converted', 'lost'];
        if (isset($in['stage'])) {
            if (!in_array($in['stage'], $stages, true)) fail('Invalid stage');
            $pdo->prepare('UPDATE leads SET stage=? WHERE id=?')->execute([$in['stage'], $id]);
            if ($in['stage'] === 'converted') $pdo->prepare("UPDATE contacts c JOIN leads l ON l.contact_id=c.id SET c.status='customer' WHERE l.id=?")->execute([$id]);
        }
        if (array_key_exists('notes', $in)) $pdo->prepare('UPDATE leads SET notes=? WHERE id=?')->execute([str_in($in, 'notes'), $id]);
        json_out(['ok' => true]);
    }

    case 'lead.delete':
        require_method('POST');
        $pdo->prepare('DELETE FROM leads WHERE id=?')->execute([(int)($in['id'] ?? 0)]);
        json_out(['ok' => true]);

    // ───────── Contacts ─────────
    case 'contacts':
    case 'contacts.export': {
        $where = ['1=1']; $args = [];
        if ($q = str_in($_GET, 'q', 100)) { $where[] = '(c.name LIKE ? OR c.email LIKE ? OR c.phone LIKE ? OR c.city LIKE ? OR c.interests LIKE ?)'; array_push($args, "%$q%", "%$q%", "%$q%", "%$q%", "%$q%"); }
        if ($v = str_in($_GET, 'status', 20)) { $where[] = 'c.status = ?'; $args[] = $v; }
        $st = $pdo->prepare('SELECT c.*, (SELECT COUNT(*) FROM leads l WHERE l.contact_id=c.id) enquiries, (SELECT MAX(created_at) FROM leads l WHERE l.contact_id=c.id) last_enquiry FROM contacts c WHERE ' . implode(' AND ', $where) . ' ORDER BY c.updated_at DESC LIMIT 1000');
        $st->execute($args);
        $rows = $st->fetchAll();
        if ($r === 'contacts.export') {
            csv_out('waterleaf-contacts-' . date('Y-m-d') . '.csv', array_map(fn($c) => [
                'ID' => $c['id'], 'Name' => $c['name'], 'Phone' => $c['phone'], 'Email' => $c['email'], 'City' => $c['city'],
                'Status' => $c['status'], 'Interests' => $c['interests'], 'Enquiries' => $c['enquiries'], 'Last enquiry' => $c['last_enquiry'], 'Notes' => $c['notes'], 'Created' => $c['created_at'],
            ], $rows));
        }
        json_out(['ok' => true, 'items' => decode_rows($rows)]);
    }

    case 'contact': {
        $id = (int)($_GET['id'] ?? 0);
        $st = $pdo->prepare('SELECT * FROM contacts WHERE id=?'); $st->execute([$id]);
        $c = $st->fetch();
        if (!$c) fail('Contact not found', 404);
        $l = $pdo->prepare('SELECT l.*, p.title package, f.name form FROM leads l LEFT JOIN packages p ON p.id=l.package_id LEFT JOIN forms f ON f.id=l.form_id WHERE l.contact_id=? ORDER BY l.id DESC'); $l->execute([$id]);
        $i = $pdo->prepare('SELECT * FROM interactions WHERE contact_id=? ORDER BY id DESC'); $i->execute([$id]);
        $f = $pdo->prepare('SELECT * FROM followups WHERE contact_id=? ORDER BY status, due_at'); $f->execute([$id]);
        json_out(['ok' => true, 'contact' => decode_row($c), 'leads' => decode_rows($l->fetchAll()), 'interactions' => decode_rows($i->fetchAll()), 'followups' => decode_rows($f->fetchAll())]);
    }

    case 'contact.save': {
        require_method('POST');
        $id = (int)($in['id'] ?? 0);
        $vals = [str_in($in, 'name', 160), strtolower(str_in($in, 'email', 190)), str_in($in, 'phone', 40), str_in($in, 'city', 120), str_in($in, 'interests', 500), str_in($in, 'notes'), ($in['status'] ?? '') === 'customer' ? 'customer' : 'enquirer'];
        if ($vals[0] === '' && $vals[2] === '') fail('Name or phone is required');
        if ($id) {
            $pdo->prepare('UPDATE contacts SET name=?, email=?, phone=?, city=?, interests=?, notes=?, status=? WHERE id=?')->execute([...$vals, $id]);
        } else {
            $pdo->prepare("INSERT INTO contacts (name, email, phone, city, interests, notes, status, source) VALUES (?,?,?,?,?,?,?, 'dashboard')")->execute($vals);
            $id = (int)$pdo->lastInsertId();
        }
        json_out(['ok' => true, 'id' => $id]);
    }

    case 'contact.delete':
        require_method('POST');
        $pdo->prepare('DELETE FROM contacts WHERE id=?')->execute([(int)($in['id'] ?? 0)]);
        json_out(['ok' => true]);

    // ───────── Follow-ups & interactions ─────────
    case 'followups': {
        $scope = $_GET['scope'] ?? 'pending';
        $where = match ($scope) {
            'today' => "f.status='pending' AND DATE(f.due_at)=CURDATE()",
            'overdue' => "f.status='pending' AND DATE(f.due_at) < CURDATE()",
            'upcoming' => "f.status='pending' AND DATE(f.due_at) > CURDATE()",
            'done' => "f.status='done'",
            'all' => '1=1',
            default => "f.status='pending'",
        };
        $rows = $pdo->query("SELECT f.*, c.name contact_name, c.phone contact_phone, c.email contact_email FROM followups f JOIN contacts c ON c.id=f.contact_id WHERE $where ORDER BY " . ($scope === 'done' ? 'f.completed_at DESC' : 'f.due_at') . ' LIMIT 500')->fetchAll();
        json_out(['ok' => true, 'items' => decode_rows($rows)]);
    }

    case 'followup.save': {
        require_method('POST');
        $id = (int)($in['id'] ?? 0);
        $contactId = (int)($in['contact_id'] ?? 0);
        $due = str_in($in, 'due_at', 25);
        if (!$contactId || !strtotime($due)) fail('Contact and due date are required');
        $vals = [$contactId, !empty($in['lead_id']) ? (int)$in['lead_id'] : null, date('Y-m-d H:i:s', strtotime($due)), str_in($in, 'type', 30) ?: 'call', str_in($in, 'note')];
        if ($id) $pdo->prepare('UPDATE followups SET contact_id=?, lead_id=?, due_at=?, type=?, note=? WHERE id=?')->execute([...$vals, $id]);
        else $pdo->prepare('INSERT INTO followups (contact_id, lead_id, due_at, type, note) VALUES (?,?,?,?,?)')->execute($vals);
        json_out(['ok' => true]);
    }

    case 'followup.complete': {
        require_method('POST');
        $id = (int)($in['id'] ?? 0);
        $st = $pdo->prepare('SELECT * FROM followups WHERE id=?'); $st->execute([$id]);
        $f = $st->fetch();
        if (!$f) fail('Follow-up not found', 404);
        $pdo->prepare("UPDATE followups SET status='done', completed_at=NOW() WHERE id=?")->execute([$id]);
        $outcome = str_in($in, 'outcome');
        $pdo->prepare('INSERT INTO interactions (contact_id, lead_id, type, note, created_by) VALUES (?,?,?,?,?)')
            ->execute([$f['contact_id'], $f['lead_id'], $f['type'], 'Follow-up completed' . ($f['note'] ? ': ' . $f['note'] : '') . ($outcome ? " — $outcome" : ''), $admin['name']]);
        json_out(['ok' => true]);
    }

    case 'followup.delete':
        require_method('POST');
        $pdo->prepare('DELETE FROM followups WHERE id=?')->execute([(int)($in['id'] ?? 0)]);
        json_out(['ok' => true]);

    case 'interaction.add': {
        require_method('POST');
        $cid = (int)($in['contact_id'] ?? 0);
        if (!$cid || str_in($in, 'note') === '') fail('Contact and note are required');
        $pdo->prepare('INSERT INTO interactions (contact_id, lead_id, type, note, created_by) VALUES (?,?,?,?,?)')
            ->execute([$cid, !empty($in['lead_id']) ? (int)$in['lead_id'] : null, str_in($in, 'type', 30) ?: 'note', str_in($in, 'note'), $admin['name']]);
        json_out(['ok' => true]);
    }

    // ───────── Forms ─────────
    case 'forms':
        json_out(['ok' => true, 'items' => decode_rows($pdo->query('SELECT f.*, (SELECT COUNT(*) FROM leads l WHERE l.form_id=f.id) submissions, (SELECT COUNT(*) FROM leads l WHERE l.form_id=f.id AND l.stage=\'new\') unread FROM forms f ORDER BY id')->fetchAll())]);

    case 'form.save': {
        require_method('POST');
        $id = (int)($in['id'] ?? 0);
        $fields = [];
        foreach ((array)($in['fields'] ?? []) as $f) {
            $name = preg_replace('/[^a-z0-9_]/', '', strtolower((string)($f['name'] ?? '')));
            if ($name === '') continue;
            $type = in_array($f['type'] ?? '', ['text', 'email', 'tel', 'date', 'number', 'textarea', 'select'], true) ? $f['type'] : 'text';
            $fields[] = ['name' => $name, 'label' => mb_substr((string)($f['label'] ?? $name), 0, 120), 'type' => $type, 'required' => !empty($f['required']),
                'options' => $type === 'select' ? array_values(array_filter(array_map('trim', (array)($f['options'] ?? [])))) : []];
        }
        if (!$fields) fail('A form needs at least one field');
        $notify = str_in($in, 'notify_email', 190);
        if ($notify !== '' && !filter_var($notify, FILTER_VALIDATE_EMAIL)) fail('Notification email is not valid');
        $vals = [str_in($in, 'name', 160) ?: 'Untitled form', json_encode($fields, JSON_UNESCAPED_UNICODE), str_in($in, 'confirmation_message', 500) ?: 'Thank you!', $notify, !empty($in['is_active']) ? 1 : 0];
        if ($id) {
            $pdo->prepare('UPDATE forms SET name=?, fields=?, confirmation_message=?, notify_email=?, is_active=? WHERE id=?')->execute([...$vals, $id]);
        } else {
            $slug = slugify(str_in($in, 'slug', 80) ?: $vals[0]);
            $pdo->prepare('INSERT INTO forms (name, fields, confirmation_message, notify_email, is_active, slug) VALUES (?,?,?,?,?,?)')->execute([...$vals, $slug]);
            $id = (int)$pdo->lastInsertId();
        }
        json_out(['ok' => true, 'id' => $id]);
    }

    case 'form.delete': {
        require_method('POST');
        $id = (int)($in['id'] ?? 0);
        $st = $pdo->prepare('SELECT slug FROM forms WHERE id=?'); $st->execute([$id]);
        if (in_array($st->fetchColumn(), ['contact', 'package-enquiry'], true)) fail('The built-in contact and package forms cannot be deleted (you can deactivate them instead).');
        $pdo->prepare('DELETE FROM forms WHERE id=?')->execute([$id]);
        json_out(['ok' => true]);
    }

    // ───────── Content ─────────
    case 'settings':
        json_out(['ok' => true, 'settings' => get_settings()]);

    case 'settings.save': {
        require_method('POST');
        $st = $pdo->prepare('INSERT INTO settings (skey, svalue) VALUES (?, ?) ON DUPLICATE KEY UPDATE svalue = VALUES(svalue)');
        foreach ((array)($in['settings'] ?? []) as $k => $v) {
            if (preg_match('/^[a-z0-9_]{1,80}$/', (string)$k)) $st->execute([$k, mb_substr((string)$v, 0, 5000)]);
        }
        json_out(['ok' => true]);
    }

    case 'collection':
    case 'collection.save':
    case 'collection.delete': {
        $defs = [
            'gallery' => ['image', 'caption', 'category', 'sort_order'],
            'testimonials' => ['name', 'location', 'rating', 'trip', 'text', 'image', 'is_published', 'sort_order'],
            'faqs' => ['question', 'answer', 'is_published', 'sort_order'],
        ];
        $table = $_GET['t'] ?? '';
        if (!isset($defs[$table])) fail('Unknown collection');
        if ($r === 'collection') json_out(['ok' => true, 'items' => decode_rows($pdo->query("SELECT * FROM $table ORDER BY sort_order, id")->fetchAll())]);
        require_method('POST');
        $id = (int)($in['id'] ?? 0);
        if ($r === 'collection.delete') {
            $pdo->prepare("DELETE FROM $table WHERE id=?")->execute([$id]);
            json_out(['ok' => true]);
        }
        $cols = $defs[$table];
        $vals = array_map(fn($c) => in_array($c, ['rating', 'is_published', 'sort_order'], true) ? (int)($in[$c] ?? ($c === 'is_published' ? 1 : 0)) : str_in($in, $c), $cols);
        $set = implode(', ', array_map(fn($c) => "$c=?", $cols));
        if ($id) $pdo->prepare("UPDATE $table SET $set WHERE id=?")->execute([...$vals, $id]);
        else { $pdo->prepare("INSERT INTO $table SET $set")->execute($vals); $id = (int)$pdo->lastInsertId(); }
        json_out(['ok' => true, 'id' => $id]);
    }

    default:
        fail('Unknown route', 404);
}
