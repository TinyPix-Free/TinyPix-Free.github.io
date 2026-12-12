import FormatLandingView from "@/components/FormatLandingView";
import { formatPages } from "@/config/formats";
import { buildFormatMetadata } from "@/lib/format-metadata";

export const metadata = buildFormatMetadata("compress-gif");

export default function CompressGifPage() {
  return <FormatLandingView config={formatPages["compress-gif"]} />;
}
