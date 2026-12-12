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
 * Reusable zero-CLS AdSense unit; renders nothing unless a slotId is configured.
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

  if (!isConfigured) return null;

  const heightClass =
    format === "rectangle"
      ? "min-h-[250px] max-w-[336px] w-full"
      : "min-h-[90px] w-full";

  return (
    <aside
      aria-label={label}
      className={`mx-auto flex flex-col items-center justify-center rounded-xl px-3 py-2 ${heightClass} ${className}`}
    >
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
    </aside>
  );
}
