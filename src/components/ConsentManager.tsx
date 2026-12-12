"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    googlefc?: {
      callbackQueue?: Array<() => void>;
      showRevocationMessage?: () => void;
    };
  }
}

const CONSENT_STORAGE_KEY = "crispbyte_consent_v1";

export default function ConsentManager() {
  const [showBanner, setShowBanner] = useState(false);
  const pubId = siteConfig.adsense.publisherId;
  const cmpId = siteConfig.cmpId;
  const hasGoogleCmp = Boolean(cmpId || pubId);

  const updateGtagConsent = (granted: boolean) => {
    const state = granted ? "granted" : "denied";
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        ad_storage: state,
        ad_user_data: state,
        ad_personalization: state,
        analytics_storage: state,
      });
    }
  };

  useEffect(() => {
    // Only show lightweight fallback banner if Google Funding Choices CMP isn't active
    if (cmpId) return;
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!saved) {
        setShowBanner(true);
      } else {
        updateGtagConsent(saved === "granted");
      }
    } catch {
      // ignore storage access issues
    }
  }, [cmpId]);

  const handleChoice = (granted: boolean) => {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, granted ? "granted" : "denied");
    } catch {
      // ignore
    }
    updateGtagConsent(granted);
    setShowBanner(false);
  };

  return (
    <>
      {/* Google Consent Mode v2 default-denied initialization before ad tags */}
      <Script id="google-consent-default" strategy="beforeInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('consent', 'default', {
            'ad_storage': 'denied',
            'ad_user_data': 'denied',
            'ad_personalization': 'denied',
            'analytics_storage': 'denied',
            'wait_for_update': 500
          });
        `}
      </Script>

      {/* Google-certified CMP (Google Funding Choices) when configured */}
      {cmpId && (
        <Script
          id="google-funding-choices-cmp"
          src={`https://fundingchoicesmessages.google.com/i/${cmpId}?ers=1`}
          strategy="afterInteractive"
        />
      )}

      {/* Google AdSense script when publisher ID is configured */}
      {hasGoogleCmp && pubId && (
        <Script
          id="google-adsense"
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pubId}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}

      {/* Fallback Consent Mode v2 Banner when Google Funding Choices CMP ID is unset */}
      {showBanner && !cmpId && (
        <div
          role="region"
          aria-label="Cookie and privacy consent"
          className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-2xl rounded-2xl border border-slate-700/80 bg-slate-900/95 p-4 shadow-2xl backdrop-blur"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs text-slate-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <p>
                Your images never leave your device. We use essential storage
                and optional ad-consent cookies via Google Consent Mode v2.{" "}
                <a
                  href="/privacy-policy"
                  className="text-emerald-400 underline hover:text-emerald-300"
                >
                  Privacy Policy
                </a>
                .
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => handleChoice(false)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => handleChoice(true)}
                className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function ConsentPreferencesButton() {
  return (
    <button
      type="button"
      onClick={() => {
        if (window.googlefc?.showRevocationMessage) {
          window.googlefc.showRevocationMessage();
          return;
        }
        try {
          localStorage.removeItem(CONSENT_STORAGE_KEY);
          window.location.reload();
        } catch {
          // ignore
        }
      }}
      className="text-xs text-slate-400 transition hover:text-slate-200"
    >
      Privacy &amp; Cookie Settings
    </button>
  );
}
