'use strict';

/* =====================================================================
   REGISTON BYUDJET PRO — 3 PROFIL + LOGIN/PAROL + TELEGRAM OTP (app.js)
   1. Oddiy foydalanuvchi (?role=user): Ism, Familiya, Telefon + OTP kod
      + Login/Parol bilan kiradi; byudjet to'ldiradi, javobni ko'radi,
      PDF (va Excel) yuklab oladi. Admin va Boss narsalari 0% ko'rinmaydi!
   2. Admin (?role=admin): Bot Token va Chat ID kiritadi, kiruvchi
      hisobotlar va Telegram xabarlarni boshqaradi.
   3. Boss (?role=boss): Hamma ishlar ko'rinadi (Bosh panel, Arxiv, Excel,
      Me'yorlar, Savollar, Profillar va Xavfsizlik).
   ===================================================================== */

const STORAGE_KEY = 'rbp-state-v6';
const LEGACY_KEYS = ['rbp-state-v5', 'rbp-state-v4', 'rbp-state-v3', 'rbp-state-v2'];
const SCHEMA_VERSION = 6;

const ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 001 1h12a1 1 0 001-1V9.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 002 2h10a2 2 0 002-2V8"/><path d="M10 12h4"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 010 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg>',
  excel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13l4 6M12 13l-4 6M14 16h4"/></svg>',
  pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M8 15h8M8 11h4"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h2"/></svg>',
  bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="11" rx="3"/><path d="M12 2v6M8 13h.01M16 13h.01"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 113 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
  crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="cr3d" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFFBEB"/><stop offset="50%" stop-color="#FDE68A"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs><path d="M2 18h20L20 7l-4 5-4-7-4 7-4-5-2 11z" fill="url(#cr3d)" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round"/><rect x="3" y="18.5" width="18" height="2.4" rx="1.2" fill="#FFFFFF" opacity=".9"/></svg>',
  shield3d: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5L4 6v5.8c0 5.1 3.4 9.2 8 10.2 4.6-1 8-5.1 8-10.2V6l-8-3.5z" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 12.2l2 2 4-4.2" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  user3d: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6L3.3 8.9l6-.9z" fill="rgba(255,255,255,0.26)" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  coin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#FEF3C7" stroke="#E84E10"/><path d="M12 7v10M9.5 9.5c0-1.1 1.1-2 2.5-2s2.5.9 2.5 2-1.1 2-2.5 2-2.5.9-2.5 2 1.1 2 2.5 2 2.5-.9 2.5-2" stroke="#1D1D1B"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
  registonBook: '<svg viewBox="0 0 90 68" fill="none" aria-hidden="true"><path d="M0 37 V23 C0 14 9 9 20 10 C30 11 35 19 37 32 L37 44 C26 33 11 33 0 37 Z" fill="currentColor"/><path d="M39 44 V31 C40 17 48 11 63 10 C75 9 83 6 89 0 C89 19 79 29 63 32 C51 34 44 38 39 44 Z" fill="currentColor"/><rect x="0" y="48" width="79" height="18" fill="currentColor"/></svg>'
};

const ROLE_META = {
  user: { label: 'Xodim', title: 'Oddiy foydalanuvchi kabineti', icon: ICONS.user3d, badgeClass: 'role-pill-user' },
  admin: { label: 'Admin', title: 'Admin kabineti (Moliya nazoratchisi)', icon: ICONS.shield3d, badgeClass: 'role-pill-admin' },
  boss: { label: 'Boss', title: 'Boss kabineti (Toʻliq nazorat)', icon: ICONS.crown, badgeClass: 'role-pill-boss' }
};

function defaultJavob(isUser) {
  const d = new Date();
  return {
    oy: oyKodi(d.getFullYear(), d.getMonth() + 1),
    arenda: isUser ? 0 : 18460000,
    customAnswers: {}
  };
}

function defaultBossLid() {
  return { korxona: 'Registon Oʻquv Markazi', filial: 'Dangʻara filiali', ism: 'Nodirbek Ahmadjonov', tel: '909902700', kod: '', sha: '', sana: '', yangilangan: false };
}

function defaultUserLid() {
  return { korxona: '', filial: '', ism: '', tel: '', kod: '', sha: '', sana: '', yangilangan: false };
}

const state = {
  role: 'boss',
  view: 'home',
  step: 0,
  javob: defaultJavob(false),
  userJavob: defaultJavob(true),
  lid: defaultBossLid(),
  userLid: defaultUserLid(),
  branches: ['Dangʻara filiali', 'Yaypan filiali', 'Qoʻqon filiali', 'Fargʻona filiali'],
  meyorlar: Object.assign({}, DEFAULT_MEYORLAR),
  customItems: [],
  customQuestions: [],
  submissions: [],
  archive: [],
  secrets: { botToken: '', chatId: '', proxyUrl: '', accessKey: '', geminiKey: '', autoSend: false, sendPdfToo: false },
  userWorkerUrl: '',
  aiReport: null,
  aiQuestion: '',
  aiLoading: false,
  aiSubIdx: -1,
  coinRewards: [
    '1-oʻrin: Oyning eng yaxshi boshqaruvchisi diplomi + kitob sovgʻasi',
    '2-oʻrin: Jamoaviy kofe-breyk sertifikati',
    '3-oʻrin: Maxsus tashakkurnoma va nishon'
  ],
  serverLeaderboard: null,
  comments: [],
  whatIf: { dStudents: 0, dPrice: 0, dCostPct: 0 },
  authMode: 'register', // 'register' | 'login'
  otpSent: false,
  otpStatus: '',
  botUsername: 'antimoliyabot',
  tgLinked: null,
  authDraft: { firstName: '', lastName: '', phone: '', password: '', otpCode: '', tgChatId: '', roleSecret: '' },
  pendingRoleUnlock: null,
  lockedUrlUser: false,
  lockedUrlAdmin: false,
  sessionPin: null,
  sessionRoleSecret: '',
  unlocked: true,
  pinBuffer: '',
  tgStatus: null,
  tgMessage: ''
};

let appRoot, pinRoot, toastTimer;

function curJavob() { return state.role === 'user' ? state.userJavob : state.javob; }
function setCurJavob(v) { if (state.role === 'user') state.userJavob = v; else state.javob = v; }
function curLid() { return state.role === 'user' ? state.userLid : state.lid; }

const PUBLIC_PAGES_API = 'https://registon-byudjet-pro.pages.dev/api';

function autoPagesApiUrl() {
  try {
    const h = window.location.hostname;
    if (/\.pages\.dev$/i.test(h)) return window.location.origin + '/api';
    if (/\.github\.io$/i.test(h)) return PUBLIC_PAGES_API;
  } catch (_) {}
  return '';
}

function effectiveSecrets() {
  const s = state.secrets || {};
  if (state.role === 'boss' && (s.proxyUrl || (s.botToken && s.chatId))) return s;
  const apiUrl = s.proxyUrl || state.userWorkerUrl || autoPagesApiUrl();
  return apiUrl ? { proxyUrl: apiUrl, accessKey: state.role === 'boss' ? (s.accessKey || '') : '' } : (state.role === 'boss' ? s : {});
}

function effectiveUserSecrets() {
  const s = state.secrets || {};
  const apiUrl = state.userWorkerUrl || s.proxyUrl || autoPagesApiUrl();
  return apiUrl ? { proxyUrl: apiUrl, accessKey: s.accessKey || '' } : s;
}

function clearNonBossSecrets() {
  state.secrets = {
    botToken: '',
    chatId: '',
    proxyUrl: state.userWorkerUrl || autoPagesApiUrl() || '',
    accessKey: '',
    geminiKey: '',
    autoSend: false,
    sendPdfToo: false
  };
  state.sessionPin = null;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      role: state.role,
      javob: state.javob,
      lid: state.lid,
      userJavob: state.userJavob,
      userLid: state.userLid,
      branches: state.branches,
      meyorlar: state.meyorlar,
      customItems: state.customItems,
      customQuestions: state.customQuestions,
      submissions: state.submissions,
      archive: state.archive,
      userWorkerUrl: state.userWorkerUrl,
      coinRewards: state.coinRewards,
      comments: state.comments.slice(0, 100),
      configUpdatedAt: state.configUpdatedAt || ''
    }));
  } catch (_) {}
}

function loadState() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (let i = 0; i < LEGACY_KEYS.length; i++) {
        raw = localStorage.getItem(LEGACY_KEYS[i]);
        if (raw) break;
      }
    }
    if (raw) {
      const data = JSON.parse(raw);
      if (data) {
        if (data.javob) state.javob = Object.assign(defaultJavob(false), data.javob);
        if (!state.javob.customAnswers) state.javob.customAnswers = {};
        const uJ = data.userJavob || data.staffJavob;
        if (uJ) state.userJavob = Object.assign(defaultJavob(true), uJ);
        if (!state.userJavob.customAnswers) state.userJavob.customAnswers = {};
        if (data.lid) state.lid = Object.assign(defaultBossLid(), data.lid);
        const uL = data.userLid || data.staffLid;
        if (uL) state.userLid = Object.assign(defaultUserLid(), uL);
        if (Array.isArray(data.branches) && data.branches.length) state.branches = data.branches;
        if (data.meyorlar) state.meyorlar = Object.assign({}, DEFAULT_MEYORLAR, data.meyorlar);
        if (Array.isArray(data.customItems)) state.customItems = data.customItems;
        if (Array.isArray(data.customQuestions)) state.customQuestions = data.customQuestions;
        if (Array.isArray(data.submissions)) state.submissions = data.submissions;
        if (Array.isArray(data.archive)) state.archive = data.archive;
        if (data.userWorkerUrl || data.staffWorkerUrl) state.userWorkerUrl = data.userWorkerUrl || data.staffWorkerUrl;
        if (Array.isArray(data.coinRewards) && data.coinRewards.length) state.coinRewards = data.coinRewards;
        if (Array.isArray(data.comments)) state.comments = data.comments;
        if (data.configUpdatedAt) state.configUpdatedAt = data.configUpdatedAt;
        if (data.role === 'user' || data.cabinet === 'staff') state.role = 'user';
        else if (data.role === 'admin') state.role = 'admin';
      }
    }
  } catch (_) {}

  try {
    const params = new URLSearchParams(window.location.search);
    const m = params.get('role') || params.get('mode');
    if (m === 'staff' || m === 'user') {
      state.role = 'user';
      state.lockedUrlUser = true;
      state.unlocked = true;
      const w = params.get('w');
      if (w) { try { state.userWorkerUrl = atob(w); } catch (_) {} }
      const sess = RegistonAuth.getSession();
      if (sess && sess.role === 'user') {
        state.userLid.ism = (sess.firstName + ' ' + sess.lastName).trim();
        state.userLid.tel = sess.phone;
        state.view = 'forma';
      } else {
        state.view = 'auth';
      }
    } else if (m === 'admin') {
      state.role = 'admin';
      state.lockedUrlAdmin = true;
      clearNonBossSecrets();
      const sess = RegistonAuth.getSession();
      state.view = (sess && sess.role === 'admin') ? 'inbox' : 'auth';
      state.unlocked = !RegistonSecurity.hasPin('admin');
      if (!state.unlocked) state.pendingRoleUnlock = 'admin';
    } else if (m === 'boss') {
      state.role = 'boss';
      state.view = 'home';
      state.unlocked = !RegistonSecurity.hasPin('boss');
      if (!state.unlocked) state.pendingRoleUnlock = 'boss';
    }
  } catch (_) {}
}

function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3200);
}

function bind3DTilt() {
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('.hero-3d').forEach(function (card) {
    card.addEventListener('pointermove', function (ev) {
      const rect = card.getBoundingClientRect();
      const x = (ev.clientX - rect.left) / rect.width;
      const y = (ev.clientY - rect.top) / rect.height;
      card.style.transform = 'rotateX(' + ((0.5 - y) * 7).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 9).toFixed(2) + 'deg)';
      card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', function () {
      card.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  });
}

function getNavForRole(role) {
  if (role === 'user') {
    const sess = RegistonAuth.getSession();
    if (!sess || sess.role !== 'user') {
      return [
        { id: 'auth', label: 'Kirish / Roʻyxat', icon: ICONS.lock },
        { id: 'profiles', label: 'Profillar', icon: ICONS.users }
      ];
    }
    return [
      { id: 'forma', label: 'Byudjet tuzish', icon: ICONS.plus },
      { id: 'result', label: 'Natijam & PDF', icon: ICONS.pdf },
      { id: 'ai', label: 'AI Maslahatchi', icon: ICONS.spark },
      { id: 'coins', label: 'Reyting & Coin', icon: ICONS.coin },
      { id: 'profiles', label: 'Mening profilim', icon: ICONS.lock }
    ];
  }
  if (role === 'admin') {
    const sess = RegistonAuth.getSession();
    if (!sess || sess.role !== 'admin') {
      return [{ id: 'auth', label: 'Admin kirish', icon: ICONS.lock }];
    }
    return [
      { id: 'inbox', label: 'Kelganlar (' + state.submissions.length + ')', icon: ICONS.users },
      { id: 'ai', label: 'AI & Simulyator', icon: ICONS.spark },
      { id: 'coins', label: 'Reyting & Coin', icon: ICONS.coin },
      { id: 'profiles', label: 'Admin profili', icon: ICONS.lock }
    ];
  }
  return [
    { id: 'home', label: 'Bosh panel', icon: ICONS.home },
    { id: 'forma', label: 'Yangi byudjet', icon: ICONS.plus },
    { id: 'ai', label: 'AI Maslahatchi', icon: ICONS.spark },
    { id: 'inbox', label: 'Kelganlar (' + state.submissions.length + ')', icon: ICONS.users },
    { id: 'coins', label: 'Reyting & Coin', icon: ICONS.coin },
    { id: 'archive', label: 'Arxiv', icon: ICONS.archive },
    { id: 'settings', label: 'Sozlamalar', icon: ICONS.settings }
  ];
}

function activeProfileData() {
  if (state.role === 'boss') return RegistonAuth.getBossProfile();
  const sess = RegistonAuth.getSession();
  if (sess && sess.role === state.role) return sess;
  return null;
}

function avatarHtml(prof, isMini) {
  const cls = 'avatar-ring' + (isMini ? ' avatar-mini' : '');
  if (prof && prof.avatar) {
    return '<span class="' + cls + '"><img src="' + escapeHtml(prof.avatar) + '" alt="Avatar" class="avatar-img"></span>';
  }
  const ch = ((prof && prof.firstName ? prof.firstName[0] : 'R') + (prof && prof.lastName ? prof.lastName[0] : '')).toUpperCase();
  return '<span class="' + cls + '">' + escapeHtml(ch) + '</span>';
}

function compressAvatarFile(file) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onload = function () {
      const img = new Image();
      img.onload = function () {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = Math.floor((img.width - minSide) / 2);
        const sy = Math.floor((img.height - minSide) / 2);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = function () { reject(new Error('Rasmni oʻqib boʻlmadi.')); };
      img.src = reader.result;
    };
    reader.onerror = function () { reject(new Error('Faylni oʻqib boʻlmadi.')); };
    reader.readAsDataURL(file);
  });
}

/* ---------- RENDER SHELL ---------- */
function render() {
  if (!state.unlocked && (state.role === 'boss' || state.role === 'admin')) {
    renderPinScreen(state.pendingRoleUnlock || state.role);
    appRoot.innerHTML = '';
    return;
  }
  pinRoot.innerHTML = '';

  const role = state.role;
  const sess = RegistonAuth.getSession();
  if (role === 'user' && (!sess || sess.role !== 'user') && state.view !== 'profiles') {
    state.view = 'auth';
  }
  if (role === 'admin' && (!sess || sess.role !== 'admin') && state.view !== 'profiles') {
    state.view = 'auth';
  }

  const navItems = getNavForRole(role);
  const allowedIds = navItems.map(function (i) { return i.id; });
  if (state.view !== 'wizard' && state.view !== 'result' && state.view !== 'auth' && state.view !== 'profiles' && state.view !== 'comments' && allowedIds.indexOf(state.view) === -1) {
    state.view = navItems[0].id;
  }

  const activeNav = state.view === 'wizard' ? 'forma' : (state.view === 'result' && role !== 'user' ? 'forma' : state.view);
  const tgSec = effectiveSecrets();
  const tgOn = !!(tgSec.proxyUrl || (tgSec.botToken && tgSec.chatId));
  const rm = ROLE_META[role];
  const urlLocked = (role === 'user' && state.lockedUrlUser) || (role === 'admin' && state.lockedUrlAdmin);

  let contentHtml = '';
  if (state.view === 'auth') contentHtml = viewAuth();
  else if (state.view === 'home') contentHtml = viewHome();
  else if (state.view === 'forma') contentHtml = viewForma();
  else if (state.view === 'wizard') contentHtml = viewWizard();
  else if (state.view === 'result') contentHtml = viewResult();
  else if (state.view === 'ai') contentHtml = viewAI();
  else if (state.view === 'inbox') contentHtml = viewInbox();
  else if (state.view === 'coins') contentHtml = viewCoins();
  else if (state.view === 'bot') contentHtml = viewBotAdminOnly();
  else if (state.view === 'archive') contentHtml = viewArchive();
  else if (state.view === 'settings') contentHtml = viewSettings();
  else if (state.view === 'profiles') contentHtml = viewProfiles();
  else if (state.view === 'comments') contentHtml = viewComments();

  const openCmtCnt = (state.comments || []).filter(function (c) { return c.status !== 'answered'; }).length;
  const cmtBtnLabel = role === 'user' ? 'Izoh / Muammo' : ('Murojaatlar' + (openCmtCnt ? ' (' + openCmtCnt + ')' : ''));
  const board = state.serverLeaderboard || buildLeaderboard(state.submissions, state.meyorlar, state.customItems);
  const meKey = String((sess && sess.phone) || curLid().tel || (sess && (sess.firstName + ' ' + sess.lastName)) || curLid().ism || '').trim().toLowerCase();
  const myRankRow = board.find(function (r) {
    const rN = String(r.name || '').trim().toLowerCase();
    return (meKey && r.key === meKey) || (meKey && rN === meKey);
  });
  const curN = hisobla(curJavob(), state.meyorlar, state.customItems);
  const myCoins = myRankRow ? myRankRow.coins : (curN.tushum > 0 ? hisoblaCoin(curN, { javob: curJavob() }) : 0);
  const medalTxt = myRankRow ? (myRankRow.rank === 1 ? '🥇 #1' : myRankRow.rank === 2 ? '🥈 #2' : myRankRow.rank === 3 ? '🥉 #3' : ('#' + myRankRow.rank)) : '';

  const curProf = activeProfileData();
  const profPill = curProf
    ? '<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:14px;background:var(--surface-alt);border:1px solid var(--border);margin-bottom:6px;">' +
        avatarHtml(curProf, true) +
        '<div style="min-width:0;flex:1;"><div style="font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(curProf.firstName + ' ' + curProf.lastName) + '</div><div class="muted" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(curProf.position || rm.label) + '</div></div>' +
      '</div>' +
      ((role === 'user' || role === 'admin') ? '<button type="button" class="btn btn-soft" style="min-height:36px;font-size:12px;" data-action="logout-user">Chiqish</button>' : '')
    : '';

  const footerHtml = '<div class="sidebar-footer">' +
    profPill +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><span class="role-pill ' + rm.badgeClass + '">' + rm.icon.replace('<svg ', '<svg aria-hidden="true" ') + escapeHtml(rm.label) + '</span><span class="muted" style="font-size:11px;font-weight:700;">Faol</span></div>' +
    (role === 'boss' ? '<div class="sec-pill' + (tgOn ? ' on' : '') + '"><span style="display:inline-flex;align-items:center;gap:6px;">' + ICONS.bot.replace('<svg ', '<svg width="14" height="14" ') + ' Telegram Bot</span><span>' + (tgOn ? 'Ulangan' : 'Sozlanmagan') + '</span></div>' : '') +
    '<button type="button" class="btn btn-soft" style="min-height:40px;font-size:12px;" data-nav="comments">' + ICONS.chat + ' ' + cmtBtnLabel + '</button>' +
    (!urlLocked ? '<button type="button" class="btn btn-soft" style="min-height:40px;font-size:12px;" data-nav="profiles">' + ICONS.lock + ' Profil & Kabinet</button>' : '') +
    '<div class="muted" style="font-size:11px;text-align:center;margin-top:4px;">@registan_dangara · 90 990 27 00</div>' +
  '</div>';

  appRoot.innerHTML = '' +
    '<aside class="sidebar" aria-label="Yon menyu">' +
      '<div class="brand-box">' +
        '<img src="assets/logo.png" alt="Registon oʻquv markazi" class="brand-logo">' +
        '<span class="role-pill ' + rm.badgeClass + '">' + rm.icon.replace('<svg ', '<svg aria-hidden="true" ') + escapeHtml(rm.label) + '</span>' +
      '</div>' +
      '<nav class="nav-list">' +
        navItems.map(function (it) {
          return '<button type="button" class="nav-btn' + (activeNav === it.id ? ' active' : '') + '" data-nav="' + it.id + '">' +
            it.icon + '<span>' + escapeHtml(it.label) + '</span></button>';
        }).join('') +
      '</nav>' +
      footerHtml +
    '</aside>' +
    '<div class="main-wrap">' +
      '<header class="mobile-header">' +
        '<img src="assets/logo.png" alt="Registon">' +
        '<div style="display:flex;gap:8px;align-items:center;">' +
          '<button type="button" class="coin-corner-pill" style="padding:5px 10px;font-size:12px;" data-nav="coins">' + ICONS.coin + myCoins + ' Coin</button>' +
          '<span class="role-pill ' + rm.badgeClass + '">' + escapeHtml(rm.label) + '</span>' +
          '<button type="button" class="icon-chip" data-nav="comments" aria-label="Izoh va murojaat">' + ICONS.chat + '</button>' +
          (!urlLocked ? '<button type="button" class="icon-chip" data-nav="profiles" aria-label="Profillar">' + ICONS.lock + '</button>' : '') +
        '</div>' +
      '</header>' +
      '<div class="top-coin-bar">' +
        '<span class="role-pill ' + rm.badgeClass + '">' + rm.icon.replace('<svg ', '<svg aria-hidden="true" ') + escapeHtml(rm.label) + '</span>' +
        '<button type="button" class="coin-corner-pill" data-nav="coins" title="Registon Coin & Top-3 Reyting">' + ICONS.coin + '<span>' + myCoins + ' Coin</span>' + (medalTxt ? '<span class="muted" style="font-size:11px;font-weight:800;">' + medalTxt + '</span>' : '') + '</button>' +
      '</div>' +
      '<main class="main-content" id="main-content">' + contentHtml + '</main>' +
    '</div>' +
    '<nav class="mobile-dock" aria-label="Pastki menyu">' +
      navItems.map(function (it) {
        const shortLbl = ({
          home: 'Panel',
          forma: 'Yangi',
          result: 'Natija',
          ai: 'AI',
          coins: 'Reyting',
          archive: 'Arxiv',
          settings: 'Sozlama',
          profiles: 'Profil',
          auth: 'Kirish',
          bot: 'Bot'
        })[it.id] || (it.id === 'inbox' ? (state.submissions.length ? 'Kelgan(' + state.submissions.length + ')' : 'Kelgan') : it.label);
        return '<button type="button" class="dock-btn' + (activeNav === it.id ? ' active' : '') + '" data-nav="' + it.id + '" title="' + escapeHtml(it.label) + '">' +
          it.icon + '<span>' + escapeHtml(shortLbl) + '</span></button>';
      }).join('') +
    '</nav>';

  bindEvents();
  bind3DTilt();
  if (state.view === 'wizard') updateLiveIndicators();
}

