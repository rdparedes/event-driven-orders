import express from 'express';
import cors from 'cors';
import { db } from './db';
import { NewOrder, orders } from './db/schema';
import { connectRabbitMQ, getChannel } from './rabbitmq';
import { eq } from 'drizzle-orm';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

/**
 * Listens for order confirmations from RabbitMQ and updates the order status in the database.
 */
async function listenForOrderConfirmations() {
  getChannel()?.assertQueue('order_confirmation', { durable: true });
  getChannel()?.consume('order_confirmation', async (msg) => {
    if (!msg) {
      console.error('Received null message');
      return;
    }
    try {
      const orderId = JSON.parse(msg.content.toString()).orderId;

      const result = await db.update(orders).set({ status: 'CONFIRMED' }).where(eq(orders.id, orderId)).returning();
      console.log(`✅ Order ${result[0].id} confirmed`);

      getChannel()?.ack(msg);
    } catch (error) {
      console.error('Error confirming order:', error);
      getChannel()?.nack(msg, false, true);
    }
  });
}

app.post('/orders', async (req, res) => {
  const requestBody = req.body;
  try {
    // Parse and validate request body
    const newOrder: NewOrder = {
      ...requestBody,
      createdAt: requestBody.createdAt ? new Date(requestBody.createdAt) : undefined,
      updatedAt: requestBody.updatedAt ? new Date(requestBody.updatedAt) : undefined,
    };

    console.debug('Received order request:', newOrder);

    // Save order to database
    const result = await db.insert(orders).values(newOrder).returning();
    const orderId = result[0].id;
    const { id, status, updatedAt, userId, ...queueOrderData } = result[0];

    // Publish 'OrderCreated' event to RabbitMQ
    getChannel()?.assertQueue('order_creation', { durable: true });
    getChannel()?.sendToQueue('order_creation', Buffer.from(JSON.stringify({ orderId, ...queueOrderData })), {
      persistent: true,
    });

    res.json({ message: 'Order created successfully', orderId });
  } catch (error: any) {
    // Check if it's a unique constraint violation on message_id (Postgres code 23505)
    // Drizzle wraps database errors in a DrizzleQueryError where the original error is in the 'cause' property
    const errorCode = error.code || (error as any).cause?.code;

    if (errorCode === '23505' && requestBody.messageId) {
      console.log('Detected duplicate request for messageId:', requestBody.messageId);
      const existingOrder = await db.select().from(orders).where(eq(orders.messageId, requestBody.messageId));
      if (existingOrder.length > 0) {
        return res.status(200).json({
          message: 'Order already exists',
          orderId: existingOrder[0].id,
          status: existingOrder[0].status,
          isDuplicate: true,
        });
      }
    }

    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const start = async () => {
  try {
    await connectRabbitMQ();
    await listenForOrderConfirmations();

    app.listen(PORT, () => {
      console.log(`Backend API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
