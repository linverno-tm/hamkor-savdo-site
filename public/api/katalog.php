<?php
/**
 * Sayt katalogi — sahifa uchun ro'yxat (app/katalog, yo'nalish sahifalari).
 *
 *   GET /api/katalog.php?t=texnika&q=muzlatgich&p=1&n=24[&f=asaka][&k=Uzuk][&g=2-4]
 *   f — shahar (filial filtri), k — tilla turi, g — tilla vazni oralig'i (katalog-crm.php > hs_kc_query)
 *   200 {"items":[{id,name,brand,category,image,places,branches}], "total", "page", "pages", "counts", "updated_at"}
 *
 * Ma'lumot — serverdagi keshdan (admin/_lib/katalog-crm.php: CRM'dan kuniga bir marta, tunda).
 * Narx yo'q — mijoz narx va aniq qoldiqni qo'ng'iroq yoki ariza orqali biladi.
 * Bu so'rov CRM'ga bormaydi — tez javob beradi. Kesh juda eskirgan bo'lsa (cron 1,5 kun
 * ishlamagan), javob berilgandan KEYIN fonda bir marta yangilanadi — mijoz kutmaydi.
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
$r = hs_kc_query($arg('t'), $arg('q'), (int) $arg('p', '1'), (int) $arg('n', '24'),
    array('f' => $arg('f'), 'k' => $arg('k'), 'g' => $arg('g')));
// Ro'yxat kuniga bir marta o'zgaradi — brauzer va Cloudflare 10 daqiqa keshlaydi.
header('Cache-Control: public, max-age=600');
echo json_encode($r, JSON_UNESCAPED_UNICODE);

// Cron ishlamay qolsa ham katalog qotib qolmasin: javobdan keyin fonda (bir jarayon, qulf bilan).
$eskirgan = time() - (int) hs_setting('katalog_last_ok', '0') > HS_KC_STALE
    && time() - (int) hs_setting('katalog_last_try', '0') > HS_KC_TTL;
if (hs_kc_enabled() && hs_crm_key() !== '' && $eskirgan) {
    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
        hs_kc_refresh(false);
    }
}
