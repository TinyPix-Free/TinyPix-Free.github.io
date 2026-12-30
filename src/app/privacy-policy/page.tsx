import type { Metadata } from "next";
import Link from "next/link";
import JsonLd, { buildBreadcrumbSchema } from "@/components/JsonLd";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${siteConfig.brandName} covering browser image processing, Google AdSense advertising cookies, Google Consent Mode v2, and user privacy rights.`,
  alternates: { canonical: "/privacy-policy" },
  openGraph: {
    title: `Privacy Policy | ${siteConfig.brandName}`,
    description: `Read how ${siteConfig.brandName} handles image processing, browser cache storage, analytics, and Google AdSense cookie consent.`,
    url: `${siteConfig.siteUrl}/privacy-policy`,
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", url: siteConfig.siteUrl },
          { name: "Privacy Policy", url: `${siteConfig.siteUrl}/privacy-policy` },
        ])}
      />

      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Last updated: December 31, 2026
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          1. Image Processing &amp; Data Handling
        </h2>
        <p>
          {siteConfig.brandName} ({siteConfig.domain}) processes images directly
          inside your web browser. We do not require user accounts, collect
          registration profiles, or retain copies of compressed files. Your
          selected images remain in temporary browser memory during optimization
          and are cleared when you remove items or close the tab.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          2. Metadata &amp; EXIF Stripping
        </h2>
        <p>
          During image optimization, EXIF orientation tags are applied directly
          to the pixel grid so rotated photos remain upright, while ancillary
          EXIF, XMP, and IPTC metadata blocks (such as GPS coordinates, timestamps,
          and camera serial identifiers) are stripped from supported output
          formats.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          3. Cookies, Offline Cache &amp; Local Preferences
        </h2>
        <p>
          {siteConfig.brandName} uses browser storage (`localStorage`) to save
          your light/dark theme preference and cookie consent choice, and uses
          Service Worker cache storage so pages and compression tools function
          reliably offline.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          4. Google AdSense &amp; Third-Party Advertising Cookies
        </h2>
        <p>
          We partner with Google AdSense to help keep {siteConfig.brandName} free
          without batch or file-size limits. Please note the following regarding
          advertising cookies:
        </p>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>
            Third-party vendors, including Google, use cookies to serve ads
            based on a user&apos;s prior visits to {siteConfig.domain} or other
            websites across the Internet.
          </li>
          <li>
            Google&apos;s use of advertising cookies enables it and its partners
            to serve ads to users based on their visits to this site and/or
            other sites on the Internet.
          </li>
          <li>
            Users in the European Economic Area (EEA), the UK, and other
            applicable regions are presented with consent controls managed
            through Google Consent Mode v2 and a Google-certified Consent
            Management Platform (CMP).
          </li>
          <li>
            You may opt out of personalized advertising at any time by visiting{" "}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 underline dark:text-emerald-400"
            >
              Google Ad Settings
            </a>
            , or opt out of third-party vendors&apos; use of cookies for
            personalized advertising by visiting{" "}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 underline dark:text-emerald-400"
            >
              aboutads.info
            </a>{" "}
            (or{" "}
            <a
              href="https://www.youronlinechoices.eu/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 underline dark:text-emerald-400"
            >
              Your Online Choices
            </a>{" "}
            in Europe).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          5. Analytics &amp; Tag Management
        </h2>
        <p>
          We use Google Tag Manager / Google Analytics subject to Google Consent
          Mode v2 defaults (`analytics_storage` and `ad_storage` default to
          denied until consent is granted) to understand aggregate page traffic
          and improve format guides.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          6. GDPR, CCPA &amp; Children&apos;s Privacy
        </h2>
        <p>
          Visitors may update or withdraw cookie consent at any time using the
          &ldquo;Privacy &amp; Cookie Settings&rdquo; button in the site footer.
          {siteConfig.brandName} is a general-audience technical utility and is
          not directed at children under 13 (or the applicable age of digital
          consent in your jurisdiction). We do not knowingly collect personal
          information from children.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          7. Contact Information
        </h2>
        <p>
          If you have questions about this Privacy Policy, please email{" "}
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="text-emerald-600 underline dark:text-emerald-400"
          >
            {siteConfig.contactEmail}
          </a>{" "}
          or visit our{" "}
          <Link
            href="/contact"
            prefetch={false}
            className="text-emerald-600 underline dark:text-emerald-400"
          >
            Contact page
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
