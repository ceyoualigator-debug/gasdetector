/* Clean, zero-hidden-text 2026-2027 Printable Product Selection Manual (ZH & EN) */
(window.XSY_I18N?.ready || Promise.resolve()).then(() => {
  "use strict";
  if (document.body.dataset.page !== "catalog") return;

  const IS_EN = Boolean(window.XSY_I18N?.isEn);
  const ROOT = window.XSY_ROOT || "";
  const T = (zh, en) => (IS_EN ? en : zh);
  const DATA = window.XSY_DATA;
  const root = document.getElementById("catalog-root");
  if (!DATA || !root) return;

  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const pic = (p) => {
    const b = `${ROOT}${p.imgBase}`;
    return `<picture><source type="image/webp" srcset="${esc(b)}.webp"><img src="${esc(b)}.${esc(p.imgExt)}" alt="${esc(p.alt)}" style="max-block-size:210px;inline-size:auto;max-inline-size:100%;object-fit:contain;mix-blend-mode:multiply;" loading="lazy"></picture>`;
  };

  document.getElementById("catalog-print-btn")?.addEventListener("click", () => window.print());

  const tocItems = [
    { id: "cat-about", title: T("01 · 公司简介与企业文化", "01 · Company Profile & Culture") },
    ...DATA.products.map((p, i) => ({ id: p.id, title: `${String(i + 2).padStart(2, "0")} · ${p.name}（${p.model}）` })),
    { id: "cat-gases", title: T("17 · 可检测气体速查矩阵（44 项）", "17 · Detectable Gas Reference Matrix (44)") },
    { id: "cat-diagrams", title: T("18 · 正向系统架构图（智慧管网 & 生态平台）", "18 · Upright Architecture Diagrams (Pipe Network & Eco Cloud)") },
    { id: "cat-sectors", title: T("19 · 应用领域（20 大行业）", "19 · Application Sectors (20 Industries)") },
    { id: "cat-certs", title: T("20 · 资质证书与核验记录", "20 · Certifications & Credentials") }
  ];

  const sheetsHTML = DATA.products.map((p, idx) => `
    <article class="catalog-sheet catalog-break" id="${esc(p.id)}">
      <div class="catalog-sheet-head">
        <div>
          <span class="mono" style="font-size:0.75rem;color:var(--cobalt);font-weight:700;">${String(idx + 2).padStart(2, "0")} · ${esc(p.categoryLabel)} · ${esc(p.deploymentLabel)}</span>
          <h2 style="font-size:1.38rem;color:var(--navy);font-weight:800;margin-block-start:0.15rem;">${esc(p.name)}</h2>
        </div>
        <span class="model-code" style="font-size:0.9rem;padding:0.28rem 0.7rem;">${esc(p.model)}</span>
      </div>
      <div class="pdp-layout" style="gap:1.25rem;">
        <div class="pdp-stage" style="min-block-size:180px;padding:0.85rem;">${pic(p)}</div>
        <div style="display:grid;gap:0.75rem;align-content:start;">
          <p style="font-size:0.92rem;line-height:1.72;color:var(--ink-body);">${esc(p.description)}</p>
          <div class="spec-pills">${p.highlights.map((h) => `<span class="spec-pill">${esc(h)}</span>`).join("")}</div>
          ${p.features?.length ? `<ul class="dialog-feature-list" style="font-size:0.84rem;">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
        </div>
      </div>
      <div class="table-scroll">
        <table class="spec-table">
          <caption>${T("规格与技术参数（标准化单位）", "Technical Specifications (Standardized Units)")}</caption>
          <tbody>${p.specs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody>
        </table>
      </div>
      ${p.waterTable ? `<div class="table-scroll"><table class="spec-table"><caption>${T("MN19-MT 多参数传感器指标", "MN19-MT Multi-Parameter Sensor Table")}</caption><thead><tr><th>${T("参数", "Param")}</th><th>${T("原理", "Principle")}</th><th>${T("量程", "Range")}</th><th>${T("响应", "Response")}</th><th>MTBF</th></tr></thead><tbody>${p.waterTable.map((r) => `<tr>${r.map((c, j) => j === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
    </article>
  `).join("");

  const gasMatrixHTML = Object.entries(DATA.detectableGases).map(([group, gases]) => `
    <div style="padding:0.85rem;border:1px solid var(--line);border-radius:10px;background:var(--surface-alt);">
      <strong style="display:block;font-size:0.88rem;color:var(--navy);margin-block-end:0.45rem;">${esc(group)} (${gases.length})</strong>
      <div style="display:flex;flex-wrap:wrap;gap:0.35rem;font-size:0.8rem;color:var(--ink-body);">${gases.map((g) => `<span class="spec-pill">${esc(g)}</span>`).join("")}</div>
    </div>
  `).join("");

  const certsHTML = DATA.certifications.map((c) => `
    <article style="display:grid;grid-template-columns:minmax(0,180px) minmax(0,1fr);gap:1rem;padding:1rem;border:1px solid var(--line);border-radius:12px;background:var(--surface);align-items:center;">
      ${c.noScanYet
        ? `<div class="cert-placeholder-card" style="min-block-size:150px;"><span class="mono" style="font-size:0.7rem;color:#7dd3fc;">ECM · IEC 61508</span><strong style="font-size:1.5rem;color:#fff;">SIL 2</strong><span class="mono" style="font-size:0.72rem;color:#cbdcf2;">${esc(c.certNo)}</span></div>`
        : `<img src="${ROOT}${esc(c.imgBase)}.${esc(c.imgExt)}" alt="${esc(c.alt)}" style="max-block-size:190px;inline-size:auto;max-inline-size:100%;margin-inline:auto;border:1px solid var(--line);border-radius:6px;" loading="lazy">`}
      <dl class="cert-dl" style="font-size:0.84rem;">
        <strong style="grid-column:1/-1;font-size:0.98rem;color:var(--navy);">${esc(c.title)}</strong>
        <div><dt>${T("证书编号", "Cert No.")}</dt><dd class="mono">${esc(c.certNo)}</dd></div>
        <div><dt>${T("发证机构", "Issuer")}</dt><dd>${esc(c.issuer)}</dd></div>
        <div><dt>${T("产品型号", "Product")}</dt><dd>${esc(c.product)}</dd></div>
        <div><dt>${T("关键结论", "Result")}</dt><dd>${esc(c.marking)}</dd></div>
        <div><dt>${T("依据标准", "Standards")}</dt><dd>${esc(c.standards)}</dd></div>
        <div><dt>${T("票面日期", "Dates")}</dt><dd class="tabular">${esc(c.validity)}</dd></div>
        <div><dt>${T("票面地址", "Printed Addr")}</dt><dd>${esc(c.printedAddress)}</dd></div>
        <div><dt>${T("状态", "Status")}</dt><dd>${esc(c.status)}</dd></div>
      </dl>
    </article>
  `).join("");

  root.innerHTML = `
    <!-- Cover Page -->
    <section class="catalog-cover">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1.5rem;">
        <div style="background:#fff;border-radius:12px;padding:0.6rem 1rem;display:inline-flex;align-items:center;">
          <img src="${ROOT}assets/img/logo.png" alt="Xinshiyuan Technology" style="block-size:44px;inline-size:auto;">
        </div>
        <span class="mono" style="font-size:0.8rem;color:#7dd3fc;border:1px solid rgb(56 189 248 / 0.4);border-radius:999px;padding:0.3rem 0.85rem;">2026–2027 EDITION · ${T("纯净修订版", "CLEAN EDITION")}</span>
      </div>
      <div>
        <h1 style="font-size:clamp(2rem,4vw,3.1rem);font-weight:800;line-height:1.15;color:#fff;">${T("产品选型手册", "Product Selection Manual")}</h1>
        <p style="font-size:1.15rem;color:#7dd3fc;margin-block-start:0.55rem;font-weight:600;">${T("专一 · 专业 · 专注 — 提供完善的气体与环境监测解决方案", "Focused · Professional · Dedicated — Complete Gas & Environmental Monitoring Solutions")}</p>
        <p style="font-size:0.9rem;color:#c4d7f0;margin-block-start:0.8rem;">${esc(DATA.company.name)} · ${T("15 款核心仪表 · 44 种气体矩阵 · 97 款单气定制", "15 Flagship Instruments · 44-Gas Matrix · 97 Custom Variants")}</p>
      </div>
      <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:1.25rem;padding-block-start:1rem;border-block-start:1px solid rgb(148 184 235 / 0.24);">
        <div style="display:grid;gap:0.25rem;font-size:0.88rem;color:#d6e4f7;">
          <div>${T("全国服务热线：", "Hotline: ")}<strong class="tabular" style="color:#fff;">${esc(DATA.company.hotline)}</strong></div>
          <div>${T("电子邮箱：", "Email: ")}<strong style="color:#fff;">${esc(DATA.company.email)}</strong></div>
          <div>${T("公司地址：", "Address: ")}${esc(DATA.company.address)}</div>
          <div>${T("在线网址：", "Website: ")}https://ceyoualigator-debug.github.io/gasdetector/</div>
        </div>
        <div style="display:flex;align-items:center;gap:0.75rem;background:rgb(255 255 255 / 0.08);padding:0.6rem 0.85rem;border-radius:12px;">
          <img src="${ROOT}assets/img/qr-wechat.png" alt="WeChat QR" width="60" height="60" style="border-radius:6px;background:#fff;">
          <span style="font-size:0.78rem;color:#e0f2fe;">${T("扫码关注公众号<br>获取选型支持", "Scan on WeChat<br>Engineering Support")}</span>
        </div>
      </div>
    </section>

    <!-- Auto-Generated Accurate TOC -->
    <section class="catalog-sheet catalog-break">
      <div class="catalog-sheet-head">
        <h2 style="font-size:1.35rem;color:var(--navy);font-weight:800;">${T("目录 · Contents", "Contents")}</h2>
        <span class="field-hint">${T("所有跳转链接与编号自动生成，无旧版错位页码", "Auto-generated anchors — zero stale page numbers")}</span>
      </div>
      <nav class="catalog-toc" aria-label="${T("手册目录", "Manual Contents")}">
        ${tocItems.map((it) => `<a href="#${esc(it.id)}"><span>${esc(it.title)}</span><span aria-hidden="true">→</span></a>`).join("")}
      </nav>
    </section>

    <!-- 01. Company Profile & Culture -->
    <section class="catalog-sheet catalog-break" id="cat-about">
      <div class="catalog-sheet-head">
        <h2 style="font-size:1.35rem;color:var(--navy);font-weight:800;">${T("01 · 公司简介与企业文化", "01 · Company Profile & Culture")}</h2>
        <span class="field-hint">${esc(DATA.company.name)}</span>
      </div>
      <div style="display:grid;gap:0.65rem;font-size:0.93rem;line-height:1.78;color:var(--ink-body);">
        ${DATA.company.introParagraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
      </div>
      <div class="culture-grid" style="margin-block-start:0.5rem;">
        ${(DATA.company.culture || []).map((c) => `<article class="culture-card"><span class="culture-label">${esc(c.label)}</span><strong>${esc(c.value)}</strong></article>`).join("")}
      </div>
    </section>

    <!-- 02–16. All 15 Flagship Instruments -->
    ${sheetsHTML}

    <!-- 17. 44-Gas Matrix -->
    <section class="catalog-sheet catalog-break" id="cat-gases">
      <div class="catalog-sheet-head">
        <h2 style="font-size:1.35rem;color:var(--navy);font-weight:800;">${T("17 · 可检测气体速查矩阵（44 项）", "17 · Detectable Gas Reference Matrix (44)")}</h2>
        <span class="field-hint">${T("支持 1000+ 种气体/水质定制", "1,000+ custom targets available")}</span>
      </div>
      <div class="tool-grid-2">${gasMatrixHTML}</div>
    </section>

    <!-- 18. Upright Vector Architecture Diagrams -->
    <section class="catalog-sheet catalog-break" id="cat-diagrams">
      <div class="catalog-sheet-head">
        <h2 style="font-size:1.35rem;color:var(--navy);font-weight:800;">${T("18 · 系统架构图（已正向重绘）", "18 · System Architecture Diagrams (Upright Vector)")}</h2>
        <span class="field-hint">${T("修正旧版 PDF 横向旋转 90° 问题", "Rebuilt upright replacing rotated legacy spreads")}</span>
      </div>
      <div style="display:grid;gap:1.25rem;">
        <div>
          <h3 style="font-size:1rem;color:var(--navy);margin-block-end:0.5rem;">${T("图 A · 污水处理厂智慧管网监测系统架构（光纤 ACU 联动）", "Figure A · Wastewater Smart Pipe Network Architecture (Fiber-Optic ACU)")}</h3>
          <div class="table-scroll" style="background:#061224;padding:0.75rem;">
            <svg viewBox="0 0 820 210" style="inline-size:100%;block-size:auto;display:block;" role="img" aria-label="Wastewater Smart Pipe Network Diagram">
              <g font-family="system-ui, sans-serif" font-size="12" fill="#e2f1ff" text-anchor="middle">
                <rect x="16" y="28" width="150" height="62" rx="10" fill="#0f294a" stroke="#38bdf8" stroke-width="1.5"/><text x="91" y="54" font-weight="700">${T("4–20 mA 模拟传感", "4–20 mA Sensors")}</text><text x="91" y="74" font-size="10.5" fill="#93c5fd">${T("温湿度·H₂S·CH₄·O₂·液位", "T/RH · H₂S · CH₄ · O₂ · Level")}</text>
                <rect x="16" y="118" width="150" height="62" rx="10" fill="#0f294a" stroke="#38bdf8" stroke-width="1.5"/><text x="91" y="144" font-weight="700">${T("RS485 数字传感", "RS485 Sensors")}</text><text x="91" y="164" font-size="10.5" fill="#93c5fd">${T("多点总线 · 联动柜", "Bus Loops · Relays")}</text>
                <rect x="218" y="64" width="132" height="82" rx="10" fill="#143666" stroke="#60a5fa" stroke-width="1.5"/><text x="284" y="96" font-weight="700">${T("ACU 采集单元", "ACU Gateway")}</text><text x="284" y="116" font-size="10.5" fill="#bae6fd">${T("I/O 控制信号", "I/O Linkage")}</text><text x="284" y="132" font-size="10" fill="#93c5fd">${T("风机·水泵·照明", "Fans · Pumps · Lights")}</text>
                <rect x="404" y="72" width="118" height="66" rx="10" fill="#0c4a6e" stroke="#22d3ee" stroke-width="1.5"/><text x="463" y="102" font-weight="700">${T("核心交换机", "Core Switch")}</text><text x="463" y="121" font-size="10.5" fill="#a5f3fc">${T("光纤环网传输", "Fiber Optic Ring")}</text>
                <rect x="578" y="28" width="224" height="44" rx="8" fill="#0f294a" stroke="#94b8eb"/><text x="690" y="54" font-weight="700">${T("监控服务器 · 数据存储", "Monitoring Server & DB")}</text>
                <rect x="578" y="84" width="224" height="44" rx="8" fill="#0f294a" stroke="#94b8eb"/><text x="690" y="110" font-weight="700">${T("工程师站 / 操作站", "Engineer / Operator PC")}</text>
                <rect x="578" y="140" width="224" height="44" rx="8" fill="#1d4ed8" stroke="#7dd3fc"/><text x="690" y="166" font-weight="700">${T("中控监控大屏", "Control-Room Video Wall")}</text>
                <path d="M166 59 L218 92 M166 149 L218 118 M350 105 L404 105 M522 105 L578 50 M522 105 L578 106 M522 105 L578 162" stroke="#38bdf8" stroke-width="2" fill="none"/>
              </g>
            </svg>
          </div>
        </div>
        <div>
          <h3 style="font-size:1rem;color:var(--navy);margin-block-end:0.5rem;">${T("图 B · 智慧生态环境监测大数据平台", "Figure B · Smart Eco-Environment Big Data Platform")}</h3>
          <div class="table-scroll" style="background:#061224;padding:0.75rem;">
            <svg viewBox="0 0 820 210" style="inline-size:100%;block-size:auto;display:block;" role="img" aria-label="Smart Eco-Environment Big Data Platform Diagram">
              <g font-family="system-ui, sans-serif" font-size="12" fill="#e2f1ff" text-anchor="middle">
                <rect x="16" y="24" width="176" height="162" rx="10" fill="#0f294a" stroke="#38bdf8" stroke-width="1.5"/>
                <text x="104" y="48" font-weight="700" fill="#7dd3fc">${T("多源监测感知层", "Multi-Source Sensing")}</text>
                <text x="104" y="76" font-size="11">${T("空气标准站 / 微型空气站", "Air Standard & Micro Stations")}</text>
                <text x="104" y="100" font-size="11">${T("水质自动站 / 在线监控", "Auto Water & CEMS")}</text>
                <text x="104" y="124" font-size="11">${T("激光雷达 / 卫星遥感", "LiDAR & Satellite")}</text>
                <text x="104" y="148" font-size="11">${T("高空瞭望 / 用电监管", "Tower Cam & Power Data")}</text>
                <text x="104" y="172" font-size="11">${T("气象 / 机动车 / 互联网", "Weather & Fleet Feeds")}</text>
                <rect x="242" y="54" width="210" height="102" rx="12" fill="#143666" stroke="#22d3ee" stroke-width="2"/>
                <text x="347" y="96" font-size="14" font-weight="800">${T("生态环境大数据平台", "Eco-Environment Data Hub")}</text>
                <text x="347" y="120" font-size="10.5" fill="#bae6fd">${T("规则引擎 · 文本挖掘 · 机理模型 · 机器学习", "Rules · Text Mining · Physics & ML Models")}</text>
                <rect x="504" y="28" width="298" height="44" rx="8" fill="#0c4a6e" stroke="#38bdf8"/><text x="653" y="54" font-weight="700">${T("环境现状实时评估", "Current-State Assessment")}</text>
                <rect x="504" y="83" width="298" height="44" rx="8" fill="#0c4a6e" stroke="#38bdf8"/><text x="653" y="109" font-weight="700">${T("变化趋势与溯源分析", "Trend & Source Analysis")}</text>
                <rect x="504" y="138" width="298" height="44" rx="8" fill="#1d4ed8" stroke="#7dd3fc"/><text x="653" y="164" font-weight="700">${T("潜在环境风险预警", "Potential Risk Forecasting")}</text>
                <path d="M192 105 L242 105 M452 105 L504 50 M452 105 L504 105 M452 105 L504 160" stroke="#22d3ee" stroke-width="2" fill="none"/>
              </g>
            </svg>
          </div>
        </div>
      </div>
    </section>

    <!-- 19. Sectors -->
    <section class="catalog-sheet catalog-break" id="cat-sectors">
      <div class="catalog-sheet-head">
        <h2 style="font-size:1.35rem;color:var(--navy);font-weight:800;">${T("19 · 产品应用领域（20 大行业）", "19 · Application Sectors (20 Industries)")}</h2>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
        ${DATA.company.sectors.map((s) => `<span class="spec-pill" style="font-size:0.86rem;padding:0.35rem 0.85rem;">${esc(s)}</span>`).join("")}
      </div>
    </section>

    <!-- 20. Clean Un-Overlapping Certifications -->
    <section class="catalog-sheet catalog-break" id="cat-certs">
      <div class="catalog-sheet-head">
        <h2 style="font-size:1.35rem;color:var(--navy);font-weight:800;">${T("20 · 资质证书与核验记录", "20 · Certifications & Credentials")}</h2>
        <span class="field-hint">${T("无重叠遮挡 · 无隐藏模板文字", "Un-cropped · Zero hidden template text")}</span>
      </div>
      <div style="display:grid;gap:1rem;">${certsHTML}</div>
      <p class="preview-notice">${T("另据原 PDF 第 22 页所示（原图部分遮挡，暂待补充高清原件）：一氧化碳气体报警器计量器具型式批准证书（CPA，N619-CO-1000P / N619-CO-500P，局部可见 2024C188-18 / 2025-04）及历史校准证书（2023-12-06 至 2024-12-05）。", "Additional credentials visible on legacy manual p.22 (partially occluded; awaiting clean scans): PRC CPA Type Approval for CO gas alarms (N619-CO-1000P / N619-CO-500P; partial text reads 2024C188-18 / 2025-04) and historical calibration certificate (2023-12-06 to 2024-12-05).")}</p>
    </section>
  `;
});
