<?php
/**
 * Sayt katalogi — Hamkor CRM'dagi haqiqiy mahsulotlar (egasi 07.12.2026).
 *
 * Shartnoma (CRM tomoni: hamkor-crm, src/app/api/webhooks/sayt-katalog, src/lib/sayt-katalog.ts):
 *   GET <katalog_url>   Authorization: Bearer <kalit>  (arizalar kaliti — crm.php, Sozlamalar)
 *   200 {"ok":true,"generated_at":"…","items":[{id,name,brand,category,image,branches}]}
 *   401 kalit xato
 * CRM faqat do'kon filiallarida qoldig'i bor mahsulotlarni beradi. NARX VA OYLIK TO'LOV YO'Q
 * (egasi: «aniq qoldiqni va narxni bilish uchun qo'ng'iroq qilishsin»); tannarx, qoldiq soni,
 * yetkazib beruvchi va ichki izohlar ham yo'q. Bu yerda ham har maydon qayta tekshiriladi
 * (hs_kc_clean_item) — CRM javobida ortiqcha narsa bo'lsa ham saytga o'tmaydi.
 *
 * Keshlash:
 *   - _data/katalog/katalog.json — oxirgi muvaffaqiyatli ro'yxat. Kuniga bir marta, tunda
 *     (HS_KC_SOAT, 03:00 dan keyingi birinchi cron — eng kam yuk), cron/vazifalar.php -> tasks.php.
 *     Panelda «hozir yangilash» tugmasi bor. CRM ishlamasa yoki xato javob bersa, eski fayl
 *     o'zgarmaydi — sayt oxirgi ro'yxatni ko'rsataveradi. Mijoz so'rovi CRM'ga bormaydi.
 *   - _data/katalog/rasm/{id}.jpg — rasmlar CRM'dan bir marta olinadi va 640 px ga
 *     kichraytiriladi (CRM rasmi 2 MB gacha). Rasm id'si o'zgarmaydi (CRM: yangi rasm — yangi id),
 *     shuning uchun qayta olinmaydi. Saytga /api/katalog-rasm.php?id=N orqali beriladi.
 *   - _data — veb orqali yopiq (Require all denied), git'ga tushmaydi, joylashda o'chmaydi.
 *
 * Kalit faqat Sozlamalarda (bazada), hech qachon logga yoki sahifaga chiqmaydi.
 */

require_once __DIR__ . '/crm.php';

const HS_KC_SOAT = 3;            // kunlik yangilash shu soatdan keyin (Toshkent vaqti, tun — CRM'da yuk kam)
const HS_KC_TTL = 3600;          // xato bo'lsa qayta urinish oralig'i (cron har 5 daqiqada)
const HS_KC_STALE = 36 * 3600;   // cron umuman ishlamay qolsa: so'rovdan keyin fonda yangilash
const HS_KC_IMG_PER_RUN = 120;   // bitta yangilashda ko'pi bilan shuncha yangi rasm
const HS_KC_IMG_MAX = 640;       // rasm eni/bo'yi, px
const HS_KC_CATEGORIES = array('texnika', 'mebel', 'tilla', 'skuter');
const HS_KC_BRANCHES = array('shahrixon-ozodbek', 'shahrixon-bog', 'asaka-umid', 'andijon-amir-temur');

function hs_kc_dir()
{
    $dir = hs_data_dir() . '/katalog';
    if (!is_dir($dir . '/rasm')) {
        @mkdir($dir . '/rasm', 0700, true);
    }
    return $dir;
}

function hs_kc_file()
{
    return hs_kc_dir() . '/katalog.json';
}

/** Katalog manzili: Sozlamalarda alohida yozilmagan bo'lsa — ariza manzilidan (…/sayt-ariza -> …/sayt-katalog). */
function hs_kc_url()
{
    $u = trim((string) hs_setting('crm_katalog_url', ''));
    if ($u !== '') {
        return $u;
    }
    $a = hs_crm_url();
    return preg_match('#/sayt-ariza/?$#', $a) ? preg_replace('#/sayt-ariza/?$#', '/sayt-katalog', $a) : 'https://hamkorcrm.uz/api/webhooks/sayt-katalog';
}

