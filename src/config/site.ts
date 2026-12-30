export const siteConfig = {
  brandName: process.env.NEXT_PUBLIC_BRAND_NAME || "TinyPix Free",
  domain: process.env.NEXT_PUBLIC_DOMAIN || "tinypix-free.github.io",
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL || "https://tinypix-free.github.io"
  ).replace(/\/$/, ""),
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@tinypix-free.github.io",
  tagline: "Free online PNG, JPEG, WebP & AVIF image compressor",
  description:
    "TinyPix Free (tinypix-free) compresses PNG, JPEG, WebP, AVIF, GIF, SVG, and converts HEIC, TIFF, or BMP images directly in your browser with no file limits or watermarks.",
  googleSiteVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
    "ub2xfW9R64KER46T8abX7Nrw8Fz4HG1QTERup4Rv0uA",
  adsense: {
    publisherId:
      process.env.NEXT_PUBLIC_ADSENSE_PUB_ID || "ca-pub-9193773194117466",
    slots: {
      top: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || "",
      bottom: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM || "",
      sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || "",
    },
  },
  cmpId: process.env.NEXT_PUBLIC_GOOGLE_CMP_ID || "",
  navLinks: [
    { href: "/compress-png", label: "PNG", external: false },
    { href: "/compress-jpeg", label: "JPEG", external: false },
    { href: "/compress-webp", label: "WebP", external: false },
    { href: "/compress-avif", label: "AVIF", external: false },
    { href: "/compress-gif", label: "GIF", external: false },
    { href: "/compress-svg", label: "SVG", external: false },
    { href: "/heic-to-jpg", label: "HEIC to JPG", external: false },
    { href: "/blog", label: "Blog", external: false },
    { href: "/about", label: "About", external: false },
    { href: "/contact", label: "Contact", external: false },
  ],
  legalLinks: [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy-policy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms" },
  ],
} as const;
