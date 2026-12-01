import fastify from 'fastify';
import healthRoutes from './routes/health.js';

const isDevelopment = process.env.NODE_ENV !== 'production';

export function buildApp() {
    const app = fastify({
        logger: {
            level: process.env.LOG_LEVEL ?? 'info',
            formatters: {
                level: (level: string) => ({ level }),
            },
            timestamp: () => `,"timestamp":"${new Date().toISOString()}"`,
            ...(isDevelopment && {
                transport: {
                    target: 'pino-pretty',
                    options: {
                        colorize: true,
                        translateTime: 'SYS:standard',
                        ignore: 'pid,hostname',
                    },
                },
            }),
        },
    });

    app.register(healthRoutes);

    return app;
}
