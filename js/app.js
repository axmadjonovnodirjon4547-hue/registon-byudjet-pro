'use strict';

/* =====================================================================
   REGISTON BYUDJET PRO — ASOSIY ILOVA KONTROLLERI (app.js)
   Modulli, kengaytiriladigan, versiyalangan sxema (SCHEMA_VERSION: 3):
   - Dinamik savollar va qo'shimcha xarajat moddalari (Sozlamalardan qo'shiladi)
   - Vector SVG ikonkalar (ui-ux-pro-max standarti), :focus-visible qulaylik
   - Cloudflare Worker + X-Registon-Key himoyasi
   ===================================================================== */

const STORAGE_KEY = 'rbp-state-v3';
const LEGACY_KEYS = ['rbp-state-v2'];
const SCHEMA_VERSION = 3;

const ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 001 1h12a1 1 0 001-1V9.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 002 2h10a2 2 0 002-2V8"/><path d="M10 12h4"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 010 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg>',
  excel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13l4 6M12 13l-4 6M14 16h4"/></svg>',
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
  registonBook: '<svg viewBox="0 0 90 68" fill="none" aria-hidden="true"><path d="M0 37 V23 C0 14 9 9 20 10 C30 11 35 19 37 32 L37 44 C26 33 11 33 0 37 Z" fill="currentColor"/><path d="M39 44 V31 C40 17 48 11 63 10 C75 9 83 6 89 0 C89 19 79 29 63 32 C51 34 44 38 39 44 Z" fill="currentColor"/><rect x="0" y="48" width="79" height="18" fill="currentColor"/></svg>'
};

function defaultJavob() {
  const d = new Date();
  return {
    oy: oyKodi(d.getFullYear(), d.getMonth() + 1),
    arenda: 18460000,
    customAnswers: {}
  };
}

const state = {
  view: 'home', // 'home' | 'forma' | 'wizard' | 'result' | 'archive' | 'settings'
  step: 0, // 0-indexed into getWizardSteps(state.customQuestions)
  javob: defaultJavob(),
  lid: { filial: "Dangʻara filiali", ism: "Nodirbek Ahmadjonov", tel: "909902700", kod: '', sha: '', sana: '', yangilangan: false },
  branches: ["Dangʻara filiali", "Yaypan filiali (reja)", "Qoʻqon filiali"],
  meyorlar: Object.assign({}, DEFAULT_MEYORLAR),
  customItems: [],     // Qo'shimcha xarajat moddalari [{ id, nom, guruh, ekran: 12, izoh }]
  customQuestions: [], // Qo'shimcha matn/son savollar [{ id, label, type: 'text'|'number' }]
  archive: [],
  secrets: { botToken: '', chatId: '', proxyUrl: '', accessKey: '', autoSend: false, sendPdfToo: false },
  sessionPin: null,
  unlocked: true,
  pinBuffer: '',
  tgStatus: null,
  tgMessage: ''
};

let appRoot, pinRoot, toastTimer;

/* ---------- SAQLASH VA MIGRATSIYA ---------- */
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      javob: state.javob,
      lid: state.lid,
      branches: state.branches,
      meyorlar: state.meyorlar,
      customItems: state.customItems,
      customQuestions: state.customQuestions,
      archive: state.archive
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
    if (!raw) return;
    const data = JSON.parse(raw);
    if (!data) return;
    if (data.javob) state.javob = Object.assign(defaultJavob(), data.javob);
    if (!state.javob.customAnswers) state.javob.customAnswers = {};
    if (data.lid) state.lid = Object.assign(state.lid, data.lid);
    if (Array.isArray(data.branches) && data.branches.length) state.branches = data.branches;
    if (data.meyorlar) state.meyorlar = Object.assign({}, DEFAULT_MEYORLAR, data.meyorlar);
    if (Array.isArray(data.customItems)) state.customItems = data.customItems;
    if (Array.isArray(data.customQuestions)) state.customQuestions = data.customQuestions;
    if (Array.isArray(data.archive)) state.archive = data.archive;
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

