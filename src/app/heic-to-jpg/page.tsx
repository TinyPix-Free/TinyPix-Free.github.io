import FormatLandingView from "@/components/FormatLandingView";
import { formatPages } from "@/config/formats";
import { buildFormatMetadata } from "@/lib/format-metadata";

export const metadata = buildFormatMetadata("heic-to-jpg");

export default function HeicToJpgPage() {
  return <FormatLandingView config={formatPages["heic-to-jpg"]} />;
}
