'use strict';

/* =====================================================================
   REGISTON BYUDJET PRO — AI MOLIYAVIY ANALIZ VA MASLAHATCHI (ai.js)
   Hamma profillarda (Oddiy foydalanuvchi, Admin, Boss) ko'rinadi!
   2 rejim:
   1) Aqlli lokal tahlil (100% bepul, $0, internetsiz ham ishlaydi)
   2) Haqiqiy Gemini AI (Worker /ai-analyze yoki Sozlamalardagi Gemini Key)
   ===================================================================== */

const RegistonAI = (function () {
  function localDeepAnalysis(n, j, lid) {
    const insights = [];
    const risks = [];
    const actions = [];

    // 1. Foyda va marja diagnostikasi + nechta o'quvchi kerak?
    let score = 100;
    if (n.tushum <= 0) {
      score = 10;
      risks.push('Tushum kiritilmagan — avval oʻquvchilar soni va oʻrtacha toʻlovni kiriting.');
    } else {
      if (n.marja < 10) score -= 40;
      else if (n.marja < 25) score -= 20;

      if (n.status !== 'yashil' && n.tolov > 0 && n.yashilUchun > 0) {
        // 25% marjaga chiqish uchun qo'shimcha tushum: hozirgi jami / 0.75 = kerakli tushum
        const neededRev = Math.ceil(n.jami / 0.75);
        const extraRev = Math.max(0, neededRev - n.tushum);
        const extraStudents = Math.ceil(extraRev / n.tolov);
        insights.push('Yashil holat (25% marja) uchun xarajatlarni ' + formatMlnSom(n.yashilUchun) + ' ga qisqartiring YOKI oʻrtacha chekdan ' + extraStudents + ' nafar qoʻshimcha faol oʻquvchi jalb qiling.');
      } else if (n.status === 'yashil') {
        insights.push('Moliyaviy sogʻliq aʼlo (' + formatFoiz(n.marja) + ' marja). Ushbu surʼatda oyiga ' + formatMlnSom(n.foyda) + ' sof foyda kutilmoqda.');
      }
    }

    // 2. O'qituvchi ulushi tahlili (30% standart)
    if (n.tushum > 0) {
      const diff = n.oqituvchiUlush - OQITUVCHI_FOIZI;
      if (diff > OQITUVCHI_RUXSAT) {
        score -= 15;
        risks.push('Oʻqituvchi ish haqi fondi ' + formatFoiz(n.oqituvchiUlush) + ' (meʼyor 30%). Sababi guruhlar zichligi past (<10 oʻquvchi) boʻlishi mumkin.');
        actions.push('Kichik guruhlarni birlashtiring va har guruhda oʻrtacha 10+ faol oʻquvchi meʼyorini tekshiring.');
      } else if (n.oqituvchi === 0) {
        score -= 15;
        risks.push('Oʻqituvchi oylik va avansi 0 kiritilgan — tekshiring.');
      } else {
        insights.push('Oʻqituvchi fondi tushumning ' + formatFoiz(n.oqituvchiUlush) + ' qismini tashkil qiladi (30% meʼyorga mos).');
      }
    }

    // 3. Eng katta 3 xarajat moddasi (Pareto)
    const topItems = n.moddalar.filter(function (m) { return m.summa > 0; }).sort(function (a, b) { return b.summa - a.summa; }).slice(0, 3);
    if (topItems.length && n.jami > 0) {
      const topSum = topItems.reduce(function (s, m) { return s + m.summa; }, 0);
      const topPct = (topSum / n.jami * 100).toFixed(0);
      insights.push('Jami xarajatning ' + topPct + '% qismi atigi 3 ta moddaga ketmoqda: ' + topItems.map(function (m) { return m.nom + ' (' + formatMln(m.summa) + ')'; }).join(', ') + '.');
      actions.push('Eng katta 3 moddani bor-yoʻgʻi 5% optimallashtirish oyiga ' + formatMlnSom(Math.round(topSum * 0.05)) + ' qoʻshimcha foyda beradi.');
    }

    // 4. Oshgan guruhlar
    n.oshganlar.forEach(function (g) {
      score -= 10;
      risks.push(g.qisqa + ' guruhi meʼyordan +' + formatMlnSom(g.ortiqcha) + ' oshgan (' + formatFoiz(g.ulush) + ' / ' + g.meyor + '%).');
      if (g.tavsiya) actions.push(g.tavsiya);
    });

    // 5. Marketing samaradorligi
    const mkt = n.guruhlar.find(function (g) { return g.id === 'marketing'; });
    if (mkt && mkt.summa === 0 && j.maqsad === 'osish') {
      risks.push('Maqsad «Oʻsish» tanlangan, lekin Marketing xarajati 0 — oʻquvchi oqimi qayerdan kelishini aniqlang.');
    }

    // 6. Unit-Ekonomika (Zararsizlik / Break-even) & Cash Flow (ДДС — kassaviy uzilish xavfi)
    if (n.tushum > 0 && n.zararsizlikOquvchi > 0) {
      const zaxira = n.oquvchilar - n.zararsizlikOquvchi;
      insights.push(
        'Unit-ekonomika (P&L): zararsizlik nuqtasi ' + n.zararsizlikOquvchi + ' nafar oʻquvchi (' +
        (zaxira >= 0 ? '+' + zaxira + ' nafar xavfsizlik zaxirasi' : Math.abs(zaxira) + ' nafar yetmayapti') +
        '), 1 oʻquvchidan sof foyda ' + formatSon(n.birOquvchiFoyda) + ' soʻm.'
      );
    }
    if (n.tushum > 0 && n.cashGapXavfi > 45) {
      risks.push('Cash Flow (ДДС) xavfi: arenda va avanslar oy boshida tushumning ' + formatFoiz(n.cashGapXavfi) + ' qismini band qilmoqda (kassaviy uzilish xavfi).');
      actions.push('Kassaviy uzilish (Cash Gap) boʻlmasligi uchun oʻquvchi toʻlovlarini oyning 1–10-kunlarida yigʻishni kuchaytiring.');
    } else if (n.tushum > 0) {
      insights.push('Cash Flow (ДДС): oy boshidagi majburiy toʻlov yuklamasi ' + formatFoiz(n.cashGapXavfi) + ' — kassa oqimi barqaror.');
    }

    // 7. Grant / Olimpiada va Chegirma ta'siri (+ yoki - tahlil)
    if (n.grantSoni > 0 || n.grantJamiXarajat > 0) {
      const loyihaSarlavha = (n.grantLoyihaNom || 'Grant') + (n.grantFan ? ' · ' + n.grantFan : '');
      insights.push(
        'Loyiha (' + loyihaSarlavha + ', ' + n.grantFoiz + '% grant × ' + n.grantMuddatOy + ' oy): Jami aktiv ' + n.jamiAktivOquvchi +
        ' nafar (' + n.oquvchilar + ' pulli + ' + n.grantSoni + ' grant). Grant talabalaridan tushum: ' + formatMlnSom(n.grantTushumOylik) +
        '/oy, ustoz oyligi (' + n.grantUstozFoiz + '%): ' + formatMlnSom(n.grantUstozXarajat) + '/oy (' + n.grantMuddatOy + ' oyda: ' + formatMlnSom(n.grantMuddatJamiTasir) + ').'
      );
      if (n.grantSofOylikTasir < 0) {
        risks.push(
          loyihaSarlavha + ' joriy oyda sof foydani ' + formatMlnSom(n.grantSofOylikTasir) + ' ga kamaytiradi (aktiv oʻsdi, xarajat qoʻshildi).'
        );
      } else if (n.grantSofOylikTasir > 0) {
        insights.push(loyihaSarlavha + ' qisman toʻlov hisobiga ustoz xarajatini qoplab +' + formatMlnSom(n.grantSofOylikTasir) + ' foyda bermoqda.');
      }
      if (n.grantSofOylikTasir < 0 && n.grantQoplashOquvchi > 0) {
        actions.push('Grant zararini qoplash uchun keyingi oyda kamida ' + n.grantQoplashOquvchi + ' nafar pulli oʻquvchini saqlab qolish shart.');
      }
    }
    if (n.chegirmaSumma > 0) {
      insights.push('Chegirma taʼsiri: ' + n.chegirmaSoni + ' nafar oʻquvchiga ' + n.chegirmaFoiz + '% chegirma berilgan — real tushum ' + formatMlnSom(n.chegirmaSumma) + ' ga kamaydi.');
    }

    score = Math.max(5, Math.min(100, score));
    const orgPrefix = lid.korxona ? (lid.korxona + ' — ') : '';
    return {
      source: 'Smart Moliyaviy Analiz ($0)',
      score: score,
      summary: orgPrefix + (lid.filial || 'Filial') + ' (' + oyNomi(j.oy) + ') boʻyicha umumiy byudjet indeksi: ' + score + '/100.',
      insights: insights,
      risks: risks.concat(n.ogohlar || []),
      actions: actions,
      rawText: ''
    };
  }

  function buildPrompt(n, j, lid, userQuestion) {
    const top = n.moddalar.filter(function (m) { return m.summa > 0; }).sort(function (a, b) { return b.summa - a.summa; }).slice(0, 6)
      .map(function (m) { return m.nom + ': ' + formatSon(m.summa) + ' (' + formatFoiz(m.ulush) + ')'; }).join('; ');
    const grps = n.guruhlar.map(function (g) { return g.qisqa + ': ' + formatFoiz(g.ulush) + (g.meyor ? ' [meʼyor ' + g.meyor + '%]' : ''); }).join('; ');

    return 'Siz tajribali moliya direktori va biznes maslahatchisisiz. Oʻzbek tilida loʻnda, faktlarga asoslangan (suvli gaplarsiz!) tahlil va amaliy maslahat bering.\n\n' +
      'Korxona: ' + (lid.korxona || 'Registon Oʻquv Markazi') + ' | Filial: ' + (lid.filial || 'Filial') + ' | Oy: ' + oyNomi(j.oy) + '\n' +
      'Oʻquvchilar: ' + n.oquvchilar + ' nafar pulli' + (n.grantSoni ? (' + ' + n.grantSoni + ' nafar bepul grant (Jami aktiv: ' + n.jamiAktivOquvchi + ')') : '') + ' (Break-even: ' + n.zararsizlikOquvchi + ' nafar) | Chek: ' + formatSon(n.tolov) + ' soʻm' +
      (n.chegirmaSumma ? ' | Chegirma: -' + formatSon(n.chegirmaSumma) + ' soʻm' : '') +
      (n.grantJamiXarajat ? ' | Grant xarajati (' + (n.grantFan || 'Fan') + '): ' + formatSon(n.grantJamiXarajat) + ' soʻm' : '') + '\n' +
      'P&L: Tushum ' + formatSon(n.tushum) + ' | Xarajat ' + formatSon(n.jami) + ' | Sof foyda ' + formatSon(n.foyda) + ' (' + formatFoiz(n.marja) + ') | Cash Flow oy boshi yuklamasi: ' + formatFoiz(n.cashGapXavfi) + '\n' +
      'Status: ' + STATUSLAR[n.status].nom + '\n' +
      'Guruhlar: ' + grps + '\n' +
      'Eng katta moddalar: ' + top + '\n' +
      'Ogohlantirishlar: ' + (n.ogohlar.join(' | ') || 'Yoʻq') + '\n' +
      (userQuestion ? '\nFoydalanuvchi savoli: ' + userQuestion : '\n1) Asosiy xulosa va 3 ta xavf\n2) Foyda va marjani oshirish uchun 3 ta aniq qadam (raqamlar bilan)');
  }

  async function analyze(n, j, lid, secrets, userQuestion) {
    const local = localDeepAnalysis(n, j, lid);
    const prompt = buildPrompt(n, j, lid, userQuestion);
    const proxyUrl = String((secrets && secrets.proxyUrl) || '').trim();
    const geminiKey = String((secrets && secrets.geminiKey) || '').trim();

    // 1. Worker /ai-analyze orqali (kalit serverda!)
    if (proxyUrl) {
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (secrets.accessKey) headers['X-Registon-Key'] = secrets.accessKey;
        const r = await fetch(proxyUrl.replace(/\/$/, '') + '/ai-analyze', {
          method: 'POST',
          headers: headers,
          body: JSON.stringify({ prompt: prompt })
        });
        const d = await r.json().catch(function () { return {}; });
        if (r.ok && d.ok && d.text) {
          local.source = 'Gemini AI (Server)';
          local.rawText = d.text;
          return local;
        }
      } catch (_) {}
    }

    // 2. To'g'ridan-to'g'ri Gemini API (agar Admin/Boss Gemini kalit kiritgan bo'lsa)
    if (geminiKey) {
      try {
        const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + encodeURIComponent(geminiKey), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        const d = await r.json();
        const txt = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].text;
        if (txt) {
          local.source = 'Gemini 2.5 Flash AI';
          local.rawText = txt;
          return local;
        }
      } catch (_) {}
    }

    if (userQuestion) {
      local.rawText = local.summary + '\n\n' +
        'Savolingiz boʻyicha lokal hisob:\n• ' + local.insights.concat(local.actions).join('\n• ') +
        '\n\n(Jonli suhbatli AI uchun Admin/Boss Sozlamalarda Gemini API kaliti yoki Worker ulang.)';
    }
    return local;
  }

  return { analyze, localDeepAnalysis };
})();
