# 100% BEPUL SERVERGA JOYLASH (Mac ga bogʻlanmasdan, $0 xarajat)

Bu qoʻllanma orqali ilovani **butunlay bepul** bulutga joylaysiz — shunda **istalgan Android, iPhone yoki Mac** brauzeridan toʻgʻridan-toʻgʻri ilova qilib ochish mumkin boʻladi.

---

## 1. Bepul Hosting (GitHub Pages yoki Cloudflare Pages — $0)
1. [github.com](https://github.com) da yangi **Repository** oching (masalan `registon-byudjet-pro`).
2. `registon-byudjet-pro` papkasidagi fayllarni yuklang (yoki Terminaldan `git push` qiling).
3. **Variant A (GitHub Pages):** Repo → **Settings → Pages** → Branch `main` → `/ (root)` → **Save**.
   Manzil 1 daqiqada chiqadi: `https://<username>.github.io/registon-byudjet-pro/`
4. **Variant B (Cloudflare Pages — yanada tez):** [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git** → Build command boʻsh, Output directory `/` (yoki `dist`).

### Android va macOS ga bepul oʻrnatish ($99 Gatekeeper siz!):
- **Android telefon:** Chrome brauzerida sayt havolasini oching → **«Ilovani oʻrnatish / Add to Home screen»** → xuddi Play Market ilovasidek ikonka chiqadi!
- **macOS (Mac):** Safari da oching → **File → Add to Dock** (yoki Chrome da **Install** tugmasi). $99 Apple sertifikati umuman kerak emas!
- **iPhone:** Safari da oching → **Share → Add to Home Screen**.

---

## 2. Bepul Android `.apk` olish (GitHub Actions bulutida — $0)
Mac kompyuterga 10 GB Android Studio oʻrnatish shart emas!
Loyihaga [.github/workflows/build-native.yml](.github/workflows/build-native.yml) qoʻshilgan:
- Har safar GitHub ga kod yuklaganingizda, GitHub bulut serveri oʻzi bepul **Android `.apk`** faylini yigʻib, **Actions → Artifacts** boʻlimiga tayyor yuklab olish uchun qoʻyadi!

---

## 3. Bepul Telegram Excel Bot Serveri (Cloudflare Workers — $0, kuniga 100 000 soʻrov tekin!)
1. Eski `config.js` dagi tokenni `@BotFather` da `/revoke` qiling.
2. [cloudflare-worker/DEPLOY.md](cloudflare-worker/DEPLOY.md) dagi 4 qadam bilan `worker.js` ni bepul joylang.
3. Ilova **Sozlamalar** qismiga `Worker URL` ni kiriting — endi hech bir telefonda Bot Token turmaydi!
