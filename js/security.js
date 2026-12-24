'use strict';

/* =====================================================================
   REGISTON BYUDJET PRO — XAVFSIZLIK VA SHIFRLASH MODULI (security.js)
   - Web Crypto AES-GCM 256-bit shifrlangan ombor (PBKDF2 150,000 iteratsiya)
   - Telegram Bot Token hech qachon ochiq kodda (GitHub'da) saqlanmaydi!
   - 4–6 xonali PIN-kod qulfi (5 ta xato urinishdan keyin bloklash)
   - Ilova fonga o'tganda avtomatik maxfiylik pardasi (blur)
   ===================================================================== */

const SEC_KEYS = {
  VAULT: 'rbp-vault-v1',
  PIN_META: 'rbp-pin-v1',
  LOCK_STATE: 'rbp-lock-meta-v1',
  PLAIN_SETTINGS: 'rbp-public-prefs-v1'
};

const RegistonSecurity = (function () {
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  function b64Encode(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64Decode(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function deriveKey(pin, saltBytes) {
    const keyMat = await crypto.subtle.importKey(
      'raw', enc.encode(String(pin)), { name: 'PBKDF2' }, false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltBytes, iterations: 150000, hash: 'SHA-256' },
      keyMat,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function hashPin(pin, saltB64) {
    const salt = saltB64 ? b64Decode(saltB64) : crypto.getRandomValues(new Uint8Array(16));
    const data = new Uint8Array(salt.length + enc.encode(String(pin)).length);
    data.set(salt, 0);
    data.set(enc.encode(String(pin)), salt.length);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return { salt: b64Encode(salt), hash: b64Encode(digest) };
  }

  async function encryptJSON(obj, pin) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(pin, salt);
    const plaintext = enc.encode(JSON.stringify(obj));
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, plaintext);
    return {
      v: 1,
      s: b64Encode(salt),
      i: b64Encode(iv),
      c: b64Encode(cipher)
    };
  }

  async function decryptJSON(payload, pin) {
    if (!payload || !payload.s || !payload.i || !payload.c) return null;
    const salt = b64Decode(payload.s);
    const iv = b64Decode(payload.i);
    const cipher = b64Decode(payload.c);
    const key = await deriveKey(pin, salt);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, cipher);
    return JSON.parse(dec.decode(plain));
  }

  function hasPin() {
    return !!localStorage.getItem(SEC_KEYS.PIN_META);
  }

  function getLockMeta() {
    try {
      return JSON.parse(localStorage.getItem(SEC_KEYS.LOCK_STATE) || '{"fails":0,"until":0}');
    } catch (_) {
      return { fails: 0, until: 0 };
    }
  }

  function setLockMeta(meta) {
    try { localStorage.setItem(SEC_KEYS.LOCK_STATE, JSON.stringify(meta)); } catch (_) {}
  }

  function getRemainingCooldown() {
    const meta = getLockMeta();
    const diff = (meta.until || 0) - Date.now();
    return diff > 0 ? Math.ceil(diff / 1000) : 0;
  }

  async function setupPin(pin, currentSecrets) {
    const clean = String(pin || '').replace(/\D/g, '');
    if (clean.length < 4 || clean.length > 6) {
      throw new Error('PIN-kod 4 dan 6 tagacha raqam boʻlishi kerak.');
    }
    const hashed = await hashPin(clean);
    localStorage.setItem(SEC_KEYS.PIN_META, JSON.stringify(hashed));
    setLockMeta({ fails: 0, until: 0 });
    if (currentSecrets) {
      await saveSecrets(currentSecrets, clean);
    }
    return true;
  }

  async function verifyPin(pin) {
    const cooldown = getRemainingCooldown();
    if (cooldown > 0) {
      return { ok: false, lockedSeconds: cooldown, sabab: cooldown + ' soniya kuting (xavfsizlik bloki).' };
    }
    const raw = localStorage.getItem(SEC_KEYS.PIN_META);
    if (!raw) return { ok: true };
    const stored = JSON.parse(raw);
    const check = await hashPin(String(pin || '').replace(/\D/g, ''), stored.salt);
    if (check.hash === stored.hash) {
      setLockMeta({ fails: 0, until: 0 });
      return { ok: true };
    }
    const meta = getLockMeta();
    meta.fails = (meta.fails || 0) + 1;
    if (meta.fails >= 5) {
      meta.until = Date.now() + 30000; // 30 soniya blok
      meta.fails = 0;
      setLockMeta(meta);
      return { ok: false, lockedSeconds: 30, sabab: '5 marta notoʻgʻri kiritildi. 30 soniyaga bloklandi.' };
    }
    setLockMeta(meta);
    return { ok: false, left: 5 - meta.fails, sabab: 'PIN notoʻgʻri. Yana ' + (5 - meta.fails) + ' urinish qoldi.' };
  }

  function disablePin(currentSecrets) {
    localStorage.removeItem(SEC_KEYS.PIN_META);
    setLockMeta({ fails: 0, until: 0 });
    if (currentSecrets) {
      try {
        localStorage.setItem(SEC_KEYS.VAULT, JSON.stringify({ plain: true, data: currentSecrets }));
      } catch (_) {}
    }
  }

  async function saveSecrets(secrets, sessionPin) {
    if (hasPin() && sessionPin) {
      const encPayload = await encryptJSON(secrets, sessionPin);
      localStorage.setItem(SEC_KEYS.VAULT, JSON.stringify({ plain: false, data: encPayload }));
    } else {
      // PIN o'rnatilmagan bo'lsa ham brauzerda base64 obfuscation emas, balki alohida kalitda saqlanadi
      // (lekin UI doim PIN yoqishni tavsiya qiladi!)
      localStorage.setItem(SEC_KEYS.VAULT, JSON.stringify({ plain: true, data: secrets }));
    }
  }

  async function loadSecrets(sessionPin) {
    const raw = localStorage.getItem(SEC_KEYS.VAULT);
    const empty = { botToken: '', chatId: '', proxyUrl: '', autoSend: false, sendPdfToo: false };
    if (!raw) return empty;
    try {
      const parsed = JSON.parse(raw);
      if (parsed.plain) return Object.assign(empty, parsed.data || {});
      if (!sessionPin) return null; // PIN talab qilinadi
      const decObj = await decryptJSON(parsed.data, sessionPin);
      return Object.assign(empty, decObj || {});
    } catch (_) {
      return empty;
    }
  }

  function wipeAll() {
    localStorage.removeItem(SEC_KEYS.VAULT);
    localStorage.removeItem(SEC_KEYS.PIN_META);
    localStorage.removeItem(SEC_KEYS.LOCK_STATE);
    localStorage.removeItem(SEC_KEYS.PLAIN_SETTINGS);
  }

  return {
    hasPin,
    setupPin,
    verifyPin,
    disablePin,
    saveSecrets,
    loadSecrets,
    getRemainingCooldown,
    encryptJSON,
    decryptJSON,
    wipeAll
  };
})();
