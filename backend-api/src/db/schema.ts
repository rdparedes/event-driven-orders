import { pgTable, text, timestamp, numeric, uuid, jsonb } from 'drizzle-orm/pg-core';

export enum OrderStatus {
  CONFIRMED = 'CONFIRMED',
  PENDING = 'PENDING',
}

export const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  messageId: text('message_id').unique(),
  userId: text('user_id').notNull(),
  status: text('status').notNull().default(OrderStatus.PENDING),
  totalAmount: numeric('total_amount').notNull(),
  items: jsonb('items').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export enum OrdersOutboxStatus {
  PROCESSED = 'PROCESSED',
  PENDING = 'PENDING',
}

export const ordersOutbox = pgTable('orders_outbox', {
  id: uuid('id').defaultRandom().primaryKey(),
  status: text('status').notNull().default(OrdersOutboxStatus.PENDING),
  processedAt: timestamp('processed_at'),
  orderId: uuid('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  dataForQueue: jsonb('data_for_queue').notNull(),
});

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
