import { Worker } from 'node:worker_threads';

export function runBlockWorker(duration: number) {
    const isTypescript = import.meta.url.endsWith('.ts');

    const workerFile = isTypescript ? './block.worker.ts' : './block.worker.js';

    return new Promise((resolve, reject) => {
        const worker = new Worker(new URL(workerFile, import.meta.url), {
            workerData: duration,
            ...(isTypescript && {
                execArgv: ['--import', 'tsx'],
            }),
        });

        worker.once('message', resolve);
        worker.once('error', reject);

        worker.once('exit', (code) => {
            if (code !== 0) {
                reject(new Error(`Worker stopped with exit code ${code}`));
            }
        });
    });
}
