(() => {
  "use strict";
  // const ingredients = window.FOODWISE_INGREDIENTS || [];
  const $ = (selector, root = document) => root.querySelector(selector);
  const currentFile = window.location.pathname.split("/").pop() || "index.html";

  /* <!-- ========== IDF-GEM - 22-12-26-25B ========= --> */
  const INGREDIENTS_KEY = "foodwise_ingredients_data_v1";
  const getIngredients = () => {
    try {
      const raw = localStorage.getItem(INGREDIENTS_KEY);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch { }
    return window.FOODWISE_INGREDIENTS || [];
  };
  let ingredients = getIngredients();
  /* <!-- ========== IDF-GEM - 22-12-26-25B ========= --> */

  // Persistent Comparison State (up to 3 ingredients)
  const COMPARE_KEY = "foodwise_compare_slugs";
  const getCompareList = () => {
    try { return JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]"); }
    catch { return []; }
  };
  const setCompareList = list => {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(list.slice(0, 3)));
    updateCompareDock();
  };

  // Inject Navigation Header
  const header = `
  <nav class="navbar navbar-expand-lg site-navbar">
    <div class="container">
      <a class="navbar-brand" href="index.html">
        <span class="brand-mark"><i class="bi bi-hexagon-half"></i></span>
        <span>food<span class="brand-accent">wise</span><small>INGREDIENT INTELLIGENCE</small></span>
      </a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="mainNav">
        <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-1">
          <li class="nav-item py-1"><a class="nav-link ${currentFile === "index.html" ? "active" : ""}" href="index.html">Overview</a></li>
          <li class="nav-item py-1"><a class="nav-link ${["ingredients.html", "ingredient.html"].includes(currentFile) ? "active" : ""}" href="ingredients.html">Ingredients</a></li>
          <li class="nav-item py-1"><a class="nav-link ${currentFile === "blog.html" ? "active" : ""}" href="blog.html">Blogs</a></li>
          <li class="nav-item py-1"><a class="nav-link ${currentFile === "about.html" ? "active" : ""}" href="about.html">About</a></li>
          <li class="nav-item py-1"><a class="nav-link ${currentFile === "contact.html" ? "active" : ""}" href="contact.html">Contact</a></li>
          <div class="d-flex flex-wrap mt-2 gap-2 hero-cta-group">
            <div class="d-flex align-items-center gap-2 ms-lg-3" id="header-auth-slot"></div>
          </div>
        </ul>
      </div>
    </div>
  </nav>`;

  // Inject Enterprise Footer
  const footer = `
  <footer class="site-footer">
    <div class="container">
      <div class="row g-4 pb-5">
        <div class="col-lg-5">
          <a class="footer-brand" href="index.html"><i class="bi bi-hexagon-half"></i> food<span>wise</span></a>
          <p class="footer-about mt-3">Structured, evidence-informed guides to everyday ingredients — separating established nutrition science from early research.</p>
        </div>
        <div class="col-6 col-lg-2">
          <h6>Directory</h6>
          <a href="ingredients.html">Ingredient Index</a>
          <a href="ingredients.html?view=table">Ingredients view</a>
          <a href="about.html">About</a>
          <a href="contact.html">Contact</a>
          <a href="blog.html">Blog</a>
        </div>
        <div class="col-6 col-lg-2">
          <h6>Governance</h6>
          <a href="disclaimer.html">Health Disclaimer</a>
          <a href="terms.html">Terms &amp; Conditions</a>
          <a href="privacy.html">Privacy Policy</a>
          <a href="contact.html">Contact Team</a>
        </div>
        <div class="col-lg-3">
          <h6>Editorial Standard</h6>
          <p class="footer-small">Balanced evidence · Transparent cautions · Practical kitchen context.</p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© <span id="year"></span> FoodWise Ingredient Intelligence. All rights reserved.</span>
        <span>Educational reference only — not medical advice.</span>
      </div>
    </div>
  </footer>
  <div id="compare-dock" class="compare-dock">
    <span><i class="bi bi-layers-half text-info me-1"></i> <strong id="compare-count">0</strong> selected</span>
    <button type="button" class="btn btn-teal btn-sm py-1 px-3" id="open-compare-modal">Compare</button>
    <button type="button" class="btn btn-sm text-white-50 p-0" id="clear-compare" title="Clear selection"><i class="bi bi-x-lg"></i></button>
  </div>
  <div class="modal fade" id="compareModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-xl modal-dialog-scrollable">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title fw-bold">Side-by-Side Ingredient Comparison</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body" id="compare-modal-body"></div>
      </div>
    </div>
  </div>`;

  const headerSlot = $("#site-header"), footerSlot = $("#site-footer");
  if (headerSlot) headerSlot.innerHTML = header;
  if (footerSlot) footerSlot.innerHTML = footer;
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Card Renderer with Compare Pin
  // const card = item => {
  //   const isPinned = getCompareList().includes(item.slug);
  //   const keyMetric = item.nutrition?.[0] ? `${item.nutrition[0][0]}: ${item.nutrition[0][1]}` : item.category;
  //   return `
  //   <div class="col-sm-6 col-lg-3">
  //     <div class="ingredient-card">
  //       <div class="ingredient-card-image">
  //         <a href="ingredient.html?slug=${encodeURIComponent(item.slug)}">
  //           <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy">
  //         </a>
  //         <span class="card-category">${escapeHTML(item.category)}</span>
  //         <button type="button" class="card-compare-btn ${isPinned ? "active" : ""}" data-compare-slug="${escapeHTML(item.slug)}" title="${isPinned ? "Remove from comparison" : "Pin to compare"}">
  //           <i class="bi ${isPinned ? "bi-check-lg" : "bi-plus-lg"}"></i>
  //         </button>
  //       </div>
  //       <a class="ingredient-card-body" href="ingredient.html?slug=${encodeURIComponent(item.slug)}">
  //         <h3>${escapeHTML(item.name)}</h3>
  //         <p>${escapeHTML(item.tagline)}</p>
  //         <span class="card-meta-pill">${escapeHTML(keyMetric)}</span>
  //         <span class="card-read">Inspect profile <i class="bi bi-arrow-right"></i></span>
  //       </a>
  //     </div>
  //   </div>`;
  // };

  // /* ========== IDS-21-12-26 - 02 ========= */
  // Truncate helper for card info-box
  const truncate = (str, max = 90) => {
    const s = String(str || "").trim();
    if (!s) return "";
    return s.length > max ? s.slice(0, max).trim().replace(/[.,;:]$/, "") + "…" : s;
  };

  // Card Renderer with Compare Pin — check.html fruit-card style
  const card = item => {
    const isPinned = getCompareList().includes(item.slug);

    const pills = (item.nutrition || [])
      .slice(0, 3)
      .map(([label, value]) => `<span class="nutrition-pill">${escapeHTML(label)}: ${escapeHTML(value)}</span>`)
      .join("");

    const howLine = truncate(item.how, 90);
    const benefitLine = item.benefits?.[0]?.[0] || "";
    const cautionLine = item.risks?.[0]?.[0] || "";
    const subLine = [item.category, item.tagline].filter(Boolean).join(" · ");

    return `
    <div class="col-12 col-md-6 col-lg-4">
      <div class="card ingredient-fruit-card"
           style="background-image: url('${escapeHTML(item.image)}');"
           data-ingredient-slug="${escapeHTML(item.slug)}"
           role="link" tabindex="0"
           aria-label="Open ${escapeHTML(item.name)} profile">
        <div class="fruit-card-content">
          <div class="d-flex flex-nowrap gap-2 justify-content-between align-items-start">
            <div class="d-flex flex-wrap gap-2">${pills}</div>
            <button type="button"
                    class="card-compare-btn ${isPinned ? "active" : ""}"
                    data-compare-slug="${escapeHTML(item.slug)}"
                    title="${isPinned ? "Remove from comparison" : "Pin to compare"}">
              <i class="bi ${isPinned ? "bi-check-lg" : "bi-plus-lg"}"></i>
            </button>
          </div>
          <div>
            ${item.category ? `<span class="card-category-inline">${escapeHTML(item.category)}</span>` : ""}
            <h3 class="fw-bold mb-1">${escapeHTML(item.name)}</h3>
            <p class="text-white-50 small mb-3">${escapeHTML(subLine)}</p>
            <div class="info-box">
              ${howLine ? `<p><strong class="text-warning"><i class="bi bi-clock me-1"></i>How to use:</strong> ${escapeHTML(howLine)}</p>` : ""}
              ${benefitLine ? `<p><strong class="text-success"><i class="bi bi-heart-pulse me-1"></i>Key benefit:</strong> ${escapeHTML(benefitLine)}</p>` : ""}
              ${cautionLine ? `<p><strong class="text-info"><i class="bi bi-info-circle me-1"></i>Key caution:</strong> ${escapeHTML(cautionLine)}</p>` : ""}
            </div>
          </div>
        </div>
      </div>
    </div>`;
  };
  // /* ========== IDS-21-12-26 - 02 ========= */

  // Matrix Table Renderer (Polpharma Pipeline Style)
  const renderMatrixTable = (items, container) => {
    if (!container) return;
    container.innerHTML = `
      <div class="matrix-table-wrap">
        <table class="matrix-table">
          <thead>
            <tr>
              <th>Ingredient</th>
              <th>Category</th>
              <th>Primary Metric</th>
              <th>Key Compound / Trait</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => {
      const m1 = item.nutrition?.[0] ? `${item.nutrition[0][0]}: ${item.nutrition[0][1]}` : "—";
      const m2 = item.nutrition?.[3] ? `${item.nutrition[3][0]}: ${item.nutrition[3][1]}` : (item.nutrition?.[1] ? `${item.nutrition[1][0]}: ${item.nutrition[1][1]}` : "—");
      return `
              <tr>
                <td>
                  <a href="ingredient.html?slug=${encodeURIComponent(item.slug)}" class="fw-bold text-dark d-block">${escapeHTML(item.name)}</a>
                  <small class="text-muted">${escapeHTML(item.tagline)}</small>
                </td>
                <td><span class="badge bg-light text-dark border">${escapeHTML(item.category)}</span></td>
                <td class="font-monospace small">${escapeHTML(m1)}</td>
                <td class="font-monospace small">${escapeHTML(m2)}</td>
                <td><span class="status-badge">Reviewed Guide</span></td>
                <td class="text-end">
                  <a href="ingredient.html?slug=${encodeURIComponent(item.slug)}" class="btn btn-outline-navy btn-sm">Open <i class="bi bi-arrow-up-right"></i></a>
                </td>
              </tr>`;
    }).join("")}
          </tbody>
        </table>
      </div>`;
  };

  // Homepage Featured Grid & Pipeline Matrix Preview
  const featured = $("#featured-ingredients");
  if (featured) featured.innerHTML = ingredients.slice(0, 4).map(card).join("");

  const homeMatrix = $("#home-pipeline-matrix");
  if (homeMatrix) renderMatrixTable(ingredients.slice(0, 10), homeMatrix);

  // Live Autocomplete on Hero Search
  const heroSearch = $("#hero-search");
  const heroInput = $("#hero-search-input");
  const heroDropdown = $("#hero-search-dropdown");
  if (heroSearch && heroInput && heroDropdown) {
    heroInput.addEventListener("input", () => {
      const q = heroInput.value.trim().toLowerCase();
      if (!q) {
        heroDropdown.classList.remove("show");
        heroDropdown.innerHTML = "";
        return;
      }
      const matches = ingredients
        .filter(i => `${i.name} ${i.category} ${i.tagline}`.toLowerCase().includes(q))
        .slice(0, 5);
      if (!matches.length) {
        heroDropdown.innerHTML = `<div class="search-dropdown-item text-muted">No direct match — press Enter to search full library</div>`;
      } else {
        heroDropdown.innerHTML = matches.map(m => `
          <a class="search-dropdown-item" href="ingredient.html?slug=${encodeURIComponent(m.slug)}">
            <div>
              <strong>${escapeHTML(m.name)}</strong>
              <div class="small text-muted">${escapeHTML(m.tagline)}</div>
            </div>
            <small>${escapeHTML(m.category)}</small>
          </a>`).join("");
      }
      heroDropdown.classList.add("show");
    });

    document.addEventListener("click", e => {
      if (!heroSearch.contains(e.target)) heroDropdown.classList.remove("show");
    });

    heroSearch.addEventListener("submit", event => {
      event.preventDefault();
      const query = heroInput.value.trim();
      const exact = ingredients.find(i => i.name.toLowerCase() === query.toLowerCase());
      if (exact) location.href = `ingredient.html?slug=${encodeURIComponent(exact.slug)}`;
      else location.href = `ingredients.html?q=${encodeURIComponent(query)}`;
    });
  }

  // Ingredient Library Page (Filtering, Sorting, Grid/Table Switcher, URL Sync)
  const libraryGrid = $("#all-ingredients");
  const libraryTable = $("#all-ingredients-table");
  if (libraryGrid) {
    const searchInput = $("#library-search");
    const categorySelect = $("#category-filter");
    const sortSelect = $("#sort-filter");
    const btnGrid = $("#view-grid");
    const btnTable = $("#view-table");

    const categories = [...new Set(ingredients.map(item => item.category))].sort();
    categories.forEach(cat => categorySelect.insertAdjacentHTML("beforeend", `<option value="${escapeHTML(cat)}">${escapeHTML(cat)}</option>`));

    const params = new URLSearchParams(location.search);
    if (params.has("category")) categorySelect.value = params.get("category");
    if (params.has("q")) searchInput.value = params.get("q");
    let currentView = params.get("view") === "table" ? "table" : "grid";

    const syncViewButtons = () => {
      if (!btnGrid || !btnTable) return;
      btnGrid.classList.toggle("btn-navy", currentView === "grid");
      btnGrid.classList.toggle("btn-outline-navy", currentView !== "grid");
      btnTable.classList.toggle("btn-navy", currentView === "table");
      btnTable.classList.toggle("btn-outline-navy", currentView !== "table");
      libraryGrid.classList.toggle("d-none", currentView !== "grid");
      if (libraryTable) libraryTable.classList.toggle("d-none", currentView !== "table");
    };

    const renderLibrary = () => {
      const query = searchInput.value.trim().toLowerCase();
      const category = categorySelect.value;
      const sortBy = sortSelect ? sortSelect.value : "default";

      let filtered = ingredients.filter(item =>
        (category === "All" || item.category === category) &&
        `${item.name} ${item.tagline} ${item.category} ${item.intro}`.toLowerCase().includes(query)
      );

      if (sortBy === "az") filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      else if (sortBy === "za") filtered = [...filtered].sort((a, b) => b.name.localeCompare(a.name));
      else if (sortBy === "category") filtered = [...filtered].sort((a, b) => a.category.localeCompare(b.category));

      libraryGrid.innerHTML = filtered.map(card).join("");
      renderMatrixTable(filtered, libraryTable);

      $("#results-count").textContent = `${filtered.length} ${filtered.length === 1 ? "INGREDIENT" : "INGREDIENTS"} INDEXED`;
      $("#no-results").classList.toggle("d-none", filtered.length > 0);
      syncViewButtons();

      // Update browser URL cleanly without reloading
      const nextParams = new URLSearchParams();
      if (query) nextParams.set("q", query);
      if (category !== "All") nextParams.set("category", category);
      if (currentView === "table") nextParams.set("view", "table");
      const newUrl = `${location.pathname}${nextParams.toString() ? "?" + nextParams.toString() : ""}`;
      history.replaceState(null, "", newUrl);
    };

    searchInput.addEventListener("input", renderLibrary);
    categorySelect.addEventListener("change", renderLibrary);
    if (sortSelect) sortSelect.addEventListener("change", renderLibrary);
    if (btnGrid) btnGrid.addEventListener("click", () => { currentView = "grid"; renderLibrary(); });
    if (btnTable) btnTable.addEventListener("click", () => { currentView = "table"; renderLibrary(); });

    renderLibrary();
  }

  // Ingredient Detail View
  const detail = $("#ingredient-detail");
  if (detail) {
    const slug = new URLSearchParams(location.search).get("slug") || ingredients[0]?.slug;
    const item = ingredients.find(entry => entry.slug === slug);
    if (!item) {
      detail.innerHTML = `
        <section class="section-space">
          <div class="container text-center">
            <h1 class="section-title">Ingredient profile not found</h1>
            <p class="muted-text mt-2">That record may have moved or is not yet indexed.</p>
            <a class="btn btn-navy mt-3" href="ingredients.html">Return to Index</a>
          </div>
        </section>`;
    } else {
      document.title = `${item.name} — Clinical & Nutrition Profile | FoodWise`;
      const isPinned = getCompareList().includes(item.slug);
      const list = (items, type) => items.map(([title, body]) => `
        <div class="detail-point ${type}">
          <span class="point-icon"><i class="bi ${type === "benefit" ? "bi-check2-circle" : "bi-exclamation-triangle"}"></i></span>
          <div><h3>${escapeHTML(title)}</h3><p>${escapeHTML(body)}</p></div>
        </div>`).join("");

      detail.innerHTML = `
      <section class="detail-hero">
        <div class="container">
          <div class="breadcrumb-line">
            <a href="index.html">OVERVIEW</a> <i class="bi bi-chevron-right"></i>
            <a href="ingredients.html">INDEX</a> <i class="bi bi-chevron-right"></i>
            <span>${escapeHTML(item.name.toUpperCase())}</span>
          </div>
          <div class="row align-items-center g-5 mt-2">
            <div class="col-lg-6">
              <span class="eyebrow">${escapeHTML(item.category.toUpperCase())} · MONOGRAPH</span>
              <h1 class="detail-title mt-3">${escapeHTML(item.name)}</h1>
              <p class="detail-tagline mt-2">${escapeHTML(item.tagline)}</p>
              <p class="detail-intro mt-3">${escapeHTML(item.intro)}</p>
              <div class="d-flex flex-wrap gap-2 mt-4">
                <button type="button" class="btn ${isPinned ? "btn-teal" : "btn-outline-navy"}" data-compare-slug="${escapeHTML(item.slug)}">
                  <i class="bi ${isPinned ? "bi-check-lg" : "bi-plus-lg"}"></i> ${isPinned ? "Pinned to Compare" : "Compare Ingredient"}
                </button>
              </div>
              <div class="detail-meta">
                <span><i class="bi bi-shield-check"></i> REVIEWED</span>
                <span><i class="bi bi-clock"></i> 5 MIN READ</span>
              </div>
            </div>
            <div class="col-lg-6">
              <div class="detail-image"><img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}"></div>
            </div>
          </div>
        </div>
      </section>
      <section class="section-space">
        <div class="container">
          <div class="detail-nav-pills">
            <a href="#sec-benefits">Potential Benefits</a>
            <a href="#sec-risks">Risks & Precautions</a>
            <a href="#sec-usage">Culinary Context</a>
            <a href="#sec-evidence">Evidence Summary</a>
          </div>
          <div class="row g-5">
            <div class="col-lg-8">
              <div id="sec-benefits" class="detail-section">
                <span class="eyebrow">01 · POTENTIAL BENEFITS</span>
                <h2 class="section-title mt-2">What research suggests</h2>
                <p class="muted-text">Balanced overview without overstated health claims.</p>
                ${list(item.benefits, "benefit")}
              </div>
              <div id="sec-risks" class="detail-section">
                <span class="eyebrow">02 · SAFETY & CAUTIONS</span>
                <h2 class="section-title mt-2">Risks & precautions</h2>
                <p class="muted-text">Interactions, dosage differences, and populations needing extra care.</p>
                ${list(item.risks, "risk")}
              </div>
              <div id="sec-usage" class="detail-section">
                <span class="eyebrow">03 · PRACTICAL APPLICATION</span>
                <h2 class="section-title mt-2">How to use ${escapeHTML(item.name.toLowerCase())}</h2>
                <p class="mb-0 text-secondary">${escapeHTML(item.how)}</p>
              </div>
              <div id="sec-evidence" class="evidence-box">
                <div class="evidence-icon"><i class="bi bi-microscope"></i></div>
                <div>
                  <h3>Evidence Assessment</h3>
                  <p>${escapeHTML(item.evidence)}</p>
                  <small>${escapeHTML(item.sourceNote)}</small>
                </div>
              </div>
              <div class="disclaimer-inline">
                <i class="bi bi-info-circle-fill"></i>
                <p>Educational reference only, not personal medical advice. Consult a qualified clinician regarding medications or health conditions. <a href="disclaimer.html">Read full disclaimer.</a></p>
              </div>
            </div>
            <aside class="col-lg-4">
              <div class="nutrition-card">
                <span class="eyebrow">COMPOSITION DATA</span>
                <h3>Nutrition Snapshot</h3>
                <p class="small muted-text">Approximate reference values; varies by preparation.</p>
                ${item.nutrition.map(([label, value]) => `<div class="nutrition-row"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`).join("")}
                <small class="muted-text d-block mt-3">Starter reference data. Verify with an accredited food-composition database prior to clinical or commercial publishing.</small>
              </div>
              <div class="sidebar-note mt-4">
                <i class="bi bi-diagram-3"></i>
                <strong>Dietary Context</strong>
                <p>Overall eating patterns carry far greater impact than any isolated compound or single ingredient.</p>
                <a href="ingredients.html">Browse full index <i class="bi bi-arrow-right"></i></a>
              </div>
            </aside>
          </div>
        </div>
      </section>
      <section class="related-section">
        <div class="container">
          <div class="section-heading">
            <div><span class="eyebrow">RELATED PROFILES</span><h2 class="section-title mt-2">Continue exploring</h2></div>
            <a href="ingredients.html" class="text-link">View all <i class="bi bi-arrow-up-right"></i></a>
          </div>
          <div class="row g-4">${ingredients.filter(entry => entry.slug !== item.slug).slice(0, 3).map(card).join("")}</div>
        </div>
      </section>`;
    }
  }

  // Global Compare Pin Click Handler & Modal Builder
  function updateCompareDock() {
    const list = getCompareList();
    const dock = $("#compare-dock");
    const countEl = $("#compare-count");
    if (!dock || !countEl) return;
    countEl.textContent = list.length;
    dock.classList.toggle("show", list.length > 0);
    document.querySelectorAll("[data-compare-slug]").forEach(btn => {
      const active = list.includes(btn.getAttribute("data-compare-slug"));
      btn.classList.toggle("active", active);
      if (btn.classList.contains("card-compare-btn")) {
        btn.innerHTML = `<i class="bi ${active ? "bi-check-lg" : "bi-plus-lg"}"></i>`;
      }
    });
  }

  document.addEventListener("click", e => {
    const btn = e.target.closest("[data-compare-slug]");
    if (!btn) return;
    e.preventDefault();
    const slug = btn.getAttribute("data-compare-slug");
    let list = getCompareList();
    if (list.includes(slug)) {
      list = list.filter(s => s !== slug);
    } else {
      if (list.length >= 3) list.shift();
      list.push(slug);
    }
    setCompareList(list);
    if (detail) location.reload();
  });

  // /* ========== IDS-21-12-26 - 02 ========= */
  // Click-to-open card navigation (ignores compare button clicks)
  document.addEventListener("click", e => {
    if (e.target.closest("[data-compare-slug]")) return;
    const cardEl = e.target.closest(".ingredient-fruit-card");
    if (!cardEl) return;
    const slug = cardEl.getAttribute("data-ingredient-slug");
    if (slug) location.href = `ingredient.html?slug=${encodeURIComponent(slug)}`;
  });

  // Keyboard navigation (Enter / Space)
  document.addEventListener("keydown", e => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const cardEl = e.target.closest(".ingredient-fruit-card");
    if (!cardEl || e.target.closest("[data-compare-slug]")) return;
    e.preventDefault();
    const slug = cardEl.getAttribute("data-ingredient-slug");
    if (slug) location.href = `ingredient.html?slug=${encodeURIComponent(slug)}`;
  });
  // /* ========== IDS-21-12-26 - 02 ========= */

  const clearBtn = $("#clear-compare");
  if (clearBtn) clearBtn.addEventListener("click", () => setCompareList([]));

  const openCompareBtn = $("#open-compare-modal");
  if (openCompareBtn) {
    openCompareBtn.addEventListener("click", () => {
      const selected = getCompareList().map(s => ingredients.find(i => i.slug === s)).filter(Boolean);
      const body = $("#compare-modal-body");
      if (!body || !selected.length) return;
      body.innerHTML = `
        <div class="table-responsive">
          <table class="table table-bordered align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th style="width:18%">Attribute</th>
                ${selected.map(s => `<th><a href="ingredient.html?slug=${encodeURIComponent(s.slug)}">${escapeHTML(s.name)}</a><div class="small text-muted fw-normal">${escapeHTML(s.category)}</div></th>`).join("")}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Overview</th>
                ${selected.map(s => `<td class="small">${escapeHTML(s.tagline)}</td>`).join("")}
              </tr>
              <tr>
                <th>Nutrition Snapshot</th>
                ${selected.map(s => `<td class="small font-monospace">${s.nutrition.map(([k, v]) => `<div><strong>${escapeHTML(k)}:</strong> ${escapeHTML(v)}</div>`).join("")}</td>`).join("")}
              </tr>
              <tr>
                <th>Key Benefit</th>
                ${selected.map(s => `<td class="small">${escapeHTML(s.benefits?.[0]?.[0] || "—")}</td>`).join("")}
              </tr>
              <tr>
                <th>Primary Caution</th>
                ${selected.map(s => `<td class="small text-danger">${escapeHTML(s.risks?.[0]?.[0] || "—")}</td>`).join("")}
              </tr>
            </tbody>
          </table>
        </div>`;
      if (window.bootstrap) new window.bootstrap.Modal($("#compareModal")).show();
    });
  }
  updateCompareDock();

  // Newsletter & Contact Forms
  const newsletter = $("#newsletter-form");
  if (newsletter) newsletter.addEventListener("submit", event => {
    event.preventDefault();
    $("#newsletter-message").textContent = "Subscription recorded (demo mode — connect your email API before launch).";
    newsletter.reset();
  });

  const contact = $("#contact-form");
  if (contact) contact.addEventListener("submit", event => {
    event.preventDefault();
    const name = $("#contact-name").value;
    const email = $("#contact-email").value;
    const subject = $("#contact-subject").value;
    const message = $("#contact-message").value;
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    $("#contact-message-status").textContent = "Opening your default email client with the structured inquiry.";
    location.href = `mailto:hello@yourdomain.com?subject=${encodeURIComponent("FoodWise Inquiry: " + subject)}&body=${body}`;
  });
})();
