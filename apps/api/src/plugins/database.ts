import { drizzle } from 'drizzle-orm/node-postgres';
import fp from 'fastify-plugin';
import { Pool } from 'pg';
import { schema } from '../db/schema.js';

export default fp(async (app) => {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
        throw new Error('DATABASE_URL is not defined');
    }

    const pool = new Pool({ connectionString });

    // Verify the connection during startup.
    await pool.query('SELECT 1');

    const db = drizzle({
        client: pool,
        schema,
    });

    app.decorate('db', db);

    app.addHook('onClose', async () => {
        await pool.end();
    });
});
