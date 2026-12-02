import { CreateApplicationSchema } from '@jobtrail/schemas';
import { eq } from 'drizzle-orm';
import { FastifyPluginAsync } from 'fastify';
import { applications, users } from './../db/schema.js';

// const applications: Application[] = [];

type IdRoute = { Params: { id: string } };

// const findIndexOrThrow = (id: string) => {
//     const index = applications.findIndex((item) => item.id === Number(id));

//     if (index === -1) {
//         throw new HttpError(404, `Application ${id} not found`);
//     }

//     return index;
// };

const applicationsRoutes: FastifyPluginAsync = async (app) => {
    // app.get('/', async () => ({ data: applications }));

    // app.get<IdRoute>('/:id', async (request) => ({
    //     data: applications[findIndexOrThrow(request.params.id)],
    // }));

    app.post('/', async (request, reply) => {
        const body = CreateApplicationSchema.parse(request.body);

        try {
            const user = await app.db.query.users.findFirst({
                where: eq(users.id, body.userId),
            });

            if (!user) {
                return reply.code(404).send({
                    error: 'Not Found',
                    message: `User ${body.userId} not found`,
                });
            }

            const [application] = await app.db
                .insert(applications)
                .values({
                    company: body.company,
                    role: body.role,
                    userId: user.id,
                })
                .returning({
                    id: applications.id,
                    company: applications.company,
                    role: applications.role,
                    stage: applications.stage,
                    userId: applications.userId,
                });
            return reply.code(201).send({ data: application });
        } catch (error) {
            request.log.error(error, 'Failed to create user');

            return reply.code(500).send({
                error: 'Internal Server Error',
                message: 'Could not create user',
            });
        }
    });

    // app.patch<IdRoute>('/:id', async (request) => {
    //     const body = UpdateApplicationSchema.parse(request.body);
    //     const index = findIndexOrThrow(request.params.id);

    //     const updated = { ...applications[index]!, ...body };
    //     applications[index] = updated;

    //     return { data: updated };
    // });

    // app.delete<IdRoute>('/:id', async (request, reply) => {
    //     applications.splice(findIndexOrThrow(request.params.id), 1);

    //     return reply.code(204).send();
    // });
};

export default applicationsRoutes;
