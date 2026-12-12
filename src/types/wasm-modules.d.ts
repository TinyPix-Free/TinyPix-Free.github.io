declare module "@jsquash/oxipng/codec/pkg/squoosh_oxipng.js" {
  export default function init(
    moduleOrPath?: BufferSource | WebAssembly.Module | string
  ): Promise<unknown>;
  export function optimise(
    data: Uint8Array,
    level: number,
    interlace: boolean,
    optimiseAlpha: boolean
  ): Uint8Array;
}

declare module "@jsquash/avif/codec/enc/avif_enc.js" {
  const factory: (opts?: Record<string, unknown>) => Promise<{
    encode: (
      data: Uint8Array,
      width: number,
      height: number,
      options: Record<string, unknown>
    ) => Uint8Array | null;
  }>;
  export default factory;
}

declare module "@jsquash/avif/utils.js" {
  export function initEmscriptenModule<T>(
    moduleFactory: unknown,
    wasmModule?: WebAssembly.Module,
    moduleOptionOverrides?: Record<string, unknown>
  ): Promise<T>;
}

declare module "@jsquash/avif/meta.js" {
  export const defaultOptions: Record<string, unknown>;
}

declare module "@/lib/vendor/imagequant.js" {
  const factory: (opts?: Record<string, unknown>) => Promise<{
    quantize: (
      data: Uint8ClampedArray | Uint8Array,
      width: number,
      height: number,
      numColors: number,
      dither: number
    ) => Uint8ClampedArray;
  }>;
  export default factory;
}

declare module "../vendor/imagequant.js" {
  const factory: (opts?: Record<string, unknown>) => Promise<{
    quantize: (
      data: Uint8ClampedArray | Uint8Array,
      width: number,
      height: number,
      numColors: number,
      dither: number
    ) => Uint8ClampedArray;
  }>;
  export default factory;
}

declare module "gifsicle-wasm" {
  const createGifsicle: (opts?: Record<string, unknown>) => Promise<unknown>;
  export default createGifsicle;
}

declare module "libheif-js/libheif-wasm/libheif.js" {
  const libheif: (opts?: Record<string, unknown>) => Promise<unknown>;
  export default libheif;
}

declare module "utif" {
  export interface IFD {
    width: number;
    height: number;
    t274?: number[];
    [key: string]: unknown;
  }
  export function decode(buffer: ArrayBuffer): IFD[];
  export function decodeImage(buffer: ArrayBuffer, ifd: IFD): void;
  export function toRGBA8(ifd: IFD): Uint8Array;
}

declare module "svgo/browser" {
  export function optimize(
    input: string,
    config?: {
      multipass?: boolean;
      plugins?: Array<string | { name: string; params?: Record<string, unknown> }>;
    }
  ): { data: string };
}
