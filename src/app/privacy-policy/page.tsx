import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy policy for ${siteConfig.brandName}.`,
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Last updated: December 12, 2026
      </p>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          1. Image Processing
        </h2>
        <p>
          {siteConfig.brandName} ({siteConfig.domain}) processes images using
          browser-based WebAssembly codecs. We do not retain user accounts or
          store compressed outputs.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          2. Metadata Removal
        </h2>
        <p>
          During compression, EXIF orientation tags are applied directly to the
          pixel buffer and EXIF, XMP, and IPTC metadata blocks (such as GPS
          coordinates and camera serial numbers) are stripped from supported
          output formats.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          3. Cookies, Local Storage &amp; Advertising
        </h2>
        <p>
          We use browser cache storage (Service Worker) so the app and codec
          binaries work offline. Where Google AdSense is enabled, third-party
          vendors including Google may use cookies or device identifiers in
          accordance with your consent choices managed via Google Consent Mode
          v2 and our Google-certified Consent Management Platform (CMP).
        </p>
        <p>
          You can review or withdraw consent anytime using the &ldquo;Privacy
          &amp; Cookie Settings&rdquo; button in the site footer, or manage
          personalized ad preferences via{" "}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-600 underline dark:text-emerald-400"
          >
            Google Ad Settings
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          4. Contact
        </h2>
        <p>
          For privacy questions, contact{" "}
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