/** CRM manzilining boshi (rasmlar shu yerdan olinadi): https://hamkorcrm.uz */
function hs_kc_origin()
{
    $p = parse_url(hs_kc_url());
    if (!$p || empty($p['host'])) {
        return '';
    }
    return (isset($p['scheme']) ? $p['scheme'] : 'https') . '://' . $p['host'] . (isset($p['port']) ? ':' . $p['port'] : '');
}

/** Katalog saytda ko'rsatilsinmi (Sozlamalar; standart — ha). */
function hs_kc_enabled()
{
    return hs_setting('katalog_enabled', '1') === '1';
}

/** GET so'rov. Qaytaradi: [kod, tana, xato]. HS_KATALOG_FAYL (faqat mahalliy sinov) — CRM o'rniga fayl. */
function hs_kc_get($url, $auth, $timeout)
{
    $fake = getenv('HS_KATALOG_FAYL');
    if ($fake && $auth) {
        return is_file($fake) ? array(200, (string) file_get_contents($fake), '') : array(0, '', 'sinov fayli yo\'q');
    }
    $headers = array('User-Agent: HamkorSavdo-sayt/1.0', 'Accept-Encoding: gzip');
    if ($auth) {
        $headers[] = 'Authorization: Bearer ' . hs_crm_key();
        $headers[] = 'Accept: application/json';
    }
    if (!function_exists('curl_init')) {
        list($code, $body) = hs_http('GET', $url, $headers, null, $timeout);
        return array($code, $body, $code === 0 ? 'ulanib bo\'lmadi' : '');
    }
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_ENCODING, '');           // gzip javobni o'zi ochadi
    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 8);
    curl_setopt($ch, CURLOPT_TIMEOUT, $timeout);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, false);
    $res = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = $res === false ? curl_error($ch) : '';
    curl_close($ch);
    return array($code, $res === false ? '' : (string) $res, $err);
}

/** Matn: boshqaruv belgilarisiz, bitta qator, uzunligi cheklangan. */
function hs_kc_text($v, $max)
{
    if (!is_string($v)) {
        return '';
    }
    if (function_exists('mb_check_encoding') && !mb_check_encoding($v, 'UTF-8')) {
        return '';
    }
    $v = trim(preg_replace('/\s+/u', ' ', preg_replace('/[\x00-\x1F\x7F\x{200B}-\x{200F}\x{2028}\x{2029}\x{FEFF}]/u', ' ', $v)));
    return mb_substr($v, 0, $max);
}

/** CRM qatori -> sayt qatori: faqat ruxsat etilgan maydonlar, turlari tekshirilgan. Yaroqsiz — null. */
function hs_kc_clean_item($it)
{
    if (!is_array($it)) {
        return null;
    }
    $id = isset($it['id']) && is_int($it['id']) ? $it['id'] : 0;
    $name = hs_kc_text(isset($it['name']) ? $it['name'] : '', 160);
    $cat = isset($it['category']) && in_array($it['category'], HS_KC_CATEGORIES, true) ? $it['category'] : '';
    if ($id <= 0 || $name === '' || $cat === '') {
        return null;
    }
    $img = 0;
    if (isset($it['image']) && is_string($it['image']) && preg_match('#^/api/mijoz/v1/rasm/(\d{1,15})$#', $it['image'], $m)) {
        $img = (int) $m[1];
    }
    $branches = array();
    if (isset($it['branches']) && is_array($it['branches'])) {
        foreach ($it['branches'] as $b) {
            if (is_string($b) && in_array($b, HS_KC_BRANCHES, true) && !in_array($b, $branches, true)) {
                $branches[] = $b;
            }
        }
    }
    $brand = hs_kc_text(isset($it['brand']) ? $it['brand'] : '', 40);
    // Narx, oylik va boshqa har qanday maydon — saytga o'tmaydi (faqat shu ro'yxat).
    return array(
        'id' => $id,
        'name' => $name,
        'brand' => $brand !== '' ? $brand : null,
        'category' => $cat,
        'img' => $img,
        'branches' => $branches,
    );
}

