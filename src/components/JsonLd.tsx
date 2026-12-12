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
    browserRequirements: "Requires WebAssembly and Web Workers",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "Client-side WebAssembly image compression",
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
