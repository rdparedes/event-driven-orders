import { connectRabbitMQ } from '@edo/common';
import type { Channel, ConsumeMessage } from 'amqplib';
import axios from 'axios';
import { eq } from 'drizzle-orm';
import { db } from './db';
import orders, { OrderStatus } from './db/schema';

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://user:password@localhost:5672';
const LOGISTICS_SERVICE_URL = process.env.LOGISTICS_SERVICE_URL || 'http://localhost:3001';

function processOrder(channel: Channel): (msg: ConsumeMessage | null) => void {
  return async (msg) => {
    if (!msg) return;

    try {
      const order = JSON.parse(msg.content.toString());
      console.log(`📦 Processing order: ${order.orderId}`);

      // Idempotency check: verify current status in DB
      const dbOrder = await db.select().from(orders).where(eq(orders.id, order.orderId)).limit(1);

      if (dbOrder.length === 0) {
        console.error(`❌ Order ${order.orderId} not found in database`);
        channel.ack(msg); // Nothing to redo if it doesn't exist
        return;
      }

      if (dbOrder[0].status !== OrderStatus.PENDING) {
        console.log(
          `⚠️ Order ${order.orderId} already processed (Status: ${dbOrder[0].status}). Skipping side effects.`,
        );
        // Even if skipped, we notify and ack to clear the queue
        channel.sendToQueue(
          'order_confirmation',
          Buffer.from(JSON.stringify({ orderId: order.orderId })),
        );
        channel.ack(msg);
        return;
      }

      // Call external service (side effect)
      const response = await axios.post(`${LOGISTICS_SERVICE_URL}/shipment`, order);

      if (response.status === 200) {
        console.log('✅ Order processed by logistics service');

        channel.sendToQueue(
          'order_confirmation',
          Buffer.from(JSON.stringify({ orderId: order.orderId })),
        );
        channel.ack(msg);
      } else {
        throw new Error(
          `Failed to process orderId ${order.orderId} with status ${response.status}`,
        );
      }
    } catch (error) {
      console.error('Error processing order:', error);
      channel.nack(msg, false, true);
    }
  };
}

async function listenForOrderCreations() {
  const channel = await connectRabbitMQ(RABBITMQ_URL);
  if (!channel) return;

  channel.assertQueue('order_creation', { durable: true });
  channel.assertQueue('order_confirmation', { durable: true });

  channel.consume('order_creation', processOrder(channel));
}

/**
 * Listens for order confirmations from RabbitMQ and updates the order status in the database.
 */
async function listenForOrderConfirmations() {
  const channel = await connectRabbitMQ(RABBITMQ_URL);
  if (!channel) return;

  channel.assertQueue('order_confirmation', { durable: true });
  channel.consume('order_confirmation', async (msg) => {
    if (!msg) {
      console.error('Received null message');
      return;
    }
    try {
      const orderId = JSON.parse(msg.content.toString()).orderId;

      const result = await db
        .update(orders)
        .set({ status: OrderStatus.CONFIRMED })
        .where(eq(orders.id, orderId))
        .returning();

      if (result.length > 0) {
        console.log(`✅ Order ${result[0].id} confirmed`);
      } else {
        console.warn(`⚠️ Order ${orderId} confirmed but not found in DB`);
      }

      channel.ack(msg);
    } catch (error) {
      console.error('Error confirming order:', error);
      channel.nack(msg, false, true);
    }
  });
}

const start = async () => {
  try {
    console.log('Fulfillment Worker Starting...');
    // TODO: Handle retry when RabbitMQ connection fails
    await listenForOrderCreations();
    await listenForOrderConfirmations();
  } catch (err) {
    console.error(err);
  }
};

start();
