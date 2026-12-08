<?php
/**
 * Mahsulot sahifasi: /mahsulot/{id}/ (.htaccess -> api/mahsulot.php?id=N). 07.12.2026.
 *
 * Next build bitta shablon yasaydi (app/mahsulot/shablon -> /mahsulot/shablon/index.html, to'g'ridan-to'g'ri
 * ochilmaydi). Bu fayl shablondagi HSX…XSH belgilarini katalog keshidagi tovar bilan almashtiradi
 * (admin/_lib/katalog-crm.php; CRM'dan kuniga bir marta), Product + BreadcrumbList JSON-LD qo'yadi
 * (Offer va narx YO'Q — egasining qarori) va natijani tovar bo'yicha keshlaydi:
 * _data/katalog/sahifa/{id}.html. Kesh katalog, shablon yoki videolar.json yangilansa o'zi eskiradi.
 * Mijoz so'rovi CRM'ga bormaydi: oddiy holatda — bitta fayl o'qish.
 *
 * Katalogda yo'q tovar (sotilib ketgan) — 404 sahifasi, status 410 emas: ertaga yana kelishi mumkin.
 */
require __DIR__ . '/../admin/_lib/bootstrap.php';
require_once __DIR__ . '/../admin/_lib/katalog-crm.php';

header('X-Content-Type-Options: nosniff');

$id = isset($_GET['id']) && is_string($_GET['id']) && preg_match('/^\d{1,15}$/', $_GET['id']) ? (int) $_GET['id'] : 0;
$shablon = __DIR__ . '/../mahsulot/shablon/index.html';

function hs_mp_404()
{
    http_response_code(404);
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: public, max-age=300');
    $f = __DIR__ . '/../404.html';
    if (is_file($f)) {
        readfile($f);
    } else {
        echo '<!doctype html><meta charset="utf-8"><title>Topilmadi</title><p>Mahsulot topilmadi. <a href="/katalog/">Katalog</a>';
    }
    exit;
}

/**
 * Shablonga qo'yiladigan qiymat. Belgi HTML matnida, atributda (qo'shtirnoq ichida) va React
 * ma'lumotida (JS satri ichidagi JSON satri) turadi — shu uchala joyda ham ma'nosi o'zgarmaydigan
 * belgilargina qoldiriladi: " \ < > & $ ` va boshqaruv belgilari olib tashlanadi.
 */
function hs_mp_qiymat($s)
{
    $s = preg_replace('/[\x00-\x1F\x7F\x{2028}\x{2029}"\\\\<>&$`]/u', '', (string) $s);
    return trim(preg_replace('/\s+/u', ' ', $s));
}

if ($id <= 0 || !is_file($shablon)) {
    hs_mp_404();
}
$kat = hs_kc_enabled() ? hs_kc_load() : null;
$it = null;
foreach ($kat ? $kat['items'] : array() as $x) {
    if ((int) $x['id'] === $id) {
        $it = $x;
        break;
    }
}
if (!$it) {
    hs_mp_404();
}

$videoFile = __DIR__ . '/tovar-media.json';
$keshDir = hs_kc_dir() . '/sahifa';
$kesh = $keshDir . '/' . $id . '.html';
$yangi = max((int) @filemtime(hs_kc_file()), (int) @filemtime($shablon), (int) @filemtime($videoFile), (int) @filemtime(__FILE__));

if (is_file($kesh) && filemtime($kesh) >= $yangi) {
    $html = (string) file_get_contents($kesh);
} else {
    $html = hs_mp_render($it, (string) file_get_contents($shablon), $kat['updated_at'], $videoFile);
    if (!is_dir($keshDir)) {
        @mkdir($keshDir, 0700, true);
    }
    @file_put_contents($kesh . '.tmp', $html) && @rename($kesh . '.tmp', $kesh);
}

header('Content-Type: text/html; charset=utf-8');
// Ro'yxat kuniga bir marta o'zgaradi.
header('Cache-Control: public, max-age=600');
/* Sahifadagi ichki skriptlar (React ma'lumoti) shablondagidan farq qiladi — tools/csp.mjs dagi kabi
   hash'lar shu yerda qayta hisoblanadi (Report-Only; asosiy CSP .htaccess da). */
