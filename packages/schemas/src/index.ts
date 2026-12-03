import { z } from 'zod';

export const UserSchema = z.object({
    id: z.uuid().nonempty(),
    name: z.string().trim().min(1),
    email: z.email().trim().nonempty(),
    passwordHash: z.string().min(1),
});
export type User = z.infer<typeof UserSchema>;

export const CreateUserSchema = UserSchema.omit({
    id: true,
    passwordHash: true,
}).extend({
    password: z.string().min(1),
});
export type CreateUser = z.infer<typeof CreateUserSchema>;

export const UpdateUserSchema = UserSchema.omit({
    id: true,
}).partial();
export type UpdateUser = z.infer<typeof UpdateUserSchema>;

export const Stage = z.enum(['applied', 'in_progress', 'done']);
export type Stage = z.infer<typeof Stage>;

export const ApplicationSchema = z.object({
    id: z.uuid().nonempty(),
    company: z.string().trim().min(1),
    role: z.string().trim().min(1),
    stage: Stage,
});
export type Application = z.infer<typeof ApplicationSchema>;

// The id is assigned by whoever stores the application.
export const CreateApplicationSchema = ApplicationSchema.omit({
    id: true,
    stage: true,
}).extend({
    userId: UserSchema.shape.id, // Associate the application with a user
});
export type CreateApplication = z.infer<typeof CreateApplicationSchema>;

export const UpdateApplicationSchema = ApplicationSchema.omit({ id: true })
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: 'Provide at least one field to update',
    });
export type UpdateApplication = z.infer<typeof UpdateApplicationSchema>;

export const ListApplicationsQuerySchema = z.object({
    cursor: z.uuid().optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    stage: Stage.optional(),
    q: z.string().trim().min(1).optional(),
});
