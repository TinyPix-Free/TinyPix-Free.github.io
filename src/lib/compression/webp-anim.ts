/**
 * Animated WebP frame decoder (via WebCodecs ImageDecoder in worker) and
 * RIFF WebP muxer that preserves animation across independently WebP-encoded frames.
 */

function writeUint24LE(buf: Uint8Array, offset: number, val: number) {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >> 8) & 0xff;
  buf[offset + 2] = (val >> 16) & 0xff;
}

function writeUint32LE(buf: Uint8Array, offset: number, val: number) {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >> 8) & 0xff;
  buf[offset + 2] = (val >> 16) & 0xff;
  buf[offset + 3] = (val >> 24) & 0xff;
}

function readAscii(bytes: Uint8Array, offset: number, len: number): string {
  let s = "";
  for (let i = 0; i < len; i++) s += String.fromCharCode(bytes[offset + i]);
  return s;
}

function readUint32LE(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

/** Extracts raw bitstream chunks (ALPH, VP8, VP8L) from a single-frame WebP RIFF buffer. */
function extractWebpPayloadChunks(webpBytes: Uint8Array): {
  chunks: Uint8Array[];
  hasAlpha: boolean;
} {
  const chunks: Uint8Array[] = [];
  let hasAlpha = false;
  let offset = 12; // skip RIFF + size + WEBP

  while (offset + 8 <= webpBytes.length) {
    const id = readAscii(webpBytes, offset, 4);
    const size = readUint32LE(webpBytes, offset + 4);
    const paddedSize = size + (size % 2);
    const end = Math.min(webpBytes.length, offset + 8 + paddedSize);

    if (id === "ALPH" || id === "VP8 " || id === "VP8L") {
      if (id === "ALPH" || id === "VP8L") {
        hasAlpha = true;
      }
      chunks.push(webpBytes.subarray(offset, end));
    }
    offset = end;
  }

  return { chunks, hasAlpha };
}

export function buildAnimatedWebp(
  frames: { webpBytes: Uint8Array; durationMs: number }[],
  width: number,
  height: number,
  loopCount = 0
): Uint8Array {
  let anyAlpha = false;
  const anmfChunks: Uint8Array[] = [];

  for (const frame of frames) {
    const { chunks, hasAlpha } = extractWebpPayloadChunks(frame.webpBytes);
    if (hasAlpha) anyAlpha = true;

    const payloadLen = chunks.reduce((acc, c) => acc + c.length, 0);
    const anmfDataLen = 16 + payloadLen;
    const paddedAnmfDataLen = anmfDataLen + (anmfDataLen % 2);
    const chunk = new Uint8Array(8 + paddedAnmfDataLen);

    // Chunk header
    chunk.set([0x41, 0x4e, 0x4d, 0x46], 0); // 'ANMF'
    writeUint32LE(chunk, 4, anmfDataLen);

    // ANMF 16-byte frame header (x=0, y=0, w-1, h-1, duration, flags=0x02 no-blend)
    writeUint24LE(chunk, 8, 0);
    writeUint24LE(chunk, 11, 0);
    writeUint24LE(chunk, 14, width - 1);
    writeUint24LE(chunk, 17, height - 1);
    writeUint24LE(chunk, 20, Math.max(10, Math.round(frame.durationMs)));
    chunk[23] = 0x02; // blending=1 (do not blend over previous frame), disposal=0

    let pos = 24;
    for (const c of chunks) {
      chunk.set(c, pos);
      pos += c.length;
    }
    anmfChunks.push(chunk);
  }

  // VP8X (8 + 10 = 18 bytes)
  const vp8x = new Uint8Array(18);
  vp8x.set([0x56, 0x50, 0x38, 0x58], 0); // 'VP8X'
  writeUint32LE(vp8x, 4, 10);
  vp8x[8] = 0x02 | (anyAlpha ? 0x10 : 0x00); // Animation + Alpha flag
  writeUint24LE(vp8x, 12, width - 1);
  writeUint24LE(vp8x, 15, height - 1);

  // ANIM (8 + 6 = 14 bytes)
  const anim = new Uint8Array(14);
  anim.set([0x41, 0x4e, 0x49, 0x4d], 0); // 'ANIM'
  writeUint32LE(anim, 4, 6);
  // bgColor = 0,0,0,0
  anim[12] = loopCount & 0xff;
  anim[13] = (loopCount >> 8) & 0xff;

  const bodyLen =
    4 +
    vp8x.length +
    anim.length +
    anmfChunks.reduce((acc, c) => acc + c.length, 0);
  const riff = new Uint8Array(8 + bodyLen);
  riff.set([0x52, 0x49, 0x46, 0x46], 0); // 'RIFF'
  writeUint32LE(riff, 4, bodyLen);
  riff.set([0x57, 0x45, 0x42, 0x50], 8); // 'WEBP'

  let offset = 12;
  riff.set(vp8x, offset);
  offset += vp8x.length;
  riff.set(anim, offset);
  offset += anim.length;
  for (const c of anmfChunks) {
    riff.set(c, offset);
    offset += c.length;
  }

  return riff;
}

export interface DecodedFrame {
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
  durationMs: number;
}

export async function decodeAnimatedWebpFrames(
  buffer: ArrayBuffer
): Promise<{ frames: DecodedFrame[]; loopCount: number }> {
  if (typeof ImageDecoder === "undefined") {
    throw new Error(
      "Animated WebP decoding requires the browser ImageDecoder API, which is unavailable in this browser. File skipped to keep animation intact."
    );
  }

  const decoder = new ImageDecoder({ data: buffer, type: "image/webp" });
  await decoder.tracks.ready;
  const track = decoder.tracks.selectedTrack;
  const frameCount = track?.frameCount ?? 1;
  const loopCount = Number.isFinite(track?.repetitionCount)
    ? Math.max(0, Math.round(track!.repetitionCount))
    : 0;

  const frames: DecodedFrame[] = [];
  try {
    for (let i = 0; i < frameCount; i++) {
      const result = await decoder.decode({ frameIndex: i });
      const vf = result.image;
      const width = vf.displayWidth;
      const height = vf.displayHeight;
      const canvas = new OffscreenCanvas(width, height);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        vf.close();
        throw new Error("Unable to allocate OffscreenCanvas 2D context");
      }
      ctx.drawImage(vf, 0, 0);
      const imgData = ctx.getImageData(0, 0, width, height);
      const durationUs = vf.duration ?? 100_000;
      vf.close();
      frames.push({
        rgba: imgData.data,
        width,
        height,
        durationMs: Math.max(10, Math.round(durationUs / 1000)),
      });
    }
  } finally {
    decoder.close();
  }

  return { frames, loopCount };
}
