'use strict';

/* =====================================================================
   REGISTON BYUDJET PRO — MODULLI DVIGATEL VA DINAMIK SXEMA (engine.js)
   Kelajak uchun to'liq moslashuvchan:
   - Savollar va xarajat moddalari deklarativ ro'yxatda (DEFAULT_MODDALAR).
   - Ilova ichidan (yoki 1 qator kod bilan) istalgan yangi xarajat moddasi
     yoki qo'shimcha savol qo'shilganda Wizard, Hisob-kitob, Excel (5 varaq),
     PDF va Telegram avtomatik moslashadi — kodni qayta yozish shart emas!
   ===================================================================== */

const DEFAULT_MEYORLAR = {
  ishhaqi: 45,       // Ish haqi + ijtimoiy soliq (%)
  bonus: 5,          // Bonuslar (%)
  bino: 15,          // Arenda + kommunal (%)
  aloqa: 2,          // Aloqa va bank (%)
  ofis: 4,           // Ofis va xo'jalik (%)
  marketing: 7,      // Marketing (%)
  tamir: 3,          // Ta'mir (%)
  boshqa: null,      // Me'yor yo'q
  oqituvchiFoizi: 30,
  marjaYashil: 25,
  marjaQizil: 10
};

const STATUS_CHEGARA = {
  yashil: 25,
  qizil: 10,
  qizilOshganGuruh: 3
};

const OQITUVCHI_FOIZI = 30;
const OQITUVCHI_RUXSAT = 0.5;

const GURUHLAR = [
  { id: 'ishhaqi', nom: 'Ish haqi + ijtimoiy soliq', qisqa: 'Ish haqi', rang: '#E84E10',
    tavsiya: 'Kam toʻlgan guruhlarni birlashtiring va oʻqituvchi soatini guruh toʻliqligi (10+ oʻquvchi) bilan solishtiring.' },
  { id: 'bonus', nom: 'Bonuslar', qisqa: 'Bonuslar', rang: '#F47A2C',
    tavsiya: 'Daraja va natija bonuslarini rejadagi sertifikat natijalari soni bilan asoslang.' },
  { id: 'bino', nom: 'Bino (arenda + kommunal)', qisqa: 'Bino', rang: '#C83B08',
    tavsiya: 'Arenda shartnomasi muddati va xona bandligini tekshiring; boʻsh soatlarga qoʻshimcha guruh qoʻying.' },
  { id: 'aloqa', nom: 'Aloqa va bank', qisqa: 'Aloqa va bank', rang: '#D97706',
    tavsiya: 'Bank komissiyasini kamaytirish uchun toʻlovlarni hisob raqamga oʻtkazing.' },
  { id: 'ofis', nom: 'Ofis va xoʻjalik', qisqa: 'Ofis va xoʻjalik', rang: '#9A3412',
    tavsiya: 'Konstovar va xoʻjalik xaridini oyiga bir marta, tasdiqlangan roʻyxat boʻyicha qiling.' },
  { id: 'marketing', nom: 'Marketing', qisqa: 'Marketing', rang: '#EA580C',
    tavsiya: 'Har bir reklama kanali uchun bitta lid narxini yozing; natija bermagan kanalni toʻxtating.' },
  { id: 'tamir', nom: 'Taʼmir', qisqa: 'Taʼmir', rang: '#7C2D12',
    tavsiya: 'Qayta taʼmirlash smetasini Moliya boʻlimi bilan oldindan kelishing.' },
  { id: 'boshqa', nom: 'Boshqa', qisqa: 'Boshqa', rang: '#5C5C58', tavsiya: null }
];

