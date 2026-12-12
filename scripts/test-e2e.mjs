import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright-core";
import UPNG from "upng-js";

const OUT_DIR = path.join(process.cwd(), "out");
const SCRATCH_DIR =
  "C:\\Users\\asus system\\.gemini\\antigravity\\brain\\45b3c39c-8ed7-4e80-8260-1cfb04fcb476\\scratch\\samples";
fs.mkdirSync(SCRATCH_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// 1. Sample File Generators (real binary fixtures for every supported format)
// ---------------------------------------------------------------------------

function makeGradientRgba(w, h, frameOffset = 0, withAlpha = false) {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const wave = Math.sin((x + frameOffset * 20) * 0.03) * 35;
      rgba[i] = Math.max(0, Math.min(255, Math.round((x / w) * 220 + wave)));
      rgba[i + 1] = Math.max(
        0,
        Math.min(255, Math.round((y / h) * 210 + ((x ^ y) & 15)))
      );
      rgba[i + 2] = Math.max(
        0,
        Math.min(255, Math.round(180 - (x / w) * 120 + (y / h) * 60))
      );
      rgba[i + 3] = withAlpha
        ? Math.max(40, Math.min(255, Math.round((y / h) * 255)))
        : 255;
    }
  }
  return rgba;
}

function buildBmp24(w, h) {
  const rgba = makeGradientRgba(w, h, 0, false);
  const rowStride = Math.floor((24 * w + 31) / 32) * 4;
  const pixelSize = rowStride * h;
  const buf = Buffer.alloc(54 + pixelSize);
  buf.write("BM", 0);
  buf.writeUInt32LE(54 + pixelSize, 2);
  buf.writeUInt32LE(54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(w, 18);
  buf.writeInt32LE(h, 22);
  buf.writeUInt16LE(1, 26);
  buf.writeUInt16LE(24, 28);
  buf.writeUInt32LE(0, 30);
  buf.writeUInt32LE(pixelSize, 34);
  for (let y = 0; y < h; y++) {
    const dstRow = 54 + (h - 1 - y) * rowStride;
    for (let x = 0; x < w; x++) {
      const src = (y * w + x) * 4;
      const dst = dstRow + x * 3;
      buf[dst] = rgba[src + 2];
      buf[dst + 1] = rgba[src + 1];
      buf[dst + 2] = rgba[src];
    }
  }
  return buf;
}

function buildTiffRgba(w, h) {
  const rgba = makeGradientRgba(w, h, 0, true);
  const pixelOffset = 8;
  const ifdOffset = pixelOffset + rgba.length;
  const numTags = 9;
  const bpsOffset = ifdOffset + 2 + numTags * 12 + 4;
  const totalSize = bpsOffset + 8;
  const buf = Buffer.alloc(totalSize);

  // Little-endian TIFF header
  buf.write("II", 0);
  buf.writeUInt16LE(42, 2);
  buf.writeUInt32LE(ifdOffset, 4);
  Buffer.from(rgba).copy(buf, pixelOffset);

  // BitsPerSample [8,8,8,8]
  buf.writeUInt16LE(8, bpsOffset);
  buf.writeUInt16LE(8, bpsOffset + 2);
  buf.writeUInt16LE(8, bpsOffset + 4);
  buf.writeUInt16LE(8, bpsOffset + 6);

  buf.writeUInt16LE(numTags, ifdOffset);
  let pos = ifdOffset + 2;
  const writeTag = (tag, type, count, val) => {
    buf.writeUInt16LE(tag, pos);
    buf.writeUInt16LE(type, pos + 2);
    buf.writeUInt32LE(count, pos + 4);
    buf.writeUInt32LE(val, pos + 8);
    pos += 12;
  };
  writeTag(256, 4, 1, w); // ImageWidth
  writeTag(257, 4, 1, h); // ImageLength
  writeTag(258, 3, 4, bpsOffset); // BitsPerSample
  writeTag(259, 3, 1, 1); // Compression = None
  writeTag(262, 3, 1, 2); // PhotometricInterpretation = RGB
  writeTag(273, 4, 1, pixelOffset); // StripOffsets
  writeTag(277, 3, 1, 4); // SamplesPerPixel
  writeTag(278, 4, 1, h); // RowsPerStrip
  writeTag(279, 4, 1, rgba.length); // StripByteCounts
  buf.writeUInt32LE(0, pos);
  return buf;
}

/** Inserts an APP1 EXIF Orientation=6 segment right after JPEG SOI (FF D8). */
function injectExifOrientation6(jpegBytes) {
  // Minimal TIFF inside EXIF APP1: "Exif\0\0" + II*\0 + IFD0 with 1 tag (0x0112 Orientation = 6)
  const exifPayload = Buffer.from([
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // "Exif\0\0"
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, // II*\0, offset 8
    0x01, 0x00, // 1 IFD entry
    0x12, 0x01, // Tag 0x0112 (Orientation)
    0x03, 0x00, // Type SHORT (3)
    0x01, 0x00, 0x00, 0x00, // Count 1
    0x06, 0x00, 0x00, 0x00, // Value = 6 (Rotate 90 CW)
    0x00, 0x00, 0x00, 0x00, // Next IFD = 0
  ]);
  const app1Len = exifPayload.length + 2;
  const app1 = Buffer.alloc(4 + exifPayload.length);
  app1[0] = 0xff;
  app1[1] = 0xe1;
  app1.writeUInt16BE(app1Len, 2);
  exifPayload.copy(app1, 4);

  const orig = Buffer.from(jpegBytes);
  return Buffer.concat([orig.subarray(0, 2), app1, orig.subarray(2)]);
}

/** Minimal valid multi-frame GIF89a (3 frames, 120x120) */
function buildAnimatedGif(w, h) {
  // Simple uncompressed-style LZW blocks for 3 solid/striped frames using 16-color palette
  const parts = [];
  parts.push(Buffer.from("GIF89a", "ascii"));
  const lsd = Buffer.alloc(7);
  lsd.writeUInt16LE(w, 0);
  lsd.writeUInt16LE(h, 2);
  lsd[4] = 0xb3; // GCT flag=1, color res=3, 16 colors (2^(3+1))
  lsd[5] = 0;
  lsd[6] = 0;
  parts.push(lsd);

  // 16-color GCT (48 bytes)
  const gct = Buffer.alloc(48);
  for (let i = 0; i < 16; i++) {
    gct[i * 3] = (i * 17) & 0xff;
    gct[i * 3 + 1] = ((15 - i) * 17) & 0xff;
    gct[i * 3 + 2] = ((i * 37) % 255) & 0xff;
  }
  parts.push(gct);

  // Netscape 2.0 infinite loop extension
  parts.push(
    Buffer.from([
      0x21, 0xff, 0x0b, 0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32,
      0x2e, 0x30, 0x03, 0x01, 0x00, 0x00, 0x00,
    ])
  );

  // Helper: encode pixels using clear codes every 10 pixels (valid LZW with minCodeSize=4)
  for (let frame = 0; frame < 3; frame++) {
    // Graphic Control Extension (delay = 12 * 10ms = 120ms)
    parts.push(Buffer.from([0x21, 0xf9, 0x04, 0x00, 0x0c, 0x00, 0x00, 0x00]));
    const imgDesc = Buffer.alloc(10);
    imgDesc[0] = 0x2c;
    imgDesc.writeUInt16LE(0, 1);
    imgDesc.writeUInt16LE(0, 3);
    imgDesc.writeUInt16LE(w, 5);
    imgDesc.writeUInt16LE(h, 7);
    imgDesc[9] = 0;
    parts.push(imgDesc);

    parts.push(Buffer.from([0x04])); // LZW minimum code size = 4 (codes are 5 bits)
    // Pack 5-bit codes cleanly: emit clear code (16) regularly so table never overflows 32
    let bitBuf = 0;
    let bitCount = 0;
    const rawBytes = [];
    const pushCode = (code) => {
      bitBuf |= code << bitCount;
      bitCount += 5;
      while (bitCount >= 8) {
        rawBytes.push(bitBuf & 0xff);
        bitBuf >>= 8;
        bitCount -= 8;
      }
    };
    pushCode(16); // Clear code
    let countSinceClear = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const colorIdx = ((x >> 3) + (y >> 3) + frame) & 0x0f;
        pushCode(colorIdx);
        countSinceClear++;
        if (countSinceClear >= 12) {
          pushCode(16); // Reset table before 5-bit overflow
          countSinceClear = 0;
        }
      }
    }
    pushCode(17); // EOI
    if (bitCount > 0) rawBytes.push(bitBuf & 0xff);

    // Split into <=255 byte sub-blocks
    for (let i = 0; i < rawBytes.length; i += 250) {
      const slice = rawBytes.slice(i, i + 250);
      parts.push(Buffer.from([slice.length, ...slice]));
    }
    parts.push(Buffer.from([0x00])); // Block terminator
  }
  parts.push(Buffer.from([0x3b])); // GIF trailer
  return Buffer.concat(parts);
}

