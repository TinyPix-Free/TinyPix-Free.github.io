import { evaluate } from "@mdx-js/mdx";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentPropsWithoutRef } from "react";
import * as runtime from "react/jsx-runtime";
import JsonLd, { buildBreadcrumbSchema } from "@/components/JsonLd";
import { siteConfig } from "@/config/site";
import { getAllBlogPosts, getBlogPostBySlug } from "@/lib/blog";

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};

  const url = `${siteConfig.siteUrl}/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      publishedTime: post.date,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

const mdxComponents = {
  h2: (props: ComponentPropsWithoutRef<"h2">) => (
    <h2
      className="mt-8 mb-3 text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
      {...props}
    />
  ),
  h3: (props: ComponentPropsWithoutRef<"h3">) => (
    <h3
      className="mt-6 mb-2 text-lg font-semibold text-slate-900 dark:text-white"
      {...props}
    />
  ),
  p: (props: ComponentPropsWithoutRef<"p">) => (
    <p
      className="my-4 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base"
      {...props}
    />
  ),
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ul
      className="my-4 list-disc space-y-2 pl-6 text-sm text-slate-700 dark:text-slate-300 sm:text-base"
      {...props}
    />
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ol
      className="my-4 list-decimal space-y-2 pl-6 text-sm text-slate-700 dark:text-slate-300 sm:text-base"
      {...props}
    />
  ),
  li: (props: ComponentPropsWithoutRef<"li">) => (
    <li className="leading-relaxed" {...props} />
  ),
  a: ({ href = "", ...props }: ComponentPropsWithoutRef<"a">) =>
    href.startsWith("/") ? (
      <Link
        href={href}
        prefetch={false}
        className="font-medium text-emerald-600 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
        {...props}
      />
    ) : (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-emerald-600 underline hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
        {...props}
      />
    ),
  code: (props: ComponentPropsWithoutRef<"code">) => (
    <code
      className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-emerald-700 dark:bg-slate-800 dark:text-emerald-300"
      {...props}
    />
  ),
  table: (props: ComponentPropsWithoutRef<"table">) => (
    <div className="my-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table
        className="w-full text-left text-sm text-slate-700 dark:text-slate-300"
        {...props}
      />
    </div>
  ),
  th: (props: ComponentPropsWithoutRef<"th">) => (
    <th
      className="border-b border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
      {...props}
    />
  ),
  td: (props: ComponentPropsWithoutRef<"td">) => (
    <td
      className="border-b border-slate-200/80 px-4 py-2.5 dark:border-slate-800/60"
      {...props}
    />
  ),
  strong: (props: ComponentPropsWithoutRef<"strong">) => (
    <strong className="font-semibold text-slate-900 dark:text-white" {...props} />
  ),
};

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const { default: MDXContent } = await evaluate(post.content, {
    ...(runtime as Parameters<typeof evaluate>[1]),
    development: false,
  });

  const url = `${siteConfig.siteUrl}/blog/${post.slug}`;
  const relatedPosts = getAllBlogPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-3xl">
      <JsonLd
        data={[
          buildBreadcrumbSchema([
            { name: "Home", url: siteConfig.siteUrl },
            { name: "Blog", url: `${siteConfig.siteUrl}/blog` },
            { name: post.title, url },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.description,
            datePublished: post.date,
            dateModified: post.date,
            url,
            author: {
              "@type": "Organization",
              name: `${siteConfig.brandName} Editorial Team`,
              url: `${siteConfig.siteUrl}/about`,
            },
            publisher: {
              "@type": "Organization",
              name: siteConfig.brandName,
              url: siteConfig.siteUrl,
              logo: {
                "@type": "ImageObject",
                url: `${siteConfig.siteUrl}/icons/icon-192.png`,
              },
            },
          },
        ]}
      />

      <div className="mb-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link
          href="/"
          prefetch={false}
          className="hover:text-slate-900 dark:hover:text-white"
        >
          Home
        </Link>
        <span>/</span>
        <Link
          href="/blog"
          prefetch={false}
          className="hover:text-slate-900 dark:hover:text-white"
        >
          Blog
        </Link>
      </div>

      <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>By {siteConfig.brandName} Editorial Team</span>
          <span>·</span>
          <time dateTime={post.date}>{post.date}</time>
          <span>·</span>
          <span>{post.readingTime}</span>
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          {post.description}
        </p>
      </header>

      <div className="mt-6">
        <MDXContent components={mdxComponents} />
      </div>

      <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Try In-Browser Image Compression
        </h2>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
          Compress PNG, JPEG, WebP, AVIF, GIF, SVG, or convert HEIC directly in
          your browser.
        </p>
        <Link
          href="/"
          prefetch={false}
          className="mt-4 inline-flex items-center rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          Open Compressor →
        </Link>
      </div>

      <section className="mt-12 border-t border-slate-200 pt-8 dark:border-slate-800">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Related Compression Guides
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {relatedPosts.map((rel) => (
            <Link
              key={rel.slug}
              href={`/blog/${rel.slug}`}
              prefetch={false}
              className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-500/40 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {rel.readingTime}
              </p>
              <h3 className="mt-1 text-sm font-semibold text-slate-900 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-300">
                {rel.title}
              </h3>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
