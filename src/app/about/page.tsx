import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CheckCircle2, Layers, ShieldCheck } from "lucide-react";
import JsonLd, { buildBreadcrumbSchema } from "@/components/JsonLd";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about ${siteConfig.brandName}, our browser-based image optimization mission, supported formats, editorial standards, and open-source codec attributions.`,
  alternates: { canonical: "/about" },
  openGraph: {
    title: `About | ${siteConfig.brandName}`,
    description: `Learn how ${siteConfig.brandName} helps web developers, designers, and publishers optimize images quickly without file caps.`,
    url: `${siteConfig.siteUrl}/about`,
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", url: siteConfig.siteUrl },
          { name: "About", url: `${siteConfig.siteUrl}/about` },
        ])}
      />

      <header className="space-y-3">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          About {siteConfig.brandName}
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {siteConfig.brandName} ({siteConfig.domain}) is a free online image
          compression utility and technical web-performance resource built for
          designers, developers, bloggers, and e-commerce teams who need fast,
          predictable image optimization without arbitrary file limits or
          watermarks.
        </p>
      </header>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <Layers className="h-5 w-5" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Why We Built {siteConfig.brandName}
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Most free online image compressors cap batches at 20 images or reject
          files larger than 5 MB, forcing creators to split folders or resize
          camera exports manually before optimizing. {siteConfig.brandName} runs
          compression codecs directly inside your browser so your own hardware
          powers the queue—removing artificial file caps while preserving visual
          quality, alpha transparency, animation frames, and accurate color
          appearance.
        </p>
        <ul className="space-y-2 pt-2 text-sm text-slate-600 dark:text-slate-300">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              <strong>Never Larger Than Original:</strong> Every compressed
              asset is byte-checked against the input so an already-optimal file
              is preserved automatically.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              <strong>Orientation &amp; Color Safe:</strong> EXIF rotation tags
              (1–8) are baked into pixels before stripping metadata, keeping
              portrait smartphone photos upright.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              <strong>Interactive Visual Verification:</strong> Inspect pixels
              side-by-side with the before/after comparison slider before
              downloading single files or a batch ZIP.
            </span>
          </li>
        </ul>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400">
          <BookOpen className="h-5 w-5" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Editorial Standards &amp; Engineering Guides
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Alongside our compression tools, our{" "}
          <Link
            href="/blog"
            prefetch={false}
            className="font-medium text-emerald-600 underline dark:text-emerald-400"
          >
            Engineering Blog
          </Link>{" "}
          publishes original, practical guides on format selection (AVIF vs.
          WebP vs. MozJPEG), PNG alpha quantization, Core Web Vitals (LCP and
          CLS), animated GIF optimization, and safe metadata handling. We do not
          publish spun content, fake testimonials, or fabricated user counts.
        </p>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Open-Source Codecs &amp; Attributions
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {siteConfig.brandName} relies on trusted open-source image compression
          libraries:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-400">
          <li>
            <strong className="text-slate-900 dark:text-slate-200">
              PNG / APNG
            </strong>
            : ImageQuant perceptual quantization, OxiPNG (Apache-2.0), and
            UPNG.js (MIT)
          </li>
          <li>
            <strong className="text-slate-900 dark:text-slate-200">JPEG</strong>
            : MozJPEG (Apache-2.0 wrapper / IJG-derived)
          </li>
          <li>
            <strong className="text-slate-900 dark:text-slate-200">
              WebP &amp; AVIF
            </strong>
            : libwebp and libavif via jSquash (Apache-2.0)
          </li>
          <li>
            <strong className="text-slate-900 dark:text-slate-200">
              Animated GIF
            </strong>
            : Gifsicle compiled to WebAssembly (GPL-2.0-only)
          </li>
          <li>
            <strong className="text-slate-900 dark:text-slate-200">SVG</strong>
            : SVGO (MIT)
          </li>
          <li>
            <strong className="text-slate-900 dark:text-slate-200">
              HEIC &amp; TIFF
            </strong>
            : libheif-js (LGPL-3.0) and UTIF (MIT)
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Maintainer &amp; Transparency
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {siteConfig.brandName} is maintained as an open-source static web
          project. You can inspect the source repository on{" "}
          <a
            href="https://github.com/TinyPix-Free/TinyPix-Free.github.io"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-emerald-600 underline dark:text-emerald-400"
          >
            GitHub
          </a>
          , visit the creator&apos;s developer profile at{" "}
          <a
            href="https://khushwinder-dev.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-emerald-600 underline dark:text-emerald-400"
          >
            khushwinder-dev.github.io
          </a>
          , or review our{" "}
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
            Terms of Service
          </Link>
          .
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/"
          prefetch={false}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          Start Compressing
        </Link>
        <Link
          href="/contact"
          prefetch={false}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}
