(window.XSY_I18N?.ready || Promise.resolve()).then(() => {
  "use strict";

  const IS_EN = Boolean(window.XSY_I18N?.isEn);
  const ASSET_ROOT = window.XSY_ROOT || "";
  const T = (zh, en) => (IS_EN ? en : zh);
  const ALL_LABEL = T("全部", "All");
  const DATA = window.XSY_DATA;
  let DB = window.XSY_DB || { solutionsFull: [], casesFull: {}, newsAll: [], productVariants: [] };
  if (!DATA) return;

  const PAGE = document.body.dataset.page || "home";
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const qs = (key) => new URLSearchParams(window.location.search).get(key) || "";

  /* ------------------------------------------------------------------------
     Scroll progress indicator fallback
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scroll-progress");
  if (progressBar && !CSS.supports("animation-timeline", "scroll()")) {
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  /* ------------------------------------------------------------------------
     Toast & Copy Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = 0;
  function showToast(msg) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-show"), 2600);
  }

  async function copyText(text, successMsg = T("已复制到剪贴板", "Copied to clipboard")) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch { /* fallback */ }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;inset-block-start:-999px;opacity:0;";
    document.body.append(ta);
    ta.select();
    try { document.execCommand("copy"); showToast(successMsg); }
    catch { showToast(T("复制失败，请手动选中复制", "Copy failed — please select and copy manually")); }
    ta.remove();
  }

  function pictureHTML(item, { lazy = true, cls = "", attrs = "" } = {}) {
    const loadAttr = lazy ? 'loading="lazy" decoding="async"' : 'decoding="async"';
    const classAttr = cls ? `class="${esc(cls)}"` : "";
    const dimAttrs = item.w && item.h ? `width="${item.w}" height="${item.h}"` : "";
    const base = item.imgBase.startsWith("http") ? item.imgBase : `${ASSET_ROOT}${item.imgBase}`;
    const imgTag = `<img src="${esc(`${base}.${item.imgExt}`)}" alt="${esc(item.alt)}" ${dimAttrs} ${classAttr} ${loadAttr} ${attrs}>`;
    if (item.onlyOrig) return imgTag;
    return `<picture><source type="image/webp" srcset="${esc(base)}.webp">${imgTag}</picture>`;
  }

  function renderProseParagraphs(lines) {
    return lines.map((line) => {
      const clean = line.trim();
      const isHeading =
        (clean.startsWith("[") && clean.endsWith("]") && clean.length <= 36) ||
        (/^([一二三四五六七八九十]+、|第[一二三四五六七八九十]+章|\d+\.\s*[\u4e00-\u9fa5]{2,14}$)/.test(clean) && clean.length <= 26) ||
        (IS_EN && /^\d+\.\s*[A-Z][^.?!;]{2,48}$/.test(clean)) ||
        ((clean.endsWith("：") && clean.length <= 18) || (IS_EN && clean.endsWith(":") && clean.length <= 40));
      return isHeading ? `<h2>${esc(clean.replace(/^\[|\]$/g, ""))}</h2>` : `<p>${esc(clean)}</p>`;
    }).join("");
  }

  /* ------------------------------------------------------------------------
     Adaptive Header, Popover Fallbacks & Scroll-aware FABs
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const headerInner = header?.querySelector(".header-inner");
  const siteMenu = document.getElementById("site-menu");
  let lastHeaderWidth = 0;

  const desktopNavMq = window.matchMedia("(min-width: 1000px)");

  function syncHeaderLayout(force = false) {
    if (!header || !headerInner || !siteMenu) return;
    if (desktopNavMq.matches) {
      header.classList.add("is-measuring", "is-wide");
      header.classList.remove("is-compact-brand");
      siteMenu.removeAttribute("popover");
      if (headerInner.scrollWidth > headerInner.clientWidth + 1) {
        header.classList.add("is-compact-brand");
      }
      requestAnimationFrame(() => header.classList.remove("is-measuring"));
      return;
    }
    const width = header.clientWidth;
    if (!force && width === lastHeaderWidth && !header.classList.contains("is-wide")) return;
    lastHeaderWidth = width;
    header.classList.remove("is-wide", "is-compact-brand");
    siteMenu.setAttribute("popover", "auto");
  }

  desktopNavMq.addEventListener?.("change", () => syncHeaderLayout(true));
  if (header && "ResizeObserver" in window) {
    const ro = new ResizeObserver(() => syncHeaderLayout(false));
    ro.observe(header);
    if (siteMenu) ro.observe(siteMenu);
    const brandEl = header.querySelector(".brand");
    const actionsEl = header.querySelector(".header-actions");
    if (brandEl) ro.observe(brandEl);
    if (actionsEl) ro.observe(actionsEl);
  }
  document.fonts?.ready?.then(() => syncHeaderLayout(true));
  window.addEventListener("load", () => syncHeaderLayout(true));
  syncHeaderLayout(true);

  siteMenu?.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link || header.classList.contains("is-wide")) return;
    try { siteMenu.hidePopover?.(); } catch { /* ignore */ }
  });

  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    document.querySelectorAll("[popovertarget]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.getAttribute("popovertarget"));
        if (!target || (target === siteMenu && header.classList.contains("is-wide"))) return;
        target.classList.toggle(":popover-open");
      });
    });
  }

  document.querySelectorAll("[data-close-support]").forEach((el) => {
    el.addEventListener("click", () => {
      const pop = document.getElementById("support-popover");
      if (!pop) return;
      try { pop.hidePopover?.(); } catch { pop.classList.remove(":popover-open"); }
    });
  });

  const fabGroup = document.querySelector(".fab-group");
  const backToTopBtn = document.getElementById("back-to-top");
  if (backToTopBtn || fabGroup) {
    const mobileMq = window.matchMedia("(max-width: 760px)");
    const toggleTopBtn = () => {
      if (backToTopBtn) backToTopBtn.hidden = window.scrollY < 320;
      if (fabGroup) fabGroup.classList.toggle("is-hidden-top", mobileMq.matches && window.scrollY < 200);
    };
    window.addEventListener("scroll", toggleTopBtn, { passive: true });
    mobileMq.addEventListener?.("change", toggleTopBtn);
    toggleTopBtn();
    backToTopBtn?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" }));
  }

  /* ------------------------------------------------------------------------
     Dialog Light-Dismiss Fallback
     ------------------------------------------------------------------------ */
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const isOutside = (e, d) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((d) => {
      let downOut = false;
      d.addEventListener("pointerdown", (e) => { downOut = isOutside(e, d); });
      d.addEventListener("pointerup", (e) => { if (downOut && isOutside(e, d)) d.close(); });
    });
  }
  document.querySelectorAll("dialog").forEach((d) => d.addEventListener("close", () => { d.returnValue = ""; }));

  /* ------------------------------------------------------------------------
     Cross-Page Comparison State (persisted via localStorage)
     ------------------------------------------------------------------------ */
  const MAX_COMPARE = 3;
  const CMP_KEY = "xsy_compare_ids";
  function loadCompare() {
    try {
      const arr = JSON.parse(localStorage.getItem(CMP_KEY) || "[]");
      return Array.isArray(arr) ? arr.filter((id) => DATA.products.some((p) => p.id === id)).slice(0, MAX_COMPARE) : [];
    } catch { return []; }
  }
  let compareIds = loadCompare();
  function saveCompare() {
    try { localStorage.setItem(CMP_KEY, JSON.stringify(compareIds)); } catch { /* ignore */ }
  }

  const compareDock = document.getElementById("compare-dock");
  const comparePills = document.getElementById("compare-dock-pills");
  const compareDialog = document.getElementById("compare-dialog");
  let activeProductModalId = null;

  function syncCompareUI() {
    document.querySelectorAll("[data-toggle-compare]").forEach((btn) => {
      const inList = compareIds.includes(btn.dataset.toggleCompare);
      btn.setAttribute("aria-pressed", inList ? "true" : "false");
      if (btn.classList.contains("compare-toggle")) btn.textContent = inList ? T("✓ 已对比", "✓ Added") : T("+ 对比", "+ Compare");
      else if (btn.dataset.cmpLabel) btn.textContent = inList ? T("✓ 已加入对比", "✓ Added") : btn.dataset.cmpLabel;
      else btn.textContent = inList ? T("已选对比", "✓ Added") : T("+ 对比", "+ Compare");
    });
    document.querySelectorAll(".product-card").forEach((card) => card.classList.toggle("is-compared", compareIds.includes(card.dataset.prodId)));
    const pdCmpBtn = document.getElementById("pd-compare-btn");
    if (pdCmpBtn && activeProductModalId) {
      pdCmpBtn.textContent = compareIds.includes(activeProductModalId) ? T("✓ 已加入对比", "✓ Added") : T("+ 加入对比", "+ Compare");
    }
    if (!compareDock || !comparePills) return;
    compareDock.hidden = compareIds.length === 0;
    comparePills.innerHTML = compareIds.map((id) => {
      const p = DATA.products.find((item) => item.id === id);
      return p ? `<span class="compare-dock-pill">${esc(p.model)} <button type="button" data-remove-compare="${esc(id)}" aria-label="${T("移除", "Remove")} ${esc(p.model)}">×</button></span>` : "";
    }).join("");
    const openBtn = document.getElementById("open-compare-btn");
    if (openBtn) openBtn.textContent = IS_EN ? `Compare (${compareIds.length}/${MAX_COMPARE})` : `并排对比（${compareIds.length}/${MAX_COMPARE}）`;
  }

  function toggleCompare(id) {
    const idx = compareIds.indexOf(id);
    if (idx !== -1) {
      compareIds.splice(idx, 1);
      showToast(T("已移出对比栏", "Removed from comparison"));
    } else {
      if (compareIds.length >= MAX_COMPARE) { showToast(IS_EN ? `Compare up to ${MAX_COMPARE} models at once` : `最多同时对比 ${MAX_COMPARE} 款型号`); return; }
      compareIds.push(id);
      showToast(IS_EN ? `Added to compare (${compareIds.length}/${MAX_COMPARE})` : `已加入对比（${compareIds.length}/${MAX_COMPARE}）`);
    }
    saveCompare();
    syncCompareUI();
  }

  function goInquiry(subject, bodyText = "") {
    const titleInput = document.getElementById("inq-title");
    const contentInput = document.getElementById("inq-content");
    if (titleInput) {
      document.getElementById("inquiry")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      titleInput.value = subject;
      titleInput.dispatchEvent(new Event("input", { bubbles: true }));
      if (contentInput && bodyText) contentInput.value = bodyText;
      window.setTimeout(() => titleInput.focus({ preventScroll: true }), 260);
      showToast(T("已为您填入咨询内容", "Inquiry subject pre-filled"));
      return;
    }
    const params = new URLSearchParams({ subject });
    if (bodyText) params.set("content", bodyText);
    window.location.href = `contact.html?${params.toString()}#inquiry`;
  }

  function openCompareDialog() {
    if (!compareIds.length || !compareDialog) return;
    const selected = compareIds.map((id) => DATA.products.find((p) => p.id === id)).filter(Boolean);
    const rows = [
      [T("类别", "Category"), (p) => p.categoryLabel],
      [T("部署方式", "Deployment"), (p) => p.deploymentLabel],
      [T("量程或通道", "Range / Channels"), (p) => p.matrix.range],
      [T("精度 / 漂移", "Accuracy / Drift"), (p) => p.matrix.accuracy],
      [T("响应 / 采样", "Response / Sampling"), (p) => p.matrix.response],
      [T("防护等级", "Ingress Rating"), (p) => p.matrix.protection],
      [T("信号输出", "Signal Output"), (p) => p.matrix.output],
      [T("供电功耗", "Power"), (p) => p.matrix.power],
      [T("外形尺寸", "Dimensions"), (p) => p.matrix.size],
      [T("防爆 / 特点备注", "Ex / Notes"), (p) => p.matrix.ex]
    ];
    document.getElementById("compare-dialog-body").innerHTML = `
      <div class="table-scroll">
        <table class="spec-table">
          <caption>${IS_EN ? `Side-by-side specifications for ${selected.length} selected model(s)` : `所选 ${selected.length} 款型号关键参数横向对照`}</caption>
          <thead><tr><th scope="col">${T("对比项", "Parameter")}</th>${selected.map((p) => `<th scope="col"><a href="product.html?id=${esc(p.id)}" style="color:#fff;">${esc(p.name)}</a><br><span class="mono" style="color:#7dd3fc;font-weight:500;">${esc(p.model)}</span></th>`).join("")}</tr></thead>
          <tbody>
            <tr><th scope="row">${T("实物外观", "Photo")}</th>${selected.map((p) => `<td><div style="block-size:96px;display:flex;align-items:center;justify-content:center;background:var(--studio);border-radius:8px;padding:6px;">${pictureHTML(p, { lazy: false, attrs: 'style="max-block-size:84px;inline-size:auto;object-fit:contain;mix-blend-mode:multiply;"' })}</div></td>`).join("")}</tr>
            ${rows.map(([label, fn]) => `<tr><th scope="row">${esc(label)}</th>${selected.map((p) => `<td>${esc(fn(p))}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById("compare-inquire-btn").onclick = () => {
      compareDialog.close();
      goInquiry(IS_EN ? `Batch Quote: ${selected.map((p) => p.model).join(" / ")}` : `批量对比询价：${selected.map((p) => p.model).join(" / ")}`, IS_EN ? `Compared models: ${selected.map((p) => `${p.name} (${p.model})`).join(", ")}\nPlease share selection guidance and pricing.` : `关注对比型号：${selected.map((p) => `${p.name}（${p.model}）`).join("、")}\n请提供选型建议与报价。`);
    };
    compareDialog.showModal();
  }

  document.getElementById("open-compare-btn")?.addEventListener("click", openCompareDialog);
  document.getElementById("clear-compare-btn")?.addEventListener("click", () => {
    compareIds = [];
    saveCompare();
    syncCompareUI();
    showToast(T("已清空对比栏", "Comparison cleared"));
  });

  /* ------------------------------------------------------------------------
     Shared Quick-Preview Modals (Product & Cert Lightbox)
     ------------------------------------------------------------------------ */
  const productDialog = document.getElementById("product-dialog");
  const certDialog = document.getElementById("cert-dialog");

  function openProductModal(id) {
    const p = DATA.products.find((item) => item.id === id);
    if (!p || !productDialog) {
      window.location.href = `product.html?id=${encodeURIComponent(id)}`;
      return;
    }
    activeProductModalId = id;
    const catEl = document.getElementById("pd-cat");
    catEl.textContent = p.subcategory || p.categoryLabel;
    catEl.dataset.cat = p.category;
    document.getElementById("product-dialog-title").textContent = p.name;
    document.getElementById("pd-model").textContent = `${p.model} · ${p.deploymentLabel}`;
    const origLink = document.getElementById("pd-orig-link");
    origLink.href = `product.html?id=${encodeURIComponent(p.id)}`;
    origLink.removeAttribute("target");
    origLink.textContent = T("打开独立详情页 →", "Open Full Page →");
    document.getElementById("pd-compare-btn").onclick = () => toggleCompare(p.id);
    document.getElementById("pd-inquire-btn").onclick = () => {
      productDialog.close();
      goInquiry(IS_EN ? `Inquiry: ${p.name} (${p.model})` : `咨询 ${p.name}（${p.model}）`);
    };
    syncCompareUI();

    const featuresHTML = p.features.length ? `<div><h2 style="font-size:1rem;color:var(--navy);margin-block-end:0.45rem;">${T("主要特点", "Key Features")}</h2><ul class="dialog-feature-list">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div>` : "";
    const waterTableHTML = p.waterTable ? `<div class="table-scroll"><table class="spec-table"><caption>${T("MN19-MT 多参数传感器指标（自原官网参数图提取）", "MN19-MT Multi-Parameter Sensor Specs (extracted from spec sheet)")}</caption><thead><tr><th scope="col">${T("监测参数", "Parameter")}</th><th scope="col">${T("检测原理", "Principle")}</th><th scope="col">${T("检测范围", "Range")}</th><th scope="col">${T("响应时间", "Response")}</th><th scope="col">MTBF</th></tr></thead><tbody>${p.waterTable.map((row) => `<tr><th scope="row">${esc(row[0])}</th><td>${esc(row[1])}</td><td>${esc(row[2])}</td><td>${esc(row[3])}</td><td>${esc(row[4])}</td></tr>`).join("")}</tbody></table></div>` : "";
    const diagramHTML = p.diagram ? `<figure class="diagram-figure"><picture><source type="image/webp" srcset="${esc(p.diagram.imgBase)}.webp"><img src="${esc(p.diagram.imgBase)}.${esc(p.diagram.imgExt)}" alt="${esc(p.diagram.caption)}" width="${p.diagram.w}" height="${p.diagram.h}" loading="lazy"></picture><figcaption>${esc(p.diagram.caption)}</figcaption></figure>` : "";

    document.getElementById("pd-body").innerHTML = `
      <div class="dialog-split">
        <div class="dialog-img-frame">${pictureHTML(p, { lazy: false })}</div>
        <div style="display:grid;gap:0.85rem;">
          <p style="font-size:0.94rem;line-height:1.75;color:var(--ink-body);">${esc(p.description)}</p>
          <div class="spec-pills">${p.highlights.map((h) => `<span class="spec-pill">${esc(h)}</span>`).join("")}</div>
        </div>
      </div>
      ${featuresHTML}${waterTableHTML}
      <div class="table-scroll"><table class="spec-table"><caption>${T("技术参数（摘录自原官网公开参数）", "Technical Specifications (published data)")}</caption><tbody>${p.specs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div>
      ${diagramHTML}
    `;
    productDialog.showModal();
  }

  function openCertModal(id) {
    const c = DATA.certifications.find((item) => item.id === id);
    if (!c || !certDialog) return;
    document.getElementById("cert-dialog-title").textContent = c.title;
    document.getElementById("cert-dialog-no").textContent = IS_EN ? `Certificate No.: ${c.certNo}` : `证书编号：${c.certNo}`;
    const certOrigLink = document.getElementById("cert-orig-link");
    if (certOrigLink) {
      certOrigLink.hidden = Boolean(c.noScanYet);
      if (!c.noScanYet) certOrigLink.href = `${ASSET_ROOT}${c.imgBase}.${c.imgExt}`;
    }
    const certMedia = c.noScanYet
      ? `<div class="cert-placeholder-card" style="min-block-size:180px;"><span class="mono" style="font-size:0.78rem;color:#7dd3fc;">ECM · IEC 61508:2010</span><strong style="font-size:1.8rem;color:#fff;">SIL 2</strong><span class="mono" style="font-size:0.84rem;color:#cbdcf2;">${esc(c.certNo)}</span><span style="font-size:0.78rem;color:#93accb;">${T("据选型手册载明，独立高清原件待补充", "From Product Manual · Standalone High-Res Scan Pending")}</span></div>`
      : pictureHTML(c, { lazy: false, cls: "cert-full-img" });
    document.getElementById("cert-dialog-body").innerHTML = `
      ${certMedia}
      <div class="table-scroll">
        <table class="spec-table"><caption>${T("票面核验信息摘要", "Printed Certificate Details")}</caption><tbody>
          <tr><th scope="row">${T("状态说明", "Status")}</th><td><span class="status-pill ${c.statusTone === "valid" ? "is-valid" : "is-note"}">${esc(c.status)}</span></td></tr>
          <tr><th scope="row">${T("发证机构", "Issuer")}</th><td>${esc(c.issuer)}</td></tr>
          <tr><th scope="row">${T("产品及型号", "Product / Model")}</th><td>${esc(c.product)}</td></tr>
          <tr><th scope="row">${T("关键标志/结论", "Marking / Result")}</th><td>${esc(c.marking)}</td></tr>
          <tr><th scope="row">${T("依据标准", "Standards")}</th><td>${esc(c.standards)}</td></tr>
          <tr><th scope="row">${T("票面日期", "Printed Dates")}</th><td class="tabular">${esc(c.validity)}</td></tr>
          <tr><th scope="row">${T("票面地址", "Printed Address")}</th><td>${esc(c.printedAddress)}</td></tr>
        </tbody></table>
      </div>
    `;
    certDialog.showModal();
  }

  /* ------------------------------------------------------------------------
     Shared Product Cards / Wizard / Matrix / Gas Atlas Renderers
     ------------------------------------------------------------------------ */
  function renderProductCard(p) {
    return `
      <article class="product-card" data-cat="${esc(p.category)}" data-prod-id="${esc(p.id)}">
        <div class="product-media">
          <span class="deploy-chip">${esc(p.deploymentLabel)}</span>
          <button type="button" class="compare-toggle" data-toggle-compare="${esc(p.id)}" aria-pressed="false" aria-label="${T("对比", "Compare")} ${esc(p.name)} ${esc(p.model)}">${T("+ 对比", "+ Compare")}</button>
          ${pictureHTML(p, { lazy: true })}
        </div>
        <div class="product-meta">
          <span class="cat-badge" data-cat="${esc(p.category)}">${esc(p.categoryLabel)}</span>
          <span class="model-code">${esc(p.model)}</span>
        </div>
        <h3 class="product-title"><a href="product.html?id=${esc(p.id)}" style="color:inherit;text-decoration:none;">${esc(p.name)}</a></h3>
        <div class="product-body">
          <p class="product-summary">${esc(p.summary)}</p>
          <div class="spec-pills">${p.highlights.map((h) => `<span class="spec-pill">${esc(h)}</span>`).join("")}</div>
        </div>
        <div class="product-actions">
          <a class="btn btn-secondary btn-sm" href="product.html?id=${esc(p.id)}">${T("查看详情页", "Details")}</a>
          <button type="button" class="btn btn-primary btn-sm" data-rfq-quick="${esc(p.id)}">${T("+ RFQ", "+ RFQ")}</button>
        </div>
      </article>
    `;
  }

  function initCatalogSection(initialCat = "all") {
    const productTabs = document.getElementById("product-tabs");
    const productGrid = document.getElementById("product-grid");
    const matrixTbody = document.getElementById("matrix-tbody");

    function selectCategory(catId, fromKey) {
      productTabs?.querySelectorAll('[role="tab"]').forEach((btn) => {
        const sel = btn.dataset.cat === catId;
        btn.setAttribute("aria-selected", sel ? "true" : "false");
        btn.setAttribute("tabindex", sel ? "0" : "-1");
        if (sel && !fromKey) btn.scrollIntoView?.({ block: "nearest", inline: "nearest" });
      });
      productGrid?.setAttribute("aria-labelledby", `tab-${catId}`);
      productGrid?.querySelectorAll(".product-card").forEach((card) => {
        card.hidden = catId !== "all" && card.dataset.cat !== catId;
      });
    }

    if (productTabs) {
      productTabs.innerHTML = "";
      DATA.categories.forEach((cat, idx) => {
        const cnt = cat.id === "all" ? DATA.products.length : DATA.products.filter((p) => p.category === cat.id).length;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tab-btn";
        btn.setAttribute("role", "tab");
        btn.id = `tab-${cat.id}`;
        btn.dataset.cat = cat.id;
        btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
        btn.setAttribute("tabindex", idx === 0 ? "0" : "-1");
        btn.innerHTML = `${esc(cat.label)} <span class="tab-count">${cnt}</span>`;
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
        if (next !== -1) { e.preventDefault(); tabs[next].focus(); selectCategory(tabs[next].dataset.cat, true); }
      });
    }
    if (productGrid) productGrid.innerHTML = DATA.products.map(renderProductCard).join("");
    if (initialCat && initialCat !== "all") selectCategory(initialCat, false);

    if (matrixTbody) {
      matrixTbody.innerHTML = DATA.products.map((p) => `
        <tr>
          <th scope="row"><a href="product.html?id=${esc(p.id)}" style="color:inherit;text-decoration:none;">${esc(p.name)}</a><br><span class="model-code">${esc(p.model)}</span></th>
          <td data-label="${T("类别 / 部署", "Category / Mount")}">${esc(p.categoryLabel)} · ${esc(p.deploymentLabel)}</td>
          <td data-label="${T("量程或通道", "Range / Channels")}">${esc(p.matrix.range)}</td>
          <td data-label="${T("精度 / 漂移", "Accuracy / Drift")}">${esc(p.matrix.accuracy)}</td>
          <td data-label="${T("响应 / 采样", "Response / Sampling")}">${esc(p.matrix.response)}</td>
          <td data-label="${T("防护等级", "Ingress Rating")}">${esc(p.matrix.protection)}</td>
          <td data-label="${T("输出与供电", "Output & Power")}">${esc(p.matrix.output)}<br><span style="color:var(--ink-muted);font-size:0.78rem;">${esc(p.matrix.power)}</span></td>
          <td data-label="${T("操作", "Actions")}" style="white-space:nowrap;">
            <a class="btn btn-ghost btn-xs" href="product.html?id=${esc(p.id)}">${T("详情", "Details")}</a>
            <button type="button" class="btn btn-secondary btn-xs" data-toggle-compare="${esc(p.id)}" aria-pressed="false">${T("+ 对比", "+ Compare")}</button>
          </td>
        </tr>
      `).join("");
    }

    // Wizard
    const wizardState = { medium: "any", deployment: "any", tag: "any" };
    const wizardResultsEl = document.getElementById("wizard-results");
    const TAG_LABELS = { explosion: T("防爆相关标识/设计", "Ex-Proof Design"), multi: T("多参数/多通道同测", "Multi-Parameter"), "high-temp": T("高温烟气工况", "High-Temp Flue Gas"), "anti-bio": T("防生物附着 >8 周", "Anti-Biofouling >8 wk") };
    function renderWizard() {
      if (!wizardResultsEl) return;
      const matched = DATA.products.filter((p) =>
        (wizardState.medium === "any" || p.medium === wizardState.medium) &&
        (wizardState.deployment === "any" || p.deployment === wizardState.deployment) &&
        (wizardState.tag === "any" || p.wizardTags.includes(wizardState.tag))
      );
      if (!matched.length) {
        wizardResultsEl.innerHTML = `<p class="wizard-results-head">${T("暂无同时满足上述全部条件的标准在展型号；可点击“重置条件”或 ", "No standard model matches every filter simultaneously. Reset filters or ")}<button type="button" class="btn btn-ghost btn-xs" data-inquire-subject="${T("咨询定制监测方案", "Custom Monitoring Inquiry")}">${T("发起定制咨询", "request a custom build")}</button>${T("（支持 1000+ 种需求订制）。", " (1,000+ customizable targets).")}</p>`;
        return;
      }
      const crit = [
        wizardState.medium !== "any" ? T("监测对象匹配", "Medium matched") : "",
        wizardState.deployment !== "any" ? T("部署方式匹配", "Mount matched") : "",
        wizardState.tag !== "any" ? (TAG_LABELS[wizardState.tag] || "") : ""
      ].filter(Boolean);
      wizardResultsEl.innerHTML = `
        <div class="wizard-results-head">${IS_EN ? `<strong>${matched.length}</strong> matching model(s)${crit.length ? ` (${esc(crit.join(" · "))})` : " (showing all — pick filters above to narrow down)"}:` : `匹配到 <strong>${matched.length}</strong> 款在展型号${crit.length ? `（${esc(crit.join(" · "))}）` : "（当前为全部型号，可点击上方条件快速收窄）"}：`}</div>
        <div class="wizard-rec-grid">
          ${matched.slice(0, 6).map((p) => `
            <div class="wizard-rec-card">
              <div class="wizard-rec-top"><span class="wizard-rec-title">${esc(p.name)}</span><span class="model-code">${esc(p.model)}</span></div>
              <div class="wizard-rec-reasons">${esc(p.highlights.join(" · "))}</div>
              <div style="display:flex;gap:0.4rem;margin-block-start:0.2rem;">
                <a class="btn btn-secondary btn-xs" href="product.html?id=${esc(p.id)}">${T("查看详情", "Details")}</a>
                <button type="button" class="btn btn-ghost btn-xs" data-toggle-compare="${esc(p.id)}">${T("+ 对比", "+ Compare")}</button>
              </div>
            </div>
          `).join("")}
        </div>
      `;
      syncCompareUI();
    }
    document.querySelectorAll("[data-wizard-group]").forEach((g) => {
      g.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-wizard-val]");
        if (!btn) return;
        wizardState[g.dataset.wizardGroup] = btn.dataset.wizardVal;
        g.querySelectorAll("[data-wizard-val]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
        renderWizard();
      });
    });
    document.getElementById("wizard-reset-btn")?.addEventListener("click", () => {
      Object.assign(wizardState, { medium: "any", deployment: "any", tag: "any" });
      document.querySelectorAll("[data-wizard-group]").forEach((g) => {
        g.querySelectorAll("[data-wizard-val]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.wizardVal === "any" ? "true" : "false"));
      });
      renderWizard();
    });
    renderWizard();

    // Gas Atlas + Interactive Gas-to-Model Finder
    const gasGroupsEl = document.getElementById("gas-groups");
    const gasFilterInput = document.getElementById("gas-filter-input");
    const gasAtlasHeading = document.getElementById("gas-atlas-heading");
    const totalGasCount = Object.values(DATA.detectableGases).reduce((s, a) => s + a.length, 0);
    if (gasAtlasHeading) gasAtlasHeading.textContent = IS_EN ? `Detectable Gas Quick Index (${totalGasCount} Gases)` : `可检测气体速查索引（原官网收录 ${totalGasCount} 项）`;
    const normGas = (v) => String(v || "").toLowerCase().replace(/₀/g,"0").replace(/₁/g,"1").replace(/₂/g,"2").replace(/₃/g,"3").replace(/₄/g,"4").replace(/₅/g,"5").replace(/₆/g,"6").replace(/₇/g,"7").replace(/₈/g,"8").replace(/₉/g,"9");
    let gasMatchTray = document.getElementById("gas-match-tray");
    if (!gasMatchTray && gasGroupsEl) {
      gasMatchTray = document.createElement("div");
      gasMatchTray.id = "gas-match-tray";
      gasMatchTray.className = "gas-match-tray";
      gasMatchTray.hidden = true;
      gasMatchTray.setAttribute("role", "region");
      gasMatchTray.setAttribute("aria-live", "polite");
      gasGroupsEl.after(gasMatchTray);
    }
    let selectedGas = "";
    function showGasMatches(gasLabel) {
      if (!gasMatchTray) return;
      selectedGas = gasLabel;
      gasGroupsEl?.querySelectorAll("[data-pick-gas]").forEach((b) => {
        const active = b.dataset.pickGas === gasLabel;
        b.classList.toggle("is-gas-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      const baseName = gasLabel.replace(/\s*[（(][^）)]*[）)]\s*/g, "").trim();
      const parenMatch = gasLabel.match(/[（(]([^）)]+)[）)]/);
      const formula = parenMatch ? parenMatch[1].trim() : "";
      const keys = [baseName, formula].filter((k) => k && k.length >= 2).map(normGas);
      const exactVariants = DB.productVariants.filter((v) => {
        const vn = normGas(v.name);
        return keys.some((k) => vn.includes(k));
      });
      const exactCases = DATA.cases.filter((c) => {
        const cn = normGas(`${c.gases} ${c.summary}`);
        return keys.some((k) => cn.includes(k));
      });
      const cards = [];
      exactVariants.slice(0, 6).forEach((v) => {
        cards.push(`<a class="gas-match-card" href="product.html?id=${esc(v.refProduct)}"><span class="gas-match-kind">${T("单气目录匹配", "Single-Gas Variant")}</span><span class="gas-match-name">${esc(v.name)}</span><span class="gas-match-meta">${esc(v.group)} →</span></a>`);
      });
      exactCases.slice(0, 3).forEach((c) => {
        cards.push(`<a class="gas-match-card" href="case.html?id=${esc(c.id)}"><span class="gas-match-kind">${T("相关行业案例", "Industry Case")}</span><span class="gas-match-name">${esc(c.title)}</span><span class="gas-match-meta">${esc(c.groupLabel)} →</span></a>`);
      });
      const customHosts = [
        { id: "pro-56", label: T("固定式多合一主机 N619-401", "Fixed Multi-Gas Host N619-401"), note: T("可定制 ≤6 种气体 · Ex db IIC T6 Gb", "Up to 6 gases · Ex db IIC T6 Gb") },
        { id: "pro-54", label: T("泵吸式便携检测仪 MA19", "Pump-Suction Portable MA19"), note: T("支持定制气体传感器与量程", "Custom sensor & range available") }
      ];
      if (!exactVariants.length) {
        customHosts.forEach((h) => {
          cards.push(`<a class="gas-match-card" href="product.html?id=${esc(h.id)}"><span class="gas-match-kind">${T("可定制平台", "Customizable Host")}</span><span class="gas-match-name">${esc(h.label)}</span><span class="gas-match-meta">${esc(h.note)} →</span></a>`);
        });
      }
      const matchSummary = exactVariants.length
        ? (IS_EN ? `${exactVariants.length} matching variant(s)` : `匹配到 ${exactVariants.length} 款单气目录`) + (exactCases.length ? (IS_EN ? ` · ${exactCases.length} case(s)` : ` · ${exactCases.length} 个案例`) : "")
        : T("未见同名独立单气页，支持基于主力主机定制标定", "No standalone variant page — customizable on flagship hosts");
      gasMatchTray.hidden = false;
      gasMatchTray.innerHTML = `
        <div class="gas-match-head">
          <div>
            <div class="gas-match-title">${esc(gasLabel)}</div>
            <div class="field-hint">${esc(matchSummary)}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
            <button type="button" class="btn btn-primary btn-sm" data-inquire-subject="${IS_EN ? `Gas Inquiry: ${esc(gasLabel)}` : `咨询检测气体：${esc(gasLabel)}`}">${T("询价此气体", "Request Quote")}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="gas-match-close">${T("收起", "Close")}</button>
          </div>
        </div>
        <div class="gas-match-grid">${cards.join("")}</div>
      `;
      document.getElementById("gas-match-close")?.addEventListener("click", () => {
        selectedGas = "";
        gasMatchTray.hidden = true;
        gasGroupsEl?.querySelectorAll("[data-pick-gas]").forEach((b) => { b.classList.remove("is-gas-active"); b.setAttribute("aria-pressed", "false"); });
      });
    }
    function renderGases(f = "") {
      if (!gasGroupsEl) return;
      const q = normGas(f).trim();
      gasGroupsEl.innerHTML = Object.entries(DATA.detectableGases).map(([group, gases]) => {
        const shown = q ? gases.filter((g) => normGas(g).includes(q)) : gases;
        if (!shown.length) return "";
        return `<div class="gas-group-card"><div class="gas-group-title"><span>${esc(group)}</span><span class="tab-count">${shown.length}</span></div><div class="tag-cloud">${shown.map((g) => `<button type="button" class="chip-btn${g === selectedGas ? " is-gas-active" : ""}" data-pick-gas="${esc(g)}" aria-pressed="${g === selectedGas ? "true" : "false"}">${esc(g)}</button>`).join("")}</div></div>`;
      }).join("") || `<p class="field-hint">${IS_EN ? `No gas matched "${esc(f)}" — submit an inquiry for custom gas calibration.` : `未找到“${esc(f)}”，可直接点击询价说明定制气体需求。`}</p>`;
    }
    gasGroupsEl?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pick-gas]");
      if (btn) showGasMatches(btn.dataset.pickGas);
    });
    renderGases();
    gasFilterInput?.addEventListener("input", () => renderGases(gasFilterInput.value));

    const waterSubEl = document.getElementById("water-subcats");
    if (waterSubEl) {
      waterSubEl.innerHTML = DATA.waterSubcategories.map((item) => `<button type="button" class="chip-btn" data-inquire-subject="${IS_EN ? `Water Analyzer Inquiry: ${esc(item.name)}` : `咨询水质仪器：${esc(item.name)}`}">${esc(item.name)}</button>`).join("");
    }
  }

  function initCertsGrid() {
    const el = document.getElementById("cert-grid");
    if (!el) return;
    el.innerHTML = DATA.certifications.map((c) => `
      <article class="cert-card">
        ${c.noScanYet
          ? `<button type="button" class="cert-thumb-btn cert-placeholder-card" data-open-cert="${esc(c.id)}" aria-label="${esc(c.title)}"><span class="mono" style="font-size:0.72rem;color:#7dd3fc;">ECM · IEC 61508</span><strong style="font-size:1.6rem;color:#fff;">SIL 2</strong><span class="mono" style="font-size:0.75rem;color:#cbdcf2;">${esc(c.certNo)}</span><span class="cert-zoom-hint">${T("查看记录", "View Details")}</span></button>`
          : `<button type="button" class="cert-thumb-btn" data-open-cert="${esc(c.id)}" aria-label="${IS_EN ? `Zoom ${esc(c.title)} scan` : `放大查看 ${esc(c.title)} 扫描件`}">${pictureHTML(c, { lazy: true })}<span class="cert-zoom-hint">${T("放大查看", "Zoom")}</span></button>`}
        <div class="cert-info">
          <span class="status-pill ${c.statusTone === "valid" ? "is-valid" : "is-note"}">${esc(c.status)}</span>
          <h3 class="cert-title">${esc(c.title)}</h3>
          <dl class="cert-dl">
            <div><dt>${T("证书编号", "Cert No.")}</dt><dd class="mono">${esc(c.certNo)}</dd></div>
            <div><dt>${T("发证机构", "Issuer")}</dt><dd>${esc(c.issuer)}</dd></div>
            <div><dt>${T("产品型号", "Product")}</dt><dd>${esc(c.product)}</dd></div>
            <div><dt>${T("关键结论", "Result")}</dt><dd>${esc(c.marking)}</dd></div>
            <div><dt>${T("票面日期", "Dates")}</dt><dd class="tabular">${esc(c.validity)}</dd></div>
          </dl>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-block-start:0.2rem;">
            <button type="button" class="btn btn-secondary btn-sm" data-open-cert="${esc(c.id)}">${c.noScanYet ? T("查看票面信息", "View Record") : T("查看高清原件", "View Scan")}</button>
            ${c.noScanYet ? "" : `<a class="btn btn-ghost btn-sm" href="${ASSET_ROOT}${esc(c.imgBase)}.${esc(c.imgExt)}" target="_blank" rel="noopener noreferrer">${T("打开高清扫描件 →", "Open High-Res →")}</a>`}
          </div>
        </div>
      </article>
    `).join("");
  }

  function initCasesGrid() {
    const caseFiltersEl = document.getElementById("case-filters");
    const caseGrid = document.getElementById("case-grid");
    if (!caseGrid) return;
    if (caseFiltersEl) {
      caseFiltersEl.innerHTML = DATA.caseFilters.map((f, i) => `<button type="button" class="chip-btn" data-case-filter="${esc(f.id)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(f.label)}</button>`).join("");
      caseFiltersEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-case-filter]");
        if (!btn) return;
        const g = btn.dataset.caseFilter;
        caseFiltersEl.querySelectorAll("[data-case-filter]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
        caseGrid.querySelectorAll(".case-card").forEach((card) => { card.hidden = g !== "all" && card.dataset.caseGroup !== g; });
      });
    }
    caseGrid.innerHTML = DATA.cases.map((c, idx) => `
      <article class="case-card" data-case-group="${esc(c.group)}">
        <div class="case-media">
          ${pictureHTML(c, { lazy: true })}
          <div class="case-overlay-tags">
            <span class="case-num">CASE ${String(idx + 1).padStart(2, "0")}</span>
            <span class="case-group-pill">${esc(c.groupLabel)}</span>
          </div>
        </div>
        <div class="case-body">
          <h3 class="case-title"><a href="case.html?id=${esc(c.id)}" style="color:inherit;text-decoration:none;">${esc(c.title)}</a></h3>
          <div class="case-gases">${esc(c.gases)}</div>
          <p class="case-summary">${esc(c.summary)}</p>
        </div>
        <div class="case-foot">
          <span class="field-hint">${esc(c.sceneNote)}</span>
          <a class="btn btn-secondary btn-sm" href="case.html?id=${esc(c.id)}">${T("查看详情", "Details")}</a>
        </div>
      </article>
    `).join("");
  }

  function initAboutBlocks() {
    const aboutProse = document.getElementById("about-prose");
    if (aboutProse) aboutProse.innerHTML = DATA.company.introParagraphs.slice(0, 3).map((p) => `<p>${esc(p)}</p>`).join("");
    const aboutMission = document.getElementById("about-mission");
    if (aboutMission) aboutMission.textContent = DATA.company.introParagraphs[3];
    const cultureGrid = document.getElementById("culture-grid");
    if (cultureGrid && Array.isArray(DATA.company.culture)) {
      cultureGrid.innerHTML = DATA.company.culture.map((item) => `
        <article class="culture-card">
          <span class="culture-label">${esc(item.label)}</span>
          <strong>${esc(item.value)}</strong>
        </article>
      `).join("");
    }
    const sectorList = document.getElementById("sector-list");
    if (sectorList) sectorList.innerHTML = DATA.company.sectors.map((s) => `<li class="sector-item">${esc(s)}</li>`).join("");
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
  }

  function initInquiryForm() {
    const form = document.getElementById("inquiry-form");
    const confirmDialog = document.getElementById("inquiry-confirm-dialog");
    const confirmTextEl = document.getElementById("inq-confirm-text");
    const mailtoBtn = document.getElementById("inq-mailto-btn");
    const inqCopyBtn = document.getElementById("inq-copy-btn");
    if (!form) return;

    // Pre-fill from query string (?subject=...&content=...)
    const qSubj = qs("subject");
    const qBody = qs("content");
    if (qSubj) {
      const t = document.getElementById("inq-title");
      if (t) t.value = qSubj;
    }
    if (qBody) {
      const c = document.getElementById("inq-content");
      if (c) c.value = qBody;
    }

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
      const errId = el.dataset.error;
      if (!errId) return;
      const ids = (el.getAttribute("aria-describedby") || "").split(/\s+/).filter((id) => id && id !== errId);
      if (shown) ids.push(errId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const syncAria = (el, announce = false) => {
      if (!el.matches?.("input, textarea, select")) return;
      let isInvalid = false;
      if (supportsUserInvalid) {
        isInvalid = el.matches(":user-invalid");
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
            announceTimer = window.setTimeout(() => { announcer.textContent = `${labelText}：${err.textContent.trim()}`; }, 350);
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
      let firstInvalid = null;
      [...form.querySelectorAll("input, textarea, select")].forEach((el) => {
        dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        if (!el.checkValidity()) {
          if (!firstInvalid) firstInvalid = el;
          flagged.add(el);
          announced.add(el);
          if (!supportsUserInvalid) el.classList.add("user-invalid-fallback");
          el.setAttribute("aria-invalid", "true");
          linkError(el, true);
        } else {
          flagged.delete(el);
          announced.delete(el);
          el.classList.remove("user-invalid-fallback");
          el.setAttribute("aria-invalid", "false");
          linkError(el, false);
          syncAria(el, false);
        }
      });
      if (firstInvalid) { firstInvalid.focus(); return; }
      const fd = new FormData(form);
      const summary = IS_EN ? [
        `Subject: ${fd.get("title") || ""}`,
        `Name: ${fd.get("name") || "Not provided"}`,
        `Phone: ${fd.get("phone") || ""}`,
        `Email: ${fd.get("email") || "Not provided"}`,
        `Address: ${fd.get("address") || "Not provided"}`,
        `Message: ${fd.get("content") || "No additional notes"}`
      ].join("\n") : [
        `留言标题：${fd.get("title") || ""}`,
        `客户姓名：${fd.get("name") || "未填写"}`,
        `联系电话：${fd.get("phone") || ""}`,
        `电子邮箱：${fd.get("email") || "未填写"}`,
        `联系地址：${fd.get("address") || "未填写"}`,
        `留言内容：${fd.get("content") || "无补充说明"}`
      ].join("\n");
      if (confirmTextEl) confirmTextEl.textContent = summary;
      if (mailtoBtn) mailtoBtn.href = `mailto:${DATA.company.email}?subject=${encodeURIComponent(`${T("[官网询价]", "[Website Inquiry]")} ${fd.get("title") || ""}`)}&body=${encodeURIComponent(summary)}`;
      if (inqCopyBtn) inqCopyBtn.onclick = () => copyText(summary, T("询价留言摘要已复制", "Inquiry summary copied"));
      confirmDialog?.showModal();
    });
  }

  /* ------------------------------------------------------------------------
     Page-Specific Initializers
     ------------------------------------------------------------------------ */
  if (PAGE === "home") {
    // Hero Carousel
    const heroTrack = document.getElementById("hero-track");
    const heroMarkersWrap = document.getElementById("hero-markers");
    const heroStatus = document.getElementById("hero-status");
    if (heroTrack && heroMarkersWrap) {
      const slides = [...heroTrack.querySelectorAll(".hero-slide")];
      let settledIndex = 0;
      let pendingTarget = null;
      let scrollRaf = 0;
      let settleTimer = 0;
      const markers = slides.map((slide, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "carousel-marker";
        btn.setAttribute("aria-label", slide.dataset.markerName || (IS_EN ? `Slide ${i + 1}` : `第 ${i + 1} 项`));
        btn.setAttribute("aria-current", i === 0 ? "true" : "false");
        btn.addEventListener("click", () => goToSlide(i));
        heroMarkersWrap.append(btn);
        return btn;
      });
      const nearestIndex = () => {
        const center = heroTrack.scrollLeft + heroTrack.clientWidth / 2;
        let best = 0, bestDist = Infinity;
        slides.forEach((s, i) => {
          const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - center);
          if (d < bestDist) { bestDist = d; best = i; }
        });
        return best;
      };
      const updateMarkers = (idx) => markers.forEach((m, i) => m.setAttribute("aria-current", i === idx ? "true" : "false"));
      const goToSlide = (idx) => {
        const wrapped = (idx + slides.length) % slides.length;
        pendingTarget = wrapped;
        updateMarkers(wrapped);
        heroTrack.scrollTo({ left: slides[wrapped].offsetLeft, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      };
      const onSettle = () => {
        const idx = nearestIndex();
        pendingTarget = null;
        updateMarkers(idx);
        if (idx !== settledIndex) {
          settledIndex = idx;
          if (heroStatus) heroStatus.textContent = IS_EN ? `Showing slide ${idx + 1} of ${slides.length}: ${slides[idx].querySelector(".hero-slide-title")?.textContent || ""}` : `当前显示第 ${idx + 1} 项，共 ${slides.length} 项：${slides[idx].querySelector(".hero-slide-title")?.textContent || ""}`;
        }
      };
      heroTrack.addEventListener("scroll", () => {
        if (pendingTarget === null && !scrollRaf) scrollRaf = requestAnimationFrame(() => { updateMarkers(nearestIndex()); scrollRaf = 0; });
        if (!("onscrollend" in window)) { clearTimeout(settleTimer); settleTimer = window.setTimeout(onSettle, 140); }
      }, { passive: true });
      if ("onscrollend" in window) heroTrack.addEventListener("scrollend", onSettle);
      document.querySelectorAll("[data-carousel-dir]").forEach((btn) => {
        btn.addEventListener("click", () => goToSlide((pendingTarget !== null ? pendingTarget : nearestIndex()) + (btn.dataset.carouselDir === "next" ? 1 : -1)));
      });
    }

    initCatalogSection("all");
    initCasesGrid();
    initCertsGrid();
    initAboutBlocks();
    initInquiryForm();

    // Signal Topology
    const archFlowEl = document.getElementById("arch-flow");
    const archInspectorEl = document.getElementById("arch-inspector");
    const renderArch = (nodeId) => {
      const node = DATA.architectureNodes.find((n) => n.id === nodeId) || DATA.architectureNodes[0];
      if (!node || !archInspectorEl) return;
      archFlowEl?.querySelectorAll("[data-arch-node]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.archNode === node.id ? "true" : "false"));
      const cta = node.productId
        ? `<a class="btn btn-glow btn-sm" href="product.html?id=${esc(node.productId)}">${T("查看关联型号详情页", "View Model Details")}</a>`
        : `<a class="btn btn-glow btn-sm" href="case.html?id=${esc(node.caseId)}">${T("查看冷链联动案例", "View Cold-Chain Case")}</a>`;
      archInspectorEl.innerHTML = `
        <div style="display:grid;gap:0.75rem;">
          <span class="arch-layer">${esc(node.layer)}</span>
          <h3>${esc(node.title)}</h3>
          <div class="arch-inspector-models">${esc(node.models)}</div>
          <p>${esc(node.summary)}</p>
          <ul class="arch-points">${node.points.map((pt) => `<li>${esc(pt)}</li>`).join("")}</ul>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">${cta}<button type="button" class="btn btn-glass btn-sm" data-inquire-subject="${IS_EN ? `Integration Inquiry: ${esc(node.title)}` : `咨询系统架构节点：${esc(node.title)}`}">${T("咨询集成方案", "Ask About Integration")}</button></div>
      `;
    };
    if (archFlowEl) {
      archFlowEl.innerHTML = DATA.architectureNodes.map((n, i) => `
        <button type="button" class="arch-node${i === DATA.architectureNodes.length - 1 ? " is-wide" : ""}" data-arch-node="${esc(n.id)}" aria-pressed="${i === 0 ? "true" : "false"}">
          <span class="arch-layer">${esc(n.layer)}</span><span class="arch-node-title">${esc(n.title)}</span><span class="arch-node-models">${esc(n.models)}</span>
        </button>
      `).join("");
      archFlowEl.addEventListener("click", (e) => { const b = e.target.closest("[data-arch-node]"); if (b) renderArch(b.dataset.archNode); });
      renderArch(DATA.architectureNodes[0].id);
    }

    // Solutions preview (latest 10 linking directly to solution.html?id=...)
    const solFiltersEl = document.getElementById("solution-filters");
    const solGrid = document.getElementById("solution-grid");
    const homeSols = (DB.solutionsFull.length ? DB.solutionsFull : DATA.solutions).slice(0, 10);
    if (solFiltersEl) {
      const tags = [ALL_LABEL, ...new Set(homeSols.map((s) => s.tag))];
      solFiltersEl.innerHTML = tags.map((t, i) => `<button type="button" class="chip-btn" data-sol-filter="${esc(t)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(t)}</button>`).join("");
      solFiltersEl.addEventListener("click", (e) => {
        const b = e.target.closest("[data-sol-filter]");
        if (!b) return;
        const tag = b.dataset.solFilter;
        solFiltersEl.querySelectorAll("[data-sol-filter]").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
        solGrid?.querySelectorAll(".solution-item").forEach((el) => { el.hidden = tag !== ALL_LABEL && el.dataset.solTag !== tag; });
      });
    }
    if (solGrid) {
      solGrid.innerHTML = homeSols.map((s) => `
        <a class="solution-item" data-sol-tag="${esc(s.tag)}" href="solution.html?id=${esc(s.id || "sol-211")}">
          <span class="sol-tag">${esc(s.tag)}</span>
          <span class="sol-body"><span class="sol-title">${esc(s.title)}</span><span class="sol-date">${esc(s.date)}</span></span>
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--ink-muted);"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
        </a>
      `).join("");
    }

    // News preview (always routes internally to article.html)
    const renderPreviewNews = (elId, items) => {
      const el = document.getElementById(elId);
      if (!el) return;
      el.innerHTML = items.map((n) => {
        const match = n.url.match(/news\/(\d+)\.html/);
        const local = match ? DB.newsAll.find((x) => x.num === match[1]) : null;
        const href = local ? `article.html?id=${esc(local.id)}` : `news.html`;
        return `<li><a class="news-link" href="${href}"><span>${esc(n.title)}</span><time class="news-date" datetime="${esc(n.date)}">${esc(n.date)}</time></a></li>`;
      }).join("");
    };
    renderPreviewNews("news-industry", DATA.news.industry);
    renderPreviewNews("news-selection", DATA.news.selection);
  }

  if (PAGE === "products") {
    initCatalogSection(qs("cat") || "all");
    const vGrid = document.getElementById("variant-grid");
    const vFilter = document.getElementById("variant-filter-input");
    const vTabs = document.getElementById("variant-group-tabs");
    let vGroup = ALL_LABEL;
    const renderVariants = () => {
      if (!vGrid) return;
      const q = (vFilter?.value || "").trim().toLowerCase();
      const shown = DB.productVariants.filter((v) =>
        (vGroup === ALL_LABEL || v.group === vGroup) &&
        (!q || v.name.toLowerCase().includes(q) || v.group.toLowerCase().includes(q))
      );
      vGrid.innerHTML = shown.map((v) => `
        <article class="variant-card">
          <span class="variant-group">${esc(v.group)}${v.dup ? T(" · 重复命名", " · Duplicate Title") : ""}</span>
          <h3 class="variant-name">${esc(v.name)}</h3>
          <div class="variant-actions">
            <a href="product.html?id=${esc(v.refProduct)}">${T("参考主机参数", "Host Specs")}</a>
            <button type="button" class="btn btn-ghost btn-xs" style="min-block-size:24px;padding:0 0.35rem;" data-rfq-variant="${esc(v.id)}" data-rfq-vname="${esc(v.name)}" data-rfq-vgroup="${esc(v.group)}">${T("+ RFQ", "+ RFQ")}</button>
          </div>
        </article>
      `).join("") || `<p class="field-hint">${IS_EN ? `No variant matched "${esc(q)}".` : `未找到匹配“${esc(q)}”的单气型号。`}</p>`;
      const cntEl = document.getElementById("variant-count");
      if (cntEl) cntEl.textContent = IS_EN ? `Showing ${shown.length} / ${DB.productVariants.length} variants` : `当前显示 ${shown.length} / ${DB.productVariants.length} 项`;
    };
    if (vTabs) {
      const groups = IS_EN ? [ALL_LABEL, "Portable Single-Gas Series", "Online Single-Gas Series", "Specialty Monitors & Analyzers"] : [ALL_LABEL, "便携式单气系列", "在线式单气系列", "专项监测与分析仪"];
      vTabs.innerHTML = groups.map((g, i) => `<button type="button" class="chip-btn" data-vg="${esc(g)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(g)}</button>`).join("");
      vTabs.addEventListener("click", (e) => {
        const b = e.target.closest("[data-vg]");
        if (!b) return;
        vGroup = b.dataset.vg;
        vTabs.querySelectorAll("[data-vg]").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
        renderVariants();
      });
    }
    vFilter?.addEventListener("input", renderVariants);
    renderVariants();
  }

  // Print letterhead (hidden on screen, visible only in @media print PDF export)
  const printLetterheadHTML = () => `
    <div class="print-letterhead" aria-hidden="true">
      <div style="display:flex;align-items:center;gap:0.75rem;">
        <img src="${ASSET_ROOT}assets/img/logo.png" alt="">
        <div>
          <strong style="font-size:11pt;color:#0b1b33;">${esc(DATA.company.name)}</strong><br>
          <span>${esc(DATA.company.address)}</span>
        </div>
      </div>
      <div style="text-align:end;">
        <div>${T("全国热线", "Hotline")}: <strong>${esc(DATA.company.hotline)}</strong></div>
        <div>${T("邮箱", "Email")}: ${esc(DATA.company.email)}</div>
      </div>
    </div>`;

  if (PAGE === "product") {
    const pid = qs("id") || "pro-56";
    const p = DATA.products.find((x) => x.id === pid) || DATA.products[0];
    document.title = IS_EN ? `${p.name} (${p.model}) | Xinshiyuan Tech` : `${p.name}（${p.model}） | 厦门市芯世源科技有限公司`;
    const heroTitle = document.getElementById("pdp-hero-title");
    const heroSub = document.getElementById("pdp-hero-sub");
    const bcName = document.getElementById("pdp-bc-name");
    if (heroTitle) heroTitle.textContent = p.name;
    if (heroSub) heroSub.textContent = `${p.subcategory || p.categoryLabel} · ${T("型号", "Model")} ${p.model} · ${p.deploymentLabel}`;
    if (bcName) bcName.textContent = p.name;

    // Inject dynamic factual Product JSON-LD
    try {
      const ld = document.createElement("script");
      ld.type = "application/ld+json";
      ld.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        model: p.model,
        sku: p.model,
        category: p.categoryLabel,
        description: p.description,
        image: `https://ceyoualigator-debug.github.io/gasdetector/${p.imgBase}.${p.imgExt}`,
        brand: { "@type": "Brand", name: DATA.company.name },
        manufacturer: { "@type": "Organization", name: DATA.company.name, telephone: DATA.company.hotline, email: DATA.company.email },
        url: `https://ceyoualigator-debug.github.io/gasdetector/product.html?id=${p.id}`
      });
      document.head.appendChild(ld);
    } catch {}

    const root = document.getElementById("pdp-root");
    if (root) {
      const featuresHTML = p.features.length ? `<section class="side-card" style="padding:1.5rem;"><h2 style="font-size:1.15rem;color:var(--navy);font-weight:800;">${T("主要特点", "Key Features")}</h2><ul class="dialog-feature-list">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></section>` : "";
      const waterTableHTML = p.waterTable ? `<div class="table-scroll"><table class="spec-table"><caption>${T("MN19-MT 多参数传感器指标（自原官网参数图提取）", "MN19-MT Multi-Parameter Sensor Specs (extracted from spec sheet)")}</caption><thead><tr><th scope="col">${T("监测参数", "Parameter")}</th><th scope="col">${T("检测原理", "Principle")}</th><th scope="col">${T("检测范围", "Range")}</th><th scope="col">${T("响应时间", "Response")}</th><th scope="col">MTBF</th></tr></thead><tbody>${p.waterTable.map((row) => `<tr><th scope="row">${esc(row[0])}</th><td>${esc(row[1])}</td><td>${esc(row[2])}</td><td>${esc(row[3])}</td><td>${esc(row[4])}</td></tr>`).join("")}</tbody></table></div>` : "";
      const diagramHTML = p.diagram ? `<figure class="diagram-figure"><picture><source type="image/webp" srcset="${ASSET_ROOT}${esc(p.diagram.imgBase)}.webp"><img src="${ASSET_ROOT}${esc(p.diagram.imgBase)}.${esc(p.diagram.imgExt)}" alt="${esc(p.diagram.caption)}" width="${p.diagram.w}" height="${p.diagram.h}" loading="lazy"></picture><figcaption>${esc(p.diagram.caption)}</figcaption></figure>` : "";
      const related = DATA.products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 3);
      const relatedAll = related.length ? related : DATA.products.filter((x) => x.id !== p.id).slice(0, 3);

      root.innerHTML = `
        ${printLetterheadHTML()}
        <div class="pdp-layout">
          <div class="pdp-stage">${pictureHTML(p, { lazy: false })}</div>
          <div class="pdp-summary">
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;">
              <span class="cat-badge" data-cat="${esc(p.category)}">${esc(p.categoryLabel)}</span>
              <span class="model-code">${esc(p.model)}</span>
              <span class="tab-count">${esc(p.deploymentLabel)}</span>
            </div>
            <h2>${T("产品简介", "Overview")}</h2>
            <p style="font-size:0.98rem;line-height:1.8;color:var(--ink-body);">${esc(p.description)}</p>
            <div class="spec-pills">${p.highlights.map((h) => `<span class="spec-pill">${esc(h)}</span>`).join("")}</div>
            <div class="pdp-actions">
              <button type="button" class="btn btn-primary" data-rfq-quick="${esc(p.id)}">${T("+ 加入 RFQ 清单", "+ Add to RFQ")}</button>
              <button type="button" class="btn btn-secondary" data-toggle-compare="${esc(p.id)}" data-cmp-label="${T("+ 加入对比", "+ Compare")}" aria-pressed="false">${T("+ 加入对比", "+ Compare")}</button>
              <button type="button" class="btn btn-secondary" id="pdp-print-btn">${T("打印 / 导出 PDF", "Print / PDF Datasheet")}</button>
              <a class="btn btn-ghost" href="products.html">${T("返回产品中心", "Back to Products")}</a>
            </div>
          </div>
        </div>
        <div style="display:grid;gap:1.5rem;margin-block-start:2.5rem;">
          ${featuresHTML}
          ${waterTableHTML}
          <div class="table-scroll"><table class="spec-table"><caption>${T("完整技术参数表（摘录自原官网公开参数）", "Full Technical Specifications (published data)")}</caption><tbody>${p.specs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div>
          ${diagramHTML}
        </div>
        <section style="margin-block-start:3rem;">
          <h2 class="section-title" style="font-size:1.45rem;margin-block-end:1.15rem;">${T("相关仪器推荐", "Related Instruments")}</h2>
          <div class="product-grid">${relatedAll.map(renderProductCard).join("")}</div>
        </section>
      `;
      document.getElementById("pdp-print-btn")?.addEventListener("click", () => window.print());
    }
  }

  if (PAGE === "solutions") {
    const filtersEl = document.getElementById("sol-page-filters");
    const searchEl = document.getElementById("sol-page-search");
    const gridEl = document.getElementById("sol-page-grid");
    let activeTag = ALL_LABEL;
    const tags = [ALL_LABEL, ...new Set(DB.solutionsFull.map((s) => s.tag))];
    const renderSols = () => {
      if (!gridEl) return;
      const q = (searchEl?.value || "").trim().toLowerCase();
      const shown = DB.solutionsFull.filter((s) =>
        (activeTag === ALL_LABEL || s.tag === activeTag) &&
        (!q || s.title.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q) || s.tag.toLowerCase().includes(q))
      );
      gridEl.innerHTML = shown.map((s) => `
        <article class="sol-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <span class="sol-tag">${esc(s.tag)}</span>
            <span class="avail-badge is-local">${IS_EN ? `Full Text · ${s.body.length} paras` : `站内全文 · ${s.body.length} 段`}</span>
          </div>
          <h3><a href="solution.html?id=${esc(s.id)}">${esc(s.title)}</a></h3>
          <p>${esc(s.summary)}</p>
          <div class="sol-card-foot">
            <time class="mono" datetime="${esc(s.date)}">${esc(s.date)}</time>
            <a class="btn btn-secondary btn-xs" href="solution.html?id=${esc(s.id)}">${T("阅读完整方案 →", "Read Solution →")}</a>
          </div>
        </article>
      `).join("") || `<p class="field-hint">${IS_EN ? `No solution matched "${esc(q)}".` : `未找到匹配“${esc(q)}”的解决方案。`}</p>`;
    };
    if (filtersEl) {
      filtersEl.innerHTML = tags.map((t, i) => `<button type="button" class="chip-btn" data-sf="${esc(t)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(t)}</button>`).join("");
      filtersEl.addEventListener("click", (e) => {
        const b = e.target.closest("[data-sf]");
        if (!b) return;
        activeTag = b.dataset.sf;
        filtersEl.querySelectorAll("[data-sf]").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
        renderSols();
      });
    }
    searchEl?.addEventListener("input", renderSols);
    renderSols();
  }

  if (PAGE === "solution") {
    const sid = qs("id") || DB.solutionsFull[0]?.id;
    const idx = Math.max(0, DB.solutionsFull.findIndex((x) => x.id === sid || x.num === sid));
    const s = DB.solutionsFull[idx];
    if (s) {
      document.title = IS_EN ? `${s.title} | Solutions | Xinshiyuan Tech` : `${s.title} | 行业解决方案 | 厦门市芯世源科技有限公司`;
      const solTitle = document.getElementById("sol-hero-title");
      const solSub = document.getElementById("sol-hero-sub");
      const solBc = document.getElementById("sol-bc-name");
      const solRoot = document.getElementById("sol-reader-root");
      if (solTitle) solTitle.textContent = s.title;
      if (solSub) solSub.textContent = IS_EN ? `${s.tag} · Published ${s.date} · Full text (${s.body.length} paragraphs)` : `${s.tag} · 发布于 ${s.date} · 站内完整收录（${s.body.length} 段）`;
      if (solBc) solBc.textContent = s.title;
      const prev = DB.solutionsFull[idx - 1];
      const next = DB.solutionsFull[idx + 1];
      if (solRoot) solRoot.innerHTML = `
        <div class="reader-layout">
          <div>
            <article class="reader-article">
              <div class="reader-meta-bar">
                <span class="sol-tag">${esc(s.tag)}</span>
                <time class="mono" datetime="${esc(s.date)}">${esc(s.date)}</time>
                <span class="avail-badge is-local">${T("站内完整正文", "Full Text")}</span>
              </div>
              <div class="reader-prose">${renderProseParagraphs(s.body)}</div>
            </article>
            <nav class="prev-next-nav" aria-label="${T("相邻方案", "Adjacent solutions")}">
              ${prev ? `<a class="pn-card" href="solution.html?id=${esc(prev.id)}"><span class="pn-label">${T("← 上一篇方案", "← Previous Solution")}</span><span class="pn-title">${esc(prev.title)}</span></a>` : `<div></div>`}
              ${next ? `<a class="pn-card" href="solution.html?id=${esc(next.id)}" style="text-align:end;"><span class="pn-label">${T("下一篇方案 →", "Next Solution →")}</span><span class="pn-title">${esc(next.title)}</span></a>` : `<div></div>`}
            </nav>
          </div>
          <aside class="reader-sidebar">
            <div class="side-card">
              <h3>${T("咨询同类解决方案", "Request a Similar Solution")}</h3>
              <p style="font-size:0.86rem;color:var(--ink-muted);">${T("提供定制选型与现场监测集成支持（4000-777189，周一到周五）。", "Custom sizing & site integration support (4000-777189, Mon–Fri).")}</p>
              <button type="button" class="btn btn-primary btn-sm" data-inquire-subject="${IS_EN ? `Solution Inquiry: ${esc(s.title)}` : `咨询方案：${esc(s.title)}`}">${T("获取方案报价", "Get Proposal & Quote")}</button>
              <a class="btn btn-secondary btn-sm" href="solutions.html">${T("返回全部 20 篇方案", "Back to All 20 Solutions")}</a>
            </div>
            <div class="side-card">
              <h3>${T("其他热门方案", "More Solutions")}</h3>
              <ul class="side-list">${DB.solutionsFull.filter((x) => x.id !== s.id).slice(0, 6).map((x) => `<li><a href="solution.html?id=${esc(x.id)}">${esc(x.title)}</a></li>`).join("")}</ul>
            </div>
          </aside>
        </div>
      `;
    }
  }

  if (PAGE === "cases") { initCasesGrid(); }

  if (PAGE === "case") {
    const cid = qs("id") || "case-10";
    const idx = Math.max(0, DATA.cases.findIndex((x) => x.id === cid));
    const c = DATA.cases[idx];
    const fullParas = DB.casesFull[c.id] || c.detail;
    document.title = IS_EN ? `${c.title} | Case Studies | Xinshiyuan Tech` : `${c.title} | 行业客户案例 | 厦门市芯世源科技有限公司`;
    const caseTitle = document.getElementById("case-hero-title");
    const caseSub = document.getElementById("case-hero-sub");
    const caseBc = document.getElementById("case-bc-name");
    const caseRoot = document.getElementById("case-reader-root");
    if (caseTitle) caseTitle.textContent = c.title;
    if (caseSub) caseSub.textContent = `${c.groupLabel} · ${c.gases}`;
    if (caseBc) caseBc.textContent = c.title;
    const prev = DATA.cases[idx - 1];
    const next = DATA.cases[idx + 1];
    if (caseRoot) caseRoot.innerHTML = `
      <div class="reader-layout">
        <div>
          <article class="reader-article">
            <div class="reader-meta-bar">
              <span class="cat-badge">${esc(c.groupLabel)}</span>
              <span>${esc(c.sceneNote)}</span>
            </div>
            <figure class="reader-cover">
              ${pictureHTML(c, { lazy: false })}
            </figure>
            <div class="case-gases"><strong>${T("监测因子：", "Target Factors: ")}</strong>${esc(c.gases)}</div>
            <div class="reader-prose">${renderProseParagraphs(fullParas)}</div>
          </article>
          <nav class="prev-next-nav" aria-label="${T("相邻案例", "Adjacent cases")}">
            ${prev ? `<a class="pn-card" href="case.html?id=${esc(prev.id)}"><span class="pn-label">${T("← 上一个案例", "← Previous Case")}</span><span class="pn-title">${esc(prev.title)}</span></a>` : `<div></div>`}
            ${next ? `<a class="pn-card" href="case.html?id=${esc(next.id)}" style="text-align:end;"><span class="pn-label">${T("下一个案例 →", "Next Case →")}</span><span class="pn-title">${esc(next.title)}</span></a>` : `<div></div>`}
          </nav>
        </div>
        <aside class="reader-sidebar">
          <div class="side-card">
            <h3>${T("定制同类监测方案", "Customize a Similar Setup")}</h3>
            <p style="font-size:0.86rem;color:var(--ink-muted);">${T("针对贵司工况推荐防爆、量程、传感器原理与报警联动配置。", "Tailored Ex rating, ranges, sensor principles, and alarm relays for your site.")}</p>
            <button type="button" class="btn btn-primary btn-sm" data-inquire-subject="${IS_EN ? `Case Inquiry: ${esc(c.title)}` : `咨询“${esc(c.title)}”同类方案`}">${T("立即咨询", "Inquire Now")}</button>
            <a class="btn btn-secondary btn-sm" href="cases.html">${T("返回全部 9 个案例", "Back to All 9 Cases")}</a>
          </div>
          <div class="side-card">
            <h3>${T("全部行业案例", "All Case Studies")}</h3>
            <ul class="side-list">${DATA.cases.filter((x) => x.id !== c.id).map((x) => `<li><a href="case.html?id=${esc(x.id)}">${esc(x.title)}</a></li>`).join("")}</ul>
          </div>
        </aside>
      </div>
    `;
  }

  if (PAGE === "news") {
    const gridEl = document.getElementById("news-all-grid");
    const searchEl = document.getElementById("news-search-input");
    const tabsEl = document.getElementById("news-filter-tabs");
    let mode = "all";
    const renderNews = () => {
      if (!gridEl) return;
      const q = (searchEl?.value || "").trim().toLowerCase();
      const shown = DB.newsAll.filter((n) => {
        if (mode === "full" && !n.hasFullText) return false;
        if (mode === "industry" && n.category !== T("行业动态", "Industry News")) return false;
        if (mode === "selection" && n.category !== T("选型知识", "Selection Guide")) return false;
        if (q && !n.title.toLowerCase().includes(q) && !(n.summary || "").toLowerCase().includes(q)) return false;
        return true;
      });
      gridEl.innerHTML = shown.map((n) => {
        const href = `article.html?id=${esc(n.id)}`;
        return `
          <article class="news-entry">
            <div>
              <div class="news-entry-top" style="margin-block-end:0.45rem;">
                <span class="cat-badge" data-cat="${n.category === T("选型知识", "Selection Guide") ? "water" : "gas"}">${esc(n.category)}</span>
                <span class="avail-badge ${n.hasFullText ? "is-local" : "is-ext"}">${n.hasFullText ? T("站内全文", "Full Text") : T("目录索引", "Index Only")}</span>
              </div>
              <h3 style="margin:0;"><a class="news-entry-title" href="${href}">${esc(n.title)}</a></h3>
              ${n.summary ? `<p class="news-entry-sum" style="margin-block-start:0.4rem;">${esc(n.summary)}</p>` : ""}
            </div>
            <div class="news-entry-foot">
              <span class="mono">${n.date || T("历史档案", "Archive")}</span>
              <a href="${href}" style="font-weight:600;text-decoration:none;">${n.hasFullText ? T("站内阅读 →", "Read Article →") : T("查看说明 →", "View Note →")}</a>
            </div>
          </article>
        `;
      }).join("") || `<p class="field-hint">${IS_EN ? `No article matched "${esc(q)}".` : `未找到匹配“${esc(q)}”的资讯文章。`}</p>`;
      const cnt = document.getElementById("news-count");
      if (cnt) cnt.textContent = IS_EN ? `Showing ${shown.length} / ${DB.newsAll.length} articles` : `当前显示 ${shown.length} / ${DB.newsAll.length} 篇`;
    };
    tabsEl?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-nf]");
      if (!b) return;
      mode = b.dataset.nf;
      tabsEl.querySelectorAll("[data-nf]").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      renderNews();
    });
    searchEl?.addEventListener("input", renderNews);
    renderNews();
  }

  if (PAGE === "article") {
    const fullList = DB.newsAll.filter((x) => x.hasFullText);
    const aid = qs("id") || fullList[0]?.id;
    const allIdx = Math.max(0, DB.newsAll.findIndex((x) => x.id === aid || x.num === aid));
    const a = DB.newsAll[allIdx];
    if (a) {
      document.title = IS_EN ? `${a.title} | News & Guides | Xinshiyuan Tech` : `${a.title} | 新闻与知识 | 厦门市芯世源科技有限公司`;
      const artTitle = document.getElementById("art-hero-title");
      const artSub = document.getElementById("art-hero-sub");
      const artBc = document.getElementById("art-bc-name");
      const artRoot = document.getElementById("art-reader-root");
      if (artTitle) artTitle.textContent = a.title;
      if (artSub) artSub.textContent = a.hasFullText
        ? `${a.category}${a.date ? ` · ${a.date}` : ""} · ${T("站内完整收录", "Full text archived")}`
        : `${a.category}${a.date ? ` · ${a.date}` : ""} · ${T("站内目录索引（正文暂未归档）", "Directory entry (full text not yet archived)")}`;
      if (artBc) artBc.textContent = a.title;
      const list = a.hasFullText ? fullList : DB.newsAll;
      const idx = Math.max(0, list.findIndex((x) => x.id === a.id));
      const prev = list[idx - 1];
      const next = list[idx + 1];
      const articleBodyHTML = a.hasFullText
        ? `<div class="reader-prose">${renderProseParagraphs(a.body)}</div>`
        : `<div class="reader-prose">
             <p class="preview-notice">${IS_EN ? `This title is cataloged from the company knowledge base; the full article body is not archived locally. For measurement principles, sizing, or documentation on "<strong>${esc(a.title)}</strong>", contact our engineers directly.` : `该条目标题已收录自公司选型知识与新闻目录，站内完整图文正文暂未归档。如需了解“<strong>${esc(a.title)}</strong>”相关的检测原理、量程选型或应用方案，请直接联系我们的技术工程师获取资料。`}</p>
             <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-block-start:1rem;">
               <button type="button" class="btn btn-primary btn-sm" data-inquire-subject="${IS_EN ? `Doc Request: ${esc(a.title)}` : `索取技术资料：${esc(a.title)}`}">${T("向工程师索取该主题资料", "Request Docs on This Topic")}</button>
               <a class="btn btn-secondary btn-sm" href="news.html">${T("浏览 17 篇站内全文", "Browse 17 Full-Text Articles")}</a>
             </div>
           </div>`;
      if (artRoot) artRoot.innerHTML = `
        <div class="reader-layout">
          <div>
            <article class="reader-article">
              <div class="reader-meta-bar">
                <span class="cat-badge">${esc(a.category)}</span>
                ${a.date ? `<time class="mono" datetime="${esc(a.date)}">${esc(a.date)}</time>` : ""}
                <span class="avail-badge ${a.hasFullText ? "is-local" : "is-ext"}">${a.hasFullText ? T("站内全文", "Full Text") : T("目录索引", "Index Only")}</span>
              </div>
              ${articleBodyHTML}
            </article>
            <nav class="prev-next-nav" aria-label="${T("相邻文章", "Adjacent articles")}">
              ${prev ? `<a class="pn-card" href="article.html?id=${esc(prev.id)}"><span class="pn-label">${T("← 上一篇", "← Previous")}</span><span class="pn-title">${esc(prev.title)}</span></a>` : `<div></div>`}
              ${next ? `<a class="pn-card" href="article.html?id=${esc(next.id)}" style="text-align:end;"><span class="pn-label">${T("下一篇 →", "Next →")}</span><span class="pn-title">${esc(next.title)}</span></a>` : `<div></div>`}
            </nav>
          </div>
          <aside class="reader-sidebar">
            <div class="side-card">
              <h3>${T("技术选型咨询", "Engineering Support")}</h3>
              <p style="font-size:0.86rem;color:var(--ink-muted);">${T("需要仪器选型、量程定制或防爆等级确认？联系 4000-777189。", "Need model sizing, custom ranges, or Ex verification? Call 4000-777189.")}</p>
              <button type="button" class="btn btn-primary btn-sm" data-inquire-subject="${IS_EN ? `Selection Inquiry: ${esc(a.title)}` : `选型咨询：${esc(a.title)}`}">${T("咨询工程师", "Ask an Engineer")}</button>
              <a class="btn btn-secondary btn-sm" href="news.html">${T("返回全部 57 篇文章", "Back to All 57 Articles")}</a>
            </div>
            <div class="side-card">
              <h3>${T("其他站内全文", "More Full-Text Articles")}</h3>
              <ul class="side-list">${fullList.filter((x) => x.id !== a.id).slice(0, 6).map((x) => `<li><a href="article.html?id=${esc(x.id)}">${esc(x.title)}</a></li>`).join("")}</ul>
            </div>
          </aside>
        </div>
      `;
    }
  }

  if (PAGE === "about") {
    initAboutBlocks();
    initCertsGrid();
  }

  if (PAGE === "contact") {
    initInquiryForm();
  }

  if (PAGE === "sitemap") {
    const root = document.getElementById("sitemap-root");
    if (root) {
      root.innerHTML = `
        <div class="sitemap-card">
          <h2>${T("核心栏目页面", "Core Pages")}</h2>
          <ul>
            <li><a href="index.html">${T("网站首页", "Home")}</a></li>
            <li><a href="products.html">${T("产品中心（15 款主机 + 97 款单气定制目录）", "Products (15 Flagship + 97 Variants)")}</a></li>
            <li><a href="catalog.html">${T("产品选型手册（可导出 PDF）", "Product Selection Manual (PDF)")}</a></li>
            <li><a href="tools.html">${T("工程工具箱（换算器 · 工艺图 · 配置器）", "Engineering Tools")}</a></li>
            <li><a href="solutions.html">${T("行业解决方案中心（20 篇站内全文）", "Industry Solutions (20 Full Texts)")}</a></li>
            <li><a href="cases.html">${T("行业客户案例（9 个完整案例）", "Case Studies (9 Industries)")}</a></li>
            <li><a href="news.html">${T("新闻中心与选型知识（57 篇索引 / 17 篇全文）", "News & Guides (57 Indexed / 17 Full Text)")}</a></li>
            <li><a href="about.html">${T("关于我们与资质认证", "About Us & Certifications")}</a></li>
            <li><a href="contact.html">${T("联系我们与在线留言", "Contact & Online Inquiry")}</a></li>
            <li><a href="sitemap.xml">${T("XML 站点地图（sitemap.xml）", "XML Sitemap (sitemap.xml)")}</a></li>
          </ul>
        </div>
        <div class="sitemap-card">
          <h2>${T("15 款核心在展产品", "15 Flagship Instruments")}</h2>
          <ul>${DATA.products.map((p) => `<li><a href="product.html?id=${esc(p.id)}">${esc(p.name)}（${esc(p.model)}）</a></li>`).join("")}</ul>
        </div>
        <div class="sitemap-card">
          <h2>${T("9 个行业客户案例", "9 Industry Case Studies")}</h2>
          <ul>${DATA.cases.map((c) => `<li><a href="case.html?id=${esc(c.id)}">${esc(c.title)}</a></li>`).join("")}</ul>
        </div>
        <div class="sitemap-card">
          <h2>${T("20 篇完整解决方案", "20 Full-Text Solutions")}</h2>
          <ul>${DB.solutionsFull.map((s) => `<li><a href="solution.html?id=${esc(s.id)}">${esc(s.title)}</a></li>`).join("")}</ul>
        </div>
        <div class="sitemap-card">
          <h2>${IS_EN ? `Full-Text Articles (${DB.newsAll.filter((x) => x.hasFullText).length})` : `站内全文资讯（${DB.newsAll.filter((x) => x.hasFullText).length} 篇）`}</h2>
          <ul>${DB.newsAll.filter((x) => x.hasFullText).map((n) => `<li><a href="article.html?id=${esc(n.id)}">${esc(n.title)}</a></li>`).join("")}</ul>
        </div>
        <div class="sitemap-card">
          <h2>${T("16 项水质监测细分目录", "16 Water-Quality Subcategories")}</h2>
          <ul>${DATA.waterSubcategories.map((w) => `<li><a href="contact.html?subject=${encodeURIComponent(T("咨询水质仪器：", "Water Analyzer Inquiry: ") + w.name)}">${esc(w.name)} →</a></li>`).join("")}</ul>
        </div>
      `;
    }
  }

  /* ------------------------------------------------------------------------
     Global Event Delegation
     ------------------------------------------------------------------------ */
  const searchInput = document.getElementById("site-search-input");
  document.addEventListener("click", (e) => {
    const prodBtn = e.target.closest("[data-open-product]");
    if (prodBtn) return openProductModal(prodBtn.dataset.openProduct);
    const certBtn = e.target.closest("[data-open-cert]");
    if (certBtn) return openCertModal(certBtn.dataset.openCert);
    const cmpBtn = e.target.closest("[data-toggle-compare]");
    if (cmpBtn) return toggleCompare(cmpBtn.dataset.toggleCompare);
    const rmCmp = e.target.closest("[data-remove-compare]");
    if (rmCmp) return toggleCompare(rmCmp.dataset.removeCompare);
    const inqBtn = e.target.closest("[data-inquire-subject]");
    if (inqBtn) return goInquiry(inqBtn.dataset.inquireSubject);
    const qsBtn = e.target.closest("[data-quick-search]");
    if (qsBtn && searchInput) {
      searchInput.value = qsBtn.dataset.quickSearch;
      runSearch(qsBtn.dataset.quickSearch);
    }
  });

  document.getElementById("copy-address-btn")?.addEventListener("click", () => copyText(DATA.company.address, T("公司地址已复制", "Address copied")));

  /* ------------------------------------------------------------------------
     Global Search Engine (all 10 products, 97 variants, 44 gases, 9 cases,
     20 solutions, 57 news entries, 2 certs, and all 8 main pages)
     ------------------------------------------------------------------------ */
  function queryIndex(raw) {
    const normSub = (v) => String(v || "").toLowerCase().replace(/₀/g,"0").replace(/₁/g,"1").replace(/₂/g,"2").replace(/₃/g,"3").replace(/₄/g,"4").replace(/₅/g,"5").replace(/₆/g,"6").replace(/₇/g,"7").replace(/₈/g,"8").replace(/₉/g,"9");
    const q = normSub(raw).trim();
    const hits = [];
    const navPages = [
      { kind: T("页面", "Page"), title: T("产品选型手册（可导出 PDF）", "Product Selection Manual (PDF)"), meta: "catalog.html", href: "catalog.html" },
      { kind: T("页面", "Page"), title: T("工程工具箱（换算器 · 工艺图 · 配置器）", "Engineering Tools (Converter · Process Maps · Configurator)"), meta: "tools.html", href: "tools.html" },
      { kind: T("页面", "Page"), title: T("产品中心（15 款主机 + 97 单气型号）", "Products (15 Flagship + 97 Variants)"), meta: "products.html", href: "products.html" },
      { kind: T("页面", "Page"), title: T("行业解决方案（20 篇站内全文）", "Solutions (20 Full Texts)"), meta: "solutions.html", href: "solutions.html" },
      { kind: T("页面", "Page"), title: T("行业客户案例（9 大行业）", "Case Studies (9 Industries)"), meta: "cases.html", href: "cases.html" },
      { kind: T("页面", "Page"), title: T("新闻中心与选型知识（57 篇）", "News & Guides (57 Indexed)"), meta: "news.html", href: "news.html" },
      { kind: T("页面", "Page"), title: T("关于我们与资质认证", "About Us & Certifications"), meta: "about.html", href: "about.html" },
      { kind: T("页面", "Page"), title: T("联系我们与在线留言", "Contact & Online Inquiry"), meta: "contact.html", href: "contact.html" },
      { kind: T("页面", "Page"), title: T("完整网站地图", "Full Sitemap"), meta: "sitemap.html", href: "sitemap.html" }
    ];
    if (!q) {
      navPages.forEach((p) => hits.push(p));
      DATA.products.slice(0, 5).forEach((p) => hits.push({ kind: T("产品", "Product"), title: IS_EN ? `${p.name} (${p.model})` : `${p.name}（${p.model}）`, meta: p.categoryLabel, href: `product.html?id=${p.id}` }));
      return hits;
    }
    DATA.products.forEach((p) => {
      if (normSub(`${p.name} ${p.model} ${p.categoryLabel} ${p.subcategory} ${p.summary} ${p.description} ${p.specs.flat().join(" ")}`).includes(q)) {
        hits.push({ kind: T("产品", "Product"), title: IS_EN ? `${p.name} (${p.model})` : `${p.name}（${p.model}）`, meta: p.categoryLabel, href: `product.html?id=${p.id}` });
      }
    });
    DB.productVariants.forEach((v) => {
      if (normSub(v.name).includes(q)) hits.push({ kind: T("单气型号", "Variant"), title: v.name, meta: v.group, href: `product.html?id=${v.refProduct}` });
    });
    Object.entries(DATA.detectableGases).forEach(([group, gases]) => {
      gases.forEach((g) => {
        if (normSub(g).includes(q)) hits.push({ kind: T("气体", "Gas"), title: g, meta: `${group} · ${T("点击询价", "Click to inquire")}`, gas: g });
      });
    });
    DATA.cases.forEach((c) => {
      if (normSub(`${c.title} ${c.gases} ${c.summary}`).includes(q)) hits.push({ kind: T("案例", "Case"), title: c.title, meta: c.groupLabel, href: `case.html?id=${c.id}` });
    });
    DB.solutionsFull.forEach((s) => {
      if (normSub(`${s.title} ${s.tag} ${s.summary}`).includes(q)) hits.push({ kind: T("方案", "Solution"), title: s.title, meta: `${s.tag} · ${s.date}`, href: `solution.html?id=${s.id}` });
    });
    DATA.certifications.forEach((c) => {
      if (normSub(`${c.title} ${c.certNo} ${c.marking} ${c.issuer}`).includes(q)) hits.push({ kind: T("证书", "Cert"), title: c.title, meta: c.certNo, href: "about.html#certifications" });
    });
    DB.newsAll.forEach((n) => {
      if (normSub(n.title).includes(q)) {
        hits.push({ kind: n.hasFullText ? T("全文", "Article") : T("目录", "Index"), title: n.title, meta: n.date || n.category, href: `article.html?id=${n.id}`, ext: false });
      }
    });
    navPages.forEach((p) => { if (p.title.toLowerCase().includes(q)) hits.push(p); });
    return hits;
  }

  function executeHit(h) {
    if (h.gas) return goInquiry(IS_EN ? `Gas Inquiry: ${h.gas}` : `咨询检测气体：${h.gas}`);
    if (h.ext) window.open(h.href, "_blank", "noopener,noreferrer");
    else if (h.href) window.location.href = h.href;
  }

  const searchForm = document.getElementById("site-search-form");
  const searchTray = document.getElementById("search-results");
  const searchSummary = document.getElementById("search-results-summary");
  const searchGrid = document.getElementById("search-results-grid");
  const searchClear = document.getElementById("search-clear-btn");

  function runSearch(raw) {
    const q = String(raw || "").trim();
    if (!q || !searchTray || !searchGrid || !searchSummary) { if (searchTray) searchTray.hidden = true; return; }
    window.XSY_I18N?.ensureDb?.().then((loaded) => { if (loaded) DB = loaded; const hits = queryIndex(q); renderInlineHits(q, hits); });
    renderInlineHits(q, queryIndex(q));
  }
  function renderInlineHits(q, hits) {
    searchTray.hidden = false;
    searchSummary.textContent = hits.length ? (IS_EN ? `${hits.length} result(s) for "${q}" (showing top 18)` : `“${q}” 找到 ${hits.length} 条结果（展示前 18 条）`) : (IS_EN ? `No matches found for "${q}".` : `未找到与“${q}”匹配的内容。`);
    searchGrid.innerHTML = "";
    hits.slice(0, 18).forEach((h) => {
      const el = document.createElement(h.gas ? "button" : "a");
      el.className = "search-hit";
      if (h.gas) { el.type = "button"; el.addEventListener("click", () => executeHit(h)); }
      else { el.href = h.href; if (h.ext) { el.target = "_blank"; el.rel = "noopener noreferrer"; } }
      el.innerHTML = `<span class="search-hit-kind">${esc(h.kind)}</span><span class="search-hit-title">${esc(h.title)}</span><span class="search-hit-meta">${esc(h.meta)}</span>`;
      searchGrid.append(el);
    });
  }

  searchForm?.addEventListener("submit", (e) => { e.preventDefault(); runSearch(searchInput?.value || ""); });
  searchClear?.addEventListener("click", () => { if (searchInput) searchInput.value = ""; if (searchTray) searchTray.hidden = true; searchInput?.focus(); });

  /* Command Palette (⌘K) */
  const cmdDialog = document.getElementById("cmd-dialog");
  const cmdInput = document.getElementById("cmd-input");
  const cmdResults = document.getElementById("cmd-results");
  let cmdHits = [];
  let cmdActive = 0;

  function renderCmdResults() {
    if (!cmdResults) return;
    cmdHits = queryIndex(cmdInput?.value || "").slice(0, 24);
    cmdActive = 0;
    if (!cmdHits.length) {
      cmdResults.innerHTML = `<p style="padding:1rem;font-size:0.88rem;color:var(--ink-muted);">${T("无匹配结果，请尝试型号（N619 / MN19 / MA19）或气体名（硫化氢 / 氨气）。", "No matches found. Try a model (N619 / MN19 / MA19) or gas (H2S / Ammonia / VOC).")}</p>`;
      return;
    }
    cmdResults.innerHTML = cmdHits.map((h, i) => `
      <button type="button" role="option" aria-selected="${i === 0 ? "true" : "false"}" class="cmd-item${i === 0 ? " is-active" : ""}" data-cmd-idx="${i}">
        <span class="cmd-kind">${esc(h.kind)}</span>
        <span class="cmd-title">${esc(h.title)}</span>
        <span class="cmd-meta">${esc(h.meta)}</span>
      </button>
    `).join("");
  }
  function openCmdPalette() {
    if (!cmdDialog || cmdDialog.open) return;
    cmdDialog.showModal();
    renderCmdResults();
    window.XSY_I18N?.ensureDb?.().then((loaded) => { if (loaded) { DB = loaded; renderCmdResults(); } });
    cmdInput?.focus();
  }
  document.getElementById("cmd-open-btn")?.addEventListener("click", openCmdPalette);
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdDialog?.open) cmdDialog.close();
      else openCmdPalette();
    }
  });
  cmdInput?.addEventListener("input", renderCmdResults);
  cmdInput?.addEventListener("keydown", (e) => {
    if (!cmdHits.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      cmdActive = (cmdActive + (e.key === "ArrowDown" ? 1 : -1) + cmdHits.length) % cmdHits.length;
      cmdResults?.querySelectorAll("[data-cmd-idx]").forEach((el, i) => {
        el.classList.toggle("is-active", i === cmdActive);
        el.setAttribute("aria-selected", i === cmdActive ? "true" : "false");
        if (i === cmdActive) el.scrollIntoView({ block: "nearest" });
      });
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = cmdHits[cmdActive];
      cmdDialog?.close();
      if (chosen) executeHit(chosen);
    }
  });
  cmdResults?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cmd-idx]");
    if (!b) return;
    const chosen = cmdHits[Number(b.dataset.cmdIdx)];
    cmdDialog?.close();
    if (chosen) executeHit(chosen);
  });

  /* ------------------------------------------------------------------------
     Control-Room Dark Mode, Persistent RFQ Basket & Offline PWA Registration
     ------------------------------------------------------------------------ */
  const syncThemeButtons = () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.textContent = isDark ? "☀" : "☾";
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    });
  };
  document.addEventListener("click", (e) => {
    const tBtn = e.target.closest("[data-theme-toggle]");
    if (!tBtn) return;
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("xsy_theme", next); } catch {}
    syncThemeButtons();
  });
  syncThemeButtons();

  const RFQ_KEY = "xsy_rfq_items";
  let rfqItems = [];
  try {
    const saved = JSON.parse(localStorage.getItem(RFQ_KEY) || "[]");
    if (Array.isArray(saved)) rfqItems = saved;
  } catch {}
  const saveRfq = () => { try { localStorage.setItem(RFQ_KEY, JSON.stringify(rfqItems)); } catch {} };
  const syncRfqBadges = () => {
    const total = rfqItems.reduce((s, x) => s + (Number(x.qty) || 1), 0);
    document.querySelectorAll("[data-rfq-count]").forEach((el) => {
      el.textContent = String(total);
      el.setAttribute("data-empty", total === 0 ? "true" : "false");
    });
  };
  const rfqDialog = document.getElementById("rfq-dialog");
  const rfqBody = document.getElementById("rfq-dialog-body");
  const renderRfqModal = () => {
    if (!rfqBody) return;
    if (!rfqItems.length) {
      rfqBody.innerHTML = `<p class="field-hint">${T("RFQ 清单为空。可在产品卡片、产品详情页、单气目录或工程配置器中点击“+ RFQ”添加。", "Your RFQ basket is empty. Click \"+ RFQ\" on any product, variant, or configurator build.")}</p>`;
      return;
    }
    rfqBody.innerHTML = `
      <div class="table-scroll">
        <table class="spec-table">
          <thead><tr><th scope="col">${T("项目 / 型号", "Item / Model")}</th><th scope="col">${T("配置备注", "Notes")}</th><th scope="col">${T("数量", "Qty")}</th><th scope="col">${T("操作", "Remove")}</th></tr></thead>
          <tbody>
            ${rfqItems.map((it, idx) => `
              <tr>
                <th scope="row">${esc(it.name)}<br><span class="mono" style="font-size:0.74rem;color:var(--cobalt);">${esc(it.model || "")}</span></th>
                <td>${esc(it.note || "—")}</td>
                <td><div class="qty-stepper"><button type="button" data-rfq-dec="${idx}" aria-label="${T("减少", "Decrease")}">−</button><span>${it.qty}</span><button type="button" data-rfq-inc="${idx}" aria-label="${T("增加", "Increase")}">+</button></div></td>
                <td><button type="button" class="btn btn-ghost btn-xs" data-rfq-del="${idx}">×</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  };
  const rfqToText = () => rfqItems.map((it, i) => `${i + 1}. ${it.name} (${it.model || "-"}) × ${it.qty}${it.note ? ` [${it.note}]` : ""}`).join("\n");
  const rfqToCsv = () => {
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [[T("序号", "#"), T("产品名称", "Product"), T("型号", "Model"), T("数量", "Qty"), T("备注", "Notes")]];
    rfqItems.forEach((it, i) => rows.push([i + 1, it.name, it.model || "", it.qty, it.note || ""]));
    return "\uFEFF" + rows.map((r) => r.map(q).join(",")).join("\r\n");
  };
  const addRfqItem = ({ id, name, model = "", note = "", qty = 1 }) => {
    const key = String(id || `${name}-${model}-${note}`);
    const existing = rfqItems.find((x) => x.id === key);
    if (existing) existing.qty = (Number(existing.qty) || 1) + (Number(qty) || 1);
    else rfqItems.push({ id: key, name, model, note, qty: Math.max(1, Number(qty) || 1) });
    saveRfq();
    syncRfqBadges();
    showToast(T(`已加入 RFQ 清单（${rfqItems.length} 项）`, `Added to RFQ basket (${rfqItems.length} item(s))`));
  };
  window.XSY_RFQ = { add: addRfqItem, items: () => rfqItems.slice() };

  document.addEventListener("click", (e) => {
    const qBtn = e.target.closest("[data-rfq-quick]");
    if (qBtn) {
      const p = DATA.products.find((x) => x.id === qBtn.dataset.rfqQuick);
      if (p) addRfqItem({ id: p.id, name: p.name, model: p.model });
      return;
    }
    const vBtn = e.target.closest("[data-rfq-variant]");
    if (vBtn) {
      addRfqItem({ id: vBtn.dataset.rfqVariant, name: vBtn.dataset.rfqVname, model: T("单气定制", "Single-Gas"), note: vBtn.dataset.rfqVgroup });
      return;
    }
    const openRfq = e.target.closest("[data-open-rfq]");
    if (openRfq && rfqDialog) { renderRfqModal(); rfqDialog.showModal(); return; }
    const dec = e.target.closest("[data-rfq-dec]");
    if (dec) { const i = Number(dec.dataset.rfqDec); if (rfqItems[i]) { rfqItems[i].qty = Math.max(1, rfqItems[i].qty - 1); saveRfq(); syncRfqBadges(); renderRfqModal(); } return; }
    const inc = e.target.closest("[data-rfq-inc]");
    if (inc) { const i = Number(inc.dataset.rfqInc); if (rfqItems[i]) { rfqItems[i].qty += 1; saveRfq(); syncRfqBadges(); renderRfqModal(); } return; }
    const del = e.target.closest("[data-rfq-del]");
    if (del) { rfqItems.splice(Number(del.dataset.rfqDel), 1); saveRfq(); syncRfqBadges(); renderRfqModal(); }
  });
  document.getElementById("rfq-clear-btn")?.addEventListener("click", () => { rfqItems = []; saveRfq(); syncRfqBadges(); renderRfqModal(); showToast(T("已清空 RFQ 清单", "RFQ basket cleared")); });
  document.getElementById("rfq-copy-btn")?.addEventListener("click", () => copyText(rfqToText(), T("RFQ 清单已复制", "RFQ list copied")));
  document.getElementById("rfq-csv-btn")?.addEventListener("click", () => {
    if (!rfqItems.length) return;
    const blob = new Blob([rfqToCsv()], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = IS_EN ? "xinshiyuan-rfq-list.csv" : "芯世源-RFQ询价清单.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast(T("已导出 CSV 文件", "CSV exported"));
  });
  document.getElementById("rfq-send-btn")?.addEventListener("click", () => {
    if (!rfqItems.length) return;
    rfqDialog?.close();
    goInquiry(IS_EN ? `Project RFQ (${rfqItems.length} item(s))` : `项目 RFQ 清单询价（共 ${rfqItems.length} 项）`, rfqToText());
  });
  syncRfqBadges();

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
    navigator.serviceWorker.register(`${ASSET_ROOT}sw.js`).catch(() => {});
  }

  // Sync persisted compare dock on load
  syncCompareUI();
});
