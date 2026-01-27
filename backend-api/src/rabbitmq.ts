import amqp, { credentials } from 'amqplib';

let channel: amqp.Channel | null = null;

export const connectRabbitMQ = async () => {
  const rabbitUrl = process.env.RABBITMQ_URL || 'amqp://user:password@rabbitmq:5672';
  const connection = await amqp.connect(rabbitUrl);
  channel = await connection.createChannel();

  return channel;
};

export const getChannel = () => {
  return channel;
};
