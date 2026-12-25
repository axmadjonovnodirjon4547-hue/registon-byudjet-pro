'use strict';

/* =====================================================================
   REGISTON BYUDJET PRO — TELEGRAM BOT (EXCEL + XULOSA + PDF) (telegram.js)
   - Worker proxy rejimida X-Registon-Key himoyasi va inline tugmalar
   - Qo'shimcha custom savollar ham Telegram xabarga avtomatik qo'shiladi
   ===================================================================== */

const RegistonTelegram = (function () {
  const TIMEOUT_MS = 15000;

  function buildMessageHtml(n, j, lid, customQuestions) {
    const st = STATUSLAR[n.status];
    const head = (lid.yangilangan ? '♻️ <b>YANGILANGAN BYUDJET</b>' : '💰 <b>YANGI BYUDJET (EXCEL)</b>') +
      ' · ' + st.belgi + ' <b>' + escapeHtml(st.nom) + '</b>';
    const lines = [
      head,
      '━━━━━━━━━━━━━━━━━━',
      '🏛 <b>Korxona:</b> ' + escapeHtml(lid.korxona || 'Registon Oʻquv Markazi'),
      '🏢 <b>Filial:</b> ' + escapeHtml(lid.filial || 'Filial'),
      '📅 <b>Oy:</b> ' + escapeHtml(oyNomi(j.oy)),
      '👤 <b>Masʼul:</b> ' + escapeHtml(lid.ism),
      '📞 <b>Tel:</b> ' + escapeHtml(lid.telKorinish || ''),
      '━━━━━━━━━━━━━━━━━━',
      '👥 Oʻquvchilar: <b>' + formatSon(n.oquvchilar) + ' nafar' + (n.grantSoni ? (' (+' + n.grantSoni + ' grant = ' + n.jamiAktivOquvchi + ' aktiv)') : '') + '</b>',
      '🧾 Oʻrtacha chek: <b>' + formatSon(n.tolov) + ' soʻm</b>' + (n.chegirmaSumma ? (' (Chegirma: -' + formatSon(n.chegirmaSumma) + ')') : ''),
      '🟢 Real Tushum: <b>' + formatSon(n.tushum) + ' soʻm</b>',
      '🔴 Jami Xarajat: <b>' + formatSon(n.jami) + ' soʻm</b>' + (n.grantJamiXarajat ? (' (Grant ustoz: +' + formatSon(n.grantUstozXarajat) + ')') : ''),
      '💵 Sof foyda: <b>' + formatSon(n.foyda) + ' soʻm (' + formatFoiz(n.marja) + ')</b>',
      '━━━━━━━━━━━━━━━━━━'
    ];
    if (n.amallar.length) {
      lines.push('⚠️ <b>Meʼyordan oshgan guruhlar:</b>');
      n.amallar.forEach(function (g) {
        lines.push('• ' + escapeHtml(g.qisqa) + ': <b>' + formatFoiz(g.ulush) + '</b> (meʼyor ' + g.meyor + '%) — +' + formatSon(g.ortiqcha));
      });
    } else if (n.tushum > 0 && n.jami > 0) {
      lines.push('✅ Meʼyordan oshgan guruh: <b>yoʻq</b>');
    }
    n.ogohlar.forEach(function (o) {
      lines.push('🔔 ' + escapeHtml(o));
    });
    if (j.katta_xarajat === 'ha' && String(j.katta_izoh || '').trim()) {
      lines.push('📌 <b>Katta xarajat:</b> ' + escapeHtml(String(j.katta_izoh).trim()));
    }
    if (Array.isArray(customQuestions) && customQuestions.length && j.customAnswers) {
      customQuestions.forEach(function (q) {
        const val = j.customAnswers[q.id];
        if (val) lines.push('📝 <b>' + escapeHtml(q.label) + ':</b> ' + escapeHtml(String(val)));
      });
    }
    lines.push('');
    lines.push('🔐 Kod: <code>' + escapeHtml(lid.kod || '—') + '</code>  |  SHA: <code>' + escapeHtml(lid.sha || '—') + '</code>');
    lines.push('📊 <i>Excel (.xlsx) fayl quyida biriktirilgan 👇</i>');
    return lines.join('\n');
  }

  async function postRequest(url, body, extraHeaders) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS) : null;
    try {
      const opts = { method: 'POST', body: body, signal: ctrl ? ctrl.signal : undefined };
      if (extraHeaders) opts.headers = extraHeaders;
      const res = await fetch(url, opts);
      let data = null;
      try { data = await res.json(); } catch (_) {}
      if (res.ok && (!data || data.ok !== false)) return { ok: true, data: data };
      return { ok: false, sabab: (data && data.sabab) || (data && data.description) || ('HTTP ' + res.status) };
    } catch (err) {
      if (err && err.name === 'AbortError') return { ok: false, sabab: 'Server 15 soniyada javob bermadi (' + url + ').' };
      const detail = err && err.message ? String(err.message).slice(0, 80) : 'network';
      return { ok: false, sabab: 'Internet yoki tarmoq serverga ulanishni toʻsyapti (' + detail + ' · ' + url + ').' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function testConnection(secrets) {
    const token = String((secrets && secrets.botToken) || '').trim();
    const chatId = String((secrets && secrets.chatId) || '').trim();
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    const accessKey = String((secrets && secrets.accessKey) || '').trim();

    if (proxyUrl) {
      const headers = { 'Content-Type': 'application/json' };
      if (accessKey) headers['X-Registon-Key'] = accessKey;
      const r = await postRequest(proxyUrl.replace(/\/$/, '') + '/ping', JSON.stringify({ test: true }), headers);
      if (r.ok && r.data) return { ok: true, botName: r.data.botName, message: r.data.message || 'Worker ulandi!' };
      return r;
    }
    if (!token) return { ok: false, sabab: 'Bot Token yoki Worker URL kiritilmagan.' };
    if (!/^\d+:[A-Za-z0-9_-]{25,}$/.test(token)) return { ok: false, sabab: 'Bot Token formati notoʻgʻri koʻrinmoqda.' };
    if (!chatId) return { ok: false, sabab: 'Chat ID boʻsh! Botga /start bosing va «ID ni topish» tugmasini bosing.' };

    try {
      const res = await fetch('https://api.telegram.org/bot' + token + '/getMe');
      const data = await res.json();
      if (!data.ok) return { ok: false, sabab: 'Bot Token rad etildi: ' + (data.description || '') };
      const botName = '@' + (data.result.username || 'bot');
      const fd = new URLSearchParams();
      fd.append('chat_id', chatId);
      fd.append('text', '✅ <b>Registon Byudjet Pro</b> muvaffaqiyatli ulandi!\nEndi barcha byudjet javoblari <b>Excel (.xlsx)</b> formatida shu yerga keladi.');
      fd.append('parse_mode', 'HTML');
      const r2 = await postRequest('https://api.telegram.org/bot' + token + '/sendMessage', fd);
      if (!r2.ok) {
        let hint = r2.sabab;
        if (/chat not found/i.test(hint)) hint = 'Chat topilmadi — avval Telegramda ' + botName + ' ga kirib /start bosing (yoki guruhga qoʻshib xabar yozing)!';
        else if (/bot was blocked/i.test(hint)) hint = 'Bot bloklangan — ' + botName + ' ni ochib Unblock / Start bosing!';
        return { ok: false, sabab: 'Bot (' + botName + ') topildi, lekin xabar bormadi: ' + hint };
      }
      return { ok: true, botName: botName, message: botName + ' dan Telegramingizga sinov xabari yuborildi!' };
    } catch (_) {
      return { ok: false, sabab: 'Telegram serveriga ulanib boʻlmadi.' };
    }
  }

  async function sendReport(secrets, n, j, lid, excelBlob, excelName, pdfBlob, pdfName, customQuestions) {
    const token = String((secrets && secrets.botToken) || '').trim();
    const chatId = String((secrets && secrets.chatId) || '').trim();
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    const accessKey = String((secrets && secrets.accessKey) || '').trim();

    if (proxyUrl) {
      const fd = new FormData();
      fd.append('text', buildMessageHtml(n, j, lid, customQuestions));
      fd.append('kod', lid.kod || '');
      fd.append('sha', lid.sha || '');
      fd.append('meta', JSON.stringify({
        savedAt: hozirVaqt(),
        javob: j,
        lid: lid
      }));
      fd.append('excel', excelBlob, excelName);
      if (pdfBlob && pdfName) fd.append('pdf', pdfBlob, pdfName);
      const headers = accessKey ? { 'X-Registon-Key': accessKey } : undefined;
      return await postRequest(proxyUrl.replace(/\/$/, '') + '/submit', fd, headers);
    }

    if (!token || !chatId) {
      return { ok: false, sabab: 'Sozlamalarda Telegram Bot Token yoki Worker URL kiritilmagan.' };
    }
    const base = 'https://api.telegram.org/bot' + token;

    const msgBody = new URLSearchParams();
    msgBody.append('chat_id', chatId);
    msgBody.append('text', buildMessageHtml(n, j, lid, customQuestions));
    msgBody.append('parse_mode', 'HTML');
    const r1 = await postRequest(base + '/sendMessage', msgBody);
    if (!r1.ok) return { ok: false, sabab: 'Xabar ketmadi: ' + r1.sabab };

    const fdExcel = new FormData();
    fdExcel.append('chat_id', chatId);
    fdExcel.append('document', excelBlob, excelName);
    const orgPrefix = lid.korxona ? (lid.korxona + ' · ') : '';
    fdExcel.append('caption', '📊 ' + orgPrefix + (lid.filial || 'Filial') + ' · ' + oyNomi(j.oy) + ' · ' + (lid.kod || '') + ' (Excel 5 varaq)');
    const r2 = await postRequest(base + '/sendDocument', fdExcel);
    if (!r2.ok) return { ok: false, sabab: 'Xabar ketdi, lekin Excel ketmadi: ' + r2.sabab };

    if (pdfBlob && pdfName) {
      const fdPdf = new FormData();
      fdPdf.append('chat_id', chatId);
      fdPdf.append('document', pdfBlob, pdfName);
      fdPdf.append('caption', '📄 Imzolanadigan PDF nusxa · ' + (lid.kod || ''));
      await postRequest(base + '/sendDocument', fdPdf);
    }

    return { ok: true };
  }

  async function detectChats(botToken) {
    const token = String(botToken || '').trim();
    if (!/^\d+:[A-Za-z0-9_-]{25,}$/.test(token)) {
      return { ok: false, sabab: 'Avval toʻgʻri Bot Token kiriting.' };
    }
    try {
      const res = await fetch('https://api.telegram.org/bot' + token + '/getUpdates?limit=20');
      const data = await res.json();
      if (!data.ok) return { ok: false, sabab: data.description || 'getUpdates xatosi' };
      const chats = {};
      (data.result || []).forEach(function (u) {
        const msg = u.message || u.channel_post || u.my_chat_member;
        const c = msg && msg.chat;
        if (c && c.id !== undefined) {
          const title = c.title || [c.first_name, c.last_name].filter(Boolean).join(' ') || ('@' + (c.username || c.id));
          chats[String(c.id)] = { id: String(c.id), type: c.type, title: title };
        }
      });
      const list = Object.values(chats);
      if (!list.length) {
        return { ok: false, sabab: 'Hali xabar topilmadi. Botga /start bosing yoki guruhga «salom» yozib qayta bosing.' };
      }
      return { ok: true, chats: list };
    } catch (_) {
      return { ok: false, sabab: 'Telegram serveriga ulanib boʻlmadi.' };
    }
  }

  async function fetchSubmissions(secrets, roleSecret) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false, sabab: 'Cloudflare Worker URL ulanmagan.' };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    if (roleSecret) headers['X-Role-Secret'] = roleSecret;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/submissions', '{}', headers);
  }

  async function fetchGlobalConfig(secrets) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/get-config', '{}', headers);
  }

  async function saveGlobalConfig(secrets, roleSecret, configObj) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false, sabab: 'Server API ulanmagan.' };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    if (roleSecret) headers['X-Role-Secret'] = roleSecret;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/save-config', JSON.stringify(configObj || {}), headers);
  }

  function setAsciiHeader(headers, name, val) {
    const s = String(val || '').trim();
    if (!s) return;
    if (/^[\x20-\x7E\xA0-\xFF]+$/.test(s)) headers[name] = s;
  }

  async function setupWebhook(secrets, roleSecret) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false, sabab: 'Server API ulanmagan.' };
    const cleanRole = String(roleSecret || '').trim();
    const headers = { 'Content-Type': 'application/json' };
    setAsciiHeader(headers, 'X-Registon-Key', secrets.accessKey);
    setAsciiHeader(headers, 'X-Role-Secret', cleanRole);
    return await postRequest(
      proxyUrl.replace(/\/$/, '') + '/setup-webhook',
      JSON.stringify({ roleSecret: cleanRole }),
      headers
    );
  }

  async function verifyRoleAuth(secrets, role, roleSecret) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: true, localOnly: true };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    if (roleSecret) headers['X-Role-Secret'] = roleSecret;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/verify-role-auth', JSON.stringify({ role: role }), headers);
  }

  async function reviewSubmission(secrets, roleSecret, payload) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false, localOnly: true, sabab: 'Faqat lokal saqlandi.' };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    if (roleSecret) headers['X-Role-Secret'] = roleSecret;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/review-submission', JSON.stringify(payload || {}), headers);
  }

  async function fetchLeaderboard(secrets) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/leaderboard', '{}', headers);
  }

  async function sendComment(secrets, payload) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false, error: 'Proxy URL topilmadi.' };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/send-comment', JSON.stringify(payload || {}), headers);
  }

  async function fetchComments(secrets, roleSecret) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false, error: 'Proxy URL topilmadi.' };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    if (roleSecret) headers['X-Role-Secret'] = roleSecret;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/comments', '{}', headers);
  }

  async function fetchMyComments(secrets, authorKey) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false, error: 'Proxy URL topilmadi.' };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/my-comments', JSON.stringify({ authorKey: authorKey || '' }), headers);
  }

  async function replyComment(secrets, roleSecret, payload) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false, error: 'Proxy URL topilmadi.' };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    if (roleSecret) headers['X-Role-Secret'] = roleSecret;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/reply-comment', JSON.stringify(payload || {}), headers);
  }

  async function checkTgLink(secrets, phone, tgChatId) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false, linked: false };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/check-tg-link', JSON.stringify({ phone: '+998' + (phone || ''), tgChatId: tgChatId || '' }), headers);
  }

  async function fetchDangaraSnapshot(secrets, roleSecret) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false, sabab: 'Server API ulanmagan.' };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    if (roleSecret) headers['X-Role-Secret'] = roleSecret;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/get-dangara-snapshot', '{}', headers);
  }

  async function saveDangaraSnapshot(secrets, roleSecret, snapshot) {
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (!proxyUrl) return { ok: false, sabab: 'Server API ulanmagan.' };
    const headers = { 'Content-Type': 'application/json' };
    if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
    if (roleSecret) headers['X-Role-Secret'] = roleSecret;
    return await postRequest(proxyUrl.replace(/\/$/, '') + '/save-dangara-snapshot', JSON.stringify(snapshot || {}), headers);
  }

  return {
    buildMessageHtml, testConnection, sendReport, detectChats,
    fetchSubmissions, fetchGlobalConfig, saveGlobalConfig, setupWebhook,
    verifyRoleAuth, reviewSubmission, fetchLeaderboard,
    sendComment, fetchComments, fetchMyComments, replyComment, checkTgLink,
    fetchDangaraSnapshot, saveDangaraSnapshot
  };
})();
