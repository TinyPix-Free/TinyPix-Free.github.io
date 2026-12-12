import FormatLandingView from "@/components/FormatLandingView";
import { formatPages } from "@/config/formats";
import { buildFormatMetadata } from "@/lib/format-metadata";

export const metadata = buildFormatMetadata("compress-jpeg");

export default function CompressJpegPage() {
  return <FormatLandingView config={formatPages["compress-jpeg"]} />;
}
