import { eq } from 'drizzle-orm';
import { db } from './db';
import { ordersOutbox, OrdersOutboxStatus } from './db/schema';
import { getChannel } from '@edo/common';

async function pollOutbox() {
  try {
    const channel = await getChannel();
    if (!channel) {
      return;
    }

    // Get pending outbox entries
    const pendingEvents = await db
      .select()
      .from(ordersOutbox)
      .where(eq(ordersOutbox.status, OrdersOutboxStatus.PENDING))
      .limit(10);

    for (const event of pendingEvents) {
      try {
        // Publish to RabbitMQ
        channel.assertQueue('order_creation', { durable: true });
        channel.sendToQueue(
          'order_creation',
          Buffer.from(
            JSON.stringify({
              orderId: event.orderId,
              ...(event.dataForQueue as any),
            }),
          ),
          { persistent: true },
        );

        // Mark as published
        await db
          .update(ordersOutbox)
          .set({
            status: OrdersOutboxStatus.PROCESSED,
            processedAt: new Date(),
          })
          .where(eq(ordersOutbox.id, event.id));

        console.log(`📤 Published order ${event.orderId} from outbox`);
      } catch (error) {
        console.error(`Failed to publish order ${event.orderId}:`, error);
        // Event stays PENDING and will be retried
      }
    }
  } catch (error) {
    console.error('Error polling outbox:', error);
  }
}

export async function pollOrdersOutbox() {
  const POLL_INTERVAL_MS = 5000;
  setInterval(pollOutbox, POLL_INTERVAL_MS);
}
