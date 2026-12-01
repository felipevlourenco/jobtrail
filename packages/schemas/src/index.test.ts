import { expect, it } from 'vitest';
import {
    ApplicationSchema,
    CreateApplicationSchema,
    UpdateApplicationSchema,
} from './index';

const input = { company: 'Acme', role: 'Engineer' };

it('requires an id and a known stage on an application', () => {
    const valid = { ...input, id: 1, stage: 'done' };

    expect(ApplicationSchema.safeParse(valid).success).toBe(true);
    expect(ApplicationSchema.safeParse(input).success).toBe(false);
    expect(
        ApplicationSchema.safeParse({ ...valid, stage: 'nope' }).success,
    ).toBe(false);
});

it('defaults the stage and strips a client id on create', () => {
    expect(CreateApplicationSchema.parse({ ...input, id: 9 })).toEqual({
        ...input,
        stage: 'applied',
    });
});

it('rejects blank text', () => {
    expect(
        CreateApplicationSchema.safeParse({ ...input, company: '  ' }).success,
    ).toBe(false);
});

it('adds no defaults on update', () => {
    expect(UpdateApplicationSchema.parse({})).toEqual({});
    expect(UpdateApplicationSchema.parse({ role: 'Lead' })).toEqual({
        role: 'Lead',
    });
});
