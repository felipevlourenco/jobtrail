import { FastifyPluginAsync, FastifyRequest } from 'fastify';
import { runBlockWorker } from '../workers/run-block-worker.js';

const healthRoutes: FastifyPluginAsync = async (app) => {
    app.get('/health', async (request: FastifyRequest) => {
        request.log.info('Health endpoint called');

        return {
            state: 'ok',
            timestamp: new Date().toISOString(),
        };
    }).get('/block', async () => {
        // const promise = new Promise((resolve) => setTimeout(resolve, 5000));
        // await promise.then(() => null);

        // const start = Date.now();

        // while (Date.now() - start < 5000) {
        //     // Intentionally block the event loop
        // }

        // return { message: 'Blocked for 5 seconds' };
        return runBlockWorker(5000);
    });
};

export default healthRoutes;
