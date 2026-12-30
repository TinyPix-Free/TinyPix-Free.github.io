import type { Metadata } from "next";
import Link from "next/link";
import JsonLd, { buildBreadcrumbSchema } from "@/components/JsonLd";
import { siteConfig } from "@/config/site";
import { getAllBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Image Compression & Web Performance Blog",
  description:
    "Technical guides on PNG quantization, AVIF vs WebP vs MozJPEG, EXIF orientation handling, animated GIF optimization, and Core Web Vitals.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: `Image Compression Blog | ${siteConfig.brandName}`,
    description:
      "Deep dives into modern image formats, compression techniques, and web performance.",
    url: `${siteConfig.siteUrl}/blog`,
  },
};

export default function BlogIndexPage() {
  const posts = getAllBlogPosts();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", url: siteConfig.siteUrl },
          { name: "Blog", url: `${siteConfig.siteUrl}/blog` },
        ])}
      />
      <div className="mb-8 space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Compression Engineering Blog
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
          Practical guides on modern image formats, color management, metadata
          privacy, and Core Web Vitals optimization. Every article is written
          around real-world publishing workflows for developers, designers,
          e-commerce teams, and content creators.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            prefetch={false}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-500/40 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{post.date}</span>
                <span>·</span>
                <span>{post.readingTime}</span>
              </div>
              <h2 className="mt-2.5 text-xl font-bold text-slate-900 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-300">
                {post.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {post.description}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>

      <section className="mt-12 grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 sm:grid-cols-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            About Our Editorial Guides
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Our tutorials focus on reproducible techniques rather than vague
            rules of thumb: how perceptual RGBA quantization affects UI
            gradients, when AVIF outperforms WebP or MozJPEG, why EXIF
            orientation tags break sideways smartphone photos after upload, and
            how to shrink hero assets without introducing Cumulative Layout
            Shift.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Quick Links to Specialized Tools
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Put any guide into practice directly using our dedicated tools:{" "}
            <Link href="/compress-png" prefetch={false} className="font-medium text-emerald-600 underline dark:text-emerald-400">
              Compress PNG
            </Link>
            ,{" "}
            <Link href="/compress-jpeg" prefetch={false} className="font-medium text-emerald-600 underline dark:text-emerald-400">
              Compress JPEG
            </Link>
            ,{" "}
            <Link href="/compress-webp" prefetch={false} className="font-medium text-emerald-600 underline dark:text-emerald-400">
              Compress WebP
            </Link>
            ,{" "}
            <Link href="/compress-avif" prefetch={false} className="font-medium text-emerald-600 underline dark:text-emerald-400">
              Compress AVIF
            </Link>
            ,{" "}
            <Link href="/compress-gif" prefetch={false} className="font-medium text-emerald-600 underline dark:text-emerald-400">
              Compress GIF
            </Link>
            ,{" "}
            <Link href="/compress-svg" prefetch={false} className="font-medium text-emerald-600 underline dark:text-emerald-400">
              Optimize SVG
            </Link>
            , and{" "}
            <Link href="/heic-to-jpg" prefetch={false} className="font-medium text-emerald-600 underline dark:text-emerald-400">
              HEIC to JPG
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
