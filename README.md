# Lucas — Personal Homepage

An English personal homepage for **Lucas** — Senior R&D Engineer at Baidu working on multimodal foundation models, Vision-Language-Action systems, and self-improving data engines for autonomous driving.

- **Target URL:** https://lucasxu66.github.io/ (requires the repository to be named `lucasxu66.github.io`)
- **Current live URL:** https://lucasxu66.github.io/lucasxu66/ (while the repository is named `lucasxu66`)
- **Repository:** https://github.com/lucasxu66/lucasxu66
- **Stack:** static HTML, CSS, and vanilla JavaScript — no build step, no dependencies.

## Project Structure

```text
.
├── index.html          # Main single-page site (all content lives here)
├── ai-in-new-retail.html # Bianlifeng smart-retail case study page
├── ai-for-mobility-trust.html # DiDi driver verification & liveness case study page
├── ai-for-autonomous-driving.html # Li Auto AD Max / VLA autonomous driving case study page
├── ai-for-map-intelligence.html # Alibaba Amap map production case study page
├── ai-for-cloud-edge-vla.html # Baidu cloud-edge VLM/VLA case study page
├── 404.html            # Custom GitHub Pages 404 page
├── styles.css          # Design system, layout, responsive rules, animations
├── retail-case.css     # Shared case-study styles (all case pages)
├── mobility-case.css   # DiDi case-study page additions
├── driving-case.css    # Li Auto case-study page additions
├── mapping-case.css    # Alibaba/Amap case-study page additions
├── vla-cloud-case.css  # Baidu cloud-edge VLA case-study page additions
├── analytics.js        # Baidu Tongji visitor analytics loader (ID placeholder)
├── retail-case.js      # Case-study reveal, counters, tilt, parallax, hero canvas
├── script.js           # Scrollspy, mobile menu, reveal animations, hero canvas, copy email
├── robots.txt          # Search engine directives + sitemap URL
├── sitemap.xml         # Sitemap for https://lucasxu66.github.io/
├── .nojekyll           # Tells GitHub Pages to serve files as-is (skip Jekyll)
└── assets/
    ├── logos/          # Company logos for the Experience section
    │   ├── baidu.svg
    │   ├── li-auto.png
    │   ├── alibaba.svg
    │   ├── bianlifeng.png
    │   └── didi.png
    ├── retail/         # Animated SVG illustrations for the retail case study
    │   ├── store-360.svg
    │   ├── shelf-vision.svg
    │   ├── decision-engine.svg
    │   └── data-loop.svg
    ├── mobility/       # Animated SVG illustrations for the mobility-trust case study
    │   ├── liveness-scan.svg
    │   ├── trust-loop.svg
    │   └── anti-spoof.svg
    ├── driving/        # Animated SVG illustrations for the autonomous-driving case study
    │   ├── vla-cockpit.svg
    │   ├── vla-architecture.svg
    │   └── road-topology.svg
    ├── mapping/        # Animated SVG illustrations for the map-intelligence case study
    │   ├── map-production.svg
    │   ├── hd-automation.svg
    │   └── hd-sd-matching.svg
    ├── cloud-edge/     # Animated SVG illustrations for the cloud-edge VLA case study
    │   ├── cloud-edge-vla.svg
    │   ├── cloud-data-loop.svg
    │   ├── apollome.svg
    │   └── edge-vla.svg
    ├── slides/         # Talk slide decks and reference decks
    │   ├── SLIDES_Vision_Language_Action_Model_for_End2End_Autonomous_Driving.pdf
    │   └── From Digitization, Decision to Execution The Role of 360 Vision in Brick and Mortar Convenience Retail Operation.pdf
    ├── wechat.jpg      # WeChat QR code shown in the Contact modal
    ├── favicon.svg     # Site icon
    └── og-cover.png    # 1200×630 social sharing cover
```

## Local Preview

Run any static file server from the repository root:

```bash
python3 -m http.server 8765
```

Then open: http://localhost:8765

To verify the 404 page locally, visit: http://localhost:8765/404.html

## Visitor Analytics

The site uses **百度统计 (Baidu Tongji)** for private, dashboard-only visitor analytics — PV, UV, visitor region / IP attribution distribution, traffic sources, and real-time visitors. No analytics UI is exposed to visitors.

1. Sign in at https://tongji.baidu.com and add `lucasxu66.github.io` as a site.
2. Copy the hash after `hm.js?` from the generated tracking code.
3. Open `analytics.js` and set:

   ```js
   var BAIDU_TONGJI_ID = "your_hash_here";
   ```

4. Commit and push. The loader is included on `index.html` and all case-study pages.

While `BAIDU_TONGJI_ID` is empty, `analytics.js` exits immediately and makes **no third-party requests**. Baidu Tongji only exposes aggregated IP / region attribution in its dashboard (raw visitor IPs are not published on the site).

> Prefer **51.LA**? The same single-file loader can be pointed at its script instead — replace the URL in `analytics.js` with your 51.LA tracking code.

## Deploy to GitHub Pages

GitHub Pages decides the URL from the **repository name**, not from the branch alone:

