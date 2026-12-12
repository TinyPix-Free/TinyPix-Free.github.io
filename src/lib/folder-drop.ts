interface WebkitEntry {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  file: (cb: (file: File) => void, err?: (e: DOMException) => void) => void;
  createReader: () => {
    readEntries: (
      cb: (entries: WebkitEntry[]) => void,
      err?: (e: DOMException) => void
    ) => void;
  };
}

async function readAllDirectoryEntries(entry: WebkitEntry): Promise<WebkitEntry[]> {
  const reader = entry.createReader();
  const entries: WebkitEntry[] = [];
  while (true) {
    const batch = await new Promise<WebkitEntry[]>((resolve, reject) => {
      reader.readEntries(resolve, reject);
    });
    if (batch.length === 0) break;
    entries.push(...batch);
  }
  return entries;
}

async function collectEntryFiles(entry: WebkitEntry, out: File[]): Promise<void> {
  if (entry.isFile) {
    const file = await new Promise<File>((resolve, reject) => {
      entry.file(resolve, reject);
    });
    out.push(file);
    return;
  }
  if (entry.isDirectory) {
    const children = await readAllDirectoryEntries(entry);
    for (const child of children) {
      await collectEntryFiles(child, out);
    }
  }
}

export async function extractDroppedFiles(dataTransfer: DataTransfer): Promise<File[]> {
  const items = Array.from(dataTransfer.items ?? []);
  const entries = items
    .map((item) =>
      typeof item.webkitGetAsEntry === "function"
        ? (item.webkitGetAsEntry() as unknown as WebkitEntry | null)
        : null
    )
    .filter((entry): entry is WebkitEntry => entry !== null);

  if (entries.length > 0) {
    const files: File[] = [];
    for (const entry of entries) {
      await collectEntryFiles(entry, files);
    }
    if (files.length > 0) return files;
  }

  return Array.from(dataTransfer.files ?? []);
}
