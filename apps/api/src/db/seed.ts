import { Stage } from '@jobtrail/schemas';
import 'dotenv/config';
import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { applications, schema, users } from './schema.js';

const count = Number(process.argv[2] ?? process.env.DEFAULT_SEED);

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error('DATABASE_URL is not defined');
}

const pool = new Pool({ connectionString });
const db = drizzle({
    client: pool,
    schema,
});

const companies = ['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Stark'];
const roles = [
    'Frontend Engineer',
    'Backend Engineer',
    'Designer',
    'Product Manager',
];

// Skewed like a real search: most applied, some in progress, few done.
// A rare value is where an index on stage matters.
const stageFor = (i: number): Stage =>
    i % 50 === 0 ? 'done' : i % 5 === 0 ? 'in_progress' : 'applied';

// Start fresh: deleting the seed user cascades to its applications.
await db.delete(users).where(eq(users.email, 'seed@jobtrail.dev'));
const [user] = await db
    .insert(users)
    .values({ name: 'Seed', email: 'seed@jobtrail.dev', passwordHash: 'seed' })
    .returning();

const rows = Array.from({ length: count }, (_, i) => ({
    userId: user!.id,
    company: `${companies[i % companies.length]} ${i}`,
    role: roles[i % roles.length]!,
    stage: stageFor(i),
}));

// Postgres allows 65,535 parameters per query: 1,000 rows × 4 columns fits.
for (let i = 0; i < rows.length; i += 1000) {
    await db.insert(applications).values(rows.slice(i, i + 1000));
}

// Refresh planner statistics, or EXPLAIN plans against stale row counts.
await db.execute(sql`ANALYZE applications`);

console.log(`Seeded ${count} applications`);
await pool.end();
