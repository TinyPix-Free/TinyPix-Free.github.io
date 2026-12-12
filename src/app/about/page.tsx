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
      <h1 className="text-3xl font-bold text-white sm:text-4xl">
        About {siteConfig.brandName}
      </h1>
      <p className="text-base leading-relaxed text-slate-300">
        {siteConfig.brandName} is a free, privacy-first image compression and
        conversion web app built with Next.js and WebAssembly. Unlike traditional
        upload-based tools, every byte of image decoding, quantization, and
        encoding happens directly inside your own browser&apos;s Web Workers.
      </p>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-3">
        <h2 className="text-xl font-semibold text-white">
          Open-Source Codecs &amp; Attributions
        </h2>
        <p className="text-sm text-slate-300">
          {siteConfig.brandName} relies on trusted open-source WebAssembly and
          JavaScript libraries, lazy-loaded strictly on demand:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-400">
          <li>
            <strong className="text-slate-200">PNG / APNG</strong>: ImageQuant
            perceptual quantization, OxiPNG (Apache-2.0), and UPNG.js (MIT)
          </li>
          <li>
            <strong className="text-slate-200">JPEG</strong>: MozJPEG (Apache-2.0
            wrapper / IJG-derived)
          </li>
          <li>
            <strong className="text-slate-200">WebP &amp; AVIF</strong>: libwebp
            and libavif via jSquash (Apache-2.0)
          </li>
          <li>
            <strong className="text-slate-200">Animated GIF</strong>: Gifsicle
            compiled to WebAssembly (GPL-2.0-only)
          </li>
          <li>
            <strong className="text-slate-200">SVG</strong>: SVGO (MIT)
          </li>
          <li>
            <strong className="text-slate-200">HEIC &amp; TIFF</strong>:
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
          className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}
