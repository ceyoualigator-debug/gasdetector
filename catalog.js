/* ============================================================================
   2026–2027 Editorial A4 Product Selection Manual Renderer (ZH & EN)
   23 deterministic full-bleed / print-calibrated A4 pages with exact TOC numbers
   ============================================================================ */
(window.XSY_I18N?.ready || Promise.resolve()).then(() => {
  "use strict";
  if (document.body.dataset.page !== "catalog") return;

  const IS_EN = Boolean(window.XSY_I18N?.isEn);
  const ROOT = window.XSY_ROOT || "";
  const T = (zh, en) => (IS_EN ? en : zh);
  const DATA = window.XSY_DATA;
  const root = document.getElementById("catalog-root");
  if (!DATA || !root) return;

  const SITE_BASE = "https://ceyoualigator-debug.github.io/gasdetector/";
  const TOTAL_PAGES = 23;
  const REF_PHOTO_IDS = new Set(["pro-voc", "pro-n6190", "pro-xsy-mn100", "pro-fm500", "pro-fma"]);
  const REAL_CASE_IDS = ["case-174", "case-175", "case-176", "case-178"];
  const MANUAL_NAME_ZH = "厦门市芯世源科技有限公司";

  const esc = (s) => String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const fmtPg = (n) => String(n).padStart(2, "0");

  const accentOf = (cat) => {
    if (cat === "dust") return "dust";
    if (cat === "water") return "water";
    return "gas";
  };

  const accentColor = (cat) => {
    if (cat === "dust") return "#b45309";
    if (cat === "water") return "#0e7490";
    return "#1d4ed8";
  };

  const imgTag = (base, ext, alt, extraStyle = "") => {
    const src = `${ROOT}${base}.${ext}`;
    return `<img src="${esc(src)}" alt="${esc(alt)}"${extraStyle ? ` style="${extraStyle}"` : ""} decoding="async">`;
  };

  const pageChrome = (pageNum, sectionLabel, accent, bodyHTML) => `
    <article class="cat-page cat-page-light" data-accent="${esc(accent)}" id="page-${fmtPg(pageNum)}">
      <div class="cat-top-bar" aria-hidden="true"></div>
      <header class="cat-running-head">
        <span class="cat-head-left">
          <span class="cat-head-dot" aria-hidden="true"></span>
          <strong>${esc(DATA.company.name)}</strong>
          <span>·</span>
          <span>${T("2026–2027 产品选型手册", "2026–2027 Product Selection Manual")}</span>
        </span>
        <span>${esc(sectionLabel)}</span>
      </header>
      <div class="cat-inner">
        ${bodyHTML}
      </div>
      <footer class="cat-running-foot">
        <span>${T("全国服务热线：", "Hotline: ")}${esc(DATA.company.hotline)} · ${esc(DATA.company.email)}</span>
        <span>${esc(DATA.company.address)}</span>
        <span class="cat-page-num">${fmtPg(pageNum)} / ${TOTAL_PAGES}</span>
      </footer>
    </article>
  `;

  // Wire toolbar buttons
  document.getElementById("catalog-print-btn")?.addEventListener("click", () => window.print());
  const dlBtn = document.getElementById("catalog-download-btn");
  if (dlBtn && IS_EN && !ROOT) {
    dlBtn.href = "assets/pdf/xinshiyuan-catalog-en-2027.pdf";
    dlBtn.download = "Xiamen-Xinshiyuan-Product-Selection-Manual-2027.pdf";
  }

  const gasCount = DATA.products.filter((p) => p.category === "gas").length;
  const dustCount = DATA.products.filter((p) => p.category === "dust").length;
  const waterCount = DATA.products.filter((p) => p.category === "water").length;

  // ---------------- PAGE 01: FULL-BLEED OBSIDIAN COVER ----------------
  const coverRingsSVG = `
    <svg class="cat-cover-rings" viewBox="0 0 400 400" fill="none" aria-hidden="true">
      <circle cx="200" cy="200" r="185" stroke="#38bdf8" stroke-width="0.7" stroke-dasharray="4 7" opacity="0.45"/>
      <circle cx="200" cy="200" r="142" stroke="#60a5fa" stroke-width="0.9" opacity="0.35"/>
      <circle cx="200" cy="200" r="98" stroke="#38bdf8" stroke-width="0.6" stroke-dasharray="2 5" opacity="0.5"/>
      <line x1="200" y1="0" x2="200" y2="400" stroke="#7dd3fc" stroke-width="0.5" opacity="0.22"/>
      <line x1="0" y1="200" x2="400" y2="200" stroke="#7dd3fc" stroke-width="0.5" opacity="0.22"/>
    </svg>
  `;

  const coverHTML = `
    <article class="cat-page cat-cover" id="page-01">
      <div class="cat-blueprint-grid" aria-hidden="true"></div>
      <div class="cat-cover-accent-rail" aria-hidden="true"></div>
      ${coverRingsSVG}
      <div class="cat-cover-inner">
        <div class="cat-cover-top">
          <div class="cat-logo-plate">
            <img src="${ROOT}assets/img/logo.png" alt="${esc(DATA.company.name)}">
          </div>
          <span class="cat-edition-pill">
            <span class="cat-cover-dot" aria-hidden="true"></span>
            2026–2027 EDITION · ${T("纯净修订版", "CLEAN EDITION")}
          </span>
        </div>

        <div class="cat-cover-hero">
          <div>
            <div class="cat-cover-kicker">${T("SAFETY + ENVIRONMENT", "SAFETY + ENVIRONMENT")}</div>
            <h1 class="cat-cover-title${IS_EN ? " cat-cover-title-en" : ""}">${T("产品选型<br>手册", "Product<br>Selection<br>Manual")}</h1>
            <div class="cat-cover-rule" aria-hidden="true"></div>
            <p class="cat-cover-tagline">${T("专一 · 专业 · 专注<br>提供完善的气体与环境监测解决方案", "Focused · Professional · Dedicated<br>Complete Gas & Environmental Monitoring Solutions")}</p>
            <p class="cat-cover-company"><strong>${esc(DATA.company.name)}</strong>${IS_EN ? "" : "<br>Xiamen Xinshiyuan Technology Co., Ltd."}</p>
          </div>
          <div class="cat-cover-visual">
            <div class="cat-hero-pedestal">
              <img src="${ROOT}assets/img/prod-56-fixed-4in1.png" alt="N619-401 Fixed 4-in-1 Gas Detector">
              <span class="cat-hero-model-tag">FLAGSHIP · N619-401 · Ex db IIC T6 Gb</span>
            </div>
            <div class="cat-cover-badges">
              <span class="cat-cover-badge">CNEx22.5122X</span>
              <span class="cat-cover-badge">IP66 PROTECTION</span>
              <span class="cat-cover-badge">IEC 61508 · SIL 2</span>
              <span class="cat-cover-badge">4–20 mA / RS485</span>
            </div>
          </div>
        </div>

        <div class="cat-cover-kpis">
          <div class="cat-cover-kpi"><strong>15</strong><span>${T("核心参数仪表主机", "Flagship Instruments")}</span></div>
          <div class="cat-cover-kpi"><strong>44</strong><span>${T("常用可检测气体矩阵", "Detectable Gas Matrix")}</span></div>
          <div class="cat-cover-kpi"><strong>97</strong><span>${T("单气定制扩展型号", "Single-Gas Variants")}</span></div>
          <div class="cat-cover-kpi"><strong>20</strong><span>${T("典型工业应用领域", "Industry Sectors")}</span></div>
        </div>

        <div class="cat-cover-footer">
          <div class="cat-cover-contact">
            <div>${T("全国服务热线：", "Hotline: ")}<strong class="tabular">${esc(DATA.company.hotline)}</strong> &nbsp;|&nbsp; ${T("电子邮箱：", "Email: ")}<strong>${esc(DATA.company.email)}</strong></div>
            <div>${T("公司地址：", "Address: ")}${esc(DATA.company.address)}</div>
            <div>${T("在线选型与工具箱：", "Online Portal & Tools: ")}${SITE_BASE}${IS_EN ? "en/" : ""}</div>
          </div>
          <div class="cat-qr-plate">
            <img src="${ROOT}assets/img/qr-wechat.png" alt="WeChat QR Code">
            <span>${T("扫码关注公众号<br>获取选型与报价支持", "Scan on WeChat<br>Engineering & RFQ Support")}</span>
          </div>
        </div>
      </div>
    </article>
  `;

  // ---------------- PAGE 02: ASYMMETRIC TOC WITH EXACT PAGE NUMBERS ----------------
  const tocCoreRows = [
    { idx: "01", title: T("公司简介、企业文化与实景案例", "Company Profile, Culture & Field Sites"), id: "cat-about", pg: 3, color: "#0f3a75" },
    { idx: "02", title: T("15 款核心仪表参数总览矩阵", "Master Portfolio Matrix (15 Instruments)"), id: "cat-matrix", pg: 4, color: "#0f3a75" }
  ];
  const tocProductRows = DATA.products.map((p, i) => ({
    idx: fmtPg(i + 3),
    title: p.name,
    model: p.model,
    id: p.id,
    pg: i + 5,
    color: accentColor(p.category)
  }));
  const tocRefRows = [
    { idx: "18", title: T("可检测气体矩阵（44 项）与 20 大应用领域", "44-Gas Matrix & 20 Application Sectors"), id: "cat-gases", pg: 20, color: "#0e7490" },
    { idx: "19", title: T("系统架构图（已正向矢量重绘）", "Upright Vector System Architecture Diagrams"), id: "cat-diagrams", pg: 21, color: "#0f3a75" },
    { idx: "20", title: T("资质证书与核验记录档案", "Certifications & Verified Records"), id: "cat-certs", pg: 22, color: "#0f3a75" },
    { idx: "21", title: T("封底与技术服务联络方式", "Back Cover & Technical Contact Directory"), id: "page-23", pg: 23, color: "#0f3a75" }
  ];

  const renderTocRow = (r) => `
    <a class="cat-toc-row" href="#${esc(r.id)}" style="--row-accent:${r.color};">
      <span class="cat-toc-idx">${r.idx}</span>
      <span class="cat-toc-title">${esc(r.title)}${r.model ? `<span class="cat-toc-model">${esc(r.model)}</span>` : ""}</span>
      <span class="cat-toc-pg">${fmtPg(r.pg)}</span>
    </a>
  `;

  const tocHTML = `
    <article class="cat-page cat-page-light" data-accent="navy" id="page-02">
      <div class="cat-toc-layout">
        <aside class="cat-toc-sidebar">
          <div>
            <span class="cat-toc-sidebar-en">DIRECTORY · 2026–2027</span>
            <h2>${T("目录", "Contents")}</h2>
            <p style="font-size:8.2pt;color:#b7cde8;line-height:1.65;margin-block-start:3.5mm;">
              ${T("本手册为 23 页标准 A4 排版，涵盖 15 款核心仪表完整参数、44 项气体矩阵、2 张正向矢量架构图及资质档案。点击网页版任意条目可直接跳转对应页。", "A 23-page A4 editorial edition covering 15 flagship datasheets, a 44-gas matrix, 2 upright vector architecture diagrams, and qualification records.")}
            </p>
          </div>
          <div class="cat-legend">
            <div style="font-family:ui-monospace,Menlo,monospace;font-size:6.8pt;letter-spacing:0.12em;color:#7dd3fc;text-transform:uppercase;">${T("产品分类色标", "Category Key")}</div>
            <div class="cat-legend-item"><span class="cat-legend-swatch" style="background:#3b82f6;"></span><span>${T(`气体检测与控制主机（${gasCount} 款）`, `Gas Detection & Control (${gasCount})`)}</span></div>
            <div class="cat-legend-item"><span class="cat-legend-swatch" style="background:#f59e0b;"></span><span>${T(`粉尘浓度监测系列（${dustCount} 款）`, `Dust Monitoring Series (${dustCount})`)}</span></div>
            <div class="cat-legend-item"><span class="cat-legend-swatch" style="background:#06b6d4;"></span><span>${T(`多参数水质分析仪（${waterCount} 款）`, `Water Quality Analyzer (${waterCount})`)}</span></div>
          </div>
          <div class="cat-toc-note">
            <strong>${T("纯净修订版说明", "CLEAN EDITION NOTES")}</strong>
            ${T("• 已彻底移除旧版 PDF 第 22 页残留无关模板文字<br>• 修正旧版目录错位页码（1:1 精准对应当前 A4 页码）<br>• 两张 90° 横置系统图已正向矢量重绘<br>• 证书完整无遮挡呈现，待重扫原件均作如实标注<br>• 已更新现行地址：集美区新源路35-1号厂房", "• Removed unrelated leftover template text from legacy p.22<br>• Fixed TOC numbering (1:1 exact A4 page mapping)<br>• Rebuilt rotated legacy diagrams as upright vectors<br>• Un-cropped certs with transparent pending-scan notes<br>• Updated address: No. 35-1 Xinyuan Rd., Jimei")}
          </div>
        </aside>

        <div class="cat-toc-main">
          <div>
            <div class="cat-toc-group-label">${T("第一部分 · 企业概览与总览", "PART I · OVERVIEW & MASTER INDEX")}</div>
            <div class="cat-toc-list">${tocCoreRows.map(renderTocRow).join("")}</div>
          </div>
          <div>
            <div class="cat-toc-group-label">${T("第二部分 · 核心仪表参数表（15 款）", "PART II · FLAGSHIP INSTRUMENT DATASHEETS (15)")}</div>
            <div class="cat-toc-list">${tocProductRows.map(renderTocRow).join("")}</div>
          </div>
          <div>
            <div class="cat-toc-group-label">${T("第三部分 · 气体矩阵、架构图与资质", "PART III · GAS MATRIX, ARCHITECTURE & CREDENTIALS")}</div>
            <div class="cat-toc-list">${tocRefRows.map(renderTocRow).join("")}</div>
          </div>
          <div class="cat-callout-box" style="margin-block-start:auto;">
            <strong>${T("在线工程工具箱：", "Interactive Online Tools: ")}</strong>
            ${T("访问 ", "Visit ")}<span class="mono">${SITE_BASE}${IS_EN ? "en/" : ""}tools.html</span>
            ${T(" 可使用离线气体单位换算器（ppm ↔ mg/m³ / %LEL）、4 大典型工艺交互监测图及配置清单生成器，导出 RFQ CSV 询价单。", " for the offline ppm ↔ mg/m³ & %LEL converter, 4 facility process maps, and verified instrument configurator with RFQ CSV export.")}
          </div>
        </div>
      </div>
    </article>
  `;

  // ---------------- PAGE 03: COMPANY PROFILE, CULTURE & AUTHENTIC FIELD SITES ----------------
  const realCases = REAL_CASE_IDS.map((id) => DATA.cases.find((c) => c.id === id)).filter(Boolean);
  const aboutBody = `
    <div class="cat-section-header">
      <div>
        <span class="cat-section-kicker">01 · ${T("企业档案与文化", "COMPANY PROFILE & CULTURE")}</span>
        <h2 class="cat-section-title">${T("关于厦门市芯世源科技有限公司", "About Xiamen Xinshiyuan Technology")}</h2>
      </div>
      <span class="cat-badge-pill">${T("安全 + 环保", "Safety + Environment")}</span>
    </div>

    <div class="cat-prose-cols">
      <div>${DATA.company.introParagraphs.slice(0, 2).map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      <div>${DATA.company.introParagraphs.slice(2).map((p) => `<p>${esc(p)}</p>`).join("")}</div>
    </div>

    <div>
      <div class="cat-subhead" style="color:var(--cat-navy);">${T("企业文化 · CORE CULTURE", "CORE CULTURE")}</div>
      <div class="cat-culture-grid">
        ${(DATA.company.culture || []).map((c, idx) => `
          <div class="cat-culture-box">
            <span class="cat-culture-num">${fmtPg(idx + 1)} · ${esc(c.label)}</span>
            <strong>${esc(c.value)}</strong>
          </div>
        `).join("")}
      </div>
    </div>

    <div>
      <div class="cat-subhead" style="color:var(--cat-navy);">${T("三大服务理念 · SERVICE COMMITMENTS", "SERVICE COMMITMENTS")}</div>
      <div class="cat-pledge-row">
        ${(DATA.company.servicePledges || []).map((s) => `
          <div class="cat-pledge">
            <span>${esc(s.index)}</span>
            <strong>${esc(s.title)}</strong>
            <p>${esc(s.detail)}</p>
          </div>
        `).join("")}
      </div>
    </div>

    <div style="margin-block-start:auto;display:grid;gap:2.5mm;">
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:1rem;">
        <div class="cat-subhead" style="color:var(--cat-navy);margin:0;">${T("现场应用实景 · AUTHENTIC FIELD DEPLOYMENTS", "AUTHENTIC FIELD DEPLOYMENTS")}</div>
        <span style="font-size:6.8pt;color:var(--cat-muted);">${T("摘自原官网实拍案例图（污水处理 / 航空航天 / 地下管廊 / 仓储）", "Original authentic case photos")}</span>
      </div>
      <div class="cat-photo-mosaic">
        ${realCases.map((c) => `
          <figure class="cat-photo-tile" style="margin:0;">
            ${imgTag(c.imgBase, c.imgExt, c.alt || c.title)}
            <figcaption><span>${esc(c.title)}</span><small>${T("实景", "Site")}</small></figcaption>
          </figure>
        `).join("")}
      </div>
    </div>
  `;

  // ---------------- PAGE 04: MASTER PORTFOLIO MATRIX ----------------

  const matrixBody = `
    <div class="cat-section-header">
      <div>
        <span class="cat-section-kicker">02 · ${T("产品系列总览", "PORTFOLIO AT A GLANCE")}</span>
        <h2 class="cat-section-title">${T("全系列 15 款核心仪表参数总览表", "Master Portfolio Matrix (15 Flagship Models)")}</h2>
      </div>
      <span class="cat-badge-pill">${T("点击型号跳转详情页", "Click Model to Jump")}</span>
    </div>

    <div class="cat-summary-strip">
      <div class="cat-stat-card" style="--c:#0f3a75;"><strong>15</strong><span>${T("核心参数仪表（10 官网 + 5 手册）", "Flagship Models (10 Web + 5 Manual)")}</span></div>
      <div class="cat-stat-card" style="--c:#1d4ed8;"><strong>${gasCount}</strong><span>${T("气体检测与控制系列", "Gas Detection & Control")}</span></div>
      <div class="cat-stat-card" style="--c:#b45309;"><strong>${dustCount}</strong><span>${T("粉尘浓度监测系列", "Dust Concentration Series")}</span></div>
      <div class="cat-stat-card" style="--c:#0e7490;"><strong>${waterCount}</strong><span>${T("原位多参数水质分析", "Multi-Param Water Analyzer")}</span></div>
    </div>

    <table class="cat-matrix-table">
      <thead>
        <tr>
          <th style="inline-size:5%;">#</th>
          <th style="inline-size:15%;">${T("型号", "Model")}</th>
          <th style="inline-size:21%;">${T("仪表名称", "Instrument Name")}</th>
          <th style="inline-size:11%;">${T("类型", "Category")}</th>
          <th style="inline-size:22%;">${T("量程 / 监测对象", "Range / Targets")}</th>
          <th style="inline-size:19%;">${T("防护 / 防爆 / 输出", "Protection / Ex / Signal")}</th>
          <th style="inline-size:7%;text-align:end;">${T("页码", "Page")}</th>
        </tr>
      </thead>
      <tbody>
        ${DATA.products.map((p, i) => {
          const m = p.matrix || {};
          const catShort = p.category === "dust" ? T("粉尘", "Dust") : p.category === "water" ? T("水质", "Water") : T("气体", "Gas");
          return `
            <tr>
              <td class="m-code">${fmtPg(i + 1)}</td>
              <td class="m-code"><a href="#${esc(p.id)}">${esc(p.model)}</a></td>
              <td class="m-name"><a href="#${esc(p.id)}">${esc(p.name)}</a></td>
              <td><span class="cat-dot-tag" style="color:${accentColor(p.category)};"><i style="background:${accentColor(p.category)};"></i>${esc(catShort)}</span></td>
              <td>${esc(m.range || "—")}</td>
              <td>${esc([m.protection, m.ex && m.ex !== "—" ? m.ex : "", m.output].filter(Boolean).slice(0, 2).join(" · ") || "—")}</td>
              <td class="m-pg"><a href="#${esc(p.id)}">${fmtPg(i + 5)}</a></td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>

    <div class="cat-callout-box">
      <strong>${T("选型与核验说明：", "Selection & Verification Note: ")}</strong>
      ${T("标有“手册新增”的 5 款型号（PID-VOC、N6190、XSY-MN100、N619-FM-500、N619-FM-A）源自公司历史《产品选型手册》新增收录，其参数表如实保留原载文字并标记待核验项（如 p.9 粉尘示值误差 ±90% 疑似笔误、p.8 GB 3836.1-2010 旧标准号及 p.6 ExdIICT6 写法）。另可于网站产品中心查询 97 项按气体拆分的单气定制型号。", "The 5 manual-addition models (PID-VOC, N6190, XSY-MN100, N619-FM-500, N619-FM-A) are incorporated faithfully from the legacy Product Manual with flagged items for engineering confirmation (e.g., p.9 ±90% dust variation note, superseded GB 3836.1-2010, and legacy ExdIICT6 spacing). 97 additional single-gas variant listings are searchable in the online catalog.")}
    </div>
  `;

  // ---------------- PAGES 05–19: 15 FLAGSHIP PRODUCT DATASHEETS ----------------
  const renderSpecTable = (p) => {
    const specs = p.specs || [];
    if (specs.length >= 14) {
      // Compact balanced 4-column paired matrix so 18–20 specs fit comfortably on 1 A4 page
      const rows = [];
      for (let i = 0; i < specs.length; i += 2) {
        const [k1, v1] = specs[i];
        const pair2 = specs[i + 1];
        rows.push(`<tr><th scope="row">${esc(k1)}</th><td>${esc(v1)}</td>${pair2 ? `<th scope="row">${esc(pair2[0])}</th><td>${esc(pair2[1])}</td>` : `<th scope="row"></th><td></td>`}</tr>`);
      }
      return `
        <div class="cat-spec-table-wrap">
          <table class="cat-spec-table is-4col">
            <thead><tr><th colspan="4">${T("技术规格与参数（标准化单位）", "Technical Specifications (Standardized Units)")}</th></tr></thead>
            <tbody>${rows.join("")}</tbody>
          </table>
        </div>
      `;
    }
    return `
      <div class="cat-spec-table-wrap">
        <table class="cat-spec-table">
          <thead><tr><th colspan="2">${T("技术规格与参数（标准化单位）", "Technical Specifications (Standardized Units)")}</th></tr></thead>
          <tbody>${specs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody>
        </table>
      </div>
    `;
  };

  const productPagesHTML = DATA.products.map((p, idx) => {
    const pageNum = idx + 5;
    const chNum = fmtPg(idx + 3);
    const accent = accentOf(p.category);
    const isRefPhoto = REF_PHOTO_IDS.has(p.id);
    const compactMode = (p.specs?.length || 0) >= 14 || Boolean(p.waterTable);

    const body = `
      <div id="${esc(p.id)}" style="display:flex;flex-direction:column;gap:${compactMode ? "3.2mm" : "4.2mm"};flex:1 1 auto;">
        <div class="cat-section-header">
          <div style="min-inline-size:0;">
            <span class="cat-section-kicker">${chNum} · ${esc(p.categoryLabel)} · ${esc(p.deploymentLabel)}</span>
            <h2 class="cat-section-title" style="font-size:${p.name.length > 18 ? "15.5pt" : "18pt"};">${esc(p.name)}</h2>
          </div>
          <span class="cat-model-badge">${esc(p.model)}</span>
        </div>

        <div class="cat-pdp-hero" style="${compactMode ? "grid-template-columns:66mm minmax(0,1fr);" : ""}">
          <div class="cat-studio-stage" style="${compactMode ? "min-block-size:52mm;padding:3.5mm;" : ""}">
            ${imgTag(p.imgBase, p.imgExt, p.alt || p.name, compactMode ? "max-block-size:44mm;" : "")}
            ${isRefPhoto
              ? `<span class="cat-studio-caption">${T("*参考配图：暂以现有系列实拍示意，独立高清图待补充", "*Reference photo from matching series; standalone shot pending")}</span>`
              : `<span class="cat-studio-caption">${esc(p.model)} · ${esc(p.deploymentLabel)}</span>`}
          </div>
          <div class="cat-pdp-overview">
            <p class="cat-pdp-desc" style="${compactMode ? "font-size:7.9pt;line-height:1.52;" : ""}">${esc(p.description)}</p>
            <div class="cat-kpi-grid">
              ${(p.highlights || []).slice(0, 6).map((h) => `<div class="cat-kpi-tile">${esc(h)}</div>`).join("")}
            </div>
          </div>
        </div>

        ${p.features?.length ? `
          <div class="cat-features-box" style="${compactMode ? "padding:2.5mm 3.5mm;" : ""}">
            <div class="cat-subhead">${T("核心技术特点 · KEY FEATURES", "KEY ENGINEERING FEATURES")}</div>
            <ul class="cat-feature-list" style="${compactMode ? "font-size:7.05pt;line-height:1.38;" : ""}">
              ${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}
            </ul>
          </div>
        ` : ""}

        <div class="cat-spec-block">
          ${renderSpecTable(p)}
        </div>

        ${p.waterTable ? `
          <div class="cat-spec-table-wrap">
            <table class="cat-spec-table is-water">
              <thead>
                <tr>
                  <th>${T("监测参数", "Parameter")}</th>
                  <th>${T("检测原理", "Principle")}</th>
                  <th>${T("量程范围", "Range")}</th>
                  <th>${T("响应时间", "Response")}</th>
                  <th>MTBF</th>
                </tr>
              </thead>
              <tbody>
                ${p.waterTable.map((r) => `<tr>${r.map((cell, j) => j === 0 ? `<th scope="row" style="inline-size:18%;">${esc(cell)}</th>` : `<td>${esc(cell)}</td>`).join("")}</tr>`).join("")}
              </tbody>
            </table>
          </div>
        ` : ""}

        <div class="cat-pdp-cta">
          <div>
            <strong>${T("选型咨询与出厂检定报告", "Engineering Selection & Calibration Reports")}</strong> ·
            ${T("热线：", "Hotline: ")}${esc(DATA.company.hotline)}
          </div>
          <span class="mono">${SITE_BASE}${IS_EN ? "en/" : ""}product.html?id=${esc(p.id)}</span>
        </div>
      </div>
    `;

    return pageChrome(pageNum, `${chNum} · ${p.model}`, accent, body);
  }).join("");

  // ---------------- PAGE 20: 44-GAS MATRIX & 20 SECTORS ----------------
  const gasColors = ["#dc2626", "#b45309", "#1d4ed8", "#0e7490"];
  const gasesBody = `
    <div class="cat-section-header" id="cat-gases">
      <div>
        <span class="cat-section-kicker">18 · ${T("气体与行业速查", "GAS & INDUSTRY REFERENCE")}</span>
        <h2 class="cat-section-title">${T("可检测气体矩阵（44 项）与 20 大应用领域", "44-Gas Matrix & 20 Application Sectors")}</h2>
      </div>
      <span class="cat-badge-pill">${T("支持 1000+ 种定制因子", "1,000+ Custom Targets")}</span>
    </div>

    <div class="cat-gas-grid">
      ${Object.entries(DATA.detectableGases).map(([group, gases], idx) => `
        <div class="cat-gas-card" style="--g-color:${gasColors[idx % gasColors.length]};">
          <div class="cat-gas-card-head">
            <strong>${esc(group)}</strong>
            <span class="cat-gas-count">${gases.length} ${T("种", "Gases")}</span>
          </div>
          <div class="cat-gas-pills">
            ${gases.map((g) => `<span class="cat-gas-chip">${esc(g)}</span>`).join("")}
          </div>
        </div>
      `).join("")}
    </div>

    <div class="cat-callout-box" style="margin-block-start:1mm;">
      <strong>${T("扩展定制提示：", "Custom Sensing Note: ")}</strong>
      ${T("除以上 44 种高频标准气体外，公司支持按目标气体种类、量程、供电方式与防爆等级定制 1,000+ 种气体/水质组合方案。官网产品中心同步收录 97 项便携式与在线式单气定制条目，并内置“气体→型号速查器”。", "Beyond these 44 core gases, Xiamen Xinshiyuan tailors 1,000+ gas and water-quality configurations by target compound, range, power, and Ex rating. Browse 97 single-gas SKUs and the interactive Gas-to-Model Finder online.")}
    </div>

    <div style="margin-block-start:auto;display:grid;gap:3mm;" id="cat-sectors">
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:1rem;padding-block-end:2mm;border-block-end:1.5pt solid var(--cat-navy);">
        <strong style="font-size:11.5pt;color:var(--cat-navy);">${T("产品应用领域（20 大行业全覆盖）", "Application Sectors (20 Core Industries)")}</strong>
        <span style="font-family:ui-monospace,Menlo,monospace;font-size:7pt;color:var(--cat-gas);font-weight:700;">SECTOR INDEX 01–20</span>
      </div>
      <div class="cat-sectors-grid">
        ${DATA.company.sectors.map((s, idx) => `<div class="cat-sector-tile"><span>${fmtPg(idx + 1)}</span>${esc(s)}</div>`).join("")}
      </div>
    </div>
  `;

  // ---------------- PAGE 21: UPGRADED UPRIGHT VECTOR ARCHITECTURE DIAGRAMS ----------------
  const diagramA = `
    <svg viewBox="0 0 860 250" role="img" aria-label="Wastewater Smart Pipe Network Architecture">
      <defs>
        <linearGradient id="gNodeA" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#12315a"/><stop offset="100%" stop-color="#0b1f3b"/></linearGradient>
        <linearGradient id="gHubA" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0c4a6e"/><stop offset="100%" stop-color="#155e75"/></linearGradient>
        <linearGradient id="gWallA" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>
        <marker id="arrA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/></marker>
      </defs>
      <!-- Layer Swimlanes -->
      <rect x="10" y="10" width="194" height="230" rx="10" fill="rgb(15 41 74 / 0.42)" stroke="rgb(125 211 252 / 0.16)" stroke-dasharray="4 4"/>
      <rect x="224" y="10" width="168" height="230" rx="10" fill="rgb(15 41 74 / 0.42)" stroke="rgb(125 211 252 / 0.16)" stroke-dasharray="4 4"/>
      <rect x="412" y="10" width="160" height="230" rx="10" fill="rgb(12 74 110 / 0.28)" stroke="rgb(34 211 238 / 0.2)" stroke-dasharray="4 4"/>
      <rect x="592" y="10" width="258" height="230" rx="10" fill="rgb(15 41 74 / 0.42)" stroke="rgb(125 211 252 / 0.16)" stroke-dasharray="4 4"/>
      <g font-family="ui-monospace, Menlo, monospace" font-size="9.5" fill="#7dd3fc" text-anchor="middle" font-weight="700" letter-spacing="0.8">
        <text x="107" y="29">FIELD SENSORS</text>
        <text x="308" y="29">EDGE / ACU</text>
        <text x="492" y="29">OPTICAL RING</text>
        <text x="721" y="29">CONTROL ROOM</text>
      </g>
      <!-- Connectors -->
      <path d="M188 82 L240 112" stroke="#38bdf8" stroke-width="2" fill="none" marker-end="url(#arrA)"/>
      <path d="M188 182 L240 148" stroke="#38bdf8" stroke-width="2" fill="none" marker-end="url(#arrA)"/>
      <path d="M376 130 L428 130" stroke="#22d3ee" stroke-width="2.4" fill="none" marker-end="url(#arrA)"/>
      <path d="M556 130 L612 74" stroke="#38bdf8" stroke-width="2" fill="none" marker-end="url(#arrA)"/>
      <path d="M556 130 L612 134" stroke="#38bdf8" stroke-width="2" fill="none" marker-end="url(#arrA)"/>
      <path d="M556 130 L612 194" stroke="#38bdf8" stroke-width="2" fill="none" marker-end="url(#arrA)"/>
      <!-- Nodes -->
      <g font-family="system-ui, -apple-system, sans-serif" text-anchor="middle">
        <rect x="26" y="48" width="162" height="68" rx="9" fill="url(#gNodeA)" stroke="#38bdf8" stroke-width="1.4"/>
        <text x="107" y="74" font-size="12" font-weight="700" fill="#f0f8ff">${T("4–20 mA 模拟传感", "4–20 mA Analog")}</text>
        <text x="107" y="94" font-size="9.8" fill="#93c5fd">${T("温湿度 · H₂S · CH₄ · O₂ · 液位", "T/RH · H₂S · CH₄ · O₂ · Level")}</text>
        <rect x="26" y="148" width="162" height="68" rx="9" fill="url(#gNodeA)" stroke="#38bdf8" stroke-width="1.4"/>
        <text x="107" y="174" font-size="12" font-weight="700" fill="#f0f8ff">${T("RS485 数字总线", "RS485 Digital Bus")}</text>
        <text x="107" y="194" font-size="9.8" fill="#93c5fd">${T("多节点气体 · 继电器反馈", "Multi-Drop Sensors & Relays")}</text>

        <rect x="240" y="76" width="136" height="108" rx="10" fill="url(#gNodeA)" stroke="#60a5fa" stroke-width="1.6"/>
        <text x="308" y="106" font-size="12.5" font-weight="800" fill="#ffffff">${T("ACU 采集单元", "ACU Gateway")}</text>
        <text x="308" y="126" font-size="9.5" fill="#bae6fd">${T("I/O 控制信号联动", "I/O Linkage Output")}</text>
        <rect x="256" y="138" width="104" height="28" rx="5" fill="rgb(56 189 248 / 0.16)" stroke="rgb(125 211 252 / 0.35)"/>
        <text x="308" y="156" font-size="9.2" font-weight="600" fill="#e0f2fe">${T("风机 · 水泵 · 照明", "Fans · Pumps · Lights")}</text>

        <rect x="428" y="88" width="128" height="84" rx="10" fill="url(#gHubA)" stroke="#22d3ee" stroke-width="1.8"/>
        <text x="492" y="122" font-size="12.5" font-weight="800" fill="#ffffff">${T("核心交换机", "Core Switch")}</text>
        <text x="492" y="142" font-size="9.5" fill="#a5f3fc">${T("冗余光纤环网", "Fiber-Optic Ring")}</text>
        <text x="492" y="158" font-size="8.5" fill="#cffafe">TCP/IP · Modbus</text>

        <rect x="612" y="50" width="222" height="46" rx="8" fill="url(#gNodeA)" stroke="#94b8eb" stroke-width="1.2"/>
        <text x="723" y="77" font-size="11.5" font-weight="700" fill="#f0f8ff">${T("监控服务器 · 历史数据库", "Monitoring Server & DB")}</text>

        <rect x="612" y="110" width="222" height="46" rx="8" fill="url(#gNodeA)" stroke="#94b8eb" stroke-width="1.2"/>
        <text x="723" y="137" font-size="11.5" font-weight="700" fill="#f0f8ff">${T("工程师站 / 操作员工作站", "Engineer / Operator PC")}</text>

        <rect x="612" y="170" width="222" height="46" rx="8" fill="url(#gWallA)" stroke="#7dd3fc" stroke-width="1.5"/>
        <text x="723" y="197" font-size="11.5" font-weight="800" fill="#ffffff">${T("中控监控大屏（实时态势）", "Control-Room Video Wall")}</text>
      </g>
    </svg>
  `;

  const diagramB = `
    <svg viewBox="0 0 860 250" role="img" aria-label="Smart Eco-Environment Big Data Platform">
      <defs>
        <linearGradient id="gNodeB" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#112e54"/><stop offset="100%" stop-color="#0b1f3b"/></linearGradient>
        <linearGradient id="gCoreB" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0c4a6e"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient>
        <marker id="arrB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee"/></marker>
      </defs>
      <rect x="10" y="10" width="232" height="230" rx="10" fill="rgb(15 41 74 / 0.42)" stroke="rgb(125 211 252 / 0.16)" stroke-dasharray="4 4"/>
      <rect x="262" y="10" width="268" height="230" rx="10" fill="rgb(12 74 110 / 0.3)" stroke="rgb(34 211 238 / 0.24)" stroke-dasharray="4 4"/>
      <rect x="550" y="10" width="300" height="230" rx="10" fill="rgb(15 41 74 / 0.42)" stroke="rgb(125 211 252 / 0.16)" stroke-dasharray="4 4"/>
      <g font-family="ui-monospace, Menlo, monospace" font-size="9.5" fill="#7dd3fc" text-anchor="middle" font-weight="700" letter-spacing="0.8">
        <text x="126" y="29">MULTI-SOURCE SENSING</text>
        <text x="396" y="29">ANALYTICS CORE</text>
        <text x="700" y="29">DECISION OUTPUTS</text>
      </g>
      <path d="M226 130 L282 130" stroke="#22d3ee" stroke-width="2.6" fill="none" marker-end="url(#arrB)"/>
      <path d="M510 130 L570 72" stroke="#38bdf8" stroke-width="2" fill="none" marker-end="url(#arrB)"/>
      <path d="M510 130 L570 132" stroke="#38bdf8" stroke-width="2" fill="none" marker-end="url(#arrB)"/>
      <path d="M510 130 L570 192" stroke="#38bdf8" stroke-width="2" fill="none" marker-end="url(#arrB)"/>
      <g font-family="system-ui, -apple-system, sans-serif" text-anchor="middle">
        <rect x="26" y="42" width="200" height="32" rx="6" fill="url(#gNodeB)" stroke="#38bdf8" stroke-width="1"/>
        <text x="126" y="62" font-size="10.2" font-weight="600" fill="#e6f2ff">${T("空气标准站 / 微型空气站", "Air Standard & Micro Stations")}</text>
        <rect x="26" y="81" width="200" height="32" rx="6" fill="url(#gNodeB)" stroke="#38bdf8" stroke-width="1"/>
        <text x="126" y="101" font-size="10.2" font-weight="600" fill="#e6f2ff">${T("水质自动站 / CEMS 在线监测", "Auto Water & CEMS Online")}</text>
        <rect x="26" y="120" width="200" height="32" rx="6" fill="url(#gNodeB)" stroke="#38bdf8" stroke-width="1"/>
        <text x="126" y="140" font-size="10.2" font-weight="600" fill="#e6f2ff">${T("激光雷达 / 卫星遥感数据", "LiDAR & Satellite Telemetry")}</text>
        <rect x="26" y="159" width="200" height="32" rx="6" fill="url(#gNodeB)" stroke="#38bdf8" stroke-width="1"/>
        <text x="126" y="179" font-size="10.2" font-weight="600" fill="#e6f2ff">${T("高空瞭望 / 企业用电监管", "Tower Cam & Power Feeds")}</text>
        <rect x="26" y="198" width="200" height="32" rx="6" fill="url(#gNodeB)" stroke="#38bdf8" stroke-width="1"/>
        <text x="126" y="218" font-size="10.2" font-weight="600" fill="#e6f2ff">${T("气象数据 / 机动车 / 互联网", "Weather · Fleet · Web Data")}</text>

        <rect x="282" y="54" width="228" height="152" rx="14" fill="url(#gCoreB)" stroke="#7dd3fc" stroke-width="2"/>
        <text x="396" y="96" font-size="14" font-weight="800" fill="#ffffff">${T("生态环境大数据平台", "Eco-Environment Data Hub")}</text>
        <text x="396" y="118" font-size="9.5" fill="#bae6fd">${T("多源融合 · 清洗 · 质控 · 时空索引", "Fusion · QA/QC · Spatial Indexing")}</text>
        <rect x="300" y="132" width="90" height="24" rx="5" fill="rgb(255 255 255 / 0.14)"/>
        <text x="345" y="148" font-size="9" font-weight="600" fill="#fff">${T("规则引擎", "Rule Engine")}</text>
        <rect x="402" y="132" width="90" height="24" rx="5" fill="rgb(255 255 255 / 0.14)"/>
        <text x="447" y="148" font-size="9" font-weight="600" fill="#fff">${T("文本挖掘", "Text Mining")}</text>
        <rect x="300" y="164" width="90" height="24" rx="5" fill="rgb(255 255 255 / 0.14)"/>
        <text x="345" y="180" font-size="9" font-weight="600" fill="#fff">${T("机理模型", "Physics Model")}</text>
        <rect x="402" y="164" width="90" height="24" rx="5" fill="rgb(255 255 255 / 0.14)"/>
        <text x="447" y="180" font-size="9" font-weight="600" fill="#fff">${T("机器学习", "ML Models")}</text>

        <rect x="570" y="48" width="262" height="48" rx="9" fill="url(#gNodeB)" stroke="#38bdf8" stroke-width="1.3"/>
        <text x="701" y="70" font-size="12" font-weight="700" fill="#ffffff">${T("环境现状实时评估", "Current-State Assessment")}</text>
        <text x="701" y="86" font-size="9.2" fill="#93c5fd">${T("AQI / 断面水质 / 排放达标率", "AQI · Water Quality · Compliance")}</text>

        <rect x="570" y="108" width="262" height="48" rx="9" fill="url(#gNodeB)" stroke="#38bdf8" stroke-width="1.3"/>
        <text x="701" y="130" font-size="12" font-weight="700" fill="#ffffff">${T("变化趋势与溯源分析", "Trend & Source Attribution")}</text>
        <text x="701" y="146" font-size="9.2" fill="#93c5fd">${T("异常识别 / 区域扩散 / 贡献解析", "Anomalies · Dispersion · Sources")}</text>

        <rect x="570" y="168" width="262" height="48" rx="9" fill="#1d4ed8" stroke="#7dd3fc" stroke-width="1.6"/>
        <text x="701" y="190" font-size="12" font-weight="800" fill="#ffffff">${T("潜在环境风险预警", "Potential Risk Forecasting")}</text>
        <text x="701" y="206" font-size="9.2" fill="#dbeafe">${T("超标预测 / 应急联动推送", "Exceedance Alerts & Dispatch")}</text>
      </g>
    </svg>
  `;

  const diagramsBody = `
    <div class="cat-section-header" id="cat-diagrams">
      <div>
        <span class="cat-section-kicker">19 · ${T("系统集成架构", "SYSTEM INTEGRATION")}</span>
        <h2 class="cat-section-title">${T("正向矢量系统架构图", "Upright Vector System Architecture Diagrams")}</h2>
      </div>
      <span class="cat-badge-pill">${T("重绘替代旧版横置图", "Rebuilt Upright Vector")}</span>
    </div>

    <div class="cat-diagram-panel">
      <div class="cat-diagram-head">
        <strong>${T("图 A · 污水处理厂智慧管网监测系统架构", "Figure A · Wastewater Smart Pipe Network Architecture")}</strong>
        <span>FIBER-OPTIC · ACU LINKAGE</span>
      </div>
      <div class="cat-diagram-canvas">${diagramA}</div>
      <div class="cat-diagram-legend">
        <div><strong>${T("01 · 多协议现场感知", "01 · Multi-Protocol Sensing")}</strong>${T("兼容 4–20 mA 模拟传感与 RS485 数字总线，覆盖温湿度、H₂S、CH₄、O₂ 与液位等。", "Supports 4–20 mA analog and RS485 bus devices for T/RH, H₂S, CH₄, O₂, and level.")}</div>
        <div><strong>${T("02 · ACU 本地联动控制", "02 · ACU Local Linkage")}</strong>${T("内置 I/O 开关量联动风机、水泵、照明与报警设备，降低中控单点中断风险。", "On-site I/O relays directly trigger fans, pumps, lighting, and local alarms.")}</div>
        <div><strong>${T("03 · 光纤环网与中控平台", "03 · Fiber Ring & Control Room")}</strong>${T("经核心交换机光纤传输至服务器、工程师站及中控大屏，实现统一存储与调度。", "Redundant optical ring routes telemetry to servers, workstations, and video walls.")}</div>
      </div>
    </div>

    <div class="cat-diagram-panel">
      <div class="cat-diagram-head">
        <strong>${T("图 B · 智慧生态环境监测大数据平台", "Figure B · Smart Eco-Environment Big Data Platform")}</strong>
        <span>CLOUD · ANALYTICS HUB</span>
      </div>
      <div class="cat-diagram-canvas">${diagramB}</div>
      <div class="cat-diagram-legend">
        <div><strong>${T("01 · 五维感知数据汇聚", "01 · 5-Source Data Intake")}</strong>${T("整合空气站、水质/CEMS、激光雷达/遥感、高空瞭望/用电及气象机动车数据。", "Unifies air stations, water/CEMS, LiDAR/satellite, tower cams/power, and weather.")}</div>
        <div><strong>${T("02 · 四引擎融合分析", "02 · 4-Engine Analytics Core")}</strong>${T("结合规则引擎、文本挖掘、机理模型与机器学习，完成多源质控与关联分析。", "Combines rules, text mining, physics models, and ML for QA/QC and attribution.")}</div>
        <div><strong>${T("03 · 评估-溯源-预警闭环", "03 · Closed-Loop Insights")}</strong>${T("形成环境现状实时评估、变化趋势溯源与潜在环境风险预警三大业务输出。", "Delivers real-time status assessment, trend attribution, and risk forecasting.")}</div>
      </div>
    </div>

    <div class="cat-callout-box">
      <strong>${T("架构说明：", "Editorial Note: ")}</strong>
      ${T("上述两幅架构图依据原《产品选型手册》第 19–20 页（PDF 第 11 页）横向旋转扫描件正向矢量重绘，核心层级与术语保持忠实一致；现场实际部署请以工程合同与点位勘察图纸为准。", "Both diagrams are rebuilt faithfully as upright vectors from legacy manual pp. 19–20 (PDF p. 11) with corrected orientation; final project topology follows signed site engineering drawings.")}
    </div>
  `;

  // ---------------- PAGE 22: CERTIFICATIONS & CREDENTIALS ----------------
  const certsBody = `
    <div class="cat-section-header" id="cat-certs">
      <div>
        <span class="cat-section-kicker">20 · ${T("资质与核验档案", "QUALIFICATIONS & CREDENTIALS")}</span>
        <h2 class="cat-section-title">${T("资质证书与核验记录", "Certifications & Verified Records")}</h2>
      </div>
      <span class="cat-badge-pill">${T("无重叠 · 无隐藏模板文字", "Un-Cropped · Verified Text")}</span>
    </div>

    <div class="cat-cert-list">
      ${DATA.certifications.map((c, idx) => {
        const cAccent = idx === 0 ? "#1d4ed8" : idx === 1 ? "#64748b" : "#0284c7";
        const visual = c.noScanYet
          ? `
            <div class="cat-cert-sil">
              <span class="sil-std">ECM · IEC 61508:2010</span>
              <strong>SIL 2</strong>
              <span class="sil-no">${esc(c.certNo)}</span>
              <span class="sil-note">${T("文本核验 · 扫描件待补", "Text Verified · Scan Pending")}</span>
            </div>
          `
          : `<div class="cat-cert-scan">${imgTag(c.imgBase, c.imgExt, c.alt || c.title)}</div>`;
        return `
          <article class="cat-cert-card" style="--cert-accent:${cAccent};">
            ${visual}
            <div class="cat-cert-body">
              <div class="cat-cert-title">
                <strong>${esc(c.title)}</strong>
                <span class="cat-badge-pill" style="border-color:${cAccent}40;color:${cAccent};background:${cAccent}10;">${esc(c.status)}</span>
              </div>
              <dl class="cat-cert-dl">
                <div><dt>${T("证书编号", "Certificate No.")}</dt><dd class="mono">${esc(c.certNo)}</dd></div>
                <div><dt>${T("发证机构", "Issuing Body")}</dt><dd>${esc(c.issuer)}</dd></div>
                <div><dt>${T("对应产品/型号", "Product / Model")}</dt><dd>${esc(c.product)}</dd></div>
                <div><dt>${T("防爆 / 等级结论", "Marking / Level")}</dt><dd>${esc(c.marking)}</dd></div>
                <div><dt>${T("票面有效期/日期", "Printed Validity")}</dt><dd class="tabular">${esc(c.validity)}</dd></div>
                <div><dt>${T("依据标准", "Standards")}</dt><dd>${esc(c.standards)}</dd></div>
                <div class="span-2"><dt>${T("票面载明地址（原样保留）", "Printed Address (Verbatim)")}</dt><dd>${esc(c.printedAddress)}</dd></div>
              </dl>
            </div>
          </article>
        `;
      }).join("")}
    </div>

    <div class="cat-callout-box" style="margin-block-start:auto;">
      <strong>${T("原手册其他待重扫证书说明：", "Additional Legacy Manual Credentials (Awaiting Clean Scans): ")}</strong>
      ${T("旧版《产品选型手册》第 22 页另载有一氧化碳气体报警器计量器具型式批准证书（CPA，N619-CO-1000P / N619-CO-500P；原图部分遮挡，局部可见编号约 2024C188-18 / 日期 2025-04）及历史校准证书（2023-12-06 至 2024-12-05）。获取清晰原件后将同步补充扫描图与完整编号。本版手册中 ECM SIL 2 证书票面英文名载为 “Xiamen CoreSource Technology Co., Ltd.”，公司对外正式英文名保持 “Xiamen Xinshiyuan Technology Co., Ltd.”。", "Legacy manual p.22 also displays a partially occluded PRC CPA Type Approval for CO gas alarms (N619-CO-1000P / N619-CO-500P; partial text reads 2024C188-18 / 2025-04) and a historical calibration certificate (2023-12-06 to 2024-12-05). Clean scans will be uploaded when available. The ECM SIL 2 record prints \"Xiamen CoreSource Technology Co., Ltd.\" verbatim; the company's official English name remains \"Xiamen Xinshiyuan Technology Co., Ltd.\"")}
    </div>
  `;

  // ---------------- PAGE 23: FULL-BLEED OBSIDIAN BACK COVER ----------------
  const backCoverHTML = `
    <article class="cat-page cat-cover" id="page-23">
      <div class="cat-blueprint-grid" aria-hidden="true"></div>
      <div class="cat-cover-accent-rail" aria-hidden="true"></div>
      <div class="cat-back-inner">
        <div class="cat-cover-top">
          <div class="cat-logo-plate">
            <img src="${ROOT}assets/img/logo.png" alt="${esc(DATA.company.name)}">
          </div>
          <span class="cat-edition-pill">2026–2027 · ${TOTAL_PAGES}P A4</span>
        </div>

        <div class="cat-back-hero">
          <div>
            <div class="cat-cover-kicker">${T("ENGINEERING & RFQ SUPPORT · 技术服务与报价", "ENGINEERING & RFQ SUPPORT")}</div>
            <h2 class="cat-back-slogan">${T("扎根“安全 + 环保”<br>护航每一处工业与生态现场", "Rooted in Safety + Environment.<br>Built for Critical Industrial Sites.")}</h2>
            <div class="cat-cover-rule" aria-hidden="true"></div>
            <p class="cat-back-sub">${T("如需索取最新报价、第三方检定/防爆证书扫描件、CAD 安装尺寸图、RS485/Modbus 通讯协议或 1,000+ 种定制气体/水质方案评估，请联系芯世源工程技术团队。", "Contact the Xiamen Xinshiyuan engineering team for quotations, high-res Ex/SIL/CPA scans, installation drawings, RS485/Modbus protocol sheets, or custom 1,000+ target sensor configurations.")}</p>
          </div>

          <div class="cat-back-contact-grid">
            <div class="cat-back-card">
              <span>${T("全国服务热线", "National Hotline")}</span>
              <strong class="tabular">${esc(DATA.company.hotline)}</strong>
              <small>${T("服务时间：", "Hours: ")}${esc(DATA.company.hours)}</small>
            </div>
            <div class="cat-back-card">
              <span>${T("业务与选型联系", "Sales & Engineering")}</span>
              <strong class="tabular">${esc(DATA.company.mobile)}</strong>
              <small>${T("联系人：", "Contact: ")}${esc(DATA.company.contactPerson)}</small>
            </div>
            <div class="cat-back-card">
              <span>${T("电子邮箱 & QQ", "Email & QQ")}</span>
              <strong style="font-size:10.5pt;">${esc(DATA.company.email)}</strong>
              <small>QQ: ${esc(DATA.company.qq)}</small>
            </div>
            <div class="cat-back-card">
              <span>${T("公司现行地址", "Facility Address")}</span>
              <strong style="font-size:9.8pt;">${esc(DATA.company.address)}</strong>
              <small>${esc(IS_EN ? DATA.company.name : MANUAL_NAME_ZH)}</small>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr);align-items:center;gap:4.5mm;margin-block-start:2mm;">
            <div class="cat-qr-plate" style="padding:3.5mm 4mm;">
              <img src="${ROOT}assets/img/qr-wechat.png" alt="WeChat QR Code" style="inline-size:19mm;block-size:19mm;">
              <div>
                <strong style="display:block;color:#fff;font-size:8.4pt;margin-block-end:0.8mm;white-space:nowrap;">${T("微信扫码联系芯世源", "Scan for WeChat Support")}</strong>
                <span style="display:block;color:#bae6fd;font-size:6.9pt;white-space:nowrap;">${T("最新彩页更新与选型协助", "Catalog updates & support")}</span>
              </div>
            </div>
            <div style="text-align:end;min-inline-size:0;">
              <div style="font-family:ui-monospace,Menlo,monospace;font-size:6.6pt;color:#7dd3fc;letter-spacing:0.08em;text-transform:uppercase;">${T("在线互动版本 & 工程工具", "INTERACTIVE EDITION & TOOLS")}</div>
              <div style="font-size:6.8pt;color:#fff;font-weight:700;margin-block-start:1.2mm;white-space:nowrap;">${SITE_BASE}${IS_EN ? "en/" : ""}catalog.html</div>
              <div style="font-size:6.8pt;color:#a9ccf2;margin-block-start:0.8mm;white-space:nowrap;">${SITE_BASE}${IS_EN ? "en/" : ""}tools.html</div>
            </div>
          </div>
        </div>

        <div class="cat-back-legal">
          <span>${esc(DATA.company.originalCopyright)}</span>
          <span class="tabular">${T("备案号：", "ICP: ")}${esc(DATA.company.icp)}</span>
          <span>2026–2027 ${T("纯净修订版", "Clean Edition")} · REV 2027.01</span>
        </div>
      </div>
    </article>
  `;

  root.innerHTML = [
    coverHTML,
    tocHTML,
    pageChrome(3, T("01 · 公司简介", "01 · Company Profile"), "navy", aboutBody),
    pageChrome(4, T("02 · 产品总览矩阵", "02 · Master Matrix"), "navy", matrixBody),
    productPagesHTML,
    pageChrome(20, T("18 · 气体矩阵与行业", "18 · Gases & Sectors"), "water", gasesBody),
    pageChrome(21, T("19 · 系统架构图", "19 · Architecture Diagrams"), "navy", diagramsBody),
    pageChrome(22, T("20 · 资质证书档案", "20 · Certifications"), "navy", certsBody),
    backCoverHTML
  ].join("");
});
