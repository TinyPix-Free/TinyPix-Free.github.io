import { zip } from "fflate";
import type { QueueItem } from "./compression/types";

export async function createBatchZip(items: QueueItem[]): Promise<Blob> {
  const completed = items.filter(
    (item) => item.status === "done" && item.compressedBlob && item.compressedName
  );
  if (completed.length === 0) {
    throw new Error("No compressed images available to archive.");
  }

  const usedNames = new Map<string, number>();
  const entries: Record<string, Uint8Array> = {};

  for (const item of completed) {
    const rawName = item.compressedName!;
    const count = usedNames.get(rawName) ?? 0;
    usedNames.set(rawName, count + 1);

    let finalName = rawName;
    if (count > 0) {
      const dot = rawName.lastIndexOf(".");
      finalName =
        dot > 0
          ? `${rawName.slice(0, dot)}-${count + 1}${rawName.slice(dot)}`
          : `${rawName}-${count + 1}`;
    }

    const buf = await item.compressedBlob!.arrayBuffer();
    entries[finalName] = new Uint8Array(buf);
  }

  const zippedBytes = await new Promise<Uint8Array>((resolve, reject) => {
    zip(entries, { level: 0 }, (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });

  return new Blob([zippedBytes.slice().buffer], { type: "application/zip" });
}
