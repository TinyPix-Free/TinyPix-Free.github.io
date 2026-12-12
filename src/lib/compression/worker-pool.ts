import type {
  CompressionOptions,
  CompressionResult,
  CompressionWorkerRequest,
  WorkerOutgoingMessage,
} from "./types";

interface PendingJob {
  id: string;
  file: File;
  options: CompressionOptions;
  onProgress: (progress: number, stage: string) => void;
  resolve: (res: CompressionResult) => void;
  reject: (err: Error) => void;
}

interface PoolWorker {
  worker: Worker;
  busy: boolean;
  currentJob: PendingJob | null;
}

export class CompressionWorkerPool {
  private workers: PoolWorker[] = [];
  private queue: PendingJob[] = [];
  private maxWorkers: number;
  private disposed = false;

  constructor(maxWorkers?: number) {
    const hw =
      typeof navigator !== "undefined" && navigator.hardwareConcurrency
        ? navigator.hardwareConcurrency
        : 2;
    this.maxWorkers = maxWorkers ?? Math.max(1, Math.min(hw, 4));
  }

  private spawnWorker(): PoolWorker {
    const worker = new Worker(
      new URL("../../workers/compression.worker.ts", import.meta.url),
      { type: "module" }
    );

    const slot: PoolWorker = {
      worker,
      busy: false,
      currentJob: null,
    };

    worker.addEventListener(
      "message",
      (event: MessageEvent<WorkerOutgoingMessage>) => {
        const msg = event.data;
        const job = slot.currentJob;
        if (!job || msg.id !== job.id) return;

        if (msg.type === "progress") {
          job.onProgress(msg.progress, msg.stage);
          return;
        }

        slot.currentJob = null;
        slot.busy = false;

        if (msg.type === "result") {
          job.resolve(msg.result);
        } else {
          if (msg.isOom) {
            // Recycle worker after OOM so linear WASM memory is released cleanly
            this.recycleWorker(slot);
          }
          job.reject(new Error(msg.error));
        }

        this.pump();
      }
    );

    worker.addEventListener("error", (event) => {
      const job = slot.currentJob;
      slot.currentJob = null;
      slot.busy = false;
      this.recycleWorker(slot);
      if (job) {
        job.reject(
          new Error(
            event.message ||
              `Worker crashed (possible out-of-memory) while processing "${job.file.name}".`
          )
        );
      }
      this.pump();
    });

    return slot;
  }

  private recycleWorker(slot: PoolWorker) {
    try {
      slot.worker.terminate();
    } catch {
      // ignore
    }
    const idx = this.workers.indexOf(slot);
    if (idx !== -1) {
      this.workers.splice(idx, 1);
    }
  }

  private getFreeWorker(): PoolWorker | null {
    for (const w of this.workers) {
      if (!w.busy) return w;
    }
    if (this.workers.length < this.maxWorkers) {
      const created = this.spawnWorker();
      this.workers.push(created);
      return created;
    }
    return null;
  }

  private async pump() {
    if (this.disposed) return;
    while (this.queue.length > 0) {
      const slot = this.getFreeWorker();
      if (!slot) break;
      const job = this.queue.shift()!;
      slot.busy = true;
      slot.currentJob = job;

      try {
        job.onProgress(2, "Reading file");
        const buffer = await job.file.arrayBuffer();
        if (this.disposed) {
          slot.busy = false;
          slot.currentJob = null;
          job.reject(new Error("Compression cancelled"));
          return;
        }
        const request: CompressionWorkerRequest = {
          id: job.id,
          fileName: job.file.name,
          fileType: job.file.type,
          buffer,
          options: job.options,
        };
        slot.worker.postMessage(request, [buffer]);
      } catch (err) {
        slot.busy = false;
        slot.currentJob = null;
        job.reject(
          err instanceof Error
            ? err
            : new Error(`Failed to read "${job.file.name}"`)
        );
        void this.pump();
      }
    }
  }

  enqueue(
    id: string,
    file: File,
    options: CompressionOptions,
    onProgress: (progress: number, stage: string) => void
  ): Promise<CompressionResult> {
    if (this.disposed) {
      return Promise.reject(new Error("Worker pool is disposed"));
    }
    return new Promise((resolve, reject) => {
      this.queue.push({ id, file, options, onProgress, resolve, reject });
      void this.pump();
    });
  }

  dispose() {
    this.disposed = true;
    this.queue = [];
    for (const w of this.workers) {
      try {
        w.worker.terminate();
      } catch {
        // ignore
      }
    }
    this.workers = [];
  }
}
