import UPNG from "upng-js";
import UTIF from "utif";
import { decodeBmpFallback } from "./bmp-decoder";
import {
  getAvifDecode,
  getAvifEncode,
  getImageQuant,
  getJpegDecode,
  getJpegEncode,
  getLibheif,
  getOxipng,
  getPngCodec,
  getResize,
  getWebpDecode,
  getWebpEncode,
  runGifsicle,
} from "./codecs";
import {
  detectImageFormat,
  getFileExtension,
  getMimeType,
} from "./detect-format";
import { applyExifOrientation, readExifOrientation } from "./exif-orientation";
import type {
  CompressionOptions,
  CompressionResult,
  InputFormat,
} from "./types";
import { buildAnimatedWebp, decodeAnimatedWebpFrames } from "./webp-anim";

type ProgressFn = (progress: number, stage: string) => void;

function toImageData(
  src: Uint8ClampedArray | Uint8Array | ArrayBuffer,
  width: number,
  height: number
): ImageData {
  const copy = new Uint8ClampedArray(width * height * 4);
  if (src instanceof ArrayBuffer) {
    copy.set(new Uint8ClampedArray(src));
  } else {
    copy.set(src);
  }
  return new ImageData(copy, width, height);
}

function hasTransparency(rgba: Uint8ClampedArray): boolean {
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] < 255) return true;
  }
  return false;
}

