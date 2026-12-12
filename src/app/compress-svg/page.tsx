import FormatLandingView from "@/components/FormatLandingView";
import { formatPages } from "@/config/formats";
import { buildFormatMetadata } from "@/lib/format-metadata";

export const metadata = buildFormatMetadata("compress-svg");

export default function CompressSvgPage() {
  return <FormatLandingView config={formatPages["compress-svg"]} />;
}
