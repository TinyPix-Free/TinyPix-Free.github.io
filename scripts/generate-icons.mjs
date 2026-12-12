import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const svgPath = path.join(process.cwd(), "public", "icons", "icon.svg");
const svgContent = fs.readFileSync(svgPath, "utf8");
const outDir = path.join(process.cwd(), "public", "icons");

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
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const size of [192, 512]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<!DOCTYPE html><html><body style="margin:0;background:transparent;display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;">${svgContent.replace(
        "<svg ",
        `<svg width="${size}" height="${size}" `
      )}</body></html>`
    );
    await page.screenshot({
      path: path.join(outDir, `icon-${size}.png`),
      omitBackground: true,
    });
  }
  console.log("Generated anti-aliased icon-192.png and icon-512.png from icon.svg");
} finally {
  await browser.close();
}
