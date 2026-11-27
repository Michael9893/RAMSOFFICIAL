import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name'),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const supportTickets = pgTable('support_tickets', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  ticketNumber: text('ticket_number').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  priority: text('priority').notNull().default('Medium'),
  status: text('status').notNull().default('Open'),
  requesterName: text('requester_name').notNull(),
  requesterEmail: text('requester_email').notNull(),
  requesterOffice: text('requester_office').notNull(),
  description: text('description').notNull(),
  resolutionNotes: text('resolution_notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const satisfactionFeedbacks = pgTable('satisfaction_feedbacks', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  clientName: text('client_name'),
  clientEmail: text('client_email'),
  clientOffice: text('client_office'),
  clientType: text('client_type'),
  serviceAvailed: text('service_availed').notNull(),
  dateAvailed: text('date_availed').notNull(),
  overallRating: integer('overall_rating').notNull(),
  comments: text('comments'),
  submittedAt: timestamp('submitted_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  supportTickets: many(supportTickets),
  satisfactionFeedbacks: many(satisfactionFeedbacks),
}));

export const supportTicketsRelations = relations(supportTickets, ({ one }) => ({
  author: one(users, {
    fields: [supportTickets.userId],
    references: [users.id],
  }),
}));

export const satisfactionFeedbacksRelations = relations(satisfactionFeedbacks, ({ one }) => ({
  author: one(users, {
    fields: [satisfactionFeedbacks.userId],
    references: [users.id],
  }),
}));
