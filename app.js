(() => {
  "use strict";

  const DATA = window.XSY_DATA;
  if (!DATA) return;

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Toast & Copy helper (works on HTTPS, localhost, and file://)
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = 0;

  function showToast(msg) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-show");
    }, 2600);
  }

  async function copyText(text, successMsg = "已复制到剪贴板") {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch {
      /* fallback below */
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;inset-block-start:-999px;opacity:0;";
    document.body.append(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("复制失败，请手动选中复制");
    }
    ta.remove();
  }

  /* ------------------------------------------------------------------------
     Picture markup helper (WebP + original fallback)
     ------------------------------------------------------------------------ */
  function pictureHTML(item, { lazy = true, cls = "", attrs = "" } = {}) {
    const loadAttr = lazy ? 'loading="lazy" decoding="async"' : 'decoding="async"';
    const classAttr = cls ? `class="${esc(cls)}"` : "";
    const dimAttrs = item.w && item.h ? `width="${item.w}" height="${item.h}"` : "";
    const src = `${item.imgBase}.${item.imgExt}`;
    const imgTag = `<img src="${esc(src)}" alt="${esc(item.alt)}" ${dimAttrs} ${classAttr} ${loadAttr} ${attrs}>`;
    if (item.onlyOrig) return imgTag;
    return `<picture><source type="image/webp" srcset="${esc(item.imgBase)}.webp">${imgTag}</picture>`;
  }

  /* ------------------------------------------------------------------------
     Adaptive Header (inline vs native popover menu based on real fit)
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const headerInner = header?.querySelector(".header-inner");
  const siteMenu = document.getElementById("site-menu");
  const menuBtn = document.getElementById("menu-button");
  let lastHeaderWidth = 0;

  function syncHeaderLayout(force = false) {
    if (!header || !headerInner || !siteMenu) return;
    const width = header.clientWidth;
    const isCurrentlyWide = header.classList.contains("is-wide");
    if (!force && !isCurrentlyWide && width <= lastHeaderWidth && lastHeaderWidth !== 0) {
      return;
    }
    lastHeaderWidth = width;

    const wasOpen =
      !isCurrentlyWide &&
      typeof siteMenu.matches === "function" &&
      (() => {
        try {
          return siteMenu.matches(":popover-open");
        } catch {
          return false;
        }
      })();

    header.classList.add("is-measuring", "is-wide");
    siteMenu.removeAttribute("popover");
    const fits = headerInner.scrollWidth <= headerInner.clientWidth + 1;

    if (!fits) {
      header.classList.remove("is-wide");
      siteMenu.setAttribute("popover", "auto");
      if (wasOpen && typeof siteMenu.showPopover === "function") {
        try {
          siteMenu.showPopover();
        } catch {
          /* ignore */
        }
      }
    }

    requestAnimationFrame(() => header.classList.remove("is-measuring"));
  }

  if (header && "ResizeObserver" in window) {
    const ro = new ResizeObserver(() => syncHeaderLayout(false));
    ro.observe(header);
    if (siteMenu) ro.observe(siteMenu);
  }
  window.addEventListener("load", () => syncHeaderLayout(true));
  syncHeaderLayout(true);

  // Close mobile popover menu after clicking an anchor link
  siteMenu?.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link || header.classList.contains("is-wide")) return;
    if (typeof siteMenu.hidePopover === "function") {
      try {
        siteMenu.hidePopover();
      } catch {
        /* ignore */
      }
    }
  });

  // Fallback for browsers without native popover API
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    document.querySelectorAll("[popovertarget]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.getAttribute("popovertarget"));
        if (!target || (target === siteMenu && header.classList.contains("is-wide"))) return;
        target.classList.toggle(":popover-open");
      });
    });
  }

  // Close support popover when navigating to inquiry form
  document.querySelectorAll("[data-close-support]").forEach((el) => {
    el.addEventListener("click", () => {
      const pop = document.getElementById("support-popover");
      if (!pop) return;
      if (typeof pop.hidePopover === "function") {
        try {
          pop.hidePopover();
        } catch {
          /* ignore */
        }
      } else {
        pop.classList.remove(":popover-open");
      }
    });
  });

  // Back to top button (shown only after scrolling down)
  const backToTopBtn = document.getElementById("back-to-top");
  if (backToTopBtn) {
    const toggleTopBtn = () => {
      backToTopBtn.hidden = window.scrollY < 320;
    };
    window.addEventListener("scroll", toggleTopBtn, { passive: true });
    toggleTopBtn();
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     Dialog Light-Dismiss Fallback (Safari lacks closedby="any")
     ------------------------------------------------------------------------ */
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  }

  document.querySelectorAll("dialog").forEach((d) => {
    d.addEventListener("close", () => {
      d.returnValue = "";
    });
  });

  /* ------------------------------------------------------------------------
     Hero Spotlight Carousel (scroll-snap + accessible controls + live region)
     ------------------------------------------------------------------------ */
  const heroTrack = document.getElementById("hero-track");
  const heroMarkersWrap = document.getElementById("hero-markers");
  const heroStatus = document.getElementById("hero-status");
  if (heroTrack && heroMarkersWrap) {
    const slides = [...heroTrack.querySelectorAll(".hero-slide")];
    let settledIndex = 0;
    let pendingTarget = null;
    let scrollRaf = 0;
    let settleTimer = 0;

    // Build marker buttons
    const markers = slides.map((slide, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "carousel-marker";
      btn.setAttribute("aria-label", slide.dataset.markerName || `第 ${i + 1} 项`);
      btn.setAttribute("aria-current", i === 0 ? "true" : "false");
      btn.addEventListener("click", () => goToSlide(i));
      heroMarkersWrap.append(btn);
      return btn;
    });

    function nearestIndex() {
      const center = heroTrack.scrollLeft + heroTrack.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      slides.forEach((slide, i) => {
        const sCenter = slide.offsetLeft + slide.offsetWidth / 2;
        const dist = Math.abs(sCenter - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      return best;
    }

    function updateMarkers(idx) {
      markers.forEach((m, i) => {
        m.setAttribute("aria-current", i === idx ? "true" : "false");
      });
    }

    function goToSlide(idx) {
      const wrapped = (idx + slides.length) % slides.length;
      pendingTarget = wrapped;
      updateMarkers(wrapped);
      const slide = slides[wrapped];
      const left = slide.offsetLeft - (heroTrack.clientWidth - slide.offsetWidth) / 2;
      heroTrack.scrollTo({
        left: Math.max(0, left),
        behavior: prefersReducedMotion() ? "auto" : "smooth"
      });
    }

    function onSettle() {
      const idx = nearestIndex();
      pendingTarget = null;
      updateMarkers(idx);
      if (idx !== settledIndex) {
        settledIndex = idx;
        if (heroStatus) {
          const title = slides[idx].querySelector(".hero-slide-title")?.textContent || "";
          heroStatus.textContent = `当前显示第 ${idx + 1} 项，共 ${slides.length} 项：${title}`;
        }
      }
    }

    heroTrack.addEventListener("scroll", () => {
      if (pendingTarget === null && !scrollRaf) {
        scrollRaf = requestAnimationFrame(() => {
          updateMarkers(nearestIndex());
          scrollRaf = 0;
        });
      }
      if (!("onscrollend" in window)) {
        clearTimeout(settleTimer);
        settleTimer = window.setTimeout(onSettle, 140);
      }
    }, { passive: true });

    if ("onscrollend" in window) {
      heroTrack.addEventListener("scrollend", onSettle);
    }

    document.querySelectorAll("[data-carousel-dir]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const base = pendingTarget !== null ? pendingTarget : nearestIndex();
        const delta = btn.dataset.carouselDir === "next" ? 1 : -1;
        goToSlide(base + delta);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Render Products + Accessible Tablist Category Filter
     ------------------------------------------------------------------------ */
  const productTabs = document.getElementById("product-tabs");
  const productGrid = document.getElementById("product-grid");
  let activeCat = "all";

  function countForCat(catId) {
    if (catId === "all") return DATA.products.length;
    return DATA.products.filter((p) => p.category === catId).length;
  }

  if (productTabs) {
    DATA.categories.forEach((cat, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab-btn";
      btn.setAttribute("role", "tab");
      btn.id = `tab-${cat.id}`;
      btn.dataset.cat = cat.id;
      btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
      btn.setAttribute("tabindex", idx === 0 ? "0" : "-1");
      btn.innerHTML = `${esc(cat.label)} <span class="tab-count">${countForCat(cat.id)}</span>`;
      btn.addEventListener("click", () => selectCategory(cat.id, false));
      productTabs.append(btn);
    });

    productTabs.addEventListener("keydown", (e) => {
      const tabs = [...productTabs.querySelectorAll('[role="tab"]')];
      const cur = tabs.indexOf(document.activeElement);
      if (cur === -1) return;
      let next = -1;
      if (e.key === "ArrowRight") next = (cur + 1) % tabs.length;
      else if (e.key === "ArrowLeft") next = (cur - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next !== -1) {
        e.preventDefault();
        tabs[next].focus();
        selectCategory(tabs[next].dataset.cat, true);
      }
    });
  }

  function selectCategory(catId, fromKey) {
    activeCat = catId;
    productTabs?.querySelectorAll('[role="tab"]').forEach((btn) => {
      const sel = btn.dataset.cat === catId;
      btn.setAttribute("aria-selected", sel ? "true" : "false");
      btn.setAttribute("tabindex", sel ? "0" : "-1");
      if (sel && !fromKey && typeof btn.scrollIntoView === "function") {
        btn.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    });
    productGrid?.setAttribute("aria-labelledby", `tab-${catId}`);
    productGrid?.querySelectorAll(".product-card").forEach((card) => {
      card.hidden = catId !== "all" && card.dataset.cat !== catId;
    });
  }

  if (productGrid) {
    productGrid.innerHTML = DATA.products.map((p) => {
      const pills = p.highlights.map((h) => `<span class="spec-pill">${esc(h)}</span>`).join("");
      return `
        <article class="product-card" data-cat="${esc(p.category)}">
          <div class="product-media">
            ${pictureHTML(p, { lazy: true })}
          </div>
          <div class="product-meta">
            <span class="cat-badge" data-cat="${esc(p.category)}">${esc(p.categoryLabel)}</span>
            <span class="model-code">${esc(p.model)}</span>
          </div>
          <h3 class="product-title">${esc(p.name)}</h3>
          <div class="product-body">
            <p class="product-summary">${esc(p.summary)}</p>
            <div class="spec-pills">${pills}</div>
          </div>
          <div class="product-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-open-product="${esc(p.id)}">查看参数详情</button>
            <button type="button" class="btn btn-primary btn-sm" data-inquire-subject="咨询 ${esc(p.name)}（${esc(p.model)}）">询价</button>
          </div>
        </article>
      `;
    }).join("");
  }

  // Render detectable gases index
  const gasGroupsEl = document.getElementById("gas-groups");
  if (gasGroupsEl) {
    gasGroupsEl.innerHTML = Object.entries(DATA.detectableGases).map(([group, gases]) => `
      <div>
        <div class="gas-group-title">${esc(group)}</div>
        <div class="tag-cloud">
          ${gases.map((g) => `<button type="button" class="chip-btn" data-inquire-subject="咨询检测气体：${esc(g)}">${esc(g)}</button>`).join("")}
        </div>
      </div>
    `).join("");
  }

  // Render water subcategories
  const waterSubcatsEl = document.getElementById("water-subcats");
  if (waterSubcatsEl) {
    waterSubcatsEl.innerHTML = DATA.waterSubcategories.map((item) => `
      <a class="chip-btn" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.name)}</a>
    `).join("");
  }

  /* ------------------------------------------------------------------------
     Render Industry Cases (All 9)
     ------------------------------------------------------------------------ */
  const caseGrid = document.getElementById("case-grid");
  if (caseGrid) {
    caseGrid.innerHTML = DATA.cases.map((c, idx) => `
      <article class="case-card">
        <div class="case-media">
          ${pictureHTML(c, { lazy: true })}
          <span class="case-num">CASE ${String(idx + 1).padStart(2, "0")}</span>
        </div>
        <div class="case-body">
          <h3 class="case-title">${esc(c.title)}</h3>
          <div class="case-gases">${esc(c.gases)}</div>
          <p class="case-summary">${esc(c.summary)}</p>
        </div>
        <div class="case-foot">
          <span class="field-hint">${esc(c.sceneNote)}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-open-case="${esc(c.id)}">查看详情</button>
        </div>
      </article>
    `).join("");
  }

  /* ------------------------------------------------------------------------
     Render Certifications (2 verified scanned docs)
     ------------------------------------------------------------------------ */
  const certGrid = document.getElementById("cert-grid");
  if (certGrid) {
    certGrid.innerHTML = DATA.certifications.map((c) => `
      <article class="cert-card">
        <button type="button" class="cert-thumb-btn" data-open-cert="${esc(c.id)}" aria-label="放大查看 ${esc(c.title)} 扫描件">
          ${pictureHTML(c, { lazy: true })}
          <span class="cert-zoom-hint">放大查看</span>
        </button>
        <div class="cert-info">
          <span class="status-pill ${c.statusTone === "valid" ? "is-valid" : "is-note"}">${esc(c.status)}</span>
          <h3 class="cert-title">${esc(c.title)}</h3>
          <dl class="cert-dl">
            <div><dt>证书编号</dt><dd class="mono">${esc(c.certNo)}</dd></div>
            <div><dt>发证机构</dt><dd>${esc(c.issuer)}</dd></div>
            <div><dt>产品型号</dt><dd>${esc(c.product)}</dd></div>
            <div><dt>关键结论</dt><dd>${esc(c.marking)}</dd></div>
            <div><dt>票面日期</dt><dd class="tabular">${esc(c.validity)}</dd></div>
          </dl>
          <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-block-start:0.25rem;">
            <button type="button" class="btn btn-secondary btn-sm" data-open-cert="${esc(c.id)}">查看高清原件</button>
            <a class="btn btn-ghost btn-sm" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">原站页面 →</a>
          </div>
        </div>
      </article>
    `).join("");
  }

  /* ------------------------------------------------------------------------
     Render About, Sectors, Service Pledges, Solutions & News
     ------------------------------------------------------------------------ */
  const aboutProse = document.getElementById("about-prose");
  if (aboutProse) {
    aboutProse.innerHTML = DATA.company.introParagraphs
      .slice(0, 3)
      .map((p) => `<p>${esc(p)}</p>`)
      .join("");
  }

  const aboutMission = document.getElementById("about-mission");
  if (aboutMission) {
    aboutMission.textContent = DATA.company.introParagraphs[3];
  }

  const sectorList = document.getElementById("sector-list");
  if (sectorList) {
    sectorList.innerHTML = DATA.company.sectors.map((s) => `<li class="sector-item">${esc(s)}</li>`).join("");
  }

  const pledgeGrid = document.getElementById("pledge-grid");
  if (pledgeGrid) {
    pledgeGrid.innerHTML = DATA.company.servicePledges.map((pl) => `
      <article class="pledge-card">
        <span class="pledge-num">${esc(pl.index)}</span>
        <h3 class="pledge-title">${esc(pl.title)}</h3>
        <p class="pledge-detail">${esc(pl.detail)}</p>
      </article>
    `).join("");
  }

  const solutionGrid = document.getElementById("solution-grid");
  if (solutionGrid) {
    solutionGrid.innerHTML = DATA.solutions.map((s) => `
      <a class="solution-item" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">
        <span class="sol-tag">${esc(s.tag)}</span>
        <span class="sol-body">
          <span class="sol-title">${esc(s.title)}</span>
          <span class="sol-date">${esc(s.date)}</span>
        </span>
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--ink-muted);"><path d="M7 17 17 7M7 7h10v10"/></svg>
      </a>
    `).join("");
  }

  function renderNewsList(elId, items) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = items.map((n) => `
      <li>
        <a class="news-link" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">
          <span>${esc(n.title)}</span>
          <time class="news-date" datetime="${esc(n.date)}">${esc(n.date)}</time>
        </a>
      </li>
    `).join("");
  }
  renderNewsList("news-industry", DATA.news.industry);
  renderNewsList("news-selection", DATA.news.selection);

  /* ------------------------------------------------------------------------
     Modal Openers: Product Detail, Case Detail, Certificate Lightbox
     ------------------------------------------------------------------------ */
  const productDialog = document.getElementById("product-dialog");
  const caseDialog = document.getElementById("case-dialog");
  const certDialog = document.getElementById("cert-dialog");

  function openProductModal(id) {
    const p = DATA.products.find((item) => item.id === id);
    if (!p || !productDialog) return;
    const catEl = document.getElementById("pd-cat");
    catEl.textContent = p.subcategory || p.categoryLabel;
    catEl.dataset.cat = p.category;
    document.getElementById("product-dialog-title").textContent = p.name;
    document.getElementById("pd-model").textContent = p.model;
    document.getElementById("pd-orig-link").href = p.url;
    document.getElementById("pd-inquire-btn").onclick = () => {
      productDialog.close();
      prefillInquiry(`咨询 ${p.name}（${p.model}）`);
    };

    const featuresHTML = p.features.length
      ? `<div><h2 style="font-size:1rem;color:var(--navy);margin-block-end:0.5rem;">主要特点</h2><ul class="dialog-feature-list">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div>`
      : "";

    const specRows = p.specs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("");
    const specTableHTML = `
      <div class="table-scroll">
        <table class="spec-table">
          <caption>技术参数（摘录自原官网公开参数）</caption>
          <tbody>${specRows}</tbody>
        </table>
      </div>
    `;

    const waterTableHTML = p.waterTable
      ? `
        <div class="table-scroll">
          <table class="spec-table">
            <caption>MN19-MT 多参数传感器指标（自原官网参数图提取）</caption>
            <thead>
              <tr>
                <th scope="col">监测参数</th>
                <th scope="col">检测原理</th>
                <th scope="col">检测范围</th>
                <th scope="col">响应时间</th>
                <th scope="col">MTBF</th>
              </tr>
            </thead>
            <tbody>
              ${p.waterTable.map((row) => `<tr><th scope="row">${esc(row[0])}</th><td>${esc(row[1])}</td><td>${esc(row[2])}</td><td>${esc(row[3])}</td><td>${esc(row[4])}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      `
      : "";

    const diagramHTML = p.diagram
      ? `
        <figure class="diagram-figure">
          <picture>
            <source type="image/webp" srcset="${esc(p.diagram.imgBase)}.webp">
            <img src="${esc(p.diagram.imgBase)}.${esc(p.diagram.imgExt)}" alt="${esc(p.diagram.caption)}" width="${p.diagram.w}" height="${p.diagram.h}" loading="lazy">
          </picture>
          <figcaption>${esc(p.diagram.caption)}</figcaption>
        </figure>
      `
      : "";

    document.getElementById("pd-body").innerHTML = `
      <div class="dialog-split">
        <div class="dialog-img-frame">${pictureHTML(p, { lazy: false })}</div>
        <div style="display:grid;gap:0.9rem;">
          <p style="font-size:0.95rem;line-height:1.75;color:var(--ink-body);">${esc(p.description)}</p>
          <div class="spec-pills">${p.highlights.map((h) => `<span class="spec-pill">${esc(h)}</span>`).join("")}</div>
        </div>
      </div>
      ${featuresHTML}
      ${waterTableHTML}
      ${specTableHTML}
      ${diagramHTML}
    `;

    productDialog.showModal();
  }

  function openCaseModal(id) {
    const c = DATA.cases.find((item) => item.id === id);
    if (!c || !caseDialog) return;
    document.getElementById("case-dialog-title").textContent = c.title;
    document.getElementById("cd-orig-link").href = c.url;
    document.getElementById("cd-inquire-btn").onclick = () => {
      caseDialog.close();
      prefillInquiry(`咨询“${c.title}”同类监测方案`);
    };

    document.getElementById("cd-body").innerHTML = `
      <figure class="diagram-figure">
        ${pictureHTML(c, { lazy: false })}
        <figcaption>${esc(c.alt)} · ${esc(c.sceneNote)}</figcaption>
      </figure>
      <div class="case-gases"><strong>监测因子：</strong>${esc(c.gases)}</div>
      <div style="display:grid;gap:0.75rem;font-size:0.95rem;line-height:1.8;color:var(--ink-body);">
        ${c.detail.map((p) => `<p>${esc(p)}</p>`).join("")}
      </div>
    `;
    caseDialog.showModal();
  }

  function openCertModal(id) {
    const c = DATA.certifications.find((item) => item.id === id);
    if (!c || !certDialog) return;
    document.getElementById("cert-dialog-title").textContent = c.title;
    document.getElementById("cert-dialog-no").textContent = `证书编号：${c.certNo}`;
    document.getElementById("cert-orig-link").href = c.url;
    document.getElementById("cert-dialog-body").innerHTML = `
      ${pictureHTML(c, { lazy: false, cls: "cert-full-img" })}
      <div class="table-scroll">
        <table class="spec-table">
          <caption>票面核验信息摘要</caption>
          <tbody>
            <tr><th scope="row">状态说明</th><td><span class="status-pill ${c.statusTone === "valid" ? "is-valid" : "is-note"}">${esc(c.status)}</span></td></tr>
            <tr><th scope="row">发证机构</th><td>${esc(c.issuer)}</td></tr>
            <tr><th scope="row">产品及型号</th><td>${esc(c.product)}</td></tr>
            <tr><th scope="row">关键标志/结论</th><td>${esc(c.marking)}</td></tr>
            <tr><th scope="row">依据标准</th><td>${esc(c.standards)}</td></tr>
            <tr><th scope="row">票面日期</th><td class="tabular">${esc(c.validity)}</td></tr>
            <tr><th scope="row">票面地址</th><td>${esc(c.printedAddress)}</td></tr>
          </tbody>
        </table>
      </div>
    `;
    certDialog.showModal();
  }

  function prefillInquiry(subject) {
    const titleInput = document.getElementById("inq-title");
    const section = document.getElementById("inquiry");
    if (section) {
      section.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    }
    if (titleInput) {
      titleInput.value = subject;
      titleInput.dispatchEvent(new Event("input", { bubbles: true }));
      window.setTimeout(() => titleInput.focus({ preventScroll: true }), 260);
    }
    showToast("已为您填入咨询主题");
  }

  // Event delegation for products, cases, certs, and quick inquiry actions
  document.addEventListener("click", (e) => {
    const prodBtn = e.target.closest("[data-open-product]");
    if (prodBtn) {
      openProductModal(prodBtn.dataset.openProduct);
      return;
    }
    const caseBtn = e.target.closest("[data-open-case]");
    if (caseBtn) {
      openCaseModal(caseBtn.dataset.openCase);
      return;
    }
    const certBtn = e.target.closest("[data-open-cert]");
    if (certBtn) {
      openCertModal(certBtn.dataset.openCert);
      return;
    }
    const inqBtn = e.target.closest("[data-inquire-subject]");
    if (inqBtn) {
      prefillInquiry(inqBtn.dataset.inquireSubject);
      return;
    }
    const quickSearchBtn = e.target.closest("[data-quick-search]");
    if (quickSearchBtn) {
      const q = quickSearchBtn.dataset.quickSearch;
      if (searchInput) {
        searchInput.value = q;
        runSearch(q);
      }
    }
  });

  /* ------------------------------------------------------------------------
     Instant Client-Side Search
     ------------------------------------------------------------------------ */
  const searchForm = document.getElementById("site-search-form");
  const searchInput = document.getElementById("site-search-input");
  const searchTray = document.getElementById("search-results");
  const searchSummary = document.getElementById("search-results-summary");
  const searchGrid = document.getElementById("search-results-grid");
  const searchClear = document.getElementById("search-clear-btn");

  function runSearch(rawQuery) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q || !searchTray || !searchGrid || !searchSummary) {
      if (searchTray) searchTray.hidden = true;
      return;
    }
    const hits = [];

    DATA.products.forEach((p) => {
      const hay = `${p.name} ${p.model} ${p.categoryLabel} ${p.subcategory} ${p.summary} ${p.description} ${p.specs.flat().join(" ")}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({ kind: "产品", title: `${p.name}（${p.model}）`, meta: p.categoryLabel, action: () => openProductModal(p.id) });
      }
    });

    Object.entries(DATA.detectableGases).forEach(([group, gases]) => {
      gases.forEach((g) => {
        if (g.toLowerCase().includes(q)) {
          hits.push({ kind: "可检测气体", title: g, meta: `${group} · 点击发起定制询价`, action: () => prefillInquiry(`咨询检测气体：${g}`) });
        }
      });
    });

    DATA.cases.forEach((c) => {
      const hay = `${c.title} ${c.gases} ${c.summary} ${c.detail.join(" ")}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({ kind: "行业案例", title: c.title, meta: c.gases, action: () => openCaseModal(c.id) });
      }
    });

    DATA.solutions.forEach((s) => {
      if (`${s.title} ${s.tag}`.toLowerCase().includes(q)) {
        hits.push({ kind: "解决方案", title: s.title, meta: `${s.tag} · ${s.date}`, href: s.url });
      }
    });

    [...DATA.news.industry, ...DATA.news.selection].forEach((n) => {
      if (n.title.toLowerCase().includes(q)) {
        hits.push({ kind: "新闻与知识", title: n.title, meta: n.date, href: n.url });
      }
    });

    searchTray.hidden = false;
    searchSummary.textContent = hits.length
      ? `“${rawQuery.trim()}” 找到 ${hits.length} 条相关结果`
      : `未找到与“${rawQuery.trim()}”直接匹配的内容，您可联系工程师定制咨询。`;

    searchGrid.innerHTML = "";
    hits.slice(0, 18).forEach((h) => {
      const el = document.createElement(h.href ? "a" : "button");
      el.className = "search-hit";
      if (h.href) {
        el.href = h.href;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      } else {
        el.type = "button";
        el.addEventListener("click", h.action);
      }
      el.innerHTML = `
        <span class="search-hit-kind">${esc(h.kind)}</span>
        <span class="search-hit-title">${esc(h.title)}</span>
        <span class="search-hit-meta">${esc(h.meta)}</span>
      `;
      searchGrid.append(el);
    });
  }

  searchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch(searchInput?.value || "");
  });

  searchClear?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    if (searchTray) searchTray.hidden = true;
    searchInput?.focus();
  });

  /* ------------------------------------------------------------------------
     Copy address button
     ------------------------------------------------------------------------ */
  document.getElementById("copy-address-btn")?.addEventListener("click", () => {
    copyText(DATA.company.address, "公司地址已复制");
  });

  /* ------------------------------------------------------------------------
     Accessible Form Validation (:user-invalid + ARIA sync + static preview)
     ------------------------------------------------------------------------ */
  const form = document.getElementById("inquiry-form");
  const confirmDialog = document.getElementById("inquiry-confirm-dialog");
  const confirmTextEl = document.getElementById("inq-confirm-text");
  const mailtoBtn = document.getElementById("inq-mailto-btn");
  const inqCopyBtn = document.getElementById("inq-copy-btn");

  if (form) {
    const announcer = document.createElement("div");
    announcer.setAttribute("aria-live", "polite");
    announcer.className = "visually-hidden";
    document.body.append(announcer);

    const flagged = new WeakSet();
    const announced = new WeakSet();
    const dirtyState = new WeakMap();
    const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
    let announceTimer = 0;

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const syncAria = (el, announce = false) => {
      if (!el.matches?.("input, textarea, select")) return;
      let isInvalid = false;
      if (supportsUserInvalid) {
        isInvalid = el.matches(":user-invalid");
        // Clear any leftover fallback error class once valid or untouched
        el.classList.remove("user-invalid-fallback", "user-valid-fallback");
      } else {
        const st = dirtyState.get(el);
        isInvalid = Boolean(st?.hasBlurred && !el.validity.valid);
        el.classList.toggle("user-invalid-fallback", isInvalid);
        el.classList.toggle("user-valid-fallback", Boolean(st?.hasBlurred && el.validity.valid));
      }

      if (isInvalid) {
        if (announce && !announced.has(el) && el.dataset.error) {
          const err = document.getElementById(el.dataset.error);
          if (err) {
            clearTimeout(announceTimer);
            announcer.textContent = "";
            const labelText = el.labels?.[0]?.textContent?.replace("*", "").trim() || "";
            announceTimer = window.setTimeout(() => {
              announcer.textContent = `${labelText}：${err.textContent.trim()}`;
            }, 350);
          }
          announced.add(el);
        }
        el.setAttribute("aria-invalid", "true");
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
        el.setAttribute("aria-invalid", "false");
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
      }
    };

    form.querySelectorAll("input, textarea, select").forEach((el) => syncAria(el));

    form.addEventListener("blur", (e) => {
      const st = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
      if (st.hasInteracted) st.hasBlurred = true;
      dirtyState.set(e.target, st);
      syncAria(e.target, true);
    }, true);

    form.addEventListener("input", (e) => {
      const st = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
      st.hasInteracted = true;
      dirtyState.set(e.target, st);
      syncAria(e.target, false);
    });

    form.addEventListener("reset", () => {
      window.setTimeout(() => {
        form.querySelectorAll("input, textarea, select").forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove("user-invalid-fallback", "user-valid-fallback");
          syncAria(el, false);
        });
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const controls = [...form.querySelectorAll("input, textarea, select")];
      let firstInvalid = null;

      controls.forEach((el) => {
        dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        if (!el.checkValidity()) {
          if (!firstInvalid) firstInvalid = el;
          announced.add(el);
          if (!supportsUserInvalid) el.classList.add("user-invalid-fallback");
          el.setAttribute("aria-invalid", "true");
          linkError(el, true);
        } else {
          el.classList.remove("user-invalid-fallback");
          syncAria(el, false);
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const fd = new FormData(form);
      const summary = [
        `留言标题：${fd.get("title") || ""}`,
        `客户姓名：${fd.get("name") || "未填写"}`,
        `联系电话：${fd.get("phone") || ""}`,
        `电子邮箱：${fd.get("email") || "未填写"}`,
        `联系地址：${fd.get("address") || "未填写"}`,
        `留言内容：${fd.get("content") || "无补充说明"}`
      ].join("\n");

      if (confirmTextEl) confirmTextEl.textContent = summary;
      if (mailtoBtn) {
        const subj = encodeURIComponent(`[官网询价] ${fd.get("title") || ""}`);
        const body = encodeURIComponent(summary);
        mailtoBtn.href = `mailto:${DATA.company.email}?subject=${subj}&body=${body}`;
      }
      if (inqCopyBtn) {
        inqCopyBtn.onclick = () => copyText(summary, "询价留言摘要已复制");
      }
      confirmDialog?.showModal();
    });
  }

  /* ------------------------------------------------------------------------
     Scrollspy: highlight current section in navigation
     ------------------------------------------------------------------------ */
  const navLinks = [...document.querySelectorAll('#site-menu a[href^="#"]')];
  const sectionIds = navLinks.map((a) => a.getAttribute("href").slice(1));
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((en) => en.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (!visible.length) return;
      const activeId = visible[0].target.id;
      navLinks.forEach((a) => {
        if (a.getAttribute("href") === `#${activeId}`) {
          a.setAttribute("aria-current", "location");
        } else {
          a.removeAttribute("aria-current");
        }
      });
    }, { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.25] });

    sections.forEach((sec) => spy.observe(sec));
  }
})();
