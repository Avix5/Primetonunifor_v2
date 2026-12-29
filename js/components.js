// ============================================================
//  SHARED COMPONENTS
// ============================================================

const WA_SVG = `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M16 .5C7.44.5.5 7.44.5 16c0 2.82.74 5.47 2.03 7.77L.5 31.5l8.03-2.1A15.46 15.46 0 0016 31.5C24.56 31.5 31.5 24.56 31.5 16S24.56.5 16 .5zm0 28.3a13.26 13.26 0 01-6.76-1.85l-.49-.29-5.07 1.33 1.35-4.95-.32-.51A13.3 13.3 0 1116 28.8zm7.3-9.96c-.4-.2-2.37-1.17-2.74-1.3-.37-.14-.64-.2-.9.2s-1.03 1.3-1.27 1.57c-.23.27-.47.3-.87.1-2.37-1.18-3.93-2.12-5.5-4.8-.42-.72.42-.67 1.19-2.22.14-.27.07-.5-.04-.7-.1-.2-.9-2.17-1.24-2.97-.32-.78-.65-.67-.9-.68h-.76c-.27 0-.7.1-1.06.5s-1.4 1.37-1.4 3.33 1.44 3.86 1.64 4.13c.2.27 2.83 4.33 6.86 6.07 2.56 1.1 3.56 1.19 4.84.99.78-.12 2.37-.97 2.7-1.9.34-.95.34-1.76.24-1.93-.1-.16-.37-.27-.77-.47z"/></svg>`;

const CHEVRON_DOWN = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 4l4 4 4-4"/></svg>`;
const ARROW_RIGHT  = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
const SEARCH_ICO   = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>`;
const CLOSE_ICO    = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>`;

// ── Navbar ─────────────────────────────────────────────────────
function renderNavbar(activePage) {
  const catDropItems = CATEGORIES.map(c => `
    <a href="catalog.html?cat=${c.id}" class="nav-drop-item">
      <div class="cat-icon">${c.icon}</div>
      <div>
        <div style="font-weight:600;font-size:.875rem;">${c.shortName}</div>
        <div style="font-size:.72rem;color:var(--ink-4);margin-top:1px;">${PRODUCTS.filter(p=>p.category===c.id).length} products</div>
      </div>
    </a>`).join('');

  document.getElementById('navbar').innerHTML = `
    <div class="container">
      <div class="nav-wrap">
        <a href="index.html" class="nav-logo">
          <img src="assets/logo.png" alt="Primeton Uniform" style="height:38px;width:auto;display:block;">
        </a>

        <nav class="nav-links">
          <a href="index.html"   class="nav-link ${activePage==='home'?'active':''}">Home</a>
          <div class="nav-drop">
            <button class="nav-drop-btn" onclick="location.href='catalog.html'">
              Catalog ${CHEVRON_DOWN}
            </button>
            <div class="nav-drop-menu">
              <a href="catalog.html" class="nav-drop-item">
                <div class="cat-icon">🛍️</div>
                <div><div style="font-weight:600;font-size:.875rem;">All Products</div><div style="font-size:.72rem;color:var(--ink-4);margin-top:1px;">${PRODUCTS.length} uniforms</div></div>
              </a>
              <div class="nav-drop-sep"></div>
              ${catDropItems}
            </div>
          </div>
          <a href="about.html"   class="nav-link ${activePage==='about'?'active':''}">About</a>
          <a href="contact.html" class="nav-link ${activePage==='contact'?'active':''}">Contact</a>
        </nav>

        <div class="nav-right">
          <div class="nav-search-pill" onclick="openSearch()">
            ${SEARCH_ICO}
            <span>Search uniforms…</span>
          </div>
          <a href="catalog.html" class="btn btn-black btn-sm" style="border-radius:var(--r-md);">Shop Now</a>
        </div>

        <button class="hamburger" id="hamburger" onclick="toggleDrawer()" aria-label="Menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>

    <!-- Mobile drawer -->
    <div class="mobile-drawer" id="mob-drawer">
      <div class="mob-search">
        <input type="text" id="mob-s-input" placeholder="Search uniforms…">
        <button class="btn btn-black btn-sm" onclick="doMobSearch()">Go</button>
      </div>
      <div class="mob-nav">
        <a href="index.html"   class="${activePage==='home'?'active':''}">🏠 Home</a>
        <a href="about.html"   class="${activePage==='about'?'active':''}">ℹ️ About</a>
        <a href="contact.html" class="${activePage==='contact'?'active':''}">📩 Contact</a>
        <div class="mob-nav-sep"></div>
        <div class="mob-section-title">Collections</div>
        <a href="catalog.html">🛍️ All Products</a>
        ${CATEGORIES.map(c=>`<a href="catalog.html?cat=${c.id}">${c.icon} ${c.shortName}</a>`).join('')}
      </div>
    </div>

    <!-- Search overlay -->
    <div class="search-overlay" id="search-overlay" onclick="handleOverlayClick(event)">
      <div class="search-box" onclick="event.stopPropagation()">
        <div class="search-box-inner">
          ${SEARCH_ICO}
          <input type="text" id="s-overlay-input" placeholder="Search products, categories, fabrics…" oninput="liveSearch(this.value)" autocomplete="off">
          <button onclick="closeSearch()">${CLOSE_ICO}</button>
        </div>
        <div class="search-results-list" id="s-results"></div>
      </div>
    </div>
  `;

  // Scroll shadow
  window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 10);
  });

  // Enter key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSearch();
    if (e.key === 'Enter' && document.activeElement === document.getElementById('mob-s-input')) doMobSearch();
  });
}

