import FormatLandingView from "@/components/FormatLandingView";
import { formatPages } from "@/config/formats";
import { buildFormatMetadata } from "@/lib/format-metadata";

export const metadata = buildFormatMetadata("compress-avif");

export default function CompressAvifPage() {
  return <FormatLandingView config={formatPages["compress-avif"]} />;
}
