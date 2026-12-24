# Registon Byudjet Pro — Qoʻllanma (iPhone iOS + Mac)

## 1. Mac kompyuterda 1 klik bilan ochish
1. `Registon Byudjet Mac.command` faylini ikki marta bosing (agar ruxsat soʻrasa, Terminalda `chmod +x "Registon Byudjet Mac.command"` qiling).
2. Safari yoki Chrome avtomatik `http://localhost:8765` ni ochadi.
3. Ilova qilib oʻrnatish uchun:
   - **Safari (Mac):** `File` → `Add to Dock...`
   - **Chrome (Mac):** manzil satridagi oʻrnatish (Install) tugmasi

## 2. iPhone (iOS) ga oʻrnatish
Ilovani HTTPS manzilga (masalan GitHub Pages yoki Cloudflare Pages) joylab, iPhone Safari brauzerida oching:
1. Pastdagi **Share (Ulashish)** tugmasini bosing.
2. **Add to Home Screen (Bosh ekranga qoʻshish)** ni tanlang.
3. Endi u xuddi oddiy iOS ilova kabi toʻliq ekranda, offline ham ishlaydi!

## 3. Telegram Bot (Excel `.xlsx` yuborish)
1. ⚠️ **MUHIM XAVFSIZLIK:** Eski GitHub repoda (`config.js`) bot token ochiq turgan edi! `@BotFather` ga kirib `/revoke` buyrugʻi bilan eski kalitni bekor qiling va yangi token oling.
2. Yangi ilovada **Sozlamalar** boʻlimini oching:
   - **Bot Token** va **Guruh Chat ID** ni kiriting.
   - **PIN-kod** yoqing — shunda bot kaliti **AES-GCM 256-bit** bilan shifrlanib saqlanadi.
   - **Ulashni tekshirish** tugmasini bosing.
3. **Kelajak uchun eng xavfsiz variant:** `cloudflare-worker/worker.js` faylini Cloudflare Workers ga joylang (bepul). Shunda Bot Token telefon va brauzerlarda umuman saqlanmaydi!

## 4. Excel fayl ichida nimalar bor?
Har bir yuborilgan va yuklab olingan `.xlsx` fayl **5 ta varaqdan** iborat:
1. **Xulosa** — asosiy KPI, status, SHA-256 yaxlitlik imzosi, imzo joylari
2. **Guruhlar va Meʼyorlar** — 8 ta guruh, ulush %, meʼyor %, ortiqcha summa, `SUM` formulalar
3. **Batafsil Moddalar** — barcha 28 ta xarajat moddasi + `SUM` formula
4. **Savollar va Ogohlar** — 13–15-savol javoblari, ogohlantirishlar va tavsiyalar
5. **Bot Import** — 1 qatorli tekis jadval (barcha filiallarni pivot/hisobot qilish uchun qulay)
