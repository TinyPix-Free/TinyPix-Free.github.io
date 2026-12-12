import fs from "node:fs";
import path from "node:path";
import UPNG from "upng-js";

function renderIcon(size) {
  const rgba = new Uint8Array(size * size * 4);
  const cx = size / 2;
  const cy = size / 2;
  const rCorner = size * 0.22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      // Rounded square mask
      const dx = Math.max(0, Math.abs(x - cx) - (cx - rCorner));
      const dy = Math.max(0, Math.abs(y - cy) - (cy - rCorner));
      if (dx * dx + dy * dy > rCorner * rCorner) {
        rgba[idx] = 0;
        rgba[idx + 1] = 0;
        rgba[idx + 2] = 0;
        rgba[idx + 3] = 0;
        continue;
      }

      // Dark slate background gradient
      const tBg = (x + y) / (2 * size);
      let r = Math.round(15 * (1 - tBg) + 2 * tBg);
      let g = Math.round(23 * (1 - tBg) + 6 * tBg);
      let b = Math.round(42 * (1 - tBg) + 23 * tBg);

      // Normalized coordinates -1..1
      const nx = (x - cx) / (size * 0.34);
      const ny = (y - cy) / (size * 0.34);

      // Top diamond prism
      const diamondDist = Math.abs(nx) + Math.abs(ny + 0.32) * 1.45;
      // Two lower chevron strokes
      const chevron1 = Math.abs(ny - (0.34 - Math.abs(nx) * 0.58));
      const chevron2 = Math.abs(ny - (0.72 - Math.abs(nx) * 0.58));

      const grad = Math.min(1, Math.max(0, (nx + 1) / 2));
      if (diamondDist < 0.78) {
        r = Math.round(16 * (1 - grad) + 56 * grad);
        g = Math.round(185 * (1 - grad) + 189 * grad);
        b = Math.round(129 * (1 - grad) + 248 * grad);
      } else if (Math.abs(nx) < 0.8 && chevron1 < 0.1) {
        r = 56;
        g = 189;
        b = 248;
      } else if (Math.abs(nx) < 0.8 && chevron2 < 0.1) {
        r = 16;
        g = 185;
        b = 129;
      }

      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = 255;
    }
  }

  return Buffer.from(UPNG.encode([rgba.buffer], size, size, 0));
}

const outDir = path.join(process.cwd(), "public", "icons");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "icon-192.png"), renderIcon(192));
fs.writeFileSync(path.join(outDir, "icon-512.png"), renderIcon(512));
console.log("Generated public/icons/icon-192.png and icon-512.png");
