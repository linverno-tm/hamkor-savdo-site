<?php
/**
 * CRM'dan tezkor xabar: do'konda shu tovarlarning qoldig'i tugadi yoki paydo bo'ldi, narxi,
 * ustamasi, aksiyasi, nomi yoki rasmi o'zgardi (egasi: «narx … o'zgarsa u ham yangilanib tursin»).
 *
 *   POST /api/katalog-xabar.php   Authorization: Bearer <katalog_xabar_kalit>   {"ids":[1,2,3]}
 *   {"full":true} — umumiy ustama, $ kursi o'zgardi yoki birdaniga juda ko'p tovar (tilla kunlik
 *   narxi): to'liq ro'yxat qayta olinadi.
 *   202 {"ok":true}   401 kalit   400 ids
 *
 * CRM tomoni: hamkor-crm, src/domain/integrations/sayt-katalog (SAYT_KATALOG_XABAR_KALIT).
 * Xabarning ichidagi narsaga ishonilmaydi — faqat id'lar olinadi va o'sha tovarlar CRM'dan
 * (o'z kaliti bilan) qayta so'raladi. Javob darhol qaytadi, yangilash undan keyin.
 */
require __DIR__ . '/../admin/_lib/bootstrap.php';
require_once __DIR__ . '/../admin/_lib/katalog-crm.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

$javob = function ($code, $body) {
    http_response_code($code);
    echo json_encode($body);
};

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $javob(405, array('ok' => false, 'error' => 'method'));
    exit;
}
$key = hs_kc_push_key();
$auth = isset($_SERVER['HTTP_AUTHORIZATION']) ? (string) $_SERVER['HTTP_AUTHORIZATION']
    : (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION']) ? (string) $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] : '');
if ($auth === '' && function_exists('getallheaders')) {
    foreach ((array) getallheaders() as $hk => $hv) {
        if (strtolower((string) $hk) === 'authorization') {
            $auth = (string) $hv;
        }
    }
}
$given = preg_match('/^\s*Bearer\s+(\S+)\s*$/i', $auth, $m) ? $m[1] : '';
if ($key === '' || $given === '' || !hash_equals($key, $given)) {
    $javob(401, array('ok' => false, 'error' => 'kalit'));
    exit;
}
$raw = (string) file_get_contents('php://input', false, null, 0, 65536);
$data = json_decode($raw, true);
$ids = array();
if (is_array($data) && isset($data['ids']) && is_array($data['ids'])) {
    foreach ($data['ids'] as $id) {
        if (is_int($id) && $id > 0) {
            $ids[$id] = true;
        }
    }
}
$ids = array_keys($ids);
$full = is_array($data) && isset($data['full']) && $data['full'] === true;
if (!$full && (!$ids || count($ids) > 500)) {
    $javob(400, array('ok' => false, 'error' => 'ids'));
    exit;
}
$javob(202, array('ok' => true));
if (function_exists('fastcgi_finish_request')) {
    fastcgi_finish_request();
}
@set_time_limit(120);
ignore_user_abort(true);
if (hs_kc_enabled() && hs_crm_key() !== '') {
    list($ok, $msg) = $full ? hs_kc_refresh(true) : hs_kc_refresh_ids($ids);
    if (!$ok && $msg !== 'band') {
        error_log("HAMKOR SAVDO: katalog xabari bajarilmadi — {$msg}");
    }
}
