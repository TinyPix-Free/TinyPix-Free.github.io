import { simd } from "wasm-feature-detect";

let imageQuantPromise: Promise<{
  quantize: (
    data: Uint8ClampedArray | Uint8Array,
    width: number,
    height: number,
    numColors: number,
    dither: number
  ) => Uint8ClampedArray;
}> | null = null;

let oxipngPromise: Promise<{
  optimise: (
    data: Uint8Array,
    level: number,
    interlace: boolean,
    optimiseAlpha: boolean
  ) => Uint8Array;
}> | null = null;

let pngCodecPromise: Promise<{
  decode: (data: ArrayBuffer) => Promise<ImageData>;
  encode: (data: ImageData) => Promise<ArrayBuffer>;
}> | null = null;

let jpegEncodePromise: Promise<
  (data: ImageData, options?: Record<string, unknown>) => Promise<ArrayBuffer>
> | null = null;

let jpegDecodePromise: Promise<
  (data: ArrayBuffer, options?: { preserveOrientation?: boolean }) => Promise<ImageData>
> | null = null;

let webpEncodePromise: Promise<
  (data: ImageData, options?: Record<string, unknown>) => Promise<ArrayBuffer>
> | null = null;

let webpDecodePromise: Promise<(data: ArrayBuffer) => Promise<ImageData>> | null =
  null;

let avifEncodePromise: Promise<
  (data: ImageData, options?: Record<string, unknown>) => Promise<ArrayBuffer>
> | null = null;

let avifDecodePromise: Promise<(data: ArrayBuffer) => Promise<ImageData>> | null =
  null;

let resizePromise: Promise<
  (
    data: ImageData,
    options: { width: number; height: number; method?: string }
  ) => Promise<ImageData>
> | null = null;

let gifsicleBinaryPromise: Promise<Uint8Array> | null = null;
let libheifFactoryPromise: Promise<{
  HeifDecoder: new () => {
    decode: (data: Uint8Array) => Array<{
      get_width: () => number;
      get_height: () => number;
      display: (
        imageData: { data: Uint8ClampedArray; width: number; height: number },
        cb: (displayData: { data: Uint8ClampedArray; width: number; height: number } | null) => void
      ) => void;
    }>;
  };
}> | null = null;

function resolveAssetUrl(path: string): string {
  if (typeof self !== "undefined" && self.location?.origin) {
    return new URL(path, self.location.origin).toString();
  }
  return path;
}