/* ---------- KIRISH (ODDIY FOYDALANUVCHI VA ADMIN): LOGIN / PAROL + TELEGRAM OTP ---------- */
function viewAuth() {
  const isReg = state.authMode !== 'login';
  const isAdmin = state.role === 'admin';
  const d = state.authDraft;
  const roleWord = isAdmin ? 'Admin kabineti' : 'Oddiy kirish';
  const adminSecField = isAdmin
    ? '<div class="field"><label for="a-role-sec">Admin / Server ruxsat kodi (Boss bergan parol)</label><p class="field-hint">Filiallar hisobotini koʻrish va tasdiqlash uchun Boss bergan maxsus parolni kiriting.</p><div class="input-box"><input id="a-role-sec" type="password" value="' + escapeHtml(d.roleSecret || '') + '" placeholder="Admin ruxsat kodi"></div></div>'
    : '';
  return '' +
    '<div class="card-3d wizard-card">' +
      '<div class="auth-tabs" style="display:flex;gap:8px;margin-bottom:20px;">' +
        '<button type="button" class="btn ' + (isReg ? 'btn-primary' : 'btn-soft') + '" style="flex:1;" data-auth-tab="register">Roʻyxatdan oʻtish</button>' +
        '<button type="button" class="btn ' + (!isReg ? 'btn-primary' : 'btn-soft') + '" style="flex:1;" data-auth-tab="login">Kirish (Login/Parol)</button>' +
      '</div>' +
      (isReg
        ? '<h1 style="margin:0 0 6px;font-size:23px;font-weight:800;">' + roleWord + ' — Roʻyxatdan oʻtish</h1>' +
          '<p class="muted" style="margin:0 0 18px;">Maʼlumotlaringizni kiriting, botga Start bosing va kodni olib kiring.</p>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
            '<div class="field"><label for="a-fname">Ism</label><div class="input-box"><input id="a-fname" type="text" value="' + escapeHtml(d.firstName) + '" placeholder="Ali"></div></div>' +
            '<div class="field"><label for="a-lname">Familiya</label><div class="input-box"><input id="a-lname" type="text" value="' + escapeHtml(d.lastName) + '" placeholder="Valiyev"></div></div>' +
          '</div>' +
          '<div class="field"><label for="a-phone">Telefon raqamingiz</label><div class="input-box has-prefix"><span class="input-prefix">+998</span><input id="a-phone" type="tel" inputmode="numeric" value="' + escapeHtml(telFormat(d.phone)) + '" placeholder="90 123 45 67"></div></div>' +
          '<div class="field"><label for="a-pass">Parol oʻylab toping (kamida 4 belgi)</label><div class="input-box"><input id="a-pass" type="password" value="' + escapeHtml(d.password) + '" placeholder="••••"></div></div>' +
          adminSecField +
          '<div style="margin:6px 0 14px;padding:14px;border-radius:14px;border:1.5px solid rgba(37,99,235,0.22);background:#F8FAFC;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
              '<strong style="font-size:13px;">1-qadam: Telegram botga Start bosing</strong>' +
              '<span class="pill-status ' + (state.tgLinked === true ? 'pill-yashil' : 'pill-sariq') + '">' + (state.tgLinked === true ? '✅ Bot ulandi' : '⏳ Kutilmoqda') + '</span>' +
            '</div>' +
            '<p class="muted" style="margin:0 0 10px;font-size:12px;">Tugmani bosib Telegramda <b>Start</b> bosing, keyin qaytib <b>Kod olish</b> ni bosing — avtomatik tekshiriladi.</p>' +
            '<a id="btn-tg-start" href="' + escapeHtml('https://t.me/' + (state.botUsername || 'antimoliyabot') + (d.phone && d.phone.length === 9 ? ('?start=reg_998' + d.phone) : '')) + '" target="_blank" rel="noopener noreferrer" class="btn btn-tg" style="text-decoration:none;width:100%;">' + ICONS.send + ' @antimoliyabot ga Start bosish</a>' +
          '</div>' +
          (state.otpSent
            ? '<div class="live-banner ok" style="margin-bottom:14px;">' + escapeHtml(state.otpStatus) + '</div>' +
              '<div class="field"><label for="a-otp">3-qadam: Bot yuborgan 6 xonali kodni kiriting</label><div class="input-box"><input id="a-otp" type="text" inputmode="numeric" maxlength="6" value="' + escapeHtml(d.otpCode) + '" placeholder="123456"></div></div>'
            : '') +
          '<p id="auth-err" class="err-text hidden" role="alert"></p>' +
          '<div class="wizard-foot">' +
            '<button type="button" class="btn ' + (state.otpSent ? 'btn-soft' : 'btn-primary') + '" data-action="send-otp">' + ICONS.send + (state.otpSent ? ' Kodni qayta olish' : ' 2-qadam: Kod olish') + '</button>' +
            (state.otpSent ? '<button type="button" class="btn btn-primary" data-action="verify-register">Tasdiqlab kirish</button>' : '') +
          '</div>'
        : '<h1 style="margin:0 0 6px;font-size:23px;font-weight:800;">' + roleWord + ' — Telefon va parol bilan kirish</h1>' +
          '<p class="muted" style="margin:0 0 18px;">Avval roʻyxatdan oʻtgan boʻlsangiz, telefon raqamingiz va parolingizni kiriting.</p>' +
          '<div class="field"><label for="l-phone">Telefon raqam (Login)</label><div class="input-box has-prefix"><span class="input-prefix">+998</span><input id="l-phone" type="tel" inputmode="numeric" value="' + escapeHtml(telFormat(d.phone)) + '" placeholder="90 123 45 67"></div></div>' +
          '<div class="field"><label for="l-pass">Parol</label><div class="input-box"><input id="l-pass" type="password" value="' + escapeHtml(d.password) + '" placeholder="••••"></div></div>' +
          adminSecField +
          '<p id="auth-err" class="err-text hidden" role="alert"></p>' +
          '<div class="wizard-foot">' +
            '<button type="button" class="btn btn-soft" data-auth-tab="register">Yangi hisob ochish</button>' +
            '<button type="button" class="btn btn-primary" data-action="login-user">Kirish</button>' +
          '</div>'
      ) +
    '</div>';
}

function renderPersonalProfileCard() {
  const prof = activeProfileData();
  if (!prof) return '';
  const rm = ROLE_META[state.role];
  const board = state.serverLeaderboard || buildLeaderboard(state.submissions, state.meyorlar, state.customItems);
  const meRow = board.find(function (r) {
    return (prof.phone && r.key === prof.phone) || r.name.toLowerCase() === (prof.firstName + ' ' + prof.lastName).trim().toLowerCase();
  });
  return '' +
    '<div class="card-3d" style="margin-bottom:18px;">' +
      '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-bottom:16px;">' +
        avatarHtml(prof, false) +
        '<div style="flex:1;min-width:200px;">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">' +
            '<h2 style="margin:0;font-size:20px;font-weight:800;">' + escapeHtml(prof.firstName + ' ' + prof.lastName) + '</h2>' +
            '<span class="role-pill ' + rm.badgeClass + '">' + rm.icon.replace('<svg ', '<svg aria-hidden="true" ') + escapeHtml(rm.label) + '</span>' +
            (meRow ? '<span class="coin-pill">' + ICONS.coin + meRow.coins + ' Coin · #' + meRow.rank + '-oʻrin</span>' : '') +
          '</div>' +
          '<p class="muted" style="margin:0 0 8px;">' + escapeHtml(prof.bio || 'Shaxsiy profilingizga rasm va maʼlumotlaringizni kiriting.') + '</p>' +
          '<label class="btn btn-soft" style="display:inline-flex;min-height:38px;font-size:12px;cursor:pointer;">Rasm yuklash<input id="prof-avatar-file" type="file" accept="image/*" class="hidden"></label>' +
        '</div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">' +
        '<div class="field"><label for="p-fname">Ism</label><div class="input-box"><input id="p-fname" type="text" value="' + escapeHtml(prof.firstName || '') + '"></div></div>' +
        '<div class="field"><label for="p-lname">Familiya</label><div class="input-box"><input id="p-lname" type="text" value="' + escapeHtml(prof.lastName || '') + '"></div></div>' +
        '<div class="field"><label for="p-pos">Lavozim</label><div class="input-box"><input id="p-pos" type="text" value="' + escapeHtml(prof.position || '') + '" placeholder="Masalan: Filial menejeri"></div></div>' +
        '<div class="field"><label for="p-korxona">Korxona</label><div class="input-box"><input id="p-korxona" type="text" value="' + escapeHtml(prof.korxona || '') + '" placeholder="Korxona nomi"></div></div>' +
        '<div class="field"><label for="p-filial">Filial</label><div class="input-box"><input id="p-filial" type="text" value="' + escapeHtml(prof.filial || '') + '" placeholder="Filial nomi"></div></div>' +
        '<div class="field"><label for="p-bio">Shior / maqsad</label><div class="input-box"><input id="p-bio" type="text" value="' + escapeHtml(prof.bio || '') + '" placeholder="Bu oydagi maqsadingiz"></div></div>' +
      '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">' +
        '<button type="button" class="btn btn-primary" data-action="save-personal-profile">' + ICONS.save + ' Profilni saqlash</button>' +
        (state.role !== 'boss' ? '<button type="button" class="btn btn-soft" data-action="logout-user">Chiqish</button>' : '') +
      '</div>' +
    '</div>';
}

/* ---------- COIN & REYTING (1-, 2-, 3-O'RINLAR + HALOL RAG'BAT) ---------- */
function viewCoins() {
  const board = state.serverLeaderboard || buildLeaderboard(state.submissions, state.meyorlar, state.customItems);
  const top3 = board.slice(0, 3);
  const medals = ['🥇 1-oʻrin', '🥈 2-oʻrin', '🥉 3-oʻrin'];
  const hasServer = !!(effectiveUserSecrets().proxyUrl);
  return '' +
    '<div class="page-3d-banner">' +
      '<div><h1 style="margin:0;font-size:26px;font-weight:800;">Registon Coin va Reyting</h1><p class="muted" style="margin:4px 0 0;">Halol mehnat ballari: byudjet topshirish (+20), Yashil marja (+50), Tasdiqlash (+30), AI analiz (+10).</p></div>' +
      (hasServer ? '<button type="button" class="btn btn-soft" data-action="refresh-leaderboard">Reytingni yangilash</button>' : '') +
    '</div>' +
    (top3.length
      ? '<div class="podium-grid">' + top3.map(function (r, idx) {
          return '<div class="podium-card r' + (idx + 1) + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
              '<strong>' + medals[idx] + '</strong>' +
              '<span class="coin-pill">' + ICONS.coin + r.coins + '</span>' +
            '</div>' +
            '<div style="font-size:17px;font-weight:800;">' + escapeHtml(r.name) + '</div>' +
            '<div class="muted" style="margin-top:2px;">' + escapeHtml((r.korxona ? r.korxona + ' · ' : '') + r.filial) + '</div>' +
            '<div class="muted" style="margin-top:8px;font-size:12px;">Topshirdi: <b>' + r.count + '</b> · Tasdiq: <b>' + r.approvedCount + '</b> · Marja: <b>' + r.avgMargin + '%</b></div>' +
          '</div>';
        }).join('') + '</div>'
      : '<div class="card-3d" style="margin-bottom:18px;"><p class="muted" style="margin:0;">Hali reytingda ballar yoʻq. Birinchi byudjetni yuborishingiz bilan 1-, 2-, 3-oʻrinlar shakllanadi!</p></div>') +
    '<div class="two-col">' +
      '<div class="card-3d">' +
        '<h2 class="section-title">Umumiy reyting jadvali</h2>' +
        (board.length
          ? board.map(function (r) {
              return '<div class="archive-item" style="padding:10px 14px;">' +
                '<div><strong>#' + r.rank + ' · ' + escapeHtml(r.name) + '</strong> <span class="muted">(' + escapeHtml(r.filial) + ')</span></div>' +
                '<span class="coin-pill">' + ICONS.coin + r.coins + ' Coin</span>' +
              '</div>';
            }).join('')
          : '<p class="muted" style="margin:0;">Jadval boʻsh</p>') +
      '</div>' +
      '<div class="card-3d">' +
        '<h2 class="section-title">Halol mukofot va ragʻbatlar</h2>' +
        '<ul class="alert-list">' + (state.coinRewards || []).map(function (rw) {
          return '<li>' + escapeHtml(rw) + '</li>';
        }).join('') + '</ul>' +
      '</div>' +
    '</div>';
}

/* ---------- PROFIL ALMASHTIRISH VA SHAXSIY PROFIL EKRANI ---------- */
function viewProfiles() {
  const isBoss = state.role === 'boss';
  const isAdmin = state.role === 'admin';
  const isUser = state.role === 'user';
  const personalCard = renderPersonalProfileCard();
  if (state.lockedUrlUser) {
    return '' +
      '<h1 style="margin:0 0 6px;font-size:26px;font-weight:800;">Mening shaxsiy profilim</h1>' +
      '<p class="muted" style="margin:0 0 18px;">Xodim havolasi (?role=user) orqali kirgansiz. Admin va Boss boʻlimlari yopiq.</p>' +
      personalCard +
      '<div class="card-3d" style="display:flex;gap:10px;flex-wrap:wrap;">' +
        (RegistonAuth.getSession() && RegistonAuth.getSession().role === 'user'
          ? '<button type="button" class="btn btn-primary" data-nav="forma">Byudjet tuzishga qaytish</button>'
          : '<button type="button" class="btn btn-primary" data-nav="auth">Kirish / Roʻyxatdan oʻtishga qaytish</button>') +
      '</div>';
  }
  if (state.lockedUrlAdmin) {
    return '' +
      '<h1 style="margin:0 0 6px;font-size:26px;font-weight:800;">Admin profili va kabineti</h1>' +
      '<p class="muted" style="margin:0 0 18px;">Siz Admin havolasi (?role=admin) orqali kirgansiz. Bot Token va tizim sozlamalari faqat Boss’da.</p>' +
      personalCard +
      '<div class="card-3d" style="display:flex;gap:10px;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-primary" data-nav="inbox">Kelgan hisobotlarga oʻtish</button>' +
      '</div>';
  }
  return '' +
    '<div class="page-3d-banner">' +
      '<div><h1 style="margin:0;font-size:26px;font-weight:800;">Kabinet va shaxsiy profil</h1><p class="muted" style="margin:4px 0 0;">Oddiy foydalanuvchilarga berish uchun maxsus link mavjud — ularga Admin va Boss narsalari koʻrinmaydi.</p></div>' +
    '</div>' +
    personalCard +
    '<div class="card-3d" style="margin-bottom:18px;">' +
      '<h2 class="section-title">Oddiy foydalanuvchilar uchun kirish linki</h2>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<input id="user-share-url" type="text" readonly value="' + escapeHtml(buildUserShareLink()) + '" style="flex:1;min-width:220px;min-height:46px;padding:0 12px;border-radius:12px;border:1.5px solid var(--border-strong);background:var(--surface-alt);font-size:13px;font-weight:600;">' +
        '<button type="button" class="btn btn-primary" data-action="copy-user-link">Linkni nusxalash</button>' +
      '</div>' +
    '</div>' +
    '<div class="grid-kpi" style="grid-template-columns:repeat(auto-fit,minmax(250px,1fr));">' +
      '<div class="card-3d">' +
        '<div style="margin-bottom:10px;"><span class="role-pill role-pill-user">' + ROLE_META.user.icon + ' 1. Xodim</span></div>' +
        '<p class="muted" style="margin:0 0 14px;">Telefon/parol + OTP bilan kiradi, byudjet toʻldirib PDF va Coin oladi.</p>' +
        '<button type="button" class="btn ' + (isUser ? 'btn-primary' : 'btn-soft') + '" style="width:100%;" data-switch-role="user">' + (isUser ? 'Hozir shu profildasiz' : 'Kirish / Ochish') + '</button>' +
      '</div>' +
      '<div class="card-3d">' +
        '<div style="margin-bottom:10px;"><span class="role-pill role-pill-admin">' + ROLE_META.admin.icon + ' 2. Admin</span></div>' +
        '<p class="muted" style="margin:0 0 14px;">Kelgan hisobotlarni tasdiqlaydi/qaytaradi, izoh yozadi va analiz qiladi. Bot Token koʻrinmaydi.</p>' +
        '<button type="button" class="btn ' + (isAdmin ? 'btn-primary' : 'btn-soft') + '" style="width:100%;" data-switch-role="admin">' + (isAdmin ? 'Hozir shu profildasiz' : 'Admin profiliga kirish') + '</button>' +
      '</div>' +
      '<div class="card-3d">' +
        '<div style="margin-bottom:10px;"><span class="role-pill role-pill-boss">' + ROLE_META.boss.icon + ' 3. Boss</span></div>' +
        '<p class="muted" style="margin:0 0 14px;">Hamma ishlar, arxivlar, meʼyorlar, Bot Token va Coin mukofotlari koʻrinadi.</p>' +
        '<button type="button" class="btn ' + (isBoss ? 'btn-primary' : 'btn-soft') + '" style="width:100%;" data-switch-role="boss">' + (isBoss ? 'Hozir shu profildasiz' : 'Boss profiliga kirish') + '</button>' +
      '</div>' +
    '</div>';
}

/* ---------- 1. BOSS BOSH PANELI ---------- */
function viewHome() {
  const j = curJavob();
  const l = curLid();
  const n = hisobla(j, state.meyorlar, state.customItems);
  const st = STATUSLAR[n.status];
  const marjaVal = n.marja !== null ? Math.max(0, Math.min(100, n.marja)) : 0;
  const circ = 2 * Math.PI * 86;
  const offset = circ * (1 - Math.min(marjaVal, 45) / 45);
  const tgSec = effectiveSecrets();
  const tgReady = !!(tgSec.proxyUrl || (tgSec.botToken && tgSec.chatId));
  const stepsCount = getWizardSteps(state.customQuestions).length;

  return '' +
    '<section class="scene-3d">' +
      '<div class="hero-3d">' +
        '<div class="hero-glare"></div>' +
        '<div class="hero-grid">' +
          '<div>' +
            '<div class="hero-eyebrow">' + ICONS.registonBook + ' <span>' + escapeHtml((l.korxona || 'Registon Oʻquv Markazi') + (l.filial ? ' · ' + l.filial : '')) + ' · ' + escapeHtml(oyNomi(j.oy)) + '</span></div>' +
            '<h1 class="hero-title">Oylik byudjet paneli</h1>' +
            '<p class="hero-sub">Daromad, xarajatlar va sof foyda holati.</p>' +
            '<div class="hero-actions">' +
              '<button type="button" class="btn btn-white" data-action="start-new">' + ICONS.plus + ' Yangi byudjet</button>' +
              '<button type="button" class="btn btn-glass" data-action="copy-user-link">' + ICONS.users + ' Xodim linki</button>' +
            '</div>' +
          '</div>' +
          '<div class="hero-visual">' +
            '<div class="orb-stage">' +
              '<svg class="orb-ring" viewBox="0 0 192 192" aria-hidden="true">' +
                '<circle cx="96" cy="96" r="86" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="10"/>' +
                '<circle cx="96" cy="96" r="86" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"/>' +
              '</svg>' +
              '<div class="orb-val">' + (n.marja !== null ? n.marja.toFixed(1) + '%' : '—') + '</div>' +
              '<div class="orb-lbl">Reja marja</div>' +
              '<div class="orb-sub">' + st.belgi + ' ' + st.nom + ' holat</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +
    '<div class="grid-kpi">' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.wallet + '</div><div class="kpi-lbl">Sof foyda</div><div class="kpi-val">' + formatMlnSom(n.foyda) + '</div><div class="kpi-sub">Maqsad: ≥ ' + STATUS_CHEGARA.yashil + '%</div></div>' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.chart + '</div><div class="kpi-lbl">Kelgan hisobotlar</div><div class="kpi-val">' + state.submissions.length + ' ta</div><div class="kpi-sub">Xodimlar yuborgan</div></div>' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.users + '</div><div class="kpi-lbl">Foydalanuvchilar</div><div class="kpi-val">' + RegistonAuth.loadUsers().length + ' ta</div><div class="kpi-sub">Roʻyxatdan oʻtgan</div></div>' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.bot + '</div><div class="kpi-lbl">Telegram Bot</div><div class="kpi-val">' + (tgReady ? 'Faol' : 'Ulash') + '</div><div class="kpi-sub">' + (tgReady ? 'Xabarlar ulangan' : 'Sozlamalarda') + '</div></div>' +
    '</div>' +
    '<div class="card-3d" style="margin-top:16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">' +
      '<div><h2 class="section-title" style="margin:0;">Tezkor amallar</h2></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
        '<button type="button" class="btn btn-primary" data-nav="wizard">Davom ettirish (' + stepsCount + ' qadam)</button>' +
        '<button type="button" class="btn btn-excel" data-action="download-excel">' + ICONS.excel + ' Excel</button>' +
        '<button type="button" class="btn btn-soft" data-action="download-pdf">' + ICONS.pdf + ' PDF</button>' +
      '</div>' +
    '</div>';
}

