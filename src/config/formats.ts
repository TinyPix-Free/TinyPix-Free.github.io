import type { RasterExportFormat, TargetOutputFormat } from "@/lib/compression/types";

export interface FormatPageConfig {
  slug: string;
  path: string;
  shortLabel: string;
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  badge: string;
  acceptedHint: string;
  defaultOutputFormat: TargetOutputFormat;
  defaultConvertFormat: RasterExportFormat;
  howToTitle: string;
  howToSteps: { title: string; detail: string }[];
  technicalDetails: string[];
  deepDive: {
    heading: string;
    paragraphs: string[];
    recommendedSettings: { useCase: string; setting: string; note: string }[];
  };
  faqs: { question: string; answer: string }[];
  relatedSlugs: string[];
}

export const formatPages: Record<string, FormatPageConfig> = {
  "compress-png": {
    slug: "compress-png",
    path: "/compress-png",
    shortLabel: "Compress PNG",
    title: "Free Online PNG Compressor — Lossy Quantization & OxiPNG",
    description:
      "Shrink PNG and APNG files up to 70–80% using perceptual palette quantization and OxiPNG optimization directly in your browser while preserving alpha transparency.",
    h1: "Compress PNG Images Without Losing Transparency",
    subtitle:
      "Perceptual palette quantization paired with OxiPNG lossless recompression — fast, unlimited, and alpha-safe.",
    badge: "PNG & APNG",
    acceptedHint: "Drop PNG or animated APNG files here",
    defaultOutputFormat: "auto",
    defaultConvertFormat: "png",
    howToTitle: "How to Compress PNG Files",
    howToSteps: [
      {
        title: "Add your PNG or APNG files",
        detail:
          "Drag and drop individual images, paste screenshots from your clipboard, or select an entire project folder with no file limits.",
      },
      {
        title: "Quantize & optimize automatically",
        detail:
          "Each PNG undergoes perceptual color quantization preserving smooth alpha channels, followed by OxiPNG chunk stripping and DEFLATE optimization.",
      },
      {
        title: "Inspect & download",
        detail:
          "Compare pixels with the interactive before/after slider, download files individually, or export the entire batch as a single ZIP archive.",
      },
    ],
    technicalDetails: [
      "Converts oversized 24/32-bit RGBA PNGs into compact indexed palette PNGs when visually indistinguishable.",
      "Preserves full 8-bit alpha transparency and animated APNG frame timings.",
      "Strips non-essential metadata chunks (tEXt, zTXt, iTXt, eXIf) while keeping sRGB color accuracy.",
    ],
    deepDive: {
      heading: "Why Perceptual PNG Quantization Outperforms Lossless-Only Tools",
      paragraphs: [
        "Design tools like Figma, Photoshop, and macOS Screenshot utilities typically export 32-bit RGBA PNG files—storing four full bytes for every single pixel. Even a flat UI card or icon with subtle drop shadows can easily weigh hundreds of kilobytes.",
        "Lossless-only optimizers only re-compress the underlying DEFLATE stream and strip text chunks, usually saving 10% to 25%. By applying perceptual RGBA palette quantization first, TinyPix Free maps millions of nearly identical shades into an optimized 256-entry palette with smooth error-diffusion dithering and full alpha support (`PLTE` + `tRNS`), then finishes with OxiPNG.",
      ],
      recommendedSettings: [
        {
          useCase: "UI screenshots, icons & SaaS mockups",
          setting: "Auto Quality (78)",
          note: "Produces 60–80% smaller files while keeping crisp text and smooth shadows.",
        },
        {
          useCase: "High-precision brand logos & charts",
          setting: "Quality 90–98",
          note: "Minimizes dithering on subtle brand gradients while still stripping bloated metadata.",
        },
        {
          useCase: "Strict pixel-exact archival",
          setting: "Quality 99–100",
          note: "Skips lossy palette quantization and runs pure lossless OxiPNG optimization.",
        },
      ],
    },
    faqs: [
      {
        question: "Does PNG compression preserve transparent backgrounds?",
        answer:
          "Yes. Our perceptual quantizer computes an RGBA palette that preserves alpha transparency values, including soft semi-transparent edges and drop shadows.",
      },
      {
        question: "What happens if I upload an animated PNG (APNG)?",
        answer:
          "Animated PNGs are detected by their acTL chunk. Every frame is quantized and re-encoded with original frame delays intact, or kept untouched if the source cannot be reduced further.",
      },
      {
        question: "Is there any limit on PNG file count or file size?",
        answer:
          "No artificial limits are imposed by the app. You can compress single images or drop entire folders in batches.",
      },
      {
        question: "Why would a PNG show 0% saved?",
        answer:
          "If your PNG was already maximally compressed, re-encoding might produce an identical or slightly larger file. We never return a file larger than your original.",
      },
      {
        question: "When should I keep PNG vs. convert to WebP or AVIF?",
        answer:
          "Keep PNG when you need lossless vector-sharp UI screenshots or universal legacy tool compatibility. Convert to WebP or AVIF for web hero banners and blog illustrations to cut another 30–60%.",
      },
    ],
    relatedSlugs: ["compress-webp", "compress-avif", "compress-svg", "compress-jpeg"],
  },
  "compress-jpeg": {
    slug: "compress-jpeg",
    path: "/compress-jpeg",
    shortLabel: "Compress JPEG",
    title: "Free Online JPEG Compressor — MozJPEG Photo Optimizer",
    description:
      "Reduce JPG and JPEG file sizes using MozJPEG with automatic quality tuning, EXIF orientation baking, and metadata stripping in your browser.",
    h1: "Compress JPEG Photos With MozJPEG Quality",
    subtitle:
      "Smart auto-quality targeting (75–80), progressive Huffman coding, and automatic EXIF orientation baking before metadata removal.",
    badge: "JPG / JPEG",
    acceptedHint: "Drop JPG or JPEG photos here",
    defaultOutputFormat: "auto",
    defaultConvertFormat: "jpeg",
    howToTitle: "How to Compress JPEG Images",
    howToSteps: [
      {
        title: "Drop or paste your JPEG photos",
        detail:
          "Select single camera photos or batch-import an entire folder directly from your device.",
      },
      {
        title: "Bake orientation & encode with MozJPEG",
        detail:
          "EXIF rotation tags are applied directly to the pixels, private metadata (GPS, camera serials) is stripped, and MozJPEG optimizes quantization tables.",
      },
      {
        title: "Review & save",
        detail:
          "Verify sharpness using the interactive comparison slider and download one or all photos as a ZIP.",
      },
    ],
    technicalDetails: [
      "Uses MozJPEG trellis quantization and progressive scan ordering for sharper edges at lower bitrates.",
      "Reads EXIF Orientation (tags 1–8) and rotates pixel buffers prior to stripping EXIF headers so portrait photos never flip sideways.",
      "Auto-quality defaults to 78 and can be tuned anywhere from 10 to 100 in Settings.",
    ],
    deepDive: {
      heading: "How MozJPEG Achieves Smaller Files Than Standard JPG Exports",
      paragraphs: [
        "Standard camera exports and baseline JPEG encoders rely on uniform quantization tables and unoptimized Huffman trees, often leaving 40% to 70% of unnecessary data—plus bulky EXIF thumbnails and GPS metadata—inside every photo.",
        "MozJPEG improves compression efficiency without changing the JPEG format specification. By combining trellis quantization, perceptual quantization tables, and progressive scan passes, compressed JPEGs load faster in browsers and remain compatible with every CMS, email client, and operating system.",
      ],
      recommendedSettings: [
        {
          useCase: "Blog posts & e-commerce product galleries",
          setting: "Auto Quality (78)",
          note: "Balanced detail and fast loading on mobile connections.",
        },
        {
          useCase: "Full-screen photography portfolios",
          setting: "Quality 85–92",
          note: "Preserves fine film grain and smooth skin tones.",
        },
        {
          useCase: "4K+ camera photos for web display",
          setting: "Max Width 1600–2000px + Auto Quality",
          note: "Eliminates wasted sensor resolution for massive byte reductions.",
        },
      ],
    },
    faqs: [
      {
        question: "Will stripping EXIF metadata rotate my portrait photos?",
        answer:
          "No. Before removing EXIF headers, we read the orientation tag and bake the rotation directly into the image pixel grid.",
      },
      {
        question: "What quality setting does auto mode use for JPEG?",
        answer:
          "Auto mode starts at quality 78 on MozJPEG's perceptual scale, balancing crisp detail with substantial byte savings. You can adjust it anytime.",
      },
      {
        question: "Is GPS location data removed from compressed JPEGs?",
        answer:
          "Yes. All EXIF, XMP, and IPTC metadata blocks—including GPS coordinates and camera model tags—are stripped from the output.",
      },
      {
        question: "What is progressive JPEG and does TinyPix Free enable it?",
        answer:
          "Progressive JPEGs encode image scans so browsers display a sharp full-frame preview immediately while finer detail finishes loading. TinyPix Free enables progressive MozJPEG encoding automatically.",
      },
    ],
    relatedSlugs: ["heic-to-jpg", "compress-webp", "compress-avif", "compress-png"],
  },
  "compress-webp": {
    slug: "compress-webp",
    path: "/compress-webp",
    shortLabel: "Compress WebP",
    title: "Free Online WebP Compressor & Converter — Bulk Optimizer",
    description:
      "Compress WebP images or convert PNG/JPEG to WebP directly in your browser using libwebp. Supports alpha transparency and batch ZIP export.",
    h1: "Compress & Convert Images to WebP",
    subtitle:
      "Native libwebp encoding for lean, fast-loading web graphics with full alpha transparency support.",
    badge: "WebP",
    acceptedHint: "Drop WebP, PNG, or JPEG files here",
    defaultOutputFormat: "webp",
    defaultConvertFormat: "webp",
    howToTitle: "How to Optimize or Convert to WebP",
    howToSteps: [
      {
        title: "Select your images",
        detail:
          "Add existing WebP files to shrink them further, or drop PNG/JPEG/TIFF images to convert them to WebP.",
      },
      {
        title: "Encode with libwebp",
        detail:
          "Images are rotated to upright EXIF orientation, stripped of redundant metadata, and encoded using libwebp.",
      },
      {
        title: "Download ready-for-web WebP files",
        detail:
          "Save individual files or bundle the entire batch into a ZIP archive.",
      },
    ],
    technicalDetails: [
      "Supports both lossy WebP with alpha transparency and quality tuning.",
      "Detects animated WebP (`ANIM`/`ANMF` chunks) and preserves animation when supported by the browser decoder, or skips cleanly with a clear message.",
      "Ideal for Core Web Vitals Largest Contentful Paint (LCP) optimization.",
    ],
    deepDive: {
      heading: "Why WebP Remains the Most Practical Default for Modern Websites",
      paragraphs: [
        "Developed specifically for the web, WebP replaces both heavy 32-bit transparent PNGs and older JPEGs with a single format supported across Chrome, Safari, Firefox, Edge, iOS, and Android.",
        "Compared to equivalent-quality JPEG, lossy WebP regularly saves 25% to 35% in file size. Even bigger wins happen when replacing transparent PNG illustrations, where lossy RGB combined with an 8-bit alpha channel routinely cuts payloads by 70% or more.",
      ],
      recommendedSettings: [
        {
          useCase: "Article thumbnails & UI illustrations",
          setting: "Auto Quality (78)",
          note: "Great balance of sharp UI edges and compact byte footprint.",
        },
        {
          useCase: "Transparent product cutouts",
          setting: "Quality 80–88",
          note: "Maintains clean alpha borders around hair and product contours.",
        },
        {
          useCase: "Legacy email attachments",
          setting: "Switch output to JPEG",
          note: "Some older desktop email clients still prefer JPG over WebP.",
        },
      ],
    },
    faqs: [
      {
        question: "Can I convert PNG and JPEG files to WebP on this page?",
        answer:
          "Yes. This page defaults the output format to WebP, so any PNG, JPEG, HEIC, TIFF, or BMP you drop will be converted and compressed into WebP.",
      },
      {
        question: "What happens with animated WebP files?",
        answer:
          "Animated WebP images are checked for multi-frame chunks. Where browser frame decoding is supported, frames are re-encoded cleanly; otherwise, the file is skipped with an explanatory notice rather than losing animation silently.",
      },
      {
        question: "Does WebP keep transparent backgrounds?",
        answer:
          "Yes. WebP supports an 8-bit alpha channel alongside lossy RGB compression.",
      },
      {
        question: "How does WebP compare to AVIF?",
        answer:
          "WebP encodes much faster and enjoys slightly broader compatibility in older design tools and CMS plugins, while AVIF achieves 15–25% smaller files on photographic scenes.",
      },
    ],
    relatedSlugs: ["compress-avif", "compress-png", "compress-jpeg", "compress-gif"],
  },
  "compress-gif": {
    slug: "compress-gif",
    path: "/compress-gif",
    shortLabel: "Compress GIF",
    title: "Free Online Animated GIF Compressor — Gifsicle Optimizer",
    description:
      "Optimize and compress animated GIFs in your browser with Gifsicle. Keeps every frame, timing delay, and loop count intact.",
    h1: "Compress Animated GIFs Without Losing Motion",
    subtitle:
      "Powered by Gifsicle (`-O3` optimization + tunable lossy LZW compression) while preserving animation loops and frame timings.",
    badge: "Animated GIF",
    acceptedHint: "Drop animated or static GIF files here",
    defaultOutputFormat: "auto",
    defaultConvertFormat: "png",
    howToTitle: "How to Compress Animated GIFs",
    howToSteps: [
      {
        title: "Drop your GIF files",
        detail:
          "Add screen recordings, UI demos, or reaction GIFs via drag-and-drop or file picker.",
      },
      {
        title: "Optimize frames with Gifsicle",
        detail:
          "Gifsicle applies inter-frame transparency optimization (`-O3`) and controlled lossy LZW compression based on your quality setting.",
      },
      {
        title: "Preview & download",
        detail:
          "Inspect the compressed GIF in the live preview and download immediately.",
      },
    ],
    technicalDetails: [
      "Preserves frame delays, disposal methods, transparency index, and infinite loop metadata.",
      "Supports optional max-width/height resizing directly inside Gifsicle before optimization.",
      "Strips GIF comment blocks (`--no-comments`) to shave extra bytes.",
    ],
    deepDive: {
      heading: "How Inter-Frame Optimization Shrinks Screen-Recording GIFs",
      paragraphs: [
        "Most screen-capture apps write every animation frame as a full-canvas bitmap, repeating static backgrounds dozens of times. Gifsicle analyzes consecutive frames and replaces unchanged pixel regions with transparent rectangles, shrinking only the moving area.",
        "Pairing `-O3` structural optimization with subtle lossy LZW matching lets repeating color runs compress much tighter—typically trimming 35% to 75% off raw screen recordings while preserving smooth playback speed and loop counts.",
      ],
      recommendedSettings: [
        {
          useCase: "Product UI walkthroughs & docs",
          setting: "Auto Quality (78) + Max Width 960px",
          note: "Keeps UI text legible while avoiding oversized Retina dimensions.",
        },
        {
          useCase: "Pixel art & crisp retro sprites",
          setting: "Quality 98–100",
          note: "Uses pure lossless `-O3` optimization with zero color loss.",
        },
        {
          useCase: "Heavy social/chat clips",
          setting: "Quality 55–70",
          note: "Applies stronger lossy LZW tolerance for maximum size savings.",
        },
      ],
    },
    faqs: [
      {
        question: "Will my GIF stop animating after compression?",
        answer:
          "No. Gifsicle processes all animation frames and retains frame timings, loop settings, and frame disposal flags.",
      },
      {
        question: "How does the quality slider affect GIF compression?",
        answer:
          "Lower quality increases Gifsicle's `--lossy` factor for greater size reduction; higher quality (98–100) uses pure lossless `-O3` frame optimization.",
      },
      {
        question: "Should I use GIF or WebP/AVIF for web UI clips?",
        answer:
          "GIF is universally supported in emails and legacy apps, while WebP or short MP4 videos yield much smaller files on modern websites.",
      },
      {
        question: "Can I resize an oversized GIF during compression?",
        answer:
          "Yes. Open Settings above the dropzone and enter a Max Width or Max Height in pixels before dropping or re-running your GIF.",
      },
    ],
    relatedSlugs: ["compress-webp", "compress-png", "compress-avif", "compress-svg"],
  },
  "compress-svg": {
    slug: "compress-svg",
    path: "/compress-svg",
    shortLabel: "Compress SVG",
    title: "Free Online SVG Optimizer & Minifier — SVGO Vector Cleaner",
    description:
      "Minify SVG vector graphics in your browser using SVGO. Removes editor metadata, comments, hidden layers, and redundant path precision safely.",
    h1: "Minify & Optimize SVG Vector Files",
    subtitle:
      "Runs SVGO to strip Illustrator/Figma bloat while keeping crisp vector scaling and `viewBox` attributes intact.",
    badge: "SVG Vector",
    acceptedHint: "Drop SVG vector files here",
    defaultOutputFormat: "auto",
    defaultConvertFormat: "png",
    howToTitle: "How to Minify SVG Files",
    howToSteps: [
      {
        title: "Add SVG icons or illustrations",
        detail:
          "Drop single SVG files or an entire icon folder directly into the workspace.",
      },
      {
        title: "Run SVGO preset-default",
        detail:
          "Redundant XML declarations, editor comments, unused `<defs>`, and excessive path decimal precision are cleaned automatically.",
      },
      {
        title: "Download clean vector code",
        detail:
          "Save minified SVGs individually or download your whole icon set as a ZIP.",
      },
    ],
    technicalDetails: [
      "Preserves `viewBox` so responsive CSS sizing never breaks.",
      "Strips proprietary Inkscape, Sketch, Figma, and Illustrator metadata namespaces.",
      "Pure text/XML AST optimization — instant execution even on hundreds of icons.",
    ],
    deepDive: {
      heading: "Cleaning Vector Bloat Before Shipping Icons and Illustrations",
      paragraphs: [
        "Vector editors routinely embed XML prologs, proprietary `data-*` attributes, empty `<g>` wrappers, unused gradients in `<defs>`, and coordinates with six or more decimal places—doubling or tripling SVG markup size with zero visual benefit.",
        "Running SVGO across your icon library parses the XML syntax tree safely, collapses redundant transforms, merges compatible paths, and rounds floating-point precision while keeping your `viewBox` responsive.",
      ],
      recommendedSettings: [
        {
          useCase: "UI icon sets & inline SVG logos",
          setting: "Output: Auto (Keep SVG)",
          note: "Preserves crisp infinite scaling and CSS `currentColor` styling.",
        },
        {
          useCase: "Converting complex illustrations to raster",
          setting: "Keep Auto for vector, or export PNG/WebP",
          note: "Minified SVG stays sharpest for flat shapes and typography.",
        },
      ],
    },
    faqs: [
      {
        question: "Will SVGO break my responsive SVG sizing?",
        answer:
          "No. Our SVGO configuration explicitly preserves the `viewBox` attribute so your SVGs scale properly across CSS containers.",
      },
      {
        question: "Does SVG optimization rasterize my vector graphics?",
        answer:
          "Never. The output remains a pure scalable SVG vector file when Output Format is set to Auto.",
      },
      {
        question: "Why do design-tool SVGs shrink so much?",
        answer:
          "Tools like Illustrator and Figma embed hidden layers, verbose group transforms, and 6+ decimal places of coordinates that SVGO cleans safely.",
      },
      {
        question: "Can I optimize a whole folder of SVG icons at once?",
        answer:
          "Yes. Use the Folder button or drag an icon directory onto the dropzone, then click Download All (ZIP).",
      },
    ],
    relatedSlugs: ["compress-png", "compress-webp", "compress-avif", "compress-gif"],
  },
  "compress-avif": {
    slug: "compress-avif",
    path: "/compress-avif",
    shortLabel: "Compress AVIF",
    title: "Free Online AVIF Compressor & Converter — Next-Gen Optimizer",
    description:
      "Encode and compress AVIF images in your browser with libavif. Achieve smaller files than JPEG and WebP with high visual fidelity.",
    h1: "Compress & Convert Images to AVIF",
    subtitle:
      "Next-generation AV1-based image compression for ultra-compact web assets with transparency support.",
    badge: "AVIF",
    acceptedHint: "Drop AVIF, PNG, JPEG, or WebP files here",
    defaultOutputFormat: "avif",
    defaultConvertFormat: "webp",
    howToSteps: [
      {
        title: "Drop source images",
        detail:
          "Add AVIF files to re-optimize or PNG/JPEG/WebP photos to convert into ultra-compact AVIF.",
      },
      {
        title: "Encode locally via libavif",
        detail:
          "High-efficiency AVIF compression runs inside your browser without locking the UI.",
      },
      {
        title: "Compare & export",
        detail:
          "Check gradients and fine textures with the before/after slider before downloading.",
      },
    ],
    howToTitle: "How to Create & Compress AVIF Images",
    technicalDetails: [
      "Typically 20–50% smaller than MozJPEG at comparable perceptual quality.",
      "Supports alpha transparency and wide dynamic detail preservation.",
      "Uses balanced encoder speed settings so large batches finish promptly.",
    ],
    deepDive: {
      heading: "When AVIF Beats Both WebP and MozJPEG for Core Web Vitals",
      paragraphs: [
        "AVIF leverages AV1 intra-frame prediction, variable block sizes up to 128×128, and chroma-from-luma modeling. On smooth gradients—skies, studio backdrops, and soft UI shadows—AVIF eliminates the blocky banding that plagues JPEG at low bitrates.",
        "Because hero photography is frequently the Largest Contentful Paint (LCP) element on landing and product pages, serving AVIF via a `<picture>` element (with WebP or JPEG fallback) delivers the fastest possible mobile load times.",
      ],
      recommendedSettings: [
        {
          useCase: "Hero banners & product photography",
          setting: "Auto Quality (78)",
          note: "Maps cleanly to AVIF's perceptual range with 40–65% savings over JPEG.",
        },
        {
          useCase: "Transparent graphics & UI overlays",
          setting: "Quality 80–90",
          note: "Keeps crisp edges and smooth alpha transparency.",
        },
      ],
    },
    faqs: [
      {
        question: "Is AVIF supported across modern browsers?",
        answer:
          "Yes. Chrome, Edge, Firefox, and Safari all support AVIF rendering natively on desktop and mobile.",
      },
      {
        question: "Why does AVIF take slightly longer than JPEG or WebP?",
        answer:
          "AV1 intra-frame coding performs deeper block-partition search than JPEG, which yields much smaller files in exchange for extra CPU work.",
      },
      {
        question: "Does AVIF keep transparent backgrounds?",
        answer:
          "Yes, AVIF encodes an auxiliary alpha plane cleanly when your source image contains transparency.",
      },
      {
        question: "Can I convert existing PNG or JPG files straight to AVIF?",
        answer:
          "Yes. On this page, Output Format defaults to AVIF—so dropping any PNG, JPEG, WebP, HEIC, TIFF, or BMP converts it automatically.",
      },
    ],
    relatedSlugs: ["compress-webp", "compress-jpeg", "compress-png", "heic-to-jpg"],
  },
  "heic-to-jpg": {
    slug: "heic-to-jpg",
    path: "/heic-to-jpg",
    shortLabel: "HEIC to JPG",
    title: "Free HEIC to JPG Converter — Fast In-Browser Photo Converter",
    description:
      "Convert iPhone HEIC, TIFF, and BMP photos to compressed JPG, PNG, or WebP online with automatic EXIF orientation handling.",
    h1: "Convert HEIC, TIFF & BMP to JPG",
    subtitle:
      "Decode Apple HEIC/HEIF, multi-IFD TIFF, and BMP files inside your browser and export lean MozJPEG, PNG, or WebP images.",
    badge: "HEIC / TIFF / BMP",
    acceptedHint: "Drop HEIC, HEIF, TIFF, or BMP files here",
    defaultOutputFormat: "auto",
    defaultConvertFormat: "jpeg",
    howToTitle: "How to Convert HEIC to JPG",
    howToSteps: [
      {
        title: "Add HEIC, TIFF, or BMP files",
        detail:
          "Drag photos straight from an iPhone transfer, AirDrop folder, or scanner output.",
      },
      {
        title: "Choose JPEG, PNG, or WebP output",
        detail:
          "Defaults to MozJPEG for maximum compatibility; switch to PNG or WebP anytime in Settings.",
      },
      {
        title: "Download converted & compressed files",
        detail:
          "EXIF orientation is baked in, private GPS tags are stripped, and files download individually or as a ZIP.",
      },
    ],
    technicalDetails: [
      "Uses `libheif-js` for HEIC/HEIF decoding and `UTIF` for TIFF decoding.",
      "Automatically applies EXIF orientation so iPhone portrait photos stay upright.",
      "Exports directly through MozJPEG, OxiPNG, or WebP in one pass.",
    ],
    deepDive: {
      heading: "Solving Apple HEIC Compatibility Without Losing Photo Orientation",
      paragraphs: [
        "Modern iPhones and iPads save photos in HEIC (High Efficiency Image Container) by default. While compact on Apple devices, many web portals, Windows apps, and CMS tools reject `.heic` or `.heif` attachments.",
        "Converting and compressing in a single pass avoids double-generation quality loss. TinyPix Free decodes the HEIC frame, applies EXIF orientation (`1–8`) directly to the pixel buffer so vertical portraits never flip sideways, strips private GPS coordinates, and writes a progressive MozJPEG (or WebP/PNG).",
      ],
      recommendedSettings: [
        {
          useCase: "Sharing iPhone photos to forms, Windows & CMS",
          setting: "Export as JPEG · Auto Quality (78)",
          note: "Universal compatibility with small file sizes.",
        },
        {
          useCase: "Publishing iPhone photos on a fast website",
          setting: "Export as WebP · Max Width 1600px",
          note: "Best size-to-quality ratio for web galleries.",
        },
        {
          useCase: "Scanned documents & archival TIFFs",
          setting: "Export as PNG",
          note: "Keeps sharp text contrast without JPEG ringing artifacts.",
        },
      ],
    },
    faqs: [
      {
        question: "Can I batch-convert multiple HEIC photos at once?",
        answer:
          "Yes. Drop as many HEIC files or folders as you need and download them individually or as a single ZIP archive.",
      },
      {
        question: "Can I convert HEIC to WebP or PNG instead of JPG?",
        answer:
          "Yes. Open Settings above the dropzone and change the HEIC / TIFF / BMP Export format to JPEG, PNG, or WebP.",
      },
      {
        question: "Does this also work for TIFF and BMP files?",
        answer:
          "Yes. TIFF and BMP images are decoded locally and exported to your chosen compressed format (JPEG, PNG, or WebP).",
      },
      {
        question: "Why do converted iPhone portrait photos stay upright?",
        answer:
          "We read the embedded EXIF orientation tag before stripping metadata and rotate the pixel data into canonical upright alignment.",
      },
    ],
    relatedSlugs: ["compress-jpeg", "compress-webp", "compress-png", "compress-avif"],
  },
};

export const formatPagesList = Object.values(formatPages);
