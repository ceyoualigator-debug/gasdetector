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
     Scroll progress indicator fallback (native CSS scroll-timeline preferred)
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scroll-progress");
  if (progressBar && !CSS.supports("animation-timeline", "scroll()")) {
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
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

  async function copyText(text, successMsg = "已复制到剪贴板") {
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
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("复制失败，请手动选中复制");
    }
    ta.remove();
  }

  function pictureHTML(item, { lazy = true, cls = "", attrs = "" } = {}) {
    const loadAttr = lazy ? 'loading="lazy" decoding="async"' : 'decoding="async"';
    const classAttr = cls ? `class="${esc(cls)}"` : "";
    const dimAttrs = item.w && item.h ? `width="${item.w}" height="${item.h}"` : "";
    const imgTag = `<img src="${esc(`${item.imgBase}.${item.imgExt}`)}" alt="${esc(item.alt)}" ${dimAttrs} ${classAttr} ${loadAttr} ${attrs}>`;
    if (item.onlyOrig) return imgTag;
    return `<picture><source type="image/webp" srcset="${esc(item.imgBase)}.webp">${imgTag}</picture>`;
  }

  /* ------------------------------------------------------------------------
     Adaptive Header (inline vs native popover menu based on real fit)
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const headerInner = header?.querySelector(".header-inner");
  const siteMenu = document.getElementById("site-menu");
  let lastHeaderWidth = 0;

  function syncHeaderLayout(force = false) {
    if (!header || !headerInner || !siteMenu) return;
    const width = header.clientWidth;
    const isCurrentlyWide = header.classList.contains("is-wide");
    if (!force && !isCurrentlyWide && width <= lastHeaderWidth && lastHeaderWidth !== 0) return;
    lastHeaderWidth = width;

    let wasOpen = false;
    try { wasOpen = !isCurrentlyWide && siteMenu.matches(":popover-open"); } catch { /* ignore */ }

    header.classList.add("is-measuring", "is-wide");
    siteMenu.removeAttribute("popover");
    const fits = headerInner.scrollWidth <= headerInner.clientWidth + 1;

    if (!fits) {
      header.classList.remove("is-wide");
      siteMenu.setAttribute("popover", "auto");
      if (wasOpen && typeof siteMenu.showPopover === "function") {
        try { siteMenu.showPopover(); } catch { /* ignore */ }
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
    backToTopBtn?.addEventListener("click", () => {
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
      dialog.addEventListener("pointerdown", (e) => { pressedOutside = isOutside(e, dialog); });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  }
  document.querySelectorAll("dialog").forEach((d) => {
    d.addEventListener("close", () => { d.returnValue = ""; });
  });

  /* ------------------------------------------------------------------------
     Hero Spotlight Carousel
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
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      return best;
    }

    function updateMarkers(idx) {
      markers.forEach((m, i) => m.setAttribute("aria-current", i === idx ? "true" : "false"));
    }

    function goToSlide(idx) {
      const wrapped = (idx + slides.length) % slides.length;
      pendingTarget = wrapped;
      updateMarkers(wrapped);
      const slide = slides[wrapped];
      heroTrack.scrollTo({ left: slide.offsetLeft, behavior: prefersReducedMotion() ? "auto" : "smooth" });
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
        scrollRaf = requestAnimationFrame(() => { updateMarkers(nearestIndex()); scrollRaf = 0; });
      }
      if (!("onscrollend" in window)) {
        clearTimeout(settleTimer);
        settleTimer = window.setTimeout(onSettle, 140);
      }
    }, { passive: true });
    if ("onscrollend" in window) heroTrack.addEventListener("scrollend", onSettle);

    document.querySelectorAll("[data-carousel-dir]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const base = pendingTarget !== null ? pendingTarget : nearestIndex();
        goToSlide(base + (btn.dataset.carouselDir === "next" ? 1 : -1));
      });
    });
  }

  /* ------------------------------------------------------------------------
     Side-by-Side Comparison State (up to 3 models)
     ------------------------------------------------------------------------ */
  const MAX_COMPARE = 3;
  const compareIds = [];
  const compareDock = document.getElementById("compare-dock");
  const comparePills = document.getElementById("compare-dock-pills");
  const compareDialog = document.getElementById("compare-dialog");
  let activeProductModalId = null;

  function syncCompareUI() {
    document.querySelectorAll("[data-toggle-compare]").forEach((btn) => {
      const id = btn.dataset.toggleCompare;
      const inList = compareIds.includes(id);
      btn.setAttribute("aria-pressed", inList ? "true" : "false");
      if (btn.classList.contains("compare-toggle")) {
        btn.textContent = inList ? "✓ 已对比" : "+ 对比";
      } else {
        btn.textContent = inList ? "已选对比" : "+ 对比";
      }
    });

    document.querySelectorAll(".product-card").forEach((card) => {
      card.classList.toggle("is-compared", compareIds.includes(card.dataset.prodId));
    });

    const pdCmpBtn = document.getElementById("pd-compare-btn");
    if (pdCmpBtn && activeProductModalId) {
      const inList = compareIds.includes(activeProductModalId);
      pdCmpBtn.textContent = inList ? "✓ 已加入对比" : "+ 加入对比";
    }

    if (!compareDock || !comparePills) return;
    compareDock.hidden = compareIds.length === 0;
    comparePills.innerHTML = compareIds.map((id) => {
      const p = DATA.products.find((item) => item.id === id);
      if (!p) return "";
      return `<span class="compare-dock-pill">${esc(p.model)} <button type="button" data-remove-compare="${esc(id)}" aria-label="移除 ${esc(p.model)}">×</button></span>`;
    }).join("");
    const openBtn = document.getElementById("open-compare-btn");
    if (openBtn) openBtn.textContent = `并排对比（${compareIds.length}/${MAX_COMPARE}）`;
  }

  function toggleCompare(id) {
    const idx = compareIds.indexOf(id);
    if (idx !== -1) {
      compareIds.splice(idx, 1);
      showToast("已移出对比栏");
    } else {
      if (compareIds.length >= MAX_COMPARE) {
        showToast(`最多同时对比 ${MAX_COMPARE} 款型号`);
        return;
      }
      compareIds.push(id);
      showToast(`已加入对比（${compareIds.length}/${MAX_COMPARE}）`);
    }
    syncCompareUI();
  }

  function openCompareDialog() {
    if (!compareIds.length || !compareDialog) return;
    const selected = compareIds.map((id) => DATA.products.find((p) => p.id === id)).filter(Boolean);
    const rows = [
      ["类别", (p) => p.categoryLabel],
      ["部署方式", (p) => p.deploymentLabel],
      ["量程或通道", (p) => p.matrix.range],
      ["精度 / 漂移", (p) => p.matrix.accuracy],
      ["响应 / 采样", (p) => p.matrix.response],
      ["防护等级", (p) => p.matrix.protection],
      ["信号输出", (p) => p.matrix.output],
      ["供电功耗", (p) => p.matrix.power],
      ["外形尺寸", (p) => p.matrix.size],
      ["防爆 / 特点备注", (p) => p.matrix.ex]
    ];

    document.getElementById("compare-dialog-body").innerHTML = `
      <div class="table-scroll">
        <table class="spec-table">
          <caption>所选 ${selected.length} 款型号关键参数横向对照</caption>
          <thead>
            <tr>
              <th scope="col">对比项</th>
              ${selected.map((p) => `<th scope="col">${esc(p.name)}<br><span class="mono" style="color:#7dd3fc;font-weight:500;">${esc(p.model)}</span></th>`).join("")}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">实物外观</th>
              ${selected.map((p) => `<td><div style="block-size:96px;display:flex;align-items:center;justify-content:center;background:var(--studio);border-radius:8px;padding:6px;">${pictureHTML(p, { lazy: false, attrs: 'style="max-block-size:84px;inline-size:auto;object-fit:contain;mix-blend-mode:multiply;"' })}</div></td>`).join("")}
            </tr>
            ${rows.map(([label, fn]) => `<tr><th scope="row">${esc(label)}</th>${selected.map((p) => `<td>${esc(fn(p))}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("compare-inquire-btn").onclick = () => {
      compareDialog.close();
      const models = selected.map((p) => `${p.name}（${p.model}）`).join("、");
      prefillInquiry(`批量对比询价：${selected.map((p) => p.model).join(" / ")}`, `关注对比型号：${models}\n请提供选型建议与报价。`);
    };

    compareDialog.showModal();
  }

  document.getElementById("open-compare-btn")?.addEventListener("click", openCompareDialog);
  document.getElementById("clear-compare-btn")?.addEventListener("click", () => {
    compareIds.length = 0;
    syncCompareUI();
    showToast("已清空对比栏");
  });

  /* ------------------------------------------------------------------------
     Interactive 3-Step Model Selector Wizard
     ------------------------------------------------------------------------ */
  const wizardState = { medium: "any", deployment: "any", tag: "any" };
  const wizardResultsEl = document.getElementById("wizard-results");
  const TAG_LABELS = {
    explosion: "防爆相关标识/设计",
    multi: "多参数/多通道同测",
    "high-temp": "高温烟气工况",
    "anti-bio": "防生物附着 >8 周"
  };

  function renderWizardResults() {
    if (!wizardResultsEl) return;
    const matched = DATA.products.filter((p) => {
      if (wizardState.medium !== "any" && p.medium !== wizardState.medium) return false;
      if (wizardState.deployment !== "any" && p.deployment !== wizardState.deployment) return false;
      if (wizardState.tag !== "any" && !p.wizardTags.includes(wizardState.tag)) return false;
      return true;
    });

    if (!matched.length) {
      wizardResultsEl.innerHTML = `<p class="wizard-results-head">暂无同时满足上述全部条件的标准在展型号；可点击“重置条件”或 <button type="button" class="btn btn-ghost btn-xs" data-inquire-subject="咨询定制监测方案">发起定制咨询</button>（支持 1000+ 种需求订制）。</p>`;
      return;
    }

    const activeCriteria = [
      wizardState.medium !== "any" ? "监测对象匹配" : "",
      wizardState.deployment !== "any" ? "部署方式匹配" : "",
      wizardState.tag !== "any" ? (TAG_LABELS[wizardState.tag] || "") : ""
    ].filter(Boolean);

    wizardResultsEl.innerHTML = `
      <div class="wizard-results-head">匹配到 <strong>${matched.length}</strong> 款在展型号${activeCriteria.length ? `（${esc(activeCriteria.join(" · "))}）` : "（当前为全部型号，可点击上方条件快速收窄）"}：</div>
      <div class="wizard-rec-grid">
        ${matched.slice(0, 6).map((p) => `
          <div class="wizard-rec-card">
            <div class="wizard-rec-top">
              <span class="wizard-rec-title">${esc(p.name)}</span>
              <span class="model-code">${esc(p.model)}</span>
            </div>
            <div class="wizard-rec-reasons">${esc(p.highlights.join(" · "))}</div>
            <div style="display:flex;gap:0.4rem;margin-block-start:0.2rem;">
              <button type="button" class="btn btn-secondary btn-xs" data-open-product="${esc(p.id)}">查看参数</button>
              <button type="button" class="btn btn-ghost btn-xs" data-toggle-compare="${esc(p.id)}">+ 对比</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;
    syncCompareUI();
  }

  document.querySelectorAll("[data-wizard-group]").forEach((groupEl) => {
    const key = groupEl.dataset.wizardGroup;
    groupEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-wizard-val]");
      if (!btn) return;
      wizardState[key] = btn.dataset.wizardVal;
      groupEl.querySelectorAll("[data-wizard-val]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      renderWizardResults();
    });
  });

  document.getElementById("wizard-reset-btn")?.addEventListener("click", () => {
    wizardState.medium = "any";
    wizardState.deployment = "any";
    wizardState.tag = "any";
    document.querySelectorAll("[data-wizard-group]").forEach((g) => {
      g.querySelectorAll("[data-wizard-val]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.wizardVal === "any" ? "true" : "false"));
    });
    renderWizardResults();
  });

  /* ------------------------------------------------------------------------
     Products Grid, Category Tabs & Master Spec Matrix
     ------------------------------------------------------------------------ */
  const productTabs = document.getElementById("product-tabs");
  const productGrid = document.getElementById("product-grid");

  function countForCat(catId) {
    return catId === "all" ? DATA.products.length : DATA.products.filter((p) => p.category === catId).length;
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
    productGrid.innerHTML = DATA.products.map((p) => `
      <article class="product-card" data-cat="${esc(p.category)}" data-prod-id="${esc(p.id)}">
        <div class="product-media">
          <span class="deploy-chip">${esc(p.deploymentLabel)}</span>
          <button type="button" class="compare-toggle" data-toggle-compare="${esc(p.id)}" aria-pressed="false" aria-label="对比 ${esc(p.name)} ${esc(p.model)}">+ 对比</button>
          ${pictureHTML(p, { lazy: true })}
        </div>
        <div class="product-meta">
          <span class="cat-badge" data-cat="${esc(p.category)}">${esc(p.categoryLabel)}</span>
          <span class="model-code">${esc(p.model)}</span>
        </div>
        <h3 class="product-title">${esc(p.name)}</h3>
        <div class="product-body">
          <p class="product-summary">${esc(p.summary)}</p>
          <div class="spec-pills">${p.highlights.map((h) => `<span class="spec-pill">${esc(h)}</span>`).join("")}</div>
        </div>
        <div class="product-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-open-product="${esc(p.id)}">查看参数详情</button>
          <button type="button" class="btn btn-primary btn-sm" data-inquire-subject="咨询 ${esc(p.name)}（${esc(p.model)}）">询价</button>
        </div>
      </article>
    `).join("");
  }

  const matrixTbody = document.getElementById("matrix-tbody");
  if (matrixTbody) {
    matrixTbody.innerHTML = DATA.products.map((p) => `
      <tr>
        <th scope="row">${esc(p.name)}<br><span class="model-code">${esc(p.model)}</span></th>
        <td data-label="类别 / 部署">${esc(p.categoryLabel)} · ${esc(p.deploymentLabel)}</td>
        <td data-label="量程或通道">${esc(p.matrix.range)}</td>
        <td data-label="精度 / 漂移">${esc(p.matrix.accuracy)}</td>
        <td data-label="响应 / 采样">${esc(p.matrix.response)}</td>
        <td data-label="防护等级">${esc(p.matrix.protection)}</td>
        <td data-label="输出与供电">${esc(p.matrix.output)}<br><span style="color:var(--ink-muted);font-size:0.78rem;">${esc(p.matrix.power)}</span></td>
        <td data-label="操作" style="white-space:nowrap;">
          <button type="button" class="btn btn-ghost btn-xs" data-open-product="${esc(p.id)}">详情</button>
          <button type="button" class="btn btn-secondary btn-xs" data-toggle-compare="${esc(p.id)}" aria-pressed="false">+ 对比</button>
        </td>
      </tr>
    `).join("");
  }

  renderWizardResults();

  // Bento Atlas jump links switch category automatically
  document.querySelectorAll("[data-jump-cat]").forEach((el) => {
    el.addEventListener("click", () => {
      selectCategory(el.dataset.jumpCat, false);
    });
  });

  /* ------------------------------------------------------------------------
     Interactive 45-Gas Encyclopedia
     ------------------------------------------------------------------------ */
  const gasGroupsEl = document.getElementById("gas-groups");
  const gasFilterInput = document.getElementById("gas-filter-input");

  function renderGasGroups(filter = "") {
    if (!gasGroupsEl) return;
    const q = filter.trim().toLowerCase();
    const html = Object.entries(DATA.detectableGases).map(([group, gases]) => {
      const shown = q ? gases.filter((g) => g.toLowerCase().includes(q)) : gases;
      if (!shown.length) return "";
      return `
        <div class="gas-group-card">
          <div class="gas-group-title">
            <span>${esc(group)}</span>
            <span class="tab-count">${shown.length}</span>
          </div>
          <div class="tag-cloud">
            ${shown.map((g) => `<button type="button" class="chip-btn" data-inquire-subject="咨询检测气体：${esc(g)}">${esc(g)}</button>`).join("")}
          </div>
        </div>
      `;
    }).join("");
    gasGroupsEl.innerHTML = html || `<p class="field-hint">未找到包含“${esc(filter)}”的气体名称；您可直接点击询价说明定制气体需求。</p>`;
  }
  const gasAtlasHeading = document.getElementById("gas-atlas-heading");
  const totalGasCount = Object.values(DATA.detectableGases).reduce((sum, arr) => sum + arr.length, 0);
  if (gasAtlasHeading) gasAtlasHeading.textContent = `可检测气体速查索引（原官网收录 ${totalGasCount} 项）`;
  renderGasGroups();
  gasFilterInput?.addEventListener("input", () => renderGasGroups(gasFilterInput.value));

  const waterSubcatsEl = document.getElementById("water-subcats");
  if (waterSubcatsEl) {
    waterSubcatsEl.innerHTML = DATA.waterSubcategories.map((item) => `
      <a class="chip-btn" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.name)}</a>
    `).join("");
  }

  /* ------------------------------------------------------------------------
     Interactive System Signal Topology (#architecture)
     ------------------------------------------------------------------------ */
  const archFlowEl = document.getElementById("arch-flow");
  const archInspectorEl = document.getElementById("arch-inspector");

  function renderArchInspector(nodeId) {
    const node = DATA.architectureNodes.find((n) => n.id === nodeId) || DATA.architectureNodes[0];
    if (!node || !archInspectorEl) return;
    archFlowEl?.querySelectorAll("[data-arch-node]").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.archNode === node.id ? "true" : "false");
    });
    const ctaBtn = node.productId
      ? `<button type="button" class="btn btn-glow btn-sm" data-open-product="${esc(node.productId)}">查看关联型号参数</button>`
      : `<button type="button" class="btn btn-glow btn-sm" data-open-case="${esc(node.caseId)}">查看冷链联动案例</button>`;
    archInspectorEl.innerHTML = `
      <div style="display:grid;gap:0.75rem;">
        <span class="arch-layer">${esc(node.layer)}</span>
        <h3>${esc(node.title)}</h3>
        <div class="arch-inspector-models">${esc(node.models)}</div>
        <p>${esc(node.summary)}</p>
        <ul class="arch-points">${node.points.map((pt) => `<li>${esc(pt)}</li>`).join("")}</ul>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
        ${ctaBtn}
        <button type="button" class="btn btn-glass btn-sm" data-inquire-subject="咨询系统架构节点：${esc(node.title)}">咨询集成方案</button>
      </div>
    `;
  }

  if (archFlowEl) {
    archFlowEl.innerHTML = DATA.architectureNodes.map((node, i) => `
      <button type="button" class="arch-node${i === DATA.architectureNodes.length - 1 ? " is-wide" : ""}" data-arch-node="${esc(node.id)}" aria-pressed="${i === 0 ? "true" : "false"}">
        <span class="arch-layer">${esc(node.layer)}</span>
        <span class="arch-node-title">${esc(node.title)}</span>
        <span class="arch-node-models">${esc(node.models)}</span>
      </button>
    `).join("");
    archFlowEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-arch-node]");
      if (btn) renderArchInspector(btn.dataset.archNode);
    });
    renderArchInspector(DATA.architectureNodes[0].id);
  }

  /* ------------------------------------------------------------------------
     Editorial Bento Industry Cases + Category Filter
     ------------------------------------------------------------------------ */
  const caseFiltersEl = document.getElementById("case-filters");
  const caseGrid = document.getElementById("case-grid");

  if (caseFiltersEl) {
    caseFiltersEl.innerHTML = DATA.caseFilters.map((f, i) => `
      <button type="button" class="chip-btn" data-case-filter="${esc(f.id)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(f.label)}</button>
    `).join("");
    caseFiltersEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-case-filter]");
      if (!btn) return;
      const g = btn.dataset.caseFilter;
      caseFiltersEl.querySelectorAll("[data-case-filter]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      caseGrid?.querySelectorAll(".case-card").forEach((card) => {
        card.hidden = g !== "all" && card.dataset.caseGroup !== g;
      });
    });
  }

  if (caseGrid) {
    caseGrid.innerHTML = DATA.cases.map((c, idx) => `
      <article class="case-card${c.featured ? " is-featured" : ""}" data-case-group="${esc(c.group)}">
        <div class="case-media">
          ${pictureHTML(c, { lazy: true })}
          <div class="case-overlay-tags">
            <span class="case-num">CASE ${String(idx + 1).padStart(2, "0")}</span>
            <span class="case-group-pill">${esc(c.groupLabel)}</span>
          </div>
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
     Certifications, About, Pledges, Filterable Solutions & News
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
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-block-start:0.2rem;">
            <button type="button" class="btn btn-secondary btn-sm" data-open-cert="${esc(c.id)}">查看高清原件</button>
            <a class="btn btn-ghost btn-sm" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">原站页面 →</a>
          </div>
        </div>
      </article>
    `).join("");
  }

  const aboutProse = document.getElementById("about-prose");
  if (aboutProse) aboutProse.innerHTML = DATA.company.introParagraphs.slice(0, 3).map((p) => `<p>${esc(p)}</p>`).join("");
  const aboutMission = document.getElementById("about-mission");
  if (aboutMission) aboutMission.textContent = DATA.company.introParagraphs[3];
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

  const solFiltersEl = document.getElementById("solution-filters");
  const solutionGrid = document.getElementById("solution-grid");
  if (solFiltersEl) {
    solFiltersEl.innerHTML = DATA.solutionTags.map((t, i) => `
      <button type="button" class="chip-btn" data-sol-filter="${esc(t)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(t)}</button>
    `).join("");
    solFiltersEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-sol-filter]");
      if (!btn) return;
      const tag = btn.dataset.solFilter;
      solFiltersEl.querySelectorAll("[data-sol-filter]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      solutionGrid?.querySelectorAll(".solution-item").forEach((el) => {
        el.hidden = tag !== "全部" && el.dataset.solTag !== tag;
      });
    });
  }
  if (solutionGrid) {
    solutionGrid.innerHTML = DATA.solutions.map((s) => `
      <a class="solution-item" data-sol-tag="${esc(s.tag)}" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">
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
     Product, Case & Certificate Modals
     ------------------------------------------------------------------------ */
  const productDialog = document.getElementById("product-dialog");
  const caseDialog = document.getElementById("case-dialog");
  const certDialog = document.getElementById("cert-dialog");

  function openProductModal(id) {
    const p = DATA.products.find((item) => item.id === id);
    if (!p || !productDialog) return;
    activeProductModalId = id;
    const catEl = document.getElementById("pd-cat");
    catEl.textContent = p.subcategory || p.categoryLabel;
    catEl.dataset.cat = p.category;
    document.getElementById("product-dialog-title").textContent = p.name;
    document.getElementById("pd-model").textContent = `${p.model} · ${p.deploymentLabel}`;
    document.getElementById("pd-orig-link").href = p.url;
    document.getElementById("pd-compare-btn").onclick = () => toggleCompare(p.id);
    document.getElementById("pd-inquire-btn").onclick = () => {
      productDialog.close();
      prefillInquiry(`咨询 ${p.name}（${p.model}）`);
    };
    syncCompareUI();

    const featuresHTML = p.features.length
      ? `<div><h2 style="font-size:1rem;color:var(--navy);margin-block-end:0.45rem;">主要特点</h2><ul class="dialog-feature-list">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div>`
      : "";
    const specTableHTML = `
      <div class="table-scroll">
        <table class="spec-table">
          <caption>技术参数（摘录自原官网公开参数）</caption>
          <tbody>${p.specs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody>
        </table>
      </div>
    `;
    const waterTableHTML = p.waterTable
      ? `<div class="table-scroll"><table class="spec-table"><caption>MN19-MT 多参数传感器指标（自原官网参数图提取）</caption><thead><tr><th scope="col">监测参数</th><th scope="col">检测原理</th><th scope="col">检测范围</th><th scope="col">响应时间</th><th scope="col">MTBF</th></tr></thead><tbody>${p.waterTable.map((row) => `<tr><th scope="row">${esc(row[0])}</th><td>${esc(row[1])}</td><td>${esc(row[2])}</td><td>${esc(row[3])}</td><td>${esc(row[4])}</td></tr>`).join("")}</tbody></table></div>`
      : "";
    const diagramHTML = p.diagram
      ? `<figure class="diagram-figure"><picture><source type="image/webp" srcset="${esc(p.diagram.imgBase)}.webp"><img src="${esc(p.diagram.imgBase)}.${esc(p.diagram.imgExt)}" alt="${esc(p.diagram.caption)}" width="${p.diagram.w}" height="${p.diagram.h}" loading="lazy"></picture><figcaption>${esc(p.diagram.caption)}</figcaption></figure>`
      : "";

    document.getElementById("pd-body").innerHTML = `
      <div class="dialog-split">
        <div class="dialog-img-frame">${pictureHTML(p, { lazy: false })}</div>
        <div style="display:grid;gap:0.85rem;">
          <p style="font-size:0.94rem;line-height:1.75;color:var(--ink-body);">${esc(p.description)}</p>
          <div class="spec-pills">${p.highlights.map((h) => `<span class="spec-pill">${esc(h)}</span>`).join("")}</div>
        </div>
      </div>
      ${featuresHTML}${waterTableHTML}${specTableHTML}${diagramHTML}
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
      <figure class="diagram-figure">${pictureHTML(c, { lazy: false })}<figcaption>${esc(c.alt)} · ${esc(c.sceneNote)}</figcaption></figure>
      <div class="case-gases"><strong>监测因子：</strong>${esc(c.gases)}</div>
      <div style="display:grid;gap:0.75rem;font-size:0.94rem;line-height:1.8;color:var(--ink-body);">${c.detail.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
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

  function prefillInquiry(subject, bodyText = "") {
    const titleInput = document.getElementById("inq-title");
    const contentInput = document.getElementById("inq-content");
    document.getElementById("inquiry")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    if (titleInput) {
      titleInput.value = subject;
      titleInput.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (contentInput && bodyText) contentInput.value = bodyText;
    window.setTimeout(() => titleInput?.focus({ preventScroll: true }), 260);
    showToast("已为您填入咨询内容");
  }

  /* ------------------------------------------------------------------------
     Global Event Delegation
     ------------------------------------------------------------------------ */
  const searchInput = document.getElementById("site-search-input");
  document.addEventListener("click", (e) => {
    const prodBtn = e.target.closest("[data-open-product]");
    if (prodBtn) return openProductModal(prodBtn.dataset.openProduct);
    const caseBtn = e.target.closest("[data-open-case]");
    if (caseBtn) return openCaseModal(caseBtn.dataset.openCase);
    const certBtn = e.target.closest("[data-open-cert]");
    if (certBtn) return openCertModal(certBtn.dataset.openCert);
    const cmpBtn = e.target.closest("[data-toggle-compare]");
    if (cmpBtn) return toggleCompare(cmpBtn.dataset.toggleCompare);
    const rmCmp = e.target.closest("[data-remove-compare]");
    if (rmCmp) return toggleCompare(rmCmp.dataset.removeCompare);
    const inqBtn = e.target.closest("[data-inquire-subject]");
    if (inqBtn) return prefillInquiry(inqBtn.dataset.inquireSubject);
    const qsBtn = e.target.closest("[data-quick-search]");
    if (qsBtn && searchInput) {
      searchInput.value = qsBtn.dataset.quickSearch;
      runSearch(qsBtn.dataset.quickSearch);
    }
  });

  /* ------------------------------------------------------------------------
     Search Engine (shared between on-page <search> & ⌘K Command Palette)
     ------------------------------------------------------------------------ */
  function queryIndex(raw) {
    const q = String(raw || "").trim().toLowerCase();
    const hits = [];
    const navSections = [
      { title: "产品矩阵与智能选型", meta: "章节 #products", hash: "#products" },
      { title: "全系列参数速查总表", meta: "章节 #specs-overview", hash: "#specs-overview" },
      { title: "监测与报警联动系统架构", meta: "章节 #architecture", hash: "#architecture" },
      { title: "行业客户案例（9 大行业）", meta: "章节 #cases", hash: "#cases" },
      { title: "防爆与检定资质证书", meta: "章节 #certifications", hash: "#certifications" },
      { title: "联系我们与在线留言", meta: "章节 #inquiry", hash: "#inquiry" }
    ];

    if (!q) {
      navSections.forEach((s) => hits.push({ kind: "导航", title: s.title, meta: s.meta, hash: s.hash }));
      DATA.products.slice(0, 6).forEach((p) => hits.push({ kind: "产品", title: `${p.name}（${p.model}）`, meta: p.categoryLabel, productId: p.id }));
      return hits;
    }

    DATA.products.forEach((p) => {
      const hay = `${p.name} ${p.model} ${p.categoryLabel} ${p.subcategory} ${p.summary} ${p.description} ${p.specs.flat().join(" ")}`.toLowerCase();
      if (hay.includes(q)) hits.push({ kind: "产品", title: `${p.name}（${p.model}）`, meta: p.categoryLabel, productId: p.id });
    });
    Object.entries(DATA.detectableGases).forEach(([group, gases]) => {
      gases.forEach((g) => {
        if (g.toLowerCase().includes(q)) hits.push({ kind: "气体", title: g, meta: `${group} · 点击询价`, gas: g });
      });
    });
    DATA.cases.forEach((c) => {
      if (`${c.title} ${c.gases} ${c.summary} ${c.detail.join(" ")}`.toLowerCase().includes(q)) {
        hits.push({ kind: "案例", title: c.title, meta: c.groupLabel, caseId: c.id });
      }
    });
    DATA.certifications.forEach((c) => {
      if (`${c.title} ${c.certNo} ${c.marking} ${c.issuer}`.toLowerCase().includes(q)) {
        hits.push({ kind: "证书", title: c.title, meta: c.certNo, certId: c.id });
      }
    });
    DATA.solutions.forEach((s) => {
      if (`${s.title} ${s.tag}`.toLowerCase().includes(q)) {
        hits.push({ kind: "方案", title: s.title, meta: `${s.tag} · ${s.date}`, href: s.url });
      }
    });
    [...DATA.news.industry, ...DATA.news.selection].forEach((n) => {
      if (n.title.toLowerCase().includes(q)) hits.push({ kind: "知识", title: n.title, meta: n.date, href: n.url });
    });
    navSections.forEach((s) => {
      if (s.title.toLowerCase().includes(q)) hits.push({ kind: "导航", title: s.title, meta: s.meta, hash: s.hash });
    });
    return hits;
  }

  function executeHit(hit) {
    if (hit.productId) return openProductModal(hit.productId);
    if (hit.caseId) return openCaseModal(hit.caseId);
    if (hit.certId) return openCertModal(hit.certId);
    if (hit.gas) return prefillInquiry(`咨询检测气体：${hit.gas}`);
    if (hit.hash) {
      document.querySelector(hit.hash)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      return;
    }
    if (hit.href) window.open(hit.href, "_blank", "noopener,noreferrer");
  }

  const searchForm = document.getElementById("site-search-form");
  const searchTray = document.getElementById("search-results");
  const searchSummary = document.getElementById("search-results-summary");
  const searchGrid = document.getElementById("search-results-grid");
  const searchClear = document.getElementById("search-clear-btn");

  function runSearch(raw) {
    const q = String(raw || "").trim();
    if (!q || !searchTray || !searchGrid || !searchSummary) {
      if (searchTray) searchTray.hidden = true;
      return;
    }
    const hits = queryIndex(q);
    searchTray.hidden = false;
    searchSummary.textContent = hits.length
      ? `“${q}” 找到 ${hits.length} 条相关结果`
      : `未找到与“${q}”直接匹配的内容，您可联系工程师定制咨询。`;
    searchGrid.innerHTML = "";
    hits.slice(0, 18).forEach((h) => {
      const el = document.createElement(h.href ? "a" : "button");
      el.className = "search-hit";
      if (h.href) { el.href = h.href; el.target = "_blank"; el.rel = "noopener noreferrer"; }
      else { el.type = "button"; el.addEventListener("click", () => executeHit(h)); }
      el.innerHTML = `<span class="search-hit-kind">${esc(h.kind)}</span><span class="search-hit-title">${esc(h.title)}</span><span class="search-hit-meta">${esc(h.meta)}</span>`;
      searchGrid.append(el);
    });
  }

  searchForm?.addEventListener("submit", (e) => { e.preventDefault(); runSearch(searchInput?.value || ""); });
  searchClear?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    if (searchTray) searchTray.hidden = true;
    searchInput?.focus();
  });

  /* ------------------------------------------------------------------------
     Command Palette (⌘K / Ctrl+K)
     ------------------------------------------------------------------------ */
  const cmdDialog = document.getElementById("cmd-dialog");
  const cmdInput = document.getElementById("cmd-input");
  const cmdResults = document.getElementById("cmd-results");
  let cmdHits = [];
  let cmdActive = 0;

  function renderCmdResults() {
    if (!cmdResults) return;
    cmdHits = queryIndex(cmdInput?.value || "").slice(0, 20);
    cmdActive = 0;
    if (!cmdHits.length) {
      cmdResults.innerHTML = `<p style="padding:1rem;font-size:0.88rem;color:var(--ink-muted);">无匹配结果，请尝试型号（N619 / MN19 / MA19）或气体名（硫化氢 / 氨气）。</p>`;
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
    if (!cmdDialog) return;
    if (!cmdDialog.open) {
      cmdDialog.showModal();
      renderCmdResults();
      cmdInput?.focus();
    }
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
    const btn = e.target.closest("[data-cmd-idx]");
    if (!btn) return;
    const chosen = cmdHits[Number(btn.dataset.cmdIdx)];
    cmdDialog?.close();
    if (chosen) executeHit(chosen);
  });

  /* ------------------------------------------------------------------------
     Copy address
     ------------------------------------------------------------------------ */
  document.getElementById("copy-address-btn")?.addEventListener("click", () => {
    copyText(DATA.company.address, "公司地址已复制");
  });

  /* ------------------------------------------------------------------------
     Accessible Inquiry Form (:user-invalid + ARIA sync + static preview)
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
      const ids = (el.getAttribute("aria-describedby") || "").split(/\s+/).filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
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
          announced.add(el);
          if (!supportsUserInvalid) el.classList.add("user-invalid-fallback");
          el.setAttribute("aria-invalid", "true");
          linkError(el, true);
        } else {
          el.classList.remove("user-invalid-fallback");
          syncAria(el, false);
        }
      });
      if (firstInvalid) { firstInvalid.focus(); return; }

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
      if (mailtoBtn) mailtoBtn.href = `mailto:${DATA.company.email}?subject=${encodeURIComponent(`[官网询价] ${fd.get("title") || ""}`)}&body=${encodeURIComponent(summary)}`;
      if (inqCopyBtn) inqCopyBtn.onclick = () => copyText(summary, "询价留言摘要已复制");
      confirmDialog?.showModal();
    });
  }

  /* ------------------------------------------------------------------------
     Scrollspy Navigation Highlight
     ------------------------------------------------------------------------ */
  const navLinks = [...document.querySelectorAll('#site-menu a[href^="#"]')];
  const sections = navLinks.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      const visible = entries.filter((en) => en.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (!visible.length) return;
      const activeId = visible[0].target.id;
      navLinks.forEach((a) => {
        if (a.getAttribute("href") === `#${activeId}`) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.25] });
    sections.forEach((sec) => spy.observe(sec));
  }
})();
