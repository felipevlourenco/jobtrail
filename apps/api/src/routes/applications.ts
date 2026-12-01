import {
    Application,
    CreateApplicationSchema,
    UpdateApplicationSchema,
} from '@jobtrail/schemas';
import { FastifyPluginAsync, FastifyReply } from 'fastify';

let applications: Application[] = [];
let nextId = 1;

type IdRoute = { Params: { id: string } };

const findIndexById = (id: string) =>
    applications.findIndex((item) => item.id === Number(id));

const notFound = (reply: FastifyReply) =>
    reply.code(404).send({ error: 'Application not found' });

const invalid = (reply: FastifyReply) =>
    reply.code(422).send({ error: 'Invalid application data' });

const applicationsRoutes: FastifyPluginAsync = async (app) => {
    app.get('/applications', async () => ({ data: applications }));

    app.get<IdRoute>('/applications/:id', async (request, reply) => {
        const application = applications[findIndexById(request.params.id)];

        return application ? { data: application } : notFound(reply);
    });

    app.post('/applications', async (request, reply) => {
        const body = CreateApplicationSchema.safeParse(request.body);

        if (!body.success) {
            return invalid(reply);
        }

        const application: Application = { id: nextId++, ...body.data };
        applications.push(application);

        return reply.code(201).send({ data: application });
    });

    app.patch<IdRoute>('/applications/:id', async (request, reply) => {
        const body = UpdateApplicationSchema.safeParse(request.body);

        if (!body.success) {
            return invalid(reply);
        }

        const index = findIndexById(request.params.id);

        if (index === -1) {
            return notFound(reply);
        }

        const updated = { ...applications[index]!, ...body.data };
        applications[index] = updated;

        return { data: updated };
    });

    app.delete<IdRoute>('/applications/:id', async (request, reply) => {
        const index = findIndexById(request.params.id);

        if (index === -1) {
            return notFound(reply);
        }

        applications.splice(index, 1);

        return reply.code(204).send();
    });
};

export default applicationsRoutes;
