import express from 'express';
import cors from 'cors';
import { db } from './db';
import { NewOrder, orders } from './db/schema';
import { connectRabbitMQ, getChannel } from './rabbitmq';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

app.post('/orders', async (req, res) => {
  try {
    // 3. Publish 'OrderCreated' event to RabbitMQ

    const requestBody = req.body;
    const newOrder: NewOrder = {
      ...requestBody,
      createdAt: requestBody.createdAt ? new Date(requestBody.createdAt) : undefined,
      updatedAt: requestBody.updatedAt ? new Date(requestBody.updatedAt) : undefined,
    };
    console.debug('Received order request:', newOrder);
    const result = await db.insert(orders).values(newOrder).returning();
    const orderId = result[0].id;

    res.json({ message: 'Order created successfully', orderId });
  } catch (error) {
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

    app.listen(PORT, () => {
      console.log(`Backend API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
