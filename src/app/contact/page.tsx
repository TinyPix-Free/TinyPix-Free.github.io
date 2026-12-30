import type { Metadata } from "next";
import Link from "next/link";
import { Bug, Globe, Mail, MessageSquare } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import JsonLd, { buildBreadcrumbSchema } from "@/components/JsonLd";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact the ${siteConfig.brandName} team for bug reports, image format requests, privacy questions, or advertising inquiries.`,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: `Contact | ${siteConfig.brandName}`,
    description: `Reach ${siteConfig.brandName} support via message draft, email, or GitHub Issues.`,
    url: `${siteConfig.siteUrl}/contact`,
  },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", url: siteConfig.siteUrl },
          { name: "Contact", url: `${siteConfig.siteUrl}/contact` },
        ])}
      />

      <header className="space-y-3">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          Contact {siteConfig.brandName}
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Have a question, browser compatibility issue, feature request, or
          privacy inquiry? Reach out using the message builder below, by email,
          or directly via GitHub Issues.
        </p>
      </header>

      <ContactForm />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <Mail className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            Direct Support Email
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            For general support, legal, or advertising inquiries:
          </p>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="mt-3 inline-block text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            {siteConfig.contactEmail}
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <Bug className="h-5 w-5 text-sky-600 dark:text-sky-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            GitHub Issue Tracker
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Report compression bugs or request new image formats publicly on
            GitHub:
          </p>
          <a
            href="https://github.com/TinyPix-Free/TinyPix-Free.github.io/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Open an Issue on GitHub →
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <MessageSquare className="h-5 w-5 text-sky-600 dark:text-sky-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            Helpful Details for Bug Reports
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Please include your browser name/version, operating system, image
            format (PNG, JPEG, WebP, AVIF, GIF, SVG, HEIC, TIFF, or BMP), and
            approximate dimensions—never attach sensitive personal images.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <Globe className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            Developer Profile &amp; Policies
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Maintained by{" "}
            <a
              href="https://khushwinder-dev.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald-600 underline dark:text-emerald-400"
            >
              khushwinder-dev.github.io
            </a>
            . Also see our{" "}
            <Link
              href="/privacy-policy"
              prefetch={false}
              className="font-medium text-emerald-600 underline dark:text-emerald-400"
            >
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link
              href="/terms"
              prefetch={false}
              className="font-medium text-emerald-600 underline dark:text-emerald-400"
            >
              Terms
            </Link>
            .
          </p>
        </div>
      </div>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Support Scope &amp; Frequently Asked Questions
        </h2>
        <div className="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              How quickly do you respond to bug reports and format requests?
            </h3>
            <p className="mt-1">
              Most support emails and GitHub Issues are reviewed within 2 to 3
              business days. Reproducible bug reports that specify browser
              version, operating system, and image format help us ship fixes
              faster.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Can I request help with large batches or specific camera formats?
            </h3>
            <p className="mt-1">
              Yes. Whether you are optimizing storefront catalogs, converting
              Apple HEIC albums to JPEG, or tuning SVG icon exports, send us
              details about your target output format and quality goals and we
              will recommend settings or prioritize codec improvements.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Where should I direct privacy, copyright, or advertising notices?
            </h3>
            <p className="mt-1">
              Please select &ldquo;Privacy or Legal Inquiry&rdquo; in the form
              above or write directly to{" "}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-medium text-emerald-600 underline dark:text-emerald-400"
              >
                {siteConfig.contactEmail}
              </a>{" "}
              with the relevant page URL so we can handle compliance requests
              promptly.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