async function decodeViaImageBitmap(
  buffer: ArrayBuffer,
  mimeType: string
): Promise<ImageData> {
  if (
    typeof createImageBitmap === "undefined" ||
    typeof OffscreenCanvas === "undefined"
  ) {
    throw new Error("OffscreenCanvas/createImageBitmap unavailable");
  }
  const blob = new Blob([buffer], { type: mimeType });
  const bitmap = await createImageBitmap(blob, {
    imageOrientation: "from-image",
    colorSpaceConversion: "default",
  });
  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to get 2D OffscreenCanvas context");
    ctx.drawImage(bitmap, 0, 0);
    return ctx.getImageData(0, 0, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
}

function computeTargetDimensions(
  width: number,
  height: number,
  maxWidth?: number,
  maxHeight?: number
): { width: number; height: number; changed: boolean } {
  const mw = maxWidth && maxWidth > 0 ? maxWidth : Infinity;
  const mh = maxHeight && maxHeight > 0 ? maxHeight : Infinity;
  if (width <= mw && height <= mh) {
    return { width, height, changed: false };
  }
  const scale = Math.min(mw / width, mh / height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    changed: true,
  };
}

async function maybeResize(
  imageData: ImageData,
  options: CompressionOptions
): Promise<{ imageData: ImageData; resized: boolean }> {
  const target = computeTargetDimensions(
    imageData.width,
    imageData.height,
    options.maxWidth,
    options.maxHeight
  );
  if (!target.changed) {
    return { imageData, resized: false };
  }
  const resize = await getResize();
  const out = await resize(imageData, {
    width: target.width,
    height: target.height,
    method: "lanczos3",
  });
  return { imageData: out, resized: true };
}

async function decodeRasterToImageData(
  buffer: ArrayBuffer,
  format: InputFormat
): Promise<{ imageData: ImageData; orientationBaked: boolean }> {
  if (format === "png" || format === "apng") {
    const orientation = await readExifOrientation(buffer);
    const { decode } = await getPngCodec();
    let img = await decode(buffer);
    if (orientation > 1) {
      const rotated = applyExifOrientation(
        img.data,
        img.width,
        img.height,
        orientation
      );
      img = toImageData(rotated.data, rotated.width, rotated.height);
    }
    return { imageData: img, orientationBaked: true };
  }

  if (format === "jpeg") {
    // Prefer createImageBitmap so both EXIF orientation and ICC->sRGB appearance are preserved
    try {
      const img = await decodeViaImageBitmap(buffer, "image/jpeg");
      return { imageData: img, orientationBaked: true };
    } catch {
      const orientation = await readExifOrientation(buffer);
      const decodeJpeg = await getJpegDecode();
      let img = await decodeJpeg(buffer, { preserveOrientation: false });
      if (orientation > 1) {
        const rotated = applyExifOrientation(
          img.data,
          img.width,
          img.height,
          orientation
        );
        img = toImageData(rotated.data, rotated.width, rotated.height);
      }
      return { imageData: img, orientationBaked: true };
    }
  }

  if (format === "webp" || format === "animated-webp") {
    try {
      const img = await decodeViaImageBitmap(buffer, "image/webp");
      return { imageData: img, orientationBaked: true };
    } catch {
      const decodeWebp = await getWebpDecode();
      return { imageData: await decodeWebp(buffer), orientationBaked: true };
    }
  }

  if (format === "avif") {
    try {
      const img = await decodeViaImageBitmap(buffer, "image/avif");
      return { imageData: img, orientationBaked: true };
    } catch {
      const decodeAvif = await getAvifDecode();
      return { imageData: await decodeAvif(buffer), orientationBaked: true };
    }
  }

  if (format === "heic") {
    const orientation = await readExifOrientation(buffer);
    const libheif = await getLibheif();
    const decoder = new libheif.HeifDecoder();
    const images = decoder.decode(new Uint8Array(buffer));
    if (!images || images.length === 0) {
      throw new Error("Could not decode HEIC image frames.");
    }
    const image = images[0];
    const width = image.get_width();
    const height = image.get_height();
    const displayed = await new Promise<{
      data: Uint8ClampedArray;
      width: number;
      height: number;
    }>((resolve, reject) => {
      image.display(
        { data: new Uint8ClampedArray(width * height * 4), width, height },
        (res) => {
          if (!res) reject(new Error("HEIC pixel display failed"));
          else resolve(res);
        }
      );
    });
    const rotated = applyExifOrientation(
      displayed.data,
      displayed.width,
      displayed.height,
      orientation
    );
    return {
      imageData: toImageData(rotated.data, rotated.width, rotated.height),
      orientationBaked: true,
    };
  }

  if (format === "tiff") {
    const ifds = UTIF.decode(buffer);
    if (!ifds || ifds.length === 0) {
      throw new Error("Could not parse TIFF image directory.");
    }
    const ifd = ifds[0];
    UTIF.decodeImage(buffer, ifd);
    const rgba = UTIF.toRGBA8(ifd);
    const orientation =
      (Array.isArray(ifd.t274) && typeof ifd.t274[0] === "number"
        ? ifd.t274[0]
        : 0) || (await readExifOrientation(buffer));
    const rotated = applyExifOrientation(
      new Uint8ClampedArray(rgba),
      ifd.width,
      ifd.height,
      orientation
    );
    return {
      imageData: toImageData(rotated.data, rotated.width, rotated.height),
      orientationBaked: true,
    };
  }

  if (format === "bmp") {
    try {
      const img = await decodeViaImageBitmap(buffer, "image/bmp");
      return { imageData: img, orientationBaked: true };
    } catch {
      const decoded = decodeBmpFallback(buffer);
      return {
        imageData: toImageData(decoded.data, decoded.width, decoded.height),
        orientationBaked: true,
      };
    }
  }

  if (format === "gif") {
    const img = await decodeViaImageBitmap(buffer, "image/gif");
    return { imageData: img, orientationBaked: true };
  }

  throw new Error(`Cannot decode raster format: ${format}`);
}

async function encodePngWithQuantization(
  imageData: ImageData,
  quality: number,
  onProgress: ProgressFn
): Promise<ArrayBuffer> {
  if (quality < 98) {
    onProgress(48, "Quantizing palette (ImageQuant)");
    const iq = await getImageQuant();
    const numColors = Math.max(
      16,
      Math.min(256, Math.round(16 + (quality / 95) * 240))
    );
    const dither = quality < 60 ? 0.9 : 0.8;
    const quantized = iq.quantize(
      imageData.data,
      imageData.width,
      imageData.height,
      numColors,
      dither
    );
    imageData = toImageData(quantized, imageData.width, imageData.height);
  }

  onProgress(70, "Encoding PNG");
  const { encode } = await getPngCodec();
  const rawPng = await encode(imageData);

  onProgress(85, "Optimizing chunks (OxiPNG)");
  const { optimise } = await getOxipng();
  const optimized = optimise(new Uint8Array(rawPng), 2, false, true);
  return optimized.slice().buffer;
}

async function encodeTargetFormat(
  imageData: ImageData,
  target: "png" | "jpeg" | "webp" | "avif",
  options: CompressionOptions,
  onProgress: ProgressFn
): Promise<ArrayBuffer> {
  if (target === "png") {
    return encodePngWithQuantization(imageData, options.quality, onProgress);
  }

  if (target === "jpeg") {
    onProgress(65, "Encoding MozJPEG");
    const encodeJpeg = await getJpegEncode();
    return encodeJpeg(imageData, {
      quality: options.quality,
      progressive: true,
      optimize_coding: true,
      trellis_multipass: true,
      quant_table: 3,
      auto_subsample: true,
    });
  }

  if (target === "webp") {
    onProgress(65, "Encoding WebP");
    const encodeWebp = await getWebpEncode();
    return encodeWebp(imageData, {
      quality: options.quality,
      method: 4,
      alpha_quality: Math.min(100, options.quality + 15),
    });
  }

  onProgress(60, "Encoding AVIF");
  const encodeAvif = await getAvifEncode();
  const avifQuality = Math.max(
    10,
    Math.min(95, Math.round(options.quality * 0.82))
  );
  return encodeAvif(imageData, {
    quality: avifQuality,
    qualityAlpha: Math.min(100, Math.round(options.quality * 0.9)),
    speed: 6,
    subsample: 1,
  });
}

function finalizeResult(
  originalBuffer: ArrayBuffer,
  candidateBuffer: ArrayBuffer,
  detectedFormat: InputFormat,
  targetFormat: string,
  width: number,
  height: number,
  allowLarger: boolean,
  extraWarning?: string
): CompressionResult {
  const originalSize = originalBuffer.byteLength;
  const candidateSize = candidateBuffer.byteLength;

  if (!allowLarger && candidateSize >= originalSize) {
    const origExt = getFileExtension(detectedFormat);
    return {
      buffer: originalBuffer,
      mimeType: getMimeType(detectedFormat),
      extension: origExt,
      originalSize,
      compressedSize: originalSize,
      width,
      height,
      detectedFormat,
      outputFormat: detectedFormat,
      keptOriginal: true,
      warning:
        extraWarning ??
        "Already optimal — compressed output was not smaller, so original file was preserved.",
    };
  }

  return {
    buffer: candidateBuffer,
    mimeType: getMimeType(targetFormat),
    extension: getFileExtension(targetFormat),
    originalSize,
    compressedSize: candidateSize,
    width,
    height,
    detectedFormat,
    outputFormat: targetFormat,
    keptOriginal: false,
    warning: extraWarning,
  };
}

export async function compressImageBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  fileType: string,
  options: CompressionOptions,
  onProgress: ProgressFn = () => {}
): Promise<CompressionResult> {
  onProgress(5, "Detecting format");
  const detected = detectImageFormat(buffer, fileName, fileType);
  if (!detected) {
    throw new Error(
      `Unsupported format for "${fileName}". Supported formats: PNG, APNG, JPEG, WebP, AVIF, GIF, SVG, HEIC, TIFF, and BMP.`
    );
  }

  const originalSize = buffer.byteLength;
  const isConvertingFormat =
    (options.outputFormat !== "auto" && options.outputFormat !== detected) ||
    detected === "heic" ||
    detected === "tiff" ||
    detected === "bmp";
  const hasResizeGoal = Boolean(
    (options.maxWidth && options.maxWidth > 0) ||
      (options.maxHeight && options.maxHeight > 0)
  );

  // 1. SVG path
  if (detected === "svg") {
    if (options.outputFormat !== "auto") {
      throw new Error(
        "SVG vector optimization keeps SVG output. Switch Output Format to Auto to minify SVGs."
      );
    }
    onProgress(40, "Optimizing SVG (SVGO)");
    const { optimize } = await import("svgo/browser");
    const svgText = new TextDecoder("utf-8").decode(new Uint8Array(buffer));
    const result = optimize(svgText, {
      multipass: true,
      plugins: ["preset-default"],
    });
    const outBytes = new TextEncoder().encode(result.data).buffer;
    onProgress(100, "Done");
    return finalizeResult(
      buffer,
      outBytes,
      "svg",
      "svg",
      0,
      0,
      false
    );
  }

  // 2. GIF path (Gifsicle WASM, keeps animation)
  if (detected === "gif" && options.outputFormat === "auto") {
    onProgress(35, "Optimizing GIF frames (Gifsicle)");
    const lossy =
      options.quality >= 98
        ? 0
        : Math.max(10, Math.round(((100 - options.quality) / 90) * 140));
    const args = ["-O3", "--no-comments"];
    if (lossy > 0) args.push(`--lossy=${lossy}`);
    if (options.maxWidth || options.maxHeight) {
      const w = options.maxWidth && options.maxWidth > 0 ? options.maxWidth : "_";
      const h =
        options.maxHeight && options.maxHeight > 0 ? options.maxHeight : "_";
      args.push("--resize-fit", `${w}x${h}`);
    }
    const out = await runGifsicle(new Uint8Array(buffer), args);
    onProgress(100, "Done");
    return finalizeResult(
      buffer,
      out.slice().buffer,
      "gif",
      "gif",
      0,
      0,
      hasResizeGoal
    );
  }

  // 3. Animated PNG (APNG) path
  if (detected === "apng" && (options.outputFormat === "auto" || options.outputFormat === "png")) {
    onProgress(25, "Decoding APNG frames");
    try {
      const apng = UPNG.decode(buffer);
      const rgbaFrames = UPNG.toRGBA8(apng);
      const delays =
        apng.frames && apng.frames.length > 0
          ? apng.frames.map((f) => Math.max(10, f.delay || 100))
          : rgbaFrames.map(() => 100);

      let width = apng.width;
      let height = apng.height;
      let processedFrames = rgbaFrames;

      if (hasResizeGoal) {
        const target = computeTargetDimensions(
          width,
          height,
          options.maxWidth,
          options.maxHeight
        );
        if (target.changed) {
          const resize = await getResize();
          const resized: ArrayBuffer[] = [];
          for (let i = 0; i < rgbaFrames.length; i++) {
            onProgress(
              30 + Math.round((i / rgbaFrames.length) * 40),
              `Resizing frame ${i + 1}/${rgbaFrames.length}`
            );
            const imgData = toImageData(rgbaFrames[i], width, height);
            const r = await resize(imgData, {
              width: target.width,
              height: target.height,
              method: "lanczos3",
            });
            resized.push(r.data.slice().buffer);
          }
          processedFrames = resized;
          width = target.width;
          height = target.height;
        }
      }

      onProgress(75, "Quantizing & encoding APNG");
      const cnum =
        options.quality >= 98
          ? 0
          : Math.max(32, Math.min(256, Math.round((options.quality / 100) * 256)));
      const encoded = UPNG.encode(processedFrames, width, height, cnum, delays);
      onProgress(100, "Done");
      return finalizeResult(
        buffer,
        encoded,
        "apng",
        "png",
        width,
        height,
        hasResizeGoal
      );
    } catch {
      onProgress(100, "Skipped");
      return {
        buffer,
        mimeType: "image/png",
        extension: "png",
        originalSize,
        compressedSize: originalSize,
        width: 0,
        height: 0,
        detectedFormat: "apng",
        outputFormat: "apng",
        keptOriginal: true,
        skippedReason:
          "Animated PNG could not be safely re-encoded; skipped and original kept to preserve animation.",
      };
    }
  }

  // 4. Animated WebP path
  if (
    detected === "animated-webp" &&
    (options.outputFormat === "auto" || options.outputFormat === "webp")
  ) {
    onProgress(20, "Decoding animated WebP frames");
    try {
      const { frames, loopCount } = await decodeAnimatedWebpFrames(buffer);
      const encodeWebp = await getWebpEncode();
      let width = frames[0].width;
      let height = frames[0].height;
      const target = computeTargetDimensions(
        width,
        height,
        options.maxWidth,
        options.maxHeight
      );
      const resize = target.changed ? await getResize() : null;

      const encodedFrames: { webpBytes: Uint8Array; durationMs: number }[] = [];
      for (let i = 0; i < frames.length; i++) {
        onProgress(
          25 + Math.round((i / frames.length) * 60),
          `Encoding frame ${i + 1}/${frames.length}`
        );
        let img = toImageData(
          frames[i].rgba,
          frames[i].width,
          frames[i].height
        );
        if (resize && target.changed) {
          img = await resize(img, {
            width: target.width,
            height: target.height,
            method: "lanczos3",
          });
        }
        const webpBuf = await encodeWebp(img, {
          quality: options.quality,
          method: 4,
          alpha_quality: Math.min(100, options.quality + 15),
        });
        encodedFrames.push({
          webpBytes: new Uint8Array(webpBuf),
          durationMs: frames[i].durationMs,
        });
      }

      if (target.changed) {
        width = target.width;
        height = target.height;
      }

      onProgress(90, "Muxing animated WebP");
      const muxed = buildAnimatedWebp(encodedFrames, width, height, loopCount);
      onProgress(100, "Done");
      return finalizeResult(
        buffer,
        muxed.slice().buffer,
        "animated-webp",
        "webp",
        width,
        height,
        hasResizeGoal
      );
    } catch (err) {
      onProgress(100, "Skipped");
      return {
        buffer,
        mimeType: "image/webp",
        extension: "webp",
        originalSize,
        compressedSize: originalSize,
        width: 0,
        height: 0,
        detectedFormat: "animated-webp",
        outputFormat: "webp",
        keptOriginal: true,
        skippedReason:
          err instanceof Error
            ? err.message
            : "Animated WebP skipped to preserve animation.",
      };
    }
  }

  // 5. Standard raster pipeline (PNG, JPEG, WebP, AVIF, HEIC, TIFF, BMP)
  onProgress(20, `Decoding ${detected.toUpperCase()}`);
  const { imageData: decodedImage } = await decodeRasterToImageData(
    buffer,
    detected
  );

  onProgress(35, "Checking dimensions");
  const { imageData, resized } = await maybeResize(decodedImage, options);

  // Determine target encoding format
  let targetFormat: "png" | "jpeg" | "webp" | "avif";
  if (options.outputFormat !== "auto") {
    targetFormat = options.outputFormat;
  } else if (detected === "heic" || detected === "tiff" || detected === "bmp") {
    targetFormat = options.convertFormat;
  } else if (
    detected === "png" ||
    detected === "jpeg" ||
    detected === "webp" ||
    detected === "avif"
  ) {
    targetFormat = detected;
  } else {
    targetFormat = hasTransparency(imageData.data) ? "png" : "jpeg";
  }

  // Fast lossless path for PNG at quality >= 98 without resize/orientation changes
  let candidateBuffer: ArrayBuffer;
  if (
    detected === "png" &&
    targetFormat === "png" &&
    options.quality >= 98 &&
    !resized &&
    (await readExifOrientation(buffer)) <= 1
  ) {
    onProgress(70, "Optimizing PNG losslessly (OxiPNG)");
    const { optimise } = await getOxipng();
    candidateBuffer = optimise(new Uint8Array(buffer), 2, false, true).slice()
      .buffer;
  } else {
    candidateBuffer = await encodeTargetFormat(
      imageData,
      targetFormat,
      options,
      onProgress
    );
  }

  onProgress(100, "Done");
  return finalizeResult(
    buffer,
    candidateBuffer,
    detected,
    targetFormat,
    imageData.width,
    imageData.height,
    isConvertingFormat || resized
  );
}