const MODDALAR = [
  { id: 'menejer_oylik', nom: 'Menejer oylik', guruh: 'ishhaqi', ekran: 4 },
  { id: 'menejer_avans', nom: 'Menejer avans', guruh: 'ishhaqi', ekran: 4 },
  { id: 'oqituvchi_oylik', nom: 'Oʻqituvchi oylik', guruh: 'ishhaqi', ekran: 4 },
  { id: 'oqituvchi_avans', nom: 'Oʻqituvchi avans', guruh: 'ishhaqi', ekran: 4 },
  { id: 'farrosh', nom: 'Farrosh', izoh: 'Avans va oylik', guruh: 'ishhaqi', ekran: 4 },
  { id: 'support', nom: 'Support', izoh: 'Avans va oylik', guruh: 'ishhaqi', ekran: 4 },
  { id: 'soliq', nom: 'Ijtimoiy soliq', izoh: 'Rasmiy ishlaydigan xodimlar soniga qarab', guruh: 'ishhaqi', ekran: 5 },

  { id: 'daraja_bonusi', nom: 'Daraja bonusi', izoh: 'Ustozlar va moderatorlarning daraja bonuslari va ragʻbatlar', guruh: 'bonus', ekran: 6 },
  { id: 'natija_bonusi', nom: 'Natijalar bonusi', izoh: 'IELTS, SAT, TOPIK va Milliy sertifikat natijalari uchun', guruh: 'bonus', ekran: 6 },

  { id: 'arenda', nom: 'Arenda', izoh: 'Markaz arendasi (Dangʻara: 18 460 000 soʻm)', guruh: 'bino', ekran: 7 },
  { id: 'elektr', nom: 'Elektr energiya', izoh: 'Svet / elektr hisoblagich toʻlovi', guruh: 'bino', ekran: 7 },
  { id: 'gaz', nom: 'Gaz va isitish', izoh: 'Tabiiy gaz, isitish / kotyol xarajati', guruh: 'bino', ekran: 7 },
  { id: 'suv', nom: 'Suv', guruh: 'bino', ekran: 7 },
  { id: 'chiqindi', nom: 'Chiqindi', izoh: 'Chiqindi / musor olib chiqish', guruh: 'bino', ekran: 7 },

  { id: 'telefon_internet', nom: 'Telefon va Internet', izoh: 'Wi-Fi, ofis telefoni, korporativ aloqa va Paynet', guruh: 'aloqa', ekran: 8 },
  { id: 'terminal', nom: 'Humo va oddiy terminal oylik toʻlovi', izoh: 'Humo, Uzcard va oddiy terminal ijarasi, kassa apparati, ekvayring', guruh: 'aloqa', ekran: 8 },
  { id: 'bank', nom: 'Bank, bankomat va inkassatsiya', izoh: 'Bankomat naqdlashtirish %, inkassatsiya, hisob raqam xizmati', guruh: 'aloqa', ekran: 8 },

  { id: 'konstovar', nom: 'Konstovar', izoh: 'Kitoblar, list, ruchka, daftar', guruh: 'ofis', ekran: 9 },
  { id: 'xojalik', nom: 'Xoʻjalik', izoh: 'Tozalik vositalari, stakan, kofe, batareyka', guruh: 'ofis', ekran: 9 },
  { id: 'kuler', nom: 'Kuler suv', izoh: 'Ichimlik suvi (kuler)', guruh: 'ofis', ekran: 9 },
  { id: 'ovqat', nom: 'Ovqatlanish', izoh: 'Abed va abed uchun mahsulotlar', guruh: 'ofis', ekran: 9 },
  { id: 'dori', nom: 'Dori-darmon', izoh: 'Aptekadan olinadigan dorilar', guruh: 'ofis', ekran: 9 },

  { id: 'reklama', nom: 'Reklama va oylik obunalar', izoh: 'Umumiy reklama eʼlonlari va oylik obunalar', guruh: 'marketing', ekran: 10 },
  { id: 'target_puli', nom: 'Target puli', izoh: 'Instagram / Meta / Google Target reklama byudjeti', guruh: 'marketing', ekran: 10 },
  { id: 'flayer', nom: 'Flayer va tarqatma materiallar', izoh: 'Flayer, buklet, poligrafiya bosma xarajatlari', guruh: 'marketing', ekran: 10 },
  { id: 'banner', nom: 'Banner oylik toʻlovi', izoh: 'Koʻcha / bino banner ijarasi va oylik joy toʻlovi', guruh: 'marketing', ekran: 10 },
  { id: 'damas_parda', nom: 'Damas parda', izoh: 'Damas va transport orqa parda reklama xarajatlari', guruh: 'marketing', ekran: 10 },
  { id: 'toshkent_lid', nom: 'Toshkent lid', izoh: 'Toshkent lid xizmati uchun toʻlov', guruh: 'marketing', ekran: 10 },
  { id: 'media', nom: 'Media oylik', izoh: 'Media va SMM jamoasi oyliklari, syomka ijaralari', guruh: 'marketing', ekran: 10 },
  { id: 'media_avans', nom: 'Media avans', izoh: 'Media va SMM xodimlarga berilgan avans', guruh: 'marketing', ekran: 10 },
  { id: 'influenserlar', nom: 'Influenserlar (Media)', izoh: 'Influenser va blogerlar orqali reklama xarajatlari', guruh: 'marketing', ekran: 10 },
  { id: 'sms_rassilka', nom: 'SMS rassilka', izoh: 'Eskiz va ommaviy SMS xabarnoma xarajatlari', guruh: 'marketing', ekran: 10 },
  { id: 'tadbirlar', nom: 'Tadbirlar', izoh: 'Bayram, olimpiada va tugʻilgan kunlar, sovgʻalar', guruh: 'marketing', ekran: 10 },

  { id: 'mayda_qurilish', nom: 'Mayda qurilish', izoh: 'Jihozlar uchun, bitta xarajat 1 000 000 soʻmdan kam', guruh: 'tamir', ekran: 11 },
  { id: 'qayta_tamir', nom: 'Qayta taʼmirlash', izoh: 'Remont, bitta xarajat 1 000 000 soʻmdan koʻp', guruh: 'tamir', ekran: 11 },

  { id: 'yolkira', nom: 'Yoʻlkira', izoh: 'Pochta, safar xizmati', guruh: 'boshqa', ekran: 12 },
  { id: 'loyiha_xarajati', nom: 'Loyihalar (Olimpiada / Grant tadbiri)', izoh: 'Olimpiada va loyiha tashkiliy xarajati (foizli grant hisobi 3-qadamda)', guruh: 'marketing', ekran: 12 },
  { id: 'qaytarish', nom: 'Talaba pulini qaytarish', izoh: 'Shartnoma bekor qilinishi kutilayotgan summa', guruh: 'boshqa', ekran: 12 },
  { id: 'markaziy_qomita', nom: 'Markaziy qoʻmita uchun', guruh: 'boshqa', ekran: 12 }
];

