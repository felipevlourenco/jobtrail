import { FastifyPluginAsync } from 'fastify';
import applicationsRoutes from './applications.js';
import healthRoutes from './health.js';

const routes: FastifyPluginAsync = async (app) => {
    app.register(healthRoutes);
    app.register(applicationsRoutes);
};

export default routes;