function toggleDrawer() {
  const d = document.getElementById('mob-drawer');
  const h = document.getElementById('hamburger');
  const isOpen = d.classList.contains('open');
  d.classList.toggle('open', !isOpen);
  h.classList.toggle('open', !isOpen);
}

function doMobSearch() {
  const q = document.getElementById('mob-s-input').value.trim();
  if (q) window.location.href = `catalog.html?search=${encodeURIComponent(q)}`;
}

function openSearch() {
  document.getElementById('search-overlay').classList.add('open');
  setTimeout(() => document.getElementById('s-overlay-input').focus(), 50);
}
function closeSearch() {
  document.getElementById('search-overlay').classList.remove('open');
  document.getElementById('s-overlay-input').value = '';
  document.getElementById('s-results').innerHTML = '';
}
function handleOverlayClick(e) {
  if (e.target === document.getElementById('search-overlay')) closeSearch();
}

function liveSearch(val) {
  const container = document.getElementById('s-results');
  if (!val.trim()) { container.innerHTML = ''; return; }
  const q = val.toLowerCase();
  const results = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.categoryLabel.toLowerCase().includes(q) ||
    p.id.toLowerCase().includes(q) ||
    p.fabric.toLowerCase().includes(q)
  ).slice(0, 8);

  if (!results.length) {
    container.innerHTML = `<div class="search-empty">No products found for "<strong>${val}</strong>"</div>`;
    return;
  }
  container.innerHTML = results.map(p => `
    <a href="product.html?id=${p.id}" class="search-result-item" onclick="closeSearch()">
      <div class="search-result-thumb">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
      </div>
      <div>
        <div class="search-result-name">${p.name}</div>
        <div class="search-result-cat">${p.categoryLabel} · ${p.id}</div>
      </div>
    </a>
  `).join('');
}

// ── Bottom Nav ─────────────────────────────────────────────────
function renderBottomNav(activePage) {
  const el = document.createElement('nav');
  el.className = 'bottom-nav';
  el.innerHTML = `
    <div class="bottom-nav-inner">
      <a href="index.html" class="bottom-nav-item ${activePage==='home'?'active':''}">
        <svg viewBox="0 0 24 24" fill="${activePage==='home'?'currentColor':'none'}" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        Home
      </a>
      <a href="catalog.html" class="bottom-nav-item ${activePage==='catalog'?'active':''}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="7" height="7"/><rect x="15" y="3" width="7" height="7"/><rect x="2" y="14" width="7" height="7"/><rect x="15" y="14" width="7" height="7"/></svg>
        Catalog
      </a>
      <a href="contact.html" class="bottom-nav-item ${activePage==='contact'?'active':''}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.13 19.79 19.79 0 01.12.5a2 2 0 012-2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9a16 16 0 006.29 6.29l1.42-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
        Enquiry
      </a>
      <a href="about.html" class="bottom-nav-item ${activePage==='about'?'active':''}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
        About
      </a>
    </div>`;
  document.body.appendChild(el);
}

