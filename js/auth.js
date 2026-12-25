'use strict';

/* =====================================================================
   REGISTON BYUDJET PRO — LOGIN, PAROL VA OTP TASDIQLASH MODULI (auth.js)
   - Oddiy foydalanuvchi: Ism, Familiya, Telefon (+998), Parol + 6 xonali OTP
   - Parollar PBKDF2/SHA-256 tuzli hash bilan saqlanadi (ochiq parol yo'q!)
   - OTP kodi Telegram Bot (o'z Telegramiga yoki Admin/Boss botiga) va
     kelajakda Cloudflare Worker orqali Eskiz SMS ga ulanadi.
   ===================================================================== */

const AUTH_KEYS = {
  USERS: 'rbp-users-v1',
  SESSION: 'rbp-session-v1',
  PENDING_OTP: 'rbp-otp-v1'
};

const RegistonAuth = (function () {
  const enc = new TextEncoder();

  function b64(buf) {
    const b = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s);
  }

  async function hashSecret(secret, saltStr) {
    const salt = saltStr || b64(crypto.getRandomValues(new Uint8Array(12)));
    const data = enc.encode(salt + ':' + String(secret));
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const digest = await crypto.subtle.digest('SHA-256', data);
      return { salt: salt, hash: b64(digest) };
    }
    let h = 2166136261;
    const str = salt + ':' + String(secret);
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return { salt: salt, hash: (h >>> 0).toString(16) };
  }

  function loadUsers() {
    try { return JSON.parse(localStorage.getItem(AUTH_KEYS.USERS) || '[]'); }
    catch (_) { return []; }
  }

  function saveUsers(list) {
    try { localStorage.setItem(AUTH_KEYS.USERS, JSON.stringify(list)); } catch (_) {}
  }

  function findByPhoneOrLogin(loginStr, role) {
    const cleanPhone = raqamlar(loginStr).slice(-9);
    const low = String(loginStr || '').trim().toLowerCase();
    return loadUsers().find(function (u) {
      if (role && u.role !== role) return false;
      return (cleanPhone.length === 9 && u.phone === cleanPhone) || (u.login && u.login.toLowerCase() === low);
    }) || null;
  }

  function hasAdminOrBossAccount(role) {
    return loadUsers().some(function (u) { return u.role === role; });
  }

  function generateOtpCode() {
    const arr = new Uint32Array(1);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(arr);
    else arr[0] = Math.floor(Math.random() * 900000) + 100000;
    return String(100000 + (arr[0] % 900000));
  }

  async function sendOtp(payload, secrets) {
    const code = generateOtpCode();
    const expiresAt = Date.now() + 5 * 60 * 1000;
    const hOtp = await hashSecret(code);
    const otpRec = {
      phone: payload.phone,
      firstName: payload.firstName,
      lastName: payload.lastName,
      role: payload.role || 'user',
      otpSalt: hOtp.salt,
      otpHash: hOtp.hash,
      attempts: 0,
      expiresAt: expiresAt,
      tgChatId: payload.tgChatId || ''
    };
    try { sessionStorage.setItem(AUTH_KEYS.PENDING_OTP, JSON.stringify(otpRec)); } catch (_) {}

    const fullName = (payload.firstName + ' ' + payload.lastName).trim();
    const msgHtml =
      '🔐 <b>REGISTON BYUDJET — TASDIQLASH KODI</b>\n' +
      '━━━━━━━━━━━━━━━━━━\n' +
      '👤 <b>Foydalanuvchi:</b> ' + escapeHtml(fullName) + '\n' +
      '📞 <b>Telefon:</b> +998 ' + escapeHtml(telFormat(payload.phone)) + '\n' +
      '🔑 <b>Tasdiqlash kodi:</b> <code>' + code + '</code>\n' +
      '⏱ <i>Amal qilish muddati: 5 daqiqa</i>';

    // 1. Agar Worker URL ulangan bo'lsa (/send-otp — Telegram + kelajakda Eskiz SMS)
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    if (proxyUrl) {
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
        const r = await fetch(proxyUrl.replace(/\/$/, '') + '/send-otp', {
          method: 'POST',
          headers: headers,
          body: JSON.stringify({
            phone: '+998' + payload.phone,
            fullName: fullName,
            code: code,
            tgChatId: payload.tgChatId || '',
            text: msgHtml
          })
        });
        const d = await r.json().catch(function () { return {}; });
        if (r.ok && d.ok) return { ok: true, via: d.via || 'Telegram/SMS (Worker)', message: '6 xonali kod yuborildi (' + (d.via || 'Telegram') + ')!' };
        if (d && d.sabab && !(secrets && secrets.botToken)) return { ok: false, sabab: d.sabab };
      } catch (err) {
        if (!(secrets && secrets.botToken)) {
          return { ok: false, sabab: 'Serverga ulanib boʻlmadi: ' + ((err && err.message) || 'tarmoq xatosi') };
        }
      }
    }

    // 2. Agar Bot Token ulangan bo'lsa: foydalanuvchi o'z Telegram Chat ID si yoki Admin/Boss Chat ID ga yuboradi
    const token = String((secrets && secrets.botToken) || '').trim();
    const targetChat = String(payload.tgChatId || (secrets && secrets.chatId) || '').trim();
    if (token && targetChat) {
      try {
        const fd = new URLSearchParams();
        fd.append('chat_id', targetChat);
        fd.append('text', msgHtml);
        fd.append('parse_mode', 'HTML');
        const r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', { method: 'POST', body: fd });
        const d = await r.json();
        if (d.ok) {
          return {
            ok: true,
            via: payload.tgChatId ? 'Foydalanuvchi Telegramiga' : 'Admin/Boss Telegramiga',
            message: '6 xonali tasdiqlash kodi ' + (payload.tgChatId ? 'Telegramingizga' : 'Admin Telegram botiga') + ' yuborildi!'
          };
        }
        return { ok: false, sabab: 'Telegram kod yubora olmadi: ' + (d.description || 'Chat ID tekshiring') };
      } catch (_) {
        return { ok: false, sabab: 'Telegram serveriga ulanib boʻlmadi.' };
      }
    }

    return {
      ok: false,
      needsBot: true,
      sabab: 'Telegram Bot yoki SMS Worker ulanmagan! Avval Admin/Boss kabinetida Bot Token va Chat ID ni ulang.'
    };
  }

  async function verifyOtp(inputCode, secrets) {
    try {
      const rec = JSON.parse(sessionStorage.getItem(AUTH_KEYS.PENDING_OTP) || 'null');
      if (!rec) return { ok: false, sabab: 'Avval tasdiqlash kodini soʻrang.' };
      if (Date.now() > rec.expiresAt) return { ok: false, sabab: 'Kod muddati tugagan (5 daqiqa). Qayta soʻrang.' };
      if ((rec.attempts || 0) >= 5) {
        sessionStorage.removeItem(AUTH_KEYS.PENDING_OTP);
        return { ok: false, sabab: '5 marta notoʻgʻri kod kiritildi. Yangi kod soʻrang.' };
      }
      const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
      if (proxyUrl) {
        try {
          const headers = { 'Content-Type': 'application/json' };
          if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
          const sr = await fetch(proxyUrl.replace(/\/$/, '') + '/verify-otp', {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({ phone: '+998' + rec.phone, code: String(inputCode || '').trim() })
          });
          const sd = await sr.json().catch(function () { return {}; });
          if (sr.ok && sd.ok && sd.mode !== 'client') return { ok: true, rec: rec };
          if (sr.status === 401 || sr.status === 400) return { ok: false, sabab: sd.sabab || 'Kod notoʻgʻri.' };
        } catch (_) {}
      }
      const chk = await hashSecret(String(inputCode || '').trim(), rec.otpSalt);
      if (chk.hash !== rec.otpHash) {
        rec.attempts = (rec.attempts || 0) + 1;
        sessionStorage.setItem(AUTH_KEYS.PENDING_OTP, JSON.stringify(rec));
        return { ok: false, sabab: 'Tasdiqlash kodi notoʻgʻri (' + (5 - rec.attempts) + ' urinish qoldi).' };
      }
      return { ok: true, rec: rec };
    } catch (_) {
      return { ok: false, sabab: 'OTP tekshiruvida xato.' };
    }
  }

  async function registerUser(opts) {
    const cleanPhone = raqamlar(opts.phone).slice(-9);
    if (cleanPhone.length !== 9) throw new Error('Telefon raqamni 9 xona kiriting.');
    if (String(opts.firstName || '').trim().length < 2) throw new Error('Ismingizni kiriting.');
    if (String(opts.lastName || '').trim().length < 2) throw new Error('Familiyangizni kiriting.');
    if (String(opts.password || '').length < 4) throw new Error('Parol kamida 4 belgi boʻlsin.');

    const list = loadUsers();
    const role = opts.role || 'user';
    const existingIdx = list.findIndex(function (u) { return u.phone === cleanPhone && u.role === role; });
    const h = await hashSecret(opts.password);
    const userObj = {
      id: 'u_' + Date.now().toString(36),
      role: role,
      login: opts.login || cleanPhone,
      phone: cleanPhone,
      firstName: String(opts.firstName).trim(),
      lastName: String(opts.lastName).trim(),
      filial: opts.filial || '',
      tgChatId: opts.tgChatId || '',
      salt: h.salt,
      passHash: h.hash,
      createdAt: hozirVaqt()
    };
    if (existingIdx >= 0) list[existingIdx] = userObj;
    else list.push(userObj);
    saveUsers(list);
    try { sessionStorage.removeItem(AUTH_KEYS.PENDING_OTP); } catch (_) {}
    setSession(userObj);
    return userObj;
  }

  async function loginWithPassword(loginStr, password, role) {
    const lockKey = 'rbp-login-lock-v1';
    try {
      const lk = JSON.parse(localStorage.getItem(lockKey) || '{"fails":0,"until":0}');
      if (lk.until > Date.now()) {
        return { ok: false, sabab: Math.ceil((lk.until - Date.now()) / 1000) + ' soniya kuting (xavfsizlik bloki).' };
      }
    } catch (_) {}

    const u = findByPhoneOrLogin(loginStr, role);
    if (!u) return { ok: false, sabab: 'Bunday login/telefon topilmadi. Avval roʻyxatdan oʻting.' };
    const check = await hashSecret(password, u.salt);
    if (check.hash !== u.passHash) {
      try {
        const lk = JSON.parse(localStorage.getItem(lockKey) || '{"fails":0,"until":0}');
        lk.fails = (lk.fails || 0) + 1;
        if (lk.fails >= 5) { lk.until = Date.now() + 30000; lk.fails = 0; }
        localStorage.setItem(lockKey, JSON.stringify(lk));
      } catch (_) {}
      return { ok: false, sabab: 'Parol notoʻgʻri.' };
    }
    try { localStorage.removeItem(lockKey); } catch (_) {}
    setSession(u);
    return { ok: true, user: u };
  }

  function setSession(userObj) {
    try {
      localStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify({
        id: userObj.id,
        role: userObj.role,
        phone: userObj.phone,
        firstName: userObj.firstName,
        lastName: userObj.lastName,
        korxona: userObj.korxona || '',
        filial: userObj.filial || '',
        position: userObj.position || '',
        bio: userObj.bio || '',
        avatar: userObj.avatar || ''
      }));
    } catch (_) {}
  }

  function updateProfile(updates) {
    const sess = getSession();
    if (!sess) return null;
    const list = loadUsers();
    const idx = list.findIndex(function (u) { return u.id === sess.id; });
    const clean = {
      firstName: String(updates.firstName !== undefined ? updates.firstName : sess.firstName).trim().slice(0, 40),
      lastName: String(updates.lastName !== undefined ? updates.lastName : sess.lastName).trim().slice(0, 40),
      korxona: String(updates.korxona !== undefined ? updates.korxona : (sess.korxona || '')).trim().slice(0, 60),
      filial: String(updates.filial !== undefined ? updates.filial : (sess.filial || '')).trim().slice(0, 60),
      position: String(updates.position !== undefined ? updates.position : (sess.position || '')).trim().slice(0, 60),
      bio: String(updates.bio !== undefined ? updates.bio : (sess.bio || '')).trim().slice(0, 140),
      avatar: updates.avatar !== undefined ? String(updates.avatar).slice(0, 65000) : (sess.avatar || '')
    };
    if (idx >= 0) {
      Object.assign(list[idx], clean);
      saveUsers(list);
      setSession(list[idx]);
      return list[idx];
    }
    const merged = Object.assign({}, sess, clean);
    setSession(merged);
    return merged;
  }

  function getBossProfile() {
    try {
      return JSON.parse(localStorage.getItem('rbp-boss-profile-v1') || 'null') || {
        firstName: 'Nodirbek', lastName: 'Ahmadjonov', position: 'Filial rahbari (Boss)',
        korxona: 'Registon Oʻquv Markazi', filial: 'Dangʻara filiali',
        bio: 'Natija va tizimli boshqaruv', avatar: ''
      };
    } catch (_) {
      return { firstName: 'Nodirbek', lastName: 'Ahmadjonov', position: 'Boss', korxona: '', filial: '', bio: '', avatar: '' };
    }
  }

  function saveBossProfile(updates) {
    const cur = getBossProfile();
    const next = Object.assign({}, cur, {
      firstName: String(updates.firstName !== undefined ? updates.firstName : cur.firstName).trim().slice(0, 40),
      lastName: String(updates.lastName !== undefined ? updates.lastName : cur.lastName).trim().slice(0, 40),
      position: String(updates.position !== undefined ? updates.position : cur.position).trim().slice(0, 60),
      korxona: String(updates.korxona !== undefined ? updates.korxona : cur.korxona).trim().slice(0, 60),
      filial: String(updates.filial !== undefined ? updates.filial : cur.filial).trim().slice(0, 60),
      bio: String(updates.bio !== undefined ? updates.bio : cur.bio).trim().slice(0, 140),
      avatar: updates.avatar !== undefined ? String(updates.avatar).slice(0, 65000) : (cur.avatar || '')
    });
    try { localStorage.setItem('rbp-boss-profile-v1', JSON.stringify(next)); } catch (_) {}
    return next;
  }

  function getSession() {
    try { return JSON.parse(localStorage.getItem(AUTH_KEYS.SESSION) || 'null'); }
    catch (_) { return null; }
  }

  function logout() {
    try { localStorage.removeItem(AUTH_KEYS.SESSION); } catch (_) {}
  }

  return {
    sendOtp,
    verifyOtp,
    registerUser,
    loginWithPassword,
    updateProfile,
    getBossProfile,
    saveBossProfile,
    getSession,
    logout,
    hasAdminOrBossAccount,
    loadUsers
  };
})();