$hash = array();
if (preg_match_all('#<script\b([^>]*)>([\s\S]*?)</script>#i', $html, $mm, PREG_SET_ORDER)) {
    foreach ($mm as $m) {
        if (preg_match('/\bsrc\s*=/i', $m[1]) || (preg_match('/\btype\s*=\s*"([^"]*)"/i', $m[1], $tp) && !in_array(strtolower($tp[1]), array('text/javascript', 'module'), true))) {
            continue;
        }
        $hash["'sha256-" . base64_encode(hash('sha256', $m[2], true)) . "'"] = true;
    }
}
header("Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self' 'wasm-unsafe-eval' " . implode(' ', array_keys($hash))
    . " https://mc.yandex.ru https://mc.yandex.com https://yastatic.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' blob: https://mc.yandex.ru https://mc.yandex.com https://yastatic.net; frame-src https://t.me https://mc.yandex.ru https://mc.yandex.com https://yastatic.net; object-src 'none'; base-uri 'self'; form-action 'self'; report-uri /api/csp.php");
echo $html;

/** Shablon + tovar -> tayyor HTML. */
function hs_mp_render($it, $tpl, $updatedAt, $videoFile)
{
    $sayt = is_file(__DIR__ . '/sayt.json') ? json_decode((string) file_get_contents(__DIR__ . '/sayt.json'), true) : array();
    $M = isset($sayt['settings']['installmentMonthsMax']) ? (int) $sayt['settings']['installmentMonthsMax'] : 12;
    $tel = isset($sayt['settings']['phone']) ? (string) $sayt['settings']['phone'] : '+998333420880';
    foreach ($it['branches'] as $b) {
        foreach (isset($sayt['branches']) ? $sayt['branches'] : array() as $sb) {
            if ($sb['id'] === $b && !empty($sb['phone'])) {
                $tel = (string) $sb['phone'];
                break 2;
            }
        }
    }
    $pub = hs_kc_public_item($it);
    $catL = array('texnika' => 'Texnika', 'mebel' => 'Mebel', 'tilla' => 'Tilla', 'skuter' => 'Skuter');
    $catPage = array('texnika' => '/texnika/', 'mebel' => '/mebel/', 'tilla' => '/tilla/', 'skuter' => '/skuter/');
    $cat = $it['category'];
    $nom = hs_mp_qiymat($it['name']);
    $joy = hs_mp_qiymat(implode(', ', $pub['places']));
    // Rasmi yo'q tovar — turkum namunasi (public/api/turkumlar.json), «namuna» belgisi bilan; JSON-LD da rasm bo'lmaydi.
    $img = $pub['image'] ?: $pub['turkum']['rasm'];
    list($tur, $g) = hs_kc_tilla($it['name']);
    $isTilla = $cat === 'tilla';
    $isTel = $cat === 'texnika' && preg_match('/smartfon|smartphone|telefon|iphone|redmi|poco|galaxy [asmz]\d|honor \d|tecno|infinix|realme/iu', $it['name']);
    $sana = preg_match('/^\d{4}-(\d{2})-(\d{2})/', (string) $updatedAt, $sm) ? $sm[2] . '.' . $sm[1] : date('d.m');
    // Do'kondan qo'shimcha media (public/api/tovar-media.json, katalog-crm.php > hs_kc_media): ikkinchi foto,
    // qisqa video, 360° kadrlar, Telegram posti. Bo'lmasa galereyada faqat asosiy foto.
    $media = hs_kc_media($it['id']);
    $video = isset($media['tg']) ? $media['tg'] : '';
    $site = hs_site_url();
    $title = $nom . ' — ' . $M . " oygacha muddatli to'lovga | HAMKOR SAVDO";
    $desc = $nom . ($joy !== '' ? '. Filialda bor: ' . $joy : '') . '. ' . $M . " oygacha muddatli to'lov, pasport va plastik karta bilan. Narxi va oylik to'lovni qo'ng'iroqda aytamiz.";

    $map = array(
        'HSXTITLEXSH' => hs_mp_qiymat($title),
        'HSXDESCXSH' => hs_mp_qiymat($desc),
        'HSXROBOTSXSH' => 'index, follow',
        'HSXIDXSH' => (string) (int) $it['id'],
        'HSXNOMXSH' => $nom,
        'HSXCATLXSH' => $catL[$cat],
        'HSXCATXSH' => $cat,
        'HSXBRANDXSH' => $it['brand'] ? ' · ' . hs_mp_qiymat($it['brand']) : '',
        'HSXIMGXSH' => hs_mp_qiymat($img),
        'HSXNAMUNACXSH' => $pub['image'] ? 'hidden' : '',
        'HSXJOYXSH' => $joy !== '' ? $joy : "qo'ng'iroqda aytamiz",
        'HSXSANAXSH' => $sana,
        'HSXBRXSH' => implode(',', $it['branches']),
        'HSXTELXSH' => preg_replace('/[^\d+]/', '', $tel),
        'HSXIMEICXSH' => $isTel ? '' : 'hidden',
        'HSXBANDCXSH' => $cat === 'tilla' || $cat === 'mebel' ? '' : 'hidden',
        'HSXTURXSH' => $isTilla ? hs_mp_qiymat($tur) : '',
        'HSXVAZNXSH' => $isTilla && $g !== null ? str_replace('.', ',', (string) $g) . ' g' : '',
        'HSXVAZNCXSH' => $isTilla && $g !== null ? '' : 'hidden',
        'HSXVIDXSH' => $video !== '' ? hs_mp_qiymat($video) : '#',
        'HSXVIDCXSH' => $video !== '' ? '' : 'hidden',
        'HSXFOTO2XSH' => isset($media['foto2']) ? $media['foto2'] : '',
        'HSXFOTO2CXSH' => isset($media['foto2']) ? '' : 'hidden',
        'HSXAYLXSH' => isset($media['aylana']) ? $media['aylana'] : '',
        'HSXAYLCXSH' => isset($media['aylana']) ? '' : 'hidden',
        'HSXMP4XSH' => isset($media['video']) ? $media['video'] : '',
        'HSXMP4TXSH' => isset($media['video_tik']) ? $media['video_tik'] : '',
        'HSXPOSTERXSH' => isset($media['poster']) ? $media['poster'] : hs_mp_qiymat($img),
        'HSXMP4CXSH' => isset($media['video']) ? '' : 'hidden',
        'HSXGALCXSH' => array_intersect_key($media, array('foto2' => 1, 'aylana' => 1, 'video' => 1)) ? '' : 'hidden',
    );
    $html = strtr($tpl, $map);

    $url = $site . '/mahsulot/' . (int) $it['id'] . '/';
    $product = array(
        '@context' => 'https://schema.org',
        '@type' => 'Product',
        'name' => $it['name'],
        'sku' => (string) $it['id'],
        'url' => $url,
        'category' => $catL[$cat],
        'description' => $desc,
    );
    if ($pub['image']) {
        $product['image'] = $site . $img;
    }
    if ($it['brand']) {
        $product['brand'] = array('@type' => 'Brand', 'name' => $it['brand']);
    }
    if ($isTilla && $g !== null) {
        $product['weight'] = array('@type' => 'QuantitativeValue', 'value' => $g, 'unitCode' => 'GRM');
    }
    $crumbs = array(
        array('Bosh sahifa', $site . '/'),
        array('Katalog', $site . '/katalog/'),
        array($catL[$cat], $site . $catPage[$cat]),
        array($it['name'], $url),
    );
    $bl = array('@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => array());
    foreach ($crumbs as $i => $c) {
        $bl['itemListElement'][] = array('@type' => 'ListItem', 'position' => $i + 1, 'name' => $c[0], 'item' => $c[1]);
    }
    $ld = str_replace('<', '\u003c', json_encode(array($product, $bl), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    $pos = stripos($html, '</head>');
    if ($pos !== false) {
        $html = substr($html, 0, $pos) . '<script type="application/ld+json">' . $ld . '</script>' . substr($html, $pos);
    }
    return $html;
}