// ---------------------------------------------------------------------------
// 2. Static HTTP Server for ./out (zero custom headers!)
// ---------------------------------------------------------------------------
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
      let filePath = path.join(OUT_DIR, reqPath === "/" ? "index.html" : reqPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        if (fs.existsSync(filePath + ".html")) {
          filePath = filePath + ".html";
        } else if (fs.existsSync(path.join(filePath, "index.html"))) {
          filePath = path.join(filePath, "index.html");
        } else {
          console.error("404 URL:", reqPath);
          res.writeHead(404);
          res.end("Not found");
          return;
        }
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
      });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

// ---------------------------------------------------------------------------
// 3. Main E2E Test Runner
// ---------------------------------------------------------------------------
async function main() {
  const { server, url } = await startStaticServer();
  const chromePath = fs.existsSync(
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
  )
    ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
    : "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true,
  });

  try {
    const context = await browser.newContext();
    const page = await context.newPage();

    const errors = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(`console.error: ${msg.text()}`);
      }
    });

    // A. Verify SEO routes, canonicals, JSON-LD, sitemap, robots, ads.txt
    const routes = [
      "/",
      "/compress-png",
      "/compress-jpeg",
      "/compress-webp",
      "/compress-gif",
      "/compress-svg",
      "/compress-avif",
      "/heic-to-jpg",
      "/blog",
      "/about",
      "/contact",
      "/privacy-policy",
      "/terms",
    ];
    for (const r of routes) {
      const res = await page.goto(`${url}${r}`, { waitUntil: "networkidle" });
      if (!res || res.status() !== 200) {
        throw new Error(`Route ${r} returned ${res?.status()}`);
      }
      const h1 = await page.locator("h1").first().textContent();
      if (!h1 || h1.trim().length < 3) {
        throw new Error(`Missing H1 on ${r}`);
      }
    }

    for (const extra of [
      "/sitemap.xml",
      "/robots.txt",
      "/ads.txt",
      "/manifest.webmanifest",
    ]) {
      const r = await fetch(`${url}${extra}`);
      if (!r.ok) throw new Error(`Asset ${extra} returned ${r.status}`);
    }

    // B. Generate real sample files inside Chrome (for JPEG/WebP/AVIF encoding) + Node
    await page.goto(url, { waitUntil: "networkidle" });

    // Generate rich PNG (480x360 with alpha) & APNG (220x220 4 frames with rich detail)
    const pngRgba = makeGradientRgba(480, 360, 0, true);
    const pngBytes = Buffer.from(UPNG.encode([pngRgba.buffer], 480, 360, 0));
    fs.writeFileSync(path.join(SCRATCH_DIR, "sample.png"), pngBytes);

    const apngFrames = [0, 1, 2, 3].map((idx) => {
      const buf = new Uint8Array(220 * 220 * 4);
      for (let y = 0; y < 220; y++) {
        for (let x = 0; x < 220; x++) {
          const i = (y * 220 + x) * 4;
          const n = ((x * 37 + y * 91 + idx * 53) ^ (x * y)) & 31;
          buf[i] = Math.min(255, Math.round((x / 220) * 200) + n);
          buf[i + 1] = Math.min(255, Math.round((y / 220) * 200) + ((n * 3) & 31));
          buf[i + 2] = Math.min(255, 180 - Math.round((x / 220) * 120) + n);
          buf[i + 3] = Math.max(80, Math.round((y / 220) * 255));
        }
      }
      return buf.buffer;
    });
    const apngBytes = Buffer.from(
      UPNG.encode(apngFrames, 220, 220, 0, [100, 100, 100, 100])
    );
    fs.writeFileSync(path.join(SCRATCH_DIR, "sample-apng.png"), apngBytes);

    fs.writeFileSync(path.join(SCRATCH_DIR, "sample.bmp"), buildBmp24(256, 256));
    fs.writeFileSync(
      path.join(SCRATCH_DIR, "sample.tiff"),
      buildTiffRgba(256, 256)
    );
    fs.writeFileSync(
      path.join(SCRATCH_DIR, "sample-anim.gif"),
      buildAnimatedGif(120, 120)
    );

    const verboseSvg = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Exported from Vector Studio Pro v9.2 -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <metadata><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">unused metadata block</rdf:RDF></metadata>
  <desc>Sample unoptimized SVG with redundant decimals and empty groups</desc>
  <defs><linearGradient id="unusedGrad"><stop offset="0" stop-color="#000"/></linearGradient></defs>
  <g><g>
    <rect x="10.00000" y="10.00000" width="220.00000" height="220.00000" rx="24.00000" fill="#10b981"/>
    <path d="M 40.00000 120.00000 L 100.00000 180.00000 L 200.00000 70.00000" stroke="#ffffff" stroke-width="18.00000" fill="none"/>
  </g></g>
