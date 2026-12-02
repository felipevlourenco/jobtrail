import { expect, it } from 'vitest';

// app.ts reads these when it loads, so set them before importing it.
process.env.NODE_ENV = 'production';
process.env.LOG_LEVEL = 'silent';
const { buildApp } = await import('./app.js');

const app = buildApp();

it('returns Problem Details with a list of field errors', async () => {
    const response = await app.inject({
        method: 'POST',
        url: '/applications',
        payload: { company: '  ', role: 'Dev', stage: 'nope' },
    });

    expect(response.statusCode).toBe(422);
    expect(response.headers['content-type']).toContain(
        'application/problem+json',
    );
    expect(response.json()).toMatchObject({
        type: 'about:blank',
        status: 422,
        instance: '/applications',
        errors: [{ field: 'company' }, { field: 'stage' }],
    });
});

it('reports a missing body as a "body" error', async () => {
    const response = await app.inject({ method: 'POST', url: '/applications' });

    expect(response.statusCode).toBe(422);
    expect(response.json().errors).toMatchObject([{ field: 'body' }]);
});

it('returns Problem Details when the application does not exist', async () => {
    const response = await app.inject({ url: '/applications/999' });

    expect(response.statusCode).toBe(404);
    expect(response.headers['content-type']).toContain(
        'application/problem+json',
    );
    expect(response.json()).toMatchObject({
        status: 404,
        detail: 'Application 999 not found',
        instance: '/applications/999',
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
    expect(response.json()).toMatchObject({ status: 400, title: 'Bad Request' });
});
