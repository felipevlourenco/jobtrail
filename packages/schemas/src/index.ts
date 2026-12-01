import { z } from 'zod';

export const Stage = z.enum(['applied', 'in_progress', 'done']);
export type Stage = z.infer<typeof Stage>;

export const ApplicationSchema = z.object({
    id: z.number().int().positive(),
    company: z.string().trim().min(1),
    role: z.string().trim().min(1),
    stage: Stage,
});
export type Application = z.infer<typeof ApplicationSchema>;

// The id is assigned by whoever stores the application.
export const CreateApplicationSchema = ApplicationSchema.omit({
    id: true,
}).extend({
    stage: Stage.default('applied'),
});
export type CreateApplication = z.infer<typeof CreateApplicationSchema>;

// Built from ApplicationSchema, not the create schema: its default would
// still apply after .partial() and reset `stage` on unrelated updates.
export const UpdateApplicationSchema = ApplicationSchema.omit({
    id: true,
}).partial();
export type UpdateApplication = z.infer<typeof UpdateApplicationSchema>;
