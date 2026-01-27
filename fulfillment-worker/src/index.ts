import amqp from 'amqplib';
import axios from 'axios';

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://user:password@localhost:5672';
const LOGISTICS_SERVICE_URL = process.env.LOGISTICS_SERVICE_URL || 'http://localhost:3001';

function processOrder(channel: amqp.Channel): (msg: amqp.ConsumeMessage | null) => void {
  return async (msg) => {
    if (!msg) return;

    try {
      console.log('Received a new order from the queue');

      const order = JSON.parse(msg.content.toString());

      const response = await axios.post(`${LOGISTICS_SERVICE_URL}/shipment`, order);

      if (response.status === 200) {
        console.log('✅ Order processed by logistics service');

        channel.sendToQueue('order_confirmation', Buffer.from(JSON.stringify({ orderId: order.orderId })));

        channel.ack(msg);
      } else {
        throw new Error(`Failed to process orderId ${order.orderId} with status ${response.status}`);
      }
    } catch (error) {
      console.error('Error processing order:', error);
      channel.nack(msg, false, true);
    }
  };
}

async function listenForOrderCreations() {
  const connection = await amqp.connect(RABBITMQ_URL);
  const channel = await connection.createChannel();

  channel.assertQueue('order_creation', { durable: true });
  channel.assertQueue('order_confirmation', { durable: true });

  channel.consume('order_creation', processOrder(channel));
}

const start = async () => {
  try {
    console.log('Fulfillment Worker Starting...');
    await listenForOrderCreations();
  } catch (err) {
    console.error(err);
  }
};

start();