/* ---------- 2. FILIAL FORMASI ---------- */
function viewForma() {
  const l = curLid();
  const isUser = state.role === 'user';
  const total = getWizardSteps(state.customQuestions).length;
  return '' +
    '<div class="card-3d wizard-card">' +
      (isUser ? '<div class="live-banner" style="margin:0 0 16px;">Oddiy foydalanuvchi kabineti: savollarga javob bering, javobni koʻrib PDF yuklab oling.</div>' : '') +
      '<h1 style="margin:0 0 6px;font-size:24px;font-weight:800;">Korxona, filial va masʼul maʼlumotlari</h1>' +
      '<p class="muted" style="margin:0 0 20px;">Korxona va filial nomini qoʻlda yozing — boshqa tashkilot va filiallar ham bemalol ishlata oladi.</p>' +
      '<div class="field">' +
        '<label for="f-korxona">1. Korxona / tashkilot nomi</label>' +
        '<div class="input-box"><input id="f-korxona" type="text" value="' + escapeHtml(l.korxona || '') + '" placeholder="Masalan: Registon Oʻquv Markazi"></div>' +
      '</div>' +
      '<div class="field">' +
        '<label for="f-filial-input">2. Filial nomi (ixtiyoriy)</label>' +
        '<p class="field-hint">Filialingiz boʻlsa kiriting — filiali yoʻq oʻquv markazi boʻlsa boʻsh qoldiravering.</p>' +
        '<div class="input-box"><input id="f-filial-input" type="text" list="f-filial-list" value="' + escapeHtml(l.filial || '') + '" placeholder="Ixtiyoriy (masalan: Dangʻara filiali)"></div>' +
        '<datalist id="f-filial-list">' +
          state.branches.map(function (b) {
            return '<option value="' + escapeHtml(b) + '">';
          }).join('') +
        '</datalist>' +
      '</div>' +
      '<div class="field">' +
        '<label for="f-ism">Masʼul F.I.SH.</label>' +
        '<div class="input-box"><input id="f-ism" type="text" value="' + escapeHtml(l.ism) + '" placeholder="Ism familiyangiz"></div>' +
      '</div>' +
      '<div class="field">' +
        '<label for="f-tel">Telefon raqam</label>' +
        '<div class="input-box has-prefix"><span class="input-prefix">+998</span><input id="f-tel" type="tel" inputmode="numeric" value="' + escapeHtml(telFormat(l.tel)) + '" placeholder="90 123 45 67"></div>' +
      '</div>' +
      '<p id="forma-err" class="err-text hidden" role="alert"></p>' +
      '<div class="wizard-foot">' +
        (isUser ? '<button type="button" class="btn btn-soft" data-action="start-new">Bekor qilish / Tozalash</button>' : '<button type="button" class="btn btn-soft" data-nav="home">Bekor qilish</button>') +
        '<button type="button" class="btn btn-primary" data-action="forma-next">' + total + ' savolni boshlash</button>' +
      '</div>' +
    '</div>';
}

/* ---------- 3. WIZARD ---------- */
function oyVariantlari() {
  const j = curJavob();
  const d = new Date();
  const list = [];
  for (let i = 0; i <= 6; i++) list.push(oyKodi(d.getFullYear(), d.getMonth() + i));
  if (list.indexOf(j.oy) === -1) list.unshift(j.oy);
  return list;
}

function moneyFieldHtml(id, label, hint, unit) {
  const val = curJavob()[id];
  const str = val === undefined || val === null || val === '' || Number(val) === 0 ? '' : formatSon(val);
  return '' +
    '<div class="field">' +
      '<label for="inp-' + id + '">' + escapeHtml(label) + '</label>' +
      (hint ? '<p class="field-hint">' + escapeHtml(hint) + '</p>' : '') +
      '<div class="input-box has-unit">' +
        '<input id="inp-' + id + '" data-num="' + id + '" type="text" inputmode="numeric" placeholder="0" value="' + escapeHtml(str) + '">' +
        '<span class="input-unit">' + escapeHtml(unit || 'soʻm') + '</span>' +
      '</div>' +
    '</div>';
}

function projectGrantBlockHtml(j, openByDefault, headingText) {
  const pctVal = function (val, def) {
    if (val === undefined || val === null || val === '') return def === undefined ? '' : String(def);
    return String(val);
  };
  const gLn = j.grantLoyihaNom || '';
  const gf = j.grantFan || '';
  const gnStr = j.grantNarx ? formatSon(j.grantNarx) : '';
  const gsStr = j.grantSoni ? formatSon(j.grantSoni) : '';
  const gFoiz = (j.grantFoiz !== undefined && j.grantFoiz !== '' && j.grantFoiz !== null) ? Number(j.grantFoiz) : 100;
  const gOy = Number(j.grantMuddatOy) || 3;
  const guPct = pctVal(j.grantUstozFoiz, 30);
  const glStr = j.grantLoyihaXarajat ? formatSon(j.grantLoyihaXarajat) : '';
  const fanHint = gf ? (gf + ' kursi narxi (1 oy)') : 'Kurs toʻlovi (1 oy)';
  const prevRec = findPrevGrantRec();

  return '<details style="margin-top:16px;padding:14px 16px;border-radius:16px;border:1.5px solid var(--border-strong);background:var(--surface-alt);"' + (openByDefault ? ' open' : '') + '>' +
    '<summary style="cursor:pointer;font-size:14px;font-weight:800;color:var(--ink);">' + escapeHtml(headingText || 'Loyihalar (IELTS granti / Olimpiada)') + '</summary>' +
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:6px 0 12px;">' +
      '<p class="muted" style="margin:0;font-size:12px;flex:1;min-width:180px;">Loyiha nomi, grant soni va kurs narxini kiritsangiz — ustozning oyligi avtomatik chiqimlarga qoʻshiladi.</p>' +
      (prevRec ? '<button type="button" class="btn btn-soft" style="min-height:38px;padding:0 12px;font-size:12px;" data-action="copy-prev-grants">Oʻtgan oydan olish (' + escapeHtml(oyNomi(prevRec.javob.oy)) + ')</button>' : '') +
    '</div>' +
    '<div class="two-col" style="gap:10px;">' +
      '<div class="field" style="margin-bottom:8px;"><label for="inp-grantLoyihaNom">Loyiha nomi</label><div class="input-box"><input id="inp-grantLoyihaNom" list="dl-loyiha-nom" type="text" placeholder="IELTS granti, Mudir olimpiadasi, Registon olimpiada" value="' + escapeHtml(gLn) + '"></div><datalist id="dl-loyiha-nom"><option value="IELTS granti"><option value="Mudir olimpiadasi"><option value="Registon olimpiada"><option value="Bilimlar bellashuvi"></datalist></div>' +
      '<div class="field" style="margin-bottom:8px;"><label for="inp-grantFan">Fan nomi</label><div class="input-box"><input id="inp-grantFan" list="dl-grant-fan" type="text" placeholder="IELTS, Ingliz tili, Matematika, Ona tili..." value="' + escapeHtml(gf) + '"></div><datalist id="dl-grant-fan"><option value="IELTS"><option value="Ingliz tili"><option value="Matematika"><option value="Ona tili"><option value="Rus tili"><option value="Arab tili"></datalist></div>' +
      '<div class="field" style="margin-bottom:8px;"><label for="inp-grantSoni">Grant soni (nafar)</label><div class="input-box has-unit"><input id="inp-grantSoni" data-num="grantSoni" type="text" inputmode="numeric" placeholder="30" value="' + escapeHtml(gsStr) + '"><span class="input-unit">nafar</span></div></div>' +
      '<div class="field" style="margin-bottom:8px;"><label for="inp-grantNarx">' + escapeHtml(fanHint) + '</label><div class="input-box has-unit"><input id="inp-grantNarx" data-num="grantNarx" type="text" inputmode="numeric" placeholder="520 000" value="' + escapeHtml(gnStr) + '"><span class="input-unit">soʻm</span></div></div>' +
      '<div class="field" style="margin-bottom:8px;"><label for="inp-grantFoiz">Necha foizli grant?</label><div class="input-box"><select id="inp-grantFoiz">' +
        [100, 70, 50, 30, 20, 10].map(function (p) {
          return '<option value="' + p + '"' + (gFoiz === p ? ' selected' : '') + '>' + p + '% grant (' + (p === 100 ? 'Bepul' : 'oʻquvchi ' + (100 - p) + '% toʻlaydi') + ')</option>';
        }).join('') +
      '</select></div></div>' +
      '<div class="field" style="margin-bottom:8px;"><label for="inp-grantMuddatOy">Necha oylik loyiha?</label><div class="input-box"><select id="inp-grantMuddatOy">' +
        [1, 2, 3, 6, 9, 12].map(function (m) {
          return '<option value="' + m + '"' + (gOy === m ? ' selected' : '') + '>' + m + ' oy' + (m === 3 ? ' (1 mavsum)' : '') + '</option>';
        }).join('') +
      '</select></div></div>' +
      '<div class="field" style="margin-bottom:8px;"><label for="inp-grantUstozFoiz">Ustoz oyligi ulushi (%)</label><div class="input-box has-unit"><input id="inp-grantUstozFoiz" data-num-pct="grantUstozFoiz" type="number" min="0" max="100" value="' + escapeHtml(guPct) + '"><span class="input-unit">%</span></div></div>' +
      '<div class="field" style="margin-bottom:8px;"><label for="inp-grantLoyihaXarajat">Olimpiada / mukofot qoʻshimcha xarajati</label><div class="input-box has-unit"><input id="inp-grantLoyihaXarajat" data-num="grantLoyihaXarajat" type="text" inputmode="numeric" placeholder="0" value="' + escapeHtml(glStr) + '"><span class="input-unit">soʻm</span></div></div>' +
    '</div>' +
    '<div id="live-grant" class="live-banner"></div>' +
  '</details>';
}

function findPrevGrantRec() {
  const curOy = curJavob().oy;
  const pool = (state.archive || []).concat(state.submissions || []);
  return pool.find(function (r) {
    const jv = r && r.javob;
    return jv && jv.oy !== curOy && (son(jv.grantSoni) > 0 || son(jv.chegirmaSoni) > 0 || son(jv.chegirmaSumma) > 0);
  }) || null;
}

function chegirmaBlockHtml(j, openByDefault) {
  if (state.role !== 'boss') return '';
  const csStr = j.chegirmaSoni ? formatSon(j.chegirmaSoni) : '';
  const cfPct = j.chegirmaFoiz !== undefined && j.chegirmaFoiz !== '' && j.chegirmaFoiz !== null ? String(j.chegirmaFoiz) : '';
  const cSumStr = j.chegirmaSumma ? formatSon(j.chegirmaSumma) : '';
  return '<details' + (openByDefault ? ' open' : '') + ' style="margin-top:12px;padding:14px 16px;border-radius:16px;border:1.5px solid rgba(232,78,16,0.28);background:#FFF8F5;">' +
    '<summary style="cursor:pointer;font-size:14px;font-weight:800;color:var(--ink);">Chegirmalar (Bonus / Chegirmali oʻquvchilar)</summary>' +
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:10px 0 12px;">' +
      '<p class="muted" style="margin:0;font-size:12px;flex:1;min-width:180px;">Tugmani bossangiz tizimdan chegirmali oʻquvchilar soni va 1 oylik ayriladigan pulni tortib hisoblaydi.</p>' +
      (effectiveSecrets().proxyUrl
        ? '<button type="button" class="btn btn-primary" style="min-height:42px;font-size:13px;" data-action="pull-dangara">' + ICONS.bot + ' Chegirmalar</button>'
        : '') +
    '</div>' +
    '<div class="two-col" style="gap:10px;">' +
      '<div class="field" style="margin-bottom:8px;"><label for="inp-chegirmaSoni">Chegirmali oʻquvchilar</label><div class="input-box has-unit"><input id="inp-chegirmaSoni" data-num="chegirmaSoni" type="text" inputmode="numeric" placeholder="0" value="' + escapeHtml(csStr) + '"><span class="input-unit">nafar</span></div></div>' +
      '<div class="field" style="margin-bottom:8px;"><label for="inp-chegirmaFoiz">Oʻrtacha chegirma foizi (%)</label><div class="input-box has-unit"><input id="inp-chegirmaFoiz" data-num-pct="chegirmaFoiz" type="number" min="0" max="100" placeholder="0" value="' + escapeHtml(cfPct) + '"><span class="input-unit">%</span></div></div>' +
      '<div class="field" style="margin-bottom:8px;grid-column:1 / -1;"><label for="inp-chegirmaSumma">1 oylik jami chegirma puli (aniq summa, ixtiyoriy)</label><div class="input-box has-unit"><input id="inp-chegirmaSumma" data-num="chegirmaSumma" type="text" inputmode="numeric" placeholder="Foizdan avto hisoblanadi yoki aniq kiriting" value="' + escapeHtml(cSumStr) + '"><span class="input-unit">soʻm</span></div></div>' +
    '</div>' +
    '<div id="live-chegirma" class="live-banner"></div>' +
  '</details>';
}

function viewWizard() {
  const j = curJavob();
  const steps = getWizardSteps(state.customQuestions);
  if (state.step >= steps.length) state.step = steps.length - 1;
  if (state.step < 0) state.step = 0;

  const wk = steps[state.step];
  const stepHuman = state.step + 1;
  const total = steps.length;
  const pct = Math.round((stepHuman / total) * 100);
  const allModdalar = getActiveModdalar(state.customItems);
  let body = '';

  if (wk.tur === 'oy') {
    body = '<div class="field"><label for="sel-oy">Byudjet oyi</label><div class="input-box"><select id="sel-oy">' +
      oyVariantlari().map(function (k) {
        return '<option value="' + k + '"' + (k === j.oy ? ' selected' : '') + '>' + escapeHtml(oyNomi(k)) + '</option>';
      }).join('') + '</select></div></div>';
  } else if (wk.tur === 'son') {
    body = moneyFieldHtml(wk.id, wk.yorliq, '', wk.birlik);
    if (wk.id === 'oquvchilar' && state.role !== 'user') {
      body += moneyFieldHtml('yangiOquvchilar', '+ Yangi qoʻshiladigan oʻquvchilar (reja)', 'Aktiv oʻquvchilar ustiga qoʻshiladigan yangi qabul (ixtiyoriy).', 'nafar') +
        '<div id="live-oquvchilar" class="live-banner"></div>' +
        '<div style="margin-top:12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
          (state.role === 'boss' && effectiveSecrets().proxyUrl
            ? '<button type="button" class="btn btn-primary" style="min-height:42px;font-size:13px;" data-action="pull-dangara">' + ICONS.bot + ' Chegirmalar</button>'
            : '') +
          '<label class="btn btn-excel" style="min-height:42px;font-size:13px;cursor:pointer;">' + ICONS.excel + ' Excel (.xlsx/.csv) dan yuklash<input id="inp-edutizim-file" type="file" accept=".xlsx,.csv" class="hidden"></label>' +
          '<span class="muted" style="font-size:12px;">' + (state.role === 'boss' ? 'Dangʻara faktlari va chegirmalarni avtomatik tortadi (ixtiyoriy).' : 'Ixtiyoriy — boʻsh qoldirib oʻtishingiz ham mumkin.') + '</span>' +
        '</div>';
    }
    if (wk.tushum) {
      body += '<div id="live-tushum" class="live-banner"></div>';
      if (state.role !== 'user') {
        const hasProj = !!(j.grantLoyihaNom || j.grantFan || j.grantSoni || j.grantLoyihaXarajat);
        const hasDisc = !!(j.chegirmaSoni || j.chegirmaSumma);
        body += projectGrantBlockHtml(j, hasProj, 'Loyihalar (IELTS granti / Olimpiada)') +
          chegirmaBlockHtml(j, hasDisc);
      }
    }
  } else if (wk.tur === 'guruh') {
    const items = allModdalar.filter(function (m) { return m.ekran === wk.ekran; });
    body = '<button type="button" class="btn btn-soft" style="min-height:44px;font-size:13px;margin-bottom:14px;" data-action="zero-group">Bu oy bu xarajat yoʻq (0)</button>' +
      items.map(function (m) {
        const hint = state.role === 'user' && m.id === 'arenda' ? 'Markaz arendasi' : m.izoh;
        return moneyFieldHtml(m.id, m.nom, hint, 'soʻm') +
          (m.id === 'oqituvchi_avans' ? '<div id="live-teacher" class="live-banner"></div>' : '');
      }).join('') +
      (wk.ekran === 12 && state.role !== 'user' ? projectGrantBlockHtml(j, true, 'Loyiha kiritish (IELTS granti / Mudir olimpiadasi)') : '') +
      '<div id="live-group" class="live-banner"></div>';
  } else if (wk.tur === 'tanlov') {
    const opts = TANLOVLAR[wk.variantlar] || [];
    body = '<div class="choice-grid">' +
      opts.map(function (o) {
        const sel = j[wk.id] === o.v;
        return '<label class="choice-card' + (sel ? ' selected' : '') + '"><input type="radio" name="' + wk.id + '" value="' + o.v + '"' + (sel ? ' checked' : '') + '><span>' + escapeHtml(o.t) + '</span></label>';
      }).join('') + '</div>';
    if (wk.conditionalNoteId) {
      body += '<div id="katta-wrap" class="field' + (j[wk.id] === 'ha' ? '' : ' hidden') + '" style="margin-top:16px;">' +
        '<label for="katta-izoh">Qanday xarajat va nima uchun?</label>' +
        '<textarea id="katta-izoh" rows="4" maxlength="500" placeholder="Masalan: Akfa rom uchun 4 mln soʻm">' + escapeHtml(j.katta_izoh || '') + '</textarea>' +
      '</div>';
    }
  } else if (wk.tur === 'custom_list') {
    body = wk.items.map(function (cq) {
      const val = (j.customAnswers && j.customAnswers[cq.id]) || '';
      return '<div class="field">' +
        '<label for="cq-' + cq.id + '">' + escapeHtml(cq.label) + '</label>' +
        '<div class="input-box"><input id="cq-' + cq.id + '" data-cq="' + cq.id + '" type="text"' + (cq.type === 'number' ? ' inputmode="numeric"' : '') + ' value="' + escapeHtml(val) + '" placeholder="Javob yozing"></div>' +
      '</div>';
    }).join('');
  }

  return '' +
    '<div class="card-3d wizard-card">' +
      '<div class="progress-wrap">' +
        '<span class="progress-num">' + stepHuman + ' / ' + total + '</span>' +
        '<div class="progress-track"><div class="progress-bar" style="width:' + pct + '%"></div></div>' +
      '</div>' +
      '<h1 style="margin:0 0 6px;font-size:23px;font-weight:800;">' + escapeHtml(wk.sarlavha) + '</h1>' +
      (wk.izoh ? '<p class="muted" style="margin:0 0 18px;">' + escapeHtml(wk.izoh) + '</p>' : '<div style="height:12px"></div>') +
      body +
      '<p id="wiz-err" class="err-text hidden" role="alert"></p>' +
      '<div class="wizard-foot">' +
        '<button type="button" class="btn btn-soft" data-action="wiz-prev">Orqaga</button>' +
        '<button type="button" class="btn btn-primary" data-action="wiz-next">' + (stepHuman === total ? 'Natijani koʻrish' : 'Keyingisi') + '</button>' +
      '</div>' +
    '</div>';
}

