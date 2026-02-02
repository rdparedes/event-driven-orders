import express from 'express';
import cors from 'cors';
import { db } from './db';
import { NewOrder, orders, ordersOutbox, OrdersOutboxStatus } from './db/schema';
import { connectRabbitMQ } from '@edo/common';
import { eq } from 'drizzle-orm';
import { pollOrdersOutbox } from './poll-orders-outbox';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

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

    // Transactionally save order to database and save outbox entry
    const result = await db.transaction(async (tx) => {
      const orderInsertionResult = await tx.insert(orders).values(newOrder).returning();
      const { id: orderId, messageId, totalAmount, createdAt, items } = orderInsertionResult[0];

      await tx.insert(ordersOutbox).values({
        orderId,
        status: OrdersOutboxStatus.PENDING,
        dataForQueue: { messageId, totalAmount, createdAt, items },
      });

      return { orderId };
    });

    const { orderId } = result;

    res.json({ message: 'Order created successfully', orderId });
  } catch (error: any) {
    // Check if it's a unique constraint violation on message_id (Postgres code 23505)
    // Drizzle wraps database errors in a DrizzleQueryError where the original error is in the 'cause' property
    const errorCode = error.code || (error as any).cause?.code;

    if (errorCode === '23505' && requestBody.messageId) {
      console.log('Detected duplicate request for messageId:', requestBody.messageId);
      const existingOrder = await db
        .select()
        .from(orders)
        .where(eq(orders.messageId, requestBody.messageId));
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
    await pollOrdersOutbox();

    app.listen(PORT, () => {
      console.log(`Backend API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