/* ---------- 3D TILT FIZIKASI ---------- */
function bind3DTilt() {
  document.querySelectorAll('.hero-3d').forEach(function (card) {
    card.addEventListener('pointermove', function (ev) {
      const rect = card.getBoundingClientRect();
      const x = (ev.clientX - rect.left) / rect.width;
      const y = (ev.clientY - rect.top) / rect.height;
      const rotY = (x - 0.5) * 9;
      const rotX = (0.5 - y) * 7;
      card.style.transform = 'rotateX(' + rotX.toFixed(2) + 'deg) rotateY(' + rotY.toFixed(2) + 'deg)';
      card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', function () {
      card.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  });
}

/* ---------- RENDER SHELL ---------- */
function render() {
  if (!state.unlocked) {
    renderPinScreen();
    appRoot.innerHTML = '';
    return;
  }
  pinRoot.innerHTML = '';

  const navItems = [
    { id: 'home', label: 'Bosh panel', icon: ICONS.home },
    { id: 'forma', label: 'Yangi byudjet', icon: ICONS.plus },
    { id: 'archive', label: 'Arxiv', icon: ICONS.archive },
    { id: 'settings', label: 'Sozlamalar', icon: ICONS.settings }
  ];

  const activeNav = (state.view === 'wizard' || state.view === 'result') ? 'forma' : state.view;
  const pinOn = RegistonSecurity.hasPin();
  const tgOn = !!(state.secrets && ((state.secrets.botToken && state.secrets.chatId) || state.secrets.proxyUrl));

  let contentHtml = '';
  if (state.view === 'home') contentHtml = viewHome();
  else if (state.view === 'forma') contentHtml = viewForma();
  else if (state.view === 'wizard') contentHtml = viewWizard();
  else if (state.view === 'result') contentHtml = viewResult();
  else if (state.view === 'archive') contentHtml = viewArchive();
  else if (state.view === 'settings') contentHtml = viewSettings();

  appRoot.innerHTML = '' +
    '<aside class="sidebar" aria-label="Yon menyu">' +
      '<div class="brand-box">' +
        '<img src="assets/logo.png" alt="Registon oʻquv markazi" class="brand-logo">' +
        '<span class="brand-badge">Pro</span>' +
      '</div>' +
      '<nav class="nav-list">' +
        navItems.map(function (it) {
          return '<button type="button" class="nav-btn' + (activeNav === it.id ? ' active' : '') + '" data-nav="' + it.id + '">' +
            it.icon + '<span>' + escapeHtml(it.label) + '</span></button>';
        }).join('') +
      '</nav>' +
      '<div class="sidebar-footer">' +
        '<div class="sec-pill' + (pinOn ? ' on' : '') + '"><span style="display:inline-flex;align-items:center;gap:6px;">' + ICONS.lock.replace('<svg ', '<svg width="14" height="14" ') + ' PIN Qulf</span><span>' + (pinOn ? 'Yoqilgan' : 'Oʻchiq') + '</span></div>' +
        '<div class="sec-pill' + (tgOn ? ' on' : '') + '"><span style="display:inline-flex;align-items:center;gap:6px;">' + ICONS.bot.replace('<svg ', '<svg width="14" height="14" ') + ' Telegram Excel</span><span>' + (tgOn ? 'Ulangan' : 'Sozlanmagan') + '</span></div>' +
        (pinOn ? '<button type="button" class="btn btn-soft" style="min-height:40px;font-size:12px;" data-action="lock-now">' + ICONS.lock + ' Qulflash</button>' : '') +
        '<div class="muted" style="font-size:11px;text-align:center;margin-top:4px;">@registan_dangara · 90 990 27 00</div>' +
      '</div>' +
    '</aside>' +
    '<div class="main-wrap">' +
      '<header class="mobile-header">' +
        '<img src="assets/logo.png" alt="Registon">' +
        '<div style="display:flex;gap:8px;align-items:center;">' +
          '<span class="brand-badge">Pro</span>' +
          (pinOn ? '<button type="button" class="icon-chip" data-action="lock-now" aria-label="Ilovani qulflash">' + ICONS.lock + '</button>' : '') +
        '</div>' +
      '</header>' +
      '<main class="main-content" id="main-content">' + contentHtml + '</main>' +
    '</div>' +
    '<nav class="mobile-dock" aria-label="Pastki menyu">' +
      navItems.map(function (it) {
        return '<button type="button" class="dock-btn' + (activeNav === it.id ? ' active' : '') + '" data-nav="' + it.id + '">' +
          it.icon + '<span>' + escapeHtml(it.label) + '</span></button>';
      }).join('') +
    '</nav>';

  bindEvents();
  bind3DTilt();
  if (state.view === 'wizard') updateLiveIndicators();
}

/* ---------- 1. BOSH PANEL ---------- */
function viewHome() {
  const n = hisobla(state.javob, state.meyorlar, state.customItems);
  const st = STATUSLAR[n.status];
  const marjaVal = n.marja !== null ? Math.max(0, Math.min(100, n.marja)) : 0;
  const circ = 2 * Math.PI * 86;
  const offset = circ * (1 - Math.min(marjaVal, 45) / 45);
  const tgReady = !!(state.secrets && ((state.secrets.botToken && state.secrets.chatId) || state.secrets.proxyUrl));
  const stepsCount = getWizardSteps(state.customQuestions).length;
  const moddalarCount = getActiveModdalar(state.customItems).length;

  return '' +
    '<section class="scene-3d">' +
      '<div class="hero-3d">' +
        '<div class="hero-glare"></div>' +
        '<div class="hero-grid">' +
          '<div>' +
            '<div class="hero-eyebrow">' + ICONS.registonBook + ' <span>' + escapeHtml(state.lid.filial) + ' · ' + escapeHtml(oyNomi(state.javob.oy)) + '</span></div>' +
            '<h1 class="hero-title">Filial byudjetini 3D tahlil va Excel Bot bilan boshqaring</h1>' +
            '<p class="hero-sub">AES-256 shifrlash, PIN qulf, 5 varaqli professional Excel (.xlsx), PDF va Telegram Bot integratsiyasi — Android, macOS va iPhone uchun.</p>' +
            '<div class="hero-actions">' +
              '<button type="button" class="btn btn-white" data-action="start-new">' + ICONS.plus + ' Yangi byudjet tuzish</button>' +
              (n.tushum > 0 ? '<button type="button" class="btn btn-glass" data-nav="result">Natijani koʻrish</button>' : '') +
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
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.users + '</div><div class="kpi-lbl">Reja tushum</div><div class="kpi-val">' + formatMlnSom(n.tushum) + '</div><div class="kpi-sub">' + formatSon(n.oquvchilar) + ' nafar × ' + formatSon(n.tolov) + ' soʻm</div></div>' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.chart + '</div><div class="kpi-lbl">Jami xarajat</div><div class="kpi-val">' + formatMlnSom(n.jami) + '</div><div class="kpi-sub">' + moddalarCount + ' ta modda · 8 guruh</div></div>' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.wallet + '</div><div class="kpi-lbl">Sof foyda</div><div class="kpi-val">' + formatMlnSom(n.foyda) + '</div><div class="kpi-sub">Maqsad: marja ≥ ' + STATUS_CHEGARA.yashil + '%</div></div>' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.bot + '</div><div class="kpi-lbl">Telegram Excel Bot</div><div class="kpi-val">' + (tgReady ? 'Tayyor' : 'Ulash') + '</div><div class="kpi-sub">' + (tgReady ? (state.secrets.proxyUrl ? 'Worker Proxy faol' : '5 varaqli .xlsx tayyor') : 'Sozlamalardan ulang') + '</div></div>' +
    '</div>' +
    '<div class="two-col">' +
      '<div class="card-3d">' +
        '<h2 class="section-title">Tezkor amallar</h2>' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
          '<button type="button" class="btn btn-primary" data-nav="wizard">Davom ettirish (' + stepsCount + ' qadam)</button>' +
          '<button type="button" class="btn btn-excel" data-action="download-excel">' + ICONS.excel + ' Excel yuklab olish</button>' +
          '<button type="button" class="btn btn-soft" data-nav="settings">' + ICONS.settings + ' Sozlamalar</button>' +
        '</div>' +
      '</div>' +
      '<div class="card-3d">' +
        '<h2 class="section-title">Arxiv holati</h2>' +
        '<p class="muted" style="margin:0 0 12px;">Saqlangan oylik byudjetlar: <strong>' + state.archive.length + ' ta</strong></p>' +
        '<button type="button" class="btn btn-soft" data-nav="archive">' + ICONS.archive + ' Arxivni ochish</button>' +
      '</div>' +
    '</div>';
}

/* ---------- 2. FILIAL FORMASI ---------- */
function viewForma() {
  const l = state.lid;
  const total = getWizardSteps(state.customQuestions).length;
  return '' +
    '<div class="card-3d wizard-card">' +
      '<h1 style="margin:0 0 6px;font-size:24px;font-weight:800;">Filial va masʼul maʼlumotlari</h1>' +
      '<p class="muted" style="margin:0 0 20px;">Maʼlumotlar qurilmangizda saqlanadi. Telegramga faqat siz tasdiqlagach yuboriladi.</p>' +
      '<div class="field">' +
        '<label for="f-filial-pick">Filial nomi</label>' +
        '<div class="input-box"><select id="f-filial-pick">' +
          state.branches.map(function (b) {
            return '<option value="' + escapeHtml(b) + '"' + (l.filial === b ? ' selected' : '') + '>' + escapeHtml(b) + '</option>';
          }).join('') +
        '</select></div>' +
      '</div>' +
      '<div class="field">' +
        '<label for="f-ism">Masʼul rahbar F.I.SH.</label>' +
        '<div class="input-box"><input id="f-ism" type="text" value="' + escapeHtml(l.ism) + '" placeholder="Ism familiya"></div>' +
      '</div>' +
      '<div class="field">' +
        '<label for="f-tel">Telefon raqam</label>' +
        '<div class="input-box has-prefix"><span class="input-prefix">+998</span><input id="f-tel" type="tel" inputmode="numeric" value="' + escapeHtml(telFormat(l.tel)) + '" placeholder="90 990 27 00"></div>' +
      '</div>' +
      '<p id="forma-err" class="err-text hidden" role="alert"></p>' +
      '<div class="wizard-foot">' +
        '<button type="button" class="btn btn-soft" data-nav="home">Bekor qilish</button>' +
        '<button type="button" class="btn btn-primary" data-action="forma-next">' + total + ' savolni boshlash</button>' +
      '</div>' +
    '</div>';
}

/* ---------- 3. DINAMIK SAVOL WIZARD ---------- */
function oyVariantlari() {
  const d = new Date();
  const list = [];
  for (let i = 0; i <= 6; i++) list.push(oyKodi(d.getFullYear(), d.getMonth() + i));
  if (list.indexOf(state.javob.oy) === -1) list.unshift(state.javob.oy);
  return list;
}

function moneyFieldHtml(id, label, hint, unit) {
  const val = state.javob[id];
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

function viewWizard() {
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
        return '<option value="' + k + '"' + (k === state.javob.oy ? ' selected' : '') + '>' + escapeHtml(oyNomi(k)) + '</option>';
      }).join('') + '</select></div></div>';
  } else if (wk.tur === 'son') {
    body = moneyFieldHtml(wk.id, wk.yorliq, '', wk.birlik);
    if (wk.tushum) body += '<div id="live-tushum" class="live-banner"></div>';
  } else if (wk.tur === 'guruh') {
    const items = allModdalar.filter(function (m) { return m.ekran === wk.ekran; });
    body = '<button type="button" class="btn btn-soft" style="min-height:44px;font-size:13px;margin-bottom:14px;" data-action="zero-group">Bu oy bu xarajat yoʻq (0)</button>' +
      items.map(function (m) {
        return moneyFieldHtml(m.id, m.nom, m.izoh, 'soʻm') +
          (m.id === 'oqituvchi_avans' ? '<div id="live-teacher" class="live-banner"></div>' : '');
      }).join('') +
      '<div id="live-group" class="live-banner"></div>';
  } else if (wk.tur === 'tanlov') {
    const opts = TANLOVLAR[wk.variantlar] || [];
    body = '<div class="choice-grid">' +
      opts.map(function (o) {
        const sel = state.javob[wk.id] === o.v;
        return '<label class="choice-card' + (sel ? ' selected' : '') + '"><input type="radio" name="' + wk.id + '" value="' + o.v + '"' + (sel ? ' checked' : '') + '><span>' + escapeHtml(o.t) + '</span></label>';
      }).join('') + '</div>';
    if (wk.conditionalNoteId) {
      body += '<div id="katta-wrap" class="field' + (state.javob[wk.id] === 'ha' ? '' : ' hidden') + '" style="margin-top:16px;">' +
        '<label for="katta-izoh">Qanday xarajat va nima uchun?</label>' +
        '<textarea id="katta-izoh" rows="4" maxlength="500" placeholder="Masalan: Akfa rom uchun 4 mln soʻm">' + escapeHtml(state.javob.katta_izoh || '') + '</textarea>' +
      '</div>';
    }
  } else if (wk.tur === 'custom_list') {
    body = wk.items.map(function (cq) {
      const val = (state.javob.customAnswers && state.javob.customAnswers[cq.id]) || '';
      return '<div class="field">' +
        '<label for="cq-' + cq.id + '">' + escapeHtml(cq.label) + '</label>' +
        '<div class="input-box"><input id="cq-' + cq.id + '" data-cq="' + cq.id + '" type="' + (cq.type === 'number' ? 'text' : 'text') + '"' + (cq.type === 'number' ? ' inputmode="numeric"' : '') + ' value="' + escapeHtml(val) + '" placeholder="Javob yozing"></div>' +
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
        '<button type="button" class="btn btn-primary" data-action="wiz-next">' + (stepHuman === total ? '3D Natijani koʻrish' : 'Keyingisi') + '</button>' +
      '</div>' +
    '</div>';
}

function updateLiveIndicators() {
  const steps = getWizardSteps(state.customQuestions);
  const wk = steps[state.step];
  const lt = document.getElementById('live-tushum');
  if (lt) {
    const rev = son(state.javob.oquvchilar) * son(state.javob.tolov);
    lt.textContent = 'Reja tushum: ' + formatSon(son(state.javob.oquvchilar)) + ' × ' + formatSon(son(state.javob.tolov)) + ' = ' + formatSom(rev);
  }
  const lg = document.getElementById('live-group');
  if (lg && wk && wk.tur === 'guruh') {
    const items = getActiveModdalar(state.customItems).filter(function (m) { return m.ekran === wk.ekran; });
    const sum = items.reduce(function (s, m) { return s + son(state.javob[m.id]); }, 0);
    lg.textContent = 'Guruh jami: ' + formatSom(sum);
  }
  const ltch = document.getElementById('live-teacher');
  if (ltch) {
    const calc = hisobla(state.javob, state.meyorlar, state.customItems);
    if (calc.tushum > 0) {
      const ok = Math.abs(calc.oqituvchiUlush - OQITUVCHI_FOIZI) <= OQITUVCHI_RUXSAT;
      ltch.textContent = 'Oʻqituvchi ulushi: ' + formatFoiz(calc.oqituvchiUlush) + ' (' + formatSom(calc.oqituvchi) + '). Meʼyor: 30% = ' + formatSom(calc.oqituvchiReja);
      ltch.className = 'live-banner ' + (ok ? 'ok' : (calc.oqituvchi > 0 ? 'warn' : ''));
    } else {
      ltch.textContent = 'Oʻqituvchi ulushini hisoblash uchun 2–3-savollarni toʻldiring.';
      ltch.className = 'live-banner';
    }
  }
}

/* ---------- 4. NATIJA (3D TAHLIL + EXCEL + TELEGRAM BOT) ---------- */
function viewResult() {
  const n = hisobla(state.javob, state.meyorlar, state.customItems);
  const st = STATUSLAR[n.status];
  const pinPos = n.marja !== null ? Math.max(0, Math.min(40, n.marja)) / 40 * 100 : 0;

  return '' +
    '<div class="scene-3d">' +
      '<div class="hero-3d">' +
        '<div class="hero-glare"></div>' +
        '<div class="hero-grid">' +
          '<div>' +
            '<div class="hero-eyebrow">' + st.belgi + ' <span>' + st.nom + ' · ' + escapeHtml(state.lid.filial) + ' · ' + escapeHtml(oyNomi(state.javob.oy)) + '</span></div>' +
            '<h1 class="hero-title">' + formatMlnSom(n.foyda) + ' sof foyda</h1>' +
            '<p class="hero-sub">' + escapeHtml(n.xulosa) + ' ' + escapeHtml(keyingiQadamMatni(n)) + '</p>' +
            '<div class="hero-actions">' +
              '<button type="button" class="btn btn-excel" data-action="download-excel">' + ICONS.excel + ' Excel (.xlsx)</button>' +
              '<button type="button" class="btn btn-tg" data-action="send-telegram">' + ICONS.send + ' Telegram Botga yuborish</button>' +
              '<button type="button" class="btn btn-glass" data-action="download-pdf">PDF nusxa</button>' +
            '</div>' +
          '</div>' +
          '<div class="hero-visual">' +
            '<div class="orb-stage">' +
              '<div class="orb-val">' + (n.marja !== null ? n.marja.toFixed(1) + '%' : '—') + '</div>' +
              '<div class="orb-lbl">Marja</div>' +
              '<div class="orb-sub">Kod: ' + escapeHtml(state.lid.kod || 'Yangi') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    (state.tgStatus ? '<div class="live-banner ' + (state.tgStatus === 'ok' ? 'ok' : (state.tgStatus === 'err' ? 'warn' : '')) + '" style="margin-top:16px;" role="status">' + escapeHtml(state.tgMessage) + '</div>' : '') +
    '<div class="grid-kpi">' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.users + '</div><div class="kpi-lbl">Reja tushum</div><div class="kpi-val">' + formatSom(n.tushum) + '</div><div class="kpi-sub">' + n.oquvchilar + ' nafar × ' + formatSon(n.tolov) + '</div></div>' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.chart + '</div><div class="kpi-lbl">Jami xarajat</div><div class="kpi-val">' + formatSom(n.jami) + '</div><div class="kpi-sub">Oʻqituvchi ulushi: ' + formatFoiz(n.oqituvchiUlush) + '</div></div>' +
      '<div class="card-3d"><div class="kpi-icon">' + ICONS.shield + '</div><div class="kpi-lbl">Yaxlitlik SHA-256</div><div class="kpi-val" style="font-size:19px;">' + escapeHtml(state.lid.sha || 'Hisoblanmoqda') + '</div><div class="kpi-sub">Sana: ' + escapeHtml(state.lid.sana || bugun()) + '</div></div>' +
    '</div>' +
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
          '<button type="button" class="btn btn-soft" data-action="save-archive">' + ICONS.save + ' Arxivga saqlash</button>' +
          '<button type="button" class="btn btn-soft" data-nav="wizard">' + ICONS.edit + ' Tahrirlash</button>' +
        '</div>' +
      '</div>' +
    '</div>';
}

/* ---------- 5. ARXIV & UMUMIY EXCEL ---------- */
function viewArchive() {
  return '' +
    '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px;">' +
      '<div><h1 style="margin:0;font-size:26px;font-weight:800;">Arxiv va tarix</h1><p class="muted" style="margin:4px 0 0;">Oylar boʻyicha saqlangan barcha byudjetlar</p></div>' +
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
          '<strong>' + escapeHtml(rec.lid.filial) + ' — ' + escapeHtml(oyNomi(rec.javob.oy)) + '</strong> ' +
          '<span class="pill-status pill-' + calc.status + '">' + st.belgi + ' ' + st.nom + ' (' + formatFoiz(calc.marja) + ')</span>' +
          '<div class="muted" style="margin-top:4px;">Tushum: ' + formatMlnSom(calc.tushum) + ' · Xarajat: ' + formatMlnSom(calc.jami) + ' · Foyda: ' + formatMlnSom(calc.foyda) + ' · Kod: ' + escapeHtml(rec.lid.kod) + '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" class="btn btn-soft" style="min-height:44px;padding:0 14px;" data-open-archive="' + idx + '">Ochish</button>' +
          '<button type="button" class="btn btn-danger" style="min-height:44px;padding:0 14px;" data-del-archive="' + idx + '">Oʻchirish</button>' +
        '</div>' +
      '</div>';
    }).join('') : '<div class="card-3d"><p class="muted" style="margin:0;">Hozircha arxiv boʻsh. Natija ekranida «Arxivga saqlash» tugmasini bosing.</p></div>');
}

