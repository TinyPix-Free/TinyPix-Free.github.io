import Link from "next/link";
import { ArrowRight, CheckCircle2, HelpCircle, Lock } from "lucide-react";
import CompressorTool from "@/components/CompressorTool";
import JsonLd, {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebAppSchema,
} from "@/components/JsonLd";
import { formatPages, type FormatPageConfig } from "@/config/formats";
import { siteConfig } from "@/config/site";

export default function FormatLandingView({
  config,
}: {
  config: FormatPageConfig;
}) {
  const pageUrl = `${siteConfig.siteUrl}${config.path}`;
  const related = config.relatedSlugs
    .map((slug) => formatPages[slug])
    .filter(Boolean);

  return (
    <>
      <JsonLd
        data={[
          buildWebAppSchema({
            name: `${siteConfig.brandName} — ${config.shortLabel}`,
            url: pageUrl,
            description: config.description,
          }),
          buildBreadcrumbSchema([
            { name: "Home", url: siteConfig.siteUrl },
            { name: config.shortLabel, url: pageUrl },
          ]),
          buildFaqSchema(config.faqs),
        ]}
      />

      {/* Above-the-fold Hero + Tool */}
      <div className="mb-6">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link
            href="/"
            prefetch={false}
            className="hover:text-slate-900 dark:hover:text-white"
          >
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-800 dark:text-slate-200">
            {config.shortLabel}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            <Lock className="h-3 w-3" />
            {config.badge} · In-Browser
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {config.h1}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
          {config.subtitle}
        </p>
      </div>

      <CompressorTool
        defaultOutputFormat={config.defaultOutputFormat}
        defaultConvertFormat={config.defaultConvertFormat}
        acceptedHint={config.acceptedHint}
      />

      {/* How-To Section */}
      <section className="mt-14">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
          {config.howToTitle}
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {config.howToSteps.map((step, i) => (
            <div
              key={step.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {i + 1}
              </span>
              <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Deep-Dive Editorial Guide & Recommended Presets */}
      <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {config.deepDive.heading}
        </h2>
        <div className="mt-3 space-y-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
          {config.deepDive.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
          Recommended Settings by Use Case
        </h3>
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
                <th className="px-4 py-2.5">Use Case</th>
                <th className="px-4 py-2.5">Suggested Setting</th>
                <th className="px-4 py-2.5">Why It Works</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/70">
              {config.deepDive.recommendedSettings.map((row) => (
                <tr key={row.useCase}>
                  <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                    {row.useCase}
                  </td>
                  <td className="px-4 py-2.5 text-emerald-700 dark:text-emerald-400">
                    {row.setting}
                  </td>
                  <td className="px-4 py-2.5">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Technical Highlights */}
      <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/40">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Engine Behavior &amp; Safeguards
        </h2>
        <ul className="mt-4 space-y-2.5">
          {config.technicalDetails.map((detail) => (
            <li
              key={detail}
              className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ Accordion */}
      <section className="mt-12">
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
          <HelpCircle className="h-5 w-5 text-sky-600 dark:text-sky-400" />
          Frequently Asked Questions
        </h2>
        <div className="mt-4 space-y-3">
          {config.faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm open:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:open:border-slate-700"
            >
              <summary className="cursor-pointer list-none font-medium text-slate-900 marker:hidden dark:text-slate-100">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm sm:text-base">{faq.question}</span>
                  <span className="text-slate-400 transition group-open:rotate-45">
                    +
                  </span>
                </div>
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Internal Links to Related Tools */}
      <section className="mt-12">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Related Browser Compressors &amp; Converters
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((rel) => (
            <Link
              key={rel.slug}
              href={rel.path}
              prefetch={false}
              className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-500/40 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-900"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                  {rel.badge}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {rel.shortLabel}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-500 dark:text-slate-500 dark:group-hover:text-emerald-400" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
