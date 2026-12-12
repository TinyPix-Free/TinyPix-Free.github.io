import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const destDir = path.join(root, "public", "wasm");
fs.mkdirSync(destDir, { recursive: true });

const wasmFiles = [
  ["@jsquash/oxipng/codec/pkg/squoosh_oxipng_bg.wasm", "squoosh_oxipng_bg.wasm"],
  ["@jsquash/png/codec/pkg/squoosh_png_bg.wasm", "squoosh_png_bg.wasm"],
  ["@jsquash/jpeg/codec/enc/mozjpeg_enc.wasm", "mozjpeg_enc.wasm"],
  ["@jsquash/jpeg/codec/dec/mozjpeg_dec.wasm", "mozjpeg_dec.wasm"],
  ["@jsquash/webp/codec/enc/webp_enc.wasm", "webp_enc.wasm"],
  ["@jsquash/webp/codec/enc/webp_enc_simd.wasm", "webp_enc_simd.wasm"],
  ["@jsquash/webp/codec/dec/webp_dec.wasm", "webp_dec.wasm"],
  ["@jsquash/avif/codec/enc/avif_enc.wasm", "avif_enc.wasm"],
  ["@jsquash/avif/codec/dec/avif_dec.wasm", "avif_dec.wasm"],
  ["@jsquash/resize/lib/resize/pkg/squoosh_resize_bg.wasm", "squoosh_resize_bg.wasm"],
  ["@squoosh-kit/imagequant/dist/wasm/imagequant/imagequant.wasm", "imagequant.wasm"],
  ["gifsicle-wasm/dist/gifsicle.wasm", "gifsicle.wasm"],
  ["libheif-js/libheif-wasm/libheif.wasm", "libheif.wasm"],
];

for (const [srcRel, dstName] of wasmFiles) {
  const src = path.join(root, "node_modules", srcRel);
  const dst = path.join(destDir, dstName);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing expected WASM file: ${src}`);
  }
  fs.copyFileSync(src, dst);
}

console.log(`Copied ${wasmFiles.length} single-threaded WASM binaries to public/wasm/`);

const vendorDir = path.join(root, "src", "lib", "vendor");
fs.mkdirSync(vendorDir, { recursive: true });
const iqSource = fs.readFileSync(
  path.join(
    root,
    "node_modules",
    "@squoosh-kit/imagequant/dist/wasm/imagequant/imagequant.js"
  ),
  "utf8"
);
fs.writeFileSync(
  path.join(vendorDir, "imagequant.js"),
  iqSource.replace(
    'new URL("imagequant.wasm",import.meta.url).toString()',
    '"/wasm/imagequant.wasm"'
  )
);
console.log("Copied imagequant.js glue to src/lib/vendor/");
