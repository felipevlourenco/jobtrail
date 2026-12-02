import fastify from 'fastify';
import { errorHandler, notFoundHandler } from './errors.js';
import databasePlugin from './plugins/database.js';
import routes from './routes/index.js';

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

    app.setErrorHandler(errorHandler);
    app.setNotFoundHandler(notFoundHandler);
    app.register(databasePlugin);
    app.register(routes);

    return app;
}
