import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  FileCheck2,
  HardDriveDownload,
  HelpCircle,
  Lock,
  ShieldCheck,
  Zap,
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import CompressorTool from "@/components/CompressorTool";
import JsonLd, {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebAppSchema,
  buildWebSiteSchema,
} from "@/components/JsonLd";
import { formatPagesList } from "@/config/formats";
import { siteConfig } from "@/config/site";
import { getAllBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Tinypng Free — Free Online PNG, JPEG, WebP & AVIF Image Compressor",
  description:
    "Looking for a tinypng free alternative with no batch or size limits? Compress PNG, JPEG, WebP, AVIF, GIF, SVG, and convert HEIC to JPG in your browser.",
  alternates: {
    canonical: "/",
  },
};

const homeFaqs = [
  {
    question: "Is Tinypng Free really free with no file limits?",
    answer:
      "Yes. Tinypng Free has no file count cap, no 5 MB size restriction, no signup, and no watermarks. You can drop single images or entire project folders.",
  },
  {
    question: "What image formats does Tinypng Free support?",
    answer:
      "It compresses PNG, APNG, JPG/JPEG, WebP (static and animated), AVIF, animated GIF, and SVG vectors, and converts HEIC, TIFF, and BMP into JPEG, PNG, or WebP.",
  },
  {
    question: "Does PNG compression keep transparent backgrounds?",
    answer:
      "Yes. Perceptual RGBA palette quantization paired with OxiPNG preserves full alpha transparency while cutting file sizes substantially.",
  },
  {
    question: "Can I use Tinypng Free offline?",
    answer:
      "Yes. Once installed as a Progressive Web App (PWA) or cached after first visit, compression keeps working offline directly in your browser.",
  },
];

export default function HomePage() {
  const posts = getAllBlogPosts().slice(0, 3);

  return (
    <>
      <JsonLd
        data={[
          buildWebSiteSchema({
            name: siteConfig.brandName,
            alternateNames: ["tinypng free", "Tinypng Free", "tinypng-free"],
            url: siteConfig.siteUrl,
            description: siteConfig.description,
          }),
          buildWebAppSchema({
            name: `${siteConfig.brandName} — TinyPNG Free Alternative`,
            url: siteConfig.siteUrl,
            description: siteConfig.description,
          }),
          buildBreadcrumbSchema([{ name: "Home", url: siteConfig.siteUrl }]),
          buildFaqSchema(homeFaqs),
        ]}
      />

      {/* Minimal, Premium Above-the-Fold Hero + Compressor */}
      <div className="relative pb-6 pt-2 sm:pb-8 sm:pt-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-10 -z-10 mx-auto h-72 max-w-3xl rounded-full bg-gradient-to-tr from-emerald-400/25 via-teal-300/15 to-sky-400/25 blur-3xl dark:from-emerald-500/10 dark:via-teal-500/5 dark:to-sky-500/10"
        />

        <div className="mx-auto mb-7 max-w-2xl text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Shrink Images Without Losing Quality
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            A free, unlimited{" "}
            <strong className="font-semibold text-slate-900 dark:text-white">
              tinypng free
            </strong>{" "}
            compressor for PNG, JPEG, WebP, AVIF, GIF, SVG, and HEIC.
          </p>
        </div>

        <CompressorTool />
      </div>

      {/* Feature Pillars */}
      <section className="mt-14">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
          Why Use Tinypng Free
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Instant Browser Processing",
              body: "Fast, high-efficiency compression right in your browser for near-instant turnaround.",
            },
            {
              icon: Cpu,
              title: "Studio-Grade Compression",
              body: "ImageQuant + OxiPNG for transparent PNGs, MozJPEG for photos, native WebP/AVIF encoders, Gifsicle for animated GIFs, and SVGO for vectors.",
            },
            {
              icon: FileCheck2,
              title: "EXIF Baked, Metadata Stripped",
              body: "Orientation tags are applied to pixels before stripping GPS and camera metadata, preserving upright framing and sRGB color appearance.",
            },
            {
              icon: Zap,
              title: "No Batch or File Size Caps",
              body: "Drop entire folders with no artificial file count or megabyte limits. Per-file isolation keeps large queues running smoothly.",
            },
            {
              icon: HardDriveDownload,
              title: "Never Larger Than Original",
              body: "Every compressed output is byte-checked against the input so an already-optimal file is never inflated.",
            },
            {
              icon: Lock,
              title: "Installable Offline PWA",
              body: "Install directly as an app on desktop or mobile and keep compressing even offline.",
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900/55 dark:shadow-none"
            >
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-600/15 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/25">
                <feat.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                {feat.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {feat.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Dedicated Format Tools Directory */}
      <section className="mt-14">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
          Dedicated Tools by Format
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {formatPagesList.map((page) => (
            <Link
              key={page.slug}
              href={page.path}
              prefetch={false}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-500/40 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-900"
            >
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {page.badge}
                </span>
                <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
                  {page.shortLabel}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                  {page.subtitle}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-sky-700 group-hover:text-emerald-700 dark:text-sky-400 dark:group-hover:text-emerald-300">
                Open tool <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Reserved AdSense Slot away from upload/download controls */}
      <div className="my-14">
        <AdSlot
          slotId={siteConfig.adsense.slots.bottom}
          format="leaderboard"
        />
      </div>

      {/* Home FAQ Section */}
      <section className="mt-12">
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
          <HelpCircle className="h-5 w-5 text-sky-600 dark:text-sky-400" />
          Frequently Asked Questions
        </h2>
        <div className="mt-4 space-y-3">
          {homeFaqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm open:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:open:border-slate-700"
            >
              <summary className="cursor-pointer list-none font-medium text-slate-900 marker:hidden dark:text-slate-100">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm sm:text-base">{faq.question}</span>
                  <span className="text-slate-500 transition group-open:rotate-45 dark:text-slate-400">
                    +
                  </span>
                </div>
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Latest Engineering Guides */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            Compression Guides &amp; Benchmarks
          </h2>
          <Link
            href="/blog"
            prefetch={false}
            className="text-xs font-medium text-emerald-700 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            View all posts →
          </Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              prefetch={false}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700 dark:hover:bg-slate-900"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {post.date} · {post.readingTime}
              </p>
              <h3 className="mt-2 text-base font-semibold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
                {post.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {post.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
