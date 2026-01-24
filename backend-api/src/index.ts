import express from 'express';
import cors from 'cors';
import { db } from './db';
import { orders } from './db/schema';
import { connectRabbitMQ, getChannel } from './rabbitmq';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

app.post('/orders', async (req, res) => {
  try {
    // TODO: Implement Order Creation
    // 1. Validate request body
    // 2. Save order to database (Drizzle)
    // 3. Publish 'OrderCreated' event to RabbitMQ

    console.log('Received order request:', req.body);
    res.json({ message: 'Order creation not implemented yet', orderId: 'STUB_ID' });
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
    // TODO: Connect to RabbitMQ here
    // await connectRabbitMQ();

    app.listen(PORT, () => {
      console.log(`Backend API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
