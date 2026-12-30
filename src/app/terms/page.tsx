import type { Metadata } from "next";
import Link from "next/link";
import JsonLd, { buildBreadcrumbSchema } from "@/components/JsonLd";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service for ${siteConfig.brandName}, covering acceptable use, intellectual property, local browser backups, advertising, and warranty disclaimers.`,
  alternates: { canonical: "/terms" },
  openGraph: {
    title: `Terms of Service | ${siteConfig.brandName}`,
    description: `Read the Terms of Service for using ${siteConfig.brandName}.`,
    url: `${siteConfig.siteUrl}/terms`,
  },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", url: siteConfig.siteUrl },
          { name: "Terms of Service", url: `${siteConfig.siteUrl}/terms` },
        ])}
      />

      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Last updated: December 31, 2026
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          1. Acceptance of Terms
        </h2>
        <p>
          By accessing or using {siteConfig.brandName} ({siteConfig.domain}),
          you agree to comply with these Terms of Service and all applicable
          laws. If you do not agree with these terms, please discontinue use of
          the website.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          2. Intellectual Property &amp; User Content
        </h2>
        <p>
          You retain 100% ownership, copyright, and responsibility for every
          image file you process with {siteConfig.brandName}. You must only
          process images that you own or have legal permission to modify.
          Original editorial articles, branding, and site design on{" "}
          {siteConfig.domain} remain the property of {siteConfig.brandName},
          while third-party open-source codecs remain licensed under their
          respective licenses (listed on our{" "}
          <Link
            href="/about"
            prefetch={false}
            className="text-emerald-600 underline dark:text-emerald-400"
          >
            About page
          </Link>
          ).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          3. Backups &amp; Output Quality
        </h2>
        <p>
          Because optimization runs directly inside your browser without storing
          remote backups, always keep copies of original files before
          overwriting assets on your device—especially when applying lossy
          compression, resizing dimensions, or stripping EXIF/ICC metadata.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          4. Third-Party Advertising &amp; External Links
        </h2>
        <p>
          {siteConfig.brandName} may display advertisements served by Google
          AdSense and include links to external websites or open-source
          documentation. We are not responsible for the content, privacy
          practices, or availability of third-party sites.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          5. Disclaimer of Warranties &amp; Limitation of Liability
        </h2>
        <p>
          The service is provided on an &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo; basis without warranties of any kind, express or
          implied. Browser support and available device memory determine maximum
          processable file sizes and batch counts. To the maximum extent
          permitted by law, {siteConfig.brandName} shall not be liable for any
          indirect, incidental, or consequential damages arising from use of the
          tool.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          6. Updates &amp; Contact
        </h2>
        <p>
          We may update these Terms from time to time by posting a revised date
          above. Questions regarding these Terms may be sent to{" "}
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="text-emerald-600 underline dark:text-emerald-400"
          >
            {siteConfig.contactEmail}
          </a>{" "}
          or submitted via our{" "}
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
