(function () {
  'use strict';

  const products = window.REPAIRROOT_PRODUCTS || [];
  const CART_STORAGE_KEY = 'repairroot_bd_cart_v1';

  const state = {
    category: 'All',
    brand: 'All',
    sort: 'featured',
    inStockOnly: false,
    search: '',
    cart: loadCart(),
    modalProductId: null,
    modalQty: 1
  };

  const productGrid = document.getElementById('productGrid');
  const emptyState = document.getElementById('emptyState');
  const catalogMeta = document.getElementById('catalogMeta');
  const globalSearchInput = document.getElementById('globalSearchInput');
  const searchCategorySelect = document.getElementById('searchCategorySelect');
  const searchBtn = document.getElementById('searchBtn');
  const brandFilter = document.getElementById('brandFilter');
  const sortFilter = document.getElementById('sortFilter');
  const inStockOnly = document.getElementById('inStockOnly');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const clearEmptyBtn = document.getElementById('clearEmptyBtn');
  const categoryFilterPills = document.getElementById('categoryFilterPills');
  const categoryGrid = document.getElementById('categoryGrid');

  const cartCountBadge = document.getElementById('cartCountBadge');
  const headerCartTotal = document.getElementById('headerCartTotal');
  const invCartCountHint = document.getElementById('invCartCountHint');
  const openCartBtn = document.getElementById('openCartBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartDrawerBackdrop = document.getElementById('cartDrawerBackdrop');
  const cartItemsContainer = document.getElementById('cartItemsContainer');
  const cartFooter = document.getElementById('cartFooter');
  const drawerItemCount = document.getElementById('drawerItemCount');

  const productModalBackdrop = document.getElementById('productModalBackdrop');
  const closeProductModal = document.getElementById('closeProductModal');
  const productModalBody = document.getElementById('productModalBody');

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  const quoteForm = document.getElementById('quoteForm');
  const quoteFormFeedback = document.getElementById('quoteFormFeedback');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;

  function formatBDT(num) {
    return '৳' + Math.round(Number(num || 0)).toLocaleString('en-US');
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }
  window.showRepairRootToast = showToast;

  function loadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore
    }
  }

  function getProductById(id) {
    return products.find((p) => p.id === id);
  }

  function getDiscountPct(p) {
    if (!p.regularPrice || p.regularPrice <= p.price) return 0;
    return Math.round(((p.regularPrice - p.price) / p.regularPrice) * 100);
  }

  function getFilteredProducts() {
    const q = state.search.trim().toLowerCase();

    let list = products.filter((item) => {
      if (state.category !== 'All' && item.category !== state.category) return false;
      if (state.brand !== 'All' && !item.compatBrands.includes(state.brand)) return false;
      if (state.inStockOnly && item.stock === 'out-stock') return false;
      if (q) {
        const hay = [
          item.name,
          item.sku,
          item.brand,
          item.category,
          item.compatibility,
          item.shortSpecs.join(' '),
          Object.values(item.specs).join(' ')
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (state.sort === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (state.sort === 'discount-desc') {
      list = [...list].sort((a, b) => getDiscountPct(b) - getDiscountPct(a));
    }

    return list;
  }

  function updateCategoryCounts() {
    const counts = products.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {});

    document.querySelectorAll('[data-count-for]').forEach((el) => {
      const cat = el.getAttribute('data-count-for');
      const count = counts[cat] || 0;
      el.textContent = `${count} ${count === 1 ? 'SKU' : 'SKUs'}`;
    });
  }

  function syncFilterUI() {
    if (categoryFilterPills) {
      categoryFilterPills.querySelectorAll('.filter-pill').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.category === state.category);
      });
    }
    if (categoryGrid) {
      categoryGrid.querySelectorAll('.category-card').forEach((card) => {
        card.classList.toggle('active', card.dataset.category === state.category);
      });
    }
    if (searchCategorySelect) searchCategorySelect.value = state.category;
    if (brandFilter) brandFilter.value = state.brand;
    if (sortFilter) sortFilter.value = state.sort;
    if (inStockOnly) inStockOnly.checked = state.inStockOnly;

    const dirty =
      state.category !== 'All' ||
      state.brand !== 'All' ||
      state.sort !== 'featured' ||
      state.inStockOnly ||
      state.search.trim() !== '';

    if (resetFiltersBtn) resetFiltersBtn.hidden = !dirty;
  }

  function renderProducts() {
    const filtered = getFilteredProducts();
    syncFilterUI();

    if (catalogMeta) {
      catalogMeta.textContent = `Showing ${filtered.length} of ${products.length} products`;
    }

    if (filtered.length === 0) {
      productGrid.innerHTML = '';
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;

    productGrid.innerHTML = filtered
      .map((p) => {
        const pct = getDiscountPct(p);
        const specsHtml = p.shortSpecs
          .map((s) => `<span class="spec-pill">${escapeHtml(s)}</span>`)
          .join('');

        return `
          <article class="product-card" data-id="${escapeHtml(p.id)}">
            <div class="product-media">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />
              <div class="product-badges">
                ${pct > 0 ? `<span class="badge-discount">-${pct}% OFF</span>` : `<span></span>`}
                <span class="badge-stock ${escapeHtml(p.stock)}">${escapeHtml(p.stockLabel)}</span>
              </div>
            </div>
            <div class="product-body">
              <div class="product-sku-row">
                <span class="sku-code">${escapeHtml(p.sku)}</span>
                <span class="brand-tag">${escapeHtml(p.brand)}</span>
              </div>
              <h3 class="product-title">${escapeHtml(p.name)}</h3>
              <div class="product-specs">${specsHtml}</div>
              <p class="product-compat">${escapeHtml(p.compatibility)}</p>
              <div class="product-footer">
                <div class="price-block">
                  ${p.regularPrice > p.price ? `<span class="price-old">${formatBDT(p.regularPrice)}</span>` : ''}
                  <span class="price-main">${formatBDT(p.price)}</span>
                  <span class="price-warranty">${escapeHtml(p.warranty)}</span>
                </div>
                <div class="card-actions">
                  <button type="button" class="btn btn-ghost btn-sm" data-action="specs" data-id="${escapeHtml(p.id)}">Specs</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="invoice" data-id="${escapeHtml(p.id)}" title="Add directly to Invoice Maker">Bill</button>
                  <button type="button" class="btn btn-primary btn-sm" data-action="add" data-id="${escapeHtml(p.id)}">Add</button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // Cart Calculations & Rendering
  function getCartTotals() {
    let totalItems = 0;
    let subtotal = 0;
    const resolvedItems = [];

    for (const entry of state.cart) {
      const p = getProductById(entry.id);
      if (!p) continue;
      totalItems += entry.qty;
      subtotal += p.price * entry.qty;
      resolvedItems.push({ ...p, qty: entry.qty });
    }

    const delivery = subtotal === 0 ? 0 : 60;
    const total = subtotal + delivery;
    return { totalItems, subtotal, delivery, total, resolvedItems };
  }

  function addToCart(productId, qty = 1) {
    const p = getProductById(productId);
    if (!p) return;
    const existing = state.cart.find((item) => item.id === productId);
    if (existing) existing.qty += qty;
    else state.cart.push({ id: productId, qty });

    saveCart();
    renderCart();
    showToast(`Added ${qty}× ${p.sku} to cart`);
  }

  function updateCartQty(productId, delta) {
    const existing = state.cart.find((item) => item.id === productId);
    if (!existing) return;
    existing.qty += delta;
    if (existing.qty <= 0) {
      state.cart = state.cart.filter((item) => item.id !== productId);
    }
    saveCart();
    renderCart();
  }

  function removeFromCart(productId) {
    state.cart = state.cart.filter((item) => item.id !== productId);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const t = getCartTotals();

    if (cartCountBadge) cartCountBadge.textContent = String(t.totalItems);
    if (headerCartTotal) headerCartTotal.textContent = formatBDT(t.subtotal);
    if (invCartCountHint) invCartCountHint.textContent = String(t.totalItems);
    if (drawerItemCount) {
      drawerItemCount.textContent = `${t.totalItems} ${t.totalItems === 1 ? 'item' : 'items'}`;
    }

    if (state.cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <p><strong>Your cart is empty.</strong></p>
          <p>Add laptop batteries, displays, RAM, SSDs, or laptops — then checkout with Cash on Delivery or generate an official A4 Invoice.</p>
        </div>
      `;
      cartFooter.innerHTML = '';
      return;
    }

    cartItemsContainer.innerHTML = t.resolvedItems
      .map(
        (p) => `
      <div class="cart-item">
        <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
        <div>
          <h4 class="cart-item-title">${escapeHtml(p.name)}</h4>
          <div class="cart-item-sku">${escapeHtml(p.sku)} • ${formatBDT(p.price)}</div>
          <div class="cart-item-controls">
            <div class="qty-stepper">
              <button type="button" data-cart-dec="${escapeHtml(p.id)}" aria-label="Decrease">−</button>
              <span>${p.qty}</span>
              <button type="button" data-cart-inc="${escapeHtml(p.id)}" aria-label="Increase">+</button>
            </div>
            <span class="cart-item-price">${formatBDT(p.price * p.qty)}</span>
            <button type="button" class="btn-remove" data-cart-rem="${escapeHtml(p.id)}">Remove</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    cartFooter.innerHTML = `
      <div class="summary-row"><span>Subtotal</span><span>${formatBDT(t.subtotal)}</span></div>
      <div class="summary-row"><span>Dhaka COD Delivery</span><span>${formatBDT(t.delivery)}</span></div>
      <div class="summary-row total"><span>Payable Total</span><span>${formatBDT(t.total)}</span></div>
      <div class="drawer-cta-stack">
        <button type="button" class="btn btn-secondary btn-full" id="drawerMakeInvoiceBtn">
          Generate Printable Invoice from Cart
        </button>
        <form id="codCheckoutForm" style="display:grid; gap:0.45rem;">
          <input type="text" id="codName" required placeholder="Customer Name" style="padding:0.5rem 0.7rem;border:1px solid #CBD5E1;border-radius:8px;font-size:0.84rem;" />
          <input type="text" id="codPhone" required placeholder="Phone (017XX-XXXXXX)" style="padding:0.5rem 0.7rem;border:1px solid #CBD5E1;border-radius:8px;font-size:0.84rem;" />
          <button type="submit" class="btn btn-primary btn-full">Confirm Cash on Delivery Order</button>
        </form>
      </div>
    `;

    const makeInvBtn = document.getElementById('drawerMakeInvoiceBtn');
    if (makeInvBtn) {
      makeInvBtn.addEventListener('click', () => {
        if (window.RepairRootInvoice) {
          window.RepairRootInvoice.importItems(t.resolvedItems, { status: 'CASH ON DELIVERY' });
          closeCart();
          showToast('Cart items loaded into Invoice Maker');
        }
      });
    }

    const codForm = document.getElementById('codCheckoutForm');
    if (codForm) {
      codForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const cname = document.getElementById('codName').value.trim();
        const cphone = document.getElementById('codPhone').value.trim();
        if (!cname || !cphone) {
          showToast('Enter customer name & phone');
          return;
        }
        const orderRef = 'RR-' + Math.floor(100000 + Math.random() * 900000);
        const totalStr = formatBDT(t.total);
        const itemsCopy = [...t.resolvedItems];

        state.cart = [];
        saveCart();
        renderCart();

        cartItemsContainer.innerHTML = `
          <div class="form-feedback success">
            <strong>COD Order Confirmed: ${orderRef}</strong><br />
            Customer: <strong>${escapeHtml(cname)}</strong> (${escapeHtml(cphone)})<br />
            Payable: <strong>${totalStr}</strong>. Our hotline team will verify model compatibility before dispatch.
            <div style="margin-top:0.7rem;">
              <button type="button" class="btn btn-primary btn-sm" id="postOrderInvoiceBtn">Print Invoice for This Order</button>
            </div>
          </div>
        `;

        const postBtn = document.getElementById('postOrderInvoiceBtn');
        if (postBtn && window.RepairRootInvoice) {
          postBtn.addEventListener('click', () => {
            window.RepairRootInvoice.importItems(itemsCopy, {
              custName: cname,
              custPhone: cphone,
              status: 'CASH ON DELIVERY'
            });
            closeCart();
          });
        }
      });
    }
  }

  // Modal
  function openProductModal(productId) {
    const p = getProductById(productId);
    if (!p) return;
    state.modalProductId = productId;
    state.modalQty = 1;

    const specRows = Object.entries(p.specs)
      .map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`)
      .join('');

    productModalBody.innerHTML = `
      <div class="modal-product-grid">
        <div>
          <div class="modal-img-wrap">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
          </div>
          <p class="product-compat" style="margin-top:0.75rem;"><strong>Fits:</strong> ${escapeHtml(p.compatibility)}</p>
        </div>
        <div>
          <div class="product-sku-row">
            <span class="sku-code">${escapeHtml(p.sku)}</span>
            <span class="badge-stock ${escapeHtml(p.stock)}">${escapeHtml(p.stockLabel)}</span>
          </div>
          <h2 id="modalProductTitle" style="margin:0.2rem 0 0.4rem;font-size:1.18rem;">${escapeHtml(p.name)}</h2>
          <div style="display:flex;align-items:baseline;gap:0.65rem;margin-bottom:0.5rem;">
            <span style="font-family:var(--font-mono);font-size:1.38rem;font-weight:800;color:var(--brand-orange-hover);">${formatBDT(p.price)}</span>
            ${p.regularPrice > p.price ? `<span style="font-family:var(--font-mono);font-size:0.9rem;color:#64748B;text-decoration:line-through;">${formatBDT(p.regularPrice)}</span>` : ''}
          </div>
          <table class="modal-specs-table"><tbody>${specRows}</tbody></table>
          <div class="modal-buy-row">
            <div class="qty-stepper">
              <button type="button" id="modalQtyDec">−</button>
              <span id="modalQtyVal">1</span>
              <button type="button" id="modalQtyInc">+</button>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="modalAddBtn" style="flex:1;">Add to Cart</button>
            <button type="button" class="btn btn-secondary btn-sm" id="modalBillBtn">Add to Invoice</button>
          </div>
        </div>
      </div>
    `;

    productModalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    productModalBackdrop.hidden = true;
    document.body.style.overflow = '';
    state.modalProductId = null;
  }

  function openCart() {
    cartDrawerBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawerBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  function selectCategoryAndScroll(cat) {
    state.category = cat;
    renderProducts();
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  function resetAllFilters() {
    state.category = 'All';
    state.brand = 'All';
    state.sort = 'featured';
    state.inStockOnly = false;
    state.search = '';
    if (globalSearchInput) globalSearchInput.value = '';
    renderProducts();
  }

  // Event Wiring
  if (categoryFilterPills) {
    categoryFilterPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      state.category = btn.dataset.category;
      renderProducts();
    });
  }

  if (categoryGrid) {
    categoryGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.category-card');
      if (!card) return;
      selectCategoryAndScroll(card.dataset.category);
    });
  }

  document.querySelectorAll('[data-sidebar-cat], [data-nav-cat], [data-footer-cat]').forEach((el) => {
    el.addEventListener('click', () => {
      const cat = el.dataset.sidebarCat || el.dataset.navCat || el.dataset.footerCat;
      if (cat) selectCategoryAndScroll(cat);
    });
  });

  const viewAllCatsBtn = document.getElementById('viewAllCatsBtn');
  if (viewAllCatsBtn) {
    viewAllCatsBtn.addEventListener('click', () => selectCategoryAndScroll('All'));
  }

  if (searchCategorySelect) {
    searchCategorySelect.addEventListener('change', (e) => {
      state.category = e.target.value;
      renderProducts();
    });
  }

  if (globalSearchInput) {
    globalSearchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderProducts();
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      renderProducts();
      const cat = document.getElementById('catalog');
      if (cat) cat.scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (brandFilter) {
    brandFilter.addEventListener('change', (e) => {
      state.brand = e.target.value;
      renderProducts();
    });
  }

  if (sortFilter) {
    sortFilter.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderProducts();
    });
  }

  if (inStockOnly) {
    inStockOnly.addEventListener('change', (e) => {
      state.inStockOnly = e.target.checked;
      renderProducts();
    });
  }

  if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', resetAllFilters);
  if (clearEmptyBtn) clearEmptyBtn.addEventListener('click', resetAllFilters);

  productGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'add') addToCart(id, 1);
    else if (action === 'specs') openProductModal(id);
    else if (action === 'invoice') {
      const p = getProductById(id);
      if (p && window.RepairRootInvoice) {
        window.RepairRootInvoice.addSingleProduct(p, 1);
        showToast(`Added ${p.sku} to Invoice Maker`);
      }
    }
  });

  productModalBody.addEventListener('click', (e) => {
    if (e.target.id === 'modalQtyDec') {
      state.modalQty = Math.max(1, state.modalQty - 1);
      document.getElementById('modalQtyVal').textContent = String(state.modalQty);
    } else if (e.target.id === 'modalQtyInc') {
      state.modalQty += 1;
      document.getElementById('modalQtyVal').textContent = String(state.modalQty);
    } else if (e.target.id === 'modalAddBtn' && state.modalProductId) {
      addToCart(state.modalProductId, state.modalQty);
      closeModal();
    } else if (e.target.id === 'modalBillBtn' && state.modalProductId) {
      const p = getProductById(state.modalProductId);
      if (p && window.RepairRootInvoice) {
        window.RepairRootInvoice.addSingleProduct(p, state.modalQty);
        closeModal();
        showToast(`Added ${state.modalQty}× ${p.sku} to Invoice Maker`);
      }
    }
  });

  closeProductModal.addEventListener('click', closeModal);
  productModalBackdrop.addEventListener('click', (e) => {
    if (e.target === productModalBackdrop) closeModal();
  });

  openCartBtn.addEventListener('click', openCart);
  closeCartBtn.addEventListener('click', closeCart);
  cartDrawerBackdrop.addEventListener('click', (e) => {
    if (e.target === cartDrawerBackdrop) closeCart();
  });

  cartItemsContainer.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-cart-inc]');
    const dec = e.target.closest('[data-cart-dec]');
    const rem = e.target.closest('[data-cart-rem]');
    if (inc) updateCartQty(inc.dataset.cartInc, 1);
    else if (dec) updateCartQty(dec.dataset.cartDec, -1);
    else if (rem) removeFromCart(rem.dataset.cartRem);
  });

  // Invoice Shortcuts
  const openInvoiceTopBtn = document.getElementById('openInvoiceTopBtn');
  const openInvoiceHeaderBtn = document.getElementById('openInvoiceHeaderBtn');
  const invLoadFromCartBtn = document.getElementById('invLoadFromCartBtn');

  [openInvoiceTopBtn, openInvoiceHeaderBtn].forEach((btn) => {
    if (btn) {
      btn.addEventListener('click', () => {
        const ws = document.getElementById('invoice-workspace');
        if (ws) ws.scrollIntoView({ behavior: 'smooth' });
      });
    }
  });

  if (invLoadFromCartBtn) {
    invLoadFromCartBtn.addEventListener('click', () => {
      const t = getCartTotals();
      if (t.resolvedItems.length === 0) {
        showToast('Cart is empty — add products first');
        return;
      }
      if (window.RepairRootInvoice) {
        window.RepairRootInvoice.importItems(t.resolvedItems);
        showToast(`Imported ${t.totalItems} cart item(s) into Invoice`);
      }
    });
  }

  // Mobile Menu
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const nextHidden = !mobileNav.hidden;
      mobileNav.hidden = nextHidden;
      mobileMenuBtn.setAttribute('aria-expanded', String(!nextHidden));
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.hidden = true;
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Compatibility Check Form
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('qName').value.trim();
      const contact = document.getElementById('qEmail').value.trim();
      const type = document.getElementById('qType').value;
      const category = document.getElementById('qCategory').value;
      const details = document.getElementById('qDetails').value.trim();

      if (!name || !contact || !details) {
        quoteFormFeedback.className = 'form-feedback error';
        quoteFormFeedback.textContent = 'Please enter your name, phone/email, and laptop model details.';
        quoteFormFeedback.hidden = false;
        return;
      }

      const ticket = 'BD-' + Math.floor(10000 + Math.random() * 90000);
      quoteFormFeedback.className = 'form-feedback success';
      quoteFormFeedback.innerHTML = `<strong>Request ${ticket} Received!</strong> Thank you, ${escapeHtml(name)}. Our technician will confirm exact ${escapeHtml(category)} compatibility for your <em>${escapeHtml(type)}</em> via <strong>${escapeHtml(contact)}</strong>.`;
      quoteFormFeedback.hidden = false;
      quoteForm.reset();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!productModalBackdrop.hidden) closeModal();
      if (!cartDrawerBackdrop.hidden) closeCart();
    }
  });

  const footerYear = document.getElementById('footerYear');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  updateCategoryCounts();
  renderProducts();
  renderCart();
})();
