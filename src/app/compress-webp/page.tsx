import FormatLandingView from "@/components/FormatLandingView";
import { formatPages } from "@/config/formats";
import { buildFormatMetadata } from "@/lib/format-metadata";

export const metadata = buildFormatMetadata("compress-webp");

export default function CompressWebpPage() {
  return <FormatLandingView config={formatPages["compress-webp"]} />;
}