// Deklarativ savol qadamlari (kelajakda istalgan savol qo'shilganda tartib buzilmaydi)
const DEFAULT_WIZARD_STEPS = [
  { key: 'oy', tur: 'oy', sarlavha: 'Byudjet qaysi oy uchun?', izoh: 'Byudjet har doim keyingi oy uchun tuziladi.' },
  { key: 'oquvchilar', tur: 'son', id: 'oquvchilar', sarlavha: 'Rejadagi faol oʻquvchilar soni', yorliq: 'Faol oʻquvchilar', birlik: 'nafar', izoh: 'Joriy oy oxiridagi faol oʻquvchilar + kutilayotgan yangilar (ixtiyoriy — boʻsh qoldirib oʻtishingiz mumkin).' },
  { key: 'tolov', tur: 'son', id: 'tolov', sarlavha: 'Bir oʻquvchining oʻrtacha oylik toʻlovi', yorliq: 'Oʻrtacha oylik toʻlov', birlik: 'soʻm', tushum: true, izoh: 'Ixtiyoriy — boʻsh qoldirib keyingi qadamga oʻtishingiz mumkin.' },
  { key: 'g_ishhaqi', tur: 'guruh', ekran: 4, sarlavha: 'Ish haqi', izoh: 'Avans va oylik qoʻshilib shu oyning ish haqi fondini beradi.' },
  { key: 'soliq', tur: 'son', id: 'soliq', sarlavha: 'Ijtimoiy soliq', yorliq: 'Ijtimoiy soliq summasi', birlik: 'soʻm', izoh: 'Rasmiy ishlaydigan xodimlar soniga qarab toʻlanadigan summa.' },
  { key: 'g_bonus', tur: 'guruh', ekran: 6, sarlavha: 'Bonuslar' },
  { key: 'g_bino', tur: 'guruh', ekran: 7, sarlavha: 'Bino (arenda + kommunal)', izoh: 'Dangʻara filiali arendasi: 18 460 000 soʻm.' },
  { key: 'g_aloqa', tur: 'guruh', ekran: 8, sarlavha: 'Aloqa va bank' },
  { key: 'g_ofis', tur: 'guruh', ekran: 9, sarlavha: 'Ofis va xoʻjalik' },
  { key: 'g_marketing', tur: 'guruh', ekran: 10, sarlavha: 'Marketing' },
  { key: 'g_tamir', tur: 'guruh', ekran: 11, sarlavha: 'Taʼmir' },
  { key: 'g_boshqa', tur: 'guruh', ekran: 12, sarlavha: 'Boshqa xarajatlar' },
  { key: 'maqsad', tur: 'tanlov', id: 'maqsad', sarlavha: 'Bu oy filialning asosiy maqsadi', variantlar: 'maqsad' },
  { key: 'ozgarish', tur: 'tanlov', id: 'ozgarish', sarlavha: 'Oʻtgan oyga nisbatan jami xarajat', variantlar: 'ozgarish' },
  { key: 'katta_xarajat', tur: 'tanlov', id: 'katta_xarajat', sarlavha: 'Rejadan tashqari katta xarajat bormi?', variantlar: 'hayoq', conditionalNoteId: 'katta_izoh' }
];

const ISH_HAQI_FOND = ['menejer_oylik', 'menejer_avans', 'oqituvchi_oylik', 'oqituvchi_avans', 'farrosh', 'support'];

const STATUSLAR = {
  yashil: { nom: 'Yashil', belgi: '🟢', rang: '#15803D', fon: '#DCFCE7', xulosa: 'Byudjet sogʻlom. Tasdiqlashga tayyor.' },
  sariq: { nom: 'Sariq', belgi: '🟡', rang: '#B45309', fon: '#FEF3C7', xulosa: 'Tasdiqlanadi, lekin oshgan moddalarga izoh kerak.' },
  qizil: { nom: 'Qizil', belgi: '🔴', rang: '#B91C1C', fon: '#FEE2E2', xulosa: 'Byudjetni qayta koʻrib chiqish kerak.' }
};

const TANLOVLAR = {
  maqsad: [
    { v: 'osish', t: 'Oʻsish' },
    { v: 'barqaror', t: 'Barqaror ishlash' },
    { v: 'qisqartirish', t: 'Xarajatni qisqartirish' }
  ],
  ozgarish: [
    { v: 'kamayadi', t: 'Kamayadi' },
    { v: 'teng', t: 'Taxminan teng' },
    { v: 'oshadi10', t: '10% gacha oshadi' },
    { v: 'oshadi10kop', t: '10% dan koʻp oshadi' }
  ],
  hayoq: [
    { v: 'ha', t: 'Ha' },
    { v: 'yoq', t: 'Yoʻq' }
  ]
};

const OYLAR = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
const OPERATORLAR = ['20', '33', '50', '55', '77', '88', '90', '91', '93', '94', '95', '97', '98', '99'];

function getActiveModdalar(customItems) {
  const extras = Array.isArray(customItems) ? customItems : [];
  return MODDALAR.concat(extras);
}

