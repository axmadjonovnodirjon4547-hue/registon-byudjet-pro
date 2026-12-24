# Registon Byudjet Pro — Toʻliq Loyiha Hujjati, Arxitektura va Tahlil

**Maqsadli platformalar:** Android (PWA / `.apk`) · macOS (Web App / `.app` / `.dmg`) · iOS (PWA)  
**Hozirgi holat:** V1 (`registon-byudjet-pro/`) ishga tayyor — barcha hisob-kitob, AES-256 xavfsizlik, 5 varaqli Excel (`.xlsx`), PDF va Telegram Bot modullari yozilgan va testlangan.

---

## 1. Aynan ishni nimadan boshlaymiz? (Bosqichma-bosqich tartib)

1. **1-qadam — Eski tokenni yopish va Xavfsiz Server Proxy (1–2 soat):**
   - `@BotFather` da eski oshkor boʻlgan tokenni `/revoke` qilish.
   - `cloudflare-worker/worker.js` ni Cloudflare Workers ga joylash (`TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` faqat serverda turadi).
2. **2-qadam — HTTPS ga chiqarish va Jonli Test (1–2 soat):**
   - `registon-byudjet-pro/` ni GitHub Pages / Cloudflare Pages ga joylash.
   - Android Chrome da *«Ilovani oʻrnatish»*, macOS da *«Add to Dock»* hamda `Registon Byudjet Mac.command` orqali Telegram Botga real 5 varaqli `.xlsx` yuborib tekshirish.
3. **3-qadam — Haqiqiy Android `.apk` va macOS `.app` qadoqlash (3–5 kun):**
   - **Android `.apk`:** Capacitor loyihasi tuzib, Mac ni ogʻirlashtirmasdan **GitHub Actions bulutida** (Java 17 + Android SDK bilan) avtomatik imzolangan `.apk` yigʻish.
   - **macOS `.app / .dmg`:** Electron (yoki Rust/Xcode CLI oʻrnatilsa Tauri) orqali mustaqil desktop ilova yasash.
4. **4-qadam — Kelajak (60 filial + Markaziy baza, 1–2 hafta):**
   - Rollarga boʻlingan kirish (Filial rahbari / Moliya / CEO), barcha filiallarni markaziy jadvalga yigʻish va EduTizim faktlari bilan reja-fakt solishtirish.

---

## 2. Arxitektura

```
[Android / macOS / iOS Ilova]
  ├── 3D Studio UI (styles.css: Registon #E84E10 + oq, tilt + orb + dock)
  ├── Dvigatel (js/engine.js: 28 modda, 8 guruh, meʼyorlar, SHA-256)
  ├── Xavfsizlik (js/security.js: Web Crypto AES-GCM 256, PBKDF2, PIN qulf)
  ├── Eksport (js/excel.js: 5 varaqli .xlsx + formula-injection himoya; js/pdf.js)
  └── Transport (js/telegram.js)
          │
          ▼  HTTPS (multipart/form-data: Excel + HTML + SHA-256)
[Cloudflare Worker Proxy (worker.js)]
  ├── Env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (mijozda 0 ta maxfiy kalit!)
  └── Rate limit & kelajakda filial autentifikatsiyasi
          │
          ▼
[Telegram Bot API → Moliya Boʻlimi Guruhi] (+ kelajakda Central DB / Sheets)
```

---

## 3. Afzalliklari
1. **Bitta kod bazasi — 3 platforma:** Android, macOS va iPhone uchun alohida 3 marta kod yozilmaydi; har bir yangilanish hammaga bir vaqtda chiqadi.
2. **Haqiqiy 5 varaqli Excel (`.xlsx`) + Offline ishlash:** Internet boʻlmagan joyda ham hisoblab, Excel/PDF chiqaradi; internet chiqishi bilan Telegramga yuboradi.
3. **Bank darajasidagi lokal shifrlash:** Web Crypto AES-GCM 256-bit + 150 000 iteratsiyali PBKDF2 + PIN bloki + fonga oʻtganda maxfiylik pardasi.
4. **Telegram Bot tokeni himoyasi:** Cloudflare Worker orqali token brauzer va telefonlarda umuman saqlanmaydi.
5. **Kelajakka tayyor modullik:** Yangi filial (masalan, Yaypan) va meʼyorlar UI ichidan qoʻshiladi; arxiv maʼlumotlari versiyalangan sxema (`SCHEMA_VERSION: 2`) bilan himoyalangan.

---

## 4. Qiyinchiliklar, Xavflar va Texnik Cheklovlar (Oldindan bilish shart!)
1. **Hozirgi Mac muhitida Android/Xcode SDK oʻrnatilmagan:**
   - Tekshiruvda kompyuterda **Java Runtime (JDK), Android SDK (`adb`, `gradle`), Xcode va CocoaPods yoʻqligi** aniqlandi (faqat Node `v22.23.5` va Python `3.15.2` bor).
   - *Yechim:* Android `.apk` ni Mac ga 10+ GB Android Studio yuklamasdan **GitHub Actions bulutida** (yoki Java+Android SDK oʻrnatib) yigʻamiz; macOS uchun esa Electron (Node orqali) yoki PWA/Dock rejimi tayyor ishlaydi.
2. **macOS Gatekeeper & Apple Imzo muammosi:**
   - Apple Developer Pullik akkauntisiz (`$99/yil`) yasalgan `.dmg/.app` ni boshqa Mac larda ochishda *"Unidentified Developer"* ogohlantirishi chiqadi (`xattr -cr` kerak boʻladi).
   - *Yechim:* Chrome/Safari PWA (`Add to Dock`) yoki ichki tarqatish uchun hujjatlashtirilgan ruxsat berish.
3. **Android da Excel fayl yuklash va bildirishnoma:**
   - Oddiy PWA da baʼzi Android WebView larda `Blob` fayl yuklash cheklanishi mumkin — shuning uchun Capacitor `.apk` bosqichida `Filesystem` + `Share` API ulanishi kerak boʻladi.
4. **Telegram Bot orqali 2 tomonlama sinxronlash yoʻqligi:**
   - Faqat `sendDocument` bilan fayl yuborilsa, Moliya boʻlimi tasdiqlagani ilovaning oʻziga qaytib koʻrinmaydi.
   - *Yechim:* V3 da Telegram Bot Inline tugmalar (*"Tasdiqlash" / "Qaytarish"*) va Worker Webhook qoʻshiladi.
5. **Qurilma almashganda maʼlumot koʻchirish:**
   - Hozir V1 maʼlumotlari qurilmaning shifrlangan xotirasida saqlanadi; telefon almashganda **Arxiv → Backup JSON** dan foydalanish kerak (V3 da bulut sinxronizatsiyasi qoʻshiladi).
