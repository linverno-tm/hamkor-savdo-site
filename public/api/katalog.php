<?php
/**
 * Sayt katalogi — sahifa uchun ro'yxat (app/katalog, yo'nalish sahifalari).
 *
 *   GET /api/katalog.php?t=texnika&q=muzlatgich&p=1&n=24
 *   200 {"items":[{id,name,brand,category,price,monthly,image,places}], "total", "page", "pages", "counts", "months", "updated_at"}
 *
 * Ma'lumot — serverdagi keshdan (admin/_lib/katalog-crm.php: to'liq ro'yxat 10 daqiqada,
 * qoldiq o'zgarishi — CRM xabari bilan bir necha soniyada, api/katalog-xabar.php).
 * Bu so'rov CRM'ga bormaydi — tez javob beradi. Kesh juda eskirgan bo'lsa (cron ishlamay
 * qolgan), javob berilgandan KEYIN fonda bir marta yangilanadi — mijoz kutmaydi.
 */
require __DIR__ . '/../admin/_lib/bootstrap.php';
require_once __DIR__ . '/../admin/_lib/katalog-crm.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo '{"error":"method"}';
    exit;
}

$arg = function ($k, $def = '') {
    return isset($_GET[$k]) && is_string($_GET[$k]) ? $_GET[$k] : $def;
};
$r = hs_kc_query($arg('t'), $arg('q'), (int) $arg('p', '1'), (int) $arg('n', '24'));
// Qisqa kesh: sahifa har 60 s qayta so'raydi, qoldig'i tugagan tovar tez yo'qolsin.
header('Cache-Control: public, max-age=20');
echo json_encode($r, JSON_UNESCAPED_UNICODE);

// Cron ishlamay qolsa ham katalog qotib qolmasin: javobdan keyin fonda (bir jarayon, qulf bilan).
$last = (int) hs_setting('katalog_last_try', '0');
if (hs_kc_enabled() && hs_crm_key() !== '' && time() - $last > HS_KC_STALE) {
    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
        hs_kc_refresh(false);
    }
}
