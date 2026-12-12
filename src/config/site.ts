export const siteConfig = {
  brandName: process.env.NEXT_PUBLIC_BRAND_NAME || "tinypng-free",
  domain: process.env.NEXT_PUBLIC_DOMAIN || "tinypng-free.github.io",
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL || "https://tinypng-free.github.io"
  ).replace(/\/$/, ""),
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@tinypng-free.github.io",
  tagline: "Private, zero-upload WebAssembly image compression",
  description:
    "Compress PNG, JPEG, WebP, AVIF, GIF, SVG, and convert HEIC, TIFF, or BMP images directly in your browser using WebAssembly. No file limits, no uploads, no watermarks.",
  adsense: {
    publisherId: process.env.NEXT_PUBLIC_ADSENSE_PUB_ID || "",
    slots: {
      top: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || "",
      bottom: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM || "",
      sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || "",
    },
  },
  cmpId: process.env.NEXT_PUBLIC_GOOGLE_CMP_ID || "",
  navLinks: [
    { href: "/compress-png", label: "PNG" },
    { href: "/compress-jpeg", label: "JPEG" },
    { href: "/compress-webp", label: "WebP" },
    { href: "/compress-avif", label: "AVIF" },
    { href: "/compress-gif", label: "GIF" },
    { href: "/compress-svg", label: "SVG" },
    { href: "/heic-to-jpg", label: "HEIC to JPG" },
    { href: "/blog", label: "Blog" },
  ],
  legalLinks: [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy-policy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms" },
  ],
} as const;
