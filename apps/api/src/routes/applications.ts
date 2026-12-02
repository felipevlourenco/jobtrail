import {
    Application,
    CreateApplicationSchema,
    UpdateApplicationSchema,
} from '@jobtrail/schemas';
import { FastifyPluginAsync } from 'fastify';
import { HttpError } from '../errors.js';

const applications: Application[] = [];
let nextId = 1;

type IdRoute = { Params: { id: string } };

const findIndexOrThrow = (id: string) => {
    const index = applications.findIndex((item) => item.id === Number(id));

    if (index === -1) {
        throw new HttpError(404, `Application ${id} not found`);
    }

    return index;
};

const applicationsRoutes: FastifyPluginAsync = async (app) => {
    app.get('/applications', async () => ({ data: applications }));

    app.get<IdRoute>('/applications/:id', async (request) => ({
        data: applications[findIndexOrThrow(request.params.id)],
    }));

    app.post('/applications', async (request, reply) => {
        const body = CreateApplicationSchema.parse(request.body);

        const application: Application = { id: nextId++, ...body };
        applications.push(application);

        return reply.code(201).send({ data: application });
    });

    app.patch<IdRoute>('/applications/:id', async (request) => {
        const body = UpdateApplicationSchema.parse(request.body);
        const index = findIndexOrThrow(request.params.id);

        const updated = { ...applications[index]!, ...body };
        applications[index] = updated;

        return { data: updated };
    });

    app.delete<IdRoute>('/applications/:id', async (request, reply) => {
        applications.splice(findIndexOrThrow(request.params.id), 1);

        return reply.code(204).send();
    });
};

export default applicationsRoutes;
