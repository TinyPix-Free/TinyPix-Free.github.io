# TinyPix Free — Browser-Native WebAssembly Image Compressor

A production-ready, static-exported Next.js image compressor and converter that processes everything locally in single-threaded WebAssembly Web Workers—with zero uploads, no `SharedArrayBuffer` or COOP/COEP headers required, offline PWA support, dedicated SEO landing pages, an MDX engineering blog, and zero-CLS Google AdSense + Consent Mode v2 integration.

> **Customizing Brand & Domain**: Set `NEXT_PUBLIC_BRAND_NAME`, `NEXT_PUBLIC_DOMAIN`, `NEXT_PUBLIC_SITE_URL`, and `NEXT_PUBLIC_CONTACT_EMAIL` in `.env.local` (or GitHub Repository Variables) to rebrand cleanly in one place.

---

## Features

- **100% Client-Side WebAssembly Worker Pool**: Bounded pool (`1–4` workers) with lazy per-codec loading and **per-file OOM isolation** (if one massive file runs out of memory, that worker is recycled and the rest of the batch continues).
- **Format Coverage**:
  - **PNG**: Perceptual RGBA palette quantization (`@squoosh-kit/imagequant`) preserving alpha transparency + single-threaded `@jsquash/oxipng` chunk optimization.
  - **APNG**: Preserves multi-frame animation and delays via `upng-js` (or skips safely with a clear message if irreducible).
  - **JPEG**: MozJPEG WASM with auto quality (`78`), progressive Huffman coding, and trellis quantization.
  - **WebP & Animated WebP**: Native libwebp WASM encoder (SIMD when available) + `ImageDecoder` / RIFF animated WebP muxer.
  - **AVIF**: Single-threaded libavif WASM encoder.
  - **GIF**: `gifsicle-wasm` (`-O3 --lossy`) keeping all frames, timings, and loop counts.
  - **SVG**: `svgo/browser` (`preset-default`) stripping editor metadata while preserving `viewBox`.
  - **HEIC / TIFF / BMP**: Decoded via `libheif-js` / `utif` / BMP decoder and exported to compressed JPEG, PNG, or WebP.
- **Color, Orientation & Size Guarantees**:
  - Bakes EXIF Orientation (`1–8`) into pixels and uses browser color conversion (`colorSpaceConversion: 'default'`) before stripping EXIF/XMP/IPTC metadata.
  - Byte-size check ensures an already-optimal file is **never returned larger than the original**.
- **UX & PWA**: Drag-and-drop (files & recursive folders), file/folder picker, clipboard paste (`Ctrl+V`), per-file progress, interactive before/after comparison slider, optional quality/resize/format drawer, client-side ZIP download (`fflate`), share buttons, and offline-capable Service Worker.
- **SEO & Monetization**:
  - Static routes: `/compress-png`, `/compress-jpeg`, `/compress-webp`, `/compress-gif`, `/compress-svg`, `/compress-avif`, `/heic-to-jpg`.
  - 5 original MDX blog posts under `/blog`.
  - `WebApplication` + `BreadcrumbList` JSON-LD, canonicals, Open Graph, Twitter cards, `sitemap.xml`, `robots.txt`.
  - Zero-CLS `AdSlot`, `public/ads.txt`, Google Consent Mode v2 + Google Funding Choices CMP support, and `/about`, `/contact`, `/privacy-policy`, `/terms`.

---

## Quick Start

```bash
npm install --legacy-peer-deps
cp .env.example .env.local
npm run dev
```

Build the static export (`./out`):

```bash
npm run typecheck
npm run build
npx serve out
```

---

## Deployment to GitHub Pages (`gh-pages`)

### Local One-Command Deploy

```bash
npm run deploy
```

This builds `./out` (`output: 'export'`), adds `.nojekyll` (so `_next/` static assets are served), and publishes `./out` to the `gh-pages` branch via [scripts/deploy-gh-pages.mjs](./scripts/deploy-gh-pages.mjs).

### Automatic GitHub Actions Deploy

1. Push this repository to GitHub (`main` branch).
2. In **Settings → Pages**, set **Source** to **Deploy from a branch**, select **`gh-pages`** / **`/ (root)`**, and save. *(Note: On GitHub Free plans, the repository must be **Public** for Pages to publish.)*
3. In **Settings → Secrets and variables → Actions → Variables**, optionally set:
   - `NEXT_PUBLIC_BRAND_NAME` (e.g. `TinyPix Free`)
   - `NEXT_PUBLIC_DOMAIN` (e.g. `tinypix-free.github.io`)
   - `NEXT_PUBLIC_SITE_URL` (e.g. `https://tinypix-free.github.io`)
   - `NEXT_PUBLIC_CONTACT_EMAIL`
   - `NEXT_PUBLIC_ADSENSE_PUB_ID` (e.g. `ca-pub-xxxxxxxxxxxxxxxx`)
   - `NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM`
   - `NEXT_PUBLIC_GOOGLE_CMP_ID` (Funding Choices publisher ID)
   - `CUSTOM_DOMAIN` (e.g. `example.com`) — automatically creates `out/CNAME`.
4. Every push to `main` builds `./out` and pushes to `gh-pages` automatically via [.github/workflows/deploy.yml](.github/workflows/deploy.yml).

---

## Custom Domain DNS Setup

### Option A: GitHub Pages
1. Set `CUSTOM_DOMAIN` in GitHub Actions variables (or add `public/CNAME` containing `yourdomain.com`).
2. Configure DNS at your registrar:
   - **Apex domain (`yourdomain.com`)**: Add `A` records pointing to GitHub Pages IPs:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - **`www` subdomain**: Add a `CNAME` record pointing `www` → `<your-github-username>.github.io`.
3. Enable **Enforce HTTPS** in GitHub **Settings → Pages** once DNS propagates.

### Option B: Cloudflare Pages (Recommended for Global Edge Speed)
1. Connect your GitHub repo to Cloudflare Pages.
2. Build command: `npm run build` · Build output directory: `out`.
3. Add your custom domain in **Custom domains** — Cloudflare provisions SSL automatically and serves static `.wasm` binaries cleanly with zero custom COOP/COEP headers required.

---

## AdSense & Google-Certified CMP Setup

1. Update `public/ads.txt` with your real `pub-XXXXXXXXXXXXXXXX` ID.
2. Set `NEXT_PUBLIC_ADSENSE_PUB_ID` and `NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM` in your environment variables.
3. In Google AdSense **Privacy & messaging**, create a European/US regulations consent message (Google Funding Choices — a Google-certified TCF v2.2 CMP) and set `NEXT_PUBLIC_GOOGLE_CMP_ID` to your `pub-XXXXXXXXXXXXXXXX` ID.

---

## Google Search Console & Indexing Setup

1. Open [Google Search Console](https://search.google.com/search-console) and add `https://tinypix-free.github.io` as a URL-prefix property (or your custom domain).
2. Verify ownership using the HTML meta tag option by setting `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in `.env.local` or GitHub Actions Variables, then re-run `npm run deploy`.
3. Submit `https://tinypix-free.github.io/sitemap.xml` under **Indexing → Sitemaps** so Google discovers `/`, all 7 format landing pages, and all blog posts immediately.

---

## Third-Party Licenses

See [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md). Note that `gifsicle-wasm` (`GPL-2.0-only`) and `libheif-js` (`LGPL-3.0`) carry copyleft licenses.
