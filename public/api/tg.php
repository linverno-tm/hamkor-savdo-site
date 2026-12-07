<?php
/**
 * «Telegram'da so'rash» — katalogdagi tovar bilan arizalar botini ochadi.
 *
 *   GET /api/tg.php?t=123  ->  302 https://t.me/<arizalar boti>?start=t123
 *
 * Bot nomi saytga build vaqtida ma'lum emas (panelda sozlanadi), shuning uchun havola shu yerdan
 * o'tadi. Bot tovar nomini katalog keshidan topib, mijozdan raqamini so'raydi va ariza yozadi
 * (admin/_lib/mijozbot.php > hs_mb_handle_private). Bot sozlanmagan bo'lsa — mijozlar guruhi.
 */
require __DIR__ . '/../admin/_lib/bootstrap.php';
require_once __DIR__ . '/../admin/_lib/mijozbot.php';

header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');

$t = isset($_GET['t']) && is_string($_GET['t']) ? preg_replace('/\D/', '', substr($_GET['t'], 0, 15)) : '';
$bot = '';
try {
    $bot = (string) hs_mb_bot_username();
} catch (Throwable $e) {
    error_log('HAMKOR SAVDO: tg.php: bot nomi olinmadi: ' . $e->getMessage());
}
if ($bot !== '' && $t !== '') {
    $url = 'https://t.me/' . rawurlencode($bot) . '?start=t' . $t;
} else {
    $sayt = is_file(__DIR__ . '/sayt.json') ? json_decode((string) file_get_contents(__DIR__ . '/sayt.json'), true) : null;
    $guruh = is_array($sayt) && !empty($sayt['settings']['telegramCustomers']) ? (string) $sayt['settings']['telegramCustomers'] : 'hamkorsavdouz_mijozlari';
    $url = 'https://t.me/' . rawurlencode($guruh);
}
header('Location: ' . $url, true, 302);
