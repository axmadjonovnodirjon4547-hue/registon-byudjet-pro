/**
 * REGISTON BYUDJET PRO — TO'LIQ SERVERLESS BACKEND (cloudflare-worker/worker.js)
 * Cloudflare Workers Free ($0) da ishlaydi:
 *  - Secrets (Environment Variables):
 *      TELEGRAM_BOT_TOKEN      (majburiy — @BotFather dan yangi token)
 *      TELEGRAM_CHAT_ID        (majburiy — Moliya/Boss guruh yoki shaxsiy Chat ID)
 *      APP_ACCESS_KEY          (ixtiyoriy — X-Registon-Key ilova kirish kaliti)
 *      BOSS_PASSWORD           (ixtiyoriy — Boss server kirish/arxiv paroli)
 *      ADMIN_PASSWORD          (ixtiyoriy — Admin server kirish paroli)
 *      TELEGRAM_WEBHOOK_SECRET (ixtiyoriy — /webhook soxtalashtirish himoyasi)
 *      GEMINI_API_KEY          (ixtiyoriy — AI Maslahatchi uchun)
 *      ESKIZ_TOKEN             (ixtiyoriy — kelajakda real SMS OTP uchun)
 *  - Optional KV Binding:
 *      BYUDJET_KV              (1 GB bepul Cloudflare KV — barcha filiallar tarixi
 *                               va phone -> telegram_chat_id xaritasi uchun)
 */

