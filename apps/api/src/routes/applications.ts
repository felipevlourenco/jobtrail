import {
    Application,
    ApplicationSchema,
    CreateApplication,
    CreateApplicationSchema,
    UpdateApplication,
    UpdateApplicationSchema,
} from '@jobtrail/schemas';
import { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';

let applications: Application[] = [];
let nextId = 1;

const applicationsRoutes: FastifyPluginAsync = async (app) => {
    app.get('/applications', async (_, response: FastifyReply) => {
        const applicationList =
            ApplicationSchema.array().safeParse(applications);

        if (!applicationList.success) {
            return response.status(422).send({
                error: 'Invalid application data',
            });
        }

        return response.status(200).send({
            data: applicationList.data,
        });
    })
        .get(
            '/applications/:id',
            async (
                request: FastifyRequest<{ Params: { id: string } }>,
                response: FastifyReply,
            ) => {
                const application = applications.find(
                    (app) => app.id === Number(request.params.id),
                );

                if (!application) {
                    return response.status(404).send({
                        error: 'Application not found',
                    });
                }

                const applicationValidation =
                    ApplicationSchema.safeParse(application);

                if (!applicationValidation.success) {
                    return response.status(422).send({
                        error: 'Invalid application data',
                    });
                }

                return response.status(200).send({
                    data: applicationValidation.data,
                });
            },
        )
        .post(
            '/applications',
            async (
                request: FastifyRequest<{ Body: CreateApplication }>,
                response: FastifyReply,
            ) => {
                const applicationData = CreateApplicationSchema.safeParse(
                    request.body,
                );

                if (!applicationData.success) {
                    return response.status(422).send({
                        error: 'Invalid application data',
                    });
                }

                const application: Application = {
                    id: nextId++,
                    ...applicationData.data,
                };
                applications.push(application);

                return response.status(201).send({
                    data: application,
                });
            },
        )
        .patch(
            '/applications/:id',
            async (
                request: FastifyRequest<{
                    Params: { id: string };
                    Body: UpdateApplication;
                }>,
                response: FastifyReply,
            ) => {
                const applicationData = UpdateApplicationSchema.safeParse(
                    request.body,
                );

                if (!applicationData.success) {
                    return response.status(422).send({
                        error: 'Invalid application data',
                    });
                }

                const index = applications.findIndex(
                    (app) => app.id === Number(request.params.id),
                );

                if (index === -1) {
                    return response.status(404).send({
                        error: 'Application not found',
                    });
                }

                const updated = {
                    ...applications[index],
                    ...applicationData.data,
                };
                applications[index] = updated;

                return response.status(200).send({
                    data: updated,
                });
            },
        )
        .delete(
            '/applications/:id',
            async (
                request: FastifyRequest<{ Params: { id: string } }>,
                response: FastifyReply,
            ) => {
                const index = applications.findIndex(
                    (app) => app.id === Number(request.params.id),
                );

                if (index === -1) {
                    return response.status(404).send({
                        error: 'Application not found',
                    });
                }

                applications = applications.filter(
                    (app) => app.id !== Number(request.params.id),
                );

                return response.status(204).send();
            },
        );
};

export default applicationsRoutes;