function updateLiveIndicators() {
  const j = curJavob();
  const steps = getWizardSteps(state.customQuestions);
  const wk = steps[state.step];
  const loq = document.getElementById('live-oquvchilar');
  if (loq) {
    const c = hisobla(j, state.meyorlar, state.customItems);
    loq.textContent = c.yangiOquvchilar > 0
      ? ('Jami pulli: ' + formatSon(c.bazaviyOquvchi) + ' aktiv + ' + formatSon(c.yangiOquvchilar) + ' yangi = ' + formatSon(c.oquvchilar) + ' nafar')
      : ('Aktiv pulli oʻquvchilar: ' + formatSon(c.oquvchilar) + ' nafar');
  }
  const lt = document.getElementById('live-tushum');
  if (lt) {
    const c = hisobla(j, state.meyorlar, state.customItems);
    const oqTxt = c.yangiOquvchilar > 0 ? (formatSon(c.oquvchilar) + ' (' + formatSon(c.bazaviyOquvchi) + '+' + formatSon(c.yangiOquvchilar) + ')') : formatSon(c.oquvchilar);
    lt.textContent = (state.role !== 'user' && c.chegirmaSumma > 0)
      ? ('Brutto: ' + oqTxt + ' × ' + formatSon(c.tolov) + ' = ' + formatSon(c.bruttoTushum) + ' − ' + formatSon(c.chegirmaSumma) + ' chegirma = Real tushum: ' + formatSom(c.tushum))
      : ('Reja tushum: ' + oqTxt + ' × ' + formatSon(c.tolov) + ' = ' + formatSom(c.tushum));
  }
  const lgr = document.getElementById('live-grant');
  if (lgr) {
    const c = hisobla(j, state.meyorlar, state.customItems);
    if (c.grantSoni > 0 || c.grantJamiXarajat > 0) {
      const parts = [];
      if (c.grantSoni > 0) {
        parts.push('Jami aktiv: ' + c.jamiAktivOquvchi + ' nafar (' + c.oquvchilar + ' pulli + ' + c.grantSoni + ' ta ' + c.grantFoiz + '% grant)');
        if (c.grantTushumOylik > 0) parts.push('Talabadan kassa tushumi (' + (100 - c.grantFoiz) + '%): +' + formatSom(c.grantTushumOylik) + '/oy');
        parts.push('Grant ustoz oyligi (' + c.grantUstozFoiz + '%): -' + formatSom(c.grantUstozXarajat) + '/oy');
        parts.push(c.grantMuddatOy + ' oylik jami natija: ' + (c.grantMuddatJamiTasir >= 0 ? '+' : '') + formatMlnSom(c.grantMuddatJamiTasir));
      }
      if (c.grantLoyihaXarajat > 0) parts.push('Loyiha qoʻshimcha xarajati: +' + formatSom(c.grantLoyihaXarajat));
      lgr.textContent = parts.join(' | ');
      lgr.className = 'live-banner ' + (c.grantSofOylikTasir >= 0 ? 'ok' : 'warn');
    } else {
      lgr.textContent = 'Agar Olimpiada yoki grant loyihasi boʻlmasa, boʻsh qoldiring.';
      lgr.className = 'live-banner';
    }
  }
  const lch = document.getElementById('live-chegirma');
  if (lch) {
    const c = hisobla(j, state.meyorlar, state.customItems);
    if (c.chegirmaSumma > 0 || c.chegirmaSoni > 0) {
      const note = j.chegirmaIzoh ? (' (' + j.chegirmaIzoh + ')') : '';
      lch.textContent = 'Chegirma va bonus: ' + c.chegirmaSoni + ' nafar' + (c.chegirmaFoiz ? ' (~' + c.chegirmaFoiz + '%)' : '') + ' · 1 oylik ayriladigan pul: -' + formatSom(c.chegirmaSumma) + note;
      lch.className = 'live-banner warn';
    } else {
      lch.textContent = 'Chegirma yoʻq boʻlsa 0 qoldiring yoki «Chegirmalar» tugmasini bosing.';
      lch.className = 'live-banner';
    }
  }
  const lg = document.getElementById('live-group');
  if (lg && wk && wk.tur === 'guruh') {
    const items = getActiveModdalar(state.customItems).filter(function (m) { return m.ekran === wk.ekran; });
    const sum = items.reduce(function (s, m) { return s + son(j[m.id]); }, 0);
    lg.textContent = 'Guruh jami: ' + formatSom(sum);
  }
  const ltch = document.getElementById('live-teacher');
  if (ltch) {
    const calc = hisobla(j, state.meyorlar, state.customItems);
    if (calc.tushum > 0) {
      const ok = Math.abs(calc.oqituvchiUlush - OQITUVCHI_FOIZI) <= OQITUVCHI_RUXSAT;
      ltch.textContent = 'Oʻqituvchi ulushi: ' + formatFoiz(calc.oqituvchiUlush) + ' (' + formatSom(calc.oqituvchi) + (calc.grantUstozXarajat ? ', jumladan Grant ' + formatMlnSom(calc.grantUstozXarajat) : '') + '). Meʼyor: 30% = ' + formatSom(calc.oqituvchiReja);
      ltch.className = 'live-banner ' + (ok ? 'ok' : (calc.oqituvchi > 0 ? 'warn' : ''));
    } else {
      ltch.textContent = 'Oʻqituvchi ulushini hisoblash uchun 2–3-savollarni toʻldiring.';
      ltch.className = 'live-banner';
    }
  }
}

