/* Interactive Engineering Workbench (ppm <-> mg/m3 Converter, Facility Process Maps, Verified Configurator) */
(window.XSY_I18N?.ready || Promise.resolve()).then(() => {
  "use strict";
  if (document.body.dataset.page !== "tools") return;

  const IS_EN = Boolean(window.XSY_I18N?.isEn);
  const T = (zh, en) => (IS_EN ? en : zh);
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  /* =====================================================================
     1. Gas Concentration Unit Converter (IUPAC Molar Masses & Ref LEL%Vol)
     ===================================================================== */
  const GASES = [
    { key: "H2S", zh: "硫化氢 (H₂S)", en: "Hydrogen Sulfide (H₂S)", mw: 34.08, lel: 4.0 },
    { key: "CO", zh: "一氧化碳 (CO)", en: "Carbon Monoxide (CO)", mw: 28.01, lel: 12.5 },
    { key: "CH4", zh: "甲烷 (CH₄)", en: "Methane (CH₄)", mw: 16.04, lel: 5.0 },
    { key: "NH3", zh: "氨气 (NH₃)", en: "Ammonia (NH₃)", mw: 17.03, lel: 15.0 },
    { key: "SO2", zh: "二氧化硫 (SO₂)", en: "Sulfur Dioxide (SO₂)", mw: 64.06, lel: null },
    { key: "NO2", zh: "二氧化氮 (NO₂)", en: "Nitrogen Dioxide (NO₂)", mw: 46.01, lel: null },
    { key: "NO", zh: "一氧化氮 (NO)", en: "Nitric Oxide (NO)", mw: 30.01, lel: null },
    { key: "Cl2", zh: "氯气 (Cl₂)", en: "Chlorine (Cl₂)", mw: 70.91, lel: null },
    { key: "O3", zh: "臭氧 (O₃)", en: "Ozone (O₃)", mw: 48.00, lel: null },
    { key: "O2", zh: "氧气 (O₂)", en: "Oxygen (O₂)", mw: 32.00, lel: null },
    { key: "CO2", zh: "二氧化碳 (CO₂)", en: "Carbon Dioxide (CO₂)", mw: 44.01, lel: null },
    { key: "H2", zh: "氢气 (H₂)", en: "Hydrogen (H₂)", mw: 2.016, lel: 4.0 },
    { key: "HCl", zh: "氯化氢 (HCl)", en: "Hydrogen Chloride (HCl)", mw: 36.46, lel: null },
    { key: "HF", zh: "氟化氢 (HF)", en: "Hydrogen Fluoride (HF)", mw: 20.01, lel: null },
    { key: "HCN", zh: "氰化氢 (HCN)", en: "Hydrogen Cyanide (HCN)", mw: 27.03, lel: 5.6 },
    { key: "PH3", zh: "磷化氢 (PH₃)", en: "Phosphine (PH₃)", mw: 34.00, lel: 1.79 },
    { key: "C2H4", zh: "乙烯 (C₂H₄)", en: "Ethylene (C₂H₄)", mw: 28.05, lel: 2.7 },
    { key: "C3H8", zh: "丙烷 (C₃H₈)", en: "Propane (C₃H₈)", mw: 44.10, lel: 2.1 },
    { key: "C4H10", zh: "丁烷 (C₄H₁₀)", en: "Butane (C₄H₁₀)", mw: 58.12, lel: 1.8 },
    { key: "C6H6", zh: "苯 (C₆H₆)", en: "Benzene (C₆H₆)", mw: 78.11, lel: 1.2 },
    { key: "C7H8", zh: "甲苯 (C₇H₈)", en: "Toluene (C₇H₈)", mw: 92.14, lel: 1.1 },
    { key: "Acetone", zh: "丙酮 (C₃H₆O)", en: "Acetone (C₃H₆O)", mw: 58.08, lel: 2.5 },
    { key: "Ethanol", zh: "乙醇 (C₂H₅OH)", en: "Ethanol (C₂H₅OH)", mw: 46.07, lel: 3.3 },
    { key: "HCHO", zh: "甲醛 (HCHO)", en: "Formaldehyde (HCHO)", mw: 30.03, lel: 7.0 },
    { key: "ETO", zh: "环氧乙烷 (C₂H₄O)", en: "Ethylene Oxide (C₂H₄O)", mw: 44.05, lel: 3.0 },
    { key: "CS2", zh: "二硫化碳 (CS₂)", en: "Carbon Disulfide (CS₂)", mw: 76.14, lel: 1.3 }
  ];

  const convRoot = document.getElementById("gas-converter-root");
  if (convRoot) {
    convRoot.innerHTML = `
      <div class="tool-grid-3">
        <div class="field">
          <label for="conv-gas">${T("目标气体（预置 IUPAC 分子量）", "Target Gas (IUPAC Molar Mass)")}</label>
          <select id="conv-gas" class="tool-input">
            ${GASES.map((g) => `<option value="${esc(g.key)}">${esc(IS_EN ? g.en : g.zh)} — ${g.mw} g/mol</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="conv-temp">${T("环境温度 (°C)", "Temperature (°C)")}</label>
          <input id="conv-temp" type="number" step="0.5" value="25" class="tool-input tabular">
        </div>
        <div class="field">
          <label for="conv-press">${T("大气压力 (kPa)", "Pressure (kPa)")}</label>
          <input id="conv-press" type="number" step="0.1" value="101.325" class="tool-input tabular">
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;">
        <span class="field-hint">${T("常用基准温度：", "Presets:")}</span>
        <button type="button" class="chip-btn" data-temp-preset="0">0°C (STP · 22.41 L/mol)</button>
        <button type="button" class="chip-btn" data-temp-preset="20">20°C (24.06 L/mol)</button>
        <button type="button" class="chip-btn" data-temp-preset="25">25°C (NTP · 24.47 L/mol)</button>
        <span class="mono field-hint" id="conv-vm-readout" style="margin-inline-start:auto;"></span>
      </div>
      <div class="tool-grid-2">
        <div class="conv-card">
          <label for="conv-ppm">ppm <span class="field-hint">(μmol/mol)</span></label>
          <input id="conv-ppm" type="number" step="any" min="0" value="10" class="tool-input mono tabular">
        </div>
        <div class="conv-card">
          <label for="conv-mg">mg/m³</label>
          <input id="conv-mg" type="number" step="any" min="0" value="" class="tool-input mono tabular">
        </div>
        <div class="conv-card">
          <label for="conv-vol">%Vol <span class="field-hint">(1%Vol = 10,000 ppm)</span></label>
          <input id="conv-vol" type="number" step="any" min="0" value="" class="tool-input mono tabular">
        </div>
        <div class="conv-card">
          <label for="conv-lel">%LEL <span class="field-hint" id="conv-lel-hint"></span></label>
          <input id="conv-lel" type="number" step="any" min="0" value="" class="tool-input mono tabular">
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.65rem;align-items:center;justify-content:space-between;">
        <p class="field-hint">${T("说明：换算常数源自标准物理化学数据，仅供参考；实际工程设计与报警值设定请以 GB/T 及现场安全规程为准。", "Note: Standard physical constants for engineering reference only; follow local safety codes for alarm setpoints.")}</p>
        <button type="button" class="btn btn-primary btn-sm" id="conv-rfq-btn">${T("按此气体加入 RFQ 清单", "Add Gas Monitor to RFQ")}</button>
      </div>
    `;

    const gasSel = document.getElementById("conv-gas");
    const tempIn = document.getElementById("conv-temp");
    const pressIn = document.getElementById("conv-press");
    const ppmIn = document.getElementById("conv-ppm");
    const mgIn = document.getElementById("conv-mg");
    const volIn = document.getElementById("conv-vol");
    const lelIn = document.getElementById("conv-lel");
    const lelHint = document.getElementById("conv-lel-hint");
    const vmOut = document.getElementById("conv-vm-readout");
    const fmt = (n) => (Number.isFinite(n) ? (Math.abs(n) >= 100 ? n.toFixed(2) : Math.abs(n) >= 1 ? n.toFixed(3) : n.toFixed(5)).replace(/\.?0+$/, "") : "");

    const getGas = () => GASES.find((g) => g.key === gasSel.value) || GASES[0];
    const getVm = () => {
      const t = Number(tempIn.value) || 0;
      const p = Math.max(1, Number(pressIn.value) || 101.325);
      return 22.414 * ((273.15 + t) / 273.15) * (101.325 / p);
    };
    const updateFromPpm = (ppm) => {
      const g = getGas();
      const vm = getVm();
      vmOut.textContent = `MW = ${g.mw} g/mol · Vm = ${vm.toFixed(3)} L/mol`;
      mgIn.value = fmt(ppm * (g.mw / vm));
      volIn.value = fmt(ppm / 10000);
      if (g.lel) {
        lelIn.disabled = false;
        lelIn.value = fmt((ppm / 10000 / g.lel) * 100);
        lelHint.textContent = `(${T("参考", "Ref")} 100%LEL = ${g.lel}%Vol)`;
      } else {
        lelIn.value = "";
        lelIn.disabled = true;
        lelHint.textContent = T("(非可燃气 / 无参考 LEL)", "(Non-flammable / N/A)");
      }
    };
    ppmIn.addEventListener("input", () => updateFromPpm(Number(ppmIn.value) || 0));
    mgIn.addEventListener("input", () => {
      const g = getGas(), vm = getVm();
      const ppm = (Number(mgIn.value) || 0) * (vm / g.mw);
      ppmIn.value = fmt(ppm);
      volIn.value = fmt(ppm / 10000);
      if (g.lel) lelIn.value = fmt((ppm / 10000 / g.lel) * 100);
    });
    volIn.addEventListener("input", () => {
      const ppm = (Number(volIn.value) || 0) * 10000;
      ppmIn.value = fmt(ppm);
      updateFromPpm(ppm);
    });
    lelIn.addEventListener("input", () => {
      const g = getGas();
      if (!g.lel) return;
      const ppm = ((Number(lelIn.value) || 0) / 100) * g.lel * 10000;
      ppmIn.value = fmt(ppm);
      updateFromPpm(ppm);
    });
    [gasSel, tempIn, pressIn].forEach((el) => el.addEventListener("input", () => updateFromPpm(Number(ppmIn.value) || 0)));
    convRoot.querySelectorAll("[data-temp-preset]").forEach((b) => {
      b.addEventListener("click", () => { tempIn.value = b.dataset.tempPreset; pressIn.value = "101.325"; updateFromPpm(Number(ppmIn.value) || 0); });
    });
    document.getElementById("conv-rfq-btn")?.addEventListener("click", () => {
      const g = getGas();
      const name = IS_EN ? g.en : g.zh;
      window.XSY_RFQ?.add({
        id: `custom-gas-${g.key}`,
        name: IS_EN ? `Gas Detector — ${name}` : `气体检测仪定制（${name}）`,
        model: "N619 / MA19",
        note: `${ppmIn.value || "—"} ppm / ${mgIn.value || "—"} mg/m³`
      });
    });
    updateFromPpm(10);
  }

  /* =====================================================================
     2. Interactive Facility / Plant Process Maps (4 Scenarios)
     ===================================================================== */
  const SITES = [
    {
      id: "wastewater",
      label: T("污水处理厂", "Wastewater Plant"),
      zones: [
        { id: "inlet", x: 100, y: 120, label: T("格栅/进水井", "Inlet / Grit"), gases: T("H₂S、CH₄、O₂、NH₃", "H₂S, CH₄, O₂, NH₃"), modelId: "pro-56", caseId: "case-174", note: T("集水井与粗格栅易积聚硫化氢与可燃气，建议配置 Ex db 固定式四合一在线检测与声光报警。", "H₂S and combustibles accumulate near grit wells; deploy Ex db fixed 4-in-1 detectors with strobes.") },
        { id: "aeration", x: 260, y: 90, label: T("曝气生物池", "Aeration Basin"), gases: T("DO、pH、ORP、温度、浊度", "DO, pH, ORP, Temp, Turbidity"), modelId: "pro-210", caseId: "case-174", note: T("好氧反应区推荐原位多参数水质分析仪连续跟踪溶解氧与 pH 波动。", "Track dissolved oxygen and pH continuously with an in-situ multi-parameter probe.") },
        { id: "digester", x: 420, y: 145, label: T("厌氧消化/污泥区", "Digester / Sludge"), gases: T("CH₄、CO₂、H₂S、SO₂", "CH₄, CO₂, H₂S, SO₂"), modelId: "pro-58", caseId: "case-174", note: T("高湿/腐蚀性沼气工况建议搭配三级预处理系统后接入传感器单元。", "High-humidity corrosive biogas benefits from 3-stage pretreatment ahead of sensors.") },
        { id: "outfall", x: 580, y: 100, label: T("总排口监测", "Effluent Outfall"), gases: T("COD、氨氮、pH、浊度", "COD, NH₃-N, pH, Turbidity"), modelId: "pro-210", solId: "sol-195", note: T("结合物联网采集上传实现达标排放连续监控与趋势报警。", "Combine with IoT telemetry for continuous discharge compliance monitoring.") },
        { id: "control", x: 340, y: 245, label: T("中控报警主机室", "Control Room"), gases: T("RS485 / 4-20mA / 8路继电器", "RS485 / 4–20mA / 8 Relays"), modelId: "pro-48", caseId: "case-174", note: T("集中接收现场各探测器信号，声光报警并联动风机、电磁阀与排污泵。", "Centralize detector loops, sound alarms, and trigger fans, valves, or pumps.") }
      ]
    },
    {
      id: "petro",
      label: T("石油石化罐区", "Petrochemical Farm"),
      zones: [
        { id: "tank", x: 115, y: 110, label: T("储罐呼吸阀", "Tank Vent"), gases: T("CH₄、C₃H₈、VOC、H₂S", "CH₄, C₃H₈, VOC, H₂S"), modelId: "pro-56", caseId: "case-10", note: T("储罐周边属爆炸危险区域，优先选用 CNEx22.5122X 隔爆型 N619 系列。", "Hazardous tank zone calls for CNEx22.5122X flameproof N619-series detectors.") },
        { id: "pump", x: 275, y: 155, label: T("装卸泵房", "Pump Manifold"), gases: T("苯系物、乙烯、CO、LEL", "BTX, Ethylene, CO, LEL"), modelId: "pro-57", caseId: "case-10", note: T("扩散式固定探头配合法兰/阀门泄漏巡检，及时预警挥发性气体。", "Fixed diffusion heads monitor flange/valve leaks for early VOC warning.") },
        { id: "duct", x: 445, y: 95, label: T("废气烟道/焚烧", "Exhaust Duct"), gases: T("高温烟气、VOC、粉尘", "High-Temp Flue, VOC, Dust"), modelId: "pro-47", solId: "sol-198", note: T("高温排放管道可选交流静电式管道粉尘仪（最高 800°C）及废气预处理。", "Use AC electrostatic duct dust monitor (up to 800°C) and flue pretreatment.") },
        { id: "patrol", x: 585, y: 170, label: T("巡检人员", "Mobile Patrol"), gases: T("4合1 / 单气泵吸", "4-in-1 / Pump Portable"), modelId: "pro-54", caseId: "case-10", note: T("进入受限空间前使用 MA19 泵吸式配金属采样杆进行预检测。", "Pre-test confined spaces using MA19 pump-suction portable with metal probe.") },
        { id: "ctrl", x: 345, y: 245, label: T("值班监控主机", "Safety Console"), gases: T("声光报警 / 联动切断", "Strobes / ESD Relay"), modelId: "pro-48", caseId: "case-10", note: T("MN19-108 接收最多 8 路干接点联动，支持现场集中值守。", "MN19-108 aggregates loops with up to 8 dry-contact relay linkages.") }
      ]
    },
    {
      id: "coldchain",
      label: T("冷链与粮仓", "Cold Chain & Silos"),
      zones: [
        { id: "comp", x: 115, y: 120, label: T("制冷压缩机房", "Compressor Room"), gases: T("氨气 (NH₃)、氟利昂", "Ammonia (NH₃), Freon"), modelId: "pro-56", caseId: "case-12", note: T("氨制冷机房重点监测低/高报泄漏并自动联动事故排风。", "Monitor ammonia compressor rooms and trigger emergency ventilation on alarm.") },
        { id: "cold", x: 280, y: 95, label: T("低温冷库内部", "Cold Storage Bay"), gases: T("低温 NH₃ / O₂", "Low-Temp NH₃ / O₂"), modelId: "pro-58", caseId: "case-12", note: T("超低温环境宜将探头或气样引至恒温预处理单元后测量。", "Draw samples to temperature-conditioned pretreatment units in cryogenic bays.") },
        { id: "silo", x: 455, y: 135, label: T("粮仓熏蒸仓", "Fumigation Silo"), gases: T("磷化氢 (PH₃)、CO₂、O₂", "Phosphine (PH₃), CO₂, O₂"), modelId: "pro-54", caseId: "case-13", note: T("密闭熏蒸与入仓前检测 PH₃ 残留及缺氧风险。", "Check residual PH₃ and oxygen deficiency before silo entry.") },
        { id: "work", x: 585, y: 95, label: T("车间粉尘区", "Dust Processing"), gases: T("谷物/金属粉尘浓度", "Grain / Metal Dust"), modelId: "pro-46", caseId: "case-14", note: T("交流静电测量免维护粉尘仪实现车间连续直读与继电器联动。", "Maintenance-free AC electrostatic monitor tracks workshop dust continuously.") },
        { id: "hub", x: 350, y: 245, label: T("值守报警中心", "Alarm Center"), gases: T("分级预警 / 排风联动", "Multi-Stage / Fan Relay"), modelId: "pro-48", caseId: "case-12", note: T("统一汇总冷库、粮仓与车间多点气体/粉尘报警状态。", "Centralize gas and dust alerts across cold rooms, silos, and workshops.") }
      ]
    },
    {
      id: "marine",
      label: T("河湖与海洋浮标", "Marine / River Buoy"),
      zones: [
        { id: "buoy", x: 145, y: 105, label: T("水面观测浮标", "Surface Buoy"), gases: T("12V 供电 · 低功耗 ≤5W", "12V Power · ≤5W"), modelId: "pro-210", solId: "sol-211", note: T("适用于海洋浮标、网箱与养殖船，低功耗适应太阳能/蓄电池供电。", "Low-power design fits solar/battery buoys, fish cages, and survey vessels.") },
        { id: "probe", x: 300, y: 165, label: T("水下原位探头", "Submerged Probe"), gases: T("9 项水质参数 · >8周防附着", "9 Water Params · >8 wk Anti-Fouling"), modelId: "pro-210", solId: "sol-202", note: T("MN19-MT 集成温度、DO、pH、电导、浊度、叶绿素a、蓝绿藻、ORP 与水深。", "MN19-MT integrates temp, DO, pH, EC, turbidity, Chl-a, BGA, ORP, and depth.") },
        { id: "gw", x: 465, y: 105, label: T("无线通信网关", "Wireless Gateway"), gases: T("Bluetooth / RS485 / 无线", "Bluetooth / RS485 / Wireless"), modelId: "pro-210", solId: "sol-203", note: T("支持蓝牙与电脑/手持端直连调试，并可扩展无线远传。", "Bluetooth links directly to PCs/handhelds; extendable to remote telemetry.") },
        { id: "shore", x: 585, y: 225, label: T("岸基监控平台", "Shore Platform"), gases: T("河长制 / 海洋防灾", "River Chief / Ocean Alert"), modelId: "pro-210", solId: "sol-202", note: T("汇总断面水质数据与历史曲线，服务生态保护与异常预警。", "Aggregate cross-section water trends for early ecological alerts.") }
      ]
    }
  ];

  const tabsEl = document.getElementById("pmap-tabs");
  const svgWrap = document.getElementById("pmap-svg-wrap");
  const inspector = document.getElementById("pmap-inspector");
  if (tabsEl && svgWrap && inspector) {
    let activeSite = SITES[0];
    let activeZone = activeSite.zones[0];

    const renderInspector = () => {
      const z = activeZone;
      const prod = (window.XSY_DATA?.products || []).find((p) => p.id === z.modelId);
      const linkBtn = z.caseId
        ? `<a class="btn btn-glass btn-sm" href="case.html?id=${esc(z.caseId)}">${T("查看关联案例", "View Case")}</a>`
        : `<a class="btn btn-glass btn-sm" href="solution.html?id=${esc(z.solId)}">${T("查看关联方案", "View Solution")}</a>`;
      inspector.innerHTML = `
        <span class="arch-layer">${esc(activeSite.label)}</span>
        <h3 style="color:#f8fbff;font-size:1.18rem;font-weight:800;">${esc(z.label)}</h3>
        <div class="arch-inspector-models">${esc(z.gases)}</div>
        <p style="font-size:0.88rem;color:#c4d7f0;line-height:1.68;">${esc(z.note)}</p>
        ${prod ? `<div style="padding:0.75rem;border-radius:10px;background:rgb(255 255 255 / 0.06);border:1px solid rgb(148 184 235 / 0.22);display:grid;gap:0.2rem;">
          <span class="mono" style="font-size:0.72rem;color:#7dd3fc;">${T("推荐在展型号", "Featured Match")} · ${esc(prod.model)}</span>
          <strong style="color:#fff;font-size:0.92rem;">${esc(prod.name)}</strong>
        </div>` : ""}
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          ${prod ? `<a class="btn btn-glow btn-sm" href="product.html?id=${esc(prod.id)}">${T("产品详情", "Specs")}</a>` : ""}
          ${prod ? `<button type="button" class="btn btn-glass btn-sm" data-rfq-add="${esc(prod.id)}">${T("+ 加入 RFQ", "+ Add RFQ")}</button>` : ""}
          ${linkBtn}
        </div>
      `;
      inspector.querySelector("[data-rfq-add]")?.addEventListener("click", () => {
        if (prod) window.XSY_RFQ?.add({ id: prod.id, name: prod.name, model: prod.model, note: `${activeSite.label} · ${z.label}` });
      });
    };

    const renderMap = () => {
      const zs = activeSite.zones;
      const lines = zs.slice(0, -1).map((z, i) => {
        const nx = zs[i + 1];
        return `<line x1="${z.x}" y1="${z.y}" x2="${nx.x}" y2="${nx.y}" stroke="rgba(56,189,248,0.45)" stroke-width="2" stroke-dasharray="6 5"/>`;
      }).join("");
      const nodes = zs.map((z) => {
        const act = z.id === activeZone.id;
        return `<g class="pmap-node${act ? " is-active" : ""}" data-zone-id="${esc(z.id)}" tabindex="0" role="button" aria-label="${esc(z.label)}">
          <circle cx="${z.x}" cy="${z.y}" r="${act ? 28 : 22}" fill="${act ? "rgba(56,189,248,0.22)" : "rgba(14,34,62,0.88)"}" stroke="${act ? "#38bdf8" : "rgba(148,184,235,0.55)"}" stroke-width="${act ? 2.5 : 1.5}"/>
          <circle cx="${z.x}" cy="${z.y}" r="5" fill="${act ? "#38bdf8" : "#93c5fd"}"/>
          <text x="${z.x}" y="${z.y + 44}" text-anchor="middle" fill="${act ? "#f8fbff" : "#b9cfe8"}" font-size="13" font-weight="${act ? 700 : 600}">${esc(z.label)}</text>
        </g>`;
      }).join("");
      svgWrap.innerHTML = `<svg viewBox="0 0 700 315" role="img" aria-label="${esc(activeSite.label)}" style="inline-size:100%;block-size:auto;display:block;">
        <defs><pattern id="pmgrid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(148,184,235,0.08)" stroke-width="1"/></pattern></defs>
        <rect width="700" height="315" rx="14" fill="rgba(4,10,20,0.65)" stroke="rgba(148,184,235,0.18)"/>
        <rect width="700" height="315" rx="14" fill="url(#pmgrid)"/>
        ${lines}${nodes}
      </svg>`;
      svgWrap.querySelectorAll("[data-zone-id]").forEach((el) => {
        const pick = () => { activeZone = zs.find((x) => x.id === el.dataset.zoneId) || zs[0]; renderMap(); renderInspector(); };
        el.addEventListener("click", pick);
        el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      });
    };

    tabsEl.innerHTML = SITES.map((s, i) => `<button type="button" class="chip-btn" role="tab" data-site="${esc(s.id)}" aria-selected="${i === 0 ? "true" : "false"}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(s.label)}</button>`).join("");
    tabsEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-site]");
      if (!b) return;
      activeSite = SITES.find((s) => s.id === b.dataset.site) || SITES[0];
      activeZone = activeSite.zones[0];
      tabsEl.querySelectorAll("[data-site]").forEach((x) => { const on = x === b; x.setAttribute("aria-selected", on ? "true" : "false"); x.setAttribute("aria-pressed", on ? "true" : "false"); });
      renderMap();
      renderInspector();
    });
    renderMap();
    renderInspector();
  }

  /* =====================================================================
     3. Guided Instrument Configurator (Strictly Published Spec Options)
     ===================================================================== */
  const CONFIG_HOSTS = [
    { id: "pro-56", maxTargets: 6, outputs: ["4–20 mA", "RS485 Modbus"], targetPool: ["O₂", "H₂S", "CO", "LEL", "NH₃", "Cl₂", "SO₂", "NO₂", "VOC", "CO₂"] },
    { id: "pro-54", maxTargets: 4, outputs: [T("本机显示 / 声光报警", "On-device Display / Alarm"), "USB / Data Log"], targetPool: ["O₂", "H₂S", "CO", "LEL", "NH₃", "PH₃", "VOC", "NO₂"] },
    { id: "pro-57", maxTargets: 1, outputs: ["4–20 mA", "RS485 Modbus"], targetPool: ["H₂S", "CO", "NH₃", "O₂", "SO₂", "Cl₂", "H₂", "LEL"] },
    { id: "pro-46", maxTargets: 1, outputs: [T("4 路继电器", "4 Relays"), "4–20 mA", "RS485"], targetPool: [T("车间粉尘 (AC 静电法)", "Workshop Dust (AC Electrostatic)")] },
    { id: "pro-47", maxTargets: 1, outputs: ["4–20 mA", "RS485"], targetPool: [T("管道高温烟尘 (≤800°C)", "Duct Flue Dust (≤800°C)")] },
    { id: "pro-210", maxTargets: 9, outputs: ["Bluetooth", "RS485"], targetPool: [T("温度", "Temp"), "DO", "pH", T("电导率", "Conductivity"), T("浊度", "Turbidity"), T("叶绿素a", "Chl-a"), T("蓝绿藻", "BGA"), "ORP", T("水深", "Depth")] }
  ];

  const cfgRoot = document.getElementById("configurator-root");
  if (cfgRoot) {
    let hostIdx = 0;
    let selectedTargets = ["O₂", "H₂S", "CO", "LEL"];
    let selectedOutput = CONFIG_HOSTS[0].outputs[0];

    const renderCfg = () => {
      const cfg = CONFIG_HOSTS[hostIdx];
      const prod = (window.XSY_DATA?.products || []).find((p) => p.id === cfg.id);
      if (!prod) return;
      const summary = `${prod.model} | ${selectedTargets.join(", ") || T("未选参数", "None")} | ${selectedOutput}`;
      cfgRoot.innerHTML = `
        <div class="tool-grid-3">
          <div class="field">
            <label for="cfg-host">${T("1. 选择基础主机", "1. Select Base Host")}</label>
            <select id="cfg-host" class="tool-input">
              ${CONFIG_HOSTS.map((h, i) => {
                const hp = (window.XSY_DATA?.products || []).find((x) => x.id === h.id);
                return `<option value="${i}"${i === hostIdx ? " selected" : ""}>${esc(hp ? `${hp.name} (${hp.model})` : h.id)}</option>`;
              }).join("")}
            </select>
          </div>
          <div class="field">
            <label for="cfg-output">${T("2. 信号输出（公开支持项）", "2. Signal Output (Published Options)")}</label>
            <select id="cfg-output" class="tool-input">
              ${cfg.outputs.map((o) => `<option value="${esc(o)}"${o === selectedOutput ? " selected" : ""}>${esc(o)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label for="cfg-qty">${T("3. 询价数量", "3. Quantity")}</label>
            <input id="cfg-qty" type="number" min="1" max="999" value="1" class="tool-input tabular">
          </div>
        </div>
        <div class="field">
          <span class="wizard-label">${IS_EN ? `Target Parameters (up to ${cfg.maxTargets})` : `选择目标监测参数（最多 ${cfg.maxTargets} 项）`}</span>
          <div class="tag-cloud" id="cfg-targets">
            ${cfg.targetPool.map((tg) => {
              const on = selectedTargets.includes(tg);
              return `<button type="button" class="chip-btn" data-cfg-tg="${esc(tg)}" aria-pressed="${on ? "true" : "false"}">${esc(tg)}</button>`;
            }).join("")}
          </div>
        </div>
        <div class="cfg-summary">
          <div>
            <div class="field-hint">${T("配置摘要（不含虚构料号/报价，由工程师确认最终方案）", "Configuration Summary (engineer confirms final SKU & quote)")}</div>
            <div class="mono" style="font-weight:700;color:var(--navy);margin-block-start:0.2rem;">${esc(summary)}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            <button type="button" class="btn btn-primary btn-sm" id="cfg-add-rfq">${T("+ 加入 RFQ 报价清单", "+ Add to RFQ Basket")}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="cfg-print">${T("打印配置单", "Print Config")}</button>
          </div>
        </div>
      `;
      document.getElementById("cfg-host")?.addEventListener("change", (e) => {
        hostIdx = Number(e.target.value) || 0;
        const nc = CONFIG_HOSTS[hostIdx];
        selectedTargets = nc.targetPool.slice(0, Math.min(nc.maxTargets, nc.id === "pro-56" ? 4 : nc.targetPool.length));
        selectedOutput = nc.outputs[0];
        renderCfg();
      });
      document.getElementById("cfg-output")?.addEventListener("change", (e) => { selectedOutput = e.target.value; renderCfg(); });
      document.getElementById("cfg-targets")?.addEventListener("click", (e) => {
        const b = e.target.closest("[data-cfg-tg]");
        if (!b) return;
        const tg = b.dataset.cfgTg;
        if (selectedTargets.includes(tg)) selectedTargets = selectedTargets.filter((x) => x !== tg);
        else if (selectedTargets.length < cfg.maxTargets) selectedTargets.push(tg);
        renderCfg();
      });
      document.getElementById("cfg-print")?.addEventListener("click", () => window.print());
      document.getElementById("cfg-add-rfq")?.addEventListener("click", () => {
        const qty = Math.max(1, Number(document.getElementById("cfg-qty")?.value) || 1);
        window.XSY_RFQ?.add({
          id: `cfg-${prod.id}-${selectedTargets.join("-")}`,
          name: `${prod.name} [${T("定制配置", "Configured")}]`,
          model: prod.model,
          note: `${selectedTargets.join(", ")} | ${selectedOutput}`,
          qty
        });
      });
    };
    renderCfg();
  }
});