| Repository | Site type | URL |
| --- | --- | --- |
| `lucasxu66/lucasxu66.github.io` | User site | `https://lucasxu66.github.io/` |
| `lucasxu66/lucasxu66` | Project site | `https://lucasxu66.github.io/lucasxu66/` |

> A repository named `lucasxu66/lucasxu66` is a **project site**. If you open `https://lucasxu66.github.io/` while the repository is still named `lucasxu66`, GitHub shows **“404 There isn't a GitHub Pages site here.”** The canonical, Open Graph, Twitter, and sitemap URLs in this repo target the root user site `https://lucasxu66.github.io/`.

### Option A — Publish at https://lucasxu66.github.io/ (recommended)

1. Open https://github.com/lucasxu66/lucasxu66/settings
2. Under **Repository name**, rename `lucasxu66` to `lucasxu66.github.io` and click **Rename**
3. Update the local remote:

   ```bash
   git remote set-url origin https://github.com/lucasxu66/lucasxu66.github.io.git
   ```

4. Open https://github.com/lucasxu66/lucasxu66.github.io/settings/pages and confirm:
   - **Source:** Deploy from a branch
   - **Branch:** `master`, folder `/(root)`
   - Click **Save**
5. Wait 1–2 minutes, then visit **https://lucasxu66.github.io/**

No code changes are needed for Option A — the absolute URLs are already configured for `https://lucasxu66.github.io/`.

### Option B — Keep the repository name `lucasxu66`

If you keep the current name, the site is published at:

**https://lucasxu66.github.io/lucasxu66/**

To make metadata and social previews match this subpath, update these absolute URLs:

- `index.html` → `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image` to `https://lucasxu66.github.io/lucasxu66/...`
- `robots.txt` → `Sitemap: https://lucasxu66.github.io/lucasxu66/sitemap.xml`
- `sitemap.xml` → `<loc>https://lucasxu66.github.io/lucasxu66/</loc>`

### Publishing updates

After Pages is enabled, every push to `master` triggers an automatic rebuild:

```bash
git add .
git commit -m "Update homepage content"
git push
```

> This repository uses `master`. If your default branch is `main`, push to `main` and select `main` in the Pages settings instead. If the site still shows 404 after renaming, push a new commit or re-save **Settings → Pages** to trigger a rebuild.

### Optional: deploy from GitHub Actions

If you prefer Actions over branch-based deployment, set **Settings → Pages → Source** to **GitHub Actions**, then add a workflow using `actions/configure-pages`, `actions/upload-pages-artifact` (with `path: .`), and `actions/deploy-pages`. No build command is required.

## Configuration Notes

- **Custom domain:** After adding your domain in **Settings → Pages → Custom domain**, update the absolute URLs in:
  - `index.html` → `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`
  - `robots.txt` → `Sitemap:`
  - `sitemap.xml` → `<loc>`
- **Different GitHub username / project page:** If the site is served from a subpath (e.g. `https://user.github.io/repo/`), relative assets (`styles.css`, `script.js`, `assets/...`) continue to work; update only the absolute canonical, Open Graph, Twitter, and sitemap URLs.
- **Fonts:** Manrope, Instrument Serif, and JetBrains Mono load from Google Fonts. If unavailable, the site falls back to system fonts. To make the site fully self-contained, download the fonts and self-host them in `assets/fonts/`.
- **Copy email button:** Uses the Clipboard API on HTTPS or localhost with an `execCommand` fallback. If both are blocked, the toast displays the email address for manual copying.
- **Company logos:** The real logos used in the Experience section live in `assets/logos/`. To swap a logo, replace the corresponding file and keep the same filename (or update the `<img src>` in `index.html`).
- **Contact email:** The address shown on the site is `xulu0620@gmail.com`; update the `mailto:` links, contact button, and `data-email` attribute in `index.html` together if it changes.
- **Editing content:** All copy, links, sections, and case studies are in `index.html`. Visual styling lives in `styles.css`; interactions live in `script.js`.

## Pre-Deploy Checklist

- [ ] Confirm canonical / Open Graph / sitemap URLs match the final domain
- [ ] Preview locally at desktop and mobile widths
- [ ] Check `index.html`, `404.html`, `assets/og-cover.png`, and `assets/favicon.svg` return `200`
- [ ] Push to the branch selected in **Settings → Pages**

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Pages shows 404 after enabling | Confirm branch is `master`, folder is `/(root)`, and `.nojekyll` exists at the repository root. Allow 1–2 minutes and hard-refresh. |
| Styles or images missing | Keep `styles.css`, `script.js`, and `assets/` at the repository root; paths are relative. |
| Social preview image missing | Ensure Pages is live, then verify `https://lucasxu66.github.io/assets/og-cover.png` loads and matches the `og:image` URL in `index.html`. |
| Custom 404 page not used | GitHub Pages automatically serves `404.html` for user sites when it is in the repository root. |
| Copy email falls back to a message | Clipboard access is restricted in some browsers or non-HTTPS contexts; use the live HTTPS site for full clipboard support. |
