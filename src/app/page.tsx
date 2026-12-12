import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  FileCheck2,
  HardDriveDownload,
  Lock,
  ShieldCheck,
  Zap,
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import CompressorTool from "@/components/CompressorTool";
import JsonLd, {
  buildBreadcrumbSchema,
  buildWebAppSchema,
} from "@/components/JsonLd";
import { formatPagesList } from "@/config/formats";
import { siteConfig } from "@/config/site";
import { getAllBlogPosts } from "@/lib/blog";

export default function HomePage() {
  const posts = getAllBlogPosts().slice(0, 3);

  return (
    <>
      <JsonLd
        data={[
          buildWebAppSchema({
            name: siteConfig.brandName,
            url: siteConfig.siteUrl,
            description: siteConfig.description,
          }),
          buildBreadcrumbSchema([{ name: "Home", url: siteConfig.siteUrl }]),
        ]}
      />

      {/* Above-the-fold Hero + Dropzone */}
      <div className="mb-6 text-center sm:text-left">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <Lock className="h-3.5 w-3.5" />
          Fast WebAssembly Compression · Offline PWA
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
          Shrink Images Instantly Inside Your Browser
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
          Compress PNG, JPEG, WebP, AVIF, GIF, and SVG—or convert HEIC, TIFF,
          and BMP—using lazy-loaded WebAssembly codecs in Web Workers. No limits,
          no signups, works offline.
        </p>
      </div>

      <CompressorTool />

      {/* Architecture Highlights */}
      <section className="mt-14">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
          Built for Speed, Privacy, and Visual Fidelity
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Instant Browser Processing",
              body: "Decoding, quantization, and encoding run directly inside multi-worker WebAssembly right in your browser for near-instant turnaround.",
            },
            {
              icon: Cpu,
              title: "Studio-Grade Codecs",
              body: "ImageQuant + OxiPNG for transparent PNGs, MozJPEG for photos, native WebP/AVIF encoders, Gifsicle for animated GIFs, and SVGO for vectors.",
            },
            {
              icon: FileCheck2,
              title: "EXIF Baked, Metadata Stripped",
              body: "Orientation tags are applied to pixels before stripping GPS and camera metadata, preserving upright framing and sRGB color appearance.",
            },
            {
              icon: Zap,
              title: "Non-Blocking Worker Queue",
              body: "Drop entire folders with no app-imposed file limits. Per-file memory isolation ensures one huge image never crashes the rest of your batch.",
            },
            {
              icon: HardDriveDownload,
              title: "Never Larger Than Original",
              body: "Every compressed output is byte-checked against the input so an already-optimal file is never inflated.",
            },
            {
              icon: Lock,
              title: "Installable Offline PWA",
              body: "Codecs lazy-load only when you need them and cache locally via Service Worker for offline desktop or mobile use.",
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/55"
            >
              <feat.icon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                {feat.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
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
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {page.badge}
                </span>
                <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
                  {page.shortLabel}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                  {page.subtitle}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-sky-600 group-hover:text-emerald-600 dark:text-sky-400 dark:group-hover:text-emerald-300">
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

      {/* Latest Engineering Guides */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            Compression Guides &amp; Benchmarks
          </h2>
          <Link
            href="/blog"
            prefetch={false}
            className="text-xs font-medium text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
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
              <p className="text-xs text-slate-500">
                {post.date} · {post.readingTime}
              </p>
              <h3 className="mt-2 text-base font-semibold text-slate-900 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-300">
                {post.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {post.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
