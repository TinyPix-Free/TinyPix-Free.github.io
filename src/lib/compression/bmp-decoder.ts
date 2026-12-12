/**
 * Decodes uncompressed 24-bit and 32-bit Windows BMP files directly to RGBA,
 * used as fallback alongside createImageBitmap.
 */
export function decodeBmpFallback(buffer: ArrayBuffer): {
  data: Uint8ClampedArray;
  width: number;
  height: number;
} {
  const view = new DataView(buffer);
  if (view.byteLength < 54 || view.getUint16(0, false) !== 0x424d) {
    throw new Error("Invalid BMP header");
  }

  const pixelOffset = view.getUint32(10, true);
  const rawWidth = view.getInt32(18, true);
  const rawHeight = view.getInt32(22, true);
  const bpp = view.getUint16(28, true);
  const compression = view.getUint32(30, true);

  if (compression !== 0 && compression !== 3) {
    throw new Error(`Unsupported BMP compression mode (${compression})`);
  }
  if (bpp !== 24 && bpp !== 32) {
    throw new Error(`Unsupported BMP bit depth (${bpp}-bit). Only 24/32-bit BMPs are supported in fallback decoder.`);
  }

  const width = Math.abs(rawWidth);
  const height = Math.abs(rawHeight);
  const topDown = rawHeight < 0;
  const rowStride = Math.floor((bpp * width + 31) / 32) * 4;
  const rgba = new Uint8ClampedArray(width * height * 4);
  const bytes = new Uint8Array(buffer);

  for (let y = 0; y < height; y++) {
    const srcY = topDown ? y : height - 1 - y;
    const rowStart = pixelOffset + srcY * rowStride;
    for (let x = 0; x < width; x++) {
      const srcIdx = rowStart + x * (bpp / 8);
      const dstIdx = (y * width + x) * 4;
      rgba[dstIdx] = bytes[srcIdx + 2];     // R
      rgba[dstIdx + 1] = bytes[srcIdx + 1]; // G
      rgba[dstIdx + 2] = bytes[srcIdx];     // B
      rgba[dstIdx + 3] = bpp === 32 ? bytes[srcIdx + 3] : 255; // A
    }
  }

  return { data: rgba, width, height };
}