/** Oxirgi saqlangan ro'yxat (yoki null). */
function hs_kc_load()
{
    // Bitta so'rov ichida bir marta o'qiladi; hs_kc_save keshni tozalaydi.
    if (!array_key_exists('hs_kc_cache', $GLOBALS)) {
        $f = hs_kc_file();
        $d = is_file($f) ? json_decode((string) file_get_contents($f), true) : null;
        $GLOBALS['hs_kc_cache'] = is_array($d) && isset($d['items']) && is_array($d['items']) ? $d : null;
    }
    return $GLOBALS['hs_kc_cache'];
}

function hs_kc_img_file($imgId)
{
    return hs_kc_dir() . '/rasm/' . (int) $imgId . '.jpg';
}

/** Rasmni CRM'dan olib, kichraytirib saqlaydi. GD bo'lmasa — o'zini (JPEG/PNG/WebP, 2 MB gacha). */
function hs_kc_fetch_image($imgId)
{
    $origin = hs_kc_origin();
    if ($origin === '' || getenv('HS_KATALOG_FAYL')) {
        return false;
    }
    list($code, $bytes) = hs_kc_get($origin . '/api/mijoz/v1/rasm/' . (int) $imgId, false, 20);
    if ($code !== 200 || $bytes === '' || strlen($bytes) > 2200000) {
        return false;
    }
    $info = @getimagesizefromstring($bytes);
    if (!$info || !in_array($info[2], array(IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP), true)) {
        return false;
    }
    $out = $bytes;
    if (function_exists('imagecreatefromstring') && function_exists('imagejpeg')) {
        $src = @imagecreatefromstring($bytes);
        if ($src) {
            $w = imagesx($src);
            $h = imagesy($src);
            $k = min(1, HS_KC_IMG_MAX / max($w, $h));
            $nw = max(1, (int) round($w * $k));
            $nh = max(1, (int) round($h * $k));
            $dst = imagecreatetruecolor($nw, $nh);
            // Shaffof PNG qora bo'lib qolmasin — oq fon.
            imagefill($dst, 0, 0, imagecolorallocate($dst, 255, 255, 255));
            imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);
            ob_start();
            imagejpeg($dst, null, 82);
            $out = (string) ob_get_clean();
            imagedestroy($src);
            imagedestroy($dst);
        }
    }
    $f = hs_kc_img_file($imgId);
    return @file_put_contents($f . '.tmp', $out) !== false && @rename($f . '.tmp', $f);
}

/**
 * CRM'dan ro'yxatni olib saqlaydi. $force — vaqtidan qat'i nazar (panel tugmasi).
 * Qaytaradi: [ok (bool), xabar].
 */