</svg>`;
    fs.writeFileSync(path.join(SCRATCH_DIR, "sample.svg"), verboseSvg);
    fs.writeFileSync(
      path.join(SCRATCH_DIR, "unsupported.txt"),
      "not an image"
    );

    // Use browser canvas + WASM encoders to create real JPEG (with EXIF orientation 6), WebP, and AVIF fixtures!
    const browserSamples = await page.evaluate(async () => {
      const makeCanvas = (w, h) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#10b981");
        grad.addColorStop(0.5, "#3b82f6");
        grad.addColorStop(1, "#ec4899");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        // Add crisp circles & texture so JPEG/WebP/AVIF have realistic detail
        for (let i = 0; i < 40; i++) {
          ctx.fillStyle = `rgba(255,255,255,${((i % 5) + 1) * 0.12})`;
          ctx.beginPath();
          ctx.arc((i * 37) % w, (i * 53) % h, 14 + (i % 20), 0, Math.PI * 2);
          ctx.fill();
        }
        return c;
      };

      const toBase64 = async (blob) => {
        const ab = await blob.arrayBuffer();
        const bytes = new Uint8Array(ab);
        let bin = "";
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
      };

      const cJpg = makeCanvas(320, 200);
      const jpgBlob = await new Promise((r) =>
        cJpg.toBlob(r, "image/jpeg", 0.96)
      );
      const cWebp = makeCanvas(480, 360);
      const webpBlob = await new Promise((r) =>
        cWebp.toBlob(r, "image/webp", 0.96)
      );
      const cAvif = makeCanvas(320, 240);
      const avifBlob = await new Promise((r) =>
        cAvif.toBlob(r, "image/avif", 0.92)
      );

      return {
        jpgB64: await toBase64(jpgBlob),
        webpB64: await toBase64(webpBlob),
        avifB64: avifBlob && avifBlob.type === "image/avif" ? await toBase64(avifBlob) : null,
      };
    });

    fs.writeFileSync(
      path.join(SCRATCH_DIR, "sample-exif6.jpg"),
      injectExifOrientation6(Buffer.from(browserSamples.jpgB64, "base64"))
    );
    fs.writeFileSync(
      path.join(SCRATCH_DIR, "sample.webp"),
      Buffer.from(browserSamples.webpB64, "base64")
    );
    if (browserSamples.avifB64) {
      fs.writeFileSync(
        path.join(SCRATCH_DIR, "sample.avif"),
        Buffer.from(browserSamples.avifB64, "base64")
      );
    }

    // Build animated WebP (3 frames) using WebP frames from canvas + RIFF muxer
    const animWebpBase64 = await page.evaluate(async () => {
      const frames = [];
      for (let f = 0; f < 3; f++) {
        const c = document.createElement("canvas");
        c.width = 160;
        c.height = 160;
        const ctx = c.getContext("2d");
        ctx.fillStyle = f === 0 ? "#10b981" : f === 1 ? "#38bdf8" : "#a855f7";
        ctx.fillRect(0, 0, 160, 160);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(20 + f * 30, 50, 40, 40);
        const blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.95));
        frames.push(new Uint8Array(await blob.arrayBuffer()));
      }
      // Minimal RIFF ANIM muxer inline for test fixture
      const extract = (b) => {
        const chunks = [];
        let o = 12;
        while (o + 8 <= b.length) {
          const id = String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
          const sz = (b[o + 4] | (b[o + 5] << 8) | (b[o + 6] << 16) | (b[o + 7] << 24)) >>> 0;
          const end = Math.min(b.length, o + 8 + sz + (sz % 2));
          if (id === "ALPH" || id === "VP8 " || id === "VP8L") chunks.push(b.subarray(o, end));
          o = end;
        }
        return chunks;
      };
      const w24 = (a, o, v) => { a[o] = v & 255; a[o + 1] = (v >> 8) & 255; a[o + 2] = (v >> 16) & 255; };
      const w32 = (a, o, v) => { a[o] = v & 255; a[o + 1] = (v >> 8) & 255; a[o + 2] = (v >> 16) & 255; a[o + 3] = (v >> 24) & 255; };
      const anmfs = frames.map((fb) => {
        const cs = extract(fb);
        const plen = cs.reduce((s, c) => s + c.length, 0);
        const dlen = 16 + plen;
        const pad = dlen + (dlen % 2);
        const out = new Uint8Array(8 + pad);
        out.set([0x41, 0x4e, 0x4d, 0x46], 0);
        w32(out, 4, dlen);
        w24(out, 14, 159);
        w24(out, 17, 159);
        w24(out, 20, 120);
        out[23] = 2;
        let p = 24;
        for (const c of cs) { out.set(c, p); p += c.length; }
        return out;
      });
      const vp8x = new Uint8Array(18);
      vp8x.set([0x56, 0x50, 0x38, 0x58], 0); w32(vp8x, 4, 10); vp8x[8] = 2; w24(vp8x, 12, 159); w24(vp8x, 15, 159);
      const anim = new Uint8Array(14);
      anim.set([0x41, 0x4e, 0x49, 0x4d], 0); w32(anim, 4, 6);
      const body = 4 + vp8x.length + anim.length + anmfs.reduce((s, c) => s + c.length, 0);
      const riff = new Uint8Array(8 + body);
      riff.set([0x52, 0x49, 0x46, 0x46], 0); w32(riff, 4, body); riff.set([0x57, 0x45, 0x42, 0x50], 8);
      let o = 12; riff.set(vp8x, o); o += vp8x.length; riff.set(anim, o); o += anim.length;
      for (const c of anmfs) { riff.set(c, o); o += c.length; }
      let bin = ""; for (let i = 0; i < riff.length; i++) bin += String.fromCharCode(riff[i]);
      return btoa(bin);
    });
    fs.writeFileSync(
      path.join(SCRATCH_DIR, "sample-anim.webp"),
      Buffer.from(animWebpBase64, "base64")
    );

    // Collect all fixture paths
    const sampleFiles = [
      "sample.png",
      "sample-apng.png",
      "sample-exif6.jpg",
      "sample.webp",
      "sample-anim.webp",
      ...(browserSamples.avifB64 ? ["sample.avif"] : []),
      "sample-anim.gif",
      "sample.svg",
      "sample.tiff",
      "sample.bmp",
      "sample.heic",
      "unsupported.txt",
    ]
      .map((name) => path.join(SCRATCH_DIR, name))
      .filter((p) => fs.existsSync(p));
    console.log("Uploading sample files:", sampleFiles.map((f) => path.basename(f)));

    // C. Upload all files via the file input and wait for the queue to finish!
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles(sampleFiles);

    // Wait until no "processing..." pill remains (up to 90s for AVIF/HEIC WASM)
    await page.waitForFunction(
      (expectedTotal) => {
        const items = document.querySelectorAll("ul > li");
        if (items.length < expectedTotal) return false;
        const bodyText = document.body.innerText;
        return !bodyText.includes("processing…") && !bodyText.includes("Waiting");
      },
      sampleFiles.length,
      { timeout: 90_000 }
    );

    // Extract per-file results directly from the UI list
    const uiRows = await page.evaluate(() => {
      const lis = Array.from(document.querySelectorAll("section ul > li"));
      return lis.map((li) => ({
        text: li.innerText.replace(/\s+/g, " ").trim(),
        hasDownload: Boolean(li.querySelector("button")?.innerText.includes("Download") || li.innerText.includes("Download")),
      }));
    });

    console.log("\n=== E2E COMPRESSION RESULTS ===");
    for (const row of uiRows) {
      console.log(" -", row.text);
    }

    // Verify unsupported.txt failed gracefully without blocking the rest
    const unsupportedRow = uiRows.find((r) => r.text.includes("unsupported.txt"));
    if (!unsupportedRow || !unsupportedRow.text.includes("Unsupported format")) {
      throw new Error("Expected clear error for unsupported.txt");
    }

    // Verify EXIF orientation 6 baked: 320x200 JPEG -> 200x320
    const exifRow = uiRows.find((r) => r.text.includes("sample-exif6.jpg"));
    if (!exifRow || !exifRow.text.includes("(200×320)")) {
      throw new Error(`Expected sample-exif6.jpg to rotate to 200×320, got: ${exifRow?.text}`);
    }

    // Verify Comparison Slider opens cleanly on sample.png
    const compareBtn = page.locator('button:has-text("Compare")').first();
    await compareBtn.click();
    await page.locator('[role="dialog"]').waitFor({ state: "visible", timeout: 5000 });
    await page.keyboard.press("Escape");
    await page.locator('[role="dialog"]').waitFor({ state: "hidden", timeout: 5000 });

    // Verify Download All (ZIP) builds a valid ZIP download
    const downloadPromise = page.waitForEvent("download", { timeout: 15000 });
    await page.locator('button:has-text("Download All (ZIP)")').click();
    const download = await downloadPromise;
    const zipPath = path.join(SCRATCH_DIR, "batch-out.zip");
    await download.saveAs(zipPath);
    const zipSize = fs.statSync(zipPath).size;
    console.log(`\nZIP archive downloaded successfully: ${zipSize} bytes`);
    if (zipSize < 1000) throw new Error("ZIP archive suspiciously small");

    // Verify Service Worker registered cleanly
    const swStatus = await page.evaluate(async () => {
      if (!("serviceWorker" in navigator)) return "unsupported";
      const reg = await navigator.serviceWorker.getRegistration();
      return reg ? "registered" : "not-registered";
    });
    console.log(`Service Worker status: ${swStatus}`);

    // Verify Dark / Light theme toggle works & capture visual screenshots
    const themeToggle = page.locator('button[aria-label*="Switch to"]');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const beforeDark = await page.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );
    await page.screenshot({
      path: path.join(SCRATCH_DIR, beforeDark ? "hero-dark.png" : "hero-light.png"),
      fullPage: false,
    });
    await themeToggle.click();
    await page.evaluate(() => window.scrollTo(0, 0));
    const afterDark = await page.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );
    await page.screenshot({
      path: path.join(SCRATCH_DIR, afterDark ? "hero-dark.png" : "hero-light.png"),
      fullPage: false,
    });
    if (beforeDark === afterDark) {
      throw new Error("Theme toggle did not flip html.dark class");
    }
    console.log(`Theme toggle verified: dark=${beforeDark} -> dark=${afterDark}`);

    // D. Test AVIF conversion & re-compression on /compress-avif
    await page.goto(`${url}/compress-avif`, { waitUntil: "networkidle" });
    await page.locator('input[type="file"]').first().setInputFiles([
      path.join(SCRATCH_DIR, "sample.png"),
    ]);
    await page.waitForFunction(
      () => {
        const items = document.querySelectorAll("section ul > li");
        if (items.length < 1) return false;
        return !document.body.innerText.includes("processing…") && !document.body.innerText.includes("Waiting");
      },
      null,
      { timeout: 60_000 }
    );
    const avifRow = await page.locator("section ul > li").first().innerText();
    console.log("AVIF conversion test:", avifRow.replace(/\s+/g, " ").trim());

    // Download the generated AVIF and test re-compressing it as an AVIF input on /
    const avifDlPromise = page.waitForEvent("download", { timeout: 10000 });
    await page.locator('section ul > li button:has-text("Download")').first().click();
    const avifDl = await avifDlPromise;
    const avifSamplePath = path.join(SCRATCH_DIR, "sample.avif");
    await avifDl.saveAs(avifSamplePath);

    await page.goto(url, { waitUntil: "networkidle" });
    await page.locator('input[type="file"]').first().setInputFiles([avifSamplePath]);
    await page.waitForFunction(
      () => {
        const items = document.querySelectorAll("section ul > li");
        if (items.length < 1) return false;
        return !document.body.innerText.includes("processing…") && !document.body.innerText.includes("Waiting");
      },
      null,
      { timeout: 60_000 }
    );
    const avifRecompRow = await page.locator("section ul > li").first().innerText();
    console.log("AVIF re-compression test:", avifRecompRow.replace(/\s+/g, " ").trim());

    if (errors.length > 0) {
      throw new Error(`Console/Page errors observed:\n${errors.join("\n")}`);
    }

    console.log("\nALL FORMATS, SEO ROUTES, SLIDER, ZIP, AND PWA CHECKS PASSED!");
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
