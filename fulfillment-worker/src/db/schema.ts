// TODO: Consider removing this and using backend-api's schema instead.

import { pgTable, text, timestamp, numeric, uuid, jsonb } from 'drizzle-orm/pg-core';

export enum OrderStatus {
  CONFIRMED = 'CONFIRMED',
  PENDING = 'PENDING',
}

const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  messageId: text('message_id').unique(),
  userId: text('user_id').notNull(),
  status: text('status').notNull().default(OrderStatus.PENDING),
  totalAmount: numeric('total_amount').notNull(),
  items: jsonb('items').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
export default orders;

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