function getWizardSteps(customQuestions) {
  const base = DEFAULT_WIZARD_STEPS.slice();
  if (Array.isArray(customQuestions) && customQuestions.length) {
    base.push({
      key: 'custom_questions',
      tur: 'custom_list',
      sarlavha: 'Qoʻshimcha savollar',
      izoh: 'Sozlamalar orqali qoʻshilgan qoʻshimcha maydonlar.',
      items: customQuestions
    });
  }
  return base;
}

/* ---------- Yordamchi va Xavfsizlik Funksiyalari ---------- */

function son(v) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function escapeHtml(s) {
  return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function safeExcelText(val) {
  const s = String(val === undefined || val === null ? '' : val).trim();
  if (!s) return '';
  if (/^[=+\-@\t\r]/.test(s)) return "'" + s;
  return s;
}

function formatSon(n) {
  const manfiy = Number(n) < 0;
  const s = String(Math.abs(Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return manfiy ? '-' + s : s;
}

function formatSom(n) {
  return formatSon(n) + ' soʻm';
}

function formatFoiz(x) {
  return x === null || x === undefined || !Number.isFinite(x) ? '—' : x.toFixed(1) + '%';
}

function qisqaSumma(n) {
  const x = Math.round(Number(n) || 0);
  const ishora = x < 0 ? '-' : '';
  const a = Math.abs(x);
  const kasr = function (v) { return String(Math.round(v * 10) / 10); };
  if (a >= 999950000) return { son: ishora + kasr(a / 1e9), birlik: 'mlrd' };
  if (a >= 999500) return { son: ishora + kasr(a / 1e6), birlik: 'mln' };
  if (a >= 1000) return { son: ishora + formatSon(Math.round(a / 1000)), birlik: 'ming' };
  return { son: ishora + a, birlik: '' };
}

function formatMln(n) {
  const q = qisqaSumma(n);
  return q.birlik ? q.son + ' ' + q.birlik : q.son;
}

function formatMlnSom(n) {
  return formatMln(n) + ' soʻm';
}

function tanlovMatni(tur, qiymat) {
  const t = (TANLOVLAR[tur] || []).find(function (o) { return o.v === qiymat; });
  return t ? t.t : '—';
}

function oyNomi(kod) {
  const q = String(kod || '').split('-').map(Number);
  if (q.length < 2 || !OYLAR[q[1] - 1]) return String(kod || '');
  return OYLAR[q[1] - 1] + ' ' + q[0];
}

function oyKodi(yil, oy0) {
  const d = new Date(yil, oy0, 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

function raqamlar(s) {
  return String(s || '').replace(/\D/g, '');
}

function telFormat(r) {
  const clean = raqamlar(r).slice(0, 9);
  return [clean.slice(0, 2), clean.slice(2, 5), clean.slice(5, 7), clean.slice(7, 9)].filter(Boolean).join(' ');
}

function bugun() {
  const d = new Date();
  return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
}

function hozirVaqt() {
  const d = new Date();
  return bugun() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function byudjetKodi(oy) {
  const randArr = new Uint16Array(1);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randArr);
  } else {
    randArr[0] = Math.floor(Math.random() * 10000);
  }
  const nnnn = String(randArr[0] % 10000).padStart(4, '0');
  const cleanOy = String(oy || '2026-01');
  return 'BUD-' + cleanOy.slice(2, 4) + cleanOy.slice(5, 7) + '-' + nnnn;
}

function faylNominiTozala(filial, oy, ext, korxona) {
  const cleanPart = function (v) {
    return String(v || '')
      .replace(/[ʻʼ'‘’`]/g, '')
      .replace(/[\\/:*?"<>|]/g, '')
      .trim()
      .replace(/\s+/g, '_');
  };
  const parts = [cleanPart(korxona), cleanPart(filial)].filter(Boolean);
  if (!parts.length) parts.push('Markaz');
  return 'Byudjet_' + parts.join('_') + '_' + String(oy || '') + '.' + ext;
}

async function hisobImzo(j, lid, customItems) {
  const allItems = getActiveModdalar(customItems);
  const payload = JSON.stringify({
    oy: j.oy,
    oq: son(j.oquvchilar),
    t: son(j.tolov),
    gr: son(j.grantSoni),
    gn: son(j.grantNarx),
    gf: j.grantFoiz !== undefined && j.grantFoiz !== '' ? Number(j.grantFoiz) : 100,
    gm: son(j.grantMuddatOy),
    cs: son(j.chegirmaSoni),
    cf: son(j.chegirmaFoiz),
    k: (lid && lid.korxona) || '',
    f: (lid && lid.filial) || '',
    m: allItems.map(function (m) { return son(j[m.id]); }),
    c: j.customAnswers || {}
  });
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload));
    return Array.from(new Uint8Array(buf)).slice(0, 6).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('').toUpperCase();
  }
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

/* ---------- ASOSIY HISOB-KITOB ---------- */

function hisobla(j, customMeyorlar, customItems) {
  j = j || {};
  const MEYORLAR = Object.assign({}, DEFAULT_MEYORLAR, customMeyorlar || {});
  const oqituvchiTarget = Number(MEYORLAR.oqituvchiFoizi) > 0 ? Number(MEYORLAR.oqituvchiFoizi) : OQITUVCHI_FOIZI;
  const marjaYashilTarget = Number(MEYORLAR.marjaYashil) > 0 ? Number(MEYORLAR.marjaYashil) : STATUS_CHEGARA.yashil;
  const marjaQizilTarget = Number(MEYORLAR.marjaQizil) >= 0 && MEYORLAR.marjaQizil !== '' && MEYORLAR.marjaQizil !== null && MEYORLAR.marjaQizil !== undefined ? Number(MEYORLAR.marjaQizil) : STATUS_CHEGARA.qizil;
  const allModdalar = getActiveModdalar(customItems);
  const bazaviyOquvchi = son(j.oquvchilar);
  const yangiOquvchi = son(j.yangiOquvchilar);
  const pulliOquvchilar = bazaviyOquvchi + yangiOquvchi;
  const bruttoTushum = pulliOquvchilar * son(j.tolov);
  const chegirmaSoni = Math.min(son(j.chegirmaSoni), pulliOquvchilar);
  const chegirmaFoiz = Math.min(100, Math.max(0, Number(j.chegirmaFoiz) || 0));
  const chegirmaAniq = son(j.chegirmaSumma);
  const chegirmaSumma = chegirmaAniq > 0
    ? Math.min(bruttoTushum, chegirmaAniq)
    : ((chegirmaSoni > 0 && chegirmaFoiz > 0) ? Math.min(bruttoTushum, Math.round(chegirmaSoni * son(j.tolov) * chegirmaFoiz / 100)) : 0);

  const grantLoyihaNom = String(j.grantLoyihaNom || '').trim();
  const grantFan = String(j.grantFan || '').trim();
  const grantSoni = son(j.grantSoni);
  const grantNarx = son(j.grantNarx) || son(j.tolov);
  const grantFoiz = (j.grantFoiz !== undefined && j.grantFoiz !== '' && j.grantFoiz !== null)
    ? Math.min(100, Math.max(0, Number(j.grantFoiz) || 0))
    : 100;
  const grantMuddatOy = Math.min(36, Math.max(1, son(j.grantMuddatOy) || 3));
  const grantTalabaFoiz = Math.max(0, 100 - grantFoiz);
  const grantTushumOylik = (grantSoni > 0 && grantNarx > 0 && grantTalabaFoiz > 0)
    ? Math.round(grantSoni * grantNarx * grantTalabaFoiz / 100)
    : 0;
  const tushum = Math.max(0, bruttoTushum - chegirmaSumma + grantTushumOylik);

  const grantUstozFoiz = (j.grantUstozFoiz !== undefined && j.grantUstozFoiz !== '' && j.grantUstozFoiz !== null)
    ? Math.min(100, Math.max(0, Number(j.grantUstozFoiz) || 0))
    : oqituvchiTarget;
  const grantUstozXarajat = grantSoni > 0 && grantNarx > 0 ? Math.round(grantSoni * grantNarx * grantUstozFoiz / 100) : 0;
  const grantLoyihaXarajat = son(j.grantLoyihaXarajat);
  const grantJamiXarajat = grantUstozXarajat + grantLoyihaXarajat;
  const grantSofOylikTasir = grantTushumOylik - grantJamiXarajat;
  const grantMuddatTushum = grantTushumOylik * grantMuddatOy;
  const grantMuddatUstoz = grantUstozXarajat * grantMuddatOy;
  const grantMuddatJamiTasir = (grantTushumOylik - grantUstozXarajat) * grantMuddatOy - grantLoyihaXarajat;
  const grantQiyosiyTushum = Math.round(grantSoni * grantNarx * grantFoiz / 100);
  const jamiAktivOquvchi = pulliOquvchilar + grantSoni;

  const ulush = function (x) { return tushum > 0 ? x / tushum * 100 : null; };

  const summa = {};
  allModdalar.forEach(function (m) { summa[m.id] = son(j[m.id]); });

  const fond = ISH_HAQI_FOND.reduce(function (s, id) { return s + (summa[id] || 0); }, 0) + grantUstozXarajat;
  const oqituvchi = (summa.oqituvchi_oylik || 0) + (summa.oqituvchi_avans || 0) + grantUstozXarajat;
  const oqituvchiReja = Math.round(tushum * oqituvchiTarget / 100);
  const oqituvchiUlush = ulush(oqituvchi);

  const jamiModda = allModdalar.reduce(function (s, m) { return s + (summa[m.id] || 0); }, 0);
  const jami = jamiModda + grantJamiXarajat;
  const foyda = tushum - jami;
  const marja = ulush(foyda);

  const moddalar = allModdalar.map(function (m) {
    return { id: m.id, nom: m.nom, izoh: m.izoh || '', guruh: m.guruh, summa: summa[m.id], ulush: ulush(summa[m.id]) };
  });
  if (grantUstozXarajat > 0) {
    moddalar.push({
      id: 'grant_ustoz',
      nom: 'Grant ustoz oyligi (' + (grantFan || 'Fan') + ', ' + grantUstozFoiz + '%)',
      izoh: grantSoni + ' ta bepul grant × ' + formatSon(grantNarx) + ' × ' + grantUstozFoiz + '%',
      guruh: 'ishhaqi',
      summa: grantUstozXarajat,
      ulush: ulush(grantUstozXarajat)
    });
  }
  if (grantLoyihaXarajat > 0) {
    moddalar.push({
      id: 'grant_loyiha',
      nom: 'Grant / Olimpiada qoʻshimcha xarajati',
      izoh: (grantFan || 'Loyiha') + ' mukofot va tashkiliy xarajati',
      guruh: 'marketing',
      summa: grantLoyihaXarajat,
      ulush: ulush(grantLoyihaXarajat)
    });
  }

  const guruhlar = GURUHLAR.map(function (g) {
    const s = moddalar.filter(function (m) { return m.guruh === g.id; })
      .reduce(function (a, m) { return a + m.summa; }, 0);
    const u = ulush(s);
    const meyor = MEYORLAR[g.id];
    const meyorBor = meyor !== null && meyor !== undefined;
    const oshgan = meyorBor && u !== null && u > meyor + 1e-9;
    const meyorSumma = meyorBor ? Math.round(tushum * meyor / 100) : null;
    return {
      id: g.id, nom: g.nom, qisqa: g.qisqa, rang: g.rang, tavsiya: g.tavsiya,
      summa: s, ulush: u, meyor: meyor, oshgan: oshgan,
      farq: oshgan ? u - meyor : 0,
      nisbat: meyorBor && u !== null && meyor > 0 ? u / meyor : null,
      meyorSumma: meyorSumma,
      ortiqcha: oshgan ? Math.max(0, s - meyorSumma) : 0
    };
  });

  const oshganlar = guruhlar.filter(function (g) { return g.oshgan; });
  const oshganlarFarqBoyicha = oshganlar.slice().sort(function (a, b) { return b.farq - a.farq; });
  const amallar = oshganlar.slice().sort(function (a, b) { return b.ortiqcha - a.ortiqcha; });

  let status;
  let xulosa;
  if (tushum <= 0) {
    status = 'qizil';
    xulosa = 'Tushum kiritilmagan. ' + STATUSLAR.qizil.xulosa;
  } else if (jami <= 0) {
    status = 'qizil';
    xulosa = 'Xarajat kiritilmagan. ' + STATUSLAR.qizil.xulosa;
  } else {
    if (marja < marjaQizilTarget || jami > tushum || oshganlar.length >= STATUS_CHEGARA.qizilOshganGuruh) {
      status = 'qizil';
    } else if (marja >= marjaYashilTarget && oshganlar.length === 0) {
      status = 'yashil';
    } else {
      status = 'sariq';
    }
    xulosa = STATUSLAR[status].xulosa;
  }

  const kamaytirish = function (marjaChegarasi) {
    return tushum > 0 ? Math.max(0, jami - Math.floor(tushum * (100 - marjaChegarasi) / 100)) : 0;
  };
  const sariqUchun = kamaytirish(marjaQizilTarget);
  const yashilUchun = kamaytirish(marjaYashilTarget);

  const keyinJami = jami - amallar.reduce(function (a, g) { return a + g.ortiqcha; }, 0);
  const keyinMarja = tushum > 0 ? (tushum - keyinJami) / tushum * 100 : null;
  let keyinStatus = null;
  if (amallar.length && tushum > 0 && keyinJami > 0) {
    keyinStatus = keyinMarja < marjaQizilTarget || keyinJami > tushum ? 'qizil'
      : keyinMarja >= marjaYashilTarget ? 'yashil' : 'sariq';
  }
  const keyinSariqUchun = tushum > 0 ? Math.max(0, keyinJami - Math.floor(tushum * (100 - marjaQizilTarget) / 100)) : 0;

  const tavsiyalar = [];
  if (oshganlar.length) {
    oshganlarFarqBoyicha.slice(0, 3).forEach(function (g) {
      if (g.tavsiya) tavsiyalar.push(g.tavsiya);
    });
  } else {
    tavsiyalar.push('Barcha guruhlar meʼyor ichida — moliyaviy intizom aʼlo.');
  }
  let maqsadTavsiya = '';
  if (j.maqsad === 'osish') {
    maqsadTavsiya = 'Marketing meʼyordan oshishi mumkin, agar yangi oʻquvchilar va sinov darslar rejasi bilan asoslangan boʻlsa.';
  } else if (j.maqsad === 'barqaror') {
    maqsadTavsiya = 'Oʻtgan oy darajasini saqlang, oshgan moddalarga aniq izoh yozing.';
  } else if (j.maqsad === 'qisqartirish') {
    const eng = moddalar.filter(function (m) { return m.summa > 0; }).sort(function (a, b) { return b.summa - a.summa; }).slice(0, 3);
    if (eng.length) {
      const tejash = Math.round(eng.reduce(function (a, m) { return a + m.summa; }, 0) * 0.05);
      maqsadTavsiya = 'Eng katta ' + eng.length + ' modda: ' + eng.map(function (m) { return m.nom; }).join(', ') +
        '. Ularni 5% ga kamaytirish oyiga ' + formatMlnSom(tejash) + ' tejaydi.';
    }
  }
  if (maqsadTavsiya) tavsiyalar.push(maqsadTavsiya);

  const ogohlar = [];
  if (summa.mayda_qurilish > 1000000) {
    ogohlar.push('Mayda qurilish 1 mln soʻmdan oshdi — bu summa Qayta taʼmirlashga tegishli boʻlishi mumkin.');
  }
  const kommunal = (summa.elektr || 0) + (summa.suv || 0) + (summa.chiqindi || 0);
  if (summa.arenda === 0 && kommunal === 0) {
    ogohlar.push('Arenda va kommunal toʻlovlar 0 — bu oy toʻlanmaydimi? Tekshiring.');
  } else if (summa.arenda === 0) {
    ogohlar.push('Arenda 0 — bu oy arenda toʻlanmaydimi? Tekshiring.');
  } else if (kommunal === 0) {
    ogohlar.push('Kommunal toʻlovlar (elektr, suv, chiqindi) 0 — tekshiring.');
  }
  if (tushum > 0 && Math.abs(oqituvchiUlush - oqituvchiTarget) > OQITUVCHI_RUXSAT) {
    ogohlar.push('Oʻqituvchi ulushi ' + formatFoiz(oqituvchiUlush) + ' — ' + oqituvchiTarget + '% (' +
      formatMlnSom(oqituvchiReja) + ') boʻlishi kerak.');
  }
  const avansKop = [];
  if ((summa.menejer_avans || 0) > (summa.menejer_oylik || 0)) avansKop.push('menejer');
  if ((summa.oqituvchi_avans || 0) > (summa.oqituvchi_oylik || 0)) avansKop.push('oʻqituvchi');
  if (avansKop.length) {
    ogohlar.push('Avans oylikdan koʻp kiritilgan: ' + avansKop.join(', ') + '.');
  }
  if (j.ozgarish === 'oshadi10kop' && j.katta_xarajat === 'yoq') {
    ogohlar.push('Xarajat 10% dan koʻp oshadi, lekin sababi yozilmagan (15-savol).');
  }

  const avansVaArenda = (summa.arenda || 0) + (summa.menejer_avans || 0) + (summa.oqituvchi_avans || 0);
  const cashGapXavfi = tushum > 0 ? (avansVaArenda / tushum * 100) : 0;
  const birOquvchiFoyda = pulliOquvchilar > 0 ? Math.round(foyda / pulliOquvchilar) : 0;
  const avgRealCheck = pulliOquvchilar > 0 && tushum > 0 ? Math.round(tushum / pulliOquvchilar) : son(j.tolov);
  const zararsizlikOquvchi = avgRealCheck > 0 ? Math.ceil(jami / avgRealCheck) : 0;
  const grantMarginPerPaid = grantNarx > 0 ? Math.max(Math.round(grantNarx * (1 - grantUstozFoiz / 100)), 1) : 1;
  const grantQoplashOquvchi = grantJamiXarajat > 0 && grantNarx > 0 ? Math.ceil(grantJamiXarajat / grantMarginPerPaid) : 0;

  return {
    bazaviyOquvchi: bazaviyOquvchi,
    yangiOquvchilar: yangiOquvchi,
    oquvchilar: pulliOquvchilar,
    jamiAktivOquvchi: jamiAktivOquvchi,
    tolov: son(j.tolov),
    bruttoTushum: bruttoTushum,
    chegirmaSoni: chegirmaSoni,
    chegirmaFoiz: chegirmaFoiz,
    chegirmaSumma: chegirmaSumma,
    grantLoyihaNom: grantLoyihaNom,
    grantFan: grantFan,
    grantSoni: grantSoni,
    grantNarx: grantNarx,
    grantFoiz: grantFoiz,
    grantMuddatOy: grantMuddatOy,
    grantTushumOylik: grantTushumOylik,
    grantUstozFoiz: grantUstozFoiz,
    grantUstozXarajat: grantUstozXarajat,
    grantLoyihaXarajat: grantLoyihaXarajat,
    grantJamiXarajat: grantJamiXarajat,
    grantSofOylikTasir: grantSofOylikTasir,
    grantMuddatTushum: grantMuddatTushum,
    grantMuddatUstoz: grantMuddatUstoz,
    grantMuddatJamiTasir: grantMuddatJamiTasir,
    grantQiyosiyTushum: grantQiyosiyTushum,
    grantQoplashOquvchi: grantQoplashOquvchi,
    tushum: tushum,
    fond: fond,
    soliq: summa.soliq || 0,
    oqituvchi: oqituvchi,
    oqituvchiReja: oqituvchiReja,
    oqituvchiUlush: oqituvchiUlush,
    jami: jami,
    foyda: foyda,
    marja: marja,
    avansVaArenda: avansVaArenda,
    cashGapXavfi: cashGapXavfi,
    birOquvchiFoyda: birOquvchiFoyda,
    zararsizlikOquvchi: zararsizlikOquvchi,
    moddalar: moddalar,
    guruhlar: guruhlar,
    oshganlar: oshganlar,
    amallar: amallar,
    status: status,
    xulosa: xulosa,
    sariqUchun: sariqUchun,
    yashilUchun: yashilUchun,
    keyinJami: keyinJami,
    keyinMarja: keyinMarja,
    keyinStatus: keyinStatus,
    keyinSariqUchun: keyinSariqUchun,
    tavsiyalar: tavsiyalar,
    maqsadTavsiya: maqsadTavsiya,
    ogohlar: ogohlar,
    marjaYashil: marjaYashilTarget,
    marjaQizil: marjaQizilTarget
  };
}

function keyingiQadamMatni(n) {
  const yashilChegara = n.marjaYashil || STATUS_CHEGARA.yashil;
  if (n.tushum <= 0) return 'Oʻquvchilar soni va oʻrtacha toʻlovni kiriting (2–3-savollar).';
  if (n.jami <= 0) return 'Xarajatlarni kiriting (4–12-savollar).';
  if (n.status === 'yashil') return 'Marja ' + yashilChegara + '% dan yuqori va hamma guruh meʼyorda.';
  const oshgan = n.oshganlar.length;
  if (n.status === 'qizil') {
    if (n.sariqUchun > 0) return 'Sariqqa chiqish uchun xarajatni ' + formatMlnSom(n.sariqUchun) + 'ga kamaytiring.';
    return oshgan + ' ta guruh meʼyordan oshgan — Sariqqa chiqish uchun kamida ' +
      (oshgan - STATUS_CHEGARA.qizilOshganGuruh + 1) + ' tasini meʼyorga tushiring.';
  }
  if (n.yashilUchun > 0) {
    return 'Yashilga chiqish uchun xarajatni ' + formatMlnSom(n.yashilUchun) + 'ga kamaytiring' +
      (oshgan ? ' va oshgan guruhlarni meʼyorga tushiring.' : '.');
  }
  return 'Yashilga chiqish uchun meʼyordan oshgan guruhlarni meʼyorga tushiring.';
}

function amalMatni(g) {
  const amal = formatMlnSom(g.ortiqcha) + 'ga kamaytiring';
  return {
    guruh: g.qisqa,
    amal: amal,
    sarlavha: g.qisqa + ' — ' + amal,
    izoh: 'Hozir ' + formatMln(g.summa) + ', meʼyor ' + formatMlnSom(g.meyorSumma) + ' (tushumning ' + g.meyor + '%)',
    maslahat: g.tavsiya || ''
  };
}

function keyinMatni(n) {
  if (!n.keyinStatus) return '';
  const boshi = 'Shunda marja ' + formatFoiz(n.keyinMarja) + ' boʻladi';
  if (n.keyinStatus === 'qizil') {
    return boshi + ' — hali Qizil. Yana ' + formatMlnSom(n.keyinSariqUchun) + ' kamaytirish kerak.';
  }
  return boshi + ' — status ' + STATUSLAR[n.keyinStatus].nom;
}

function hisoblaCoin(n, rec) {
  let coins = 20;
  if (n && n.status === 'yashil') coins += 50;
  else if (n && n.status === 'sariq') coins += 20;
  if (rec && rec.reviewStatus === 'approved') coins += 30;
  if (rec && rec.javob && rec.javob.usedAi) coins += 10;
  return coins;
}

function buildLeaderboard(submissions, meyorlar, customItems) {
  const map = {};
  (submissions || []).forEach(function (rec) {
    if (!rec || !rec.lid || !rec.javob) return;
    const calc = hisobla(rec.javob, meyorlar, customItems);
    const coins = hisoblaCoin(calc, rec);
    const key = String(rec.lid.tel || rec.lid.ism || rec.lid.filial || 'user').trim().toLowerCase();
    if (!map[key]) {
      map[key] = {
        key: key,
        name: rec.lid.ism || 'Foydalanuvchi',
        korxona: rec.lid.korxona || '',
        filial: rec.lid.filial || 'Filial',
        coins: 0,
        count: 0,
        approvedCount: 0,
        marginSum: 0,
        marginCnt: 0
      };
    }
    const row = map[key];
    row.coins += coins;
    row.count += 1;
    if (rec.reviewStatus === 'approved') row.approvedCount += 1;
    if (calc.marja !== null) {
      row.marginSum += calc.marja;
      row.marginCnt += 1;
    }
    if (rec.lid.ism) row.name = rec.lid.ism;
    if (rec.lid.filial) row.filial = rec.lid.filial;
    if (rec.lid.korxona) row.korxona = rec.lid.korxona;
  });
  return Object.values(map).map(function (r) {
    return {
      key: r.key,
      name: r.name,
      korxona: r.korxona,
      filial: r.filial,
      coins: r.coins,
      count: r.count,
      approvedCount: r.approvedCount,
      avgMargin: r.marginCnt ? Number((r.marginSum / r.marginCnt).toFixed(1)) : 0
    };
  }).sort(function (a, b) {
    if (b.coins !== a.coins) return b.coins - a.coins;
    return b.avgMargin - a.avgMargin;
  }).map(function (r, idx) {
    r.rank = idx + 1;
    return r;
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    DEFAULT_MEYORLAR, STATUS_CHEGARA, GURUHLAR, MODDALAR, DEFAULT_WIZARD_STEPS,
    STATUSLAR, TANLOVLAR, OQITUVCHI_FOIZI, OQITUVCHI_RUXSAT,
    getActiveModdalar, getWizardSteps, hisobla, hisoblaCoin, buildLeaderboard, formatSon, formatSom, formatFoiz, oyNomi,
    qisqaSumma, formatMln, formatMlnSom, safeExcelText, escapeHtml,
    keyingiQadamMatni, amalMatni, keyinMatni, hisobImzo
  };
}
