"use client";

import { useEffect, useRef, useState } from "react";
import { MoveHorizontal, X } from "lucide-react";
import { formatBytes, formatSavingsPercent } from "@/lib/format-bytes";

interface ComparisonSliderProps {
  fileName: string;
  originalUrl: string;
  compressedUrl: string;
  originalSize: number;
  compressedSize: number;
  width?: number;
  height?: number;
  onClose: () => void;
}

export default function ComparisonSlider({
  fileName,
  originalUrl,
  compressedUrl,
  originalSize,
  compressedSize,
  width,
  height,
  onClose,
}: ComparisonSliderProps) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(0, Math.min(100, pct)));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Before and after comparison for ${fileName}`}
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-slate-100">
              {fileName}
            </h2>
            <p className="text-xs text-slate-400">
              {width && height ? `${width} × ${height}px · ` : ""}
              Original {formatBytes(originalSize)} → Compressed{" "}
              <span className="font-medium text-emerald-400">
                {formatBytes(compressedSize)}
              </span>{" "}
              ({formatSavingsPercent(originalSize, compressedSize)} smaller)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            aria-label="Close comparison"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Comparison Viewport */}
        <div
          ref={containerRef}
          className="checkerboard-bg relative mx-auto my-4 h-[58vh] max-h-[540px] w-full max-w-3xl select-none overflow-hidden rounded-xl border border-slate-800 touch-none"
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) updateFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
        >
          {/* Compressed (After) Full Background */}
          <img
            src={compressedUrl}
            alt={`Compressed ${fileName}`}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            draggable={false}
          />

          {/* Original (Before) Clipped Left Side */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            <img
              src={originalUrl}
              alt={`Original ${fileName}`}
              className="h-full w-full object-contain"
              draggable={false}
            />
          </div>

          {/* Labels */}
          <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-slate-950/80 px-2.5 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/10">
            Before · {formatBytes(originalSize)}
          </span>
          <span className="pointer-events-none absolute right-3 top-3 rounded-md bg-emerald-950/90 px-2.5 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30">
            After · {formatBytes(compressedSize)}
          </span>

          {/* Divider Line & Handle */}
          <div
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.8)]"
            style={{ left: `${position}%` }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-emerald-400 bg-slate-900 text-emerald-300 shadow-lg">
              <MoveHorizontal className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Accessible Range Scrubber */}
        <div className="flex items-center gap-3 border-t border-slate-800 px-5 py-3 text-xs text-slate-400">
          <span>Original</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(position)}
            onChange={(e) => setPosition(Number(e.target.value))}
            aria-label="Comparison split percentage"
            className="h-1.5 flex-1 cursor-pointer accent-emerald-500"
          />
          <span>Compressed</span>
        </div>
      </div>
    </div>
  );
}
