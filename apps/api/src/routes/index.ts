import { FastifyPluginAsync } from 'fastify';
import applicationsRoutes from './applications.js';
import healthRoutes from './health.js';
import usersRoutes from './users.js';

const routes: FastifyPluginAsync = async (app) => {
    app.register(healthRoutes);
    app.register(applicationsRoutes, {
        prefix: 'applications',
    });
    app.register(usersRoutes, {
        prefix: 'users',
    });
};

export default routes;
