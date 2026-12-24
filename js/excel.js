'use strict';

/* =====================================================================
   REGISTON BYUDJET PRO — PROFESSIONAL EXCEL (.XLSX) GENERATORI (excel.js)
   ExcelJS yordamida 100% brauzerda (offline!) 5 varaqli chiroyli Excel:
   1. Xulosa (Executive KPI + Rangli Status)
   2. Guruhlar va Me'yorlar (8 guruh tahlili + formula)
   3. Batafsil Moddalar (28 modda + SUM formula)
   4. Savollar va Ogohlar (15 savol + tavsiyalar)
   5. Telegram Bot Import (1 qatorli flat jadval — pivot uchun!)
   ===================================================================== */

const RegistonExcel = (function () {
  const ORANGE = 'FFE84E10';
  const DARK_ORANGE = 'FFA62F05';
  const SOFT_ORANGE = 'FFFFF1EB';
  const TEXT_DARK = 'FF1D1D1B';
  const TEXT_MUTED = 'FF5C5C58';
  const BORDER_GRAY = 'FFE5E0DC';
  const WHITE = 'FFFFFFFF';

  const THIN_BORDER = {
    top: { style: 'thin', color: { argb: BORDER_GRAY } },
    left: { style: 'thin', color: { argb: BORDER_GRAY } },
    bottom: { style: 'thin', color: { argb: BORDER_GRAY } },
    right: { style: 'thin', color: { argb: BORDER_GRAY } }
  };

  function statusColors(status) {
    if (status === 'yashil') return { bg: 'FFDCFCE7', fg: 'FF15803D' };
    if (status === 'sariq') return { bg: 'FFFEF3C7', fg: 'FFB45309' };
    return { bg: 'FFFEE2E2', fg: 'FFB91C1C' };
  }

  function styleHeaderRow(row, bgArgb) {
    row.height = 24;
    row.eachCell(function (cell) {
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: WHITE } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb || ORANGE } };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = THIN_BORDER;
    });
  }

  function applyBanner(ws, title, subtitle, lastColLetter) {
    ws.mergeCells('A1:' + lastColLetter + '1');
    const c1 = ws.getCell('A1');
    c1.value = safeExcelText(title);
    c1.font = { name: 'Calibri', size: 16, bold: true, color: { argb: WHITE } };
    c1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ORANGE } };
    c1.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    ws.getRow(1).height = 36;

    ws.mergeCells('A2:' + lastColLetter + '2');
    const c2 = ws.getCell('A2');
    c2.value = safeExcelText(subtitle);
    c2.font = { name: 'Calibri', size: 10, italic: true, color: { argb: WHITE } };
    c2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: DARK_ORANGE } };
    c2.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    ws.getRow(2).height = 20;
    ws.addRow([]);
  }

  async function buildWorkbook(n, j, lid) {
    if (typeof ExcelJS === 'undefined') {
      throw new Error('ExcelJS kutubxonasi yuklanmagan.');
    }
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Registon Byudjet Pro';
    wb.created = new Date();
    wb.subject = 'Filial oylik byudjeti — ' + oyNomi(j.oy);

    const st = STATUSLAR[n.status];
    const stCol = statusColors(n.status);
    const orgName = String(lid.korxona || 'Registon Oʻquv Markazi').trim();
    const branchName = String(lid.filial || 'Filial').trim();
    const metaSub = 'Korxona: ' + orgName + '  |  Filial: ' + branchName + '  |  Oy: ' + oyNomi(j.oy) +
      '  |  Kod: ' + (lid.kod || '—') + '  |  Imzo: ' + (lid.sha || '—');

    /* ----- 1-VARAQ: XULOSA ----- */
    const ws1 = wb.addWorksheet('Xulosa', { views: [{ showGridLines: false }] });
    ws1.columns = [{ width: 32 }, { width: 26 }, { width: 18 }, { width: 28 }];
    applyBanner(ws1, orgName.toUpperCase() + ' — OYLIK BYUDJET HISOBOTI', metaSub, 'D');

    const infoHeader = ws1.addRow(['ASOSIY MAʼLUMOTLAR', 'QIYMAT', 'HOLAT / KOʻRSATKICH', 'IZOH']);
    styleHeaderRow(infoHeader, DARK_ORANGE);

    const kpiRows = [
      ['Korxona / tashkilot', safeExcelText(orgName), 'Filial nomi', safeExcelText(branchName)],
      ['Masʼul shaxs', safeExcelText(lid.ism), 'Telefon', safeExcelText(lid.telKorinish || '')],
      ['Tuzilgan sana', safeExcelText(lid.sana || hozirVaqt()), 'Byudjet oyi', safeExcelText(oyNomi(j.oy))],
      ['Hisobot kodi', safeExcelText(lid.kod || '—'), 'Yaxlitlik SHA-256', safeExcelText(lid.sha || '—')],
      ['Platforma', 'Registon Byudjet Pro', 'Holat (Status)', safeExcelText(st.nom.toUpperCase())]
    ];
    kpiRows.forEach(function (r, idx) {
      const row = ws1.addRow(r);
      row.height = 22;
      row.eachCell(function (c, col) {
        c.border = THIN_BORDER;
        c.font = { name: 'Calibri', size: 11, bold: col === 1 || col === 3, color: { argb: TEXT_DARK } };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? SOFT_ORANGE : WHITE } };
        c.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      });
      if (idx === kpiRows.length - 1) {
        const sc = row.getCell(4);
        sc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: stCol.bg } };
        sc.font = { name: 'Calibri', size: 11, bold: true, color: { argb: stCol.fg } };
        sc.alignment = { vertical: 'middle', horizontal: 'center' };
      }
    });

    ws1.addRow([]);
    const finHead = ws1.addRow(['MOLIYAVIY KOʻRSATKICH', 'SUMMA / MIQDOR', 'ULUSH (%)', 'MEʼYOR / IZOH']);
    styleHeaderRow(finHead, ORANGE);

    const finData = [
      ['Pulli oʻquvchilar', n.oquvchilar, null, n.grantSoni ? ('Jami aktiv: ' + n.jamiAktivOquvchi + ' (Grant: +' + n.grantSoni + ')') : 'nafar', '#,##0'],
      ['Oʻrtacha oylik toʻlov (chek)', n.tolov, null, 'soʻm / oʻquvchi', '#,##0'],
      ['Reja TUSHUM (real kassa)', n.tushum, 1, n.chegirmaSumma ? ('Chegirma ayirildi: -' + formatSon(n.chegirmaSumma)) : '100% asos', '#,##0'],
      ['Jami XARAJAT', n.jami, n.tushum > 0 ? n.jami / n.tushum : null, n.moddalar.length + ' ta modda' + (n.grantJamiXarajat ? ' (Grant bilan)' : ''), '#,##0'],
      ['Reja SOF FOYDA', n.foyda, n.marja !== null ? n.marja / 100 : null, 'Maqsad: marja ≥ 25%', '#,##0'],
      ['Oʻqituvchi oylik + avans', n.oqituvchi, n.oqituvchiUlush !== null ? n.oqituvchiUlush / 100 : null, 'Meʼyor: 30% (' + formatSon(n.oqituvchiReja) + ')' + (n.grantUstozXarajat ? ' · Grant: +' + formatSon(n.grantUstozXarajat) : ''), '#,##0'],
      ['Ijtimoiy soliq', n.soliq, n.tushum > 0 ? n.soliq / n.tushum : null, 'Rasmiy xodimlar boʻyicha', '#,##0']
    ];
    finData.forEach(function (fd, idx) {
      const row = ws1.addRow([fd[0], fd[1], fd[2], safeExcelText(fd[3])]);
      row.height = 23;
      const isKey = idx === 2 || idx === 3 || idx === 4;
      row.eachCell(function (c, col) {
        c.border = THIN_BORDER;
        c.font = { name: 'Calibri', size: 11, bold: isKey || col === 1, color: { argb: TEXT_DARK } };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isKey ? SOFT_ORANGE : WHITE } };
        if (col === 2) {
          c.numFmt = fd[4];
          c.alignment = { vertical: 'middle', horizontal: 'right' };
        } else if (col === 3) {
          if (fd[2] !== null) c.numFmt = '0.0%';
          c.alignment = { vertical: 'middle', horizontal: 'center' };
        } else {
          c.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
        }
      });
    });

    ws1.addRow([]);
    ws1.mergeCells('A' + (ws1.rowCount + 1) + ':D' + (ws1.rowCount + 1));
    const xul = ws1.getRow(ws1.rowCount);
    xul.getCell(1).value = safeExcelText('Xulosa: ' + n.xulosa + ' | Keyingi qadam: ' + keyingiQadamMatni(n));
    xul.getCell(1).font = { name: 'Calibri', size: 11, bold: true, color: { argb: stCol.fg } };
    xul.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: stCol.bg } };
    xul.getCell(1).alignment = { vertical: 'middle', horizontal: 'left', indent: 1, wrapText: true };
    xul.height = 30;

    ws1.addRow([]);
    const signTitle = ws1.addRow(['IMZOLAR', 'F.I.SH.', 'IMZO', 'SANA']);
    styleHeaderRow(signTitle, 'FF5C5C58');
    [['Filial rahbari', safeExcelText(lid.ism), '______________', safeExcelText(bugun())],
     ['Moliya boʻlimi', '', '______________', '____.__.20__']].forEach(function (sr) {
      const r = ws1.addRow(sr);
      r.height = 28;
      r.eachCell(function (c) {
        c.border = THIN_BORDER;
        c.font = { name: 'Calibri', size: 11, color: { argb: TEXT_DARK } };
        c.alignment = { vertical: 'middle', horizontal: 'center' };
      });
    });

    /* ----- 2-VARAQ: GURUHLAR VA ME'YORLAR ----- */
    const ws2 = wb.addWorksheet('Guruhlar va Meyorlar');
    ws2.columns = [
      { width: 6 }, { width: 28 }, { width: 18 }, { width: 12 },
      { width: 12 }, { width: 18 }, { width: 18 }, { width: 14 }, { width: 42 }
    ];
    applyBanner(ws2, 'XARAJAT GURUHLARI VA MEʼYORLAR TAHLILI', metaSub, 'I');
    const gHead = ws2.addRow(['№', 'Guruh nomi', 'Summa (soʻm)', 'Ulush %', 'Meʼyor %', 'Meʼyor (soʻm)', 'Ortiqcha (soʻm)', 'Holat', 'Tavsiya']);
    styleHeaderRow(gHead, ORANGE);

    n.guruhlar.forEach(function (g, i) {
      const row = ws2.addRow([
        i + 1,
        safeExcelText(g.nom),
        g.summa,
        g.ulush !== null ? g.ulush / 100 : null,
        g.meyor !== null && g.meyor !== undefined ? g.meyor / 100 : null,
        g.meyorSumma !== null ? g.meyorSumma : null,
        g.ortiqcha,
        g.meyor === null ? 'Meʼyor yoʻq' : (g.oshgan ? 'OSHGʻAN' : 'Meʼyorda'),
        safeExcelText(g.oshgan ? (g.tavsiya || '') : '—')
      ]);
      row.height = 24;
      row.eachCell(function (c, col) {
        c.border = THIN_BORDER;
        c.font = { name: 'Calibri', size: 10, color: { argb: TEXT_DARK } };
        if (col === 3 || col === 6 || col === 7) {
          c.numFmt = '#,##0';
          c.alignment = { vertical: 'middle', horizontal: 'right' };
        } else if (col === 4 || col === 5) {
          if (c.value !== null) c.numFmt = '0.0%';
          c.alignment = { vertical: 'middle', horizontal: 'center' };
        } else if (col === 1 || col === 8) {
          c.alignment = { vertical: 'middle', horizontal: 'center' };
        } else {
          c.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
        }
      });
      const hc = row.getCell(8);
      if (g.oshgan) {
        hc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
        hc.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFB91C1C' } };
      } else if (g.meyor !== null) {
        hc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } };
        hc.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF15803D' } };
      }
    });

    const gLast = 4 + n.guruhlar.length;
    const gTot = ws2.addRow(['', 'JAMI', { formula: 'SUM(C5:C' + gLast + ')' }, { formula: 'SUM(D5:D' + gLast + ')' }, '', '', { formula: 'SUM(G5:G' + gLast + ')' }, '', '']);
    gTot.height = 25;
    gTot.eachCell(function (c, col) {
      c.border = THIN_BORDER;
      c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: TEXT_DARK } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SOFT_ORANGE } };
      if (col === 3 || col === 7) c.numFmt = '#,##0';
      if (col === 4) c.numFmt = '0.0%';
      c.alignment = { vertical: 'middle', horizontal: col === 3 || col === 7 ? 'right' : col === 4 ? 'center' : 'left' };
    });

    /* ----- 3-VARAQ: BATAFSIL MODDALAR ----- */
    const ws3 = wb.addWorksheet('Batafsil Moddalar');
    ws3.columns = [{ width: 6 }, { width: 22 }, { width: 28 }, { width: 18 }, { width: 12 }, { width: 42 }];
    applyBanner(ws3, 'BARCHA ' + n.moddalar.length + ' TA XARAJAT MODDASI', metaSub, 'F');
    const mHead = ws3.addRow(['№', 'Guruh', 'Modda nomi', 'Summa (soʻm)', 'Ulush %', 'Izoh']);
    styleHeaderRow(mHead, ORANGE);

    n.moddalar.forEach(function (m, i) {
      const g = GURUHLAR.find(function (x) { return x.id === m.guruh; });
      const row = ws3.addRow([
        i + 1,
        safeExcelText(g ? g.qisqa : m.guruh),
        safeExcelText(m.nom),
        m.summa,
        m.ulush !== null ? m.ulush / 100 : null,
        safeExcelText(m.izoh || '')
      ]);
      row.height = 21;
      row.eachCell(function (c, col) {
        c.border = THIN_BORDER;
        c.font = { name: 'Calibri', size: 10, color: { argb: m.summa > 0 ? TEXT_DARK : TEXT_MUTED } };
        if (i % 2 === 1) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAF8F6' } };
        if (col === 4) { c.numFmt = '#,##0'; c.alignment = { vertical: 'middle', horizontal: 'right' }; }
        else if (col === 5) { if (c.value !== null) c.numFmt = '0.0%'; c.alignment = { vertical: 'middle', horizontal: 'center' }; }
        else if (col === 1) { c.alignment = { vertical: 'middle', horizontal: 'center' }; }
        else { c.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true }; }
      });
    });
    const mLast = 4 + n.moddalar.length;
    const mTot = ws3.addRow(['', '', 'JAMI XARAJAT', { formula: 'SUM(D5:D' + mLast + ')' }, { formula: 'SUM(E5:E' + mLast + ')' }, '']);
    mTot.height = 25;
    mTot.eachCell(function (c, col) {
      c.border = THIN_BORDER;
      c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: TEXT_DARK } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SOFT_ORANGE } };
      if (col === 4) { c.numFmt = '#,##0'; c.alignment = { vertical: 'middle', horizontal: 'right' }; }
      else if (col === 5) { c.numFmt = '0.0%'; c.alignment = { vertical: 'middle', horizontal: 'center' }; }
      else { c.alignment = { vertical: 'middle', horizontal: 'left' }; }
    });

    /* ----- 4-VARAQ: SAVOLLAR VA OGOHLANTIRISHLAR ----- */
    const ws4 = wb.addWorksheet('Savollar va Ogohlar');
    ws4.columns = [{ width: 28 }, { width: 64 }];
    applyBanner(ws4, 'QOSHIMCHA JAVOBLAR, OGOHLANTIRISHLAR VA TAVSIYALAR', metaSub, 'B');
    styleHeaderRow(ws4.addRow(['Boʻlim', 'Matn']), DARK_ORANGE);
    const notes = [
      ['13. Asosiy maqsad', tanlovMatni('maqsad', j.maqsad)],
      ['14. Xarajat oʻzgarishi', tanlovMatni('ozgarish', j.ozgarish)],
      ['15. Katta xarajat bormi?', tanlovMatni('hayoq', j.katta_xarajat)],
      ['Katta xarajat izohi', j.katta_xarajat === 'ha' ? (j.katta_izoh || '—') : '—']
    ];
    n.ogohlar.forEach(function (o, i) { notes.push(['Ogohlantirish ' + (i + 1), o]); });
    n.tavsiyalar.forEach(function (t, i) { notes.push(['Tavsiya ' + (i + 1), t]); });
    if (j.customAnswers && typeof j.customAnswers === 'object') {
      Object.keys(j.customAnswers).forEach(function (k) {
        if (j.customAnswers[k]) notes.push(['Qoʻshimcha (' + k + ')', j.customAnswers[k]]);
      });
    }
    notes.forEach(function (nr) {
      const r = ws4.addRow([safeExcelText(nr[0]), safeExcelText(nr[1])]);
      r.height = 24;
      r.eachCell(function (c, col) {
        c.border = THIN_BORDER;
        c.font = { name: 'Calibri', size: 10, bold: col === 1, color: { argb: TEXT_DARK } };
        c.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
      });
    });

    /* ----- 5-VARAQ: TELEGRAM BOT IMPORT (FLAT TABLE) ----- */
    const ws5 = wb.addWorksheet('Bot Import');
    const flatHeaders = ['Kod', 'SHA256', 'Sana', 'Korxona', 'Filial', 'Oy', 'Masul', 'Telefon', 'Status', 'Oquvchilar', 'Chek', 'Tushum', 'JamiXarajat', 'Foyda', 'MarjaFoiz', 'Maqsad', 'KattaXarajat', 'KattaIzoh']
      .concat(MODDALAR.map(function (m) { return m.id; }));
    const flatValues = [
      safeExcelText(lid.kod || ''), safeExcelText(lid.sha || ''), safeExcelText(lid.sana || hozirVaqt()),
      safeExcelText(lid.korxona || ''), safeExcelText(lid.filial || ''), safeExcelText(j.oy || ''), safeExcelText(lid.ism || ''),
      safeExcelText(lid.telKorinish || ''), safeExcelText(st.nom),
      n.oquvchilar, n.tolov, n.tushum, n.jami, n.foyda,
      n.marja !== null ? Number(n.marja.toFixed(2)) : 0,
      safeExcelText(tanlovMatni('maqsad', j.maqsad)),
      safeExcelText(tanlovMatni('hayoq', j.katta_xarajat)),
      safeExcelText(j.katta_xarajat === 'ha' ? (j.katta_izoh || '') : '')
    ].concat(MODDALAR.map(function (m) { return son(j[m.id]); }));

    const rH = ws5.addRow(flatHeaders);
    styleHeaderRow(rH, ORANGE);
    const rV = ws5.addRow(flatValues);
    rV.eachCell(function (c, col) {
      c.border = THIN_BORDER;
      c.font = { name: 'Calibri', size: 10 };
      if ((col >= 10 && col <= 14) || col >= 19) c.numFmt = '#,##0';
    });
    ws5.columns.forEach(function (c) { c.width = 16; });

    return wb;
  }

  async function generateBlob(n, j, lid) {
    const wb = await buildWorkbook(n, j, lid);
    const buf = await wb.xlsx.writeBuffer();
    return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  // Arxivdagi barcha oylarni BITTA umumiy Excel fayliga yig'ish!
  async function generateArchiveBlob(records) {
    if (typeof ExcelJS === 'undefined') throw new Error('ExcelJS kutubxonasi yuklanmagan.');
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Registon Byudjet Pro';
    const ws = wb.addWorksheet('Barcha Oylar');
    const cols = ['Kod', 'Sana', 'Korxona', 'Filial', 'Oy', 'Masul', 'Status', 'Oquvchilar', 'Chek', 'Tushum', 'Xarajat', 'Foyda', 'Marja%']
      .concat(GURUHLAR.map(function (g) { return g.qisqa; }));
    applyBanner(ws, 'REGISTON BYUDJET PRO — UMUMIY ARXIV JADVALI', 'Jami yozuvlar: ' + records.length + ' | Eksport: ' + hozirVaqt(), 'U');
    styleHeaderRow(ws.addRow(cols), ORANGE);

    records.forEach(function (rec, idx) {
      const n = hisobla(rec.javob, rec.meyorlar);
      const rowVals = [
        safeExcelText(rec.lid.kod), safeExcelText(rec.lid.sana), safeExcelText(rec.lid.korxona || ''), safeExcelText(rec.lid.filial),
        safeExcelText(oyNomi(rec.javob.oy)), safeExcelText(rec.lid.ism), safeExcelText(STATUSLAR[n.status].nom),
        n.oquvchilar, n.tolov, n.tushum, n.jami, n.foyda,
        n.marja !== null ? n.marja / 100 : 0
      ].concat(n.guruhlar.map(function (g) { return g.summa; }));
      const r = ws.addRow(rowVals);
      r.height = 22;
      r.eachCell(function (c, col) {
        c.border = THIN_BORDER;
        c.font = { name: 'Calibri', size: 10, color: { argb: TEXT_DARK } };
        if (idx % 2 === 1) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAF8F6' } };
        if ((col >= 8 && col <= 12) || col >= 14) c.numFmt = '#,##0';
        if (col === 13) c.numFmt = '0.0%';
      });
    });
    ws.columns.forEach(function (c, i) { c.width = i < 7 ? 18 : 15; });
    const buf = await wb.xlsx.writeBuffer();
    return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  function downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1500);
  }

  return { buildWorkbook, generateBlob, generateArchiveBlob, downloadBlob };
})();
