import { FastifyPluginAsync } from 'fastify';

const databaseRoutes: FastifyPluginAsync = async (app) => {
    app.get('/database', async (request) => {
        const result = await app.db.query('SELECT NOW() AS current_time');

        return {
            connected: true,
            timestamp: result.rows[0].current_time,
        };
    });
};

export default databaseRoutes;
