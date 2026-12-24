# Cloudflare Worker + Telegram Excel Botni Joylash (5 daqiqa)

1. [dash.cloudflare.com](https://dash.cloudflare.com) ga kiring → **Workers & Pages** → **Create** → **Create Worker** → nomi `registon-byudjet-bot` → **Deploy**.
2. **Edit code** ni bosib, `cloudflare-worker/worker.js` kodini joylang va **Deploy** qiling.
3. Worker → **Settings → Variables and Secrets** ga quyidagi maxfiy oʻzgaruvchilarni qoʻshing:
   - `TELEGRAM_BOT_TOKEN` — `@BotFather` dan olingan **yangi** token (eski tokenni `/revoke` qiling!)
   - `TELEGRAM_CHAT_ID` — Moliya boʻlimi guruh ID si (masalan `-100...`)
   - `APP_ACCESS_KEY` — *(ixtiyoriy)* faqat Registon xodimlari kirishi uchun maxfiy kalit soʻz
4. Inline **✅ Tasdiqlash / ♻️ Qayta koʻrish** tugmalari ishlashi uchun brauzerda 1 marta oching:
   `https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<WORKER_URL>/webhook`
5. Ilovaning **Sozlamalar** boʻlimiga `Worker URL` (va `APP_ACCESS_KEY`) ni kiriting → **Ulashni tekshirish** tugmasini bosing.
