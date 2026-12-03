import { sql } from 'drizzle-orm';
import {
    index,
    pgEnum,
    pgTable,
    text,
    timestamp,
    uuid,
    varchar,
} from 'drizzle-orm/pg-core';

// Application stage
export const applicationStageEnum = pgEnum('application_stage', [
    // 'saved',
    // 'applied',
    // 'interviewing',
    // 'offer',
    // 'rejected',
    // 'withdrawn',
    'applied',
    'in_progress',
    'done',
]);

// Users
export const users = pgTable('users', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
});

// Job applications
export const applications = pgTable(
    'applications',
    {
        id: uuid('id')
            .primaryKey()
            .default(sql`uuidv7()`),
        userId: uuid('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        company: varchar('company', { length: 255 }).notNull(),
        role: varchar('role', { length: 255 }).notNull(),
        // location: varchar('location', { length: 255 }),
        // url: text('url'),
        stage: applicationStageEnum('stage').default('applied').notNull(),
        appliedAt: timestamp('applied_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
        createdAt: timestamp('created_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .defaultNow()
            .notNull()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        index('applications_user_id_idx').on(table.userId),
        index('applications_stage_id_idx').on(table.stage, table.id),
    ],
);

// Notes
export const notes = pgTable(
    'notes',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        applicationId: uuid('application_id')
            .notNull()
            .references(() => applications.id, { onDelete: 'cascade' }),
        title: varchar('title', { length: 255 }),
        content: text('content').notNull(),
        createdAt: timestamp('created_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
    },
    (table) => [index('notes_application_id_idx').on(table.applicationId)],
);

export const schema = {
    users,
    applications,
    notes,
};
