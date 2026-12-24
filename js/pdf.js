'use strict';

/* =====================================================================
   REGISTON BYUDJET PRO — IMZOLANADIGAN PDF GENERATORI (pdf.js)
   jsPDF 2.x uchun to'g'ri alohida shrift oilalari (Mont, MontXB) —
   "Cannot read properties of undefined (reading 'widths')" xatosiz!
   ===================================================================== */

const RegistonPdf = (function () {
  let fontCache = null;

  function arrayBufferToBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  }

  async function fetchFontBuf(fileName) {
    const paths = ['fonts/' + fileName, '../fonts/' + fileName];
    for (let i = 0; i < paths.length; i++) {
      try {
        const r = await fetch(paths[i]);
        if (r.ok) return r.arrayBuffer();
      } catch (_) {}
    }
    return null;
  }

  async function loadFonts() {
    if (fontCache) return fontCache;
    try {
      const [reg, bold] = await Promise.all([
        fetchFontBuf('Montserrat-Regular.ttf'),
        fetchFontBuf('Montserrat-ExtraBold.ttf')
      ]);
      if (!reg || !bold) return null;
      fontCache = {
        reg: arrayBufferToBase64(reg),
        bold: arrayBufferToBase64(bold)
      };
      return fontCache;
    } catch (_) {
      return null;
    }
  }

  async function generateBlob(n, j, lid) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      throw new Error('jsPDF yuklanmagan.');
    }
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    const fonts = await loadFonts();
    let fReg = 'helvetica';
    let fBold = 'helvetica';
    let styleReg = 'normal';
    let styleBold = 'bold';

    if (fonts) {
      doc.addFileToVFS('Montserrat-Regular.ttf', fonts.reg);
      doc.addFont('Montserrat-Regular.ttf', 'Mont', 'normal');
      doc.addFileToVFS('Montserrat-ExtraBold.ttf', fonts.bold);
      doc.addFont('Montserrat-ExtraBold.ttf', 'MontXB', 'normal');
      fReg = 'Mont';
      fBold = 'MontXB';
      styleReg = 'normal';
      styleBold = 'normal';
    }

    function useFont(isBold) {
      doc.setFont(isBold ? fBold : fReg, isBold ? styleBold : styleReg);
    }

    const st = STATUSLAR[n.status];
    const orgName = String(lid.korxona || 'Registon Oʻquv Markazi').trim();
    const branchName = String(lid.filial || 'Filial').trim();
    // Header Banner
    doc.setFillColor(232, 78, 16);
    doc.rect(0, 0, 210, 32, 'F');
    doc.setTextColor(255, 255, 255);
    useFont(true);
    doc.setFontSize(16);
    doc.text(orgName.slice(0, 36).toUpperCase() + ' — BYUDJET', 14, 15);
    useFont(false);
    doc.setFontSize(10);
    doc.text(branchName + '  |  ' + oyNomi(j.oy) + '  |  Kod: ' + (lid.kod || '-') + '  |  SHA: ' + (lid.sha || '-'), 14, 24);

    // Summary Box
    doc.setTextColor(29, 29, 27);
    useFont(true);
    doc.setFontSize(12);
    doc.text('Status: ' + st.nom.toUpperCase() + ' (' + formatFoiz(n.marja) + ' marja)', 14, 44);
    useFont(false);
    doc.setFontSize(10);
    doc.text('Masʼul: ' + (lid.ism || '-') + '   |   Tel: ' + (lid.telKorinish || '-') + '   |   Sana: ' + (lid.sana || bugun()), 14, 51);

    const kpis = [
      ['Oʻquvchilar (pulli)', formatSon(n.oquvchilar) + (n.grantSoni ? (' + ' + n.grantSoni + ' grant = ' + n.jamiAktivOquvchi + ' aktiv') : ' nafar')],
      ['Oʻrtacha chek', formatSon(n.tolov) + (n.chegirmaSumma ? (' (Chegirma: -' + formatSon(n.chegirmaSumma) + ')') : ' soʻm')],
      ['Real Tushum', formatSon(n.tushum) + ' soʻm'],
      ['Jami xarajat' + (n.grantJamiXarajat ? ' (Grant bilan)' : ''), formatSon(n.jami) + ' soʻm'],
      ['Sof foyda', formatSon(n.foyda) + ' soʻm']
    ];
    let y = 62;
    kpis.forEach(function (k, idx) {
      doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 241 : 246, idx % 2 === 0 ? 235 : 244);
      doc.rect(14, y - 5, 182, 9, 'F');
      useFont(true);
      doc.text(k[0], 18, y + 1);
      useFont(false);
      doc.text(k[1], 192, y + 1, { align: 'right' });
      y += 9;
    });

    // Groups
    y += 8;
    useFont(true);
    doc.setFontSize(12);
    doc.text('Xarajat guruhlari va meʼyorlar', 14, y);
    y += 6;
    doc.setFontSize(9.5);
    n.guruhlar.forEach(function (g) {
      useFont(g.oshgan);
      doc.setTextColor(g.oshgan ? 185 : 29, g.oshgan ? 28 : 29, g.oshgan ? 28 : 27);
      doc.text(g.qisqa, 14, y);
      doc.text(formatSon(g.summa) + ' soʻm', 95, y, { align: 'right' });
      doc.text(formatFoiz(g.ulush) + (g.meyor !== null ? ' / ' + g.meyor + '%' : ''), 138, y, { align: 'right' });
      doc.text(g.oshgan ? '+' + formatSon(g.ortiqcha) : 'Meʼyorda', 196, y, { align: 'right' });
      y += 7;
    });

    if (n.ogohlar.length) {
      y += 6;
      doc.setTextColor(180, 83, 9);
      useFont(true);
      doc.setFontSize(11);
      doc.text('Tekshiring:', 14, y);
      y += 6;
      useFont(false);
      doc.setFontSize(9);
      n.ogohlar.forEach(function (o) {
        const lines = doc.splitTextToSize('• ' + o, 180);
        doc.text(lines, 14, y);
        y += lines.length * 5;
      });
    }

    // Page 2: All items + Signatures
    doc.addPage();
    doc.setFillColor(232, 78, 16);
    doc.rect(0, 0, 210, 18, 'F');
    doc.setTextColor(255, 255, 255);
    useFont(true);
    doc.setFontSize(12);
    doc.text('BATAFSIL XARAJAT MODDALARI (' + n.moddalar.length + ' TA)', 14, 12);

    y = 28;
    doc.setTextColor(29, 29, 27);
    doc.setFontSize(8.5);
    n.moddalar.forEach(function (m, i) {
      if (y > 265) { doc.addPage(); y = 20; }
      if (i % 2 === 0) {
        doc.setFillColor(249, 246, 244);
        doc.rect(14, y - 4, 182, 5.8, 'F');
      }
      useFont(false);
      doc.text((i + 1) + '. ' + m.nom, 16, y);
      doc.text(formatSon(m.summa) + ' soʻm', 155, y, { align: 'right' });
      doc.text(formatFoiz(m.ulush), 194, y, { align: 'right' });
      y += 5.8;
    });

    y += 14;
    useFont(true);
    doc.setFontSize(10);
    doc.text('Filial rahbari: ' + (lid.ism || '_________________'), 14, y);
    doc.text('Imzo: ___________________', 120, y);
    y += 14;
    doc.text('Moliya boʻlimi: ___________________', 14, y);
    doc.text('Sana: ____.__.20____', 120, y);

    return doc.output('blob');
  }

  return { generateBlob };
})();