/* ---------- 4. NATIJA ---------- */
function viewResult() {
  const j = curJavob();
  const l = curLid();
  const isUser = state.role === 'user';
  const n = hisobla(j, state.meyorlar, state.customItems);
  const st = STATUSLAR[n.status];
  const pinPos = n.marja !== null ? Math.max(0, Math.min(40, n.marja)) / 40 * 100 : 0;
  const hasDelivery = !!(effectiveSecrets().proxyUrl || effectiveSecrets().botToken && effectiveSecrets().chatId);

  return '' +
    '<div class="scene-3d">' +
      '<div class="hero-3d">' +
        '<div class="hero-glare"></div>' +
        '<div class="hero-grid">' +
          '<div>' +
            '<div class="hero-eyebrow">' + st.belgi + ' <span>' + st.nom + ' · ' + escapeHtml((l.korxona ? l.korxona + ' · ' : '') + (l.filial || 'Filial')) + ' · ' + escapeHtml(oyNomi(j.oy)) + '</span></div>' +
            '<h1 class="hero-title">' + formatMlnSom(n.foyda) + ' sof foyda</h1>' +
            '<p class="hero-sub">' + escapeHtml(n.xulosa) + ' ' + escapeHtml(keyingiQadamMatni(n)) + '</p>' +
            '<div class="hero-actions">' +
              '<button type="button" class="btn btn-white" data-action="download-pdf">' + ICONS.pdf + ' PDF yuklab olish</button>' +
              (!isUser ? '<button type="button" class="btn btn-excel" data-action="download-excel">' + ICONS.excel + ' Excel (.xlsx)</button>' : '') +
              '<button type="button" class="btn btn-glass" data-action="run-ai">' + ICONS.spark + ' AI Analiz (ixtiyoriy)</button>' +
              '<button type="button" class="btn btn-glass" data-nav="comments">' + ICONS.chat + ' Izoh / Savol</button>' +
              (hasDelivery || !isUser ? '<button type="button" class="btn btn-tg" data-action="send-telegram">' + ICONS.send + (isUser ? ' Adminga yuborish' : ' Telegramga yuborish') + '</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="hero-visual">' +
            '<div class="orb-stage">' +
              '<div class="orb-val">' + (n.marja !== null ? n.marja.toFixed(1) + '%' : '—') + '</div>' +
              '<div class="orb-lbl">Marja</div>' +
              '<div class="orb-sub">Kod: ' + escapeHtml(l.kod || 'Yangi') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    (state.tgStatus ? '<div class="live-banner ' + (state.tgStatus === 'ok' ? 'ok' : (state.tgStatus === 'err' ? 'warn' : '')) + '" style="margin-top:16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;" role="status"><span>' + escapeHtml(state.tgMessage) + '</span>' + (state.tgStatus === 'err' && !isUser ? '<button type="button" class="btn btn-soft" style="min-height:38px;" data-nav="' + (state.role === 'admin' ? 'bot' : 'settings') + '">Bot sozlamalari</button>' : '') + '</div>' : '') +
    (state.aiReport ? renderAiReportCard(state.aiReport) : '') +
    '<div class="grid-kpi">' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.users + '</div><div class="kpi-lbl">Real Tushum</div><div class="kpi-val">' + formatSom(n.tushum) + '</div><div class="kpi-sub">' + (!isUser && n.yangiOquvchilar ? (n.bazaviyOquvchi + '+' + n.yangiOquvchilar + ' = ' + n.oquvchilar) : n.oquvchilar) + ' oʻquvchi × ' + formatSon(n.tolov) + (!isUser && n.chegirmaSumma ? (' (Brutto: ' + formatMlnSom(n.bruttoTushum) + ' − Chegirma: ' + formatMlnSom(n.chegirmaSumma) + ')') : '') + (!isUser && n.grantSoni ? (' · +' + n.grantSoni + ' grant = ' + n.jamiAktivOquvchi + ' aktiv') : '') + '</div></div>' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.chart + '</div><div class="kpi-lbl">Jami xarajat</div><div class="kpi-val">' + formatSom(n.jami) + '</div><div class="kpi-sub">Oʻqituvchi ulushi: ' + formatFoiz(n.oqituvchiUlush) + (!isUser && n.grantUstozXarajat ? (' (Grant: +' + formatMlnSom(n.grantUstozXarajat) + ')') : '') + '</div></div>' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.shield + '</div><div class="kpi-lbl">Yaxlitlik SHA-256</div><div class="kpi-val" style="font-size:19px;">' + escapeHtml(l.sha || 'Hisoblanmoqda') + '</div><div class="kpi-sub">Sana: ' + escapeHtml(l.sana || bugun()) + '</div></div>' +
    '</div>' +
    (!isUser && (n.grantSoni > 0 || n.grantJamiXarajat > 0 || n.chegirmaSumma > 0) ? '<div class="card-3d" style="margin-bottom:18px;border:1.5px solid rgba(37,99,235,0.28);">' +
      '<h2 class="section-title">' + escapeHtml((n.grantLoyihaNom || 'Loyiha') + (n.grantFan ? ' · ' + n.grantFan : '')) + ' (' + n.grantFoiz + '% grant × ' + n.grantMuddatOy + ' oy) taʼsiri</h2>' +
      '<div class="grid-kpi" style="margin:10px 0 0;">' +
        '<div style="background:var(--surface-alt);padding:12px;border-radius:14px;"><div class="kpi-lbl">Jami aktiv & Tushum</div><div class="kpi-val" style="font-size:18px;">' + n.jamiAktivOquvchi + ' nafar</div><div class="kpi-sub">' + n.oquvchilar + ' pulli + ' + n.grantSoni + ' grant (oylik tushum: +' + formatMlnSom(n.grantTushumOylik) + ')</div></div>' +
        '<div style="background:var(--surface-alt);padding:12px;border-radius:14px;"><div class="kpi-lbl">1 oylik Grant xarajati</div><div class="kpi-val" style="font-size:18px;color:var(--orange-deep);">' + formatSom(n.grantJamiXarajat) + '</div><div class="kpi-sub">Ustoz ' + n.grantUstozFoiz + '%: ' + formatMlnSom(n.grantUstozXarajat) + (n.grantLoyihaXarajat ? ' + Loyiha: ' + formatMlnSom(n.grantLoyihaXarajat) : '') + '</div></div>' +
        '<div style="background:var(--surface-alt);padding:12px;border-radius:14px;"><div class="kpi-lbl">' + n.grantMuddatOy + ' oylik sof natija (+ / -)</div><div class="kpi-val" style="font-size:18px;color:' + (n.grantMuddatJamiTasir >= 0 ? 'var(--green)' : 'var(--red)') + ';">' + (n.grantMuddatJamiTasir >= 0 ? '+' : '') + formatMlnSom(n.grantMuddatJamiTasir) + '</div><div class="kpi-sub">1 oy: ' + (n.grantSofOylikTasir >= 0 ? '+' : '') + formatMlnSom(n.grantSofOylikTasir) + (n.grantQoplashOquvchi && n.grantSofOylikTasir < 0 ? (' · Qoplash: +' + n.grantQoplashOquvchi + ' pulli') : '') + (n.chegirmaSumma ? (' · Chegirma: -' + formatMlnSom(n.chegirmaSumma)) : '') + '</div></div>' +
      '</div>' +
    '</div>' : '') +
    '<div class="two-col">' +
      '<div class="card-3d">' +
        '<h2 class="section-title">Guruhlar meʼyorga nisbatan</h2>' +
        '<div class="margin-bar">' +
          '<div class="margin-seg-r" style="flex:10"></div>' +
          '<div class="margin-seg-y" style="flex:15"></div>' +
          '<div class="margin-seg-g" style="flex:15"></div>' +
          '<div class="margin-pin" style="left:' + pinPos.toFixed(1) + '%"></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;font-size:11px;color:var(--ink-3);margin-bottom:16px;"><span>0%</span><span>10%</span><span>25%</span><span>40%+</span></div>' +
        '<div class="tower-grid">' +
          n.guruhlar.map(function (g) {
            const ratio = g.nisbat !== null ? Math.min(g.nisbat, 2) * 50 : 0;
            return '<div class="tower-row' + (g.oshgan ? ' over' : '') + '">' +
              '<div class="tower-head"><strong>' + escapeHtml(g.qisqa) + '</strong>' +
              '<span class="tower-meta">' + formatMlnSom(g.summa) + ' · ' + formatFoiz(g.ulush) + (g.meyor !== null ? ' / ' + g.meyor + '%' : ' (meʼyor yoʻq)') + '</span></div>' +
              (g.meyor !== null ? '<div class="tower-track"><div class="tower-fill" style="width:' + ratio.toFixed(1) + '%"></div><div class="tower-tick" title="Meʼyor 100%"></div></div>' : '') +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:18px;">' +
        '<div class="card-3d">' +
          '<h2 class="section-title">Nima qilish kerak?</h2>' +
          (n.amallar.length ? '<ul class="alert-list">' + n.amallar.map(function (g) {
            const a = amalMatni(g);
            return '<li><strong>' + escapeHtml(a.sarlavha) + '</strong> — ' + escapeHtml(a.izoh) + '</li>';
          }).join('') + '</ul>' : '<p class="muted">Barcha guruhlar meʼyor ichida.</p>') +
          (keyinMatni(n) ? '<div class="live-banner ok" style="margin-top:12px;">' + escapeHtml(keyinMatni(n)) + '</div>' : '') +
        '</div>' +
        (n.ogohlar.length ? '<div class="card-3d"><h2 class="section-title">Tekshiring</h2><ul class="alert-list">' + n.ogohlar.map(function (o) { return '<li>' + escapeHtml(o) + '</li>'; }).join('') + '</ul></div>' : '') +
        '<div class="card-3d" style="display:flex;flex-wrap:wrap;gap:10px;">' +
          (state.role === 'boss' ? '<button type="button" class="btn btn-soft" data-action="save-archive">' + ICONS.save + ' Arxivga saqlash</button>' : '') +
          '<button type="button" class="btn btn-soft" data-nav="wizard">' + ICONS.edit + ' Tahrirlash</button>' +
        '</div>' +
      '</div>' +
    '</div>';
}

/* ---------- 4b. AI ANALIZ VA MASLAHATCHI (HAMMA UCHUN!) ---------- */
function renderAiReportCard(rep) {
  return '' +
    '<div class="card-3d" style="margin-top:18px;border:1.5px solid rgba(232,78,16,0.28);">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">' +
        '<h2 class="section-title" style="margin:0;display:flex;align-items:center;gap:8px;">' + ICONS.spark + ' AI Tahlil va Maslahatchi</h2>' +
        '<span class="pill-status pill-' + (rep.score >= 80 ? 'yashil' : (rep.score >= 55 ? 'sariq' : 'qizil')) + '">' + escapeHtml(rep.source) + ' · ' + rep.score + '/100</span>' +
      '</div>' +
      '<p style="font-weight:700;margin:0 0 10px;">' + escapeHtml(rep.summary) + '</p>' +
      (rep.rawText
        ? '<div style="white-space:pre-line;font-size:13px;line-height:1.55;background:var(--surface-alt);padding:14px;border-radius:14px;border:1px solid var(--border);">' + escapeHtml(rep.rawText) + '</div>'
        : '<div class="two-col" style="margin-top:10px;">' +
            '<div><strong style="font-size:13px;">Asosiy xulosalar:</strong><ul class="alert-list" style="margin-top:6px;">' + (rep.insights.map(function (i) { return '<li>' + escapeHtml(i) + '</li>'; }).join('') || '<li>Maʼlumot yetarli emas</li>') + '</ul></div>' +
            '<div><strong style="font-size:13px;">Tavsiya va xavflar:</strong><ul class="alert-list" style="margin-top:6px;">' + (rep.risks.concat(rep.actions).map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; }).join('') || '<li>Xavf aniqlanmadi</li>') + '</ul></div>' +
          '</div>') +
    '</div>';
}

function getAiTargetRec() {
  if (state.aiSubIdx >= 0 && state.submissions[state.aiSubIdx]) {
    const rec = state.submissions[state.aiSubIdx];
    return { javob: rec.javob, lid: rec.lid };
  }
  return { javob: curJavob(), lid: curLid() };
}

function calcWhatIfMetrics(j, n) {
  const w = state.whatIf || { dStudents: 0, dPrice: 0, dCostPct: 0 };
  const newOq = Math.max(0, n.oquvchilar + Number(w.dStudents || 0));
  const newTolov = Math.max(0, n.tolov + Number(w.dPrice || 0));
  const newRev = newOq * newTolov;
  const newCost = Math.round(n.jami * (1 - Number(w.dCostPct || 0) / 100));
  const newProfit = newRev - newCost;
  const newMargin = newRev > 0 ? (newProfit / newRev * 100) : null;
  const diffProfit = newProfit - n.foyda;
  const be = newTolov > 0 ? Math.ceil(newCost / newTolov) : 0;
  return { newOq: newOq, newTolov: newTolov, newRev: newRev, newCost: newCost, newProfit: newProfit, newMargin: newMargin, diffProfit: diffProfit, breakEven: be };
}

function renderWhatIfHtml(n) {
  const w = state.whatIf || { dStudents: 0, dPrice: 0, dCostPct: 0 };
  const sim = calcWhatIfMetrics(curJavob(), n);
  return '' +
    '<div class="card-3d" style="margin-top:18px;">' +
      '<h2 class="section-title">«Nima boʻlsa-chi?» — Jonli 3D Ssenariy Simulyatori</h2>' +
      '<p class="muted" style="margin:0 0 14px;">Slayderlarni surib, oʻquvchi soni, chek yoki xarajat oʻzgarsa sof foyda va marja qanday oʻzgarishini darhol koʻring (saqlangan byudjetga taʼsir qilmaydi).</p>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-bottom:16px;">' +
        '<div><label style="font-size:12px;font-weight:700;display:flex;justify-content:space-between;"><span>Oʻquvchilar oʻzgarishi</span><strong id="wi-st-lbl">' + (w.dStudents >= 0 ? '+' : '') + w.dStudents + ' nafar</strong></label><input id="wi-students" type="range" min="-30" max="100" step="5" value="' + w.dStudents + '" style="width:100%;accent-color:var(--orange);"></div>' +
        '<div><label style="font-size:12px;font-weight:700;display:flex;justify-content:space-between;"><span>Oʻrtacha chek</span><strong id="wi-pr-lbl">' + (w.dPrice >= 0 ? '+' : '') + formatSon(w.dPrice) + ' soʻm</strong></label><input id="wi-price" type="range" min="-100000" max="200000" step="25000" value="' + w.dPrice + '" style="width:100%;accent-color:var(--orange);"></div>' +
        '<div><label style="font-size:12px;font-weight:700;display:flex;justify-content:space-between;"><span>Xarajatni tejash</span><strong id="wi-co-lbl">-' + w.dCostPct + '%</strong></label><input id="wi-cost" type="range" min="0" max="30" step="2" value="' + w.dCostPct + '" style="width:100%;accent-color:var(--orange);"></div>' +
      '</div>' +
      '<div id="wi-summary" class="grid-kpi" style="margin-bottom:0;">' +
        '<div style="background:var(--surface-alt);padding:12px;border-radius:14px;"><div class="kpi-lbl">Yangi tushum</div><div class="kpi-val" style="font-size:18px;">' + formatMlnSom(sim.newRev) + '</div><div class="kpi-sub">' + sim.newOq + ' nafar × ' + formatSon(sim.newTolov) + '</div></div>' +
        '<div style="background:var(--surface-alt);padding:12px;border-radius:14px;"><div class="kpi-lbl">Yangi sof foyda</div><div class="kpi-val" style="font-size:18px;">' + formatMlnSom(sim.newProfit) + '</div><div class="kpi-sub">Farq: ' + (sim.diffProfit >= 0 ? '+' : '') + formatMlnSom(sim.diffProfit) + '</div></div>' +
        '<div style="background:var(--surface-alt);padding:12px;border-radius:14px;"><div class="kpi-lbl">Yangi marja & Break-even</div><div class="kpi-val" style="font-size:18px;">' + (sim.newMargin !== null ? sim.newMargin.toFixed(1) + '%' : '—') + '</div><div class="kpi-sub">Zararsizlik: ' + sim.breakEven + ' oʻquvchi</div></div>' +
      '</div>' +
    '</div>';
}

function viewAI() {
  const target = getAiTargetRec();
  const j = target.javob;
  const l = target.lid;
  const n = hisobla(j, state.meyorlar, state.customItems);
  const rep = state.aiReport || RegistonAI.localDeepAnalysis(n, j, l);
  const subPicker = (state.role === 'admin' || state.role === 'boss') && state.submissions.length
    ? '<div class="field" style="margin-bottom:14px;"><label for="ai-sub-pick">Qaysi filial hisobotini analiz qilamiz?</label><div class="input-box"><select id="ai-sub-pick">' +
        (state.role === 'boss' ? '<option value="-1"' + (state.aiSubIdx < 0 ? ' selected' : '') + '>Joriy byudjetim (' + escapeHtml(curLid().filial || 'Filial') + ')</option>' : '') +
        state.submissions.map(function (rec, idx) {
          return '<option value="' + idx + '"' + (state.aiSubIdx === idx ? ' selected' : '') + '>' + escapeHtml((rec.lid.korxona ? rec.lid.korxona + ' · ' : '') + rec.lid.filial + ' — ' + oyNomi(rec.javob.oy) + ' (' + rec.lid.ism + ')') + '</option>';
        }).join('') +
      '</select></div></div>'
    : '';
  return '' +
    '<div class="page-3d-banner">' +
      '<div><h1 style="margin:0;font-size:26px;font-weight:800;">AI Moliyaviy Analiz va Maslahatchi</h1>' +
      '<p class="muted" style="margin:4px 0 0;">P&L, Cash Flow (ДДС), Unit-ekonomika va «Nima boʻlsa-chi?» ssenariylari — barcha profillar uchun ochiq.</p></div>' +
    '</div>' +
    '<div class="card-3d" style="margin-bottom:18px;">' +
      subPicker +
      '<div class="field"><label for="ai-q">AI Maslahatchiga savol bering</label><div style="display:flex;gap:8px;flex-wrap:wrap;"><input id="ai-q" type="text" value="' + escapeHtml(state.aiQuestion) + '" placeholder="Masalan: Foydamni 25% ga chiqarish uchun nima qilay?" style="flex:1;min-width:200px;min-height:48px;padding:0 14px;border-radius:14px;border:1.5px solid var(--border-strong);background:var(--surface-alt);font-family:inherit;font-size:14px;"><button type="button" class="btn btn-primary" data-action="ask-ai">' + ICONS.spark + (state.aiLoading ? ' Tahlil qilinmoqda…' : ' Analiz qilish') + '</button></div></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
        '<button type="button" class="btn btn-soft" style="min-height:38px;font-size:12px;" data-ai-preset="Foydamni 25% ga chiqarish uchun nechta oʻquvchi kerak?">25% marja rejasi</button>' +
        '<button type="button" class="btn btn-soft" style="min-height:38px;font-size:12px;" data-ai-preset="Kassaviy uzilish (Cash Flow) va rentabellik qanday?">Cash Flow va rentabellik</button>' +
        '<button type="button" class="btn btn-soft" style="min-height:38px;font-size:12px;" data-ai-preset="Eng katta 3 xarajatimni qanday qisqartirsam boʻladi?">Xarajat qisqartirish</button>' +
      '</div>' +
    '</div>' +
    renderAiReportCard(rep) +
    renderWhatIfHtml(n);
}

/* ---------- 5. KELGAN HISOBOTLAR & TEKSHIRUV (ADMIN + BOSS) ---------- */
function viewInbox() {
  const users = RegistonAuth.loadUsers();
  const hasWorker = !!(effectiveSecrets().proxyUrl);
  let approvedCnt = 0, totalRev = 0, totalProf = 0, marginSum = 0, marginCnt = 0;
  state.submissions.forEach(function (rec) {
    if (rec.reviewStatus === 'approved') approvedCnt++;
    const c = hisobla(rec.javob, state.meyorlar, state.customItems);
    totalRev += c.tushum;
    totalProf += c.foyda;
    if (c.marja !== null) { marginSum += c.marja; marginCnt++; }
  });
  const avgMargin = marginCnt ? (marginSum / marginCnt).toFixed(1) + '%' : '—';
  return '' +
    '<div class="page-3d-banner">' +
      '<div><h1 style="margin:0;font-size:26px;font-weight:800;">Kelgan byudjetlar va tekshiruv</h1><p class="muted" style="margin:4px 0 0;">Roʻyxatdan oʻtganlar: ' + users.length + ' ta · Hisobotlar: ' + state.submissions.length + ' ta</p></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
        (hasWorker ? '<button type="button" class="btn btn-soft" data-action="sync-submissions">Serverdan yangilash</button>' : '') +
        '<button type="button" class="btn btn-excel" data-action="export-submissions-excel"' + (state.submissions.length ? '' : ' disabled') + '>' + ICONS.excel + ' Excelga yuklash</button>' +
      '</div>' +
    '</div>' +
    (state.submissions.length ? '<div class="grid-kpi" style="margin-bottom:18px;">' +
      '<div class="card-3d"><div class="kpi-lbl">Jami tushum (Filiallar)</div><div class="kpi-val">' + formatMlnSom(totalRev) + '</div><div class="kpi-sub">' + state.submissions.length + ' ta byudjet</div></div>' +
      '<div class="card-3d"><div class="kpi-lbl">Jami sof foyda</div><div class="kpi-val">' + formatMlnSom(totalProf) + '</div><div class="kpi-sub">Oʻrtacha marja: ' + avgMargin + '</div></div>' +
      '<div class="card-3d"><div class="kpi-lbl">Tasdiqlangan</div><div class="kpi-val">' + approvedCnt + ' / ' + state.submissions.length + '</div><div class="kpi-sub">Admin/Boss tekshiruvi</div></div>' +
    '</div>' : '') +
    (state.submissions.length ? state.submissions.slice().reverse().map(function (rec, revIdx) {
      const idx = state.submissions.length - 1 - revIdx;
      const calc = hisobla(rec.javob, state.meyorlar, state.customItems);
      const st = STATUSLAR[calc.status];
      const revBadge = rec.reviewStatus === 'approved' ? ' · ✅ Tasdiqlandi' : (rec.reviewStatus === 'revised' ? ' · ♻️ Qaytarildi' : '');
      return '<div class="archive-item" style="flex-wrap:wrap;gap:10px;">' +
        '<div style="flex:1;min-width:220px;">' +
          '<strong>' + escapeHtml((rec.lid.korxona ? rec.lid.korxona + ' · ' : '') + rec.lid.filial) + ' — ' + escapeHtml(oyNomi(rec.javob.oy)) + '</strong> ' +
          '<span class="pill-status pill-' + calc.status + '">' + st.belgi + ' ' + st.nom + ' (' + formatFoiz(calc.marja) + ')' + escapeHtml(revBadge) + '</span>' +
          '<div class="muted" style="margin-top:4px;">Masʼul: ' + escapeHtml(rec.lid.ism) + ' (' + escapeHtml(rec.lid.telKorinish || '') + ') · Tushum: ' + formatMlnSom(calc.tushum) + ' · Foyda: ' + formatMlnSom(calc.foyda) + ' · Break-even: ' + calc.zararsizlikOquvchi + '</div>' +
          (rec.reviewNote ? '<div class="muted" style="margin-top:4px;color:var(--ink);">💬 Izoh (' + escapeHtml(rec.reviewedBy || 'Moliya') + '): ' + escapeHtml(rec.reviewNote) + '</div>' : '') +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-soft" style="min-height:40px;padding:0 12px;" data-review-sub="approved:' + idx + '">✅ Tasdiqlash</button>' +
          '<button type="button" class="btn btn-danger" style="min-height:40px;padding:0 12px;" data-review-sub="revised:' + idx + '">♻️ Qaytarish</button>' +
          '<button type="button" class="btn btn-soft" style="min-height:40px;padding:0 12px;" data-ai-sub="' + idx + '">AI</button>' +
          '<button type="button" class="btn btn-soft" style="min-height:40px;padding:0 12px;" data-download-sub-pdf="' + idx + '">PDF</button>' +
          '<button type="button" class="btn btn-excel" style="min-height:40px;padding:0 12px;" data-download-sub-xlsx="' + idx + '">Excel</button>' +
        '</div>' +
      '</div>';
    }).join('') : '<div class="card-3d"><p class="muted" style="margin:0;">Hozircha kelgan hisobotlar yoʻq. Foydalanuvchi yuborganda shu roʻyxatga va Telegramingizga tushadi.</p></div>');
}

/* ---------- 6. ADMIN BOT PANELI ---------- */
function botCardHtml() {
  const s = state.secrets || {};
  return '' +
    '<div class="card-3d">' +
      '<h2 class="section-title" style="display:flex;align-items:center;gap:8px;">' + ICONS.bot + ' Telegram Bot va Chat ID sozlamasi</h2>' +
      '<div class="field"><label for="s-token">1. Bot Token (@BotFather dan olingan)</label><div class="input-box"><input id="s-token" type="password" placeholder="Masalan: 123456789:AA..." value="' + escapeHtml(s.botToken || '') + '"></div></div>' +
      '<div class="field"><label for="s-chat">2. Telegram Lichka yoki Guruh/Kanal Chat ID</label><p class="field-hint">Botda /start bosgach «ID ni topish» tugmasini bosing — maʼlumotlar va OTP kodlar shu yerdan ketadi.</p><div style="display:flex;gap:8px;flex-wrap:wrap;"><input id="s-chat" type="text" placeholder="Masalan: 123456789 yoki -100..." value="' + escapeHtml(s.chatId || '') + '" style="flex:1;min-width:170px;min-height:48px;padding:0 14px;border-radius:14px;border:1.5px solid var(--border-strong);background:var(--surface-alt);font-family:inherit;font-size:15px;font-weight:600;"><button type="button" class="btn btn-soft" data-action="detect-chat">ID ni topish</button></div></div>' +
      '<label style="display:flex;align-items:center;gap:10px;margin-bottom:14px;font-size:13px;font-weight:600;min-height:44px;"><input id="s-pdf-too" type="checkbox" style="width:18px;height:18px;accent-color:var(--orange);"' + (s.sendPdfToo ? ' checked' : '') + '> Excel bilan birga PDF ham yuborilsin</label>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
        '<button type="button" class="btn btn-primary" data-action="save-secrets">Saqlash</button>' +
        '<button type="button" class="btn btn-tg" data-action="test-bot">Ulashni tekshirish (sinov xabar)</button>' +
        (effectiveSecrets().proxyUrl ? '<button type="button" class="btn btn-soft" data-action="setup-webhook">Webhook ulash</button>' : '') +
      '</div>' +
      '<div id="bot-test-res" class="live-banner hidden" style="margin-bottom:12px;"></div>' +
      (autoPagesApiUrl() && !s.proxyUrl
        ? '<div class="live-banner ok" style="margin-bottom:12px;font-size:12px;">Versiya: <b>v25</b> · Worker API ulangan: <code>' + escapeHtml(autoPagesApiUrl()) + '</code></div>'
        : '<div class="live-banner" style="margin-bottom:12px;font-size:12px;">Versiya: <b>v25</b></div>') +
      '<details style="border-top:1px solid var(--border);padding-top:12px;">' +
        '<summary style="cursor:pointer;font-size:12px;font-weight:700;color:var(--ink-2);">Qoʻshimcha: Cloudflare Worker & Gemini AI kaliti (ixtiyoriy)</summary>' +
        '<div style="margin-top:12px;">' +
          '<div class="field"><label for="s-proxy">Worker URL (Cloudflare Pages da boʻsh qoldiring — avtomatik ishlaydi)</label><div class="input-box"><input id="s-proxy" type="url" placeholder="Boʻsh qoldiring yoki https://..." value="' + escapeHtml(s.proxyUrl || '') + '"></div></div>' +
          '<div class="field"><label for="s-access-key">Worker ruxsat kodi (faqat Worker ulanganda)</label><div class="input-box"><input id="s-access-key" type="password" placeholder="Worker ulanganda yoziladi" value="' + escapeHtml(s.accessKey || '') + '"></div></div>' +
          '<div class="field" style="margin-bottom:0;"><label for="s-gemini">Gemini AI API kaliti (jonli AI maslahatchi uchun, ixtiyoriy)</label><div class="input-box"><input id="s-gemini" type="password" placeholder="AIza... (boʻsh boʻlsa bepul lokal AI ishlaydi)" value="' + escapeHtml(s.geminiKey || '') + '"></div></div>' +
        '</div>' +
      '</details>' +
    '</div>';
}

function viewBotAdminOnly() {
  return '' +
    '<div class="page-3d-banner">' +
      '<div><h1 style="margin:0;font-size:26px;font-weight:800;">Admin Bot boshqaruvi</h1><p class="muted" style="margin:4px 0 0;">Bot Token va Chat ID ni kiriting — foydalanuvchi hisobotlari Telegramingizga tushadi.</p></div>' +
    '</div>' +
    '<div class="two-col">' +
      botCardHtml() +
      '<div class="card-3d">' +
        '<h2 class="section-title">Oddiy foydalanuvchilarga link</h2>' +
        '<p class="muted" style="margin:0 0 12px;">Bu link orqali kirganda Login/Parol + OTP ishlaydi, admin va boss narsalari koʻrinmaydi.</p>' +
        '<div class="field"><label for="staff-link">Xodim linki</label><div class="input-box"><input id="staff-link" type="text" readonly value="' + escapeHtml(buildUserShareLink()) + '"></div></div>' +
        '<button type="button" class="btn btn-soft" data-action="copy-user-link">Linkni nusxalash</button>' +
      '</div>' +
    '</div>';
}

/* ---------- COMMENT / MUROJAAT VA ADMIN JAVOBI ---------- */
function viewComments() {
  const isStaff = state.role === 'user';
  const isMgr = state.role === 'admin' || state.role === 'boss';
  const l = curLid();
  const sess = RegistonAuth.getSession();
  const sec = effectiveUserSecrets();
  const hasWorker = !!(sec && sec.proxyUrl);
  const myKey = String((sess && sess.phone) || l.tel || (sess && (sess.firstName + ' ' + sess.lastName)) || l.ism || '').replace(/\D/g, '').slice(-9) || String(l.ism || '').trim().toLowerCase();

  const visibleList = isMgr
    ? (state.comments || [])
    : (state.comments || []).filter(function (c) {
        if (!c) return false;
        if (!myKey) return true;
        return !c.authorKey || c.authorKey === myKey;
      });

  return '' +
    '<div class="page-3d-banner">' +
      '<div>' +
        '<h1 style="margin:0;font-size:26px;font-weight:800;">' + (isMgr ? 'Foydalanuvchi izohlari va murojaatlar' : 'Adminga izoh / muammo yozish') + '</h1>' +
        '<p class="muted" style="margin:4px 0 0;">' + (isMgr ? 'Xodimlar yuborgan xabarlarga javob qaytaring — javob xodim oynasida va Telegramda koʻrinadi.' : 'Kamchilik, savol yoki taklif yozing — Admin va Bossga boradi va shu yerda javob olasiz.') + '</p>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
        (hasWorker ? '<button type="button" class="btn btn-soft" data-action="' + (isMgr ? 'sync-comments' : 'sync-my-comments') + '">' + (isMgr ? 'Murojaatlarni yangilash' : 'Javoblarni tekshirish') + '</button>' : '') +
      '</div>' +
    '</div>' +
    '<div class="two-col">' +
      '<div class="card-3d">' +
        '<h2 class="section-title">' + ICONS.chat + ' Yangi izoh / xabar</h2>' +
        '<p class="muted" style="margin:0 0 12px;">Ilova avtomatik saqlab boradi; AI ishlatish ixtiyoriy. Bu yerdan bevosita Admin va Bossga yozishingiz mumkin.</p>' +
        '<div class="field"><label for="cmt-author">Ismingiz</label><div class="input-box"><input id="cmt-author" type="text" placeholder="Ism familiya" value="' + escapeHtml(sess ? (sess.firstName + ' ' + sess.lastName).trim() : (l.ism || '')) + '"></div></div>' +
        '<div class="field"><label for="cmt-loc">Korxona / Filial</label><div class="input-box"><input id="cmt-loc" type="text" placeholder="Filial nomi" value="' + escapeHtml([l.korxona, l.filial].filter(Boolean).join(' · ')) + '"></div></div>' +
        '<div class="field"><label for="cmt-text">Xabar yoki muammo matni</label><textarea id="cmt-text" rows="4" placeholder="Masalan: Arenda summasini kiritishda savolim bor yoki ilovada xatolik chiqdi..." style="width:100%;padding:12px 14px;border-radius:14px;border:1.5px solid var(--border-strong);background:var(--surface-alt);font-family:inherit;font-size:14px;font-weight:500;resize:vertical;"></textarea></div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-primary" data-action="send-comment">' + ICONS.send + ' Admin & Bossga yuborish</button>' +
          (isStaff ? '<button type="button" class="btn btn-soft" data-nav="forma">Formaga qaytish</button>' : '') +
        '</div>' +
        '<div id="cmt-status" class="live-banner hidden" style="margin-top:12px;"></div>' +
      '</div>' +
      '<div class="card-3d">' +
        '<h2 class="section-title">' + (isMgr ? 'Kelgan murojaatlar (' + visibleList.length + ')' : 'Mening murojaatlarim (' + visibleList.length + ')') + '</h2>' +
        (visibleList.length ? visibleList.map(function (c) {
          const answered = c.status === 'answered' || !!c.reply;
          return '<div class="archive-item" style="flex-direction:column;align-items:stretch;gap:8px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
              '<strong>' + escapeHtml(c.author || 'Xodim') + (c.filial ? ' · ' + escapeHtml(c.filial) : '') + '</strong>' +
              '<span class="pill-status ' + (answered ? 'pill-green' : 'pill-yellow') + '">' + (answered ? '✅ Javob berildi' : '⏳ Kutilmoqda') + '</span>' +
            '</div>' +
            '<div style="font-size:14px;line-height:1.45;">' + escapeHtml(c.text) + '</div>' +
            '<div class="muted" style="font-size:11px;">' + escapeHtml((c.createdAt || '').slice(0, 16).replace('T', ' ')) + (c.phoneMask ? ' · ' + escapeHtml(c.phoneMask) : '') + '</div>' +
            (c.reply ? '<div style="padding:10px 12px;border-radius:12px;background:var(--surface-alt);border:1px solid var(--border);font-size:13px;"><strong>↩️ ' + escapeHtml(c.repliedBy || 'Admin') + ':</strong> ' + escapeHtml(c.reply) + '</div>' : '') +
            (isMgr ? '<div style="display:flex;gap:8px;margin-top:4px;flex-wrap:wrap;"><input id="rep-' + escapeHtml(c.id) + '" type="text" placeholder="Javob yozing..." value="' + escapeHtml(c.reply || '') + '" style="flex:1;min-width:160px;min-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--border-strong);background:var(--surface-alt);font-family:inherit;font-size:13px;"><button type="button" class="btn btn-primary" style="min-height:40px;padding:0 14px;" data-reply-cmt="' + escapeHtml(c.id) + '">Javob yuborish</button></div>' : '') +
          '</div>';
        }).join('') : '<p class="muted" style="margin:0;">Hozircha murojaatlar yoʻq. Savol yoki kamchilik boʻlsa, chap tarafdan yozib yuboring.</p>') +
      '</div>' +
    '</div>';
}

/* ---------- 7. BOSS ARXIVI ---------- */
function viewArchive() {
  return '' +
    '<div class="page-3d-banner">' +
      '<div><h1 style="margin:0;font-size:26px;font-weight:800;">Boss arxivi va tarix</h1><p class="muted" style="margin:4px 0 0;">Oylar boʻyicha saqlangan barcha byudjetlar</p></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
        '<button type="button" class="btn btn-excel" data-action="export-archive-excel"' + (state.archive.length ? '' : ' disabled') + '>' + ICONS.excel + ' Hammasi bitta Excelga</button>' +
        '<button type="button" class="btn btn-soft" data-action="export-json">Backup JSON</button>' +
      '</div>' +
    '</div>' +
    (state.archive.length ? state.archive.slice().reverse().map(function (rec, revIdx) {
      const idx = state.archive.length - 1 - revIdx;
      const calc = hisobla(rec.javob, rec.meyorlar, rec.customItems || state.customItems);
      const st = STATUSLAR[calc.status];
      return '<div class="archive-item">' +
        '<div>' +
          '<strong>' + escapeHtml((rec.lid.korxona ? rec.lid.korxona + ' · ' : '') + rec.lid.filial) + ' — ' + escapeHtml(oyNomi(rec.javob.oy)) + '</strong> ' +
          '<span class="pill-status pill-' + calc.status + '">' + st.belgi + ' ' + st.nom + ' (' + formatFoiz(calc.marja) + ')</span>' +
          '<div class="muted" style="margin-top:4px;">Tushum: ' + formatMlnSom(calc.tushum) + ' · Xarajat: ' + formatMlnSom(calc.jami) + ' · Foyda: ' + formatMlnSom(calc.foyda) + ' · Kod: ' + escapeHtml(rec.lid.kod) + '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" class="btn btn-soft" style="min-height:44px;padding:0 14px;" data-open-archive="' + idx + '">Ochish</button>' +
          '<button type="button" class="btn btn-danger" style="min-height:44px;padding:0 14px;" data-del-archive="' + idx + '">Oʻchirish</button>' +
        '</div>' +
      '</div>';
    }).join('') : '<div class="card-3d"><p class="muted" style="margin:0;">Hozircha arxiv boʻsh.</p></div>');
}

/* ---------- 8. BOSS SOZLAMALARI ---------- */
function buildUserShareLink() {
  const base = window.location.origin + window.location.pathname + '?role=user';
  if (state.secrets && state.secrets.proxyUrl) {
    return base + '&w=' + encodeURIComponent(btoa(state.secrets.proxyUrl));
  }
  return base;
}

function viewSettings() {
  const pinBossOn = RegistonSecurity.hasPin('boss');
  const pinAdminOn = RegistonSecurity.hasPin('admin');
  const grpOptions = GURUHLAR.map(function (g) {
    return '<option value="' + g.id + '"' + (g.id === 'boshqa' ? ' selected' : '') + '>' + escapeHtml(g.qisqa) + '</option>';
  }).join('');
  return '' +
    '<div class="page-3d-banner">' +
      '<div><h1 style="margin:0;font-size:26px;font-weight:800;">Boss sozlamalari</h1><p class="muted" style="margin:4px 0 0;">Bu boʻlim faqat Boss kabinetida koʻrinadi.</p></div>' +
    '</div>' +
    '<div class="two-col">' +
      '<div style="display:flex;flex-direction:column;gap:18px;">' +
        botCardHtml() +
        '<div class="card-3d">' +
          '<h2 class="section-title" style="display:flex;align-items:center;gap:8px;">' + ICONS.sliders + ' Qoʻshimcha savol va xarajat moddasi</h2>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
            '<input id="new-item-name" type="text" placeholder="Yangi xarajat moddasi" style="flex:1;min-width:160px;min-height:46px;border-radius:12px;border:1px solid var(--border-strong);padding:0 12px;font-family:inherit;">' +
            '<select id="new-item-group" aria-label="Guruh" style="min-height:46px;border-radius:12px;border:1px solid var(--border-strong);padding:0 10px;font-family:inherit;background:var(--surface-alt);">' + grpOptions + '</select>' +
            '<button type="button" class="btn btn-soft" style="min-height:46px;" data-action="add-custom-item">Modda +</button>' +
          '</div>' +
          (state.customItems.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">' + state.customItems.map(function (it, idx) {
            return '<span class="pill-status pill-sariq" style="display:inline-flex;align-items:center;gap:6px;">' + escapeHtml(it.nom) + ' <button type="button" data-del-item="' + idx + '" aria-label="Oʻchirish" style="border:0;background:none;font-weight:800;cursor:pointer;color:inherit;">×</button></span>';
          }).join('') + '</div>' : '') +
          '<div style="display:flex;gap:8px;margin-bottom:10px;">' +
            '<input id="new-q-label" type="text" placeholder="Yangi savol matni" style="flex:1;min-height:46px;border-radius:12px;border:1px solid var(--border-strong);padding:0 12px;font-family:inherit;">' +
            '<button type="button" class="btn btn-soft" style="min-height:46px;" data-action="add-custom-q">Savol +</button>' +
          '</div>' +
          (state.customQuestions.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + state.customQuestions.map(function (q, idx) {
            return '<span class="pill-status pill-yashil" style="display:inline-flex;align-items:center;gap:6px;">' + escapeHtml(q.label) + ' <button type="button" data-del-q="' + idx + '" aria-label="Oʻchirish" style="border:0;background:none;font-weight:800;cursor:pointer;color:inherit;">×</button></span>';
          }).join('') + '</div>' : '') +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:18px;">' +
        '<div class="card-3d">' +
          '<h2 class="section-title" style="display:flex;align-items:center;gap:8px;">' + ICONS.lock + ' Boss va Admin PIN qulflari</h2>' +
          '<p class="muted" style="margin:0 0 10px;">Boss PIN: <strong>' + (pinBossOn ? 'Yoqilgan' : 'Oʻchiq') + '</strong> · Admin PIN: <strong>' + (pinAdminOn ? 'Yoqilgan' : 'Oʻchiq') + '</strong></p>' +
          '<div class="field"><label for="s-pin">Boss PIN (4–6 raqam)</label><div style="display:flex;gap:8px;"><input id="s-pin" type="password" inputmode="numeric" maxlength="6" placeholder="••••" style="flex:1;min-height:46px;border-radius:12px;border:1px solid var(--border-strong);padding:0 12px;"><button type="button" class="btn btn-primary" data-action="set-pin">Saqlash</button>' + (pinBossOn ? '<button type="button" class="btn btn-danger" data-action="disable-pin">Oʻchir</button>' : '') + '</div></div>' +
          '<div class="field" style="margin-bottom:0;"><label for="s-admin-pin">Admin PIN (4–6 raqam)</label><div style="display:flex;gap:8px;"><input id="s-admin-pin" type="password" inputmode="numeric" maxlength="6" placeholder="••••" style="flex:1;min-height:46px;border-radius:12px;border:1px solid var(--border-strong);padding:0 12px;"><button type="button" class="btn btn-soft" data-action="set-admin-pin">Saqlash</button>' + (pinAdminOn ? '<button type="button" class="btn btn-danger" data-action="disable-admin-pin">Oʻchir</button>' : '') + '</div></div>' +
        '</div>' +
        '<div class="card-3d">' +
          '<h2 class="section-title">Filiallar va meʼyorlar (%)</h2>' +
          '<div style="display:flex;gap:8px;margin-bottom:14px;">' +
            '<input id="new-branch" type="text" placeholder="Yangi filial nomi" style="flex:1;min-height:46px;border-radius:12px;border:1px solid var(--border-strong);padding:0 12px;font-family:inherit;">' +
            '<button type="button" class="btn btn-soft" style="min-height:46px;" data-action="add-branch">+</button>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
            GURUHLAR.filter(function (g) { return g.id !== 'boshqa'; }).map(function (g) {
              return '<label style="font-size:12px;font-weight:700;display:flex;justify-content:space-between;align-items:center;gap:6px;background:var(--surface-alt);padding:8px 10px;border-radius:10px;">' +
                escapeHtml(g.qisqa) + '<input type="number" data-meyor="' + g.id + '" value="' + (state.meyorlar[g.id] || 0) + '" min="1" max="90" style="width:54px;min-height:36px;text-align:center;border:1px solid var(--border-strong);border-radius:8px;padding:4px;font-weight:700;"></label>';
            }).join('') +
            '<label style="font-size:12px;font-weight:700;display:flex;justify-content:space-between;align-items:center;gap:6px;background:var(--surface-alt);padding:8px 10px;border-radius:10px;">Oʻqituvchi %<input type="number" data-meyor="oqituvchiFoizi" value="' + (state.meyorlar.oqituvchiFoizi || 30) + '" min="5" max="80" style="width:54px;min-height:36px;text-align:center;border:1px solid var(--border-strong);border-radius:8px;padding:4px;font-weight:700;"></label>' +
            '<label style="font-size:12px;font-weight:700;display:flex;justify-content:space-between;align-items:center;gap:6px;background:var(--surface-alt);padding:8px 10px;border-radius:10px;">Yashil marja ≥%<input type="number" data-meyor="marjaYashil" value="' + (state.meyorlar.marjaYashil || 25) + '" min="5" max="80" style="width:54px;min-height:36px;text-align:center;border:1px solid var(--border-strong);border-radius:8px;padding:4px;font-weight:700;"></label>' +
            '<label style="font-size:12px;font-weight:700;display:flex;justify-content:space-between;align-items:center;gap:6px;background:var(--surface-alt);padding:8px 10px;border-radius:10px;">Qizil marja &lt;%<input type="number" data-meyor="marjaQizil" value="' + (state.meyorlar.marjaQizil !== undefined ? state.meyorlar.marjaQizil : 10) + '" min="0" max="60" style="width:54px;min-height:36px;text-align:center;border:1px solid var(--border-strong);border-radius:8px;padding:4px;font-weight:700;"></label>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">' +
            '<button type="button" class="btn btn-soft" style="flex:1;min-width:140px;" data-action="save-meyor">Meʼyorlarni saqlash</button>' +
            (effectiveSecrets().proxyUrl ? '<button type="button" class="btn btn-primary" style="flex:1;min-width:160px;" data-action="sync-config-server">Hamma telefonlarga saqlash</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="card-3d">' +
          '<h2 class="section-title" style="display:flex;align-items:center;gap:8px;">' + ICONS.coin + ' Coin mukofotlari (Top-3)</h2>' +
          (state.coinRewards || []).map(function (rw, i) {
            return '<div class="field"><label for="rw-' + i + '">' + (i + 1) + '-oʻrin ragʻbati</label><div class="input-box"><input id="rw-' + i + '" data-reward="' + i + '" type="text" value="' + escapeHtml(rw) + '"></div></div>';
          }).join('') +
          '<button type="button" class="btn btn-soft" style="width:100%;" data-action="save-rewards">Mukofotlarni saqlash</button>' +
        '</div>' +
      '</div>' +
    '</div>';
}