async function fetchWasmBytes(wasmPath: string): Promise<ArrayBuffer> {
  const url = resolveAssetUrl(wasmPath);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch codec binary ${wasmPath} (${res.status})`);
  }
  return res.arrayBuffer();
}

async function compileWasmModule(wasmPath: string): Promise<WebAssembly.Module> {
  const bytes = await fetchWasmBytes(wasmPath);
  return WebAssembly.compile(bytes);
}

export function getImageQuant() {
  if (!imageQuantPromise) {
    imageQuantPromise = (async () => {
      const [modFactory, wasmBytes] = await Promise.all([
        import("../vendor/imagequant.js"),
        fetchWasmBytes("/wasm/imagequant.wasm"),
      ]);
      const factory = (modFactory.default ?? modFactory) as (opts: {
        wasmBinary: Uint8Array;
      }) => Promise<{
        quantize: (
          data: Uint8ClampedArray | Uint8Array,
          width: number,
          height: number,
          numColors: number,
          dither: number
        ) => Uint8ClampedArray;
      }>;
      return factory({ wasmBinary: new Uint8Array(wasmBytes) });
    })();
  }
  return imageQuantPromise;
}

export function getOxipng() {
  if (!oxipngPromise) {
    oxipngPromise = (async () => {
      // Strictly import single-threaded pkg (never pkg-parallel)
      const [pkg, wasmBytes] = await Promise.all([
        import("@jsquash/oxipng/codec/pkg/squoosh_oxipng.js"),
        fetchWasmBytes("/wasm/squoosh_oxipng_bg.wasm"),
      ]);
      await pkg.default(wasmBytes);
      return {
        optimise: pkg.optimise,
      };
    })();
  }
  return oxipngPromise;
}

export function getPngCodec() {
  if (!pngCodecPromise) {
    pngCodecPromise = (async () => {
      const [encMod, decMod, wasmBytes] = await Promise.all([
        import("@jsquash/png/encode"),
        import("@jsquash/png/decode"),
        fetchWasmBytes("/wasm/squoosh_png_bg.wasm"),
      ]);
      await Promise.all([encMod.init(wasmBytes), decMod.init(wasmBytes)]);
      return {
        decode: decMod.decode,
        encode: encMod.default,
      };
    })();
  }
  return pngCodecPromise;
}

export function getJpegEncode() {
  if (!jpegEncodePromise) {
    jpegEncodePromise = (async () => {
      const [mod, wasmMod] = await Promise.all([
        import("@jsquash/jpeg/encode"),
        compileWasmModule("/wasm/mozjpeg_enc.wasm"),
      ]);
      await mod.init(wasmMod);
      return async (data: ImageData, options?: Record<string, unknown>) => {
        const res = await mod.default(data, options);
        if (!res) throw new Error("JPEG encoding returned null");
        return res;
      };
    })();
  }
  return jpegEncodePromise;
}

export function getJpegDecode() {
  if (!jpegDecodePromise) {
    jpegDecodePromise = (async () => {
      const [mod, wasmMod] = await Promise.all([
        import("@jsquash/jpeg/decode"),
        compileWasmModule("/wasm/mozjpeg_dec.wasm"),
      ]);
      await mod.init(wasmMod);
      return async (
        data: ArrayBuffer,
        options?: { preserveOrientation?: boolean }
      ): Promise<ImageData> => {
        const res = await mod.default(data, options);
        if (!res) throw new Error("JPEG decoding returned null");
        return res;
      };
    })();
  }
  return jpegDecodePromise;
}

export function getWebpEncode() {
  if (!webpEncodePromise) {
    webpEncodePromise = (async () => {
      const hasSimd = await simd().catch(() => false);
      const wasmPath = hasSimd
        ? "/wasm/webp_enc_simd.wasm"
        : "/wasm/webp_enc.wasm";
      const [mod, wasmMod] = await Promise.all([
        import("@jsquash/webp/encode"),
        compileWasmModule(wasmPath),
      ]);
      await mod.init(wasmMod);
      return async (data: ImageData, options?: Record<string, unknown>) => {
        const res = await mod.default(data, options);
        if (!res) throw new Error("WebP encoding returned null");
        return res;
      };
    })();
  }
  return webpEncodePromise;
}

export function getWebpDecode() {
  if (!webpDecodePromise) {
    webpDecodePromise = (async () => {
      const [mod, wasmMod] = await Promise.all([
        import("@jsquash/webp/decode"),
        compileWasmModule("/wasm/webp_dec.wasm"),
      ]);
      await mod.init(wasmMod);
      return async (data: ArrayBuffer): Promise<ImageData> => {
        const res = await mod.default(data);
        if (!res) throw new Error("WebP decoding returned null");
        return res;
      };
    })();
  }
  return webpDecodePromise;
}

export function getAvifEncode() {
  if (!avifEncodePromise) {
    avifEncodePromise = (async () => {
      // Directly instantiate single-threaded avif_enc.js + avif_enc.wasm
      const [encMod, utilsMod, metaMod, wasmMod] = await Promise.all([
        import("@jsquash/avif/codec/enc/avif_enc.js"),
        import("@jsquash/avif/utils.js"),
        import("@jsquash/avif/meta.js"),
        compileWasmModule("/wasm/avif_enc.wasm"),
      ]);
      const emscriptenModule = await utilsMod.initEmscriptenModule<{
        encode: (
          data: Uint8Array,
          width: number,
          height: number,
          options: Record<string, unknown>
        ) => Uint8Array | null;
      }>(encMod.default, wasmMod);
      return async (data: ImageData, options: Record<string, unknown> = {}) => {
        const merged = { ...metaMod.defaultOptions, ...options };
        const output = emscriptenModule.encode(
          new Uint8Array(data.data.buffer),
          data.width,
          data.height,
          merged
        );
        if (!output) throw new Error("AVIF encoding failed");
        return output.slice().buffer;
      };
    })();
  }
  return avifEncodePromise;
}

export function getAvifDecode() {
  if (!avifDecodePromise) {
    avifDecodePromise = (async () => {
      const [mod, wasmMod] = await Promise.all([
        import("@jsquash/avif/decode"),
        compileWasmModule("/wasm/avif_dec.wasm"),
      ]);
      await mod.init(wasmMod);
      return async (data: ArrayBuffer): Promise<ImageData> => {
        const res = await mod.default(data);
        if (!res) throw new Error("AVIF decoding returned null");
        return res;
      };
    })();
  }
  return avifDecodePromise;
}

export function getResize() {
  if (!resizePromise) {
    resizePromise = (async () => {
      const [mod, wasmBytes] = await Promise.all([
        import("@jsquash/resize"),
        fetchWasmBytes("/wasm/squoosh_resize_bg.wasm"),
      ]);
      await mod.initResize(wasmBytes);
      return (
        data: ImageData,
        options: { width: number; height: number; method?: string }
      ) =>
        mod.default(data, {
          width: options.width,
          height: options.height,
          method: (options.method as "lanczos3") ?? "lanczos3",
        });
    })();
  }
  return resizePromise;
}

export async function runGifsicle(
  inputBytes: Uint8Array,
  args: string[]
): Promise<Uint8Array> {
  if (!gifsicleBinaryPromise) {
    gifsicleBinaryPromise = fetchWasmBytes("/wasm/gifsicle.wasm").then(
      (b) => new Uint8Array(b)
    );
  }
  const [gifsicleMod, wasmBinary] = await Promise.all([
    import("gifsicle-wasm"),
    gifsicleBinaryPromise,
  ]);
  const createGifsicle = (gifsicleMod.default ?? gifsicleMod) as (opts: {
    wasmBinary: Uint8Array;
  }) => Promise<{
    FS: {
      writeFile: (path: string, data: Uint8Array) => void;
      readFile: (path: string) => Uint8Array;
    };
    _malloc: (size: number) => number;
    _free: (ptr: number) => void;
    stringToNewUTF8: (str: string) => number;
    setValue: (ptr: number, value: number, type: string) => void;
    _run_gifsicle: (argc: number, argv: number) => number;
  }>;

  const mod = await createGifsicle({ wasmBinary: wasmBinary.slice() });
  mod.FS.writeFile("/input.gif", inputBytes);

  const fullArgs = ["gifsicle", ...args, "-o", "/output.gif", "/input.gif"];
  const argv = mod._malloc((fullArgs.length + 1) * 4);
  const ptrs: number[] = [];
  try {
    for (let i = 0; i < fullArgs.length; i++) {
      const p = mod.stringToNewUTF8(fullArgs[i]);
      ptrs.push(p);
      mod.setValue(argv + i * 4, p, "i32");
    }
    mod.setValue(argv + fullArgs.length * 4, 0, "i32");
    mod._run_gifsicle(fullArgs.length, argv);
  } finally {
    for (const p of ptrs) mod._free(p);
    mod._free(argv);
  }

  return mod.FS.readFile("/output.gif");
}

export function getLibheif() {
  if (!libheifFactoryPromise) {
    libheifFactoryPromise = (async () => {
      const [heifMod, wasmBytes] = await Promise.all([
        import("libheif-js/libheif-wasm/libheif.js"),
        fetchWasmBytes("/wasm/libheif.wasm"),
      ]);
      const factory = (heifMod.default ?? heifMod) as (opts: {
        wasmBinary: Uint8Array;
      }) => Promise<unknown>;
      return (await factory({ wasmBinary: new Uint8Array(wasmBytes) })) as {
        HeifDecoder: new () => {
          decode: (data: Uint8Array) => Array<{
            get_width: () => number;
            get_height: () => number;
            display: (
              imageData: {
                data: Uint8ClampedArray;
                width: number;
                height: number;
              },
              cb: (
                displayData: {
                  data: Uint8ClampedArray;
                  width: number;
                  height: number;
                } | null
              ) => void
            ) => void;
          }>;
        };
      };
    })();
  }
  return libheifFactoryPromise;
}
