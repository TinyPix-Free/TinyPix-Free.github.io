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
  faqs: { question: string; answer: string }[];
  relatedSlugs: string[];
}

export const formatPages: Record<string, FormatPageConfig> = {
  "compress-png": {
    slug: "compress-png",
    path: "/compress-png",
    shortLabel: "Compress PNG",
    title: "Free Online PNG Compressor — Lossy Quantization & OxiPNG in Browser",
    description:
      "Shrink PNG and APNG files up to 70–80% using libimagequant-style palette quantization and OxiPNG WebAssembly directly in your browser. Preserves alpha transparency.",
    h1: "Compress PNG Images Without Losing Transparency",
    subtitle:
      "Perceptual palette quantization paired with OxiPNG lossless recompression — running 100% inside your browser via WebAssembly.",
    badge: "PNG & APNG",
    acceptedHint: "Drop PNG or animated APNG files here",
    defaultOutputFormat: "auto",
    defaultConvertFormat: "png",
    howToTitle: "How to Compress PNG Files Locally",
    howToSteps: [
      {
        title: "Add your PNG or APNG files",
        detail:
          "Drag and drop individual images, paste from your clipboard, or upload an entire project folder with no file limits.",
      },
      {
        title: "Quantize & optimize in WebAssembly",
        detail:
          "Each PNG undergoes perceptual color quantization preserving smooth alpha channels, followed by OxiPNG chunk stripping and DEFLATE optimization.",
      },
      {
        title: "Inspect & download",
        detail:
          "Compare pixels with the before/after slider, download files individually, or export the entire batch as a single ZIP archive.",
      },
    ],
    technicalDetails: [
      "Converts bloated 24/32-bit RGBA PNGs into indexed palette PNGs when visually indistinguishable.",
      "Preserves full 8-bit alpha transparency and animated APNG frame timings.",
      "Strips non-essential metadata chunks (tEXt, zTXt, iTXt, eXIf) while keeping sRGB color accuracy.",
    ],
    faqs: [
      {
        question: "Does PNG compression preserve transparent backgrounds?",
        answer:
          "Yes. Our perceptual quantizer computes an RGBA palette that preserves alpha transparency values, including soft semi-transparent edges and drop shadows.",
      },
      {
        question: "What happens if I upload an animated PNG (APNG)?",
        answer:
          "Animated PNGs are detected by their acTL chunk. Every frame is quantized and re-encoded with original frame delays intact, or skipped safely if the source cannot be reduced further.",
      },
      {
        question: "Are my PNG files uploaded to a server?",
        answer:
          "Never. All WebAssembly codecs run inside Web Workers on your own device. Even offline, the app keeps compressing.",
      },
      {
        question: "Why would a PNG show 0% saved?",
        answer:
          "If your PNG was already maximally compressed, re-encoding might produce an identical or slightly larger file. We never return a file larger than your original.",
      },
    ],
    relatedSlugs: ["compress-webp", "compress-avif", "compress-svg", "compress-jpeg"],
  },
  "compress-jpeg": {
    slug: "compress-jpeg",
    path: "/compress-jpeg",
    shortLabel: "Compress JPEG",
    title: "Free Online JPEG Compressor — MozJPEG WebAssembly Optimizer",
    description:
      "Reduce JPG and JPEG file sizes using MozJPEG WebAssembly with automatic quality tuning, EXIF orientation baking, and metadata stripping in your browser.",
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
      "Auto-quality defaults to 78 and can be tuned anywhere from 10 to 100 in Optional Settings.",
    ],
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
    ],
    relatedSlugs: ["heic-to-jpg", "compress-webp", "compress-avif", "compress-png"],
  },
  "compress-webp": {
    slug: "compress-webp",
    path: "/compress-webp",
    shortLabel: "Compress WebP",
    title: "Free Online WebP Compressor & Converter — Client-Side WASM",
    description:
      "Compress WebP images or convert PNG/JPEG to WebP directly in your browser using libwebp WebAssembly. Supports alpha transparency with zero uploads.",
    h1: "Compress & Convert Images to WebP",
    subtitle:
      "Native libwebp WebAssembly encoding for lean, fast-loading web graphics with full alpha transparency support.",
    badge: "WebP",
    acceptedHint: "Drop WebP, PNG, or JPEG files here",
    defaultOutputFormat: "webp",
    defaultConvertFormat: "webp",
    howToTitle: "How to Optimize or Convert to WebP",
    howToSteps: [
      {
        title: "Select your images",
        detail:
          "Upload existing WebP files to shrink them further, or drop PNG/JPEG/TIFF images to convert them to WebP.",
      },
      {
        title: "Encode with libwebp WASM",
        detail:
          "Our worker pool lazy-loads the WebP WebAssembly encoder and applies EXIF rotation and metadata cleanup.",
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
    ],
    relatedSlugs: ["compress-avif", "compress-png", "compress-jpeg", "compress-gif"],
  },
  "compress-gif": {
    slug: "compress-gif",
    path: "/compress-gif",
    shortLabel: "Compress GIF",
    title: "Free Online Animated GIF Compressor — Gifsicle WebAssembly",
    description:
      "Optimize and compress animated GIFs in your browser with Gifsicle WebAssembly. Keeps every frame, timing delay, and loop count intact with zero server uploads.",
    h1: "Compress Animated GIFs Without Losing Motion",
    subtitle:
      "Powered by Gifsicle compiled to WebAssembly (`-O3` optimization + tunable lossy LZW compression) while preserving animation loops.",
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
        title: "Optimize frames with Gifsicle WASM",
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
    faqs: [
      {
        question: "Will my GIF stop animating after compression?",
        answer:
          "No. Gifsicle processes all animation frames and retains frame timings, loop settings, and frame disposal flags.",
      },
      {
        question: "How does the quality slider affect GIF compression?",
        answer:
          "Lower quality increases Gifsicle's `--lossy` factor for greater size reduction; higher quality (90–100) uses pure lossless `-O3` frame optimization.",
      },
      {
        question: "Should I use GIF or WebP/AVIF for web UI clips?",
        answer:
          "GIF is universally supported in emails and legacy apps, while WebP or short MP4 videos yield much smaller files on modern websites.",
      },
    ],
    relatedSlugs: ["compress-webp", "compress-png", "compress-avif", "compress-svg"],
  },
  "compress-svg": {
    slug: "compress-svg",
    path: "/compress-svg",
    shortLabel: "Compress SVG",
    title: "Free Online SVG Optimizer & Minifier — Browser SVGO",
    description:
      "Minify SVG vector graphics in your browser using SVGO. Removes editor metadata, comments, hidden layers, and redundant path precision safely.",
    h1: "Minify & Optimize SVG Vector Files",
    subtitle:
      "Runs SVGO inside a background Web Worker to strip Illustrator/Figma bloat while keeping crisp scaling and `viewBox` attributes intact.",
    badge: "SVG Vector",
    acceptedHint: "Drop SVG vector files here",
    defaultOutputFormat: "auto",
    defaultConvertFormat: "png",
    howToTitle: "How to Minify SVG Files",
    howToSteps: [
      {
        title: "Add SVG icons or illustrations",
        detail:
          "Drop single SVG files or an entire icon folder directly into the browser workspace.",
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
      "Pure text/XML AST optimization in Web Worker — instant execution even on hundreds of icons.",
    ],
    faqs: [
      {
        question: "Will SVGO break my responsive SVG sizing?",
        answer:
          "No. Our SVGO configuration explicitly preserves the `viewBox` attribute so your SVGs scale properly across CSS containers.",
      },
      {
        question: "Does SVG optimization rasterize my vector graphics?",
        answer:
          "Never. The output remains a pure scalable SVG vector file unless you explicitly choose a raster output format.",
      },
      {
        question: "Why do design-tool SVGs shrink so much?",
        answer:
          "Tools like Illustrator and Figma embed hidden layers, verbose group transforms, and 6+ decimal places of coordinates that SVGO cleans safely.",
      },
    ],
    relatedSlugs: ["compress-png", "compress-webp", "compress-avif", "compress-gif"],
  },
  "compress-avif": {
    slug: "compress-avif",
    path: "/compress-avif",
    shortLabel: "Compress AVIF",
    title: "Free Online AVIF Compressor & Converter — Client-Side WASM",
    description:
      "Encode and compress AVIF images in your browser with libavif WebAssembly. Achieve smaller files than JPEG and WebP with high visual fidelity.",
    h1: "Compress & Convert Images to AVIF",
    subtitle:
      "Next-generation AV1-based image compression running locally in single-threaded WebAssembly — no uploads or API queues.",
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
        title: "Encode locally via libavif WASM",
        detail:
          "Single-threaded AVIF WebAssembly runs in your worker pool without locking the browser UI.",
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
      "Uses balanced encoder speed settings so large batches finish promptly in single-threaded WASM.",
    ],
    faqs: [
      {
        question: "Is AVIF supported across modern browsers?",
        answer:
          "Yes. Chrome, Edge, Firefox, and Safari all support AVIF rendering natively on desktop and mobile.",
      },
      {
        question: "Why does AVIF take slightly longer than JPEG or WebP?",
        answer:
          "AV1 intra-frame coding performs deeper block-partition search than JPEG, which yields much smaller files in exchange for extra CPU work inside the Web Worker.",
      },
      {
        question: "Does AVIF keep transparent backgrounds?",
        answer:
          "Yes, AVIF encodes an auxiliary alpha plane cleanly when your source image contains transparency.",
      },
    ],
    relatedSlugs: ["compress-webp", "compress-jpeg", "compress-png", "heic-to-jpg"],
  },
  "heic-to-jpg": {
    slug: "heic-to-jpg",
    path: "/heic-to-jpg",
    shortLabel: "HEIC to JPG",
    title: "Free HEIC to JPG Converter — Private In-Browser Conversion",
    description:
      "Convert iPhone HEIC, TIFF, and BMP photos to compressed JPG, PNG, or WebP locally in your browser using libheif WebAssembly. Never uploads your photos.",
    h1: "Convert HEIC, TIFF & BMP to JPG Privately",
    subtitle:
      "Decode Apple HEIC/HEIF, multi-IFD TIFF, and BMP files inside your browser with WebAssembly and export lean MozJPEG, PNG, or WebP images.",
    badge: "HEIC / TIFF / BMP",
    acceptedHint: "Drop HEIC, HEIF, TIFF, or BMP files here",
    defaultOutputFormat: "auto",
    defaultConvertFormat: "jpeg",
    howToTitle: "How to Convert HEIC to JPG Offline",
    howToSteps: [
      {
        title: "Add HEIC, TIFF, or BMP files",
        detail:
          "Drag photos straight from an iPhone transfer, AirDrop folder, or scanner output.",
      },
      {
        title: "Choose JPEG, PNG, or WebP output",
        detail:
          "Defaults to MozJPEG for maximum compatibility; switch to PNG or WebP anytime in Optional Settings.",
      },
      {
        title: "Download converted & compressed files",
        detail:
          "EXIF orientation is baked in, private GPS tags are stripped, and files download individually or as a ZIP.",
      },
    ],
    technicalDetails: [
      "Uses `libheif-js` WebAssembly for HEIC/HEIF decoding and `UTIF` for TIFF decoding.",
      "Automatically applies EXIF orientation so iPhone portrait photos stay upright.",
      "Exports directly through MozJPEG, OxiPNG, or WebP in one pass with zero server storage.",
    ],
    faqs: [
      {
        question: "Are my iPhone HEIC photos uploaded anywhere to convert?",
        answer:
          "No. Decoding HEIC via libheif and re-encoding to JPG happens entirely inside your browser's memory.",
      },
      {
        question: "Can I convert HEIC to WebP or PNG instead of JPG?",
        answer:
          "Yes. Open Optional Settings above the dropzone and change the output format to JPEG, PNG, or WebP.",
      },
      {
        question: "Does this also work for TIFF and BMP files?",
        answer:
          "Yes. TIFF and BMP images are decoded locally and exported to your chosen compressed format (JPEG, PNG, or WebP).",
      },
    ],
    relatedSlugs: ["compress-jpeg", "compress-webp", "compress-png", "compress-avif"],
  },
};

export const formatPagesList = Object.values(formatPages);
