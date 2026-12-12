"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  Eye,
  FileArchive,
  FolderOpen,
  Info,
  RefreshCw,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { CompressionWorkerPool } from "@/lib/compression/worker-pool";
import type {
  CompressionOptions,
  QueueItem,
  RasterExportFormat,
  TargetOutputFormat,
} from "@/lib/compression/types";
import { extractDroppedFiles } from "@/lib/folder-drop";
import {
  buildOutputFilename,
  formatBytes,
  formatSavingsPercent,
} from "@/lib/format-bytes";
import { createBatchZip } from "@/lib/zip-export";

const ComparisonSlider = dynamic(() => import("./ComparisonSlider"), {
  ssr: false,
});

interface CompressorToolProps {
  defaultOutputFormat?: TargetOutputFormat;
  defaultConvertFormat?: RasterExportFormat;
  acceptedHint?: string;
}

const FORMAT_BADGES = ["PNG", "JPEG", "WebP", "AVIF", "GIF", "SVG", "HEIC"];

export default function CompressorTool({
  defaultOutputFormat = "auto",
  defaultConvertFormat = "jpeg",
  acceptedHint = "Drop your images here",
}: CompressorToolProps) {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [quality, setQuality] = useState(78);
  const [outputFormat, setOutputFormat] =
    useState<TargetOutputFormat>(defaultOutputFormat);
  const [convertFormat, setConvertFormat] =
    useState<RasterExportFormat>(defaultConvertFormat);
  const [maxWidth, setMaxWidth] = useState<string>("");
  const [maxHeight, setMaxHeight] = useState<string>("");
  const [zipping, setZipping] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [comparingId, setComparingId] = useState<string | null>(null);
  const [pasteHint, setPasteHint] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const poolRef = useRef<CompressionWorkerPool | null>(null);
  const itemsRef = useRef<QueueItem[]>([]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      poolRef.current?.dispose();
      for (const item of itemsRef.current) {
        if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
        if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
      }
    };
  }, []);

  const currentOptions = useMemo<CompressionOptions>(() => {
    const mw = Number.parseInt(maxWidth, 10);
    const mh = Number.parseInt(maxHeight, 10);
    return {
      quality,
      outputFormat,
      convertFormat,
      maxWidth: Number.isFinite(mw) && mw > 0 ? mw : undefined,
      maxHeight: Number.isFinite(mh) && mh > 0 ? mh : undefined,
    };
  }, [quality, outputFormat, convertFormat, maxWidth, maxHeight]);

  const getPool = useCallback(() => {
    if (!poolRef.current) {
      poolRef.current = new CompressionWorkerPool();
    }
    return poolRef.current;
  }, []);

  const runJob = useCallback(
    (id: string, file: File, options: CompressionOptions) => {
      const pool = getPool();
      setItems((prev) =>
        prev.map((it) =>
          it.id === id
            ? {
                ...it,
                status: "processing",
                progress: 1,
                stage: "Queued",
                error: undefined,
                warning: undefined,
              }
            : it
        )
      );

      pool
        .enqueue(id, file, options, (progress, stage) => {
          setItems((prev) =>
            prev.map((it) =>
              it.id === id ? { ...it, progress, stage, status: "processing" } : it
            )
          );
        })
        .then((res) => {
          const blob = new Blob([res.buffer], { type: res.mimeType });
          const compressedUrl = URL.createObjectURL(blob);
          const originalUrl = URL.createObjectURL(file);
          const compressedName = buildOutputFilename(file.name, res.extension);

          setItems((prev) =>
            prev.map((it) => {
              if (it.id !== id) return it;
              if (it.originalUrl) URL.revokeObjectURL(it.originalUrl);
              if (it.compressedUrl) URL.revokeObjectURL(it.compressedUrl);

              if (res.skippedReason) {
                return {
                  ...it,
                  status: "skipped",
                  progress: 100,
                  stage: "Skipped",
                  detectedFormat: res.detectedFormat,
                  outputFormat: res.outputFormat,
                  compressedBlob: blob,
                  compressedSize: res.compressedSize,
                  compressedName,
                  keptOriginal: true,
                  warning: res.skippedReason,
                  originalUrl,
                  compressedUrl,
                };
              }

              return {
                ...it,
                status: "done",
                progress: 100,
                stage: "Done",
                detectedFormat: res.detectedFormat,
                outputFormat: res.outputFormat,
                compressedBlob: blob,
                compressedSize: res.compressedSize,
                compressedName,
                width: res.width,
                height: res.height,
                keptOriginal: res.keptOriginal,
                warning: res.warning,
                originalUrl,
                compressedUrl,
              };
            })
          );
        })
        .catch((err) => {
          const message =
            err instanceof Error ? err.message : "Compression failed.";
          setItems((prev) =>
            prev.map((it) =>
              it.id === id
                ? {
                    ...it,
                    status: "error",
                    progress: 0,
                    stage: "Failed",
                    error: message,
                  }
                : it
            )
          );
        });
    },
    [getPool]
  );

  const enqueueFiles = useCallback(
    (fileList: File[]) => {
      if (fileList.length === 0) return;

      const candidates = fileList.filter((f) => !f.name.startsWith("."));
      if (candidates.length === 0) return;

      const newItems: QueueItem[] = candidates.map((file) => ({
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        name: file.name,
        originalSize: file.size,
        status: "queued",
        progress: 0,
        stage: "Waiting",
      }));

      setItems((prev) => [...newItems, ...prev]);

      for (const item of newItems) {
        runJob(item.id, item.file, currentOptions);
      }
    },
    [currentOptions, runJob]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files: File[] = [];
      const clipItems = Array.from(e.clipboardData?.items ?? []);
      for (const item of clipItems) {
        if (item.kind === "file") {
          const f = item.getAsFile();
          if (f) {
            const named =
              f.name && f.name !== "image.png"
                ? f
                : new File([f], `pasted-image-${Date.now()}.png`, {
                    type: f.type || "image/png",
                  });
            files.push(named);
          }
        }
      }
      if (files.length > 0) {
        e.preventDefault();
        setPasteHint(true);
        setTimeout(() => setPasteHint(false), 1800);
        enqueueFiles(files);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [enqueueFiles]);

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = await extractDroppedFiles(e.dataTransfer);
    enqueueFiles(files);
  };

  const handleDownloadOne = (item: QueueItem) => {
    if (!item.compressedBlob || !item.compressedName) return;
    const url = item.compressedUrl ?? URL.createObjectURL(item.compressedBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = item.compressedName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleDownloadAllZip = async () => {
    setZipping(true);
    try {
      const zipBlob = await createBatchZip(items);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tinypng-free-compressed-${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } finally {
      setZipping(false);
    }
  };

  const handleRecompressAll = () => {
    for (const item of items) {
      if (item.status !== "processing") {
        runJob(item.id, item.file, currentOptions);
      }
    }
  };

  const handleClearAll = () => {
    for (const item of items) {
      if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
      if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
    }
    setItems([]);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.originalUrl) URL.revokeObjectURL(target.originalUrl);
      if (target?.compressedUrl) URL.revokeObjectURL(target.compressedUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const summary = useMemo(() => {
    const doneItems = items.filter((i) => i.status === "done");
    const totalOrig = doneItems.reduce((acc, i) => acc + i.originalSize, 0);
    const totalComp = doneItems.reduce(
      (acc, i) => acc + (i.compressedSize ?? i.originalSize),
      0
    );
    const savedBytes = Math.max(0, totalOrig - totalComp);
    const activeCount = items.filter(
      (i) => i.status === "queued" || i.status === "processing"
    ).length;
    return {
      doneCount: doneItems.length,
      totalOrig,
      totalComp,
      savedBytes,
      pct: formatSavingsPercent(totalOrig, totalComp),
      activeCount,
    };
  }, [items]);

  const shareText = useMemo(() => {
    return `I just compressed ${summary.doneCount} image${summary.doneCount === 1 ? "" : "s"} with ${siteConfig.brandName} — saving ${formatBytes(summary.savedBytes)} (${summary.pct})! ${siteConfig.siteUrl}`;
  }, [summary.doneCount, summary.savedBytes, summary.pct]);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${siteConfig.brandName} Compression Savings`,
          text: shareText,
          url: siteConfig.siteUrl,
        });
      } catch {
        // cancelled
      }
    } else {
      await handleCopyShare();
    }
  };

  const comparingItem = items.find((i) => i.id === comparingId);

  return (
    <section aria-label="Image Compressor Workspace" className="mx-auto w-full max-w-4xl">
      {/* Elevated Minimal Dropzone Shell */}
      <div className="rounded-3xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-300/45 dark:border-slate-800 dark:bg-slate-900/85 dark:shadow-black/40 sm:p-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            if (e.currentTarget === e.target) setIsDragging(false);
          }}
          onDrop={handleDrop}
          className={`relative rounded-2xl border-2 border-dashed px-6 py-10 transition-all sm:px-10 sm:py-12 ${
            isDragging
              ? "border-emerald-500 bg-emerald-500/10 dark:border-emerald-400"
              : "border-slate-300 bg-slate-100/75 hover:border-emerald-500/70 hover:bg-emerald-50/40 dark:border-slate-700/80 dark:bg-slate-950/50 dark:hover:border-emerald-500/50 dark:hover:bg-slate-950/70"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.heic,.heif,.tif,.tiff,.avif,.webp,.svg,.bmp,.apng"
            className="hidden"
            onChange={(e) => {
              if (e.target.files) {
                enqueueFiles(Array.from(e.target.files));
                e.target.value = "";
              }
            }}
          />
          <input
            ref={folderInputRef}
            type="file"
            multiple
            webkitdirectory=""
            className="hidden"
            onChange={(e) => {
              if (e.target.files) {
                enqueueFiles(Array.from(e.target.files));
                e.target.value = "";
              }
            }}
          />

          <div className="flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Choose images to compress"
              className="group mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-sky-500/20 text-emerald-700 ring-1 ring-emerald-500/30 transition hover:scale-105 dark:text-emerald-300"
            >
              <UploadCloud className="h-8 w-8 transition-transform group-hover:-translate-y-0.5" />
            </button>

            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {isDragging ? "Release to start compressing" : acceptedHint}
            </h2>

            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {pasteHint ? (
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  Pasted image added to queue!
                </span>
              ) : (
                "No file limits · No signups · Or paste with Ctrl+V"
              )}
            </p>

            {/* Clean Primary & Secondary Controls */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
              >
                Select Images
              </button>

              <button
                type="button"
                onClick={() => folderInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-xs transition hover:border-slate-400 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
              >
                <FolderOpen className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                Folder
              </button>

              <button
                type="button"
                onClick={() => setShowOptions((s) => !s)}
                aria-expanded={showOptions}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-3 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  showOptions
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                    : "border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Settings
              </button>
            </div>

            {/* Subtle Supported Formats Strip */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
              {FORMAT_BADGES.map((fmt) => (
                <span
                  key={fmt}
                  className="rounded-md border border-slate-300/80 bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                >
                  {fmt}
                </span>
              ))}
            </div>
          </div>

          {/* Collapsible Optional Settings Drawer */}
          {showOptions && (
            <div className="mt-7 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
                    <label htmlFor="quality-slider">Quality Target</label>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-emerald-700 dark:bg-slate-800 dark:text-emerald-400">
                      {quality}
                      {quality === 78 ? " (Auto)" : ""}
                    </span>
                  </div>
                  <input
                    id="quality-slider"
                    type="range"
                    min={10}
                    max={100}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-emerald-600 dark:accent-emerald-500"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Smaller</span>
                    <button
                      type="button"
                      onClick={() => setQuality(78)}
                      className="font-medium text-sky-700 hover:underline dark:text-sky-400"
                    >
                      Reset Auto (78)
                    </button>
                    <span>Max</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="output-format"
                    className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    Output Format
                  </label>
                  <select
                    id="output-format"
                    value={outputFormat}
                    onChange={(e) =>
                      setOutputFormat(e.target.value as TargetOutputFormat)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="auto">Auto (Keep Original)</option>
                    <option value="webp">Convert to WebP</option>
                    <option value="avif">Convert to AVIF</option>
                    <option value="jpeg">Convert to JPEG</option>
                    <option value="png">Convert to PNG</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="convert-format"
                    className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    HEIC / TIFF / BMP Export
                  </label>
                  <select
                    id="convert-format"
                    value={convertFormat}
                    onChange={(e) =>
                      setConvertFormat(e.target.value as RasterExportFormat)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="jpeg">Export as JPEG (MozJPEG)</option>
                    <option value="webp">Export as WebP</option>
                    <option value="png">Export as PNG</option>
                  </select>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Resize Max Dimensions (px)
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={16000}
                      placeholder="Max W"
                      aria-label="Maximum width in pixels"
                      value={maxWidth}
                      onChange={(e) => setMaxWidth(e.target.value)}
                      className="w-1/2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                    <span className="text-slate-400 dark:text-slate-500">×</span>
                    <input
                      type="number"
                      min={1}
                      max={16000}
                      placeholder="Max H"
                      aria-label="Maximum height in pixels"
                      value={maxHeight}
                      onChange={(e) => setMaxHeight(e.target.value)}
                      className="w-1/2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </div>
                </div>
              </div>

              {items.length > 0 && (
                <div className="mt-4 flex justify-end border-t border-slate-200 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={handleRecompressAll}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-emerald-300 dark:hover:bg-slate-700"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Apply settings to all queued files
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Summary & Batch Action Bar */}
      {items.length > 0 && (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-md shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-black/30 sm:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <span>
                    {summary.doneCount} of {items.length} ready
                  </span>
                  {summary.savedBytes > 0 && (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
                      Saved {formatBytes(summary.savedBytes)} ({summary.pct})
                    </span>
                  )}
                  {summary.activeCount > 0 && (
                    <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs text-sky-700 dark:text-sky-300">
                      {summary.activeCount} processing…
                    </span>
                  )}
                </div>
                {summary.doneCount > 0 && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Total: {formatBytes(summary.totalOrig)} →{" "}
                    {formatBytes(summary.totalComp)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {summary.doneCount > 0 && (
                <>
                  <button
                    type="button"
                    disabled={zipping}
                    onClick={handleDownloadAllZip}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                  >
                    <FileArchive className="h-4 w-4" />
                    {zipping ? "Building ZIP…" : "Download All (ZIP)"}
                  </button>

                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 transition hover:border-slate-400 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                    title="Share savings summary"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5" />
                        Share Savings
                      </>
                    )}
                  </button>

                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 transition hover:border-slate-400 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:text-white"
                  >
                    Post on X
                  </a>
                </>
              )}

              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-rose-500/40 hover:text-rose-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          {/* Per-file Queue List */}
          <ul className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:divide-slate-800/80 dark:border-slate-800 dark:bg-slate-950/60">
            {items.map((item) => {
              const savedPct =
                item.compressedSize !== undefined
                  ? formatSavingsPercent(item.originalSize, item.compressedSize)
                  : null;
              const isSmaller =
                item.compressedSize !== undefined &&
                item.compressedSize < item.originalSize;

              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="checkerboard-bg flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                      {item.compressedUrl ? (
                        <img
                          src={item.compressedUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-300">
                          {item.name.split(".").pop()?.slice(0, 4) || "IMG"}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {item.compressedName || item.name}
                        </p>
                        {item.outputFormat && (
                          <span className="shrink-0 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            {item.outputFormat}
                          </span>
                        )}
                      </div>

                      {item.status === "processing" || item.status === "queued" ? (
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 w-36 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-emerald-500 transition-all duration-150"
                              style={{ width: `${Math.max(4, item.progress)}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-600 dark:text-slate-300">
                            {item.stage} ({item.progress}%)
                          </span>
                        </div>
                      ) : item.status === "error" ? (
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{item.error}</span>
                        </p>
                      ) : item.status === "skipped" ? (
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300">
                          <Info className="h-3.5 w-3.5 shrink-0" />
                          <span>{item.warning}</span>
                        </p>
                      ) : (
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-slate-300">
                          <span>{formatBytes(item.originalSize)}</span>
                          <span>→</span>
                          <span className="font-medium text-slate-900 dark:text-white">
                            {formatBytes(item.compressedSize ?? item.originalSize)}
                          </span>
                          {item.width && item.height ? (
                            <span className="text-slate-500 dark:text-slate-400">
                              ({item.width}×{item.height})
                            </span>
                          ) : null}
                          {item.warning && (
                            <span className="text-amber-700 dark:text-amber-300">
                              · {item.warning}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex shrink-0 items-center justify-end gap-2">
                    {item.status === "done" && (
                      <>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isSmaller
                              ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300"
                              : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {isSmaller ? `-${savedPct}` : "0%"}
                        </span>

                        {item.originalUrl &&
                          item.compressedUrl &&
                          item.detectedFormat !== "heic" &&
                          item.detectedFormat !== "tiff" && (
                            <button
                              type="button"
                              onClick={() => setComparingId(item.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:text-white"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Compare
                            </button>
                          )}

                        <button
                          type="button"
                          onClick={() => handleDownloadOne(item)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-500/30 transition hover:bg-emerald-600 hover:text-white dark:text-emerald-300 dark:hover:bg-emerald-500 dark:hover:text-slate-950"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Before / After Slider Modal */}
      {comparingItem &&
        comparingItem.originalUrl &&
        comparingItem.compressedUrl &&
        comparingItem.compressedSize !== undefined && (
          <ComparisonSlider
            fileName={comparingItem.compressedName || comparingItem.name}
            originalUrl={comparingItem.originalUrl}
            compressedUrl={comparingItem.compressedUrl}
            originalSize={comparingItem.originalSize}
            compressedSize={comparingItem.compressedSize}
            width={comparingItem.width}
            height={comparingItem.height}
            onClose={() => setComparingId(null)}
          />
        )}
    </section>
  );
}
