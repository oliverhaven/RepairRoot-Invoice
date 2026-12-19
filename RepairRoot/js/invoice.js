// RepairRoot Technology — Interactive Invoice & Warranty Bill Maker
(function () {
  'use strict';

  const SHOP_STORAGE_KEY = 'repairroot_invoice_shop_v1';
  const HISTORY_STORAGE_KEY = 'repairroot_invoice_history_v1';

  const products = window.REPAIRROOT_PRODUCTS || [];

  function notify(msg) {
    if (window.showRepairRootToast) {
      window.showRepairRootToast(msg);
      return;
    }
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  const invState = {
    shopName: 'RepairRoot Technology',
    shopPhone: '+880 1901-642999',
    shopAddress: 'Shop 875, Level 8, Multiplan Center, Elephant Road, Dhaka-1205',
    shopEmail: 'support@repairroot.com.bd',
    invoiceNo: generateInvoiceNumber(),
    date: new Date().toISOString().slice(0, 10),
    status: 'PAID',
    custName: 'Md. Rakibul Hasan',
    custPhone: '01711-000000',
    custAddress: 'Mirpur-10, Dhaka',
    deviceModel: 'Dell Latitude 5420',
    payMethod: 'Cash',
    discount: 0,
    delivery: 60,
    paidAmount: 4710,
    notes: 'Warranty void if burnt, liquid damaged, physically broken, or sticker removed.',
    lines: [
      {
        name: 'Dell RJ40G 63Wh 4-Cell OEM Li-Ion Battery (Latitude 5420 / 5520)',
        warranty: '6 Months',
        qty: 1,
        price: 4650
      }
    ]
  };

  function generateInvoiceNumber() {
    const now = new Date();
    const yr = now.getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `RR-${yr}-${rand}`;
  }

  function formatBDT(num) {
    return '৳' + Math.round(Number(num || 0)).toLocaleString('en-US');
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Convert positive integer to English words for Taka invoices
  function numberToWords(n) {
    const num = Math.max(0, Math.round(Number(n) || 0));
    if (num === 0) return 'Zero Taka Only';

    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function belowThousand(x) {
      let out = '';
      if (x >= 100) {
        out += ones[Math.floor(x / 100)] + ' Hundred ';
        x %= 100;
      }
      if (x >= 20) {
        out += tens[Math.floor(x / 10)] + ' ';
        x %= 10;
      }
      if (x > 0) {
        out += ones[x] + ' ';
      }
      return out.trim();
    }

    let rem = num;
    const parts = [];
    if (rem >= 10000000) {
      parts.push(belowThousand(Math.floor(rem / 10000000)) + ' Crore');
      rem %= 10000000;
    }
    if (rem >= 100000) {
      parts.push(belowThousand(Math.floor(rem / 100000)) + ' Lakh');
      rem %= 100000;
    }
    if (rem >= 1000) {
      parts.push(belowThousand(Math.floor(rem / 1000)) + ' Thousand');
      rem %= 1000;
    }
    if (rem > 0) {
      parts.push(belowThousand(rem));
    }

    return parts.join(' ').replace(/\s+/g, ' ').trim() + ' Taka Only';
  }

  function loadShopProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(SHOP_STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        const savedName = saved.shopName;
        invState.shopName =
          savedName && savedName !== 'RepairRoot IT & Laptop Parts'
            ? savedName
            : 'RepairRoot Technology';
        invState.shopPhone = saved.shopPhone || invState.shopPhone;
        invState.shopAddress = saved.shopAddress || invState.shopAddress;
        invState.shopEmail = saved.shopEmail || invState.shopEmail;
      }
    } catch {
      // Ignore storage failures
    }
  }

  function saveShopProfile() {
    try {
      localStorage.setItem(
        SHOP_STORAGE_KEY,
        JSON.stringify({
          shopName: invState.shopName,
          shopPhone: invState.shopPhone,
          shopAddress: invState.shopAddress,
          shopEmail: invState.shopEmail
        })
      );
    } catch {
      // Ignore
    }
  }

  function getHistory() {
    try {
      const arr = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveHistory(arr) {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(arr.slice(0, 25)));
    } catch {
      // Ignore
    }
  }

  function computeTotals() {
    const subtotal = invState.lines.reduce(
      (sum, row) => sum + (Number(row.qty) || 0) * (Number(row.price) || 0),
      0
    );
    const discount = Math.max(0, Number(invState.discount) || 0);
    const delivery = Math.max(0, Number(invState.delivery) || 0);
    const grandTotal = Math.max(0, subtotal - discount + delivery);
    const paid = Math.max(0, Number(invState.paidAmount) || 0);
    const due = Math.max(0, grandTotal - paid);

    return { subtotal, discount, delivery, grandTotal, paid, due };
  }

  function syncInputsFromState() {
    const map = {
      invShopName: 'shopName',
      invShopPhone: 'shopPhone',
      invShopAddress: 'shopAddress',
      invShopEmail: 'shopEmail',
      invNumber: 'invoiceNo',
      invDate: 'date',
      invStatus: 'status',
      invCustName: 'custName',
      invCustPhone: 'custPhone',
      invCustAddress: 'custAddress',
      invDeviceModel: 'deviceModel',
      invPayMethod: 'payMethod',
      invDiscount: 'discount',
      invDelivery: 'delivery',
      invPaidAmount: 'paidAmount',
      invNotes: 'notes'
    };

    Object.entries(map).forEach(([elId, key]) => {
      const el = document.getElementById(elId);
      if (el) el.value = invState[key];
    });
  }

  function renderLineEditors() {
    const container = document.getElementById('invLinesList');
    if (!container) return;

    if (invState.lines.length === 0) {
      container.innerHTML = `<p style="font-size:0.82rem;color:#64748B;margin:0;">No items yet. Pick a product above or click "+ Custom / Service".</p>`;
      return;
    }

    container.innerHTML = invState.lines
      .map(
        (line, idx) => `
      <div class="inv-line-row" data-line-idx="${idx}">
        <input type="text" data-field="name" value="${esc(line.name)}" placeholder="Item / Service Name" aria-label="Item name" />
        <input type="text" data-field="warranty" value="${esc(line.warranty)}" placeholder="Warranty" aria-label="Warranty" />
        <input type="number" data-field="qty" min="1" value="${Number(line.qty) || 1}" aria-label="Quantity" />
        <input type="number" data-field="price" min="0" value="${Number(line.price) || 0}" aria-label="Unit price" />
        <button type="button" class="inv-line-del" data-del-line="${idx}" title="Remove item">✕</button>
      </div>
    `
      )
      .join('');
  }

  function renderPrintablePreview() {
    const paper = document.getElementById('printableInvoice');
    if (!paper) return;

    const t = computeTotals();
    const statusClass =
      invState.status === 'CASH ON DELIVERY'
        ? 'cod'
        : invState.status === 'UNPAID' || invState.status === 'PARTIAL'
        ? 'due'
        : '';

    const rowsHtml =
      invState.lines.length > 0
        ? invState.lines
            .map((line, i) => {
              const lineTotal = (Number(line.qty) || 0) * (Number(line.price) || 0);
              return `
            <tr>
              <td>${i + 1}</td>
              <td><strong>${esc(line.name || 'Hardware Item')}</strong></td>
              <td>${esc(line.warranty || '—')}</td>
              <td class="num">${Number(line.qty) || 0}</td>
              <td class="num">${formatBDT(line.price)}</td>
              <td class="num"><strong>${formatBDT(lineTotal)}</strong></td>
            </tr>
          `;
            })
            .join('')
        : `<tr><td colspan="6" style="text-align:center;color:#64748B;">No items added to invoice</td></tr>`;

    paper.innerHTML = `
      <div class="inv-paper-header">
        <div>
          <h3 class="inv-shop-title">${esc(invState.shopName)}</h3>
          <div class="inv-shop-meta">
            <div>${esc(invState.shopAddress)}</div>
            <div>Hotline: <strong>${esc(invState.shopPhone)}</strong> • ${esc(invState.shopEmail)}</div>
          </div>
        </div>
        <div class="inv-title-box">
          <h4>INVOICE</h4>
          <div class="inv-meta-list">
            <div>No: <strong>${esc(invState.invoiceNo)}</strong></div>
            <div>Date: ${esc(invState.date)}</div>
            <div>Method: ${esc(invState.payMethod)}</div>
          </div>
          <span class="inv-status-badge ${statusClass}">${esc(invState.status)}</span>
        </div>
      </div>

      <div class="inv-parties">
        <div>
          <h5>Bill To (Customer)</h5>
          <p>
            <strong>${esc(invState.custName || 'Walk-In Customer')}</strong><br />
            Phone: ${esc(invState.custPhone || '—')}<br />
            Address: ${esc(invState.custAddress || '—')}
          </p>
        </div>
        <div>
          <h5>Device &amp; Service Info</h5>
          <p>
            <strong>Model / Serial:</strong> ${esc(invState.deviceModel || 'Standard Retail Sale')}<br />
            <strong>Invoice Type:</strong> Sales &amp; Warranty Bill<br />
            <strong>Currency:</strong> BDT (৳)
          </p>
        </div>
      </div>

      <table class="inv-table">
        <thead>
          <tr>
            <th style="width:32px;">#</th>
            <th>Product / Service Description</th>
            <th>Warranty</th>
            <th class="num">Qty</th>
            <th class="num">Unit</th>
            <th class="num">Total</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <div class="inv-bottom-grid">
        <div>
          <div class="inv-words"><strong>In Words:</strong> ${esc(numberToWords(t.grandTotal))}</div>
          <div class="inv-terms"><strong>Warranty &amp; Terms:</strong> ${esc(invState.notes)}</div>
        </div>
        <div class="inv-totals-box">
          <div class="inv-total-line"><span>Subtotal</span><span>${formatBDT(t.subtotal)}</span></div>
          ${t.discount > 0 ? `<div class="inv-total-line"><span>Discount</span><span>−${formatBDT(t.discount)}</span></div>` : ''}
          <div class="inv-total-line"><span>Delivery Charge</span><span>${t.delivery > 0 ? formatBDT(t.delivery) : '৳0'}</span></div>
          <div class="inv-total-line grand"><span>Grand Total</span><span>${formatBDT(t.grandTotal)}</span></div>
          <div class="inv-total-line"><span>Paid / Advance</span><span>${formatBDT(t.paid)}</span></div>
          <div class="inv-total-line"><span><strong>Balance Due</strong></span><span><strong>${formatBDT(t.due)}</strong></span></div>
        </div>
      </div>

      <div class="inv-signatures">
        <div class="inv-sig-line">Customer Signature</div>
        <div class="inv-sig-line">Authorized Signature</div>
      </div>
    `;
  }

  function renderHistoryDropdown() {
    const sel = document.getElementById('invHistorySelect');
    if (!sel) return;
    const hist = getHistory();
    sel.innerHTML =
      `<option value="">Load Saved Invoice (${hist.length})</option>` +
      hist
        .map(
          (entry, i) =>
            `<option value="${i}">${esc(entry.invoiceNo)} — ${esc(entry.custName || 'Walk-In')} (${formatBDT(entry.grandTotal)})</option>`
        )
        .join('');
  }

  function populateCatalogPicker() {
    const picker = document.getElementById('invCatalogPicker');
    if (!picker) return;
    picker.innerHTML =
      `<option value="">-- Quick Add Product from Store Catalog --</option>` +
      products
        .map((p) => `<option value="${esc(p.id)}">${esc(p.name)} — ${formatBDT(p.price)}</option>`)
        .join('');
  }

  function refreshAll() {
    renderLineEditors();
    renderPrintablePreview();
  }

  function autoSyncPaidIfPaidStatus() {
    if (invState.status === 'PAID') {
      const t = computeTotals();
      invState.paidAmount = t.grandTotal;
      const paidEl = document.getElementById('invPaidAmount');
      if (paidEl) paidEl.value = t.grandTotal;
    }
  }

  function bindInvoiceEvents() {
    const inputMap = [
      ['invShopName', 'shopName', true],
      ['invShopPhone', 'shopPhone', true],
      ['invShopAddress', 'shopAddress', true],
      ['invShopEmail', 'shopEmail', true],
      ['invNumber', 'invoiceNo', false],
      ['invDate', 'date', false],
      ['invStatus', 'status', false],
      ['invCustName', 'custName', false],
      ['invCustPhone', 'custPhone', false],
      ['invCustAddress', 'custAddress', false],
      ['invDeviceModel', 'deviceModel', false],
      ['invPayMethod', 'payMethod', false],
      ['invDiscount', 'discount', false],
      ['invDelivery', 'delivery', false],
      ['invPaidAmount', 'paidAmount', false],
      ['invNotes', 'notes', false]
    ];

    inputMap.forEach(([id, key, isShop]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        invState[key] = el.type === 'number' ? Number(el.value || 0) : el.value;
        if (isShop) saveShopProfile();
        if (key === 'status' && invState.status === 'PAID') {
          autoSyncPaidIfPaidStatus();
        }
        renderPrintablePreview();
      });
      el.addEventListener('change', () => {
        invState[key] = el.type === 'number' ? Number(el.value || 0) : el.value;
        if (key === 'status' && invState.status === 'PAID') {
          autoSyncPaidIfPaidStatus();
        }
        renderPrintablePreview();
      });
    });

    const linesContainer = document.getElementById('invLinesList');
    if (linesContainer) {
      linesContainer.addEventListener('input', (e) => {
        const rowEl = e.target.closest('.inv-line-row');
        if (!rowEl) return;
        const idx = Number(rowEl.dataset.lineIdx);
        const field = e.target.dataset.field;
        if (!invState.lines[idx] || !field) return;
        invState.lines[idx][field] =
          field === 'qty' || field === 'price' ? Number(e.target.value || 0) : e.target.value;
        autoSyncPaidIfPaidStatus();
        renderPrintablePreview();
      });

      linesContainer.addEventListener('click', (e) => {
        const delBtn = e.target.closest('[data-del-line]');
        if (!delBtn) return;
        const idx = Number(delBtn.dataset.delLine);
        invState.lines.splice(idx, 1);
        autoSyncPaidIfPaidStatus();
        refreshAll();
      });
    }

    const addSelectedBtn = document.getElementById('invAddSelectedBtn');
    const picker = document.getElementById('invCatalogPicker');
    if (addSelectedBtn && picker) {
      addSelectedBtn.addEventListener('click', () => {
        const prod = products.find((p) => p.id === picker.value);
        if (!prod) return;
        invState.lines.push({
          name: prod.name,
          warranty: prod.warranty || '6 Months',
          qty: 1,
          price: prod.price
        });
        picker.value = '';
        autoSyncPaidIfPaidStatus();
        refreshAll();
      });
    }

    const addCustomBtn = document.getElementById('invAddCustomRowBtn');
    if (addCustomBtn) {
      addCustomBtn.addEventListener('click', () => {
        invState.lines.push({
          name: 'Laptop Servicing / Fitting Charge',
          warranty: 'Service',
          qty: 1,
          price: 500
        });
        autoSyncPaidIfPaidStatus();
        refreshAll();
      });
    }

    const newBtn = document.getElementById('invNewBtn');
    const newTopBtn = document.getElementById('invNewTopBtn');
    const handleNew = () => {
      invState.invoiceNo = generateInvoiceNumber();
      invState.date = new Date().toISOString().slice(0, 10);
      invState.status = 'PAID';
      invState.custName = '';
      invState.custPhone = '';
      invState.custAddress = '';
      invState.deviceModel = '';
      invState.discount = 0;
      invState.delivery = 60;
      invState.paidAmount = 0;
      invState.lines = [];
      syncInputsFromState();
      refreshAll();
    };
    if (newBtn) newBtn.addEventListener('click', handleNew);
    if (newTopBtn) newTopBtn.addEventListener('click', handleNew);

    const printBtn = document.getElementById('invPrintBtn');
    const printTopBtn = document.getElementById('invPrintTopBtn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());
    if (printTopBtn) printTopBtn.addEventListener('click', () => window.print());

    const exportExcelBtn = document.getElementById('invExportExcelBtn');
    const exportExcelTopBtn = document.getElementById('invExportExcelTopBtn');
    const handleExportExcel = () => {
      if (!window.RepairRootExcel) return;
      const t = computeTotals();
      window.RepairRootExcel.exportInvoiceXlsx(invState, t, numberToWords(t.grandTotal));
      notify(`Exported ${invState.invoiceNo} to Excel (.xlsx)`);
    };
    if (exportExcelBtn) exportExcelBtn.addEventListener('click', handleExportExcel);
    if (exportExcelTopBtn) exportExcelTopBtn.addEventListener('click', handleExportExcel);

    const exportAllExcelBtn = document.getElementById('invExportAllExcelBtn');
    if (exportAllExcelBtn) {
      exportAllExcelBtn.addEventListener('click', () => {
        if (!window.RepairRootExcel) return;
        const hist = getHistory();
        const list = hist.length > 0 ? hist : [JSON.parse(JSON.stringify(invState))];
        window.RepairRootExcel.exportInvoiceRegisterXlsx(list);
        notify(`Exported ${list.length} invoice(s) to Excel (.xlsx)`);
      });
    }

    const saveHistBtn = document.getElementById('invSaveHistoryBtn');
    if (saveHistBtn) {
      saveHistBtn.addEventListener('click', () => {
        const t = computeTotals();
        const hist = getHistory();
        const snapshot = JSON.parse(JSON.stringify(invState));
        snapshot.grandTotal = t.grandTotal;
        const existingIdx = hist.findIndex((h) => h.invoiceNo === snapshot.invoiceNo);
        if (existingIdx >= 0) hist[existingIdx] = snapshot;
        else hist.unshift(snapshot);
        saveHistory(hist);
        renderHistoryDropdown();
        notify(`Saved invoice ${snapshot.invoiceNo} to browser history`);
      });
    }

    const histSel = document.getElementById('invHistorySelect');
    if (histSel) {
      histSel.addEventListener('change', () => {
        if (histSel.value === '') return;
        const hist = getHistory();
        const chosen = hist[Number(histSel.value)];
        if (!chosen) return;
        Object.assign(invState, JSON.parse(JSON.stringify(chosen)));
        syncInputsFromState();
        refreshAll();
      });
    }
  }

  // Public API for Storefront Cart & Product Cards
  window.RepairRootInvoice = {
    importItems(items, customerInfo = {}) {
      if (!Array.isArray(items) || items.length === 0) return;
      invState.invoiceNo = generateInvoiceNumber();
      invState.date = new Date().toISOString().slice(0, 10);
      invState.lines = items.map((item) => ({
        name: item.name,
        warranty: item.warranty || '6 Months',
        qty: item.qty || 1,
        price: item.price
      }));
      if (customerInfo.custName) invState.custName = customerInfo.custName;
      if (customerInfo.custPhone) invState.custPhone = customerInfo.custPhone;
      if (customerInfo.status) invState.status = customerInfo.status;
      autoSyncPaidIfPaidStatus();
      syncInputsFromState();
      refreshAll();
      const ws = document.getElementById('invoice-workspace');
      if (ws) ws.scrollIntoView({ behavior: 'smooth' });
    },
    addSingleProduct(product, qty = 1) {
      if (!product) return;
      invState.lines.push({
        name: product.name,
        warranty: product.warranty || '6 Months',
        qty,
        price: product.price
      });
      autoSyncPaidIfPaidStatus();
      syncInputsFromState();
      refreshAll();
      const ws = document.getElementById('invoice-workspace');
      if (ws) ws.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Init
  loadShopProfile();
  populateCatalogPicker();
  syncInputsFromState();
  renderHistoryDropdown();
  bindInvoiceEvents();
  refreshAll();
})();
