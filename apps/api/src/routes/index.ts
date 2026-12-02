import { FastifyPluginAsync } from 'fastify';
import applicationsRoutes from './applications.js';
import databaseRoutes from './database.js';
import healthRoutes from './health.js';

const routes: FastifyPluginAsync = async (app) => {
    app.register(healthRoutes);
    app.register(applicationsRoutes);
    app.register(databaseRoutes);
};

export default routes;
