/**
 * REGISTON BYUDJET PRO — CLOUDFLARE WORKER PROXY (worker.js)
 *
 * Imkoniyatlari:
 *  1) Telegram Bot Token va Chat ID faqat Cloudflare Secrets da saqlanadi (telefonda 0 maxfiy kalit).
 *  2) Ixtiyoriy X-Registon-Key himoyasi (begonalar spam yubora olmasligi uchun).
 *  3) POST /ping    -> Bot va guruh ulanishini tekshiradi.
 *  4) POST /submit  -> HTML xulosa (Inline Tasdiqlash/Qaytarish tugmalari bilan) + Excel .xlsx + PDF yuboradi.
 *  5) POST /webhook -> Moliya bo'limi Telegramda "✅ Tasdiqlash" yoki "♻️ Qayta ishlash" bossa javob beradi.
 */

export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Registon-Key'
    };

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors });

    const url = new URL(request.url);
    const botBase = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;

    // Telegram webhook (inline tugmalar bosilganda Telegram o'zi chaqiradi)
    if (url.pathname === '/webhook') {
      if (env.TELEGRAM_WEBHOOK_SECRET && request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.TELEGRAM_WEBHOOK_SECRET) {
        return new Response('Forbidden', { status: 403 });
      }
      try {
        const esc = (v) => String(v || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const update = await request.json();
        if (update.callback_query) {
          const cq = update.callback_query;
          const [action, rawKod] = String(cq.data || '').split(':');
          const kod = String(rawKod || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
          const user = esc(cq.from?.first_name || 'Moliya');
          const badge = action === 'approve'
            ? `✅ <b>TASDIQLANDI</b> (${user}) · Kod: <code>${kod}</code>`
            : `♻️ <b>QAYTA KOʻRISHGA QAYTARILDI</b> (${user}) · Kod: <code>${kod}</code>`;

          await fetch(`${botBase}/answerCallbackQuery`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ callback_query_id: cq.id, text: action === 'approve' ? 'Tasdiqlandi!' : 'Qaytarildi!' })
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

    // Ilovadan keladigan so'rovlar uchun ixtiyoriy X-Registon-Key himoyasi
    if (env.APP_ACCESS_KEY) {
      const provided = request.headers.get('X-Registon-Key') || '';
      if (provided !== env.APP_ACCESS_KEY) {
        return Response.json({ ok: false, sabab: 'Ruxsat kodi (Access Key) notoʻgʻri.' }, { status: 401, headers: cors });
      }
    }

    if (url.pathname === '/ai-analyze') {
      const body = await request.json().catch(() => ({}));
      const prompt = String(body.prompt || '').slice(0, 4000);
      if (!env.GEMINI_API_KEY) return Response.json({ ok: false, sabab: 'Worker da GEMINI_API_KEY sozlanmagan' }, { status: 400, headers: cors });
      const gr = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const gd = await gr.json();
      const text = gd?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!text) return Response.json({ ok: false, sabab: gd?.error?.message || 'AI javob bermadi' }, { status: 502, headers: cors });
      return Response.json({ ok: true, text }, { headers: cors });
    }

    if (url.pathname === '/ping') {
      const r = await fetch(`${botBase}/getMe`);
      const d = await r.json();
      if (!d.ok) return Response.json({ ok: false, sabab: d.description }, { status: 502, headers: cors });
      return Response.json({ ok: true, botName: '@' + d.result.username, message: '@' + d.result.username + ' Worker orqali faol!' }, { headers: cors });
    }

    // OTP yuborish: ESKIZ_TOKEN bo'lsa haqiqiy SMS yuboradi, aks holda Telegram Bot orqali ($0)
    if (url.pathname === '/send-otp') {
      const esc = (v) => String(v || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const body = await request.json().catch(() => ({}));
      const phone = String(body.phone || '').replace(/\D/g, '');
      const code = String(body.code || '').replace(/\D/g, '').slice(0, 6);
      const fullName = esc(String(body.fullName || 'Foydalanuvchi').slice(0, 80));
      if (code.length < 4) return Response.json({ ok: false, sabab: 'Kod formati notoʻgʻri' }, { status: 400, headers: cors });

      if (env.ESKIZ_TOKEN && phone.length >= 9) {
        const smsFd = new FormData();
        smsFd.append('mobile_phone', phone.startsWith('998') ? phone : '998' + phone.slice(-9));
        smsFd.append('message', `Registon Byudjet kirish kodi: ${code}`);
        smsFd.append('from', env.ESKIZ_FROM || '4546');
        const sr = await fetch('https://notify.eskiz.uz/api/message/sms/send', {
          method: 'POST',
          headers: { Authorization: `Bearer ${env.ESKIZ_TOKEN}` },
          body: smsFd
        });
        if (sr.ok) return Response.json({ ok: true, via: 'SMS (Eskiz.uz)' }, { headers: cors });
      }
      const targetChat = String(body.tgChatId || env.TELEGRAM_CHAT_ID || '').replace(/[^0-9-]/g, '');
      if (!targetChat) return Response.json({ ok: false, sabab: 'Telegram Chat ID sozlanmagan' }, { status: 400, headers: cors });
      const safeMsg = `🔐 <b>REGISTON BYUDJET — TASDIQLASH KODI</b>\n👤 ${fullName}\n📞 +${esc(phone)}\n🔑 Kod: <code>${code}</code>`;
      const tr = await fetch(`${botBase}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: targetChat, text: safeMsg, parse_mode: 'HTML' })
      });
      const td = await tr.json();
      if (!td.ok) return Response.json({ ok: false, sabab: td.description }, { status: 502, headers: cors });
      return Response.json({ ok: true, via: 'Telegram Bot ($0)' }, { headers: cors });
    }

    if (url.pathname === '/submit') {
      const fd = await request.formData();
      const text = String(fd.get('text') || '').slice(0, 4096);
      const kod = String(fd.get('kod') || 'BUD').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
      const excel = fd.get('excel');
      const pdf = fd.get('pdf');

      const replyMarkup = {
        inline_keyboard: [[
          { text: '✅ Tasdiqlash', callback_data: `approve:${kod}` },
          { text: '♻️ Qayta koʻrish', callback_data: `revise:${kod}` }
        ]]
      };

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

      return Response.json({ ok: true }, { headers: cors });
    }

    return new Response('Not found', { status: 404, headers: cors });
  }
};
