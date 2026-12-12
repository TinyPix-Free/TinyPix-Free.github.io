import { compressImageBuffer } from "@/lib/compression/compress-core";
import type {
  CompressionWorkerRequest,
  WorkerOutgoingMessage,
} from "@/lib/compression/types";

function isOomError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    err instanceof RangeError ||
    /out of memory|memory access out of bounds|allocation|oom|cannot enlarge memory/i.test(
      msg
    )
  );
}

self.addEventListener(
  "message",
  async (event: MessageEvent<CompressionWorkerRequest>) => {
    const { id, fileName, fileType, buffer, options } = event.data;
    const post = (msg: WorkerOutgoingMessage, transfer?: Transferable[]) => {
      if (transfer && transfer.length > 0) {
        self.postMessage(msg, transfer);
      } else {
        self.postMessage(msg);
      }
    };

    try {
      const result = await compressImageBuffer(
        buffer,
        fileName,
        fileType,
        options,
        (progress, stage) => {
          post({ type: "progress", id, progress, stage });
        }
      );

      post({ type: "result", id, result }, [result.buffer]);
    } catch (err) {
      const oom = isOomError(err);
      const message = oom
        ? `Browser memory limit reached while processing "${fileName}". Try a smaller resize or close unused tabs.`
        : err instanceof Error
          ? err.message
          : "Compression failed unexpectedly.";
      post({ type: "error", id, error: message, isOom: oom });
    }
  }
);