function hs_kc_refresh($force = false)
{
    if (hs_crm_key() === '' && !getenv('HS_KATALOG_FAYL')) {
        return array(false, 'CRM kaliti qo\'yilmagan (Sozlamalar > Hamkor CRM\'ga ulanish).');
    }
    if (!$force && time() - (int) hs_setting('katalog_last_try', '0') < HS_KC_TTL) {
        return array(true, 'vaqti kelmagan');
    }
    $lock = @fopen(hs_kc_dir() . '/yangilash.lock', 'c');
    /* Majburiy yangilash (panel tugmasi, CRM «full» xabari) band bo'lsa 30 s kutadi: boshqa
       jarayon CRM'dan o'zgarishdan OLDINGI ro'yxatni olgan bo'lishi mumkin. Cron kutmaydi. */
    $t0 = microtime(true);
    while ($lock && !flock($lock, LOCK_EX | LOCK_NB)) {
        if (!$force || microtime(true) - $t0 > 30) {
            fclose($lock);
            return array(false, 'Yangilash hozir boshqa jarayonda ketyapti.');
        }
        usleep(250000);
    }
    if (!$lock) {
        return array(false, 'Qulf faylini ochib bo\'lmadi.');
    }
    @set_time_limit(300);
    hs_set_setting('katalog_last_try', (string) time());
    try {
        list($code, $body, $err) = hs_kc_get(hs_kc_url(), true, 90);
        $json = $code === 200 ? json_decode($body, true) : null;
        if ($code !== 200 || !is_array($json) || empty($json['ok']) || !isset($json['items']) || !is_array($json['items'])) {
            $why = $code === 401 ? 'CRM kalitni qabul qilmadi' : ($code === 0 ? 'CRM bilan ulanib bo\'lmadi' . ($err !== '' ? ': ' . substr($err, 0, 120) : '') : "CRM javobi: HTTP {$code}");
            hs_set_setting('katalog_error', $why);
            error_log("HAMKOR SAVDO: katalog yangilanmadi — {$why}");
            return array(false, $why . '. Saytda oxirgi ro\'yxat qoladi.');
        }
        $items = hs_kc_clean_items($json['items']);
        $old = hs_kc_load();
        /* Bo'sh yoki keskin qisqargan ro'yxat (CRM'da vaqtinchalik nosozlik) eski ro'yxatni
           o'chirib yubormasin: avvalgisining 30% idan kam bo'lsa — saqlanmaydi. */
        if ($old && count($old['items']) >= 50 && count($items) < 0.3 * count($old['items'])) {
            $why = 'CRM ' . count($items) . ' ta mahsulot qaytardi (avval ' . count($old['items']) . ' ta) — ro\'yxat o\'zgartirilmadi';
            hs_set_setting('katalog_error', $why);
            return array(false, $why . '.');
        }
        $data = array(
            'updated_at' => date('Y-m-d H:i:s'),
            'generated_at' => isset($json['generated_at']) && is_string($json['generated_at']) ? substr($json['generated_at'], 0, 40) : '',
            'items' => $items,
        );
        if (!hs_kc_save($data)) {
            hs_set_setting('katalog_error', 'Faylga yozib bo\'lmadi');
            return array(false, 'Faylga yozib bo\'lmadi.');
        }
        hs_set_setting('katalog_error', '');
        hs_set_setting('katalog_last_ok', (string) time());
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
    /* Rasmlar — qulfdan KEYIN: yuklash daqiqalab cho'zilishi mumkin, shu paytda kelgan CRM
       panel tugmasi bosilganda boshqa yangilash kutib qolmasin. Rasm fayli tayyor bo'lgach o'zi ko'rinadi. */
    $got = hs_kc_images($items, HS_KC_IMG_PER_RUN);
    // Endi ishlatilmaydigan rasmlar (mahsulot sotilib ketgan yoki rasmi almashgan) — o'chiriladi.
    $used = array();
    foreach ($items as $it) {
        $used[$it['img']] = true;
    }
    foreach ((array) glob(hs_kc_dir() . '/rasm/*.jpg') as $f) {
        if (!isset($used[(int) basename($f, '.jpg')])) {
            @unlink($f);
        }
    }
    return array(true, count($items) . ' ta mahsulot yangilandi' . ($got ? ", {$got} ta yangi rasm" : '') . '.');
}

/** CRM qatorlari -> tekshirilgan sayt qatorlari (qidiruv kaliti bilan). */
function hs_kc_clean_items($raw)
{
    $items = array();
    foreach ($raw as $r) {
        $it = hs_kc_clean_item($r);
        if ($it) {
            // Qidiruv kaliti oldindan (har so'rovda qayta hisoblanmasin).
            $it['k'] = ' ' . hs_kc_skeleton($it['name'] . ' ' . $it['brand']) . ' ';
            $items[] = $it;
        }
    }
    return $items;
}

/** Hali yo'q rasmlarni olish (cheklangan miqdorda — qolgani keyingi safar). Qaytaradi: olingan soni. */
function hs_kc_images($items, $limit)
{
    $got = 0;
    foreach ($items as $it) {
        if ($got >= $limit) {
            break;
        }
        if ($it['img'] > 0 && !is_file(hs_kc_img_file($it['img']))) {
            $got++;
            hs_kc_fetch_image($it['img']);
        }
    }
    return $got;
}

/** Keshni atomar yozish (yarim yozilgan fayl hech qachon o'qilmaydi). */
function hs_kc_save($data)
{
    $f = hs_kc_file();
    $tmp = $f . '.' . getmypid() . '.tmp';
    unset($GLOBALS['hs_kc_cache']);
    return @file_put_contents($tmp, json_encode($data, JSON_UNESCAPED_UNICODE)) !== false && @rename($tmp, $f);
}

/**
 * Cron (tasks.php, har 5 daqiqada): kuniga bir marta — HS_KC_SOAT dan keyin, bugun hali muvaffaqiyatli
 * yangilanmagan bo'lsa. Xato bo'lsa soatda bir qayta urinadi. Qaytaradi: bajarilgan ish matni yoki ''.
 */
function hs_kc_task($now = null)
{
    if (hs_crm_key() === '' || !hs_kc_enabled()) {
        return '';
    }
    $now = $now === null ? time() : $now;
    if (!hs_kc_due($now, (int) hs_setting('katalog_last_ok', '0'), (int) hs_setting('katalog_last_try', '0'))) {
        return '';
    }
    list($ok, $msg) = hs_kc_refresh(true);
    return $ok ? 'katalog: ' . $msg : '';
}

/** Kunlik yangilash vaqti keldimi: soat HS_KC_SOAT dan o'tgan, bugun muvaffaqiyatli bo'lmagan, oxirgi urinishdan 1 soat o'tgan. */
function hs_kc_due($now, $lastOk, $lastTry)
{
    $today = date('Y-m-d', $now);
    if ((int) date('G', $now) < HS_KC_SOAT) {
        return false;
    }
    if ($lastOk > 0 && date('Y-m-d', $lastOk) === $today && (int) date('G', $lastOk) >= HS_KC_SOAT) {
        return false;
    }
    return $now - $lastTry >= HS_KC_TTL;
}

// ---------------- Saytga berish ----------------

/** Qidiruv uchun skelet: kirill -> lotin, kichik harf, o'/g' va x/h, q/k farqi yo'q («muzlatgich» = «музлатгич»). */
function hs_kc_skeleton($s)
{
    $s = mb_strtolower((string) $s, 'UTF-8');
    $map = array(
        'а' => 'a', 'б' => 'b', 'в' => 'v', 'г' => 'g', 'ғ' => 'g', 'д' => 'd', 'е' => 'e', 'ё' => 'yo', 'ж' => 'j', 'з' => 'z',
        'и' => 'i', 'й' => 'y', 'к' => 'k', 'қ' => 'k', 'л' => 'l', 'м' => 'm', 'н' => 'n', 'о' => 'o', 'п' => 'p', 'р' => 'r',
        'с' => 's', 'т' => 't', 'у' => 'u', 'ў' => 'u', 'ф' => 'f', 'х' => 'h', 'ҳ' => 'h', 'ц' => 's', 'ч' => 'ch', 'ш' => 'sh',
        'щ' => 'sh', 'ъ' => '', 'ь' => '', 'ы' => 'i', 'э' => 'e', 'ю' => 'yu', 'я' => 'ya',
        // «ch»/«sh» o'zi qoladi (strtr eng uzun mosini oladi) — yozilgan «choynak» ham «чойнак» ham «choynak».
        'ch' => 'ch', 'sh' => 'sh', 'x' => 'h', 'q' => 'k', 'w' => 'v', 'c' => 's', "'" => '', '’' => '', '‘' => '', '`' => '', 'ʻ' => '', 'ʼ' => '',
    );
    $s = strtr($s, $map);
    return trim(preg_replace('/[^a-z0-9]+/', ' ', $s));
}

/**
 * O'zbekcha qidiruv so'zi -> 1C nomidagi (asosan ruscha) muqobillari, skelet ko'rinishida.
 * Mijoz «muzlatgich» yozadi, 1C'da «Холодильник» / «Хол SHIV…». So'z boshi mos kelsa — muqobillardan
 * birortasi topilsa yetadi.
 */
function hs_kc_synonyms()
{
    return array(
        'muzlat' => array('holod', ' hol '),
        'kir' => array('stir', 'st m'),
        'yuvish' => array('stir', 'st m', 'posudomoy'),
        'mashina' => array('mash', 'stir', 'st m'),
        'chang' => array('pilesos', 'piles'),
        'dazmol' => array('utyug'),
        'televizor' => array(' tv ', 'televiz'),
        'konditsioner' => array('kondis'),
        'konditsaner' => array('kondis'),
        'plita' => array('plita'),
        'gaz' => array('gaz', 'plita'),
        'duhovka' => array('duhov'),
        'pech' => array('pech', 'duhov', 'mikrovoln'),
        'mikro' => array('mikrovoln', 'mikro'),
        'telefon' => array('smartfon', ' tel '),
        'noutbuk' => array('noutbuk', 'laptop'),
        'karavot' => array('krovat'),
        'krovat' => array('krovat'),
        'shkaf' => array('shkaf'),
        'velosiped' => array('velo'),
        'suv' => array('vodonagr', 'suv'),
        'isitgich' => array('vodonagr', 'obogrev', 'konvektor', 'isitg'),
        'oshxona' => array('kuhon', 'oshhona'),
        'gilam' => array('kover', 'gilam'),
        'divan' => array('divan', 'yumshok'),
    );
}

/** Qisqa filial nomi (kartochkada «Asaka, Andijon»). */
function hs_kc_branch_label($code)
{
    $l = array('shahrixon-ozodbek' => 'Shahrixon', 'shahrixon-bog' => 'Shahrixon', 'asaka-umid' => 'Asaka', 'andijon-amir-temur' => 'Andijon');
    return isset($l[$code]) ? $l[$code] : '';
}

/**
 * Do'konda olingan qo'shimcha media (dizayn tadqiqoti #6, #11, #14, #15; 08.12.2026): public/api/tovar-media.json
 *   { "<tovar id>": { "foto2": "/media/123-2.webp", "video": "/media/123.mp4", "video_tik": "/media/123-tik.mp4",
 *                     "poster": "/media/123-poster.webp", "aylana": "/360/123", "tg": "https://t.me/hamkorsavdouz/456" } }
 * Faqat sayt ichidagi yo'l (/…) yoki t.me havolasi qabul qilinadi. Fayl bo'sh — material kelganda to'ldiriladi.
 */
function hs_kc_media($id = null)
{
    if (!array_key_exists('hs_kc_media', $GLOBALS)) {
        $f = __DIR__ . '/../../api/tovar-media.json';
        $d = is_file($f) ? json_decode((string) file_get_contents($f), true) : null;
        $GLOBALS['hs_kc_media'] = is_array($d) ? $d : array();
    }
    if ($id === null) {
        return $GLOBALS['hs_kc_media'];
    }
    $m = isset($GLOBALS['hs_kc_media'][(string) $id]) && is_array($GLOBALS['hs_kc_media'][(string) $id]) ? $GLOBALS['hs_kc_media'][(string) $id] : array();
    $out = array();
    foreach (array('foto2', 'video', 'video_tik', 'poster', 'aylana', 'tg') as $k) {
        if (!isset($m[$k]) || !is_string($m[$k])) {
            continue;
        }
        $v = $m[$k];
        if ($k === 'tg' ? preg_match('#^https://t\.me/[A-Za-z0-9_]+/\d+$#', $v) : preg_match('#^/[A-Za-z0-9/_.\-]+$#', $v)) {
            $out[$k] = $v;
        }
    }
    return $out;
}

/**
 * Turkum rasmi (08.12.2026): CRM'da tasdiqlangan rasm yo'q tovar uchun — o'z turkumining namuna rasmi.
 * Xarita: public/api/turkumlar.json (category + nom skeletining so'z boshi). Qaytaradi: [turkum id, rasm yo'li].
 */
function hs_kc_turkum($it)
{
    if (!array_key_exists('hs_kc_turkumlar', $GLOBALS)) {
        $f = __DIR__ . '/../../api/turkumlar.json';
        $d = is_file($f) ? json_decode((string) file_get_contents($f), true) : null;
        $GLOBALS['hs_kc_turkumlar'] = is_array($d) ? $d : array('turkumlar' => array(), 'standart' => array());
    }
    $map = $GLOBALS['hs_kc_turkumlar'];
    $hay = isset($it['k']) ? $it['k'] : ' ' . hs_kc_skeleton($it['name'] . ' ' . $it['brand']) . ' ';
    foreach ($map['turkumlar'] as $t) {
        if ($t['kat'] !== $it['category']) {
            continue;
        }
        foreach ($t['sozlar'] as $w) {
            if ($w === '' || strpos($hay, ' ' . $w) !== false) {
                return array($t['id'], $t['rasm']);
            }
        }
    }
    $std = isset($map['standart'][$it['category']]) ? $map['standart'][$it['category']] : '/katalog-rasmsiz.svg';
    return array($it['category'], $std);
}

/** Mahsulot saytda qanday ko'rinadi (brauzerga ketadigan yagona shakl). */
function hs_kc_public_item($it)
{
    $places = array();
    foreach ($it['branches'] as $b) {
        $n = hs_kc_branch_label($b);
        if ($n !== '' && !in_array($n, $places, true)) {
            $places[] = $n;
        }
    }
    return array(
        'id' => $it['id'],
        'name' => $it['name'],
        'brand' => $it['brand'],
        'category' => $it['category'],
        'image' => $it['img'] > 0 && is_file(hs_kc_img_file($it['img'])) ? '/api/katalog-rasm.php?id=' . $it['img'] : null,
        'places' => $places,
        'branches' => $it['branches'],
        'image2' => isset(hs_kc_media($it['id'])['foto2']) ? hs_kc_media($it['id'])['foto2'] : null,
        // Haqiqiy rasm yo'q bo'lsa kartochka shuni ko'rsatadi (namuna belgisi bilan). Rasm CRM'da tasdiqlansa —
        // `image` to'ladi va turkum rasmi avtomatik chiqmay qoladi.
        'turkum' => array_combine(array('id', 'rasm'), hs_kc_turkum($it)),
    );
}

/** Filial filtri: shahar (andijon | asaka | shahrixon) -> filial kodlari. */
function hs_kc_city_codes($f)
{
    $map = array(
        'andijon' => array('andijon-amir-temur'),
        'asaka' => array('asaka-umid'),
        'shahrixon' => array('shahrixon-ozodbek', 'shahrixon-bog'),
    );
    return isset($map[$f]) ? $map[$f] : array();
}

/** Tilla nomidan («Uzuk · Caravan · 2,99 g») turi va gramm. CRM shu ko'rinishda beradi (sayt-katalog.ts > tillaNomi). */
function hs_kc_tilla($name)
{
    $parts = explode(' · ', $name);
    $turi = trim(preg_replace('/\s*\(kumush\)$/u', '', $parts[0]));
    $g = null;
    if (preg_match('/(\d{1,3}(?:,\d{1,3})?) g$/u', $name, $m)) {
        $g = (float) str_replace(',', '.', $m[1]);
    }
    return array($turi, $g);
}

/** Vazn oraliqlari (gramm): kalit => [dan, gacha). Saytdagi tugmalar bilan bir xil (CrmKatalog.tsx). */
function hs_kc_vazn_bands()
{
    return array('0-2' => array(0, 2), '2-4' => array(2, 4), '4-7' => array(4, 7), '7-' => array(7, 10000));
}

/**
 * Sahifa uchun tanlov. $t — yo'nalish ('' — hammasi), $q — qidiruv, $page (1 dan), $per.
 * $opt (ixtiyoriy): f — shahar (filial filtri), k — tilla turi («Uzuk»), g — vazn oralig'i (hs_kc_vazn_bands).
 * Qaytaradi: massiv (items, total, page, pages, counts, updated_at). Narx yo'q.
 */
function hs_kc_query($t, $q, $page, $per, $opt = array())
{
    $codes = hs_kc_city_codes(isset($opt['f']) ? (string) $opt['f'] : '');
    $kTur = isset($opt['k']) ? mb_substr((string) $opt['k'], 0, 30) : '';
    $bands = hs_kc_vazn_bands();
    $band = isset($opt['g'], $bands[$opt['g']]) ? $bands[$opt['g']] : null;
    $d = hs_kc_enabled() ? hs_kc_load() : null;
    $empty = array('items' => array(), 'total' => 0, 'page' => 1, 'pages' => 0, 'counts' => (object) array(), 'updated_at' => null);
    if (!$d) {
        return $empty;
    }
    $t = in_array($t, HS_KC_CATEGORIES, true) ? $t : '';
    $words = array_values(array_filter(explode(' ', hs_kc_skeleton(mb_substr((string) $q, 0, 80)))));
    // Har so'z: o'zi yoki muqobillaridan biri (hs_kc_synonyms), so'z boshidan — so'zlar orasida «va».
    $alts = array();
    foreach ($words as $w) {
        $any = array($w);
        foreach (hs_kc_synonyms() as $stem => $more) {
            if (strpos($w, $stem) === 0) {
                $any = array_merge($any, $more);
            }
        }
        // So'z boshidan: «uzuk» «Bilaguzuk» ni topmasin (kalit bo'sh joy bilan boshlanadi).
        foreach ($any as $i => $a) {
            $any[$i] = ' ' . ltrim($a, ' ');
        }
        $alts[] = $any;
    }
    $counts = array_fill_keys(HS_KC_CATEGORIES, 0);
    $hits = array();
    foreach ($d['items'] as $it) {
        if ($words) {
            $hay = isset($it['k']) ? $it['k'] : ' ' . hs_kc_skeleton($it['name'] . ' ' . $it['brand']) . ' ';
            foreach ($alts as $any) {
                $hit = false;
                foreach ($any as $w) {
                    if (strpos($hay, $w) !== false) {
                        $hit = true;
                        break;
                    }
                }
                if (!$hit) {
                    continue 2;
                }
            }
        }
        if ($codes && !array_intersect($codes, $it['branches'])) {
            continue;
        }
        $counts[$it['category']]++;
        if ($t === '' || $it['category'] === $t) {
            if ($it['category'] === 'tilla' && ($kTur !== '' || $band)) {
                list($tur, $g) = hs_kc_tilla($it['name']);
                if ($kTur !== '' && $tur !== $kTur) {
                    continue;
                }
                if ($band && ($g === null || $g < $band[0] || $g >= $band[1])) {
                    continue;
                }
            } elseif ($kTur !== '' || $band) {
                continue;
            }
            $hits[] = $it;
        }
    }
    $total = count($hits);
    $per = max(4, min(48, (int) $per));
    $pages = (int) ceil($total / $per);
    $page = max(1, min(max(1, $pages), (int) $page));
    $out = array();
    foreach (array_slice($hits, ($page - 1) * $per, $per) as $it) {
        $out[] = hs_kc_public_item($it);
    }
    return array('items' => $out, 'total' => $total, 'page' => $page, 'pages' => $pages, 'counts' => $counts,
        'updated_at' => $d['updated_at']);
}
