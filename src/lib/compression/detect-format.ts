import type { InputFormat } from "./types";

function readAscii(bytes: Uint8Array, offset: number, length: number): string {
  let out = "";
  const end = Math.min(bytes.length, offset + length);
  for (let i = offset; i < end; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  );
}

function isAnimatedPng(bytes: Uint8Array): boolean {
  let offset = 8; // skip PNG signature
  while (offset + 8 <= bytes.length) {
    const length = readUint32BE(bytes, offset);
    const type = readAscii(bytes, offset + 4, 4);
    if (type === "acTL") return true;
    if (type === "IDAT" || type === "IEND") return false;
    offset += 12 + length;
  }
  return false;
}

function isAnimatedWebp(bytes: Uint8Array): boolean {
  let offset = 12; // skip RIFF + size + WEBP
  while (offset + 8 <= bytes.length) {
    const chunkId = readAscii(bytes, offset, 4);
    const chunkSize =
      (bytes[offset + 4] |
        (bytes[offset + 5] << 8) |
        (bytes[offset + 6] << 16) |
        (bytes[offset + 7] << 24)) >>>
      0;
    if (chunkId === "ANIM" || chunkId === "ANMF") return true;
    offset += 8 + chunkSize + (chunkSize % 2);
  }
  return false;
}

function detectIsoBmff(bytes: Uint8Array): InputFormat | null {
  if (bytes.length < 16) return null;
  if (readAscii(bytes, 4, 4) !== "ftyp") return null;

  const boxSize = Math.min(bytes.length, readUint32BE(bytes, 0));
  const brands: string[] = [];
  brands.push(readAscii(bytes, 8, 4));
  for (let i = 16; i + 4 <= boxSize; i += 4) {
    brands.push(readAscii(bytes, i, 4));
  }

  if (brands.some((b) => b === "avif" || b === "avis")) {
    return "avif";
  }
  if (
    brands.some((b) =>
      ["heic", "heix", "hevc", "hevx", "mif1", "msf1"].includes(b)
    )
  ) {
    return "heic";
  }
  return null;
}

function looksLikeSvg(bytes: Uint8Array, fileName: string, mimeType: string): boolean {
  const sample = new TextDecoder("utf-8", { fatal: false })
    .decode(bytes.subarray(0, 2048))
    .trimStart()
    .replace(/^\uFEFF/, "");
  if (sample.startsWith("<svg") || (sample.startsWith("<?xml") && sample.includes("<svg")) || (sample.startsWith("<!DOCTYPE svg") && sample.includes("<svg"))) {
    return true;
  }
  if ((mimeType === "image/svg+xml" || fileName.toLowerCase().endsWith(".svg")) && sample.includes("<svg")) {
    return true;
  }
  return false;
}

export function detectImageFormat(
  buffer: ArrayBuffer,
  fileName: string,
  mimeType = ""
): InputFormat | null {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 4) return null;

  // PNG / APNG
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return isAnimatedPng(bytes) ? "apng" : "png";
  }

  // JPEG
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  // GIF87a / GIF89a
  if (bytes.length >= 6) {
    const sig6 = readAscii(bytes, 0, 6);
    if (sig6 === "GIF87a" || sig6 === "GIF89a") {
      return "gif";
    }
  }

  // WebP
  if (
    bytes.length >= 12 &&
    readAscii(bytes, 0, 4) === "RIFF" &&
    readAscii(bytes, 8, 4) === "WEBP"
  ) {
    return isAnimatedWebp(bytes) ? "animated-webp" : "webp";
  }

  // AVIF / HEIC
  const bmff = detectIsoBmff(bytes);
  if (bmff) return bmff;

  // TIFF (little-endian II*\0 or big-endian MM\0*)
  if (
    (bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2a && bytes[3] === 0x00) ||
    (bytes[0] === 0x4d && bytes[1] === 0x4d && bytes[2] === 0x00 && bytes[3] === 0x2a)
  ) {
    return "tiff";
  }

  // BMP
  if (bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return "bmp";
  }

  // SVG
  if (looksLikeSvg(bytes, fileName, mimeType)) {
    return "svg";
  }

  return null;
}

export function getMimeType(format: string): string {
  switch (format) {
    case "png":
    case "apng":
      return "image/png";
    case "jpeg":
    case "jpg":
      return "image/jpeg";
    case "webp":
    case "animated-webp":
      return "image/webp";
    case "avif":
      return "image/avif";
    case "gif":
      return "image/gif";
    case "svg":
      return "image/svg+xml";
    default:
      return "application/octet-stream";
  }
}

export function getFileExtension(format: string): string {
  switch (format) {
    case "png":
    case "apng":
      return "png";
    case "jpeg":
    case "jpg":
      return "jpg";
    case "webp":
    case "animated-webp":
      return "webp";
    case "avif":
      return "avif";
    case "gif":
      return "gif";
    case "svg":
      return "svg";
    default:
      return "bin";
  }
}
