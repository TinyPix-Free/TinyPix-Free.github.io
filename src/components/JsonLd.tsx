interface JsonLdProps {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
}

export default function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function buildOrganizationSchema(params: {
  name: string;
  url: string;
  logo: string;
  description: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${params.url.replace(/\/$/, "")}/#organization`,
    name: params.name,
    url: params.url,
    logo: params.logo,
    description: params.description,
    founder: {
      "@type": "Person",
      name: "Khushwinder",
      url: "https://khushwinder-dev.github.io/",
    },
    sameAs: ["https://khushwinder-dev.github.io/"],
  };
}

export function buildWebSiteSchema(params: {
  name: string;
  alternateNames?: string[];
  url: string;
  description: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: params.name,
    ...(params.alternateNames && params.alternateNames.length > 0
      ? { alternateName: params.alternateNames }
      : {}),
    url: params.url,
    description: params.description,
  };
}

export function buildWebAppSchema(params: {
  name: string;
  url: string;
  description: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: params.name,
    url: params.url,
    description: params.description,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any (Web Browser)",
    browserRequirements: "Requires a modern web browser",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "In-browser image compression",
      "PNG palette quantization and OxiPNG",
      "MozJPEG optimization",
      "WebP and AVIF encoding",
      "Animated GIF and APNG optimization",
      "SVG minification with SVGO",
      "HEIC, TIFF, and BMP conversion",
      "Offline PWA support",
    ],
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildFaqSchema(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