// ── Footer ─────────────────────────────────────────────────────
function renderFooter() {
  document.getElementById('footer').innerHTML = `
    <div class="footer-top">
      <div class="container">
        <div class="footer-top-inner">
          <div>
            <h3>Ready to Uniform Your Team?</h3>
            <p>Get a custom quote with fabric samples within 24 hours.</p>
          </div>
          <div class="footer-top-actions">
            <a href="https://wa.me/${BUSINESS.whatsapp}" target="_blank" rel="noreferrer" class="btn btn-wa">${WA_SVG} Chat on WhatsApp</a>
            <a href="mailto:${BUSINESS.email}" class="btn btn-outline-white">Email Us</a>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-mid">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <div class="fl-logo">
              <img src="assets/logo.png" alt="Primeton Uniform" style="height:44px;width:auto;filter:brightness(0) invert(1);">
            </div>
            <p>Premium uniform manufacturer serving schools, industrial and hospitality sectors across India.</p>
            <div class="footer-socials">
              <a href="${BUSINESS.instagram}" target="_blank" rel="noreferrer" class="f-social" aria-label="Instagram">
                <svg viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.17.054 1.805.249 2.227.415a4.5 4.5 0 011.635 1.063 4.5 4.5 0 011.063 1.635c.166.422.361 1.057.415 2.227.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.054 1.17-.249 1.805-.415 2.227a4.5 4.5 0 01-1.063 1.635 4.5 4.5 0 01-1.635 1.063c-.422.166-1.057.361-2.227.415-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.17-.054-1.805-.249-2.227-.415a4.5 4.5 0 01-1.635-1.063 4.5 4.5 0 01-1.063-1.635c-.166-.422-.361-1.057-.415-2.227C2.175 15.747 2.163 15.367 2.163 12s.012-3.584.07-4.85c.054-1.17.249-1.805.415-2.227a4.5 4.5 0 011.063-1.635 4.5 4.5 0 011.635-1.063c.422-.166 1.057-.361 2.227-.415C8.416 2.175 8.796 2.163 12 2.163m0-2.163C8.741 0 8.333.015 7.053.072 5.775.129 4.902.333 4.14.63a6.656 6.656 0 00-2.41 1.57A6.656 6.656 0 00.16 4.61C-.137 5.372-.341 6.245-.398 7.523-.455 8.803-.47 9.211-.47 12s.015 3.197.072 4.477c.057 1.278.261 2.151.558 2.913a6.656 6.656 0 001.57 2.41 6.657 6.657 0 002.41 1.57c.762.297 1.635.501 2.913.558C8.333 23.985 8.741 24 12 24s3.667-.015 4.947-.072c1.278-.057 2.151-.261 2.913-.558a6.657 6.657 0 002.41-1.57 6.656 6.656 0 001.57-2.41c.297-.762.501-1.635.558-2.913C23.985 15.667 24 15.259 24 12s-.015-3.197-.072-4.477c-.057-1.278-.261-2.151-.558-2.913a6.656 6.656 0 00-1.57-2.41A6.656 6.656 0 0019.39.63C18.628.333 17.755.129 16.477.072 15.197.015 14.789 0 12 0z"/><path d="M12 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8z"/><circle cx="18.406" cy="5.594" r="1.44"/></svg>
              </a>
              <a href="${BUSINESS.linkedin}" target="_blank" rel="noreferrer" class="f-social" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              </a>
              <a href="${BUSINESS.facebook}" target="_blank" rel="noreferrer" class="f-social" aria-label="Facebook">
                <svg viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
            </div>
          </div>

          <div class="footer-col">
            <h4>Collections</h4>
            <div class="footer-links">
              <a href="catalog.html">→ All Products</a>
              ${CATEGORIES.map(c=>`<a href="catalog.html?cat=${c.id}">→ ${c.shortName}</a>`).join('')}
            </div>
          </div>
          <div class="footer-col">
            <h4>Company</h4>
            <div class="footer-links">
              <a href="index.html">→ Home</a>
              <a href="about.html">→ About Us</a>
              <a href="contact.html">→ Contact</a>
              <a href="catalog.html">→ Catalog</a>
            </div>
          </div>
          <div class="footer-col">
            <h4>Contact</h4>
            <div class="footer-contact-list">
              <div class="f-ci"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.13 19.79 19.79 0 01.12.5a2 2 0 012-2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9a16 16 0 006.29 6.29l1.42-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg><a href="tel:${BUSINESS.phone}">${BUSINESS.phone}</a></div>
              <div class="f-ci"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg><a href="mailto:${BUSINESS.email}">${BUSINESS.email}</a></div>
              <div class="f-ci"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg><span>${BUSINESS.address}</span></div>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <p>© ${new Date().getFullYear()} ${BUSINESS.name}. All rights reserved.</p>
          <p>Uniform manufacturing · Bulk orders · Custom branding</p>
        </div>
      </div>
    </div>`;
}

