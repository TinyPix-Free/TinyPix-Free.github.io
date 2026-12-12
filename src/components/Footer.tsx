import Link from "next/link";
import { Shield } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ConsentPreferencesButton } from "./ConsentManager";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800/80 dark:bg-slate-950/90">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              href="/"
              prefetch={false}
              className="flex items-center gap-2.5 text-base font-bold text-slate-900 dark:text-white"
            >
              <img
                src="/icons/icon.svg"
                alt="Tinypng Free logo"
                width={30}
                height={30}
                className="h-7 w-7 rounded-lg"
              />
              <span className="font-extrabold tracking-tight">
                <span className="text-slate-900 dark:text-white">Tinypng</span>{" "}
                <span className="bg-gradient-to-r from-emerald-500 to-sky-500 bg-clip-text text-transparent">
                  Free
                </span>
              </span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Free online image compression and format conversion powered by
              WebAssembly directly in your browser.
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Shield className="h-3.5 w-3.5" />
              Fast Browser Compression · Offline PWA
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Compressors
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link prefetch={false} href="/compress-png" className="hover:text-slate-900 dark:hover:text-white">
                  Compress PNG &amp; APNG
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/compress-jpeg" className="hover:text-slate-900 dark:hover:text-white">
                  Compress JPEG (MozJPEG)
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/compress-webp" className="hover:text-slate-900 dark:hover:text-white">
                  Compress WebP
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/compress-avif" className="hover:text-slate-900 dark:hover:text-white">
                  Compress AVIF
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Converters &amp; Vectors
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link prefetch={false} href="/compress-gif" className="hover:text-slate-900 dark:hover:text-white">
                  Compress Animated GIF
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/compress-svg" className="hover:text-slate-900 dark:hover:text-white">
                  Optimize SVG (SVGO)
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/heic-to-jpg" className="hover:text-slate-900 dark:hover:text-white">
                  HEIC / TIFF / BMP to JPG
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/blog" className="hover:text-slate-900 dark:hover:text-white">
                  Engineering Blog
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Company &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              {siteConfig.legalLinks.map((link) => (
                <li key={link.href}>
                  <Link prefetch={false} href={link.href} className="hover:text-slate-900 dark:hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <ConsentPreferencesButton />
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800/80 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {siteConfig.brandName} ({siteConfig.domain}).
            Free online image compression.
          </p>
          <p>
            Free online image compression · No accounts · No watermarks
          </p>
        </div>
      </div>
    </footer>
  );
}
