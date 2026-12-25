import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const eng = require('../js/engine.js');

// 1. Ssenariy A — Yashil byudjet (300 o'quvchi * 500 000 = 150 mln)
const scenarioA = {
  oy: '2027-01',
  oquvchilar: 300,
  tolov: 500000,
  oqituvchi_oylik: 40000000,
  oqituvchi_avans: 5000000,
  menejer_oylik: 10000000,
  menejer_avans: 2000000,
  farrosh: 3000000,
  support: 3000000,
  soliq: 3000000,
  daraja_bonusi: 3000000,
  natija_bonusi: 2000000,
  arenda: 18460000,
  elektr: 1500000,
  suv: 300000,
  chiqindi: 200000,
  telefon_internet: 1200000,
  bank: 800000,
  konstovar: 1500000,
  xojalik: 1000000,
  kuler: 400000,
  ovqat: 1000000,
  dori: 200000,
  reklama: 5000000,
  media: 2000000,
  tadbirlar: 1000000,
  mayda_qurilish: 500000,
  qayta_tamir: 0,
  yolkira: 500000,
  qaytarish: 0,
  markaziy_qomita: 0,
  maqsad: 'barqaror',
  ozgarish: 'teng',
  katta_xarajat: 'yoq'
};

const resA = eng.hisobla(scenarioA);
assert.equal(resA.tushum, 150000000);
assert.equal(resA.oshganlar.length, 0);
assert.equal(resA.status, 'yashil');
assert.ok(resA.marja >= 25);
assert.ok(resA.zararsizlikOquvchi > 0 && resA.zararsizlikOquvchi < 300);
assert.ok(resA.birOquvchiFoyda > 0);

// 2. Ssenariy B — Qizil byudjet + ogohlantirishlar
const scenarioB = {
  oy: '2027-01',
  oquvchilar: 100,
  tolov: 500000,
  oqituvchi_oylik: 10000000,
  oqituvchi_avans: 15000000,
  arenda: 18460000,
  reklama: 10000000,
  mayda_qurilish: 2500000,
  maqsad: 'qisqartirish',
  ozgarish: 'oshadi10kop',
  katta_xarajat: 'yoq'
};
const resB = eng.hisobla(scenarioB);
assert.equal(resB.status, 'qizil');
assert.ok(resB.foyda < 0);
assert.ok(resB.ogohlar.length >= 4);

// 3. Dinamik qo'shimcha modda va savol testi (kelajak uchun kengayish!)
const customItems = [{ id: 'custom_kafe', nom: 'Choy-non', guruh: 'ofis', ekran: 9 }];
const customQuestions = [{ id: 'q_test', label: 'Yangi guruhlar soni', type: 'text' }];
const steps = eng.getWizardSteps(customQuestions);
assert.equal(steps.length, 16, 'Qoʻshimcha savol bilan 16 qadam boʻlishi kerak');
const resCustom = eng.hisobla({ ...scenarioA, custom_kafe: 1000000 }, null, customItems);
assert.equal(resCustom.jami, resA.jami + 1000000, 'Qoʻshimcha modda jami xarajatga qoʻshilishi kerak');
const resStrictMarja = eng.hisobla(scenarioA, { marjaYashil: 35, oqituvchiFoizi: 25 }, null);
assert.equal(resStrictMarja.status, 'sariq', 'Custom marjaYashil 35% boʻlganda 29% marja sariq boʻlishi kerak');

