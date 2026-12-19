// RepairRoot Technology — Pure-JS Offline Excel (.xlsx) Generator
(function () {
  'use strict';

  // Precompute CRC32 table
  const CRC_TABLE = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    CRC_TABLE[i] = c >>> 0;
  }

  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function xmlEsc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function colLetter(idx) {
    let s = '';
    let n = idx + 1;
    while (n > 0) {
      const rem = (n - 1) % 26;
      s = String.fromCharCode(65 + rem) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  // Build a store-only (uncompressed) ZIP archive as a Uint8Array
  function buildZip(entries) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    entries.forEach(({ name, content }) => {
      const nameBytes = encoder.encode(name);
      const data = typeof content === 'string' ? encoder.encode(content) : content;
      const crc = crc32(data);

      // Local file header (30 bytes + name)
      const lh = new ArrayBuffer(30 + nameBytes.length);
      const lv = new DataView(lh);
      lv.setUint32(0, 0x04034B50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true);      // Store
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x5421, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(lh, 30).set(nameBytes);

      const lhBytes = new Uint8Array(lh);
      localParts.push(lhBytes, data);

      // Central directory header (46 bytes + name)
      const ch = new ArrayBuffer(46 + nameBytes.length);
      const cv = new DataView(ch);
      cv.setUint32(0, 0x02014B50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5421, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(ch, 46).set(nameBytes);

      centralParts.push(new Uint8Array(ch));
      offset += lhBytes.length + data.length;
    });

    const cdSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054B50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const totalLen = offset + cdSize + 22;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    localParts.forEach((p) => { out.set(p, pos); pos += p.length; });
    centralParts.forEach((p) => { out.set(p, pos); pos += p.length; });
    out.set(new Uint8Array(eocd), pos);
    return out;
  }

  function cellStr(ref, text, styleId = 0) {
    return `<c r="${ref}" t="inlineStr" s="${styleId}"><is><t xml:space="preserve">${xmlEsc(text)}</t></is></c>`;
  }

  function cellNum(ref, num, styleId = 0) {
    const val = Number.isFinite(Number(num)) ? Number(num) : 0;
    return `<c r="${ref}" t="n" s="${styleId}"><v>${val}</v></c>`;
  }

  function cellFormula(ref, formula, cachedVal, styleId = 0) {
    const val = Number.isFinite(Number(cachedVal)) ? Number(cachedVal) : 0;
    return `<c r="${ref}" s="${styleId}"><f>${xmlEsc(formula)}</f><v>${val}</v></c>`;
  }

  function buildStylesXml() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="1">
    <numFmt numFmtId="164" formatCode="#,##0"/>
  </numFmts>
  <fonts count="4">
    <font><sz val="11"/><name val="Calibri"/><color rgb="FF0F172A"/></font>
    <font><b/><sz val="15"/><name val="Calibri"/><color rgb="FF0F172A"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/><color rgb="FF0F172A"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/><color rgb="FFFFFFFF"/></font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="7">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
    <xf numFmtId="164" fontId="2" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>
  </cellXfs>
</styleSheet>`;
  }

  function buildXlsxWorkbook(sheetName, colWidths, rowsXml) {
    const safeSheetName = String(sheetName || 'Sheet1').slice(0, 31).replace(/[\\/?*\[\]:]/g, ' ');
    const colsXml = colWidths
      .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
      .join('');

    const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
</worksheet>`;

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

    const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${xmlEsc(safeSheetName)}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

    const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    return buildZip([
      { name: '[Content_Types].xml', content: contentTypes },
      { name: '_rels/.rels', content: rootRels },
      { name: 'xl/workbook.xml', content: workbookXml },
      { name: 'xl/_rels/workbook.xml.rels', content: workbookRels },
      { name: 'xl/styles.xml', content: buildStylesXml() },
      { name: 'xl/worksheets/sheet1.xml', content: sheetXml }
    ]);
  }

  function downloadBlob(bytes, filename) {
    const blob = new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Export single invoice with live Excel formulas
  function exportInvoiceXlsx(inv, totals, inWordsText) {
    const rows = [];
    let r = 1;
    const pushRow = (cells) => {
      rows.push(`<row r="${r}">${cells.join('')}</row>`);
      r++;
    };

    // Shop Header
    pushRow([cellStr(`A${r}`, inv.shopName || 'RepairRoot Technology', 1), cellStr(`E${r}`, 'INVOICE', 1)]);
    pushRow([cellStr(`A${r}`, inv.shopAddress || '', 0), cellStr(`E${r}`, 'Invoice No:', 2), cellStr(`F${r}`, inv.invoiceNo || '', 0)]);
    pushRow([cellStr(`A${r}`, `Phone: ${inv.shopPhone || ''} | Email: ${inv.shopEmail || ''}`, 0), cellStr(`E${r}`, 'Date:', 2), cellStr(`F${r}`, inv.date || '', 0)]);
    pushRow([cellStr(`E${r}`, 'Status:', 2), cellStr(`F${r}`, inv.status || '', 2)]);
    pushRow([]);

    // Customer & Device
    pushRow([cellStr(`A${r}`, 'Bill To (Customer)', 2), cellStr(`D${r}`, 'Device / Payment', 2)]);
    pushRow([cellStr(`A${r}`, `Name: ${inv.custName || 'Walk-In Customer'}`, 0), cellStr(`D${r}`, `Model/Serial: ${inv.deviceModel || 'Standard Retail Sale'}`, 0)]);
    pushRow([cellStr(`A${r}`, `Phone: ${inv.custPhone || '—'}`, 0), cellStr(`D${r}`, `Payment Method: ${inv.payMethod || 'Cash'}`, 0)]);
    pushRow([cellStr(`A${r}`, `Address: ${inv.custAddress || '—'}`, 0)]);
    pushRow([]);

    // Table Header
    const headers = ['#', 'Product / Service Description', 'Warranty', 'Qty', 'Unit Price (BDT)', 'Line Total (BDT)'];
    pushRow(headers.map((h, i) => cellStr(`${colLetter(i)}${r}`, h, 3)));

    const firstItemRow = r;
    const lines = Array.isArray(inv.lines) && inv.lines.length > 0
      ? inv.lines
      : [{ name: 'No items', warranty: '—', qty: 0, price: 0 }];

    lines.forEach((line, idx) => {
      const qty = Number(line.qty) || 0;
      const price = Number(line.price) || 0;
      const lineTotal = qty * price;
      pushRow([
        cellNum(`A${r}`, idx + 1, 6),
        cellStr(`B${r}`, line.name || 'Hardware Item', 6),
        cellStr(`C${r}`, line.warranty || '—', 6),
        cellNum(`D${r}`, qty, 4),
        cellNum(`E${r}`, price, 4),
        cellFormula(`F${r}`, `D${r}*E${r}`, lineTotal, 4)
      ]);
    });
    const lastItemRow = r - 1;

    pushRow([]);

    // Totals block with Excel formulas
    const subRow = r;
    pushRow([
      cellStr(`A${r}`, `In Words: ${inWordsText || ''}`, 2),
      cellStr(`E${r}`, 'Subtotal (BDT)', 2),
      cellFormula(`F${r}`, `SUM(F${firstItemRow}:F${lastItemRow})`, totals.subtotal, 4)
    ]);

    const discRow = r;
    pushRow([
      cellStr(`A${r}`, `Terms: ${inv.notes || ''}`, 0),
      cellStr(`E${r}`, 'Discount (BDT)', 2),
      cellNum(`F${r}`, totals.discount, 4)
    ]);

    const delRow = r;
    pushRow([
      cellStr(`E${r}`, 'Delivery Charge (BDT)', 2),
      cellNum(`F${r}`, totals.delivery, 4)
    ]);

    const grandRow = r;
    pushRow([
      cellStr(`E${r}`, 'Grand Total (BDT)', 5),
      cellFormula(`F${r}`, `MAX(0,F${subRow}-F${discRow}+F${delRow})`, totals.grandTotal, 5)
    ]);

    const paidRow = r;
    pushRow([
      cellStr(`E${r}`, 'Paid / Advance (BDT)', 2),
      cellNum(`F${r}`, totals.paid, 4)
    ]);

    pushRow([
      cellStr(`E${r}`, 'Balance Due (BDT)', 5),
      cellFormula(`F${r}`, `MAX(0,F${grandRow}-F${paidRow})`, totals.due, 5)
    ]);

    const safeInvNo = (inv.invoiceNo || 'Invoice').replace(/[^a-zA-Z0-9_-]/g, '_');
    const bytes = buildXlsxWorkbook('Invoice', [6, 46, 16, 10, 18, 20], rows.join(''));
    downloadBlob(bytes, `${safeInvNo}_RepairRoot_Technology.xlsx`);
  }

  // Export all saved invoices as a tabular Excel register
  function exportInvoiceRegisterXlsx(invoices) {
    const rows = [];
    let r = 1;
    const pushRow = (cells) => {
      rows.push(`<row r="${r}">${cells.join('')}</row>`);
      r++;
    };

    pushRow([cellStr(`A${r}`, 'RepairRoot Technology — Sales & Invoice Register', 1)]);
    pushRow([cellStr(`A${r}`, `Exported on: ${new Date().toISOString().slice(0, 10)}`, 0)]);
    pushRow([]);

    const headers = [
      'Invoice No', 'Date', 'Status', 'Customer Name', 'Phone',
      'Device / Model', 'Payment Method', 'Items Count', 'Grand Total (BDT)', 'Paid (BDT)', 'Balance Due (BDT)'
    ];
    pushRow(headers.map((h, i) => cellStr(`${colLetter(i)}${r}`, h, 3)));

    const firstRow = r;
    invoices.forEach((inv) => {
      const lines = Array.isArray(inv.lines) ? inv.lines : [];
      const sub = lines.reduce((s, l) => s + (Number(l.qty) || 0) * (Number(l.price) || 0), 0);
      const grand = Math.max(0, sub - (Number(inv.discount) || 0) + (Number(inv.delivery) || 0));
      const paid = Math.max(0, Number(inv.paidAmount) || 0);
      const due = Math.max(0, grand - paid);

      pushRow([
        cellStr(`A${r}`, inv.invoiceNo || '', 6),
        cellStr(`B${r}`, inv.date || '', 6),
        cellStr(`C${r}`, inv.status || '', 6),
        cellStr(`D${r}`, inv.custName || 'Walk-In Customer', 6),
        cellStr(`E${r}`, inv.custPhone || '—', 6),
        cellStr(`F${r}`, inv.deviceModel || '—', 6),
        cellStr(`G${r}`, inv.payMethod || 'Cash', 6),
        cellNum(`H${r}`, lines.length, 4),
        cellNum(`I${r}`, grand, 4),
        cellNum(`J${r}`, paid, 4),
        cellNum(`K${r}`, due, 4)
      ]);
    });
    const lastRow = Math.max(firstRow, r - 1);

    const totalGrand = invoices.reduce((s, inv) => {
      const lines = Array.isArray(inv.lines) ? inv.lines : [];
      const sub = lines.reduce((a, l) => a + (Number(l.qty) || 0) * (Number(l.price) || 0), 0);
      return s + Math.max(0, sub - (Number(inv.discount) || 0) + (Number(inv.delivery) || 0));
    }, 0);
    const totalPaid = invoices.reduce((s, inv) => s + Math.max(0, Number(inv.paidAmount) || 0), 0);
    const totalDue = Math.max(0, totalGrand - totalPaid);

    pushRow([
      cellStr(`A${r}`, 'TOTAL', 5),
      cellStr(`B${r}`, '', 5),
      cellStr(`C${r}`, '', 5),
      cellStr(`D${r}`, '', 5),
      cellStr(`E${r}`, '', 5),
      cellStr(`F${r}`, '', 5),
      cellStr(`G${r}`, '', 5),
      cellFormula(`H${r}`, `SUM(H${firstRow}:H${lastRow})`, invoices.reduce((s, i) => s + (i.lines?.length || 0), 0), 5),
      cellFormula(`I${r}`, `SUM(I${firstRow}:I${lastRow})`, totalGrand, 5),
      cellFormula(`J${r}`, `SUM(J${firstRow}:J${lastRow})`, totalPaid, 5),
      cellFormula(`K${r}`, `SUM(K${firstRow}:K${lastRow})`, totalDue, 5)
    ]);

    const bytes = buildXlsxWorkbook('Invoice Register', [16, 12, 18, 22, 16, 24, 16, 12, 18, 16, 18], rows.join(''));
    downloadBlob(bytes, `RepairRoot_Technology_Invoices_${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  window.RepairRootExcel = {
    exportInvoiceXlsx,
    exportInvoiceRegisterXlsx
  };
})();
