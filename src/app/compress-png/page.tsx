import FormatLandingView from "@/components/FormatLandingView";
import { formatPages } from "@/config/formats";
import { buildFormatMetadata } from "@/lib/format-metadata";

export const metadata = buildFormatMetadata("compress-png");

export default function CompressPngPage() {
  return <FormatLandingView config={formatPages["compress-png"]} />;
}
