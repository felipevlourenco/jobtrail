import { describe, expect, it } from 'vitest';
import {
    ApplicationSchema,
    CreateApplicationSchema,
    UpdateApplicationSchema,
} from './index';

const input = {
    id: '00000000-0000-0000-0000-000000000000',
    company: 'Acme',
    role: 'Engineer',
};

describe('ApplicationSchema', () => {
    it('requires an id and a known stage on an application', () => {
        const valid = {
            ...input,
            stage: 'done',
        };

        expect(ApplicationSchema.safeParse(valid).success).toBe(true);
        expect(ApplicationSchema.safeParse(input).success).toBe(false);
        expect(
            ApplicationSchema.safeParse({ ...valid, stage: 'nope' }).success,
        ).toBe(false);
    });

    it('defaults the stage and strips a client id on create', () => {
        expect(
            CreateApplicationSchema.parse({
                ...input,
                userId: '00000000-0000-0000-0000-000000000000',
            }),
        ).toEqual({
            company: input.company,
            role: input.role,
            userId: '00000000-0000-0000-0000-000000000000',
        });
    });

    it('rejects blank text', () => {
        expect(
            CreateApplicationSchema.safeParse({ ...input, company: '  ' })
                .success,
        ).toBe(false);
    });

    it('adds no defaults on update', () => {
        expect(UpdateApplicationSchema.parse({})).toEqual({});
        expect(UpdateApplicationSchema.parse({ role: 'Lead' })).toEqual({
            role: 'Lead',
        });
    });
});
