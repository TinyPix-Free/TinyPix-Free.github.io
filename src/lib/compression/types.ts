export type InputFormat =
  | "png"
  | "apng"
  | "jpeg"
  | "webp"
  | "animated-webp"
  | "avif"
  | "gif"
  | "svg"
  | "heic"
  | "tiff"
  | "bmp";

export type TargetOutputFormat = "auto" | "png" | "jpeg" | "webp" | "avif";
export type RasterExportFormat = "jpeg" | "png" | "webp";

export interface CompressionOptions {
  /** 10..100 quality target (defaults to 78) */
  quality: number;
  /** 'auto' preserves format (except HEIC/TIFF/BMP which convert to convertFormat) */
  outputFormat: TargetOutputFormat;
  /** Target format when decoding HEIC, TIFF, or BMP */
  convertFormat: RasterExportFormat;
  /** Optional max width constraint (preserves aspect ratio) */
  maxWidth?: number;
  /** Optional max height constraint (preserves aspect ratio) */
  maxHeight?: number;
}

export interface CompressionWorkerRequest {
  id: string;
  fileName: string;
  fileType: string;
  buffer: ArrayBuffer;
  options: CompressionOptions;
}

export interface CompressionResult {
  buffer: ArrayBuffer;
  mimeType: string;
  extension: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  detectedFormat: InputFormat;
  outputFormat: string;
  keptOriginal: boolean;
  skippedReason?: string;
  warning?: string;
}

export type WorkerOutgoingMessage =
  | { type: "progress"; id: string; progress: number; stage: string }
  | { type: "result"; id: string; result: CompressionResult }
  | { type: "error"; id: string; error: string; isOom?: boolean };

export type QueueItemStatus =
  | "queued"
  | "processing"
  | "done"
  | "skipped"
  | "error";

export interface QueueItem {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  status: QueueItemStatus;
  progress: number;
  stage: string;
  detectedFormat?: InputFormat;
  outputFormat?: string;
  compressedBlob?: Blob;
  compressedSize?: number;
  compressedName?: string;
  width?: number;
  height?: number;
  keptOriginal?: boolean;
  warning?: string;
  error?: string;
  originalUrl?: string;
  compressedUrl?: string;
}