// 4. Xavfsizlik testlari: Excel formula-injection & XSS escaping
assert.equal(eng.safeExcelText('=SUM(A1:A10)'), "'=SUM(A1:A10)");
assert.equal(eng.safeExcelText('+1+2'), "'+1+2");
assert.equal(eng.safeExcelText('@HYPERLINK("x")'), "'@HYPERLINK(\"x\")");
assert.equal(eng.safeExcelText('-100'), "'-100");
assert.equal(eng.safeExcelText('Akfa uchun 4 mln'), 'Akfa uchun 4 mln');
assert.equal(eng.escapeHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');

// 5. SHA-256 checksum testi
const hash1 = await eng.hisobImzo(scenarioA, { korxona: "Registon", filial: "Dang'ara filiali" }, customItems);
const hash2 = await eng.hisobImzo(scenarioA, { korxona: "Registon", filial: "Dang'ara filiali" }, customItems);
const hash3 = await eng.hisobImzo({ ...scenarioA, arenda: 19000000 }, { korxona: "Registon", filial: "Dang'ara filiali" }, customItems);
const hash4 = await eng.hisobImzo(scenarioA, { korxona: "Boshqa Korxona", filial: "Dang'ara filiali" }, customItems);
assert.equal(hash1, hash2);
assert.notEqual(hash1, hash3);
assert.notEqual(hash1, hash4);

// 6. Coin & Leaderboard testi
const board = eng.buildLeaderboard([
  { lid: { ism: 'Ali', tel: '901112233', filial: 'F1' }, javob: scenarioA, reviewStatus: 'approved' },
  { lid: { ism: 'Vali', tel: '904445566', filial: 'F2' }, javob: scenarioB, reviewStatus: '' }
]);
assert.equal(board.length, 2);
assert.equal(board[0].name, 'Ali');
assert.equal(board[0].rank, 1);
assert.equal(board[0].coins, 100); // 20 + 50 (yashil) + 30 (tasdiq)
assert.equal(board[1].coins, 20);  // 20 (qizil)

// 8. Grant & Chegirma loyihasi (IELTS 30 grant * 520 000 * 30% = 4 680 000 so'm xarajat; aktiv o'sadi, tushum o'zgarmaydi)
const grantRes = eng.hisobla({
  oquvchilar: 500,
  tolov: 520000,
  grantFan: 'IELTS',
  grantSoni: 30,
  grantNarx: 520000,
  grantUstozFoiz: 30,
  arenda: 18460000,
  gaz: 1200000,
  terminal: 250000,
  media_avans: 1500000
});
assert.equal(grantRes.jamiAktivOquvchi, 530, 'Jami aktiv 500 + 30 = 530 boʻlishi kerak');
assert.equal(grantRes.tushum, 260000000, 'Grant tushumni koʻpaytirmasligi kerak');
assert.equal(grantRes.grantUstozXarajat, 4680000, '30 ta IELTS grant * 520 000 * 30% = 4 680 000');
assert.equal(grantRes.jami, 18460000 + 1200000 + 250000 + 1500000 + 4680000);

const chegRes = eng.hisobla({ oquvchilar: 100, tolov: 500000, chegirmaSoni: 20, chegirmaFoiz: 25 });
assert.equal(chegRes.chegirmaSumma, 2500000);
assert.equal(chegRes.tushum, 47500000);

// 9. Qisman foizli Olimpiada loyihasi (70% grant * 3 oy * 30 nafar * 520 000: talaba 30% to'laydi!)
const partialGrant = eng.hisobla({
  oquvchilar: 500,
  tolov: 520000,
  grantLoyihaNom: 'Olimpiada',
  grantFan: 'Matematika',
  grantNarx: 520000,
  grantSoni: 30,
  grantFoiz: 70,
  grantMuddatOy: 3,
  grantUstozFoiz: 30
});
assert.equal(partialGrant.grantTushumOylik, 4680000, '70% grantda oʻquvchi 30% = 4 680 000 toʻlaydi');
assert.equal(partialGrant.grantSofOylikTasir, 0, 'Tushum 30% va ustoz 30% teng = 0');
assert.equal(partialGrant.tushum, 260000000 + 4680000);

console.log('✅ ALL CORE, GRANT & CHEGIRMA TESTS PASSED!');

console.log('✅ ALL TESTS PASSED!');
console.log('   Scenario A:', resA.status.toUpperCase(), '| Marja:', resA.marja.toFixed(1) + '%', '| Foyda:', eng.formatSom(resA.foyda));
console.log('   Scenario B:', resB.status.toUpperCase(), '| Marja:', resB.marja.toFixed(1) + '%', '| Ogohlar:', resB.ogohlar.length);
console.log('   Custom Extensibility: 16 steps verified, +1 mln custom item -> Jami:', eng.formatSom(resCustom.jami));
console.log('   SHA-256:', hash1, '!=', hash3);

// 7. Reja (aktiv + yangi) va aniq chegirma puli testi (500 + 50 = 550 x 400k = 220M - 20M = 200M)
const resPlan = eng.hisobla({
  oy: '2026-12',
  oquvchilar: 500,
  yangiOquvchilar: 50,
  tolov: 400000,
  chegirmaSoni: 40,
  chegirmaSumma: 20000000,
  oqituvchi_oylik: 60000000
});
assert.equal(resPlan.oquvchilar, 550);
assert.equal(resPlan.bruttoTushum, 220000000);
assert.equal(resPlan.chegirmaSumma, 20000000);
assert.equal(resPlan.tushum, 200000000);
console.log('   Plan + Exact Chegirma: 500+50=550 | Brutto 220M - 20M = Real 200M OK');
