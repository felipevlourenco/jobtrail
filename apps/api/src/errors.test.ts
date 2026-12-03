import { expect, it, vi } from 'vitest';

// Replace the real Postgres plugin with a fake db that has no users,
// so these tests need no DATABASE_URL.
vi.mock('./plugins/database.js', async () => {
    const { default: fp } = await import('fastify-plugin');

    return {
        default: fp(async (app) => {
            app.decorate('db', {
                query: {
                    users: { findFirst: async () => undefined },
                    applications: { findFirst: async () => undefined },
                },
            } as never);
        }),
    };
});

// app.ts reads these when it loads, so set them before importing it.
process.env.NODE_ENV = 'production';
process.env.LOG_LEVEL = 'silent';
const { buildApp } = await import('./app.js');

const app = buildApp();

it('returns Problem Details with a list of field errors', async () => {
    const response = await app.inject({
        method: 'POST',
        url: '/applications',
        payload: { company: '  ', role: 'Dev' },
    });

    expect(response.statusCode).toBe(422);
    expect(response.headers['content-type']).toContain(
        'application/problem+json',
    );
    expect(response.json()).toMatchObject({
        type: 'about:blank',
        status: 422,
        instance: '/applications',
        errors: [{ field: 'company' }, { field: 'userId' }],
    });
});

it('returns Problem Details when the user does not exist', async () => {
    const userId = '00000000-0000-4000-8000-000000000000';
    const response = await app.inject({
        method: 'POST',
        url: '/applications',
        payload: { company: 'Acme', role: 'Dev', userId },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
        status: 404,
        detail: `User ${userId} not found`,
    });
});

it('reports a missing body as a "body" error', async () => {
    const response = await app.inject({ method: 'POST', url: '/applications' });

    expect(response.statusCode).toBe(422);
    expect(response.json().errors).toMatchObject([{ field: 'body' }]);
});

it('returns Problem Details when the application does not exist', async () => {
    const uuid = '00000000-0000-4000-8000-000000000000';
    const response = await app.inject({ url: `/applications/${uuid}` });

    expect(response.statusCode).toBe(404);
    expect(response.headers['content-type']).toContain(
        'application/problem+json',
    );
    expect(response.json()).toMatchObject({
        status: 404,
        detail: `Application ${uuid} not found`,
        instance: `/applications/${uuid}`,
    });
});

it('returns Problem Details for an unknown route', async () => {
    const response = await app.inject({ url: '/nope' });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
        status: 404,
        detail: 'Route GET /nope not found',
    });
});

it('returns Problem Details for malformed JSON', async () => {
    const response = await app.inject({
        method: 'POST',
        url: '/applications',
        headers: { 'content-type': 'application/json' },
        payload: '{ nope',
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
        status: 400,
        title: 'Bad Request',
    });
});
