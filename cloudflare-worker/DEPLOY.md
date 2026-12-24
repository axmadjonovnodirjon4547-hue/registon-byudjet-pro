# Cloudflare Worker + Markaziy KV + Telegram Excel Bot (5 daqiqada, $0)

## 1. Workerni joylash
1. [dash.cloudflare.com](https://dash.cloudflare.com) ga kiring → **Workers & Pages → Create → Create Worker** (`registon-byudjet-bot`) → **Deploy**.
2. **Edit code** bosib `cloudflare-worker/worker.js` ni joylang → **Deploy**.

## 2. Maxfiy oʻzgaruvchilar (Variables & Secrets)
Worker → **Settings → Variables and Secrets** ga qoʻshing:
- `TELEGRAM_BOT_TOKEN` — `@BotFather` dan yangi token *(eski tokenni `/revoke` qiling!)*
- `TELEGRAM_CHAT_ID` — Boss/Moliya guruhi yoki shaxsiy Telegram ID
- `APP_ACCESS_KEY` *(ixtiyoriy)* — ilova kirish kodi (`X-Registon-Key`)
- `BOSS_PASSWORD` *(ixtiyoriy)* — Boss markaziy roʻyxatni tortish paroli
- `ADMIN_PASSWORD` *(ixtiyoriy)* — Admin markaziy roʻyxatni tortish paroli
- `GEMINI_API_KEY` *(ixtiyoriy)* — ilovadagi AI Maslahatchi uchun Google AI Studio kaliti
- `TELEGRAM_WEBHOOK_SECRET` *(ixtiyoriy)* — Webhook xavfsizlik tokeni

## 3. Markaziy Baza (Cloudflare KV — $0, kuniga 100 000 soʻrov bepul!)
1. Cloudflare → **Storage & Databases → KV** → `BYUDJET_KV` nomli namespace yarating.
2. Worker → **Settings → Bindings → Add → KV Namespace**: Variable name = `BYUDJET_KV`.
3. Endi xodimlar yuborgan **barcha byudjetlar** markazda saqlanadi va botda `/start` + **«Telefon raqamni ulashish»** ni bosgan xodimlarga **OTP kodi toʻgʻri oʻz Telegramiga boradi!**

## 4. Webhook ulash (1 marta brauzerda oching)
```
https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<WORKER_URL>/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>
```
*(Agar `TELEGRAM_WEBHOOK_SECRET` qoʻymagan boʻlsangiz, `&secret_token=...` qismini olib tashlang.)*
