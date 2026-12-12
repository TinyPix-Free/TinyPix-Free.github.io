import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of service for using ${siteConfig.brandName}'s free client-side image compression tools.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
        Terms of Service
      </h1>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Last updated: December 12, 2026
      </p>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          1. Acceptance of Terms
        </h2>
        <p>
          By accessing {siteConfig.brandName} ({siteConfig.domain}), you agree to
          use the service lawfully. You retain 100% ownership and copyright over
          every image you process locally in your browser.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          2. Local Processing &amp; Backups
        </h2>
        <p>
          Because compression occurs entirely inside your browser memory, no
          copies of your files are kept by {siteConfig.brandName}. Always retain
          backups of original assets before replacing files on your device,
          especially when applying lossy compression, resizing, or metadata
          stripping.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          3. Disclaimer of Warranties
        </h2>
        <p>
          The service is provided &ldquo;as is&rdquo; without warranties of any
          kind. Device memory limits and browser WebAssembly support determine
          maximum batch and image dimensions on your hardware.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          4. Contact
        </h2>
        <p>
          Questions regarding these terms may be sent to{" "}
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="text-emerald-600 underline dark:text-emerald-400"
          >
            {siteConfig.contactEmail}
          </a>
          .
        </p>
      </section>
    </div>
  );
}
