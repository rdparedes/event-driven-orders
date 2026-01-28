import amqp from 'amqplib';

let channel: amqp.Channel | null = null;

export const connectRabbitMQ = async () => {
  try {
    const rabbitUrl = process.env.RABBITMQ_URL || 'amqp://user:password@rabbitmq:5672';
    const connection = await amqp.connect(rabbitUrl);
    channel = await connection.createChannel();

    return channel;
  } catch (error) {
    console.warn('⚠️ Failed to connect to RabbitMQ:', error);
    return null;
  }
};

export const getChannel = () => {
  if (!channel) {
    // Attempt to connect if not already connected
    return connectRabbitMQ();
  }
  return channel;
};
