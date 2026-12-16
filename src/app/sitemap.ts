import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import { formatPagesList } from "@/config/formats";
import { siteConfig } from "@/config/site";
import { getAllBlogPosts } from "@/lib/blog";

export const dynamic = "force-static";

function getRouteLastMod(relativePagePath: string): Date {
  try {
    const fullPath = path.join(process.cwd(), "src", "app", relativePagePath);
    return fs.statSync(fullPath).mtime;
  } catch {
    return new Date();
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteConfig.siteUrl,
      lastModified: getRouteLastMod("page.tsx"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    ...formatPagesList.map((page) => {
      const segment = page.path.replace(/^\/+/, "");
      return {
        url: `${siteConfig.siteUrl}${page.path}`,
        lastModified: getRouteLastMod(path.join(segment, "page.tsx")),
        changeFrequency: "weekly" as const,
        priority: 0.9,
      };
    }),
    {
      url: `${siteConfig.siteUrl}/blog`,
      lastModified: getRouteLastMod(path.join("blog", "page.tsx")),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...getAllBlogPosts().map((post) => ({
      url: `${siteConfig.siteUrl}/blog/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: `${siteConfig.siteUrl}/about`,
      lastModified: getRouteLastMod(path.join("about", "page.tsx")),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.siteUrl}/contact`,
      lastModified: getRouteLastMod(path.join("contact", "page.tsx")),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${siteConfig.siteUrl}/privacy-policy`,
      lastModified: getRouteLastMod(path.join("privacy-policy", "page.tsx")),
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${siteConfig.siteUrl}/terms`,
      lastModified: getRouteLastMod(path.join("terms", "page.tsx")),
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  return staticRoutes;
}
