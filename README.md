# 厦门市芯世源科技有限公司 — 官网重设计

Redesigned responsive static website for **厦门市芯世源科技有限公司** (`http://xmxsykj.com/`), preserving all verified company facts, product models, specifications, certificates, contact details, and ICP filing (`闽ICP备2022010290号-1`).

## Preview Locally

No build step or external dependencies are required.

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8765/` (or open `index.html` directly in a browser).

## Structure

- `index.html` — Semantic HTML5 page featuring an Obsidian Metrology hero, Bento portfolio atlas, `⌘K` command palette, 3-step selector wizard, side-by-side comparison modal, master specs matrix, interactive SVG signal topology, native `<dialog>` modals, `<search>`, `<details>` disclosures, and `[popover]` menus.
- `styles.css` — 2027 Obsidian × Porcelain Bento design system using CSS Grid, container queries, logical properties, `clamp()` typography, scroll-progress & view-timeline reveals, scroll-snap carousel, and `:user-invalid`/`:user-valid` validation states.
- `data.js` — Verified catalog data extracted from the original site: 10 products (including the `MN19-MT` 9-parameter water quality table extracted from the original PNG spec image), 44 detectable gases, 16 water-quality subcategories, 9 industry cases, 2 scanned certificates, 10 solutions, and 10 news/selection articles.
- `app.js` — Client-side rendering, adaptive header fitting, 4-slide hero exhibit carousel, 3-step model selector wizard, up-to-3-model comparison engine, `⌘K` command palette, live gas/case/solution filters, interactive system topology inspector, lightbox/detail dialogs, copy helpers, scrollspy, and accessible inquiry form handling.
- `assets/img/` — Optimized WebP + PNG/JPG assets (`logo.png`, `qr-wechat.png`, real product photos, both certificate scans, 4 authentic industry case photos, and 5 replacement documentary scene images for cases where the original site had unrelated template stock photos).

## Notes

- **Inquiry form:** Static preview only — submitting generates a copyable summary, a `mailto:208014933@qq.com` link, and a direct link to `http://xmxsykj.com/index.php/feedback/`. Connect it to your backend API/CMS before production use.
- **Certificate validity dates:** Both certificates show the exact dates printed on the scanned documents (`CNEx22.5122X`: valid through `2027-10-11`; `NH-201633647`: `2022-08-24` to `2023-08-23`, noted as a historical record).
- **Original site discrepancies flagged:** Hero banner text `NMT/NA-101` vs. photo `AMT/YB-101`, placeholder `CCAEPI-EP-200X-XXX` text on the `MN-3000-Q` image, blank fax field, and vendor copyright `Copyright © 2012-2018 厦门风寰网络科技 版权所有`.
