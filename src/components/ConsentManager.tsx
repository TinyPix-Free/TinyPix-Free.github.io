"use client";

import Script from "next/script";
import { useEffect, useSyncExternalStore } from "react";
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

const CONSENT_STORAGE_KEY = "tinypng_free_consent_v1";
const CONSENT_EVENT = "tinypng-free-consent-change";

function subscribeConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

function getConsentSnapshot(): string | null {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return "denied";
  }
}

function getConsentServerSnapshot(): string | null {
  return "pending";
}

function updateGtagConsent(granted: boolean) {
  const state = granted ? "granted" : "denied";
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("consent", "update", {
      ad_storage: state,
      ad_user_data: state,
      ad_personalization: state,
      analytics_storage: state,
    });
  }
}

export default function ConsentManager() {
  const pubId = siteConfig.adsense.publisherId;
  const cmpId = siteConfig.cmpId;
  const hasGoogleCmp = Boolean(cmpId || pubId);

  const consentValue = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot
  );

  useEffect(() => {
    if (consentValue === "granted" || consentValue === "denied") {
      updateGtagConsent(consentValue === "granted");
    }
  }, [consentValue]);

  const showBanner = !cmpId && consentValue === null;

  const handleChoice = (granted: boolean) => {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, granted ? "granted" : "denied");
      window.dispatchEvent(new Event(CONSENT_EVENT));
    } catch {
      // ignore
    }
    updateGtagConsent(granted);
  };

  return (
    <>
      {cmpId && (
        <Script
          id="google-funding-choices-cmp"
          src={`https://fundingchoicesmessages.google.com/i/${cmpId}?ers=1`}
          strategy="afterInteractive"
        />
      )}

      {hasGoogleCmp && pubId && (
        <Script
          id="google-adsense"
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pubId}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}

      {showBanner && (
        <div
          role="region"
          aria-label="Cookie and privacy consent"
          className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/95"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <p>
                Your images never leave your device. We use essential storage
                and optional ad-consent cookies via Google Consent Mode v2.{" "}
                <a
                  href="/privacy-policy"
                  className="text-emerald-600 underline hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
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
                className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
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
          window.dispatchEvent(new Event(CONSENT_EVENT));
        } catch {
          // ignore
        }
      }}
      className="text-xs text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
    >
      Privacy &amp; Cookie Settings
    </button>
  );
}
