import amqp from 'amqplib';

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://user:password@localhost:5672';

const start = async () => {
  try {
    console.log('Fulfillment Worker Starting...');

    // TODO: Connect to RabbitMQ
    // const connection = await amqp.connect(RABBITMQ_URL);
    // const channel = await connection.createChannel();

    // TODO: Assert Queue 'orders_queue'

    // TODO: Consume messages
    // channel.consume('orders_queue', (msg) => {
    //   if (msg) {
    //     console.log('Received order:', msg.content.toString());
    //     // Process order...
    //     // channel.ack(msg);
    //   }
    // });

  } catch (err) {
    console.error(err);
  }
};

start();
