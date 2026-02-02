import amqp from 'amqplib';

let channel: amqp.Channel | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let connection: any = null;

export const connectRabbitMQ = async (url?: string): Promise<amqp.Channel | null> => {
  if (channel) return channel;

  try {
    const rabbitUrl = url || process.env.RABBITMQ_URL || 'amqp://user:password@localhost:5672';
    connection = await amqp.connect(rabbitUrl);
    channel = await connection.createChannel();

    console.log('✅ Connected to RabbitMQ');

    connection.on('close', () => {
      console.warn('⚠️ RabbitMQ connection closed');
      channel = null;
      connection = null;
    });

    connection.on('error', (err: any) => {
      console.error('❌ RabbitMQ connection error', err);
      channel = null;
      connection = null;
    });

    return channel;
  } catch (error) {
    console.error('❌ Failed to connect to RabbitMQ:', error);
    return null;
  }
};

export const getChannel = () => channel;