/* ---------- PIN LOCK SCREEN ---------- */
function renderPinScreen(targetRole) {
  const rLabel = targetRole === 'admin' ? 'Admin' : 'Boss';
  const dots = [0, 1, 2, 3].map(function (i) {
    return '<div class="pin-dot' + (state.pinBuffer.length > i ? ' filled' : '') + '"></div>';
  }).join('');
  pinRoot.innerHTML = '' +
    '<div class="pin-overlay">' +
      '<div class="pin-card">' +
        '<img src="assets/logo.png" alt="Registon" style="height:30px;margin-bottom:10px;">' +
        '<h2 style="margin:0 0 4px;font-size:20px;font-weight:800;">' + rLabel + ' kabineti qulflangan</h2>' +
        '<p class="muted" style="margin:0;">Kirish uchun PIN-kodni kiriting</p>' +
        '<div class="pin-dots">' + dots + '</div>' +
        '<div id="pin-err" class="err-text" style="min-height:18px;"></div>' +
        '<div class="pin-pad">' +
          ['1','2','3','4','5','6','7','8','9','C','0','←'].map(function (k) {
            return '<button type="button" class="pin-key" data-pin-key="' + k + '">' + k + '</button>';
          }).join('') +
        '</div>' +
        '<button type="button" class="btn btn-soft" style="margin-top:14px;width:100%;" data-action="pin-as-user">Oddiy foydalanuvchi kabinetiga kirish</button>' +
      '</div>' +
    '</div>';

  const asUserBtn = pinRoot.querySelector('[data-action="pin-as-user"]');
  if (asUserBtn) {
    asUserBtn.addEventListener('click', function () {
      state.role = 'user';
      const sess = RegistonAuth.getSession();
      state.view = (sess && sess.role === 'user') ? 'forma' : 'auth';
      state.unlocked = true;
      state.pinBuffer = '';
      saveState();
      render();
    });
  }

  pinRoot.querySelectorAll('[data-pin-key]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      const k = btn.getAttribute('data-pin-key');
      if (k === 'C') state.pinBuffer = '';
      else if (k === '←') state.pinBuffer = state.pinBuffer.slice(0, -1);
      else if (state.pinBuffer.length < 6) state.pinBuffer += k;

      pinRoot.querySelectorAll('.pin-dot').forEach(function (d, i) { d.classList.toggle('filled', state.pinBuffer.length > i); });

      if (state.pinBuffer.length >= 4) {
        const res = await RegistonSecurity.verifyPin(state.pinBuffer, targetRole);
        if (res.ok) {
          if (targetRole === 'boss') {
            state.sessionPin = state.pinBuffer;
            state.secrets = await RegistonSecurity.loadSecrets(state.sessionPin) || state.secrets;
          }
          state.role = targetRole;
          state.view = targetRole === 'admin' ? 'inbox' : 'home';
          state.pinBuffer = '';
          state.pendingRoleUnlock = null;
          state.unlocked = true;
          saveState();
          render();
        } else {
          const err = document.getElementById('pin-err');
          if (err) err.textContent = res.sabab;
          if (state.pinBuffer.length === 6 || res.lockedSeconds) state.pinBuffer = '';
        }
      }
    });
  });
}

/* ---------- ACTIONS & EVENTS ---------- */
async function ensureMetaCodes() {
  const j = curJavob();
  const l = curLid();
  if (!l.kod) l.kod = byudjetKodi(j.oy);
  l.sana = hozirVaqt();
  l.telKorinish = '+998 ' + telFormat(l.tel);
  l.sha = await hisobImzo(j, l, state.customItems);
  saveState();
}

async function handleDownloadExcel(overrideRec) {
  try {
    if (!overrideRec) await ensureMetaCodes();
    const j = overrideRec ? overrideRec.javob : curJavob();
    const l = overrideRec ? overrideRec.lid : curLid();
    const n = hisobla(j, state.meyorlar, state.customItems);
    const name = faylNominiTozala(l.filial, j.oy, 'xlsx', l.korxona);
    const blob = await RegistonExcel.generateBlob(n, j, l);
    RegistonExcel.downloadBlob(blob, name);
    toast('Excel (.xlsx) yuklab olindi!');
  } catch (err) {
    toast('Excel xatosi: ' + err.message);
  }
}

async function handleDownloadPdf(overrideRec) {
  try {
    if (!overrideRec) await ensureMetaCodes();
    const j = overrideRec ? overrideRec.javob : curJavob();
    const l = overrideRec ? overrideRec.lid : curLid();
    const n = hisobla(j, state.meyorlar, state.customItems);
    const name = faylNominiTozala(l.filial, j.oy, 'pdf', l.korxona);
    const blob = await RegistonPdf.generateBlob(n, j, l);
    RegistonExcel.downloadBlob(blob, name);
    toast('PDF yuklab olindi!');
  } catch (err) {
    toast('PDF xatosi: ' + err.message);
  }
}

async function handleSendTelegram() {
  state.tgStatus = 'sending';
  state.tgMessage = 'Byudjet tayyorlanib yuborilmoqda…';
  render();
  try {
    await ensureMetaCodes();
    const j = curJavob();
    const l = curLid();
    const n = hisobla(j, state.meyorlar, state.customItems);

    state.submissions.push({
      savedAt: hozirVaqt(),
      javob: JSON.parse(JSON.stringify(j)),
      lid: JSON.parse(JSON.stringify(l))
    });
    saveState();

    const excelName = faylNominiTozala(l.filial, j.oy, 'xlsx', l.korxona);
    const excelBlob = await RegistonExcel.generateBlob(n, j, l);
    let pdfBlob = null, pdfName = '';
    if (state.secrets.sendPdfToo) {
      try {
        pdfName = faylNominiTozala(l.filial, j.oy, 'pdf', l.korxona);
        pdfBlob = await RegistonPdf.generateBlob(n, j, l);
      } catch (_) { pdfBlob = null; }
    }

    const targetSecrets = state.role === 'user' ? effectiveUserSecrets() : effectiveSecrets();

    const r = await RegistonTelegram.sendReport(targetSecrets, n, j, l, excelBlob, excelName, pdfBlob, pdfName, state.customQuestions);
    if (r.ok) {
      state.tgStatus = 'ok';
      state.tgMessage = 'Byudjet va Excel (.xlsx) Telegramga muvaffaqiyatli tushdi! Kod: ' + l.kod;
      toast('Telegramga yuborildi!');
    } else {
      state.tgStatus = 'err';
      state.tgMessage = (state.role === 'user' ? 'Admin qutisiga saqlandi. Telegram ulanishi hali sozlanmagan: ' : 'Telegramga ketmadi: ') + r.sabab;
      toast('Saqlandi (Telegram: ' + r.sabab + ')');
    }
  } catch (err) {
    state.tgStatus = 'err';
    state.tgMessage = 'Xato: ' + err.message;
  }
  render();
}

function syncSecretsFromDom() {
  const t = document.getElementById('s-token');
  const c = document.getElementById('s-chat');
  const p = document.getElementById('s-proxy');
  const k = document.getElementById('s-access-key');
  const g = document.getElementById('s-gemini');
  const pdf = document.getElementById('s-pdf-too');
  if (!t || !c) return;
  state.secrets = {
    botToken: t.value.trim(),
    chatId: c.value.trim(),
    proxyUrl: p ? p.value.trim() : '',
    accessKey: k ? k.value.trim() : '',
    geminiKey: g ? g.value.trim() : '',
    sendPdfToo: pdf ? pdf.checked : false
  };
  if (state.secrets.proxyUrl) { state.userWorkerUrl = state.secrets.proxyUrl; saveState(); }
  RegistonSecurity.saveSecrets(state.secrets, state.sessionPin).catch(function () {});
}

