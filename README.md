# 厦门市芯世源科技有限公司 — 完整多页面官网重设计

Complete, responsive static multi-page redesign for **厦门市芯世源科技有限公司** (**Xiamen Xinshiyuan Technology Co., Ltd.**), preserving all verified company facts, product models, specifications, certificates, contact details (updated current address: **厦门市集美区新源路35-1号厂房**), original copyright attribution, and ICP filing (`闽ICP备2022010290号-1`). Zero outbound links redirect back to `http://xmxsykj.com/`.

## Preview Locally

No build step or external dependencies are required. Scripts use classic `defer` loading (`window.XSY_DATA` / `window.XSY_DB`) so every page works via local HTTP, GitHub Pages, or `file://`.

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/`.

## Site Architecture (15 Chinese Pages + 15 Static `/en/` Mirrors)

- `index.html` & `en/index.html` — Flagship landing page with Obsidian Metrology hero carousel, Bento portfolio atlas, 3-step selector wizard, master specs matrix, interactive SVG signal topology, `⌘K` command palette, certificates, and featured cases/solutions/news.
- `catalog.html` & `en/catalog.html` — Editorial **23-page A4 Product Selection Manual** (`catalog.css`, `catalog.js`) with downloadable vector PDFs ([ZH](assets/pdf/xinshiyuan-catalog-zh-2027.pdf) · [EN](assets/pdf/xinshiyuan-catalog-en-2027.pdf)): full-bleed Obsidian cover & back cover, exact-numbered TOC, company profile + culture + 4 real field photos, master 15-model matrix, 15 studio-framed datasheets (4-column paired tables for `N619-401`/`MA19`, 9-row `MN19-MT` table), 44-gas matrix + 20 sectors, 2 upright vector SVG architecture diagrams, and un-overlapping qualification cards.
- `tools.html` & `en/tools.html` — Offline-ready **Engineering Workbench**: bidirectional `ppm ↔ mg/m³` & `%LEL ↔ %Vol` gas unit converter (26 IUPAC gases, adjustable `T`/`P`), 4 interactive facility process maps (Wastewater, Petrochemical, Cold Chain/Silos, Marine/River Buoy), and verified instrument configurator feeding the RFQ basket.
- `products.html` & `en/products.html` — Full product directory (**15** flagship models = 10 original web + 5 Product Manual additions, **112** total items with **97** single-gas variants, master matrix, **44** gases with interactive Gas-to-Model Finder, and **16** water subcategories).
- **Persistent RFQ Quote Basket (`xsy_rfq_items`)** — Add hosts, single-gas variants, or configured builds with quantities; export UTF-8 BOM CSV, copy summary, or pre-fill `contact.html`.
- **Control-Room Dark Mode** — Persistent `☀ / ☾` theme toggle honoring `prefers-color-scheme`.
- **Offline-First Field PWA** — `site.webmanifest`, `sw.js` (caches core shell, `catalog.html`/`catalog.js`, and images for zero-signal field use), `apple-touch-icon.png`, `192`/`512` icons, and `<noscript>` fallback.
- **Lazy Archive Loading** — `product.html`, `about.html`, `contact.html`, and `404.html` defer loading `site-db.js` (`165 KB` ZH / `193 KB` EN) until `⌘K` search is opened.
- **Pre-Rendered Static `/en/` Pages** — All 15 pages exist as static English HTML under `/en/` with true English `<title>`, `<meta description>`, `og:title`, `canonical`, `og-cover.jpg` (`1200×630`), and **68**-entry bilingual `sitemap.xml`.
- `product.html?id=...` — Dynamic product detail page (specs table, features, `MN19-MT` 9-row water-quality table extracted from the original spec PNG, internal diagrams, compare toggle, and inquiry pre-fill).
- `solutions.html` & `solution.html?id=...` — Filterable directory and full-text reader for all **20** industry solutions with sidebars and prev/next navigation.
- `cases.html` & `case.html?id=...` — Filterable showcase and full-text reader for all **9** industry cases (4 authentic site photos + 5 replacement documentary scene images marked `场景示意图`).
- `news.html` & `article.html?id=...` — Complete **57**-article archive: **17** articles include full local text (`站内全文`) in `article.html`; **40** indexed entries (`目录索引`) stay inside `article.html` with verified title/category metadata and a direct inquiry option for requesting technical documentation (zero external redirects to the old website).
- `about.html` — Verified company profile, culture (**梦想/愿景/策略/价值观**), scope, qualifications, and **3** credential records (`CNEx22.5122X` scan, `NH-201633647` historical scan, and `ECM SIL 2` manual text record `1N220114.SNF0D40`), plus transparent notice for occluded CPA & calibration certs awaiting re-scan.
- `contact.html` — Updated address (`厦门市集美区新源路35-1号厂房`), hotline (`4000-777189`), WeChat QR, and static inquiry form supporting `?subject=...&content=...` pre-fill from any product, solution, case, or article page.
- `sitemap.html`, `sitemap.xml`, `robots.txt`, `404.html` — Human-readable HTML sitemap, bilingual `hreflang` XML sitemap (**68** entries including `catalog.html` and the 5 new product detail pages), crawler policy, and fallback error page. All HTML pages include Open Graph/Twitter share tags, canonical/`hreflang` links, and factual JSON-LD (`Organization`/`WebSite`/`BreadcrumbList`/`Product`).
- Print-to-PDF datasheets — `product.html` includes a **Print / PDF Datasheet** button (`@media print` letterhead, specs, features, `MN19-MT` table, and diagrams).
- Interactive Gas-to-Model Finder — Clicking any of the 44 detectable gases opens an inline panel matching exact single-gas variants, related industry cases, or customizable host platforms before quoting.

## Shared Assets & Scripts

- `styles.css` — 2027 Obsidian × Porcelain Bento design system using CSS Grid, container queries, logical properties, `clamp()` typography, scroll-progress/view-timeline reveals, scroll-snap carousel, `:user-invalid`/`:user-valid` states, and compact mobile compare dock.
- `data.js` — Core verified Chinese catalog (`window.XSY_DATA`): **15** flagship products (10 web + 5 Product Manual additions), company culture, 44 unique detectable gases, 16 water-quality subcategories, 9 cases, **3** credential records (`CNEx22.5122X`, `NH-201633647`, `ECM SIL 2` `1N220114.SNF0D40` with `noScanYet: true`), 10 homepage solution highlights, and 10 homepage news highlights.
- `site-db.js` — Extended verified Chinese archive (`window.XSY_DB`): 20 full-text solutions, 9 full-text cases, 57 news/selection records (17 full-text, 40 directory entries), and 97 product variant listings.
- `i18n.js` — Complete bilingual (`中文 / EN`) controller: persists preference in `localStorage` (`xsy_lang`), honors `?lang=en` / `?lang=zh` URL parameters for shareable links, updates `<html lang>` / `<title>` / `<meta description>` / SVG text / DOM strings, and dynamically loads English packs only when English is active (zero extra payload for Chinese visitors).
- `data-en.js` & `site-db-en.js` — Full technical English translations of all **15** flagship products (including specs & `MN19-MT` table), culture, 44 gases, 16 water subcategories, 9 full-text cases, **3** credential records, 20 full-text solutions, 57 news entries (17 full-text), and 97 single-gas variants—with every model number, spec value, certificate number, standard code, and date preserved verbatim.
- `catalog.js` — Generator for `catalog.html` / `en/catalog.html` (auto-numbered clickable TOC, 15 product sheets, 44-gas matrix, 2 upright vector SVG system diagrams, 20 sectors, and honest cert cards).
- `app.js` — Unified multi-page controller handling `localStorage`-persisted model comparison (`xsy_compare_ids`, up to 3 models), global `⌘K` search palette across all content types (including subscript-normalized queries like `H2S` → `H₂S`), adaptive navigation bar, reader pages, prev/next links, copy helpers, lightbox `<dialog>` modals, and accessible inquiry validation.
- `assets/img/` — Optimized WebP + PNG/JPG imagery (`logo.png`, `qr-wechat.png`, real product photos, both certificate scans, `prod-210-water-spec.png`, `prod-58-alt`, 4 real case photos, and 5 replacement documentary scene images).

## Transparency & Open Items for Site Owner

- **Inquiry form:** Static preview only — submission opens a copyable summary dialog with a `mailto:208014933@qq.com` link and hotline (`4000-777189`). No outbound links send visitors back to `http://xmxsykj.com/`. Connect a backend endpoint or CMS before production deployment.
- **Origin crawl coverage:** The original site returned HTTP `403` during archival after 51 subpages were captured, so crawling stopped respectfully without retrying or bypassing limits. As a result, 17 of 57 news articles include full local text while the remaining 40 are presented internally as `目录索引` entries with an option to request technical documentation from engineers.
- **Certificate dates & scans (verbatim):** `CNEx22.5122X` (`Ex db IIC T6 Gb`, `IP66`) is valid `2022-10-12` to `2027-10-11`; `NH-201633647` (Guangzhou Metrology, `N619-H2-2`) lists `2022-08-24` to `2023-08-23` (historical); `ECM SIL 2` (`1N220114.SNF0D40`, `IEC 61508:2010 Part 1–7`, voluntary verification) lists `2022-01-14` to `2027-01-13` and is displayed as a text-verified placeholder pending a high-res scan (`noScanYet: true`). Manual also references a partially occluded CPA cert for CO alarms (`~2024C188-18` / `2025-04`) and a historical calibration cert (`2023-12-06` to `2024-12-05`).
- **Original site & Product Manual discrepancies preserved/flagged:**
  - Official English name confirmed as `Xiamen Xinshiyuan Technology Co., Ltd.`; ECM SIL 2 certificate prints `Xiamen CoreSource Technology Co., Ltd.` (quoted verbatim in cert notes only).
  - Historical printed certificate addresses kept verbatim inside certificate records; active corporate address updated to `厦门市集美区新源路35-1号厂房`.
  - Five manual additions (`VOC在线监测系统`, `N6190`, `XSY-MN100`, `N619-FM-500`, `N619-FM-A`) note pending standalone studio photos and preserve legacy strings flagged for confirmation: `±90%` dust variation typo (p.9), superseded `GB 3836.1-2010` (p.8), and `ExdIICT6` notation (p.6).
  - Hero banner text `NMT/NA-101` vs. product photo `AMT/YB-101`.
  - Placeholder `CCAEPI-EP-200X-XXX` text on the `MN-3000-Q` internal diagram image.
  - Blank fax field and vendor copyright `Copyright © 2012-2018 厦门风寰网络科技 版权所有`.
  - Typo `便捷式粉尘检测仪` (nameplate confirms `便携式`) and duplicate `检测检测仪` wording in original copy.
  - Four duplicate product variant titles in the original `sitemap.html`: `便携式丙酮检测仪`, `便携式氮气检测仪`, `在线式氮气检测仪`, `在线式氯甲烷检测仪`.
  - Solution `海上平台防灾减灾综合观测系统` (`sol-211`) contains a `斯坦道` mention verbatim from the original page.
  - Original site used mismatched template photos for cases 10–14, replaced here with clearly labeled documentary scene images (`场景示意图`).
