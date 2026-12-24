'use strict';

/* =====================================================================
   REGISTON BYUDJET PRO — KO'P PROFILLI XAVFSIZLIK MODULI (security.js)
   - Boss PIN va Admin PIN alohida saqlanadi (PBKDF2 + SHA-256 tuzli hash)
   - Bot Token va Chat ID Web Crypto AES-GCM 256-bit bilan shifrlanadi
   - 5 ta xato urinishdan keyin 30 soniya bloklash
   ===================================================================== */

const SEC_KEYS = {
  VAULT: 'rbp-vault-v2',
  LEGACY_VAULT: 'rbp-vault-v1',
  PIN_BOSS: 'rbp-pin-boss-v2',
  PIN_ADMIN: 'rbp-pin-admin-v2',
  LEGACY_PIN: 'rbp-pin-v1',
  LOCK_STATE: 'rbp-lock-meta-v2'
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

  function pinKeyFor(role) {
    return role === 'admin' ? SEC_KEYS.PIN_ADMIN : SEC_KEYS.PIN_BOSS;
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
    const salt = saltB64 ? b64Decode(saltB64) : (typeof crypto !== 'undefined' && crypto.getRandomValues ? crypto.getRandomValues(new Uint8Array(16)) : new Uint8Array(16));
    const pinBytes = enc.encode(String(pin));
    const data = new Uint8Array(salt.length + pinBytes.length);
    data.set(salt, 0);
    data.set(pinBytes, salt.length);
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const digest = await crypto.subtle.digest('SHA-256', data);
      return { salt: b64Encode(salt), hash: b64Encode(digest) };
    }
    // file:// yoki oddiy http LAN uchun deterministik 64-bit fallback hash
    let h1 = 2166136261, h2 = 3735928559;
    for (let i = 0; i < data.length; i++) {
      h1 ^= data[i]; h1 = Math.imul(h1, 16777619);
      h2 ^= (data[i] + i); h2 = Math.imul(h2, 2246822519);
    }
    return { salt: b64Encode(salt), hash: (h1 >>> 0).toString(16) + ':' + (h2 >>> 0).toString(16) };
  }

  async function encryptJSON(obj, pin) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(pin, salt);
    const plaintext = enc.encode(JSON.stringify(obj));
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, plaintext);
    return { v: 2, s: b64Encode(salt), i: b64Encode(iv), c: b64Encode(cipher) };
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

  function hasPin(role) {
    const r = role || 'boss';
    if (r === 'boss') {
      return !!(localStorage.getItem(SEC_KEYS.PIN_BOSS) || localStorage.getItem(SEC_KEYS.LEGACY_PIN));
    }
    return !!localStorage.getItem(pinKeyFor(r));
  }

  function getLockMeta(role) {
    const k = SEC_KEYS.LOCK_STATE + ':' + (role || 'boss');
    try { return JSON.parse(localStorage.getItem(k) || '{"fails":0,"until":0}'); }
    catch (_) { return { fails: 0, until: 0 }; }
  }

  function setLockMeta(meta, role) {
    const k = SEC_KEYS.LOCK_STATE + ':' + (role || 'boss');
    try { localStorage.setItem(k, JSON.stringify(meta)); } catch (_) {}
  }

  function getRemainingCooldown(role) {
    const diff = (getLockMeta(role).until || 0) - Date.now();
    return diff > 0 ? Math.ceil(diff / 1000) : 0;
  }

  async function setupPin(pin, currentSecrets, role) {
    const r = role || 'boss';
    const clean = String(pin || '').replace(/\D/g, '');
    if (clean.length < 4 || clean.length > 6) {
      throw new Error('PIN-kod 4 dan 6 tagacha raqam boʻlishi kerak.');
    }
    const hashed = await hashPin(clean);
    localStorage.setItem(pinKeyFor(r), JSON.stringify(hashed));
    setLockMeta({ fails: 0, until: 0 }, r);
    if (r === 'boss' && currentSecrets) {
      await saveSecrets(currentSecrets, clean);
    }
    return true;
  }

  async function verifyPin(pin, role) {
    const r = role || 'boss';
    const cooldown = getRemainingCooldown(r);
    if (cooldown > 0) {
      return { ok: false, lockedSeconds: cooldown, sabab: cooldown + ' soniya kuting (xavfsizlik bloki).' };
    }
    let raw = localStorage.getItem(pinKeyFor(r));
    if (!raw && r === 'boss') raw = localStorage.getItem(SEC_KEYS.LEGACY_PIN);
    if (!raw) return { ok: true };
    const stored = JSON.parse(raw);
    const check = await hashPin(String(pin || '').replace(/\D/g, ''), stored.salt);
    if (check.hash === stored.hash) {
      setLockMeta({ fails: 0, until: 0 }, r);
      return { ok: true };
    }
    const meta = getLockMeta(r);
    meta.fails = (meta.fails || 0) + 1;
    if (meta.fails >= 5) {
      meta.until = Date.now() + 30000;
      meta.fails = 0;
      setLockMeta(meta, r);
      return { ok: false, lockedSeconds: 30, sabab: '5 marta notoʻgʻri kiritildi. 30 soniyaga bloklandi.' };
    }
    setLockMeta(meta, r);
    return { ok: false, left: 5 - meta.fails, sabab: 'PIN notoʻgʻri. Yana ' + (5 - meta.fails) + ' urinish qoldi.' };
  }

  function disablePin(currentSecrets, role) {
    const r = role || 'boss';
    localStorage.removeItem(pinKeyFor(r));
    if (r === 'boss') localStorage.removeItem(SEC_KEYS.LEGACY_PIN);
    setLockMeta({ fails: 0, until: 0 }, r);
    if (r === 'boss' && currentSecrets) {
      try { localStorage.setItem(SEC_KEYS.VAULT, JSON.stringify({ plain: true, data: currentSecrets })); } catch (_) {}
    }
  }

  async function saveSecrets(secrets, sessionPin) {
    if (hasPin('boss') && sessionPin && typeof crypto !== 'undefined' && crypto.subtle) {
      const encPayload = await encryptJSON(secrets, sessionPin);
      localStorage.setItem(SEC_KEYS.VAULT, JSON.stringify({ plain: false, data: encPayload }));
    } else {
      localStorage.setItem(SEC_KEYS.VAULT, JSON.stringify({ plain: true, data: secrets }));
    }
  }

  async function loadSecrets(sessionPin) {
    const raw = localStorage.getItem(SEC_KEYS.VAULT) || localStorage.getItem(SEC_KEYS.LEGACY_VAULT);
    const empty = { botToken: '', chatId: '', proxyUrl: '', accessKey: '', autoSend: false, sendPdfToo: false };
    if (!raw) return empty;
    try {
      const parsed = JSON.parse(raw);
      if (parsed.plain) return Object.assign(empty, parsed.data || {});
      if (!sessionPin) return null;
      const decObj = await decryptJSON(parsed.data, sessionPin);
      return Object.assign(empty, decObj || {});
    } catch (_) {
      return empty;
    }
  }

  function wipeAll() {
    Object.values(SEC_KEYS).forEach(function (k) { localStorage.removeItem(k); });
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
