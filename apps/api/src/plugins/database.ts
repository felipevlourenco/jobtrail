import fp from 'fastify-plugin';
import { Pool } from 'pg';

export default fp(async (app) => {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
        throw new Error('DATABASE_URL environment variable is missing');
    }

    const pool = new Pool({
        connectionString,
    });

    // Verify the connection during startup.
    await pool.query('SELECT 1');

    app.decorate('db', pool);

    app.addHook('onClose', async () => {
        await pool.end();
    });
});
