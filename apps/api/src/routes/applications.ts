import {
    ApplicationSchema,
    CreateApplicationSchema,
    ListApplicationsQuerySchema,
    UpdateApplicationSchema,
} from '@jobtrail/schemas';
import { and, desc, eq, ilike, lt, or } from 'drizzle-orm';
import { FastifyPluginAsync } from 'fastify';
import { HttpError } from '../errors.js';
import { applications, users } from './../db/schema.js';

type IdRoute = { Params: { id: string } };

const applicationsRoutes: FastifyPluginAsync = async (app) => {
    app.get('/', async (request) => {
        const { limit, cursor, q, stage } = ListApplicationsQuerySchema.parse(
            request.query,
        );

        const rows = await app.db
            .select()
            .from(applications)
            .where(
                and(
                    cursor ? lt(applications.id, cursor) : undefined,
                    stage ? eq(applications.stage, stage) : undefined,
                    q
                        ? or(
                              ilike(applications.company, `%${q}%`),
                              ilike(applications.role, `%${q}%`),
                          )
                        : undefined,
                ),
            )
            .orderBy(desc(applications.id))
            .limit(limit + 1);

        const hasMore = rows.length > limit;
        const data = hasMore ? rows.slice(0, limit) : rows;
        const lastItemId = data.at(-1)?.id;

        return {
            data,
            nextCursor: hasMore && lastItemId ? lastItemId : null,
        };
    });

    app.get<IdRoute>('/:id', async (request) => {
        const { id } = ApplicationSchema.pick({ id: true }).parse(
            request.params,
        );

        const application = await app.db.query.applications.findFirst({
            where: eq(applications.id, id),
        });

        if (!application) {
            throw new HttpError(404, `Application ${id} not found`);
        }

        return { data: application };
    });

    app.post('/', async (request, reply) => {
        const body = CreateApplicationSchema.parse(request.body);

        const user = await app.db.query.users.findFirst({
            where: eq(users.id, body.userId),
        });

        if (!user) {
            throw new HttpError(404, `User ${body.userId} not found`);
        }

        const [application] = await app.db
            .insert(applications)
            .values({
                company: body.company,
                role: body.role,
                userId: user.id,
                stage: 'applied', // Default stage is applied, so don't allow it to be set on creation.
            })
            .returning();

        return reply.code(201).send({ data: application });
    });

    app.patch<IdRoute>('/:id', async (request) => {
        const { id } = ApplicationSchema.pick({ id: true }).parse(
            request.params,
        );
        const body = UpdateApplicationSchema.parse(request.body);

        const [application] = await app.db
            .update(applications)
            .set(body)
            .where(eq(applications.id, id))
            .returning();

        if (!application) {
            throw new HttpError(404, `Application ${id} not found`);
        }

        return { data: application };
    });

    app.delete<IdRoute>('/:id', async (request, reply) => {
        const { id } = ApplicationSchema.pick({ id: true }).parse(
            request.params,
        );

        const value = await app.db
            .delete(applications)
            .where(eq(applications.id, id));

        if (!value.rowCount) {
            throw new HttpError(404, `Application ${id} not found`);
        }

        return reply.code(204).send();
    });
};

export default applicationsRoutes;