function bindEvents() {
  document.querySelectorAll('[data-nav]').forEach(function (el) {
    el.addEventListener('click', function () {
      state.view = el.getAttribute('data-nav');
      state.tgStatus = null;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-auth-tab]').forEach(function (el) {
    el.addEventListener('click', function () {
      state.authMode = el.getAttribute('data-auth-tab');
      render();
    });
  });

  document.querySelectorAll('[data-reply-cmt]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      const id = btn.getAttribute('data-reply-cmt');
      const inp = document.getElementById('rep-' + id);
      const reply = inp ? inp.value.trim() : '';
      if (reply.length < 2) { toast('Javob matnini kiriting'); return; }
      const item = (state.comments || []).find(function (c) { return c.id === id; });
      const sess = RegistonAuth.getSession();
      const reviewer = sess ? (sess.firstName + ' ' + sess.lastName).trim() : (state.role === 'boss' ? 'Boss' : 'Admin');
      if (item) {
        item.reply = reply;
        item.repliedBy = reviewer;
        item.status = 'answered';
        item.repliedAt = new Date().toISOString();
        saveState();
      }
      const sec = effectiveSecrets();
      if (sec.proxyUrl) {
        let roleSec = state.sessionRoleSecret;
        if (!roleSec) {
          roleSec = prompt('Serverga javob yuborish uchun Admin/Boss parolini kiriting:') || '';
          if (roleSec) state.sessionRoleSecret = roleSec;
        }
        if (roleSec) {
          const rr = await RegistonTelegram.replyComment(sec, roleSec, { id: id, reply: reply, reviewer: reviewer });
          toast(rr.ok ? 'Javob serverga va Telegramga yuborildi!' : ('Lokal saqlandi (' + (rr.sabab || '') + ')'));
        } else {
          toast('Javob lokal saqlandi');
        }
      } else {
        toast('Javob saqlandi!');
      }
      render();
    });
  });

  // Auth form inputs
  const af = document.getElementById('a-fname');
  if (af) af.addEventListener('input', function () { state.authDraft.firstName = af.value; });
  const al = document.getElementById('a-lname');
  if (al) al.addEventListener('input', function () { state.authDraft.lastName = al.value; });
  const ap = document.getElementById('a-phone') || document.getElementById('l-phone');
  if (ap) ap.addEventListener('input', function () {
    let r = raqamlar(ap.value);
    if (r.length > 9 && r.startsWith('998')) r = r.slice(3);
    r = r.slice(0, 9);
    state.authDraft.phone = r;
    state.tgLinked = null;
    ap.value = telFormat(r);
    const tgBtn = document.getElementById('btn-tg-start');
    if (tgBtn) {
      tgBtn.href = 'https://t.me/' + (state.botUsername || 'antimoliyabot') + (r.length === 9 ? ('?start=reg_998' + r) : '');
    }
  });
  const apass = document.getElementById('a-pass') || document.getElementById('l-pass');
  if (apass) apass.addEventListener('input', function () { state.authDraft.password = apass.value; });
  const aotp = document.getElementById('a-otp');
  if (aotp) aotp.addEventListener('input', function () { state.authDraft.otpCode = aotp.value.trim(); });
  const asec = document.getElementById('a-role-sec');
  if (asec) asec.addEventListener('input', function () { state.authDraft.roleSecret = asec.value; });

  const aiSub = document.getElementById('ai-sub-pick');
  if (aiSub) aiSub.addEventListener('change', function () { state.aiSubIdx = Number(aiSub.value); state.aiReport = null; render(); });

  const wiS = document.getElementById('wi-students'), wiP = document.getElementById('wi-price'), wiC = document.getElementById('wi-cost');
  if (wiS && wiP && wiC) {
    const updateWi = function () {
      state.whatIf = { dStudents: Number(wiS.value), dPrice: Number(wiP.value), dCostPct: Number(wiC.value) };
      const stL = document.getElementById('wi-st-lbl'), prL = document.getElementById('wi-pr-lbl'), coL = document.getElementById('wi-co-lbl'), sumEl = document.getElementById('wi-summary');
      if (stL) stL.textContent = (state.whatIf.dStudents >= 0 ? '+' : '') + state.whatIf.dStudents + ' nafar';
      if (prL) prL.textContent = (state.whatIf.dPrice >= 0 ? '+' : '') + formatSon(state.whatIf.dPrice) + ' soʻm';
      if (coL) coL.textContent = '-' + state.whatIf.dCostPct + '%';
      const tgt = getAiTargetRec();
      const baseN = hisobla(tgt.javob, state.meyorlar, state.customItems);
      const sim = calcWhatIfMetrics(tgt.javob, baseN);
      if (sumEl) {
        sumEl.innerHTML =
          '<div style="background:var(--surface-alt);padding:12px;border-radius:14px;"><div class="kpi-lbl">Yangi tushum</div><div class="kpi-val" style="font-size:18px;">' + formatMlnSom(sim.newRev) + '</div><div class="kpi-sub">' + sim.newOq + ' nafar × ' + formatSon(sim.newTolov) + '</div></div>' +
          '<div style="background:var(--surface-alt);padding:12px;border-radius:14px;"><div class="kpi-lbl">Yangi sof foyda</div><div class="kpi-val" style="font-size:18px;">' + formatMlnSom(sim.newProfit) + '</div><div class="kpi-sub">Farq: ' + (sim.diffProfit >= 0 ? '+' : '') + formatMlnSom(sim.diffProfit) + '</div></div>' +
          '<div style="background:var(--surface-alt);padding:12px;border-radius:14px;"><div class="kpi-lbl">Yangi marja & Break-even</div><div class="kpi-val" style="font-size:18px;">' + (sim.newMargin !== null ? sim.newMargin.toFixed(1) + '%' : '—') + '</div><div class="kpi-sub">Zararsizlik: ' + sim.breakEven + ' oʻquvchi</div></div>';
      }
    };
    [wiS, wiP, wiC].forEach(function (el) { el.addEventListener('input', updateWi); });
  }

  document.querySelectorAll('[data-switch-role]').forEach(function (el) {
    el.addEventListener('click', async function () {
      const target = el.getAttribute('data-switch-role');
      if (target === state.role) return;
      if (target === 'user') {
        state.role = 'user';
        clearNonBossSecrets();
        const sess = RegistonAuth.getSession();
        state.view = (sess && sess.role === 'user') ? 'forma' : 'auth';
        state.unlocked = true;
        saveState();
        render();
        toast('Oddiy foydalanuvchi kabineti ochildi');
      } else if (target === 'admin') {
        state.role = 'admin';
        clearNonBossSecrets();
        const sess = RegistonAuth.getSession();
        if (RegistonSecurity.hasPin('admin')) {
          state.pendingRoleUnlock = 'admin';
          state.unlocked = false;
          state.pinBuffer = '';
          render();
        } else {
          state.unlocked = true;
          state.view = (sess && sess.role === 'admin') ? 'inbox' : 'auth';
          saveState();
          render();
          toast('Admin kabineti ochildi');
        }
      } else if (RegistonSecurity.hasPin(target)) {
        state.pendingRoleUnlock = target;
        state.unlocked = false;
        state.role = target;
        state.pinBuffer = '';
        render();
      } else {
        state.role = target;
        state.secrets = await RegistonSecurity.loadSecrets(null) || state.secrets;
        state.view = 'home';
        state.unlocked = true;
        saveState();
        render();
        toast('Boss kabineti ochildi');
      }
    });
  });

  document.querySelectorAll('[data-review-sub]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      const parts = btn.getAttribute('data-review-sub').split(':');
      const status = parts[0] === 'approved' ? 'approved' : 'revised';
      const idx = Number(parts[1]);
      const rec = state.submissions[idx];
      if (!rec) return;
      const note = prompt(status === 'approved' ? 'Tasdiqlash izohi (ixtiyoriy):' : 'Qaytarish sababini yozing:');
      if (note === null) return;
      const sess = RegistonAuth.getSession();
      const reviewer = sess ? (sess.firstName + ' ' + sess.lastName).trim() : (state.role === 'boss' ? 'Boss' : 'Admin');
      rec.reviewStatus = status;
      rec.reviewNote = note.trim();
      rec.reviewedBy = reviewer;
      saveState();
      const sec = effectiveSecrets();
      if (sec.proxyUrl && rec.lid && rec.lid.kod) {
        let roleSec = state.sessionRoleSecret;
        if (!roleSec) {
          roleSec = prompt('Serverga yozish uchun Admin/Boss parolini kiriting:') || '';
          if (roleSec) state.sessionRoleSecret = roleSec;
        }
        if (roleSec) {
          const rr = await RegistonTelegram.reviewSubmission(sec, roleSec, {
            kod: rec.lid.kod, status: status, note: rec.reviewNote, reviewer: reviewer
          });
          toast(rr.ok ? ('Serverda yangilandi: ' + status) : ('Lokal saqlandi (' + (rr.sabab || '') + ')'));
        }
      } else {
        toast(status === 'approved' ? 'Tasdiqlandi!' : 'Qayta koʻrishga qaytarildi!');
      }
      render();
    });
  });

  document.querySelectorAll('[data-reply-cmt]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      const id = btn.getAttribute('data-reply-cmt');
      const inp = document.getElementById('rep-' + id);
      const reply = inp ? inp.value.trim() : '';
      if (reply.length < 2) { toast('Javob matnini kiriting'); return; }
      const item = (state.comments || []).find(function (c) { return c.id === id; });
      const sess = RegistonAuth.getSession();
      const reviewer = sess ? (sess.firstName + ' ' + sess.lastName).trim() : (state.role === 'boss' ? 'Boss' : 'Admin');
      if (item) {
        item.reply = reply;
        item.repliedBy = reviewer;
        item.status = 'answered';
        item.repliedAt = new Date().toISOString();
        saveState();
      }
      const sec = effectiveSecrets();
      if (sec.proxyUrl) {
        let roleSec = state.sessionRoleSecret;
        if (!roleSec) {
          roleSec = prompt('Serverga javob yuborish uchun Admin/Boss parolini kiriting:') || '';
          if (roleSec) state.sessionRoleSecret = roleSec;
        }
        if (roleSec) {
          const rr = await RegistonTelegram.replyComment(sec, roleSec, { id: id, reply: reply, reviewer: reviewer });
          toast(rr.ok ? 'Javob serverga va Telegramga yuborildi!' : ('Lokal saqlandi (' + (rr.sabab || '') + ')'));
        } else {
          toast('Javob lokal saqlandi');
        }
      } else {
        toast('Javob saqlandi!');
      }
      render();
    });
  });
  document.querySelectorAll('[data-ai-sub]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.aiSubIdx = Number(btn.getAttribute('data-ai-sub'));
      state.aiReport = null;
      state.view = 'ai';
      render();
    });
  });

  document.querySelectorAll('[data-reply-cmt]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      const id = btn.getAttribute('data-reply-cmt');
      const inp = document.getElementById('rep-' + id);
      const reply = inp ? inp.value.trim() : '';
      if (reply.length < 2) { toast('Javob matnini kiriting'); return; }
      const item = (state.comments || []).find(function (c) { return c.id === id; });
      const sess = RegistonAuth.getSession();
      const reviewer = sess ? (sess.firstName + ' ' + sess.lastName).trim() : (state.role === 'boss' ? 'Boss' : 'Admin');
      if (item) {
        item.reply = reply;
        item.repliedBy = reviewer;
        item.status = 'answered';
        item.repliedAt = new Date().toISOString();
        saveState();
      }
      const sec = effectiveSecrets();
      if (sec.proxyUrl) {
        let roleSec = state.sessionRoleSecret;
        if (!roleSec) {
          roleSec = prompt('Serverga javob yuborish uchun Admin/Boss parolini kiriting:') || '';
          if (roleSec) state.sessionRoleSecret = roleSec;
        }
        if (roleSec) {
          const rr = await RegistonTelegram.replyComment(sec, roleSec, { id: id, reply: reply, reviewer: reviewer });
          toast(rr.ok ? 'Javob serverga va Telegramga yuborildi!' : ('Lokal saqlandi (' + (rr.sabab || '') + ')'));
        } else {
          toast('Javob lokal saqlandi');
        }
      } else {
        toast('Javob saqlandi!');
      }
      render();
    });
  });

  document.querySelectorAll('[data-download-sub-pdf]').forEach(function (el) {
    el.addEventListener('click', function () {
      const rec = state.submissions[Number(el.getAttribute('data-download-sub-pdf'))];
      if (rec) handleDownloadPdf(rec);
    });
  });
  document.querySelectorAll('[data-download-sub-xlsx]').forEach(function (el) {
    el.addEventListener('click', function () {
      const rec = state.submissions[Number(el.getAttribute('data-download-sub-xlsx'))];
      if (rec) handleDownloadExcel(rec);
    });
  });

  document.querySelectorAll('[data-open-archive]').forEach(function (el) {
    el.addEventListener('click', function () {
      const rec = state.archive[Number(el.getAttribute('data-open-archive'))];
      if (!rec) return;
      state.javob = Object.assign({}, rec.javob);
      state.lid = Object.assign({}, rec.lid);
      state.view = 'result';
      render();
    });
  });

  document.querySelectorAll('[data-reply-cmt]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      const id = btn.getAttribute('data-reply-cmt');
      const inp = document.getElementById('rep-' + id);
      const reply = inp ? inp.value.trim() : '';
      if (reply.length < 2) { toast('Javob matnini kiriting'); return; }
      const item = (state.comments || []).find(function (c) { return c.id === id; });
      const sess = RegistonAuth.getSession();
      const reviewer = sess ? (sess.firstName + ' ' + sess.lastName).trim() : (state.role === 'boss' ? 'Boss' : 'Admin');
      if (item) {
        item.reply = reply;
        item.repliedBy = reviewer;
        item.status = 'answered';
        item.repliedAt = new Date().toISOString();
        saveState();
      }
      const sec = effectiveSecrets();
      if (sec.proxyUrl) {
        let roleSec = state.sessionRoleSecret;
        if (!roleSec) {
          roleSec = prompt('Serverga javob yuborish uchun Admin/Boss parolini kiriting:') || '';
          if (roleSec) state.sessionRoleSecret = roleSec;
        }
        if (roleSec) {
          const rr = await RegistonTelegram.replyComment(sec, roleSec, { id: id, reply: reply, reviewer: reviewer });
          toast(rr.ok ? 'Javob serverga va Telegramga yuborildi!' : ('Lokal saqlandi (' + (rr.sabab || '') + ')'));
        } else {
          toast('Javob lokal saqlandi');
        }
      } else {
        toast('Javob saqlandi!');
      }
      render();
    });
  });
  document.querySelectorAll('[data-del-archive]').forEach(function (el) {
    el.addEventListener('click', function () {
      state.archive.splice(Number(el.getAttribute('data-del-archive')), 1);
      saveState();
      render();
      toast('Arxivdan oʻchirildi');
    });
  });

  const fk = document.getElementById('f-korxona');
  if (fk) fk.addEventListener('input', function () { curLid().korxona = fk.value; saveState(); });
  const fp = document.getElementById('f-filial-input');
  if (fp) {
    fp.addEventListener('input', function () { curLid().filial = fp.value; saveState(); });
    fp.addEventListener('change', function () { curLid().filial = fp.value; saveState(); });
  }
  const fi = document.getElementById('f-ism');
  if (fi) fi.addEventListener('input', function () { curLid().ism = fi.value; saveState(); });
  const ft = document.getElementById('f-tel');
  if (ft) ft.addEventListener('input', function () {
    let r = raqamlar(ft.value);
    if (r.length > 9 && r.startsWith('998')) r = r.slice(3);
    r = r.slice(0, 9);
    curLid().tel = r;
    ft.value = telFormat(r);
    saveState();
  });

  ['s-token', 's-chat', 's-proxy', 's-access-key', 's-gemini', 's-pdf-too'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', syncSecretsFromDom);
  });

  const aiQ = document.getElementById('ai-q');
  if (aiQ) aiQ.addEventListener('input', function () { state.aiQuestion = aiQ.value; });
  document.querySelectorAll('[data-ai-preset]').forEach(function (el) {
    el.addEventListener('click', function () {
      state.aiQuestion = el.getAttribute('data-ai-preset');
      const box = document.getElementById('ai-q');
      if (box) box.value = state.aiQuestion;
    });
  });

  const selOy = document.getElementById('sel-oy');
  if (selOy) selOy.addEventListener('change', function () { curJavob().oy = selOy.value; saveState(); });

  document.querySelectorAll('[data-num]').forEach(function (inp) {
    inp.addEventListener('input', function () {
      const id = inp.getAttribute('data-num');
      const old = inp.value;
      const caret = inp.selectionStart === null ? old.length : inp.selectionStart;
      const digitsBefore = raqamlar(old.slice(0, caret)).length;
      const isCount = id === 'oquvchilar' || id === 'yangiOquvchilar' || id === 'grantSoni' || id === 'chegirmaSoni';
      const r = raqamlar(old).replace(/^0+(?=\d)/, '').slice(0, isCount ? 6 : 12);
      const formatted = r === '' ? '' : formatSon(Number(r));
      curJavob()[id] = r === '' ? 0 : Number(r);
      if (id === 'chegirmaSoni') { curJavob().chegirmaSumma = 0; curJavob().chegirmaIzoh = ''; }
      inp.value = formatted;
      if (document.activeElement === inp) {
        let i = 0, cnt = 0;
        while (i < formatted.length && cnt < digitsBefore) { if (/\d/.test(formatted[i])) cnt++; i++; }
        try { inp.setSelectionRange(i, i); } catch (_) {}
      }
      saveState();
      updateLiveIndicators();
    });
  });

  document.querySelectorAll('[data-num-pct]').forEach(function (inp) {
    inp.addEventListener('input', function () {
      const id = inp.getAttribute('data-num-pct');
      let val = Number(inp.value);
      if (!Number.isFinite(val) || val < 0) val = 0;
      if (val > 100) val = 100;
      curJavob()[id] = val;
      if (id === 'chegirmaFoiz') { curJavob().chegirmaSumma = 0; curJavob().chegirmaIzoh = ''; }
      saveState();
      updateLiveIndicators();
    });
  });

  const inpGln = document.getElementById('inp-grantLoyihaNom');
  if (inpGln) {
    inpGln.addEventListener('input', function () {
      curJavob().grantLoyihaNom = inpGln.value.slice(0, 60);
      saveState();
      updateLiveIndicators();
    });
  }
  const inpGf = document.getElementById('inp-grantFan');
  if (inpGf) {
    inpGf.addEventListener('input', function () {
      curJavob().grantFan = inpGf.value.slice(0, 50);
      saveState();
      updateLiveIndicators();
    });
  }
  const inpGfz = document.getElementById('inp-grantFoiz');
  if (inpGfz) {
    inpGfz.addEventListener('change', function () {
      curJavob().grantFoiz = Number(inpGfz.value);
      saveState();
      updateLiveIndicators();
    });
  }
  const inpGm = document.getElementById('inp-grantMuddatOy');
  if (inpGm) {
    inpGm.addEventListener('change', function () {
      curJavob().grantMuddatOy = Number(inpGm.value);
      saveState();
      updateLiveIndicators();
    });
  }

  document.querySelectorAll('[data-cq]').forEach(function (inp) {
    inp.addEventListener('input', function () {
      const j = curJavob();
      if (!j.customAnswers) j.customAnswers = {};
      j.customAnswers[inp.getAttribute('data-cq')] = inp.value;
      saveState();
    });
  });

  document.querySelectorAll('input[type="radio"]').forEach(function (r) {
    r.addEventListener('change', function () {
      curJavob()[r.name] = r.value;
      saveState();
      document.querySelectorAll('.choice-card').forEach(function (c) {
        const i = c.querySelector('input');
        c.classList.toggle('selected', i && i.checked);
      });
      const kw = document.getElementById('katta-wrap');
      if (kw) kw.classList.toggle('hidden', curJavob()[r.name] !== 'ha');
    });
  });

  const ki = document.getElementById('katta-izoh');
  if (ki) ki.addEventListener('input', function () { curJavob().katta_izoh = ki.value; saveState(); });

  document.querySelectorAll('[data-action]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      const act = btn.getAttribute('data-action');
      const steps = getWizardSteps(state.customQuestions);
      const wk = steps[state.step];
      const j = curJavob();
      const l = curLid();

      if (act === 'check-tg-link') {
        const d = state.authDraft;
        const targetSec = effectiveUserSecrets();
        if (!targetSec.proxyUrl) { toast('Server ulanganda avtomatik tekshiriladi'); return; }
        const chk = await RegistonTelegram.checkTgLink(targetSec, d.phone, d.tgChatId);
        state.tgLinked = !!(chk && chk.ok && chk.data && chk.data.linked);
        render();
        toast(state.tgLinked ? 'Telegramingiz ulandi — kod olishingiz mumkin!' : 'Hali /start bosilmagan — yuqoridagi tugma orqali botga kiring.');
      } else if (act === 'send-otp') {
        const err = document.getElementById('auth-err');
        const d = state.authDraft;
        const authRole = state.role === 'admin' ? 'admin' : 'user';
        if (d.firstName.trim().length < 2 || d.lastName.trim().length < 2) { err.textContent = 'Ism va familiyangizni kiriting.'; err.classList.remove('hidden'); return; }
        if (d.phone.length !== 9) { err.textContent = 'Telefon raqamni 9 xona kiriting.'; err.classList.remove('hidden'); return; }
        if (d.password.length < 4) { err.textContent = 'Kamida 4 belgili parol kiriting.'; err.classList.remove('hidden'); return; }
        if (authRole === 'admin') {
          const v = await RegistonTelegram.verifyRoleAuth(effectiveSecrets(), 'admin', d.roleSecret || '');
          if (!v.ok) { err.textContent = v.sabab || 'Admin ruxsat kodi notoʻgʻri.'; err.classList.remove('hidden'); return; }
          if (d.roleSecret) state.sessionRoleSecret = d.roleSecret;
        }
        err.classList.add('hidden');
        const targetSec = effectiveUserSecrets();
        if (targetSec.proxyUrl) {
          const chk = await RegistonTelegram.checkTgLink(targetSec, d.phone, d.tgChatId);
          if (chk && chk.ok && chk.data) {
            state.tgLinked = !!chk.data.linked;
            if (!chk.data.linked && !d.tgChatId) {
              err.textContent = 'Avval yuqoridagi «@antimoliyabot ga /start bosish» tugmasini bosib Telegramda Start bosing — shunda 6 xonali kod oʻzingizga boradi!';
              err.classList.remove('hidden');
              return;
            }
          }
        }
        const r = await RegistonAuth.sendOtp({ firstName: d.firstName, lastName: d.lastName, phone: d.phone, tgChatId: d.tgChatId, role: authRole }, targetSec);
        if (r.ok) {
          state.otpSent = true;
          state.otpStatus = r.message;
          render();
          toast('Tasdiqlash kodi yuborildi!');
        } else {
          err.textContent = r.sabab;
          err.classList.remove('hidden');
        }
      } else if (act === 'verify-register') {
        const err = document.getElementById('auth-err');
        const d = state.authDraft;
        const authRole = state.role === 'admin' ? 'admin' : 'user';
        const targetSec = effectiveUserSecrets();
        const chk = await RegistonAuth.verifyOtp(d.otpCode, targetSec);
        if (!chk.ok) { err.textContent = chk.sabab; err.classList.remove('hidden'); return; }
        try {
          const u = await RegistonAuth.registerUser({
            firstName: d.firstName, lastName: d.lastName, phone: d.phone, password: d.password, tgChatId: d.tgChatId, role: authRole
          });
          if (authRole === 'user') {
            state.userLid.ism = (u.firstName + ' ' + u.lastName).trim();
            state.userLid.tel = u.phone;
            state.view = 'forma';
          } else {
            state.view = 'inbox';
          }
          state.otpSent = false;
          saveState();
          render();
          toast('Xush kelibsiz, ' + u.firstName + '!');
        } catch (e) {
          err.textContent = e.message;
          err.classList.remove('hidden');
        }
      } else if (act === 'login-user') {
        const err = document.getElementById('auth-err');
        const d = state.authDraft;
        const authRole = state.role === 'admin' ? 'admin' : 'user';
        if (authRole === 'admin' && d.roleSecret) {
          const v = await RegistonTelegram.verifyRoleAuth(effectiveSecrets(), 'admin', d.roleSecret);
          if (!v.ok) { err.textContent = v.sabab || 'Admin ruxsat kodi notoʻgʻri.'; err.classList.remove('hidden'); return; }
          state.sessionRoleSecret = d.roleSecret;
        }
        const r = await RegistonAuth.loginWithPassword(d.phone, d.password, authRole);
        if (!r.ok) { err.textContent = r.sabab; err.classList.remove('hidden'); return; }
        if (authRole === 'user') {
          state.userLid.ism = (r.user.firstName + ' ' + r.user.lastName).trim();
          state.userLid.tel = r.user.phone;
          state.view = 'forma';
        } else {
          state.view = 'inbox';
        }
        saveState();
        render();
        toast('Xush kelibsiz, ' + r.user.firstName + '!');
      } else if (act === 'logout-user') {
        RegistonAuth.logout();
        state.sessionRoleSecret = '';
        state.view = 'auth';
        state.otpSent = false;
        render();
        toast('Tizimdan chiqildi');
      } else if (act === 'start-new') {
        setCurJavob(defaultJavob(state.role === 'user'));
        l.kod = '';
        l.yangilangan = false;
        if (state.role === 'user') {
          const sess = RegistonAuth.getSession();
          l.korxona = '';
          l.filial = '';
          l.ism = sess ? (sess.firstName + ' ' + sess.lastName).trim() : '';
          l.tel = sess ? sess.phone : '';
        }
        state.step = 0;
        state.view = 'forma';
        saveState();
        render();
      } else if (act === 'copy-user-link') {
        const link = buildUserShareLink();
        try { await navigator.clipboard.writeText(link); toast('Oddiy kirish linki nusxalandi!'); }
        catch (_) { toast('Linkni qoʻlda nusxalang'); }
      } else if (act === 'forma-next') {
        const err = document.getElementById('forma-err');
        if (!l.korxona || l.korxona.trim().length < 2) { err.textContent = 'Korxona yoki tashkilot nomini kiriting.'; err.classList.remove('hidden'); return; }
        if (l.ism.trim().length < 2) { err.textContent = 'Ismingizni kiriting.'; err.classList.remove('hidden'); return; }
        if (l.tel.length !== 9) { err.textContent = 'Telefon raqamni 9 xona kiriting.'; err.classList.remove('hidden'); return; }
        l.korxona = l.korxona.trim();
        l.filial = (l.filial || '').trim();
        if (l.filial && state.branches.indexOf(l.filial) === -1) state.branches.push(l.filial);
        state.step = 0;
        state.view = 'wizard';
        saveState();
        render();
      } else if (act === 'wiz-prev') {
        if (state.step > 0) { state.step--; render(); }
        else { state.view = 'forma'; render(); }
      } else if (act === 'wiz-next') {
        if (state.step < steps.length - 1) { state.step++; render(); }
        else {
          await ensureMetaCodes();
          state.view = 'result';
          state.tgStatus = null;
          render();
        }
      } else if (act === 'pull-dangara') {
        if (state.role !== 'boss') return;
        const roleSec = state.sessionRoleSecret || prompt('Cloudflare BOSS_PASSWORD parolini kiriting:');
        if (!roleSec) return;
        toast('Dangʻara maʼlumotlari tekshirilmoqda…');
        const r = await RegistonTelegram.fetchDangaraSnapshot(effectiveSecrets(), roleSec);
        if (!r.ok) {
          if (r.sabab && r.sabab.indexOf('noto') !== -1) state.sessionRoleSecret = '';
          toast('Xato: ' + (r.sabab || 'Server javob bermadi'));
          return;
        }
        state.sessionRoleSecret = roleSec;
        const snap = r.data && r.data.snapshot;
        if (!snap) {
          toast('Dangʻara EduTizim bazasi hali sinxronlanmagan — Antigravity’da EduTizimni qayta ulab sinxronlang yoki qoʻlda kiriting.');
          return;
        }
        if (snap.oquvchilar > 0) curJavob().oquvchilar = snap.oquvchilar;
        if (snap.tolov > 0) curJavob().tolov = snap.tolov;
        if (snap.chegirmaSoni > 0) curJavob().chegirmaSoni = snap.chegirmaSoni;
        if (snap.chegirmaFoiz > 0) curJavob().chegirmaFoiz = snap.chegirmaFoiz;
        if (snap.chegirmaSumma > 0) curJavob().chegirmaSumma = snap.chegirmaSumma;
        if (snap.bonusSumma > 0 || snap.priceDiffSumma > 0) {
          curJavob().chegirmaIzoh = 'Bonus ' + (snap.bonusSoni || 0) + ' ta: ' + formatMlnSom(snap.bonusSumma || 0) + ' + Chegirma ' + (snap.priceDiffSoni || 0) + ' ta: ' + formatMlnSom(snap.priceDiffSumma || 0);
        } else {
          curJavob().chegirmaIzoh = '';
        }
        if (!curLid().filial) curLid().filial = "Dang'ara filiali";
        if (!curLid().korxona) curLid().korxona = 'Registon';
        saveState();
        render();
        const calcNow = hisobla(curJavob(), state.meyorlar, state.customItems);
        toast('Yuklandi: ' + (snap.oquvchilar || 0) + ' aktiv · Chegirma+bonus (' + (snap.chegirmaSoni || 0) + ' nafar): -' + formatSon(calcNow.chegirmaSumma) + ' soʻm!');
      } else if (act === 'copy-prev-grants') {
        const prev = findPrevGrantRec();
        if (!prev) { toast('Oʻtgan oylarda grant/chegirma yozuvi topilmadi.'); return; }
        const pj = prev.javob;
        ['grantLoyihaNom', 'grantFan', 'grantSoni', 'grantNarx', 'grantFoiz', 'grantMuddatOy', 'grantUstozFoiz'].forEach(function (k) {
          if (pj[k] !== undefined && pj[k] !== '') curJavob()[k] = pj[k];
        });
        saveState();
        render();
        toast(oyNomi(pj.oy) + ' dan grant loyihasi (' + (pj.grantSoni || 0) + ' nafar) koʻchirildi!');
      } else if (act === 'zero-group' && wk && wk.tur === 'guruh') {
        getActiveModdalar(state.customItems).filter(function (m) { return m.ekran === wk.ekran; }).forEach(function (m) { j[m.id] = 0; });
        saveState();
        render();
        toast('Bu guruh 0 ga tenglandi');
      } else if (act === 'download-excel') {
        await handleDownloadExcel();
      } else if (act === 'download-pdf') {
        await handleDownloadPdf();
      } else if (act === 'send-telegram') {
        await handleSendTelegram();
      } else if (act === 'run-ai' || act === 'ask-ai') {
        state.aiLoading = true;
        render();
        const tgt = getAiTargetRec();
        if (tgt.javob) tgt.javob.usedAi = true;
        const calc = hisobla(tgt.javob, state.meyorlar, state.customItems);
        const sec = effectiveSecrets();
        state.aiReport = await RegistonAI.analyze(calc, tgt.javob, tgt.lid, sec, act === 'ask-ai' ? state.aiQuestion : '');
        state.aiLoading = false;
        saveState();
        if (act === 'run-ai') state.view = 'ai';
        render();
        toast('AI tahlil tayyor! (+10 Coin faollik)');
      } else if (act === 'refresh-leaderboard') {
        const r = await RegistonTelegram.fetchLeaderboard(effectiveUserSecrets());
        if (r.ok && Array.isArray(r.data && r.data.leaderboard)) {
          state.serverLeaderboard = r.data.leaderboard;
          render();
          toast('Reyting serverdan yangilandi!');
        } else {
          toast('Lokal reyting koʻrsatilmoqda');
        }
      } else if (act === 'send-comment') {
        const textEl = document.getElementById('cmt-text');
        const authEl = document.getElementById('cmt-author');
        const locEl = document.getElementById('cmt-loc');
        const stEl = document.getElementById('cmt-status');
        const text = textEl ? textEl.value.trim() : '';
        if (text.length < 2) {
          if (stEl) { stEl.className = 'live-banner warn'; stEl.textContent = 'Kamida 2 ta belgi yozing.'; stEl.classList.remove('hidden'); }
          return;
        }
        const sess = RegistonAuth.getSession();
        const author = (authEl && authEl.value.trim()) || (sess ? (sess.firstName + ' ' + sess.lastName).trim() : (l.ism || 'Xodim'));
        const phone = (sess && sess.phone) || l.tel || '';
        const locRaw = (locEl && locEl.value.trim()) || '';
        const authorKey = String(phone).replace(/\D/g, '').slice(-9) || author.toLowerCase();
        const sec = effectiveUserSecrets();
        const payload = {
          author: author,
          phone: phone,
          korxona: l.korxona || '',
          filial: l.filial || locRaw,
          role: state.role,
          text: text
        };
        let savedItem = {
          id: 'cmt_' + Date.now().toString(36),
          author: author,
          korxona: payload.korxona,
          filial: payload.filial,
          authorKey: authorKey,
          role: state.role,
          text: text,
          status: 'open',
          reply: '',
          repliedBy: '',
          createdAt: new Date().toISOString()
        };
        let serverMsg = 'Murojaat lokal saqlandi.';
        if (sec && sec.proxyUrl) {
          const r = await RegistonTelegram.sendComment(sec, payload);
          if (r.ok && r.data && r.data.comment) {
            savedItem = Object.assign(savedItem, r.data.comment, { authorKey: authorKey });
            serverMsg = 'Murojaat Admin, Boss va Telegramga yuborildi!';
          } else {
            serverMsg = 'Serverga ulanib boʻlmadi (' + (r.sabab || 'Aloqa xatosi') + '), lekin lokal saqlandi.';
          }
        }
        state.comments.unshift(savedItem);
        saveState();
        render();
        toast(serverMsg);
      } else if (act === 'sync-comments') {
        const roleSec = state.sessionRoleSecret || prompt('Server Admin/Boss parolini kiriting:') || '';
        if (roleSec) state.sessionRoleSecret = roleSec;
        const r = await RegistonTelegram.fetchComments(effectiveSecrets(), roleSec);
        if (r.ok && r.data && Array.isArray(r.data.comments)) {
          state.comments = r.data.comments;
          saveState();
          render();
          toast('Murojaatlar yangilandi: ' + state.comments.length + ' ta');
        } else {
          toast('Xato: ' + (r.sabab || 'Server javob bermadi'));
        }
      } else if (act === 'sync-my-comments') {
        const sess = RegistonAuth.getSession();
        const myKey = String((sess && sess.phone) || l.tel || '').replace(/\D/g, '').slice(-9) || String(l.ism || '').trim().toLowerCase();
        const r = await RegistonTelegram.fetchMyComments(effectiveUserSecrets(), myKey);
        if (r.ok && r.data && Array.isArray(r.data.comments)) {
          const byId = {};
          state.comments.forEach(function (c) { byId[c.id] = c; });
          r.data.comments.forEach(function (c) { byId[c.id] = Object.assign(c, { authorKey: myKey }); });
          state.comments = Object.values(byId).sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
          saveState();
          render();
          toast('Javoblar yangilandi!');
        } else {
          toast('Serverga ulanib boʻlmadi');
        }
      } else if (act === 'save-personal-profile') {
        const pfn = document.getElementById('p-fname'), pln = document.getElementById('p-lname');
        const pps = document.getElementById('p-pos'), pk = document.getElementById('p-korxona');
        const pf = document.getElementById('p-filial'), pb = document.getElementById('p-bio');
        const upd = {
          firstName: pfn ? pfn.value : '',
          lastName: pln ? pln.value : '',
          position: pps ? pps.value : '',
          korxona: pk ? pk.value : '',
          filial: pf ? pf.value : '',
          bio: pb ? pb.value : ''
        };
        if (state.role === 'boss') {
          RegistonAuth.saveBossProfile(upd);
          if (upd.korxona) state.lid.korxona = upd.korxona;
          if (upd.filial) state.lid.filial = upd.filial;
          if (upd.firstName || upd.lastName) state.lid.ism = (upd.firstName + ' ' + upd.lastName).trim();
        } else {
          RegistonAuth.updateProfile(upd);
          if (state.role === 'user') {
            if (upd.firstName || upd.lastName) state.userLid.ism = (upd.firstName + ' ' + upd.lastName).trim();
            if (upd.korxona) state.userLid.korxona = upd.korxona;
            if (upd.filial) state.userLid.filial = upd.filial;
          }
        }
        saveState();
        render();
        toast('Shaxsiy profil saqlandi!');
      } else if (act === 'save-rewards') {
        document.querySelectorAll('[data-reward]').forEach(function (inp) {
          state.coinRewards[Number(inp.getAttribute('data-reward'))] = inp.value.trim();
        });
        saveState();
        toast('Coin mukofotlari saqlandi!');
      } else if (act === 'sync-submissions') {
        const roleSec = state.sessionRoleSecret || prompt('Server Admin/Boss parolini kiriting:') || '';
        if (roleSec) state.sessionRoleSecret = roleSec;
        const r = await RegistonTelegram.fetchSubmissions(effectiveSecrets(), roleSec);
        if (r.ok && r.data && Array.isArray(r.data.submissions)) {
          state.submissions = r.data.submissions;
          saveState();
          render();
          toast('Serverdan yangilandi: ' + state.submissions.length + ' ta hisobot');
        } else {
          toast('Xato: ' + (r.sabab || 'Server javob bermadi'));
        }
      } else if (act === 'save-archive') {
        await ensureMetaCodes();
        state.archive.push({
          savedAt: hozirVaqt(),
          javob: JSON.parse(JSON.stringify(j)),
          lid: JSON.parse(JSON.stringify(l)),
          meyorlar: Object.assign({}, state.meyorlar),
          customItems: JSON.parse(JSON.stringify(state.customItems))
        });
        saveState();
        toast('Arxivga saqlandi!');
      } else if (act === 'export-archive-excel' || act === 'export-submissions-excel') {
        try {
          const src = act === 'export-submissions-excel' ? state.submissions : state.archive;
          const blob = await RegistonExcel.generateArchiveBlob(src);
          RegistonExcel.downloadBlob(blob, 'Registon_Byudjet_' + bugun() + '.xlsx');
          toast('Umumiy Excel yuklandi!');
        } catch (e) { toast('Xato: ' + e.message); }
      } else if (act === 'export-json') {
        const blob = new Blob([JSON.stringify({ schemaVersion: SCHEMA_VERSION, archive: state.archive, submissions: state.submissions, branches: state.branches, meyorlar: state.meyorlar, customItems: state.customItems, customQuestions: state.customQuestions }, null, 2)], { type: 'application/json' });
        RegistonExcel.downloadBlob(blob, 'Registon_Byudjet_Backup_' + bugun() + '.json');
        toast('Backup JSON yuklandi!');
      } else if (act === 'save-secrets') {
        syncSecretsFromDom();
        await RegistonSecurity.saveSecrets(state.secrets, state.sessionPin);
        toast('Bot sozlamalari saqlandi!');
        render();
      } else if (act === 'detect-chat') {
        syncSecretsFromDom();
        const tok = document.getElementById('s-token').value.trim();
        const out = document.getElementById('bot-test-res');
        out.className = 'live-banner';
        out.textContent = 'Telegram chatlar qidirilmoqda…';
        out.classList.remove('hidden');
        const r = await RegistonTelegram.detectChats(tok);
        if (r.ok && r.chats.length) {
          document.getElementById('s-chat').value = r.chats[0].id;
          syncSecretsFromDom();
          out.className = 'live-banner ok';
          out.textContent = 'Topildi: ' + r.chats.map(function (c) { return c.title + ' (' + c.type + ': ' + c.id + ')'; }).join(' | ');
        } else {
          out.className = 'live-banner warn';
          out.textContent = r.sabab;
        }
      } else if (act === 'test-bot') {
        syncSecretsFromDom();
        const out = document.getElementById('bot-test-res');
        out.className = 'live-banner';
        out.textContent = 'Telegramga sinov xabari yuborilmoqda…';
        out.classList.remove('hidden');
        const r = await RegistonTelegram.testConnection(effectiveSecrets());
        out.className = 'live-banner ' + (r.ok ? 'ok' : 'warn');
        out.textContent = r.ok ? (r.message || 'Ulandi!') : r.sabab;
      } else if (act === 'set-pin') {
        const val = document.getElementById('s-pin').value.trim();
        try { await RegistonSecurity.setupPin(val, state.secrets, 'boss'); state.sessionPin = val; toast('Boss PIN-kodi saqlandi!'); render(); }
        catch (e) { toast(e.message); }
      } else if (act === 'disable-pin') {
        RegistonSecurity.disablePin(state.secrets, 'boss');
        state.sessionPin = null;
        toast('Boss PIN oʻchirildi');
        render();
      } else if (act === 'set-admin-pin') {
        const val = document.getElementById('s-admin-pin').value.trim();
        try { await RegistonSecurity.setupPin(val, null, 'admin'); toast('Admin PIN-kodi saqlandi!'); render(); }
        catch (e) { toast(e.message); }
      } else if (act === 'disable-admin-pin') {
        RegistonSecurity.disablePin(null, 'admin');
        toast('Admin PIN oʻchirildi');
        render();
      } else if (act === 'add-branch') {
        const nb = document.getElementById('new-branch').value.trim();
        if (nb.length >= 3 && state.branches.indexOf(nb) === -1) {
          state.branches.push(nb);
          saveState();
          render();
          toast('Filial qoʻshildi: ' + nb);
        }
      } else if (act === 'add-custom-item') {
        const nm = document.getElementById('new-item-name').value.trim();
        const grpEl = document.getElementById('new-item-group');
        const grpId = grpEl ? grpEl.value : 'boshqa';
        const ekranMap = { ishhaqi: 4, bonus: 6, bino: 7, aloqa: 8, ofis: 9, marketing: 10, tamir: 11, boshqa: 12 };
        if (nm.length >= 2) {
          state.customItems.push({ id: 'custom_' + Date.now().toString(36), nom: nm, guruh: grpId, ekran: ekranMap[grpId] || 12, izoh: 'Qoʻshimcha modda' });
          saveState();
          render();
          toast('Modda qoʻshildi: ' + nm);
        }
      } else if (act === 'add-custom-q') {
        const ql = document.getElementById('new-q-label').value.trim();
        if (ql.length >= 3) {
          state.customQuestions.push({ id: 'q_' + Date.now().toString(36), label: ql, type: 'text' });
          saveState();
          render();
          toast('Savol qoʻshildi: ' + ql);
        }
      } else if (act === 'save-meyor') {
        document.querySelectorAll('[data-meyor]').forEach(function (inp) {
          const val = Number(inp.value);
          const key = inp.getAttribute('data-meyor');
          const minV = key === 'marjaQizil' ? 0 : 1;
          if (val >= minV && val <= 90) state.meyorlar[key] = val;
        });
        saveState();
        toast('Meʼyorlar yangilandi!');
      } else if (act === 'sync-config-server') {
        document.querySelectorAll('[data-meyor]').forEach(function (inp) {
          const val = Number(inp.value);
          const key = inp.getAttribute('data-meyor');
          const minV = key === 'marjaQizil' ? 0 : 1;
          if (val >= minV && val <= 90) state.meyorlar[key] = val;
        });
        saveState();
        const roleSec = prompt('Cloudflare BOSS_PASSWORD parolini kiriting:');
        if (!roleSec) return;
        const r = await RegistonTelegram.saveGlobalConfig(effectiveSecrets(), roleSec, {
          meyorlar: state.meyorlar,
          customItems: state.customItems,
          customQuestions: state.customQuestions,
          branches: state.branches,
          coinRewards: state.coinRewards
        });
        toast(r.ok ? 'Hamma telefonlarga saqlandi!' : ('Xato: ' + r.sabab));
      } else if (act === 'setup-webhook') {
        if (typeof syncSecretsFromDom === 'function') syncSecretsFromDom();
        const roleSec = (prompt('Cloudflare BOSS_PASSWORD parolini kiriting:') || '').trim();
        if (!roleSec) return;
        const out = document.getElementById('bot-test-res');
        out.className = 'live-banner';
        out.textContent = 'Telegram Webhook ulanmoqda…';
        out.classList.remove('hidden');
        const r = await RegistonTelegram.setupWebhook(effectiveSecrets(), roleSec);
        out.className = 'live-banner ' + (r.ok ? 'ok' : 'warn');
        out.textContent = r.ok ? (r.message + ' (' + r.webhookUrl + ')') : r.sabab;
      }
    });
  });

  document.querySelectorAll('[data-del-item]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.customItems.splice(Number(btn.getAttribute('data-del-item')), 1);
      saveState();
      render();
      toast('Modda oʻchirildi');
    });
  });
  document.querySelectorAll('[data-del-q]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.customQuestions.splice(Number(btn.getAttribute('data-del-q')), 1);
      saveState();
      render();
      toast('Savol oʻchirildi');
    });
  });

  const avFile = document.getElementById('prof-avatar-file');
  if (avFile) {
    avFile.addEventListener('change', async function () {
      const f = avFile.files && avFile.files[0];
      if (!f) return;
      try {
        const dataUrl = await compressAvatarFile(f);
        if (state.role === 'boss') RegistonAuth.saveBossProfile({ avatar: dataUrl });
        else RegistonAuth.updateProfile({ avatar: dataUrl });
        render();
        toast('Profil rasmi yangilandi!');
      } catch (e) { toast(e.message); }
    });
  }

  const eduFile = document.getElementById('inp-edutizim-file');
  if (eduFile) {
    eduFile.addEventListener('change', async function () {
      const f = eduFile.files && eduFile.files[0];
      if (!f) return;
      try {
        const rows = [];
        if (f.name.toLowerCase().endsWith('.csv')) {
          const txt = await f.text();
          txt.split(/\r?\n/).forEach(function (line) {
            if (!line.trim()) return;
            rows.push(line.split(/[;,]/).map(function (c) { return c.replace(/^"|"$/g, '').trim(); }));
          });
        } else if (typeof ExcelJS !== 'undefined') {
          const wb = new ExcelJS.Workbook();
          await wb.xlsx.load(await f.arrayBuffer());
          const ws = wb.worksheets[0];
          if (ws) {
            ws.eachRow(function (r) {
              rows.push((r.values || []).slice(1).map(function (v) { return (v && v.result !== undefined) ? v.result : v; }));
            });
          }
        }
        if (rows.length < 2) { toast('Fayl boʻsh yoki jadval topilmadi.'); return; }
        const head = rows[0].map(function (h) { return String(h || '').toLowerCase(); });
        const findCol = function (keys) {
          return head.findIndex(function (h) { return keys.some(function (k) { return h.indexOf(k) !== -1; }); });
        };
        const cPrice = findCol(['narx', 'toʻlov', 'tolov', 'price', 'kurs', 'summa', 'tariff']);
        const cDisc = findCol(['chegirma', 'discount', 'farq', 'skidka']);
        const cPay = findCol(['paid', 'toʻlagan', 'tolagan', 'fakt', 'amount']);

        let totalStudents = 0, discCount = 0, discSum = 0, priceSum = 0, priceCnt = 0;
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          const nonEmpty = row.filter(function (v) { return String(v || '').trim() !== ''; });
          if (nonEmpty.length < 2) continue;
          const rowTxt = row.join(' ').toLowerCase();
          if (rowTxt.indexOf('jami') !== -1 || rowTxt.indexOf('total') !== -1) continue;
          totalStudents++;
          const num = function (idx) {
            if (idx < 0) return 0;
            const n = Number(String(row[idx] || '').replace(/[^\d.-]/g, ''));
            return Number.isFinite(n) && n > 0 ? n : 0;
          };
          const pr = num(cPrice);
          const dc = num(cDisc);
          const py = num(cPay);
          if (pr > 0) { priceSum += pr; priceCnt++; }
          else if (py > 0) { priceSum += py; priceCnt++; }
          if (dc > 0) { discCount++; discSum += dc; }
          else if (pr > 0 && py > 0 && py < pr) { discCount++; discSum += (pr - py); }
        }
        if (totalStudents > 0) {
          curJavob().oquvchilar = totalStudents;
          if (priceCnt > 0) curJavob().tolov = Math.round(priceSum / priceCnt);
          if (state.role === 'boss' && discCount > 0) {
            curJavob().chegirmaSoni = discCount;
            curJavob().chegirmaSumma = Math.round(discSum);
            const avgBase = curJavob().tolov || (priceCnt > 0 ? priceSum / priceCnt : 0);
            if (avgBase > 0) curJavob().chegirmaFoiz = Math.min(100, Math.round((discSum / discCount) / avgBase * 100));
          }
          saveState();
          render();
          toast('Yuklandi: ' + totalStudents + ' oʻquvchi' + (state.role === 'boss' && discCount ? ', ' + discCount + ' ta chegirmali' : '') + '!');
        } else {
          toast('Faylda oʻquvchi qatorlari topilmadi.');
        }
      } catch (e) { toast('Faylni oʻqishda xato: ' + e.message); }
    });
  }
}

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', async function () {
  appRoot = document.getElementById('app');
  pinRoot = document.getElementById('pin-root');
  loadState();

  if ((state.role === 'boss' || state.role === 'admin') && RegistonSecurity.hasPin(state.role)) {
    state.unlocked = false;
    state.pendingRoleUnlock = state.role;
  } else if (state.role === 'boss') {
    state.secrets = await RegistonSecurity.loadSecrets(null) || state.secrets;
    state.unlocked = true;
  } else {
    clearNonBossSecrets();
    state.unlocked = true;
  }

  const curtain = document.getElementById('privacy-curtain');
  document.addEventListener('visibilitychange', function () {
    if (curtain) curtain.classList.toggle('show', document.hidden && state.role !== 'user' && RegistonSecurity.hasPin(state.role));
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').then(function (reg) {
      if (reg && reg.update) reg.update().catch(function () {});
    }).catch(function () {});
  }

  let tgCheckBusy = false;
  async function autoSyncTgLink() {
    if (tgCheckBusy) return;
    if (state.view !== 'auth' || state.authMode !== 'register' || state.tgLinked === true) return;
    if (!state.authDraft.phone || state.authDraft.phone.length !== 9) return;
    const tSec = effectiveUserSecrets();
    if (!tSec || !tSec.proxyUrl) return;
    tgCheckBusy = true;
    try {
      const chk = await RegistonTelegram.checkTgLink(tSec, state.authDraft.phone, '');
      if (chk && chk.ok && chk.data && chk.data.linked) {
        state.tgLinked = true;
        render();
        toast('✅ Bot ulandi — endi «Kod olish» ni bosing!');
      }
    } catch (_) {}
    tgCheckBusy = false;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') autoSyncTgLink();
  });
  window.addEventListener('focus', autoSyncTgLink);

  render();

  const sec = effectiveUserSecrets();
  if (sec && sec.proxyUrl) {
    RegistonTelegram.fetchGlobalConfig(sec).then(function (r) {
      if (r && r.ok && r.config && r.config.updatedAt && r.config.updatedAt !== state.configUpdatedAt) {
        if (r.config.meyorlar) state.meyorlar = Object.assign({}, DEFAULT_MEYORLAR, r.config.meyorlar);
        if (Array.isArray(r.config.customItems)) state.customItems = r.config.customItems;
        if (Array.isArray(r.config.customQuestions)) state.customQuestions = r.config.customQuestions;
        if (Array.isArray(r.config.branches) && r.config.branches.length) state.branches = r.config.branches;
        if (Array.isArray(r.config.coinRewards) && r.config.coinRewards.length) state.coinRewards = r.config.coinRewards;
        state.configUpdatedAt = r.config.updatedAt;
        saveState();
        render();
      }
    }).catch(function () {});
  }
});
