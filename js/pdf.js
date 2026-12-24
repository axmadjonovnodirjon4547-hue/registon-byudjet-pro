'use strict';

/* =====================================================================
   REGISTON BYUDJET PRO — IMZOLANADIGAN PDF GENERATORI (pdf.js)
   Excel bilan birga ixtiyoriy ravishda 2 sahifali A4 PDF ham beradi.
   ===================================================================== */

const RegistonPdf = (function () {
  let fontCache = null;

  function arrayBufferToBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  async function loadFonts() {
    if (fontCache) return fontCache;
    try {
      const [reg, bold] = await Promise.all([
        fetch('fonts/Montserrat-Regular.ttf').then(function (r) { return r.arrayBuffer(); }),
        fetch('fonts/Montserrat-ExtraBold.ttf').then(function (r) { return r.arrayBuffer(); })
      ]);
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
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    const fonts = await loadFonts();
    let fName = 'helvetica';
    if (fonts) {
      doc.addFileToVFS('Montserrat-Regular.ttf', fonts.reg);
      doc.addFont('Montserrat-Regular.ttf', 'Montserrat', 'normal');
      doc.addFileToVFS('Montserrat-ExtraBold.ttf', fonts.bold);
      doc.addFont('Montserrat-ExtraBold.ttf', 'Montserrat', 'bold');
      fName = 'Montserrat';
    }

    const st = STATUSLAR[n.status];
    // Header Banner
    doc.setFillColor(232, 78, 16);
    doc.rect(0, 0, 210, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont(fName, 'bold');
    doc.setFontSize(17);
    doc.text('REGISTON — FILIAL BYUDJETI', 14, 15);
    doc.setFont(fName, 'normal');
    doc.setFontSize(10);
    doc.text((lid.filial || 'Dangara filiali') + '  |  ' + oyNomi(j.oy) + '  |  Kod: ' + (lid.kod || '-') + '  |  SHA: ' + (lid.sha || '-'), 14, 24);

    // Summary Box
    doc.setTextColor(29, 29, 27);
    doc.setFont(fName, 'bold');
    doc.setFontSize(12);
    doc.text('Status: ' + st.nom.toUpperCase() + ' (' + formatFoiz(n.marja) + ' marja)', 14, 44);
    doc.setFont(fName, 'normal');
    doc.setFontSize(10);
    doc.text('Masul: ' + (lid.ism || '-') + '   |   Tel: ' + (lid.telKorinish || '-') + '   |   Sana: ' + (lid.sana || bugun()), 14, 51);

    const kpis = [
      ['Oquvchilar', formatSon(n.oquvchilar) + ' nafar'],
      ['Ortacha chek', formatSon(n.tolov) + ' som'],
      ['Tushum', formatSon(n.tushum) + ' som'],
      ['Jami xarajat', formatSon(n.jami) + ' som'],
      ['Sof foyda', formatSon(n.foyda) + ' som']
    ];
    let y = 62;
    kpis.forEach(function (k, idx) {
      doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 241 : 246, idx % 2 === 0 ? 235 : 244);
      doc.rect(14, y - 5, 182, 9, 'F');
      doc.setFont(fName, 'bold');
      doc.text(k[0], 18, y + 1);
      doc.setFont(fName, 'normal');
      doc.text(k[1], 192, y + 1, { align: 'right' });
      y += 9;
    });

    // Groups
    y += 8;
    doc.setFont(fName, 'bold');
    doc.setFontSize(12);
    doc.text('Xarajat guruhlari va meyorlar', 14, y);
    y += 6;
    doc.setFontSize(9.5);
    n.guruhlar.forEach(function (g) {
      doc.setFont(fName, g.oshgan ? 'bold' : 'normal');
      doc.setTextColor(g.oshgan ? 185 : 29, g.oshgan ? 28 : 29, g.oshgan ? 28 : 27);
      doc.text(g.qisqa, 14, y);
      doc.text(formatSon(g.summa) + ' som', 95, y, { align: 'right' });
      doc.text(formatFoiz(g.ulush) + (g.meyor !== null ? ' / ' + g.meyor + '%' : ''), 138, y, { align: 'right' });
      doc.text(g.oshgan ? '+' + formatSon(g.ortiqcha) : 'Meyorda', 196, y, { align: 'right' });
      y += 7;
    });

    // Warnings
    if (n.ogohlar.length) {
      y += 6;
      doc.setTextColor(180, 83, 9);
      doc.setFont(fName, 'bold');
      doc.setFontSize(11);
      doc.text('Tekshiring:', 14, y);
      y += 6;
      doc.setFont(fName, 'normal');
      doc.setFontSize(9);
      n.ogohlar.forEach(function (o) {
        const lines = doc.splitTextToSize('• ' + o, 180);
        doc.text(lines, 14, y);
        y += lines.length * 5;
      });
    }

    // Page 2: All 28 items + Signatures
    doc.addPage();
    doc.setFillColor(232, 78, 16);
    doc.rect(0, 0, 210, 18, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont(fName, 'bold');
    doc.setFontSize(12);
    doc.text('BATAFSIL XARAJAT MODDALARI (28 TA)', 14, 12);

    y = 28;
    doc.setTextColor(29, 29, 27);
    doc.setFontSize(9);
    n.moddalar.forEach(function (m, i) {
      if (i % 2 === 0) {
        doc.setFillColor(249, 246, 244);
        doc.rect(14, y - 4.2, 182, 6.2, 'F');
      }
      doc.setFont(fName, 'normal');
      doc.text((i + 1) + '. ' + m.nom, 16, y);
      doc.text(formatSon(m.summa) + ' som', 155, y, { align: 'right' });
      doc.text(formatFoiz(m.ulush), 194, y, { align: 'right' });
      y += 6.2;
    });

    y += 14;
    doc.setFont(fName, 'bold');
    doc.setFontSize(10);
    doc.text('Filial rahbari: ' + (lid.ism || '_________________'), 14, y);
    doc.text('Imzo: ___________________', 120, y);
    y += 14;
    doc.text('Moliya bolimi: ___________________', 14, y);
    doc.text('Sana: ____.__.20____', 120, y);

    return doc.output('blob');
  }

  return { generateBlob };
})();
