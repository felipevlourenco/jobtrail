import { parentPort, workerData } from 'node:worker_threads';

const duration = workerData as number;
const start = Date.now();

while (Date.now() - start < duration) {
    // Intentionally block this worker thread
}

parentPort?.postMessage({
    message: `Worker finished blocking for ${duration} seconds`,
});
