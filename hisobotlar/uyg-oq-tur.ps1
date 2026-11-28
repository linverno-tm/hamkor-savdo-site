# Kompyuter batareyada ham uxlamasin, faqat 1% da xavfsiz uxlasin (hibernate) — hamma quvvat rejimlari uchun.
# ASUS Armoury Crate zaryad uzilganda rejimni almashtiradi, shuning uchun har bir rejimga yoziladi.
# Ishga tushirish: shu faylni o'ng tugma -> "Run with PowerShell" yoki: powershell -ExecutionPolicy Bypass -File uyg-oq-tur.ps1
$ErrorActionPreference = 'Continue'
$guids = (powercfg /list) | Select-String -Pattern '([0-9a-f]{8}-[0-9a-f-]{27})' | ForEach-Object { $_.Matches[0].Value }
foreach ($g in $guids) {
  # Ekran o'chishi, uyqu, hibernate — batareyada: hech qachon (0)
  powercfg /setdcvalueindex $g SUB_VIDEO VIDEOIDLE 0
  powercfg /setdcvalueindex $g SUB_SLEEP STANDBYIDLE 0
  powercfg /setdcvalueindex $g SUB_SLEEP HIBERNATEIDLE 0
  powercfg /setacvalueindex $g SUB_SLEEP STANDBYIDLE 0
  # Qopqoq yopilsa — hech narsa qilmasin (zaryadda ham, batareyada ham)
  powercfg /setdcvalueindex $g SUB_BUTTONS LIDACTION 0
  powercfg /setacvalueindex $g SUB_BUTTONS LIDACTION 0
  # Batareya: past (low) darajada hech narsa qilmasin; kritik daraja 1% — o'shanda hibernate (ish yo'qolmaydi)
  powercfg /setdcvalueindex $g SUB_BATTERY BATACTIONLOW 0
  powercfg /setdcvalueindex $g SUB_BATTERY BATLEVELCRIT 1
  powercfg /setdcvalueindex $g SUB_BATTERY BATACTIONCRIT 2
}
powercfg /setactive SCHEME_CURRENT
Write-Host "Tayyor: batareyada ekran o'chmaydi, uxlamaydi; qopqoq yopilsa ham ishlaydi; 1% da hibernate." -ForegroundColor Green
powercfg /query SCHEME_CURRENT SUB_BATTERY BATLEVELCRIT | Select-String 'Current DC'
