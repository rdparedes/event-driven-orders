import { pgTable, text, timestamp, numeric, uuid, jsonb } from 'drizzle-orm/pg-core';

export const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  messageId: text('message_id').unique(),
  userId: text('user_id').notNull(),
  status: text('status').notNull().default('PENDING'),
  totalAmount: numeric('total_amount').notNull(),
  items: jsonb('items').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
