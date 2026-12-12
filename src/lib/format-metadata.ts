import type { Metadata } from "next";
import { formatPages } from "@/config/formats";
import { siteConfig } from "@/config/site";

export function buildFormatMetadata(slug: string): Metadata {
  const cfg = formatPages[slug];
  if (!cfg) return {};
  const url = `${siteConfig.siteUrl}${cfg.path}`;

  return {
    title: cfg.title,
    description: cfg.description,
    alternates: {
      canonical: cfg.path,
    },
    openGraph: {
      type: "website",
      title: `${cfg.title} | ${siteConfig.brandName}`,
      description: cfg.description,
      url,
      siteName: siteConfig.brandName,
    },
    twitter: {
      card: "summary_large_image",
      title: `${cfg.title} | ${siteConfig.brandName}`,
      description: cfg.description,
    },
  };
}
