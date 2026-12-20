/* Bilingual (ZH / EN) runtime controller for Xiamen Xinshiyuan Technology Co., Ltd.
 * Zero-bloat for Chinese visitors; dynamically loads data-en.js and site-db-en.js only when lang === "en".
 */
(function () {
  "use strict";

  const ROOT = window.XSY_ROOT || "";
  const IN_EN_DIR = /\/en(\/|$)/.test(location.pathname) || Boolean(window.XSY_STATIC_EN);
  const DETECTED = (() => {
    if (IN_EN_DIR) return "en";
    const m = location.search.match(/[?&]lang=(en|zh)\b/i);
    if (m) {
      const l = m[1].toLowerCase();
      try { localStorage.setItem("xsy_lang", l); } catch {}
      return l;
    }
    try { return localStorage.getItem("xsy_lang") === "en" ? "en" : "zh"; } catch { return "zh"; }
  })();

  window.XSY_LANG = DETECTED;
  document.documentElement.lang = DETECTED === "en" ? "en" : "zh-CN";
  document.documentElement.dataset.lang = DETECTED;

  const isEn = DETECTED === "en";

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  /* Exact static text map across all 13 HTML files + SVG labels */
  const TEXT_EN = {
    "跳转至主要内容": "Skip to main content",
    "欢迎光临厦门市芯世源科技有限公司官网": "Welcome to Xiamen Xinshiyuan Technology Co., Ltd.",
    "服务时间：周一到周五": "Hours: Mon – Fri",
    "全国咨询热线：4000-777189": "Toll-Free Hotline: 4000-777189",
    "网站地图": "Sitemap",
    "厦门市芯世源科技有限公司": "Xiamen Xinshiyuan Technology Co., Ltd.",
    "菜单": "Menu",
    "首页": "Home",
    "产品中心": "Products",
    "解决方案": "Solutions",
    "行业案例": "Cases",
    "新闻中心": "News",
    "关于我们": "About",
    "联系我们": "Contact",
    "检索": "Search",
    "选型报价": "Get a Quote",
    "返回网站首页": "Back to Home",
    "浏览产品中心": "Browse Products",
    "浏览产品矩阵": "Explore Products",
    "探索行业案例": "Explore Cases",
    "启动选型向导": "Launch Selector",
    "查看水质仪表": "Water Analyzers",
    "查看架构视图": "View Architecture",
    "核验资质原件": "View Certificates",
    "打开架构视图": "View Architecture",
    "打开独立详情页 →": "Open Full Page →",
    "打开高清扫描件 →": "Open High-Res Scan →",
    "打开百度商桥在线客服": "Open Live Chat (Baidu Shangqiao)",
    "关闭": "Close",
    "清空": "Clear",
    "清除结果": "Clear Results",
    "重置条件": "Reset Filters",
    "重置表单": "Reset Form",
    "复制地址": "Copy Address",
    "复制留言内容": "Copy Summary",
    "并排对比": "Compare Side-by-Side",
    "打包询价所选型号": "Quote Selected Models",
    "+ 加入对比": "+ Compare",
    "询价此型号": "Request Quote",
    "生成询价留言摘要": "Generate Inquiry Summary",
    "用邮件发送": "Send via Email",
    "直接发邮件 →": "Email Directly →",
    "操作": "Actions",
    "搜索": "Search",
    "检索结果": "Search Results",
    "热门：": "Popular:",
    "加载中…": "Loading…",
    "不限": "Any",
    "↑↓ 选择": "↑↓ Navigate",
    "↵ 打开": "↵ Open",
    "⌘K / Ctrl+K 随时唤起": "Press ⌘K / Ctrl+K anytime",

    /* Hero & KPIs */
    "厦门软件园三期 · 环保监测仪表与系统集成": "Xiamen Software Park Phase III · Environmental Monitoring & Integration",
    "您选择的不只是产品": "More Than Instruments—",
    "更是行业设备应用方案": "Engineered Monitoring Solutions",
    "专注气体检测、粉尘监测、海洋与多参数水质分析仪表及系统集成；支持 1000 多种不同气体与水质检测需求、浓度量程与功能配置个性化订制。": "Specializing in gas detection, dust monitoring, marine & multi-parameter water-quality analyzers, and integrated systems—customizable for 1,000+ gas and water targets, ranges, and configurations.",
    "1000+ 种": "1,000+",
    "气体与水质定制": "Gas & Water Targets",
    "防爆与计量证书档案": "Ex & Metrology Certs",
    "在线机型防护等级": "Online Housing Rating",
    "业务覆盖 20 大行业领域": "20 Industry Sectors",
    "在线式多合一气体检测仪": "Fixed Multi-Gas Detector",
    "同时检测": "Multi-Gas",
    "≤6 种气体": "Up to 6 Gases",
    "防生物附着": "Biofouling Control",
    "典型监测参数（共 9 项）": "Parameters (9 Total)",
    "核心硬件指标": "Key Hardware Specs",
    "核心监测指标": "Core Performance",
    "快速参数": "Quick Specs",
    "车间粉尘检测仪": "Workshop Dust Monitor",
    "原理": "Principle",
    "交流静电法": "AC Electrostatic",
    "粒径": "Particle Size",
    "开关量": "Relay Output",
    "4 路继电器": "4 Relays",
    "泵吸式便携气体检测仪": "Pump-Suction Portable Detector",
    "主控": "MCU",
    "32位 ARM": "32-bit ARM",
    "重复性": "Repeatability",
    "线性误差": "Linearity Error",
    "原位多参数水质分析仪": "In-Situ Multi-Parameter Water Analyzer",
    "溶解氧": "DO",
    "浊度": "Turbidity",
    "水深": "Depth",
    "防护": "Ingress",

    /* Bento Atlas */
    "全链路监测能力总览": "Full-Stack Monitoring Overview",
    "点击任意板块直达对应产品、架构或认证资料": "Click any module to jump to instruments, architecture, or certifications",
    "6 款在展 · 44 项气体": "6 Shown · 44 Gases",
    "气体检测与传感器模组": "Gas Detectors & OEM Sensor Modules",
    "覆盖固定式四合一在线监测（N619-401）、泵吸/扩散式便携检测（MA19 / MA19-201）、报警控制主机、高温预处理系统与智能 OEM 模组。": "Covering fixed 4-in-1 online monitors (N619-401), pump/diffusion portables (MA19 / MA19-201), alarm controllers, high-temp pretreatment systems, and smart OEM modules.",
    "CNEX 防爆 · N619": "CNEX Ex · N619",
    "3 款在展 · 电荷法": "3 Shown · Electrostatic",
    "车间 / 管道 / 便携粉尘监测": "Workshop / Duct / Portable Dust",
    "交流静电测量免维护原理，覆盖车间直读联动（NM19/TCJ）、最高 800℃ 烟道连续监测（NM19-TGD）与便携巡检（MA19/TF/BOS）。": "Maintenance-free AC electrostatic sensing for workshop direct readout (NM19/TCJ), up to 800°C flue-gas ducts (NM19-TGD), and portable inspection (MA19/TF/BOS).",
    "9 项参数": "9 Parameters",
    "海洋与多参数水质": "Marine & Water Quality",
    "MN19-MT 原位监测温度、DO、pH、电导、浊度、叶绿素a、蓝绿藻、ORP 与水深，防生物附着 >8 周。": "MN19-MT measures temperature, DO, pH, conductivity, turbidity, chlorophyll-a, blue-green algae, ORP, and depth with >8-week anti-biofouling.",
    "MN19-MT · 防玷污 >8周 · 12V ≤5W": "MN19-MT · >8 wk Anti-Fouling · 12V ≤5W",
    "交互拓扑图": "Topology",
    "预处理与系统集成架构": "Pretreatment & System Architecture",
    "预处理": "Pretreatment",
    "MN19-MT 水质": "MN19-MT Water",
    "出厂默认量程与指标": "Factory Ranges & Specs",
    "泵吸式便携检测": "Pump-Suction Portable",
    "热线：4000-777189": "Hotline: 4000-777189",
    "网站首页": "Home",
    "点击查看“感知层 → MN-3000-Q 预处理 → MN19-108 报警主机 → 联动与平台”完整信号链路。": "Inspect the 4-layer signal path: Field Sensors → MN-3000-Q Pretreatment → MN19-108 Controller → Relay & Cloud.",
    "2 份公开证书原件": "2 Public Scans",
    "公开防爆合格证 CNEx22.5122X（有效至 2027-10-11）与广州计量院检定证书 NH-201633647 扫描原件。": "Original scans of Ex certificate CNEx22.5122X (valid to 2027-10-11) and Guangzhou Metrology verification NH-201633647.",
    "9 大案例 · 20 行业": "9 Cases · 20 Sectors",
    "石化、冷链、粮仓与管廊": "Petrochem, Cold Chain, Silos & Tunnels",
    "按危化气体、粉尘、低温特种及大气市政筛选行业监测方案与气体清单。": "Filter industry case studies and target gas lists across hazmat, dust, cryogenic, and municipal monitoring.",

    /* Wizard & Catalog */
    "智能选型向导": "Smart Model Selector",
    "按监测对象、部署方式与工况条件筛选匹配的实测在展型号（所有匹配标签均源自产品公开参数）。": "Narrow down displayed flagship models by target medium, deployment style, and site conditions (all tags verified from published specs).",
    "按监测对象、部署方式与工况条件筛选匹配的实测在展型号。": "Filter displayed flagship models by target medium, deployment style, and site conditions.",
    "01 · 监测对象": "01 · Target Medium",
    "02 · 部署方式": "02 · Deployment",
    "03 · 工况要求": "03 · Conditions",
    "气体": "Gas",
    "粉尘": "Dust",
    "水质": "Water Quality",
    "在线固定 / 集成": "Fixed / Integrated",
    "便携移动": "Portable",
    "防爆要求": "Ex-Proof",
    "多参数同测": "Multi-Parameter",
    "高温烟气": "High-Temp Flue Gas",
    "产品中心与工程参数矩阵": "Products & Engineering Specs Matrix",
    "产品中心与单气定制目录": "Product Center & Single-Gas Catalog",
    "覆盖原官网全部 10 款在展仪器（含海洋水质监测 MN19-MT），支持智能选型筛选、最多 3 款并排参数对比与全表速查。": "Covers all 10 flagship instruments (including the MN19-MT water analyzer) with smart filtering, 3-model side-by-side comparison, and a full specs matrix.",
    "整合原官网 10 款核心在展主机/分析仪与全部 97 项按气体划分的便携式、在线式单气定制型号，支持智能选型、参数对比与气体速查。": "Includes all 10 flagship instruments/analyzers plus 97 portable and online single-gas custom variants, with smart filtering, comparison, and gas index.",
    "完整产品中心（107 项）→": "Full Product Center (107 Items) →",
    "全系列 10 款仪器技术参数速查总表": "Master Specification Matrix (10 Flagship Models)",
    "方便工程选型与采购一次横向比对；窄屏自动切换为卡片式参数视图，也可点击“对比”加入并排矩阵。": "Compare engineering specs horizontally in one table; automatically adapts to cards on narrow screens.",
    "方便工程选型与采购一次横向比对；窄屏自动切换为卡片式参数视图。": "Compare key specifications side by side; adapts to cards on narrow screens.",
    "芯世源科技在展型号核心参数对照表（均摘录自原官网公开参数及证书）": "Key Specifications of Featured Xinshiyuan Instruments (from published specs & certificates)",
    "产品名称与型号": "Product & Model",
    "类别 / 部署": "Category / Mount",
    "量程或通道": "Range / Channels",
    "精度 / 漂移": "Accuracy / Drift",
    "响应 / 采样": "Response / Sampling",
    "防护等级": "Ingress Rating",
    "输出与供电": "Output & Power",
    "可检测气体速查索引": "Detectable Gas Quick Index",
    "可检测气体速查索引（原官网收录 44 项）": "Detectable Gas Quick Index (44 Gases)",
    "点击任意气体查看匹配型号与相关案例，或一键带入询价；支持关键词实时筛选。": "Click any gas to see matching models and related cases, or request a quote. Filter by keyword in real time.",
    "点击任意气体即可直接带入下方询价表单；支持关键词实时筛选。": "Click any gas to see matching models and related cases, or request a quote. Filter by keyword in real time.",
    "点击任意气体即可直接带入询价表单；支持关键词实时筛选。": "Click any gas to pre-fill the inquiry form; supports instant keyword filtering.",
    "查看水质监测细分产品目录（原官网网站地图收录的 16 个子分类）": "View Water-Quality Subcategories (16 Listed Categories)",
    "以下细分分类整理自公司水质监测产品目录，点击任意条目可直接带入站内询价表单。": "These 16 subcategories come from the company's water-quality catalog. Click any item to pre-fill an inquiry.",
    "以下细分分类来自原官网站点地图，点击可前往原站查看对应栏目。": "These 16 subcategories come from the company's water-quality catalog. Click any item to pre-fill an inquiry.",
    "单气定制型号全目录（原站 97 项）": "Custom Single-Gas Catalog (97 Models)",
    "整理自原官网完整站点地图（便携式单气系列、在线式单气系列及专项监测仪表）。标有“重复命名”者为原站存在重复条目，点击可参考对应主机参数或发起定制询价。": "Cataloged from the complete product directory (portable single-gas, online single-gas, and specialty analyzers). Entries marked \"Duplicate Title\" reflect duplicate listings in the original sitemap.",

    /* Architecture SVG */
    "监测与报警联动系统架构": "Monitoring & Alarm Linkage Architecture",
    "依据原官网各产品接口与案例联动描述梳理的典型四层信号链路，点击任意节点查看对应型号与参数。": "Typical 4-layer signal architecture compiled from published product interfaces and case studies. Click any node to inspect models and specs.",
    "采样 / 电荷 / 光学信号": "Sampling / Charge / Optical",
    "8路干接点 / 无线传输": "8 Relays / Wireless",

    /* Cases, About, Certs, Solutions, News */
    "行业客户案例": "Industry Cases",
    "行业客户案例中心": "Industry Case Studies",
    "行业客户案例（9 大行业）": "Case Studies (9 Industries)",
    "整合原官网全部 9 个行业监测应用场景，支持按工况类别筛选；点击查看监测因子与系统配置详情。": "All 9 verified industry deployment scenarios, filterable by sector with target gas lists and system details.",
    "覆盖原官网全部 9 个行业监测应用场景；点击任意案例进入独立阅读页查阅监测位置、目标气体与联动机制。": "Covers all 9 industry monitoring scenarios; open any case to read monitoring points, target gases, and alarm linkage.",
    "全部 9 大案例 →": "All 9 Cases →",
    "图片说明：前 5 项行业案例（石油石化、无人机大气监测、食品厂冷链、粮仓熏蒸、车间粉尘）因原官网错配无关模板图，已替换为对应行业场景示意图；后 4 项（污水厂处理、航空航天、地下管廊、仓储行业）沿用原官网实配图片。": "Image note: For the first 5 cases (petrochemical, drone air monitoring, cold chain, grain silos, workshop dust), the original site showed unrelated template photos, so representative scene images are used here. The last 4 cases (sewage treatment, aerospace, utility tunnels, warehousing) use the original site's authentic photos.",
    "图片说明：前 5 项行业案例因原官网错配无关模板图，已替换为对应行业场景示意图；后 4 项（污水厂处理、航空航天、地下管廊、仓储行业）沿用原官网实配图片。": "Image note: Cases 1–5 use representative scene images replacing mismatched template photos from the original site; cases 6–9 keep the original site's authentic photos.",
    "关于厦门市芯世源科技有限公司": "About Xiamen Xinshiyuan Technology",
    "关于我们与资质认证": "About Us & Certifications",
    "集环保科研、设计、生产、维护、销售和系统集成为一体的综合性高科技企业，扎根于“安全 + 环保”。": "An integrated high-tech enterprise combining R&D, design, manufacturing, maintenance, sales, and system integration—rooted in \"Safety + Environment\".",
    "集环保科研、设计、生产、维护、销售和系统集成为一体的综合性高科技企业": "Integrated environmental R&D, design, manufacturing, sales & system integration",
    "原官网公司简介明确列示的应用领域：": "Application sectors listed in the official company profile:",
    "服务宗旨": "Service Philosophy",
    "延续原官网公开的三项服务理念，以清晰的建筑排版替代原有低分辨率贴图。": "The company's three published service principles, presented in crisp typographic layout.",
    "荣誉与资质证书": "Certifications & Credentials",
    "如实展示原官网公开的 2 份证书原件及票面关键信息与标示有效期；点击缩略图可放大查阅高清扫描件。": "Displaying both publicly archived original certificate scans with exact printed details and validity dates. Click any thumbnail to inspect the high-res scan.",
    "行业解决方案": "Solutions",
    "行业解决方案中心": "Industry Solutions",
    "行业解决方案（20 篇全文）": "Solutions (20 Full Texts)",
    "原官网公开发布的 10 篇海洋观测、水质在线监测、VOC 废气与智慧市政解决方案。": "10 featured ocean-observation, online water-quality, VOC exhaust, and smart-city monitoring solutions.",
    "完整收录原官网全部 20 篇系统解决方案正文，站内即可直接阅读与筛选，无需跳转旧版页面。": "All 20 complete system-solution articles archived locally for reading and filtering.",
    "全部 20 篇方案 →": "All 20 Solutions →",
    "新闻资讯": "News & Guides",
    "新闻中心与选型知识": "News & Selection Guides",
    "汇集原官网最新行业动态与仪器选型指南（桌面与移动端完整呈现）。": "Latest industry news and instrument selection guides (fully accessible on desktop and mobile).",
    "收录公司全部 57 篇文章目录；其中 17 篇已完整归档站内正文（标示“站内全文”），其余 40 篇标示“目录索引”，点击可在站内查看说明或向工程师索取详细选型资料。": "All 57 articles indexed: 17 include full archived text (\"Full Text\"), and 40 are internal directory entries (\"Index Only\") with direct options to request technical documentation.",
    "全部 57 篇文章 →": "All 57 Articles →",
    "全部 57 篇": "All 57",
    "站内全文（17）": "Full Text (17)",
    "行业动态": "Industry News",
    "选型知识": "Selection Guide",
    "硫化氢": "Hydrogen Sulfide",
    "车间粉尘在线监测": "Workshop Dust Monitoring",
    "在线监测主力型号": "Flagship Online Monitors",
    "海洋与地表水监测": "Marine & Surface Water",
    "可燃": "Combustible",
    "氨气": "Ammonia",
    "氟利昂": "Freon",
    "污水厂": "Wastewater",

    /* Hero Badges & Page Stats */
    "10 款核心参数主机": "10 Flagship Models",
    "97 项单气定制目录": "97 Single-Gas Variants",
    "44 项气体索引": "44 Detectable Gases",
    "16 项水质细分": "16 Water Subcategories",
    "20 篇站内全文": "20 Full-Text Solutions",
    "支持主题筛选与搜索": "Filter & Search",
    "9 大行业案例": "9 Industry Cases",
    "支持按工况筛选": "Filter by Sector",
    "57 篇完整索引": "57 Indexed Articles",
    "17 篇站内全文": "17 Full-Text Articles",
    "40 篇目录索引": "40 Index Entries",
    "20 大应用行业": "20 Industry Sectors",
    "1000+ 种检测定制": "1,000+ Custom Targets",
    "周一到周五": "Mon – Fri",
    "产品详情": "Product Details",
    "方案详情": "Solution Details",
    "案例详情": "Case Study Details",
    "正文阅读": "Article Reader",
    "完整网站地图": "Full Sitemap",
    "全站所有栏目、产品详情页、行业案例页、解决方案全文与资讯阅读页一站式索引。": "One-stop index to every page, product detail sheet, industry case, full-text solution, and article.",
    "页面未找到（404）": "Page Not Found (404)",
    "您访问的地址可能已移动或不存在。您可以使用顶部 ⌘K 检索，或直接返回首页与产品中心。": "The page you requested may have moved or does not exist. Press ⌘K to search, or return home or to the product center.",

    /* Contact & Inquiry Form */
    "联系我们与在线留言": "Contact & Online Inquiry",
    "在线留言 / 产品定制询价": "Online Inquiry / Custom Quote",
    "已移除原站失效百度地图密钥弹窗，支持一键复制地址与外部地图直达，表单自动对接对比或选型型号。": "Replaces the original site's broken Baidu Map alert with one-click address copy, map links, and pre-filled inquiry support.",
    "已移除原站失效百度地图密钥弹窗，提供一键复制地址、高德/百度地图直达及无干扰实时校验询价表单。": "Replaces the broken Baidu Map alert with one-click address copy, Amap/Baidu Map links, and real-time accessible validation.",
    "全国免费咨询服务热线": "Toll-Free Consultation Hotline",
    "公司热线：": "Hotline:",
    "手机号码": "Mobile Phone",
    "手机号码：": "Mobile:",
    "手机：": "Mobile:",
    "联系 QQ": "QQ Contact",
    "联系 QQ：": "QQ:",
    "电子邮箱": "Email",
    "邮箱：": "Email:",
    "电话：": "Tel:",
    "公司地址": "Office Address",
    "联系地址": "Address",
    "地址：厦门市集美区新源路35-1号厂房": "Address: Factory Building, No. 35-1 Xinyuan Road, Jimei District, Xiamen, China",
    "厦门市集美区新源路35-1号厂房": "Factory Building, No. 35-1 Xinyuan Road, Jimei District, Xiamen, China",
    "地址：厦门市集美区火炬高新区软件园三期C02栋1109-1110单元": "Address: Factory Building, No. 35-1 Xinyuan Road, Jimei District, Xiamen, China",
    "厦门市集美区火炬高新区软件园三期C02栋1109-1110单元": "Factory Building, No. 35-1 Xinyuan Road, Jimei District, Xiamen, China",
    "上班时间：": "Hours:",
    "上班时间：周一到周五 · 联系人：紫桐": "Hours: Mon – Fri · Contact: Zitong",
    "（紫桐）": " (Zitong)",
    "高德地图": "Amap",
    "百度地图": "Baidu Map",
    "填写在线询价留言": "Submit an Inquiry",
    "字段完整对应原官网留言表单。提交后生成可复制、可发送邮件的询价摘要（静态预览版不直连后台数据库）。": "Fields match the original inquiry form. Submitting generates a copyable, emailable summary (static site—no data is sent to a backend server).",
    "留言标题": "Subject",
    "例如：咨询 N619-401 四合一气体检测仪报价与量程定制": "e.g., Quote & custom range for N619-401 4-in-1 gas detector",
    "请填写留言标题（至少 2 个字符）。": "Please enter a subject (at least 2 characters).",
    "您的姓名": "Your Name",
    "联系电话": "Phone Number",
    "手机或座机号码，便于工程师回电沟通": "Mobile or landline so an engineer can reach you",
    "请输入有效的联系电话（至少 6 位数字）。": "Please enter a valid phone number (at least 6 digits).",
    "请输入格式正确的电子邮箱，例如 name@company.com。": "Please enter a valid email address, e.g. name@company.com.",
    "留言内容": "Message",
    "可填写目标检测气体/水质参数、量程范围、安装环境或数量需求": "Specify target gases or water parameters, measuring ranges, site conditions, or quantity",
    "说明：本页为静态重设计版本，点击提交不会上传至外部服务器；可在确认弹窗中一键复制摘要或通过邮件发送。": "Note: This static redesign does not upload data to a server. You can copy the summary or open your email client from the confirmation dialog.",
    "询价留言摘要已生成": "Inquiry Summary Ready",
    "本页为静态完整重设计版本，尚未连接原站后端接口，未向服务器发送数据。您可直接复制下方摘要或唤起邮件客户端发送至": "This static version is not yet connected to a backend API, so no data was uploaded. Copy the summary below or email it to",
    "，也可致电": ", or call",
    "联系工程师。": " to speak with an engineer.",

    /* Footer & Popover & Modals */
    "厦门市芯世源科技有限公司，扎根于“安全 + 环保”，提供气体检测、粉尘检测、水质分析仪表与系统集成服务。": "Xiamen Xinshiyuan Technology Co., Ltd. — rooted in \"Safety + Environment,\" delivering gas detection, dust monitoring, water-quality analyzers, and system integration.",
    "站点栏目": "Navigation",
    "企业与索引": "Company & Index",
    "联系方式": "Contact",
    "产品中心（10 主机 + 97 单气）": "Products (10 Flagship + 97 Single-Gas)",
    "XML 地图": "XML Sitemap",
    "原官网版权声明：Copyright © 2012-2018 厦门风寰网络科技 版权所有": "Original Site Copyright: Copyright © 2012-2018 厦门风寰网络科技 (Xiamen Fenghuan Network Tech) All Rights Reserved",
    "备案号：闽ICP备2022010290号-1": "ICP Filing: 闽ICP备2022010290号-1",
    "在线咨询": "Support",
    "联系客服与技术支持": "Customer & Engineering Support",
    "获取产品选型支持、现场方案沟通与售后对接。": "Product selection guidance, site integration advice, and after-sales support.",
    "致电 4000-777189": "Call 4000-777189",
    "微信扫一扫加关注": "Scan to follow on WeChat",
    "微信扫一扫加关注，联系工程师选型": "Scan on WeChat to reach our engineering team",
    "产品参数并排对比": "Side-by-Side Spec Comparison",
    "所有数据均摘录自原官网公开参数及证书票面": "All data verified from published specifications and certificate scans",
    "查看网站地图": "View Sitemap",
    "主机/预处理": "Controller / Pretreatment",

    /* Page Titles */
    "厦门市芯世源科技有限公司 | 气体检测仪 · 粉尘检测仪 · 水质监测仪表与系统集成": "Xiamen Xinshiyuan Technology Co., Ltd. | Gas, Dust & Water-Quality Monitoring Instruments",
    "产品中心（10 款核心主机 + 97 单气型号） | 厦门市芯世源科技有限公司": "Products (10 Flagship + 97 Single-Gas Models) | Xinshiyuan Tech",
    "产品详情 | 厦门市芯世源科技有限公司": "Product Details | Xinshiyuan Tech",
    "行业解决方案中心（20 篇站内全文） | 厦门市芯世源科技有限公司": "Industry Solutions (20 Full Texts) | Xinshiyuan Tech",
    "解决方案详情 | 厦门市芯世源科技有限公司": "Solution Details | Xinshiyuan Tech",
    "行业客户案例（9 大行业） | 厦门市芯世源科技有限公司": "Case Studies (9 Industries) | Xinshiyuan Tech",
    "案例详情 | 厦门市芯世源科技有限公司": "Case Study Details | Xinshiyuan Tech",
    "新闻中心与选型知识（57 篇索引） | 厦门市芯世源科技有限公司": "News & Selection Guides (57 Indexed) | Xinshiyuan Tech",
    "文章阅读 | 厦门市芯世源科技有限公司": "Article Reader | Xinshiyuan Tech",
    "关于我们与资质认证 | 厦门市芯世源科技有限公司": "About Us & Certifications | Xinshiyuan Tech",
    "联系我们与在线留言 | 厦门市芯世源科技有限公司": "Contact & Inquiry | Xinshiyuan Tech",
    "完整网站地图 | 厦门市芯世源科技有限公司": "Full Sitemap | Xinshiyuan Tech",
    "页面未找到 | 厦门市芯世源科技有限公司": "Page Not Found | Xinshiyuan Tech",

    /* Labels */
    "搜索产品、型号、气体、案例或方案": "Search products, models, gases, cases, or solutions",
    "搜索文章标题": "Search article titles",
    "搜索解决方案": "Search solutions",
    "筛选单气型号": "Filter single-gas variants",
    "筛选气体名称": "Filter gas names",
    "筛选气体检测仪": "Filter gas detectors",
    "筛选粉尘检测仪": "Filter dust monitors",
    "输入关键词快速跳转": "Type a keyword to jump",
    "工程工具": "Tools",
    "工程工具箱": "Engineering Tools",
    "产品选型手册": "Selection Manual",
    "产品选型手册（PDF）": "PDF Selection Manual",
    "导出 / 打印 PDF 手册": "Print / Save PDF Manual",
    "2026–2027 产品选型手册（可导出 PDF） | 厦门市芯世源科技有限公司": "2026–2027 Product Selection Manual (PDF) | Xinshiyuan Tech",
    "15 主机 + 97 单气": "15 Flagship + 97 Single-Gas",
    "产品中心（15 主机 + 97 单气）": "Products (15 Flagship + 97 Single-Gas)",
    "产品中心（15 款核心主机 + 97 单气型号） | 厦门市芯世源科技有限公司": "Products (15 Flagship + 97 Single-Gas Models) | Xinshiyuan Tech",
    "15 款核心参数主机": "15 Flagship Models",
    "完整产品中心（112 项）→": "Full Product Center (112 Items) →",
    "全系列 15 款仪器技术参数速查总表": "Master Specification Matrix (15 Flagship Models)",
    "覆盖原官网全部 15 款在展仪器（含海洋水质监测 MN19-MT），支持智能选型筛选、最多 3 款并排参数对比与全表速查。": "Covers all 15 flagship instruments (including 5 new Product Manual editions & MN19-MT) with smart filtering, 3-model comparison, and master specs matrix.",
    "整合原官网 15 款核心在展主机/分析仪与全部 97 项按气体划分的便携式、在线式单气定制型号，支持智能选型、参数对比与气体速查。": "Includes 15 flagship instruments (10 web + 5 Product Manual additions) plus 97 portable/online single-gas variants.",
    "3 项资质记录（含 SIL 2）": "3 Cert Records (incl. SIL 2)",
    "防爆合格证 CNEx22.5122X（至 2027-10-11）、ECM SIL 2（至 2027-01-13，手册载明）与计量检定证书 NH-201633647。": "CNEx22.5122X (to 2027-10-11), ECM SIL 2 (to 2027-01-13, from manual), and verification cert NH-201633647.",
    "展示公开的 2 份清晰扫描件与选型手册载明的 SIL 2 记录；其他待重扫证书如下方说明所示。": "Showing 2 clear original scans plus the ECM SIL 2 record from the Product Manual; other partially occluded manual certs are noted below.",
    "手册其他证书说明（独立高清原件待补充）：《产品选型手册》另载有一氧化碳气体报警器计量器具型式批准证书（CPA，N619-CO-1000P / N619-CO-500P，原图部分字迹遮挡，可见约 2024C188-18 / 2025-04）及历史校准证书（2023-12-06 至 2024-12-05）。待获取清晰原件后再补全完整编号与扫描图。": "Additional credentials in the Product Manual (standalone high-res scans pending): PRC CPA Type Approval for CO gas alarms (N619-CO-1000P / N619-CO-500P; partial text reads 2024C188-18 / 2025-04) and historical calibration certificate (2023-12-06 to 2024-12-05).",
    "请启用 JavaScript 以加载完整 15 款仪表选型手册。您仍可致电": "Enable JavaScript to load the full 15-model selection manual. You can still call",
    "RFQ 询价清单": "RFQ Quote Basket",
    "清空清单": "Clear Basket",
    "导出 CSV": "Export CSV",
    "复制清单": "Copy List",
    "带入询价表单": "Send to Inquiry Form",
    "支持调整数量、导出 CSV 表格或带入联系表单": "Adjust quantities, export CSV, or pre-fill the inquiry form",
    "请启用 JavaScript 以使用交互式换算器、选型向导、RFQ 清单与检索功能。您仍可致电": "Enable JavaScript for interactive tools, search, and RFQ basket. You can still call",
    "或发邮件至": "or email",
    "Esc 关闭": "Esc Close",
    "工程工具箱（气体单位换算 · 工艺图 · 配置器） | 厦门市芯世源科技有限公司": "Engineering Tools (Gas Converter · Process Maps · Configurator) | Xinshiyuan Tech",
    "离线可用的气体浓度单位换算器、交互式典型工艺监测站点图，以及基于公开参数的主机配置生成器（支持加入 RFQ 清单并导出 CSV / 打印 PDF）。": "Offline-ready gas unit converter, interactive facility monitoring maps, and verified host configurator with RFQ basket CSV/PDF export.",
    "免费在线工程工具：ppm ↔ mg/m³ 与 %LEL 气体浓度换算器、四大典型工厂/站点交互式工艺监测图，以及基于公开参数的配置清单生成器（支持导出 RFQ CSV 与 PDF）。": "Free offline-ready engineering tools: ppm ↔ mg/m³ & %LEL gas converter, 4 interactive facility process maps, and a verified spec configurator with RFQ CSV & PDF export.",
    "ppm ↔ mg/m³ 换算器": "ppm ↔ mg/m³ Converter",
    "4 大工艺交互图": "4 Process Maps",
    "主机配置生成器": "Host Configurator",
    "ppm ↔ mg/m³ 与 %LEL 气体浓度换算器": "ppm ↔ mg/m³ & %LEL Gas Concentration Converter",
    "基于理想气体状态方程（摩尔体积 Vm = 22.414 × (T+273.15)/273.15 × 101.325/P）；物性常数仅供参考，报警阈值请以现场安全规范为准。": "Based on the ideal gas law (molar volume Vm = 22.414 × (T+273.15)/273.15 × 101.325/P). Physical constants are for engineering reference; follow site safety codes for alarm setpoints.",
    "典型场景交互式工艺监测点图": "Interactive Facility Monitoring Process Maps",
    "点击任意监测点位，即时查看目标气体/水质因子、对应实测在展仪表与关联行业案例。": "Click any monitoring node to inspect target gases/water parameters, matching verified instruments, and related industry cases.",
    "仪表配置清单生成器": "Instrument Configuration Builder",
    "所有选项均严格源自公开技术参数表，不生成虚构料号或价格；配置完成后可直接加入 RFQ 报价清单或打印为 PDF。": "All options come strictly from published specifications without invented SKUs or pricing. Add completed builds directly to the RFQ basket or print to PDF.",
    "下载 PDF 手册（23 页 A4）": "Download PDF (23-Page A4)",
    "打印 / 另存 PDF": "Print / Save PDF"
  };

  /* Exact static attribute map */
  const ATTR_EN = {
    "MA19 泵吸式便携气体检测仪及金属采样探杆": "MA19 pump-suction portable gas detector with metal sampling probe",
    "MN19-MT 原位多参数水质分析仪探头": "MN19-MT in-situ multi-parameter water-quality analyzer probe",
    "N619-401 固定式四合一在线气体检测仪，配声光报警灯": "N619-401 fixed 4-in-1 online gas detector with audio-visual strobe",
    "NM19/TCJ 车间专用粉尘浓度检测仪 Exd 隔爆箱体": "NM19/TCJ workshop dust concentration monitor with Exd enclosure",
    "厦门市芯世源科技有限公司官方微信二维码": "Official WeChat QR code of Xiamen Xinshiyuan Technology Co., Ltd.",
    "微信二维码": "WeChat QR code",
    "芯世源科技 XINSHIYUAN TECHNOLOGY": "Xinshiyuan Technology",
    "上一个主打产品": "Previous featured instrument",
    "下一个主打产品": "Next featured instrument",
    "主导航": "Main navigation",
    "主打产品幻灯片": "Featured instrument carousel",
    "产品分类筛选": "Product category filter",
    "全站快速检索": "Site-wide quick search",
    "关闭产品详情弹窗": "Close product details dialog",
    "关闭命令面板": "Close command palette",
    "关闭客服面板": "Close support popover",
    "关闭对比弹窗": "Close comparison dialog",
    "关闭证书预览弹窗": "Close certificate preview dialog",
    "关闭询价摘要弹窗": "Close inquiry summary dialog",
    "厦门市芯世源科技有限公司 首页": "Xiamen Xinshiyuan Technology Co., Ltd. Home",
    "型号对比栏": "Model comparison dock",
    "快速联系与在线客服": "Quick contact and live support",
    "快速跳转结果": "Quick jump results",
    "打开全站快速检索（快捷键 Ctrl+K 或 Cmd+K）": "Open site-wide quick search (Ctrl+K or Cmd+K)",
    "按主题筛选解决方案": "Filter solutions by topic",
    "按行业分类筛选案例": "Filter cases by industry",
    "核心主打仪器展台": "Featured instruments showcase",
    "核心能力与认证指标": "Core capabilities & certification highlights",
    "第 1 项，共 4 项": "Slide 1 of 4",
    "第 2 项，共 4 项": "Slide 2 of 4",
    "第 3 项，共 4 项": "Slide 3 of 4",
    "第 4 项，共 4 项": "Slide 4 of 4",
    "系统架构节点": "System architecture nodes",
    "返回顶部": "Back to top",
    "选择主打产品": "Select featured instrument",
    "面包屑导航": "Breadcrumb",
    "查看 MA19": "View MA19",
    "查看 MN19-MT": "View MN19-MT",
    "查看 N619-401": "View N619-401",
    "查看 NM19/TCJ": "View NM19/TCJ",
    "搜索 112 款产品、44 气体、20 方案、9 案例、57 资讯…": "Search 112 products, 44 gases, 20 solutions, 9 cases, 57 articles…",
    "搜索 107 款产品、44 气体、20 方案、9 案例、57 资讯…": "Search 112 products, 44 gases, 20 solutions, 9 cases, 57 articles…",
    "搜索型号、气体或案例（如 N619-401、硫化氢）": "Search model, gas, or case (e.g. N619-401, H2S)",
    "搜索文章，如 硫化氢 / 臭氧": "Search articles, e.g. H2S / ozone",
    "搜索方案，如 排水 / COD / VOC": "Search solutions, e.g. drainage / COD / VOC",
    "筛选单气型号，如 氧气 / DMAC / 氨氮": "Filter variants, e.g. O2 / DMAC / ammonia",
    "输入气体名，如 氨气 / VOC": "Filter gases, e.g. Ammonia / VOC",
    "了解厦门市芯世源科技有限公司企业简介、20 大覆盖行业、服务宗旨及公开的 CNEX 防爆合格证与 CNAS 检定证书。": "Learn about Xiamen Xinshiyuan Technology Co., Ltd., its 20 industry sectors, service principles, and publicly archived CNEX and CNAS certificates.",
    "厦门市芯世源科技有限公司完整站点地图，索引全部页面、10 款核心产品、97 项单气目录、20 篇解决方案、9 大行业案例与 57 篇文章。": "Complete sitemap of Xiamen Xinshiyuan Technology Co., Ltd. indexing all pages, 10 flagship products, 97 variants, 20 solutions, 9 cases, and 57 articles.",
    "厦门市芯世源科技有限公司是一家集环保科研、设计、生产、维护、销售和系统集成为一体的综合性高科技企业，提供气体检测仪、粉尘检测仪、报警控制主机、气体预处理系统及多参数水质分析仪等定制化监测方案。": "Xiamen Xinshiyuan Technology Co., Ltd. delivers custom gas detectors, dust monitors, alarm controllers, gas pretreatment systems, and multi-parameter water-quality analyzers.",
    "完整收录原官网 20 篇海洋观测、水质在线监测、污水处理、固定污染源废气 VOC 及智慧城市排水防汛解决方案正文。": "All 20 full-text solutions covering ocean observation, online water quality, wastewater, VOC exhaust monitoring, and smart-city drainage.",
    "完整收录原官网 57 篇气体/粉尘/水质检测行业动态与选型知识索引，其中 17 篇已内置站内全文阅读。": "All 57 gas, dust, and water-monitoring news and selection guide entries (17 with full archived text).",
    "您访问的页面不存在，请返回首页或使用全站快速检索。": "The requested page was not found. Return home or use quick search.",
    "查看厦门市芯世源科技有限公司核心检测仪器完整技术参数、应用场景、防护等级及结构示意图。": "Complete specifications, applications, ingress ratings, and diagrams for Xiamen Xinshiyuan instruments.",
    "查看厦门市芯世源科技有限公司行业客户监测案例完整说明与气体因子清单。": "Full descriptions and target gas lists for Xiamen Xinshiyuan industry monitoring case studies.",
    "浏览厦门市芯世源科技有限公司全部 10 款核心在展仪器（含完整参数表与对比矩阵）及原官网 97 项便携/在线单气定制型号目录。": "Browse all 10 flagship instruments and 97 portable/online single-gas custom variants from Xiamen Xinshiyuan Technology.",
    "浏览厦门市芯世源科技有限公司覆盖石油石化、无人机大气监测、食品冷链、粮仓熏蒸、车间粉尘、污水厂、航空航天、地下管廊及仓储行业的 9 个完整案例。": "Explore 9 industry case studies across petrochemical, drone air monitoring, cold chain, grain silos, workshop dust, wastewater, aerospace, tunnels, and warehousing.",
    "联系厦门市芯世源科技有限公司：全国热线 4000-777189，手机 18144145161（紫桐），邮箱 208014933@qq.com，厦门火炬高新区软件园三期C02栋1109-1110单元。": "Contact Xiamen Xinshiyuan Technology: Hotline 4000-777189, Mobile +86 181-4414-5161 (Zitong), Email 208014933@qq.com, Software Park Phase III, Xiamen.",
    "阅读厦门市芯世源科技有限公司技术资讯与仪器选型知识完整正文。": "Read technical articles and instrument selection guides from Xiamen Xinshiyuan Technology.",
    "阅读厦门市芯世源科技有限公司行业监测与系统集成解决方案完整正文。": "Read full-text monitoring and system integration solutions from Xiamen Xinshiyuan Technology.",
    "切换深色/浅色主题": "Toggle dark/light theme",
    "打开询价清单": "Open RFQ quote basket",
    "关闭询价清单弹窗": "Close RFQ basket dialog",
    "工艺场景切换": "Select facility process scenario"
  };

  function applyDomTranslations() {
    if (!isEn) return;
    if (TEXT_EN[document.title]) document.title = TEXT_EN[document.title];

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === "SCRIPT" || tag === "STYLE") return NodeFilter.FILTER_REJECT;
        return /[\u4e00-\u9fff]/.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    let n;
    while ((n = walker.nextNode())) {
      const raw = n.nodeValue;
      const trimmed = raw.replace(/\s+/g, " ").trim();
      if (TEXT_EN[trimmed]) {
        const lead = /^\s/.test(raw) ? " " : "";
        const trail = /\s$/.test(raw) ? " " : "";
        n.nodeValue = lead + TEXT_EN[trimmed] + trail;
      }
    }

    document.querySelectorAll("meta[name='description'], [placeholder], [aria-label], [alt], [data-marker-name], [title]").forEach((el) => {
      ["content", "placeholder", "aria-label", "alt", "data-marker-name", "title"].forEach((attr) => {
        const v = el.getAttribute(attr);
        if (!v) return;
        const key = v.replace(/\s+/g, " ").trim();
        if (ATTR_EN[key]) el.setAttribute(attr, ATTR_EN[key]);
      });
    });

    document.querySelectorAll("svg text").forEach((el) => {
      const key = el.textContent.replace(/\s+/g, " ").trim();
      if (TEXT_EN[key]) el.textContent = TEXT_EN[key];
    });

    const QUICK_SEARCH_EN = { "硫化氢": "H2S", "粉尘": "Dust" };
    document.querySelectorAll("[data-quick-search]").forEach((el) => {
      const v = el.getAttribute("data-quick-search");
      if (QUICK_SEARCH_EN[v]) el.setAttribute("data-quick-search", QUICK_SEARCH_EN[v]);
    });
  }

  function wireLanguageToggle() {
    document.querySelectorAll(".lang-switch").forEach((el) => el.setAttribute("translate", "no"));
    document.querySelectorAll("[data-lang-switch]").forEach((btn) => {
      const target = btn.dataset.langSwitch;
      btn.setAttribute("aria-pressed", target === DETECTED ? "true" : "false");
      btn.classList.toggle("is-active", target === DETECTED);
      btn.addEventListener("click", () => {
        if (target === DETECTED) return;
        try { localStorage.setItem("xsy_lang", target); } catch {}
        const u = new URL(location.href);
        if (IN_EN_DIR && target === "zh") {
          u.pathname = u.pathname.replace(/\/en(\/|$)/, "/");
          u.searchParams.delete("lang");
        } else if (!IN_EN_DIR && target === "en") {
          const fname = u.pathname.endsWith("/") ? "index.html" : u.pathname.split("/").pop();
          const dir = u.pathname.replace(/[^/]*$/, "");
          u.pathname = `${dir}en/${fname || "index.html"}`;
          u.searchParams.delete("lang");
        } else if (target === "en") {
          u.searchParams.set("lang", "en");
        } else {
          u.searchParams.delete("lang");
        }
        location.href = u.toString();
      });
    });
  }

  let dbLoaded = Boolean(window.XSY_DB && (!isEn || window.XSY_DB_EN));
  let dbPromise = null;
  function ensureDb() {
    if (dbLoaded) return Promise.resolve(window.XSY_DB);
    if (dbPromise) return dbPromise;
    const src = isEn ? `${ROOT}site-db-en.js` : `${ROOT}site-db.js`;
    dbPromise = loadScript(src).then(() => {
      if (isEn && window.XSY_DB_EN) window.XSY_DB = window.XSY_DB_EN;
      dbLoaded = true;
      return window.XSY_DB;
    }).catch((err) => {
      console.error("Failed loading archive DB:", err);
      return window.XSY_DB;
    });
    return dbPromise;
  }

  const needsDb = document.body?.dataset?.needsDb === "true";
  const ready = (async () => {
    if (isEn && !window.XSY_STATIC_EN) {
      try {
        const jobs = [loadScript(`${ROOT}data-en.js`)];
        if (needsDb) jobs.push(loadScript(`${ROOT}site-db-en.js`));
        await Promise.all(jobs);
        if (window.XSY_DATA_EN) window.XSY_DATA = window.XSY_DATA_EN;
        if (window.XSY_DB_EN) { window.XSY_DB = window.XSY_DB_EN; dbLoaded = true; }
      } catch (err) {
        console.error("Failed loading English data pack:", err);
      }
      applyDomTranslations();
    } else if (window.XSY_STATIC_EN) {
      try {
        const jobs = [loadScript(`${ROOT}data-en.js`)];
        if (needsDb) jobs.push(loadScript(`${ROOT}site-db-en.js`));
        await Promise.all(jobs);
        if (window.XSY_DATA_EN) window.XSY_DATA = window.XSY_DATA_EN;
        if (window.XSY_DB_EN) { window.XSY_DB = window.XSY_DB_EN; dbLoaded = true; }
      } catch (err) {
        console.error("Failed loading static EN data pack:", err);
      }
    } else if (needsDb && !window.XSY_DB) {
      await ensureDb();
    }
    wireLanguageToggle();
    document.documentElement.dataset.i18nReady = "true";
  })();

  window.XSY_I18N = {
    lang: DETECTED,
    isEn,
    root: ROOT,
    ready,
    ensureDb,
    t: (zh, en) => (isEn ? en : zh),
    applyDom: applyDomTranslations
  };
})();