/* ---------- 6. XAVFSIZ SOZLAMALAR (TELEGRAM + PIN + DINAMIK SAVOL/MODDA) ---------- */
function viewSettings() {
  const s = state.secrets || {};
  const pinOn = RegistonSecurity.hasPin();
  return '' +
    '<h1 style="margin:0 0 6px;font-size:26px;font-weight:800;">Xavfsiz sozlamalar</h1>' +
    '<p class="muted" style="margin:0 0 20px;">Bot kaliti kodda turmaydi — qurilmada AES-GCM 256-bit bilan shifrlanadi yoki Cloudflare Worker da saqlanadi.</p>' +
    '<div class="two-col">' +
      '<div style="display:flex;flex-direction:column;gap:18px;">' +
        '<div class="card-3d">' +
          '<h2 class="section-title" style="display:flex;align-items:center;gap:8px;">' + ICONS.bot + ' Telegram Bot (Excel yuborish)</h2>' +
          '<div class="field"><label for="s-token">1. Bot Token (@BotFather dan olingan)</label><div class="input-box"><input id="s-token" type="password" placeholder="Masalan: 123456789:AA..." value="' + escapeHtml(s.botToken || '') + '"></div></div>' +
          '<div class="field"><label for="s-chat">2. Lichka (oʻzingiz) yoki Guruh/Kanal Chat ID</label><p class="field-hint">Botda /start bosgach «ID ni topish» tugmasini bosing — shaxsiy lichka ID si avtomatik tushadi.</p><div style="display:flex;gap:8px;flex-wrap:wrap;"><input id="s-chat" type="text" placeholder="Masalan: 123456789 yoki -100..." value="' + escapeHtml(s.chatId || '') + '" style="flex:1;min-width:170px;min-height:48px;padding:0 14px;border-radius:14px;border:1.5px solid var(--border-strong);background:var(--surface-alt);font-family:inherit;font-size:15px;font-weight:600;"><button type="button" class="btn btn-soft" data-action="detect-chat">ID ni topish</button></div></div>' +
          '<label style="display:flex;align-items:center;gap:10px;margin-bottom:14px;font-size:13px;font-weight:600;min-height:44px;"><input id="s-pdf-too" type="checkbox" style="width:18px;height:18px;accent-color:var(--orange);"' + (s.sendPdfToo ? ' checked' : '') + '> Excel bilan birga PDF ham yuborilsin</label>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
            '<button type="button" class="btn btn-primary" data-action="save-secrets">Saqlash</button>' +
            '<button type="button" class="btn btn-tg" data-action="test-bot">Ulashni tekshirish</button>' +
          '</div>' +
          '<div id="bot-test-res" class="live-banner hidden" style="margin-bottom:12px;"></div>' +
          '<details style="border-top:1px solid var(--border);padding-top:12px;">' +
            '<summary style="cursor:pointer;font-size:12px;font-weight:700;color:var(--ink-2);">Qoʻshimcha: Cloudflare Worker server rejimi (ixtiyoriy)</summary>' +
            '<div style="margin-top:12px;">' +
              '<div class="field"><label for="s-proxy">Worker URL (boʻsh qoldirsangiz yuqoridagi Bot Token ishlaydi)</label><div class="input-box"><input id="s-proxy" type="url" placeholder="Boʻsh qoldiring yoki https://..." value="' + escapeHtml(s.proxyUrl || '') + '"></div></div>' +
              '<div class="field" style="margin-bottom:0;"><label for="s-access-key">Worker ruxsat kodi (faqat Worker ulanganda)</label><div class="input-box"><input id="s-access-key" type="password" placeholder="Worker ulanganda yoziladi" value="' + escapeHtml(s.accessKey || '') + '"></div></div>' +
            '</div>' +
          '</details>' +
        '</div>' +
        '<div class="card-3d">' +
          '<h2 class="section-title" style="display:flex;align-items:center;gap:8px;">' + ICONS.sliders + ' Qoʻshimcha savol va xarajat moddasi</h2>' +
          '<p class="muted" style="margin:0 0 12px;">Kodni oʻzgartirmasdan yangi savol yoki modda qoʻshing — Excel va Telegramga avtomatik tushadi.</p>' +
          '<div style="display:flex;gap:8px;margin-bottom:10px;">' +
            '<input id="new-item-name" type="text" placeholder="Yangi xarajat moddasi (masalan: Avaz aka)" style="flex:1;min-height:46px;border-radius:12px;border:1px solid var(--border-strong);padding:0 12px;font-family:inherit;">' +
            '<button type="button" class="btn btn-soft" style="min-height:46px;" data-action="add-custom-item">Modda +</button>' +
          '</div>' +
          '<div style="display:flex;gap:8px;margin-bottom:12px;">' +
            '<input id="new-q-label" type="text" placeholder="Yangi savol matni (masalan: Yangi guruhlar soni)" style="flex:1;min-height:46px;border-radius:12px;border:1px solid var(--border-strong);padding:0 12px;font-family:inherit;">' +
            '<button type="button" class="btn btn-soft" style="min-height:46px;" data-action="add-custom-q">Savol +</button>' +
          '</div>' +
          (state.customItems.length || state.customQuestions.length
            ? '<div class="muted">Qoʻshilganlar: ' +
                state.customItems.map(function (i) { return 'Modda: ' + escapeHtml(i.nom); }).concat(state.customQuestions.map(function (q) { return 'Savol: ' + escapeHtml(q.label); })).join(' · ') +
              '</div>'
            : '') +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:18px;">' +
        '<div class="card-3d">' +
          '<h2 class="section-title" style="display:flex;align-items:center;gap:8px;">' + ICONS.lock + ' PIN-kod qulfi</h2>' +
          '<p class="muted" style="margin:0 0 12px;">Holat: <strong>' + (pinOn ? 'Yoqilgan (AES-256 aktiv)' : 'Oʻchiq') + '</strong></p>' +
          '<div class="field"><label for="s-pin">Yangi PIN (4–6 raqam)</label><div class="input-box"><input id="s-pin" type="password" inputmode="numeric" maxlength="6" placeholder="••••"></div></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
            '<button type="button" class="btn btn-primary" data-action="set-pin">' + (pinOn ? 'PINni yangilash' : 'PIN yoqish') + '</button>' +
            (pinOn ? '<button type="button" class="btn btn-danger" data-action="disable-pin">Oʻchirish</button>' : '') +
          '</div>' +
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
          '</div>' +
          '<button type="button" class="btn btn-soft" style="margin-top:12px;width:100%;" data-action="save-meyor">Meʼyorlarni saqlash</button>' +
        '</div>' +
      '</div>' +
    '</div>';
}

