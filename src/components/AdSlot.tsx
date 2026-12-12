"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  slotId?: string;
  format?: "leaderboard" | "rectangle";
  label?: string;
  className?: string;
}

/**
 * Zero-CLS AdSense slot with fixed reserved height.
 * Kept strictly separated from upload/download controls.
 */
export default function AdSlot({
  slotId,
  format = "leaderboard",
  label = "Advertisement",
  className = "",
}: AdSlotProps) {
  const insRef = useRef<HTMLModElement>(null);
  const pubId = siteConfig.adsense.publisherId;
  const resolvedSlot = slotId || siteConfig.adsense.slots.bottom;
  const isConfigured = Boolean(pubId && resolvedSlot);

  useEffect(() => {
    if (!isConfigured) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script blocked or not yet loaded
    }
  }, [isConfigured]);

  const heightClass =
    format === "rectangle"
      ? "min-h-[250px] max-w-[336px] w-full"
      : "min-h-[90px] w-full";

  return (
    <aside
      aria-label={label}
      className={`mx-auto flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white/80 px-3 py-2 shadow-xs dark:border-slate-800/70 dark:bg-slate-900/35 dark:shadow-none ${heightClass} ${className}`}
    >
      <span className="mb-1 text-[10px] uppercase tracking-wider text-slate-500">
        {label}
      </span>
      {isConfigured ? (
        <ins
          ref={insRef}
          className="adsbygoogle block w-full"
          style={{
            display: "block",
            minHeight: format === "rectangle" ? "250px" : "90px",
          }}
          data-ad-client={pubId}
          data-ad-slot={resolvedSlot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div
          className="flex w-full flex-1 items-center justify-center text-xs text-slate-500"
          style={{ minHeight: format === "rectangle" ? "220px" : "60px" }}
        >
          Reserved Ad Slot ({format === "rectangle" ? "336×250" : "728×90"})
        </div>
      )}
    </aside>
  );
}