// ── WhatsApp float ──────────────────────────────────────────────
function renderWAFloat() {
  const a = document.createElement('a');
  a.id = 'wa-float';
  a.href = `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent('Hello! I would like to enquire about your uniforms.')}`;
  a.target = '_blank'; a.rel = 'noreferrer';
  a.setAttribute('aria-label','Chat on WhatsApp');
  a.innerHTML = WA_SVG;
  document.body.appendChild(a);
}

// ── Helpers ─────────────────────────────────────────────────────
function colourDotsHtml(colours) {
  let h = '<div class="p-colour-row">';
  colours.slice(0,5).forEach(c => {
    h += `<span class="p-colour-dot" style="background:${c.hex}" title="${c.name}"></span>`;
  });
  if (colours.length > 5) h += `<span class="p-colour-more">+${colours.length-5}</span>`;
  return h + '</div>';
}

function productCardHtml(p) {
  const waUrl = buildWhatsAppURL(p, p.colours[0].name, '');
  return `
    <div class="p-card">
      <div class="p-card-img">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <div class="p-card-badges">
          <span class="badge badge-dark">${p.categoryLabel.split(' ')[0]}</span>
        </div>
        <a href="${waUrl}" target="_blank" rel="noreferrer" class="p-card-wa" title="Quick WhatsApp Enquiry" onclick="event.stopPropagation()">${WA_SVG}</a>
      </div>
      <div class="p-card-body">
        <div class="p-card-cat">${p.categoryLabel}</div>
        <div class="p-card-name">${p.name}</div>
        <div class="p-card-desc">${p.shortDescription}</div>
        ${colourDotsHtml(p.colours)}
        <div class="p-card-id">${p.id}</div>
        ${(p.price != null || p.originalPrice != null) ? `<div class="p-card-price">${p.originalPrice != null ? `<del>₹${Number(p.originalPrice).toLocaleString('en-IN')}</del> ` : ''}${p.price != null ? `<strong>₹${Number(p.price).toLocaleString('en-IN')}</strong>` : ''}</div>` : ''}
        ${p.stock != null ? `<div class="p-stock-status">${p.stock > 0 ? `${p.stock} in stock` : 'Check availability'}</div>` : ''}
        <div class="p-card-action">
          <a href="product.html?id=${p.id}" class="p-card-view">View Details ${ARROW_RIGHT}</a>
          <a href="${waUrl}" target="_blank" rel="noreferrer" class="p-card-wa-btn" title="WhatsApp Enquiry">${WA_SVG}</a>
        </div>
      </div>
    </div>`;
}

function categoryCardHtml(cat) {
  const count = PRODUCTS.filter(p => p.category === cat.id).length;
  return `
    <a href="catalog.html?cat=${cat.id}" class="cat-card">
      <img src="${cat.image}" alt="${cat.name}" loading="lazy">
      <div class="cat-card-overlay"></div>
      <div class="cat-card-body">
        <div class="cat-card-icon">${cat.icon}</div>
        <div class="cat-card-name">${cat.name}</div>
        <div class="cat-card-count">${count} products</div>
        <div class="cat-card-cta">Shop Now ${ARROW_RIGHT}</div>
      </div>
    </a>`;
}

function breadcrumbHtml(crumbs) {
  return crumbs.map((c,i) => {
    const sep = i > 0 ? '<span class="bc-sep">›</span>' : '';
    return c.href
      ? `${sep}<a href="${c.href}">${c.label}</a>`
      : `${sep}<span class="bc-cur">${c.label}</span>`;
  }).join('');
}