/* ---------- PIN LOCK SCREEN ---------- */
function renderPinScreen() {
  const dots = [0, 1, 2, 3].map(function (i) {
    return '<div class="pin-dot' + (state.pinBuffer.length > i ? ' filled' : '') + '"></div>';
  }).join('');
  pinRoot.innerHTML = '' +
    '<div class="pin-overlay">' +
      '<div class="pin-card">' +
        '<img src="assets/logo.png" alt="Registon" style="height:30px;margin-bottom:10px;">' +
        '<h2 style="margin:0 0 4px;font-size:20px;font-weight:800;">Ilova qulflangan</h2>' +
        '<p class="muted" style="margin:0;">Davom etish uchun PIN-kodni kiriting</p>' +
        '<div class="pin-dots">' + dots + '</div>' +
        '<div id="pin-err" class="err-text" style="min-height:18px;"></div>' +
        '<div class="pin-pad">' +
          ['1','2','3','4','5','6','7','8','9','C','0','←'].map(function (k) {
            return '<button type="button" class="pin-key" data-pin-key="' + k + '">' + k + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
    '</div>';

  pinRoot.querySelectorAll('[data-pin-key]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      const k = btn.getAttribute('data-pin-key');
      if (k === 'C') state.pinBuffer = '';
      else if (k === '←') state.pinBuffer = state.pinBuffer.slice(0, -1);
      else if (state.pinBuffer.length < 6) state.pinBuffer += k;

      pinRoot.querySelectorAll('.pin-dot').forEach(function (d, i) { d.classList.toggle('filled', state.pinBuffer.length > i); });

      if (state.pinBuffer.length >= 4) {
        const res = await RegistonSecurity.verifyPin(state.pinBuffer);
        if (res.ok) {
          state.sessionPin = state.pinBuffer;
          state.pinBuffer = '';
          state.secrets = await RegistonSecurity.loadSecrets(state.sessionPin) || state.secrets;
          state.unlocked = true;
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
  if (!state.lid.kod) state.lid.kod = byudjetKodi(state.javob.oy);
  state.lid.sana = hozirVaqt();
  state.lid.telKorinish = '+998 ' + telFormat(state.lid.tel);
  state.lid.sha = await hisobImzo(state.javob, state.lid, state.customItems);
  saveState();
}

async function handleDownloadExcel() {
  try {
    await ensureMetaCodes();
    const n = hisobla(state.javob, state.meyorlar, state.customItems);
    const name = faylNominiTozala(state.lid.filial, state.javob.oy, 'xlsx');
    const blob = await RegistonExcel.generateBlob(n, state.javob, state.lid);
    RegistonExcel.downloadBlob(blob, name);
    toast('Excel (.xlsx) yuklab olindi!');
  } catch (err) {
    toast('Xato: ' + err.message);
  }
}

async function handleDownloadPdf() {
  try {
    await ensureMetaCodes();
    const n = hisobla(state.javob, state.meyorlar, state.customItems);
    const name = faylNominiTozala(state.lid.filial, state.javob.oy, 'pdf');
    const blob = await RegistonPdf.generateBlob(n, state.javob, state.lid);
    RegistonExcel.downloadBlob(blob, name);
    toast('PDF nusxa yuklab olindi!');
  } catch (err) {
    toast('Xato: ' + err.message);
  }
}

async function handleSendTelegram() {
  state.tgStatus = 'sending';
  state.tgMessage = 'Excel (.xlsx) tayyorlanib, Telegram Botga yuborilmoqda…';
  render();
  try {
    await ensureMetaCodes();
    const n = hisobla(state.javob, state.meyorlar, state.customItems);
    const excelName = faylNominiTozala(state.lid.filial, state.javob.oy, 'xlsx');
    const excelBlob = await RegistonExcel.generateBlob(n, state.javob, state.lid);
    let pdfBlob = null, pdfName = '';
    if (state.secrets.sendPdfToo) {
      pdfName = faylNominiTozala(state.lid.filial, state.javob.oy, 'pdf');
      pdfBlob = await RegistonPdf.generateBlob(n, state.javob, state.lid);
    }
    const r = await RegistonTelegram.sendReport(state.secrets, n, state.javob, state.lid, excelBlob, excelName, pdfBlob, pdfName, state.customQuestions);
    if (r.ok) {
      state.tgStatus = 'ok';
      state.tgMessage = 'Excel (.xlsx) va xulosa Telegram Botga yuborildi. Kod: ' + state.lid.kod;
      toast('Telegramga yuborildi!');
    } else {
      state.tgStatus = 'err';
      state.tgMessage = 'Yuborilmadi: ' + r.sabab;
      toast('Telegram xatosi');
    }
  } catch (err) {
    state.tgStatus = 'err';
    state.tgMessage = 'Xato: ' + err.message;
  }
  render();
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
  document.querySelectorAll('[data-del-archive]').forEach(function (el) {
    el.addEventListener('click', function () {
      const idx = Number(el.getAttribute('data-del-archive'));
      state.archive.splice(idx, 1);
      saveState();
      render();
      toast('Arxivdan oʻchirildi');
    });
  });

  const fp = document.getElementById('f-filial-pick');
  if (fp) fp.addEventListener('change', function () { state.lid.filial = fp.value; saveState(); });
  const fi = document.getElementById('f-ism');
  if (fi) fi.addEventListener('input', function () { state.lid.ism = fi.value; saveState(); });
  const ft = document.getElementById('f-tel');
  if (ft) ft.addEventListener('input', function () {
    let r = raqamlar(ft.value);
    if (r.length > 9 && r.startsWith('998')) r = r.slice(3);
    r = r.slice(0, 9);
    state.lid.tel = r;
    ft.value = telFormat(r);
    saveState();
  });

  const selOy = document.getElementById('sel-oy');
  if (selOy) selOy.addEventListener('change', function () { state.javob.oy = selOy.value; saveState(); });
  document.querySelectorAll('[data-num]').forEach(function (inp) {
    inp.addEventListener('input', function () {
      const id = inp.getAttribute('data-num');
      const r = raqamlar(inp.value).replace(/^0+(?=\d)/, '').slice(0, id === 'oquvchilar' ? 6 : 12);
      state.javob[id] = r === '' ? 0 : Number(r);
      inp.value = r === '' ? '' : formatSon(Number(r));
      saveState();
      updateLiveIndicators();
    });
  });
  document.querySelectorAll('[data-cq]').forEach(function (inp) {
    inp.addEventListener('input', function () {
      if (!state.javob.customAnswers) state.javob.customAnswers = {};
      state.javob.customAnswers[inp.getAttribute('data-cq')] = inp.value;
      saveState();
    });
  });
  document.querySelectorAll('input[type="radio"]').forEach(function (r) {
    r.addEventListener('change', function () {
      state.javob[r.name] = r.value;
      saveState();
      document.querySelectorAll('.choice-card').forEach(function (c) {
        const i = c.querySelector('input');
        c.classList.toggle('selected', i && i.checked);
      });
      const kw = document.getElementById('katta-wrap');
      if (kw) kw.classList.toggle('hidden', state.javob[r.name] !== 'ha');
    });
  });
  const ki = document.getElementById('katta-izoh');
  if (ki) ki.addEventListener('input', function () { state.javob.katta_izoh = ki.value; saveState(); });

  document.querySelectorAll('[data-action]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      const act = btn.getAttribute('data-action');
      const steps = getWizardSteps(state.customQuestions);
      const wk = steps[state.step];

      if (act === 'start-new') {
        state.javob = defaultJavob();
        state.lid.kod = '';
        state.lid.yangilangan = false;
        state.step = 0;
        state.view = 'forma';
        saveState();
        render();
      } else if (act === 'forma-next') {
        const err = document.getElementById('forma-err');
        if (state.lid.ism.trim().length < 2) { err.textContent = 'Ismingizni kiriting.'; err.classList.remove('hidden'); return; }
        if (state.lid.tel.length !== 9) { err.textContent = 'Telefon raqamni 9 xona kiriting.'; err.classList.remove('hidden'); return; }
        state.step = 0;
        state.view = 'wizard';
        saveState();
        render();
      } else if (act === 'wiz-prev') {
        if (state.step > 0) { state.step--; render(); }
        else { state.view = 'forma'; render(); }
      } else if (act === 'wiz-next') {
        const err = document.getElementById('wiz-err');
        if (wk.required && !son(state.javob[wk.id])) {
          err.textContent = wk.yorliq + ' maydonini kiriting.';
          err.classList.remove('hidden');
          return;
        }
        if (wk.conditionalNoteId && state.javob[wk.id] === 'ha' && !String(state.javob[wk.conditionalNoteId] || '').trim()) {
          err.textContent = 'Katta xarajat izohini yozing.';
          err.classList.remove('hidden');
          return;
        }
        if (state.step < steps.length - 1) { state.step++; render(); }
        else {
          await ensureMetaCodes();
          state.view = 'result';
          state.tgStatus = null;
          render();
        }
      } else if (act === 'zero-group' && wk && wk.tur === 'guruh') {
        getActiveModdalar(state.customItems).filter(function (m) { return m.ekran === wk.ekran; }).forEach(function (m) { state.javob[m.id] = 0; });
        saveState();
        render();
        toast('Bu guruh 0 ga tenglandi');
      } else if (act === 'download-excel') {
        await handleDownloadExcel();
      } else if (act === 'download-pdf') {
        await handleDownloadPdf();
      } else if (act === 'send-telegram') {
        await handleSendTelegram();
      } else if (act === 'save-archive') {
        await ensureMetaCodes();
        state.archive.push({
          savedAt: hozirVaqt(),
          javob: JSON.parse(JSON.stringify(state.javob)),
          lid: JSON.parse(JSON.stringify(state.lid)),
          meyorlar: Object.assign({}, state.meyorlar),
          customItems: JSON.parse(JSON.stringify(state.customItems))
        });
        saveState();
        toast('Arxivga saqlandi!');
      } else if (act === 'export-archive-excel') {
        try {
          const blob = await RegistonExcel.generateArchiveBlob(state.archive);
          RegistonExcel.downloadBlob(blob, 'Registon_Byudjet_Arxiv_' + bugun() + '.xlsx');
          toast('Umumiy Excel yuklandi!');
        } catch (e) { toast('Xato: ' + e.message); }
      } else if (act === 'export-json') {
        const blob = new Blob([JSON.stringify({ schemaVersion: SCHEMA_VERSION, archive: state.archive, branches: state.branches, meyorlar: state.meyorlar, customItems: state.customItems, customQuestions: state.customQuestions }, null, 2)], { type: 'application/json' });
        RegistonExcel.downloadBlob(blob, 'Registon_Byudjet_Backup_' + bugun() + '.json');
        toast('Backup JSON yuklandi!');
      } else if (act === 'save-secrets') {
        state.secrets = {
          botToken: document.getElementById('s-token').value.trim(),
          chatId: document.getElementById('s-chat').value.trim(),
          proxyUrl: document.getElementById('s-proxy').value.trim(),
          accessKey: document.getElementById('s-access-key').value.trim(),
          sendPdfToo: document.getElementById('s-pdf-too').checked
        };
        await RegistonSecurity.saveSecrets(state.secrets, state.sessionPin);
        toast('Sozlamalar AES-256 bilan shifrlanib saqlandi!');
        render();
      } else if (act === 'detect-chat') {
        const tok = document.getElementById('s-token').value.trim();
        const out = document.getElementById('bot-test-res');
        out.className = 'live-banner';
        out.textContent = 'Telegram chatlar qidirilmoqda…';
        out.classList.remove('hidden');
        const r = await RegistonTelegram.detectChats(tok);
        if (r.ok && r.chats.length) {
          document.getElementById('s-chat').value = r.chats[0].id;
          out.className = 'live-banner ok';
          out.textContent = 'Topildi: ' + r.chats.map(function (c) { return c.title + ' (' + c.type + ': ' + c.id + ')'; }).join(' | ');
        } else {
          out.className = 'live-banner warn';
          out.textContent = r.sabab;
        }
      } else if (act === 'test-bot') {
        const tempSecrets = {
          botToken: document.getElementById('s-token').value.trim(),
          chatId: document.getElementById('s-chat').value.trim(),
          proxyUrl: document.getElementById('s-proxy').value.trim(),
          accessKey: document.getElementById('s-access-key').value.trim()
        };
        const out = document.getElementById('bot-test-res');
        out.className = 'live-banner';
        out.textContent = 'Telegram tekshirilmoqda…';
        out.classList.remove('hidden');
        const r = await RegistonTelegram.testConnection(tempSecrets);
        out.className = 'live-banner ' + (r.ok ? 'ok' : 'warn');
        out.textContent = r.ok ? (r.message || 'Ulandi!') : r.sabab;
      } else if (act === 'set-pin') {
        const val = document.getElementById('s-pin').value.trim();
        try {
          await RegistonSecurity.setupPin(val, state.secrets);
          state.sessionPin = val;
          toast('PIN-kod yoqildi (AES-256 aktiv)!');
          render();
        } catch (e) { toast(e.message); }
      } else if (act === 'disable-pin') {
        RegistonSecurity.disablePin(state.secrets);
        state.sessionPin = null;
        toast('PIN-kod oʻchirildi');
        render();
      } else if (act === 'lock-now') {
        state.unlocked = false;
        state.sessionPin = null;
        state.pinBuffer = '';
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
        if (nm.length >= 2) {
          const slug = 'custom_' + Date.now().toString(36);
          state.customItems.push({ id: slug, nom: nm, guruh: 'boshqa', ekran: 12, izoh: 'Qoʻshimcha modda' });
          saveState();
          render();
          toast('Modda qoʻshildi: ' + nm);
        }
      } else if (act === 'add-custom-q') {
        const ql = document.getElementById('new-q-label').value.trim();
        if (ql.length >= 3) {
          const slug = 'q_' + Date.now().toString(36);
          state.customQuestions.push({ id: slug, label: ql, type: 'text' });
          saveState();
          render();
          toast('Savol qoʻshildi: ' + ql);
        }
      } else if (act === 'save-meyor') {
        document.querySelectorAll('[data-meyor]').forEach(function (inp) {
          const val = Number(inp.value);
          if (val >= 1 && val <= 90) state.meyorlar[inp.getAttribute('data-meyor')] = val;
        });
        saveState();
        toast('Meʼyorlar yangilandi!');
      }
    });
  });
}

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', async function () {
  appRoot = document.getElementById('app');
  pinRoot = document.getElementById('pin-root');
  loadState();

  if (RegistonSecurity.hasPin()) {
    state.unlocked = false;
  } else {
    state.secrets = await RegistonSecurity.loadSecrets(null) || state.secrets;
    state.unlocked = true;
  }

  const curtain = document.getElementById('privacy-curtain');
  document.addEventListener('visibilitychange', function () {
    if (curtain) curtain.classList.toggle('show', document.hidden && RegistonSecurity.hasPin());
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  }

  render();
});
