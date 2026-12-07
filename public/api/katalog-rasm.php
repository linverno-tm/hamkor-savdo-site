<?php
/**
 * Katalog rasmi: /api/katalog-rasm.php?id=N — CRM'dan bir marta olib kichraytirilgan nusxa
 * (admin/_data/katalog/rasm, vebdan yopiq papka). Rasm id'si o'zgarmaydi — uzoq kesh.
 */
require __DIR__ . '/../admin/_lib/bootstrap.php';
require_once __DIR__ . '/../admin/_lib/katalog-crm.php';

$id = isset($_GET['id']) && is_string($_GET['id']) && preg_match('/^\d{1,15}$/', $_GET['id']) ? (int) $_GET['id'] : 0;
$f = $id > 0 ? hs_kc_img_file($id) : '';
header('X-Content-Type-Options: nosniff');
if ($f === '' || !is_file($f)) {
    http_response_code(404);
    header('Cache-Control: no-store');
    exit;
}
$info = @getimagesize($f);
header('Content-Type: ' . ($info && !empty($info['mime']) ? $info['mime'] : 'image/jpeg'));
header('Content-Length: ' . filesize($f));
header('Cache-Control: public, max-age=31536000, immutable');
readfile($f);
