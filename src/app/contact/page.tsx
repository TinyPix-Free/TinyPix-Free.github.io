import type { Metadata } from "next";
import { Mail, MessageSquare } from "lucide-react";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with the ${siteConfig.brandName} team for bug reports, format requests, or advertising inquiries.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
        Contact
      </h1>
      <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
        Have a question, browser compatibility report, or feature suggestion for{" "}
        {siteConfig.brandName}? Because this site runs as a static client-side
        web app with no backend database, you can reach us directly by email.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <Mail className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            General &amp; Support Email
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            For feedback, bug reports, or privacy requests:
          </p>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="mt-3 inline-block text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            {siteConfig.contactEmail}
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <MessageSquare className="h-5 w-5 text-sky-600 dark:text-sky-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            Helpful Details for Bug Reports
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Please include your browser name/version, operating system, and the
            image format (PNG, JPEG, WebP, AVIF, GIF, SVG, HEIC, TIFF, or BMP)
            — never attach sensitive personal images.
          </p>
        </div>
      </div>
    </div>
  );
}
