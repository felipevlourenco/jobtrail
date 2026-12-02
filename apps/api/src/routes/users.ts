import { CreateUserSchema } from '@jobtrail/schemas';
import argon2 from 'argon2';
import { eq } from 'drizzle-orm';
import { FastifyPluginAsync } from 'fastify';
import { users } from '../db/schema.js';

const usersRoutes: FastifyPluginAsync = async (app) => {
    app.post('/', async (request, reply) => {
        const body = CreateUserSchema.parse(request.body);

        const existingUser = await app.db.query.users.findFirst({
            where: eq(users.email, body.email),
        });

        if (existingUser) {
            return reply.code(409).send({
                error: 'Conflict',
                message: 'Email is already registered',
            });
        }

        // Never store plain-text passwords.
        const passwordHash = await argon2.hash(body.password, {
            type: argon2.argon2id,
        });

        try {
            const [user] = await app.db
                .insert(users)
                .values({
                    email: body.email,
                    name: body.name,
                    passwordHash: passwordHash,
                })
                .returning({
                    id: users.id,
                    name: users.name,
                    email: users.email,
                    createdAt: users.createdAt,
                });

            return reply.code(201).send(user);
        } catch (error) {
            request.log.error(error, 'Failed to create user');

            return reply.code(500).send({
                error: 'Internal Server Error',
                message: 'Could not create user',
            });
        }
    });
};

export default usersRoutes;
