import exifr from "exifr";

export async function readExifOrientation(buffer: ArrayBuffer): Promise<number> {
  try {
    const orientation = await exifr.orientation(buffer);
    if (typeof orientation === "number" && orientation >= 1 && orientation <= 8) {
      return orientation;
    }
  } catch {
    // Ignore malformed EXIF headers
  }
  return 1;
}

/**
 * Applies EXIF orientation (1..8) directly onto an RGBA pixel buffer so the
 * orientation is preserved visually even after all EXIF metadata is stripped.
 */
export function applyExifOrientation(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  orientation: number
): { data: Uint8ClampedArray; width: number; height: number } {
  if (orientation <= 1 || orientation > 8) {
    return { data, width, height };
  }

  const swapDimensions = orientation >= 5;
  const outWidth = swapDimensions ? height : width;
  const outHeight = swapDimensions ? width : height;
  const out = new Uint8ClampedArray(outWidth * outHeight * 4);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let nx = x;
      let ny = y;
      switch (orientation) {
        case 2: // flip horizontal
          nx = width - 1 - x;
          break;
        case 3: // rotate 180
          nx = width - 1 - x;
          ny = height - 1 - y;
          break;
        case 4: // flip vertical
          ny = height - 1 - y;
          break;
        case 5: // transpose
          nx = y;
          ny = x;
          break;
        case 6: // rotate 90 CW
          nx = height - 1 - y;
          ny = x;
          break;
        case 7: // transverse
          nx = height - 1 - y;
          ny = width - 1 - x;
          break;
        case 8: // rotate 270 CW (90 CCW)
          nx = y;
          ny = width - 1 - x;
          break;
      }

      const srcIdx = (y * width + x) * 4;
      const dstIdx = (ny * outWidth + nx) * 4;
      out[dstIdx] = data[srcIdx];
      out[dstIdx + 1] = data[srcIdx + 1];
      out[dstIdx + 2] = data[srcIdx + 2];
      out[dstIdx + 3] = data[srcIdx + 3];
    }
  }

  return { data: out, width: outWidth, height: outHeight };
}