const esc = (v) => String(v || '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const cleanCode = (v, maxLen = 24) => String(v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, maxLen);
const cleanPhone = (v) => {
  const d = String(v || '').replace(/\D/g, '');
  return d.length >= 9 ? '998' + d.slice(-9) : '';
};

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(str)));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Registon-Key, X-Role-Secret'
    };

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    const url = new URL(request.url);
    const botBase = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;

    if (request.method === 'GET' && url.pathname === '/ping') {
      if (!env.TELEGRAM_BOT_TOKEN) {
        return Response.json({ ok: false, hasKv: !!env.BYUDJET_KV, hasAi: !!env.GEMINI_API_KEY, sabab: 'TELEGRAM_BOT_TOKEN yoʻq' }, { status: 400, headers: cors });
      }
      const r = await fetch(`${botBase}/getMe`);
      const d = await r.json();
      return Response.json({ ok: !!d.ok, botName: d.ok ? ('@' + d.result.username) : '', hasKv: !!env.BYUDJET_KV, hasAi: !!env.GEMINI_API_KEY, version: 'v25' }, { headers: cors });
    }

    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors });

    try {

    // 1. TELEGRAM WEBHOOK (/start kontakt ulash + Tasdiqlash/Qaytarish tugmalari)
    if (url.pathname === '/webhook') {
      if (env.TELEGRAM_WEBHOOK_SECRET && request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.TELEGRAM_WEBHOOK_SECRET) {
        return new Response('Forbidden', { status: 403 });
      }
      try {
        const update = await request.json();

        // /start yoki Telefon raqam ulashish
        if (update.message) {
          const msg = update.message;
          const chatId = msg.chat?.id;
          const tgUser = String(msg.from?.username || '').trim().toLowerCase();
          if (tgUser && chatId && env.BYUDJET_KV) {
            await env.BYUDJET_KV.put(`tguser:${tgUser}`, String(chatId)).catch(() => {});
          }
          if (msg.contact && msg.contact.phone_number && chatId && env.BYUDJET_KV) {
            const p = cleanPhone(msg.contact.phone_number);
            if (p) {
              await env.BYUDJET_KV.put(`phone:${p}`, String(chatId));
              await fetch(`${botBase}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  chat_id: chatId,
                  text: '✅ Telefon raqamingiz ulandi! Endi Registon Byudjet Pro ilovasidan kirish kodlari (OTP) toʻgʻri shu yerga keladi.',
                  reply_markup: { remove_keyboard: true }
                })
              });
            }
          } else if (String(msg.text || '').startsWith('/start') && chatId) {
            const mReg = String(msg.text || '').match(/^\/start\s+reg_(\d{9,15})/i);
            let deepLinked = false;
            if (mReg && env.BYUDJET_KV) {
              const pDeep = cleanPhone(mReg[1]);
              if (pDeep) {
                await env.BYUDJET_KV.put(`phone:${pDeep}`, String(chatId)).catch(() => {});
                deepLinked = true;
              }
            }
            const userLine = tgUser ? ` | Username: <code>@${esc(tgUser)}</code>` : '';
            const deepTxt = deepLinked
              ? `✅ <b>Tabriklaymiz! Telegramingiz muvaffaqiyatli ulandi!</b>${userLine}\n\nEndi saytga qaytib <b>«Telegram / SMS kod olish»</b> tugmasini bosing — 6 xonali kirish kodi toʻgʻri shu yerga keladi.`
              : `👋 Assalomu alaykum! <b>Registon Byudjet Pro</b> botiga xush kelibsiz.\nSizning Chat ID: <code>${chatId}</code>${userLine}\n\nEndi ilovada @username (yoki Chat ID) kiritsangiz kod oʻzingizga boradi. Yoki pastdagi tugma orqali raqamni ulashing:`;
            await fetch(`${botBase}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: chatId,
                text: deepTxt,
                parse_mode: 'HTML',
                reply_markup: deepLinked
                  ? { remove_keyboard: true }
                  : {
                      keyboard: [[{ text: '📞 Telefon raqamni ulashish', request_contact: true }]],
                      resize_keyboard: true,
                      one_time_keyboard: true
                    }
              })
            });
          }
        }

        // Inline tugma: Tasdiqlash / Qayta ko'rish
        if (update.callback_query) {
          const cq = update.callback_query;
          const [action, rawKod] = String(cq.data || '').split(':');
          const kod = cleanCode(rawKod || '');
          const user = esc(cq.from?.first_name || 'Moliya');
          const approved = action === 'approve';
          const badge = approved
            ? `✅ <b>TASDIQLANDI</b> (${user}) · Kod: <code>${kod}</code>`
            : `♻️ <b>QAYTA KOʻRISHGA QAYTARILDI</b> (${user}) · Kod: <code>${kod}</code>`;

          if (env.BYUDJET_KV && kod) {
            try {
              const rawList = await env.BYUDJET_KV.get('submissions:list');
              if (rawList) {
                const list = JSON.parse(rawList);
                const item = list.find((x) => x.lid?.kod === kod);
                if (item) {
                  item.reviewStatus = approved ? 'approved' : 'revised';
                  item.reviewedBy = cq.from?.first_name || 'Moliya';
                  await env.BYUDJET_KV.put('submissions:list', JSON.stringify(list));
                }
              }
            } catch (_) {}
          }

          await fetch(`${botBase}/answerCallbackQuery`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ callback_query_id: cq.id, text: approved ? 'Tasdiqlandi!' : 'Qaytarildi!' })
          });

          const origText = esc(cq.message?.text || '');
          await fetch(`${botBase}/editMessageText`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: cq.message.chat.id,
              message_id: cq.message.message_id,
              text: `${origText}\n\n${badge}`,
              parse_mode: 'HTML'
            })
          });
        }
        return Response.json({ ok: true });
      } catch (err) {
        return Response.json({ ok: false, error: err.message }, { status: 400 });
      }
    }

    // 2. ILOVA KIRISH KALITI TEKSHIRUVI (X-Registon-Key)
    if (env.APP_ACCESS_KEY) {
      const provided = request.headers.get('X-Registon-Key') || '';
      if (provided !== env.APP_ACCESS_KEY) {
        return Response.json({ ok: false, sabab: 'Ruxsat kodi (Access Key) notoʻgʻri.' }, { status: 401, headers: cors });
      }
    }

    // 3. PING
    if (url.pathname === '/ping') {
      if (!env.TELEGRAM_BOT_TOKEN) {
        return Response.json({
          ok: false,
          hasKv: !!env.BYUDJET_KV,
          hasAi: !!env.GEMINI_API_KEY,
          sabab: 'Cloudflare Secrets da TELEGRAM_BOT_TOKEN hali kiritilmagan (Settings -> Direct Bot Token orqali ishlatish mumkin).'
        }, { status: 400, headers: cors });
      }
      const r = await fetch(`${botBase}/getMe`);
      const d = await r.json();
      if (!d.ok) return Response.json({ ok: false, sabab: d.description }, { status: 502, headers: cors });
      return Response.json({
        ok: true,
        botName: '@' + d.result.username,
        hasKv: !!env.BYUDJET_KV,
        hasAi: !!env.GEMINI_API_KEY,
        message: '@' + d.result.username + ' Worker orqali faol!' + (env.BYUDJET_KV ? ' (Markaziy KV baza ulangan)' : '')
      }, { headers: cors });
    }

    // 3b. BOTGA /START BOSILGANLIGINI TEKSHIRISH
    if (url.pathname === '/check-tg-link') {
      const body = await request.json().catch(() => ({}));
      const phone = cleanPhone(body.phone || '');
      const rawInput = String(body.tgChatId || '').trim();
      let linked = false;
      if (env.BYUDJET_KV) {
        if (phone && (await env.BYUDJET_KV.get(`phone:${phone}`).catch(() => ''))) linked = true;
        if (!linked && rawInput && (/^@/.test(rawInput) || /[a-zA-Z]/.test(rawInput))) {
          const uname = rawInput.replace(/^@+/, '').toLowerCase();
          if (await env.BYUDJET_KV.get(`tguser:${uname}`).catch(() => '')) linked = true;
        }
      }
      if (!linked && rawInput && /^-?\d{5,15}$/.test(rawInput)) linked = true;
      return Response.json({ ok: true, linked }, { headers: cors });
    }

    // 4. SERVER-SIDE OTP (Eskiz SMS yoki Telegram DM / Admin)
    if (url.pathname === '/send-otp') {
      const body = await request.json().catch(() => ({}));
      const phone = cleanPhone(body.phone);
      const code = String(body.code || '').replace(/\D/g, '').slice(0, 6);
      const fullName = esc(String(body.fullName || 'Foydalanuvchi').slice(0, 80));
      if (code.length < 4 || !phone) {
        return Response.json({ ok: false, sabab: 'Telefon yoki kod formati notoʻgʻri' }, { status: 400, headers: cors });
      }

      // OTP hashni KV da saqlash (server tekshiruvi uchun)
      if (env.BYUDJET_KV) {
        const otpHash = await sha256Hex(`${phone}:${code}`);
        await env.BYUDJET_KV.put(`otp:${phone}`, JSON.stringify({ hash: otpHash, exp: Date.now() + 300000 }), { expirationTtl: 360 });
      }

      if (env.ESKIZ_TOKEN) {
        const smsFd = new FormData();
        smsFd.append('mobile_phone', phone);
        smsFd.append('message', `Registon Byudjet kirish kodi: ${code}`);
        smsFd.append('from', env.ESKIZ_FROM || '4546');
        const sr = await fetch('https://notify.eskiz.uz/api/message/sms/send', {
          method: 'POST',
          headers: { Authorization: `Bearer ${env.ESKIZ_TOKEN}` },
          body: smsFd
        });
        if (sr.ok) return Response.json({ ok: true, via: 'SMS (Eskiz.uz)' }, { headers: cors });
      }

      if (!env.TELEGRAM_BOT_TOKEN) {
        return Response.json({ ok: false, sabab: 'Serverda TELEGRAM_BOT_TOKEN hali sozlanmagan' }, { status: 400, headers: cors });
      }

      // KV da @username yoki telefon raqamiga bog'langan Telegram chat_id bo'lsa, to'g'ri o'ziga boradi!
      const rawInput = String(body.tgChatId || '').trim();
      let resolvedChat = '';
      let viaUser = false;
      if (rawInput && (/^@/.test(rawInput) || /[a-zA-Z]/.test(rawInput))) {
        const uname = rawInput.replace(/^@+/, '').toLowerCase();
        if (env.BYUDJET_KV) {
          try { resolvedChat = (await env.BYUDJET_KV.get(`tguser:${uname}`)) || ''; } catch (_) {}
        }
        if (!resolvedChat) {
          return Response.json({
            ok: false,
            sabab: `@${uname} hali @antimoliyabot da /start bosmagan! Avval Telegramda @antimoliyabot ni ochib /start bosing (yoki maydonni boʻsh qoldiring).`
          }, { status: 400, headers: cors });
        }
        viaUser = true;
      } else if (rawInput) {
        resolvedChat = rawInput.replace(/[^0-9-]/g, '');
        viaUser = !!resolvedChat;
      }

      let linkedChat = '';
      if (!resolvedChat && env.BYUDJET_KV) {
        try { linkedChat = (await env.BYUDJET_KV.get(`phone:${phone}`)) || ''; } catch (_) {}
      }
      const targetChat = resolvedChat || linkedChat || String(env.TELEGRAM_CHAT_ID || '').replace(/[^0-9-]/g, '');
      if (!targetChat) return Response.json({ ok: false, sabab: 'Telegram Chat ID sozlanmagan' }, { status: 400, headers: cors });

      const safeMsg = `🔐 <b>REGISTON BYUDJET — TASDIQLASH KODI</b>\n👤 ${fullName}\n📞 +${esc(phone)}\n🔑 Kod: <code>${code}</code>\n⏱ <i>5 daqiqa amal qiladi</i>`;
      const tr = await fetch(`${botBase}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: targetChat, text: safeMsg, parse_mode: 'HTML' })
      });
      const td = await tr.json();
      if (!td.ok) return Response.json({ ok: false, sabab: td.description }, { status: 502, headers: cors });
      return Response.json({
        ok: true,
        via: viaUser || linkedChat ? 'Foydalanuvchi Telegrami ($0)' : 'Admin/Boss Telegrami ($0)'
      }, { headers: cors });
    }

    // 5. SERVER-SIDE OTP VERIFY (KV ulanganda serverda ham tekshiradi)
    if (url.pathname === '/verify-otp') {
      const body = await request.json().catch(() => ({}));
      const phone = cleanPhone(body.phone);
      const code = String(body.code || '').replace(/\D/g, '').slice(0, 6);
      if (!env.BYUDJET_KV) return Response.json({ ok: true, mode: 'client' }, { headers: cors });
      const raw = await env.BYUDJET_KV.get(`otp:${phone}`);
      if (!raw) return Response.json({ ok: false, sabab: 'Kod muddati tugagan yoki topilmadi.' }, { status: 400, headers: cors });
      const rec = JSON.parse(raw);
      if (Date.now() > rec.exp) return Response.json({ ok: false, sabab: 'Kod muddati tugagan.' }, { status: 400, headers: cors });
      const chk = await sha256Hex(`${phone}:${code}`);
      if (chk !== rec.hash) return Response.json({ ok: false, sabab: 'Tasdiqlash kodi notoʻgʻri.' }, { status: 401, headers: cors });
      await env.BYUDJET_KV.delete(`otp:${phone}`);
      return Response.json({ ok: true }, { headers: cors });
    }

    // 6. AI ANALIZ (Gemini 2.5 Flash)
    if (url.pathname === '/ai-analyze') {
      const body = await request.json().catch(() => ({}));
      const prompt = String(body.prompt || '').slice(0, 4000);
      if (!env.GEMINI_API_KEY) return Response.json({ ok: false, sabab: 'Worker da GEMINI_API_KEY sozlanmagan' }, { status: 400, headers: cors });
      const gr = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${env.GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const gd = await gr.json();
      const text = gd?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!text) return Response.json({ ok: false, sabab: gd?.error?.message || 'AI javob bermadi' }, { status: 502, headers: cors });
      return Response.json({ ok: true, text }, { headers: cors });
    }

    // 7. BYUDJET YUBORISH (Telegram + KV Markaziy Ro'yxat)
    if (url.pathname === '/submit') {
      const fd = await request.formData();
      const text = String(fd.get('text') || '').slice(0, 4096);
      const kod = cleanCode(fd.get('kod') || 'BUD');
      const excel = fd.get('excel');
      const pdf = fd.get('pdf');
      const metaRaw = fd.get('meta');

      if (excel && excel.size > 10 * 1024 * 1024) {
        return Response.json({ ok: false, sabab: 'Fayl hajmi juda katta (>10MB)' }, { status: 413, headers: cors });
      }

      if (env.BYUDJET_KV && metaRaw) {
        try {
          const meta = JSON.parse(String(metaRaw));
          const existing = JSON.parse((await env.BYUDJET_KV.get('submissions:list')) || '[]');
          existing.push(meta);
          if (existing.length > 250) existing.splice(0, existing.length - 250);
          await env.BYUDJET_KV.put('submissions:list', JSON.stringify(existing));
        } catch (_) {}
      }

      const replyMarkup = {
        inline_keyboard: [[
          { text: '✅ Tasdiqlash', callback_data: `approve:${kod}` },
          { text: '♻️ Qayta koʻrish', callback_data: `revise:${kod}` }
        ]]
      };

      if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
        return Response.json({ ok: false, savedKv: !!env.BYUDJET_KV, sabab: 'Cloudflare Secrets da TELEGRAM_BOT_TOKEN yoki TELEGRAM_CHAT_ID kiritilmagan' }, { status: 400, headers: cors });
      }

      const r1 = await fetch(`${botBase}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text,
          parse_mode: 'HTML',
          reply_markup: replyMarkup
        })
      });
      const d1 = await r1.json();
      if (!d1.ok) return Response.json({ ok: false, sabab: d1.description }, { status: 502, headers: cors });

      if (excel) {
        const docFd = new FormData();
        docFd.append('chat_id', env.TELEGRAM_CHAT_ID);
        docFd.append('document', excel, excel.name || `Byudjet_${kod}.xlsx`);
        docFd.append('caption', `📊 Excel hisobot (5 varaq) · ${kod}`);
        const r2 = await fetch(`${botBase}/sendDocument`, { method: 'POST', body: docFd });
        const d2 = await r2.json();
        if (!d2.ok) return Response.json({ ok: false, sabab: 'Excel ketmadi: ' + d2.description }, { status: 502, headers: cors });
      }

      if (pdf) {
        const pdfFd = new FormData();
        pdfFd.append('chat_id', env.TELEGRAM_CHAT_ID);
        pdfFd.append('document', pdf, pdf.name || `Byudjet_${kod}.pdf`);
        pdfFd.append('caption', `📄 Imzolanadigan PDF · ${kod}`);
        await fetch(`${botBase}/sendDocument`, { method: 'POST', body: pdfFd });
      }

      return Response.json({ ok: true, savedKv: !!env.BYUDJET_KV }, { headers: cors });
    }

    // 8. ADMIN VA BOSS UCHUN BARCHA KELGAN HISOBOTLARNI OLISH
    if (url.pathname === '/submissions') {
      if (!env.BOSS_PASSWORD && !env.ADMIN_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Serverda BOSS_PASSWORD yoki ADMIN_PASSWORD oʻrnatilmagan.' }, { status: 403, headers: cors });
      }
      const roleSecret = request.headers.get('X-Role-Secret') || '';
      const validBoss = env.BOSS_PASSWORD && roleSecret === env.BOSS_PASSWORD;
      const validAdmin = env.ADMIN_PASSWORD && roleSecret === env.ADMIN_PASSWORD;
      if (!validBoss && !validAdmin) {
        return Response.json({ ok: false, sabab: 'Admin/Boss paroli notoʻgʻri.' }, { status: 403, headers: cors });
      }
      if (!env.BYUDJET_KV) {
        return Response.json({ ok: true, submissions: [], kvMissing: true }, { headers: cors });
      }
      const list = JSON.parse((await env.BYUDJET_KV.get('submissions:list')) || '[]');
      return Response.json({ ok: true, submissions: list }, { headers: cors });
    }

    // 9. MARKAZIY SOZLAMALAR (Savollar, Moddalar va Me'yorlarni KV orqali hamma telefonlarga tarqatish)
    if (url.pathname === '/get-config') {
      if (!env.BYUDJET_KV) return Response.json({ ok: true, config: null }, { headers: cors });
      const raw = await env.BYUDJET_KV.get('global:config');
      return Response.json({ ok: true, config: raw ? JSON.parse(raw) : null }, { headers: cors });
    }

    if (url.pathname === '/save-config') {
      if (!env.BOSS_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Serverda BOSS_PASSWORD oʻrnatilmagan.' }, { status: 403, headers: cors });
      }
      const roleSecret = request.headers.get('X-Role-Secret') || '';
      if (roleSecret !== env.BOSS_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Boss paroli notoʻgʻri.' }, { status: 403, headers: cors });
      }
      if (!env.BYUDJET_KV) {
        return Response.json({ ok: false, sabab: 'BYUDJET_KV ulanmagan.' }, { status: 400, headers: cors });
      }
      const body = await request.json().catch(() => ({}));
      const cleanCfg = {
        meyorlar: body.meyorlar && typeof body.meyorlar === 'object' ? body.meyorlar : {},
        customItems: Array.isArray(body.customItems) ? body.customItems.slice(0, 50) : [],
        customQuestions: Array.isArray(body.customQuestions) ? body.customQuestions.slice(0, 50) : [],
        branches: Array.isArray(body.branches) ? body.branches.slice(0, 100) : [],
        coinRewards: Array.isArray(body.coinRewards) ? body.coinRewards.slice(0, 6).map((x) => String(x || '').slice(0, 120)) : [],
        updatedAt: new Date().toISOString()
      };
      await env.BYUDJET_KV.put('global:config', JSON.stringify(cleanCfg));
      return Response.json({ ok: true, config: cleanCfg }, { headers: cors });
    }

    // 10. TELEGRAM WEBHOOK NI AVTOMATIK ULASH (FAQAT Boss paroli bilan!)
    if (url.pathname === '/setup-webhook') {
      if (!env.BOSS_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Serverda BOSS_PASSWORD oʻrnatilmagan.' }, { status: 403, headers: cors });
      }
      const body = await request.json().catch(() => ({}));
      const roleSecret = request.headers.get('X-Role-Secret') || String(body.roleSecret || '');
      if (roleSecret !== env.BOSS_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Faqat Boss paroli bilan ulanadi.' }, { status: 403, headers: cors });
      }
      if (!env.TELEGRAM_BOT_TOKEN) {
        return Response.json({ ok: false, sabab: 'TELEGRAM_BOT_TOKEN sozlanmagan.' }, { status: 400, headers: cors });
      }
      const prefix = request.headers.get('X-Pages-Prefix') || '';
      const hookUrl = `${url.origin}${prefix}/webhook`;
      const payload = { url: hookUrl };
      if (env.TELEGRAM_WEBHOOK_SECRET) payload.secret_token = env.TELEGRAM_WEBHOOK_SECRET;
      const wr = await fetch(`${botBase}/setWebhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const wd = await wr.json();
      if (!wd.ok) return Response.json({ ok: false, sabab: wd.description || 'setWebhook xatosi' }, { status: 502, headers: cors });
      return Response.json({ ok: true, webhookUrl: hookUrl, message: 'Telegram Webhook ulandi!' }, { headers: cors });
    }

    // 11. ROL KIRISH PAROLINI TEKSHIRISH (Admin va Boss chegarasi!)
    if (url.pathname === '/verify-role-auth') {
      const body = await request.json().catch(() => ({}));
      const targetRole = body.role === 'boss' ? 'boss' : 'admin';
      const secret = request.headers.get('X-Role-Secret') || '';
      if (targetRole === 'boss') {
        if (!env.BOSS_PASSWORD || secret !== env.BOSS_PASSWORD) {
          return Response.json({ ok: false, sabab: 'Boss paroli notoʻgʻri.' }, { status: 403, headers: cors });
        }
        return Response.json({ ok: true, role: 'boss' }, { headers: cors });
      }
      const validAdmin = (env.ADMIN_PASSWORD && secret === env.ADMIN_PASSWORD) || (env.BOSS_PASSWORD && secret === env.BOSS_PASSWORD);
      if (!validAdmin) {
        return Response.json({ ok: false, sabab: 'Admin ruxsat kodi notoʻgʻri.' }, { status: 403, headers: cors });
      }
      return Response.json({ ok: true, role: 'admin' }, { headers: cors });
    }

    // 12. ADMIN / BOSS KELGAN BYUDJETNI TASDIQLASH YOKI QAYTARISH + IZOH
    if (url.pathname === '/review-submission') {
      if (!env.BOSS_PASSWORD && !env.ADMIN_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Serverda parol oʻrnatilmagan.' }, { status: 403, headers: cors });
      }
      const roleSecret = request.headers.get('X-Role-Secret') || '';
      const validBoss = env.BOSS_PASSWORD && roleSecret === env.BOSS_PASSWORD;
      const validAdmin = env.ADMIN_PASSWORD && roleSecret === env.ADMIN_PASSWORD;
      if (!validBoss && !validAdmin) {
        return Response.json({ ok: false, sabab: 'Admin/Boss paroli notoʻgʻri.' }, { status: 403, headers: cors });
      }
      if (!env.BYUDJET_KV) {
        return Response.json({ ok: false, sabab: 'BYUDJET_KV ulanmagan.' }, { status: 400, headers: cors });
      }
      const body = await request.json().catch(() => ({}));
      const kod = cleanCode(body.kod || '');
      const status = body.status === 'approved' ? 'approved' : 'revised';
      const note = String(body.note || '').slice(0, 300);
      const reviewer = String(body.reviewer || (validBoss ? 'Boss' : 'Admin')).slice(0, 60);

      const list = JSON.parse((await env.BYUDJET_KV.get('submissions:list')) || '[]');
      const item = list.find((x) => x.lid?.kod === kod);
      if (!item) return Response.json({ ok: false, sabab: 'Hisobot topilmadi: ' + kod }, { status: 404, headers: cors });
      item.reviewStatus = status;
      item.reviewNote = note;
      item.reviewedBy = reviewer;
      item.reviewedAt = new Date().toISOString();
      await env.BYUDJET_KV.put('submissions:list', JSON.stringify(list));

      if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
        const badge = status === 'approved' ? '✅ <b>TASDIQLANDI</b>' : '♻️ <b>QAYTA KOʻRISHGA QAYTARILDI</b>';
        const txt = `${badge} (${esc(reviewer)})\n🔐 Kod: <code>${esc(kod)}</code>` + (note ? `\n💬 Izoh: ${esc(note)}` : '');
        await fetch(`${botBase}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: txt, parse_mode: 'HTML' })
        }).catch(() => {});
      }
      return Response.json({ ok: true, submission: item }, { headers: cors });
    }

    // 13. COIN & REYTING JADVALI (Xodimlar va filiallar uchun — telefon va maxfiy summalarsiz!)
    if (url.pathname === '/leaderboard') {
      if (!env.BYUDJET_KV) return Response.json({ ok: true, leaderboard: [] }, { headers: cors });
      const list = JSON.parse((await env.BYUDJET_KV.get('submissions:list')) || '[]');
      const map = {};
      for (const rec of list) {
        const j = rec?.javob || {};
        const l = rec?.lid || {};
        const rev = Number(j.oquvchilar || 0) * Number(j.tolov || 0);
        let cost = 0;
        for (const k of Object.keys(j)) {
          if (!['oy', 'oquvchilar', 'tolov', 'maqsad', 'ozgarish', 'katta_xarajat', 'katta_izoh', 'customAnswers', 'usedAi'].includes(k)) {
            const v = Number(j[k]);
            if (Number.isFinite(v) && v > 0) cost += v;
          }
        }
        const margin = rev > 0 ? ((rev - cost) / rev) * 100 : -100;
        let coins = 20;
        if (margin >= 25) coins += 50;
        else if (margin >= 10) coins += 20;
        if (rec?.reviewStatus === 'approved') coins += 30;
        if (j.usedAi) coins += 10;

        const key = String(l.tel || l.ism || l.filial || 'user').trim().toLowerCase();
        if (!map[key]) {
          map[key] = {
            name: String(l.ism || 'Foydalanuvchi').slice(0, 50),
            korxona: String(l.korxona || '').slice(0, 50),
            filial: String(l.filial || 'Filial').slice(0, 50),
            coins: 0,
            count: 0,
            approvedCount: 0,
            marginSum: 0,
            marginCnt: 0
          };
        }
        map[key].coins += coins;
        map[key].count += 1;
        if (rec?.reviewStatus === 'approved') map[key].approvedCount += 1;
        if (rev > 0) { map[key].marginSum += margin; map[key].marginCnt += 1; }
      }
      const board = Object.values(map).map((r) => ({
        name: r.name,
        korxona: r.korxona,
        filial: r.filial,
        coins: r.coins,
        count: r.count,
        approvedCount: r.approvedCount,
        avgMargin: r.marginCnt ? Number((r.marginSum / r.marginCnt).toFixed(1)) : 0
      })).sort((a, b) => (b.coins !== a.coins ? b.coins - a.coins : b.avgMargin - a.avgMargin))
        .slice(0, 30)
        .map((r, i) => ({ ...r, rank: i + 1 }));
      return Response.json({ ok: true, leaderboard: board }, { headers: cors });
    }

    // 14. FOYDALANUVCHI IZOHI / MUAMMOSINI ADMIN VA BOSSGA YUBORISH
    if (url.pathname === '/send-comment') {
      const body = await request.json().catch(() => ({}));
      const text = String(body.text || '').trim().slice(0, 800);
      if (text.length < 2) {
        return Response.json({ ok: false, sabab: 'Izoh kamida 2 ta belgi boʻlishi kerak.' }, { status: 400, headers: cors });
      }
      const author = String(body.author || 'Xodim').trim().slice(0, 60) || 'Xodim';
      const rawPhone = String(body.phone || '').replace(/\D/g, '').slice(-9);
      const authorKey = rawPhone.length >= 7 ? rawPhone : author.toLowerCase();
      const korxona = String(body.korxona || '').trim().slice(0, 60);
      const filial = String(body.filial || '').trim().slice(0, 60);
      const role = body.role === 'admin' ? 'admin' : (body.role === 'boss' ? 'boss' : 'user');
      const phoneMask = rawPhone.length >= 4 ? ('+998 ** *** ' + rawPhone.slice(-4)) : '';
      const comment = {
        id: 'cmt_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
        author,
        phoneMask,
        authorKey,
        korxona,
        filial,
        role,
        text,
        status: 'open',
        reply: '',
        repliedBy: '',
        createdAt: new Date().toISOString(),
        repliedAt: ''
      };

      if (env.BYUDJET_KV) {
        const list = JSON.parse((await env.BYUDJET_KV.get('comments:list')) || '[]');
        list.unshift(comment);
        await env.BYUDJET_KV.put('comments:list', JSON.stringify(list.slice(0, 200)));
      }

      if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
        const loc = [korxona, filial].filter(Boolean).join(' · ') || 'Filial kiritilmagan';
        const roleLabel = role === 'admin' ? 'Admin' : (role === 'boss' ? 'Boss' : 'Xodim');
        const msg =
          `💬 <b>YANGI IZOH / MUROJAAT</b>\n` +
          `👤 Kimdan: <b>${esc(author)}</b> (${roleLabel})\n` +
          (phoneMask ? `📞 Tel: ${esc(phoneMask)}\n` : '') +
          `🏢 Manzil: ${esc(loc)}\n` +
          `📝 Xabar: ${esc(text)}\n` +
          `🆔 <code>${esc(comment.id)}</code>`;
        await fetch(`${botBase}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: msg, parse_mode: 'HTML' })
        }).catch(() => {});
      }

      return Response.json({
        ok: true,
        comment: {
          id: comment.id, author: comment.author, korxona: comment.korxona, filial: comment.filial,
          role: comment.role, text: comment.text, status: comment.status, reply: '', repliedBy: '',
          createdAt: comment.createdAt, repliedAt: ''
        }
      }, { headers: cors });
    }

    // 15. ADMIN / BOSS UCHUN BARCHA IZOHLARNI OLISH
    if (url.pathname === '/comments') {
      if (!env.BOSS_PASSWORD && !env.ADMIN_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Serverda parol oʻrnatilmagan.' }, { status: 403, headers: cors });
      }
      const roleSecret = request.headers.get('X-Role-Secret') || '';
      const validBoss = env.BOSS_PASSWORD && roleSecret === env.BOSS_PASSWORD;
      const validAdmin = env.ADMIN_PASSWORD && roleSecret === env.ADMIN_PASSWORD;
      if (!validBoss && !validAdmin) {
        return Response.json({ ok: false, sabab: 'Admin yoki Boss paroli notoʻgʻri.' }, { status: 403, headers: cors });
      }
      if (!env.BYUDJET_KV) return Response.json({ ok: true, comments: [] }, { headers: cors });
      const list = JSON.parse((await env.BYUDJET_KV.get('comments:list')) || '[]');
      return Response.json({ ok: true, comments: list }, { headers: cors });
    }

    // 16. XODIM OʻZ MUROJAATLARI VA ADMIN JAVOBINI KOʻRISHI
    if (url.pathname === '/my-comments') {
      const body = await request.json().catch(() => ({}));
      const raw = String(body.authorKey || '').trim();
      const digits = raw.replace(/\D/g, '').slice(-9);
      const key = digits.length >= 7 ? digits : raw.toLowerCase();
      if (key.length < 2) return Response.json({ ok: true, comments: [] }, { headers: cors });
      if (!env.BYUDJET_KV) return Response.json({ ok: true, comments: [] }, { headers: cors });
      const list = JSON.parse((await env.BYUDJET_KV.get('comments:list')) || '[]');
      const mine = list
        .filter((c) => c.authorKey === key)
        .map((c) => ({
          id: c.id, author: c.author, korxona: c.korxona, filial: c.filial, role: c.role,
          text: c.text, status: c.status, reply: c.reply || '', repliedBy: c.repliedBy || '',
          createdAt: c.createdAt, repliedAt: c.repliedAt || ''
        }));
      return Response.json({ ok: true, comments: mine }, { headers: cors });
    }

    // 17. ADMIN / BOSS IZOHGA JAVOB YOZISHI
    if (url.pathname === '/reply-comment') {
      if (!env.BOSS_PASSWORD && !env.ADMIN_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Serverda parol oʻrnatilmagan.' }, { status: 403, headers: cors });
      }
      const roleSecret = request.headers.get('X-Role-Secret') || '';
      const validBoss = env.BOSS_PASSWORD && roleSecret === env.BOSS_PASSWORD;
      const validAdmin = env.ADMIN_PASSWORD && roleSecret === env.ADMIN_PASSWORD;
      if (!validBoss && !validAdmin) {
        return Response.json({ ok: false, sabab: 'Admin yoki Boss paroli notoʻgʻri.' }, { status: 403, headers: cors });
      }
      if (!env.BYUDJET_KV) {
        return Response.json({ ok: false, sabab: 'BYUDJET_KV ulanmagan.' }, { status: 400, headers: cors });
      }
      const body = await request.json().catch(() => ({}));
      const id = String(body.id || '').trim().slice(0, 60);
      const reply = String(body.reply || '').trim().slice(0, 600);
      const reviewer = String(body.reviewer || (validBoss ? 'Boss' : 'Admin')).trim().slice(0, 60);
      if (reply.length < 2) {
        return Response.json({ ok: false, sabab: 'Javob matni kamida 2 ta belgi boʻlsin.' }, { status: 400, headers: cors });
      }
      const list = JSON.parse((await env.BYUDJET_KV.get('comments:list')) || '[]');
      const item = list.find((c) => c.id === id);
      if (!item) return Response.json({ ok: false, sabab: 'Murojaat topilmadi.' }, { status: 404, headers: cors });
      item.reply = reply;
      item.repliedBy = reviewer;
      item.status = 'answered';
      item.repliedAt = new Date().toISOString();
      await env.BYUDJET_KV.put('comments:list', JSON.stringify(list));

      if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
        const msg =
          `↩️ <b>IZOHGA JAVOB BERILDI</b> (${esc(reviewer)})\n` +
          `👤 Murojaatchi: ${esc(item.author)}\n` +
          `💬 Javob: ${esc(reply)}`;
        await fetch(`${botBase}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: msg, parse_mode: 'HTML' })
        }).catch(() => {});
      }
      return Response.json({ ok: true, comment: item }, { headers: cors });
    }

    // 18. FAQAT BOSS UCHUN DANG'ARA FILIALI EDUTIZIM FAKTLARI (MCP -> KV -> Boss)
    if (url.pathname === '/save-dangara-snapshot') {
      if (!env.BOSS_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Serverda BOSS_PASSWORD oʻrnatilmagan.' }, { status: 403, headers: cors });
      }
      const roleSecret = request.headers.get('X-Role-Secret') || '';
      if (roleSecret !== env.BOSS_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Faqat Boss paroli bilan saqlanadi.' }, { status: 403, headers: cors });
      }
      if (!env.BYUDJET_KV) {
        return Response.json({ ok: false, sabab: 'BYUDJET_KV ulanmagan.' }, { status: 400, headers: cors });
      }
      const body = await request.json().catch(() => ({}));
      const cleanNum = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));
      const snap = {
        branchName: "Dang'ara filiali",
        branchId: '66851c5fa4e71a8171f4fa10',
        oquvchilar: cleanNum(body.oquvchilar, 50000),
        tolov: cleanNum(body.tolov, 100000000),
        chegirmaSoni: cleanNum(body.chegirmaSoni, 50000),
        chegirmaFoiz: Math.min(100, cleanNum(body.chegirmaFoiz, 100)),
        chegirmaSumma: cleanNum(body.chegirmaSumma, 10000000000),
        bonusSoni: cleanNum(body.bonusSoni, 50000),
        bonusSumma: cleanNum(body.bonusSumma, 10000000000),
        priceDiffSoni: cleanNum(body.priceDiffSoni, 50000),
        priceDiffSumma: cleanNum(body.priceDiffSumma, 10000000000),
        source: String(body.source || 'EduTizim MCP').slice(0, 80),
        updatedAt: String(body.updatedAt || new Date().toISOString()).slice(0, 40)
      };
      await env.BYUDJET_KV.put('edutizim:dangara', JSON.stringify(snap));
      return Response.json({ ok: true, snapshot: snap }, { headers: cors });
    }

    if (url.pathname === '/get-dangara-snapshot') {
      if (!env.BOSS_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Serverda BOSS_PASSWORD oʻrnatilmagan.' }, { status: 403, headers: cors });
      }
      const roleSecret = request.headers.get('X-Role-Secret') || '';
      if (roleSecret !== env.BOSS_PASSWORD) {
        return Response.json({ ok: false, sabab: 'Dangʻara EduTizim maʼlumotlari faqat Boss uchun.' }, { status: 403, headers: cors });
      }
      if (!env.BYUDJET_KV) {
        return Response.json({ ok: false, sabab: 'BYUDJET_KV ulanmagan.' }, { status: 400, headers: cors });
      }
      const raw = await env.BYUDJET_KV.get('edutizim:dangara');
      return Response.json({ ok: true, snapshot: raw ? JSON.parse(raw) : null }, { headers: cors });
    }

    return Response.json({ ok: false, sabab: 'Nomaʻlum endpoint' }, { status: 404, headers: cors });
    } catch (err) {
      return Response.json({ ok: false, sabab: 'Server ichki xatosi: ' + String((err && err.message) || err) }, { status: 500, headers: cors });
    }
  }
};
