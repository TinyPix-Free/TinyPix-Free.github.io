export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 100 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

export function formatSavingsPercent(original: number, compressed: number): string {
  if (original <= 0) return "0%";
  const pct = ((original - compressed) / original) * 100;
  if (pct <= 0) return "0%";
  return `${pct >= 10 ? pct.toFixed(0) : pct.toFixed(1)}%`;
}

export function buildOutputFilename(originalName: string, newExt: string): string {
  const dotIdx = originalName.lastIndexOf(".");
  const base = dotIdx > 0 ? originalName.slice(0, dotIdx) : originalName;
  return `${base}.${newExt}`;
}
