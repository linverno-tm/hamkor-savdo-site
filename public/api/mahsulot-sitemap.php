<?php
/**
 * /sitemap-mahsulot.xml (.htaccess -> shu fayl): katalogdagi har tovar sahifasi (/mahsulot/{id}/).
 * Katalog keshidan (kuniga bir marta yangilanadi) — CRM'ga so'rov yo'q. robots.txt da e'lon qilingan.
 */
require __DIR__ . '/../admin/_lib/bootstrap.php';
require_once __DIR__ . '/../admin/_lib/katalog-crm.php';

header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: public, max-age=3600');
$d = hs_kc_enabled() ? hs_kc_load() : null;
$lastmod = $d && preg_match('/^\d{4}-\d{2}-\d{2}/', (string) $d['updated_at'], $m) ? $m[0] : date('Y-m-d');
$site = hs_site_url();
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach ($d ? $d['items'] : array() as $it) {
    echo '<url><loc>' . htmlspecialchars($site . '/mahsulot/' . (int) $it['id'] . '/', ENT_XML1) . '</loc><lastmod>' . $lastmod . "</lastmod></url>\n";
}
echo "</urlset>\n";
