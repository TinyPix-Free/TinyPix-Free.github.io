import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: `Learn how ${siteConfig.brandName} compresses images privately in your browser using single-threaded WebAssembly codecs.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
        About {siteConfig.brandName}
      </h1>
      <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
        {siteConfig.brandName} is a free, privacy-first image compression and
        conversion web app built with Next.js and WebAssembly. Unlike traditional
        upload-based tools, every byte of image decoding, quantization, and
        encoding happens directly inside your own browser&apos;s Web Workers.
      </p>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          Open-Source Codecs &amp; Attributions
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {siteConfig.brandName} relies on trusted open-source WebAssembly and
          JavaScript libraries, lazy-loaded strictly on demand:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-400">
          <li>
            <strong className="text-slate-900 dark:text-slate-200">PNG / APNG</strong>: ImageQuant
            perceptual quantization, OxiPNG (Apache-2.0), and UPNG.js (MIT)
          </li>
          <li>
            <strong className="text-slate-900 dark:text-slate-200">JPEG</strong>: MozJPEG (Apache-2.0
            wrapper / IJG-derived)
          </li>
          <li>
            <strong className="text-slate-900 dark:text-slate-200">WebP &amp; AVIF</strong>: libwebp
            and libavif via jSquash (Apache-2.0)
          </li>
          <li>
            <strong className="text-slate-900 dark:text-slate-200">Animated GIF</strong>: Gifsicle
            compiled to WebAssembly (GPL-2.0-only)
          </li>
          <li>
            <strong className="text-slate-900 dark:text-slate-200">SVG</strong>: SVGO (MIT)
          </li>
          <li>
            <strong className="text-slate-900 dark:text-slate-200">HEIC &amp; TIFF</strong>:
            libheif-js (LGPL-3.0) and UTIF (MIT)
          </li>
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/"
          prefetch={false}
          className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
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
