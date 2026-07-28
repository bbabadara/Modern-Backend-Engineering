# Exemples — Message Queues

## Exemple 1 : RabbitMQ — Notification Service

```javascript
import amqp from 'amqplib';

class NotificationService {
  async connect() {
    this.connection = await amqp.connect(process.env.RABBITMQ_URL);
    this.channel = await this.connection.createChannel();

    await this.channel.assertExchange('notifications', 'topic', { durable: true });

    await this.channel.assertQueue('email.notifications', { durable: true });
    await this.channel.assertQueue('sms.notifications', { durable: true });
    await this.channel.assertQueue('push.notifications', { durable: true });

    await this.channel.bindQueue('email.notifications', 'notifications', 'notification.email.*');
    await this.channel.bindQueue('sms.notifications', 'notifications', 'notification.sms.*');
    await this.channel.bindQueue('push.notifications', 'notifications', 'notification.push.*');
  }

  async sendEmail(userId, subject, body) {
    this.channel.publish('notifications', 'notification.email.send', Buffer.from(JSON.stringify({
      userId, subject, body, timestamp: Date.now()
    })), { persistent: true });
  }

  async consumeEmails() {
    this.channel.consume('email.notifications', async (msg) => {
      const { userId, subject, body } = JSON.parse(msg.content.toString());
      await emailProvider.send({ to: userId, subject, body });
      this.channel.ack(msg);
    });
  }
}
```

## Exemple 2 : Kafka — Event-Driven Order Processing

```javascript
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'order-processor',
  brokers: process.env.KAFKA_BROKERS.split(','),
  retry: {
    initialRetryTime: 100,
    retries: 8,
  },
});

// Order Service (Producer)
async function createOrder(orderData) {
  const producer = kafka.producer();
  await producer.connect();

  await producer.send({
    topic: 'orders',
    messages: [{
      key: `order-${orderData.id}`,
      value: JSON.stringify(orderData),
      headers: { 'event-type': 'order.created' }
    }],
  });

  await producer.disconnect();
}

// Payment Service (Consumer)
async function startPaymentConsumer() {
  const consumer = kafka.consumer({
    groupId: 'payment-service',
    sessionTimeout: 30000,
    heartbeatInterval: 3000,
  });

  await consumer.connect();
  await consumer.subscribe({ topic: 'orders' });

  await consumer.run({
    eachMessage: async ({ message }) => {
      const order = JSON.parse(message.value.toString());
      if (message.headers['event-type'] === 'order.created') {
        await processPayment(order);
      }
    },
    autoCommit: false,
  });

  // Manual commit after processing
  setInterval(() => consumer.commitOffsets(), 5000);
}
```

## Exemple 3 : Idempotent Consumer

```javascript
import Redis from 'ioredis';

class IdempotentConsumer {
  constructor(redisUrl) {
    this.redis = new Redis(redisUrl);
    this.processedPrefix = 'processed:event:';
    this.lockPrefix = 'lock:event:';
    this.processedTTL = 86400; // 24h
    this.lockTTL = 30; // 30s
  }

  async processEvent(eventId, handler) {
    // 1. Check if already processed
    const alreadyProcessed = await this.redis.exists(`${this.processedPrefix}${eventId}`);
    if (alreadyProcessed) {
      console.log(`Event ${eventId} already processed, skipping`);
      return { skipped: true };
    }

    // 2. Acquire distributed lock
    const lockAcquired = await this.redis.set(
      `${this.lockPrefix}${eventId}`,
      Date.now(),
      'NX',
      'EX',
      this.lockTTL
    );

    if (!lockAcquired) {
      console.log(`Event ${eventId} is being processed by another consumer`);
      return { skipped: true };
    }

    try {
      // 3. Process
      const result = await handler();

      // 4. Mark as processed
      await this.redis.set(
        `${this.processedPrefix}${eventId}`,
        '1',
        'EX',
        this.processedTTL
      );

      return result;
    } finally {
      // 5. Release lock
      await this.redis.del(`${this.lockPrefix}${eventId}`);
    }
  }
}
```

## Exemple 4 : RabbitMQ — RPC (Request/Reply)

```javascript
// Client
async function rpcRequest(queue, message) {
  const conn = await amqp.connect('amqp://localhost');
  const channel = await conn.createChannel();

  const replyQueue = await channel.assertQueue('', { exclusive: true });
  const correlationId = generateUUID();

  return new Promise((resolve) => {
    channel.consume(replyQueue.queue, (msg) => {
      if (msg.properties.correlationId === correlationId) {
        resolve(JSON.parse(msg.content.toString()));
        channel.close();
        conn.close();
      }
    }, { noAck: true });

    channel.publish('', queue, Buffer.from(JSON.stringify(message)), {
      correlationId,
      replyTo: replyQueue.queue,
    });
  });
}

// Server
async function rpcServer() {
  const conn = await amqp.connect('amqp://localhost');
  const channel = await conn.createChannel();
  const queue = 'rpc.queue';

  await channel.assertQueue(queue, { durable: false });
  channel.prefetch(1);

  channel.consume(queue, async (msg) => {
    const request = JSON.parse(msg.content.toString());
    const result = await handleRequest(request);

    channel.sendToQueue(
      msg.properties.replyTo,
      Buffer.from(JSON.stringify(result)),
      { correlationId: msg.properties.correlationId }
    );

    channel.ack(msg);
  });
}
```

## Exemple 5 : Kafka Stream Processing (Windowing)

```javascript
import { Kafka } from 'kafkajs';

async function aggregateUserActions() {
  const consumer = kafka.consumer({ groupId: 'analytics-aggregator' });
  await consumer.connect();
  await consumer.subscribe({ topic: 'user-actions' });

  const windowStore = new Map(); // window key → count

  await consumer.run({
    eachMessage: async ({ message }) => {
      const action = JSON.parse(message.value.toString());
      const windowKey = `${action.userId}:${Math.floor(Date.now() / 60000)}`; // 1 min window
      windowStore.set(windowKey, (windowStore.get(windowKey) || 0) + 1);

      // Flush completed windows
      const now = Date.now();
      for (const [key, count] of windowStore) {
        const windowTime = parseInt(key.split(':')[1]) * 60000;
        if (now - windowTime > 120000) { // 2 min old
          await emitAggregation(key, count);
          windowStore.delete(key);
        }
      }
    },
  });
}
```

## Exemple 6 : Dead Letter Queue avec retry

```javascript
async function setupWithRetry(channel, mainQueue, dlq, maxRetries = 3) {
  // Main queue with DLQ
  await channel.assertQueue(mainQueue, {
    durable: true,
    deadLetterExchange: '',
    deadLetterRoutingKey: dlq,
  });

  // DLQ
  await channel.assertQueue(dlq, { durable: true });

  // Consumer with retry logic
  channel.consume(mainQueue, async (msg) => {
    const retryCount = (msg.properties.headers?.['x-retry'] || 0);
    const maxAttempts = maxRetries + 1; // +1 for original attempt

    try {
      await processMessage(JSON.parse(msg.content.toString()));
      channel.ack(msg);
    } catch (error) {
      if (retryCount < maxRetries) {
        // Republish with delay
        const delayMs = Math.pow(2, retryCount) * 1000; // exponential backoff
        setTimeout(() => {
          channel.sendToQueue(mainQueue, msg.content, {
            headers: { ...msg.properties.headers, 'x-retry': retryCount + 1, 'x-delay': delayMs },
            persistent: true,
          });
          channel.ack(msg);
        }, delayMs);
      } else {
        // Send to DLQ permanently
        channel.reject(msg, false);
        console.error(`Message sent to DLQ after ${maxAttempts} attempts`);
      }
    }
  });
}
```

## Exemple 7 : Outbox Pattern

```javascript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createOrder(orderData) {
  // Step 1: Write order + outbox in same transaction
  const result = await prisma.$transaction(async (tx) => {
    // Create order
    const order = await tx.order.create({
      data: {
        userId: orderData.userId,
        total: orderData.total,
        items: { create: orderData.items },
      },
    });

    // Write to outbox
    await tx.outbox.create({
      data: {
        eventType: 'order.created',
        aggregateType: 'order',
        aggregateId: order.id,
        payload: order,
      },
    });

    return order;
  });

  return result;
}

// Publisher process (separate service)
async function publishOutboxEvents() {
  const producer = kafka.producer();
  await producer.connect();

  while (true) {
    const events = await prisma.outbox.findMany({
      where: { processedAt: null },
      take: 100,
      orderBy: { createdAt: 'asc' },
    });

    for (const event of events) {
      await producer.send({
        topic: event.eventType,
        messages: [{
          key: `${event.aggregateType}-${event.aggregateId}`,
          value: JSON.stringify(event.payload),
        }],
      });

      await prisma.outbox.update({
        where: { id: event.id },
        data: { processedAt: new Date() },
      });
    }

    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}
```

## Exemple 8 : Kafka — Exactly-Once semantics (EOS)

```javascript
const producer = kafka.producer({
  transactionalId: `order-producer-${process.env.HOSTNAME}`,
  maxInFlightRequests: 1,
  idempotent: true,
});

// Transactional produce
async function transactionalProduce() {
  await producer.connect();

  const transaction = await producer.transaction();
  try {
    await transaction.send({
      topic: 'orders',
      messages: [{ key: 'order-1', value: JSON.stringify({ id: 1 }) }],
    });

    await transaction.send({
      topic: 'payments',
      messages: [{ key: 'payment-1', value: JSON.stringify({ orderId: 1 }) }],
    });

    await transaction.commit();
  } catch (e) {
    await transaction.abort();
    throw e;
  }
}

// Transactional consume-process-produce
const consumer = kafka.consumer({ groupId: 'order-processor', maxWaitTimeInMs: 100 });

await consumer.subscribe({ topic: 'orders' });

await consumer.run({
  eachBatch: async ({ batch, resolveOffset, heartbeat, commitOffsetsIfNecessary }) => {
    const producer = kafka.producer({ transactionalId: `processor-${batch.topic}` });
    await producer.connect();

    for (const message of batch.messages) {
      const transaction = await producer.transaction();
      try {
        const order = JSON.parse(message.value.toString());
        const result = await processOrder(order);

        await transaction.send({
          topic: 'processed-orders',
          messages: [{ key: message.key, value: JSON.stringify(result) }],
        });

        await transaction.commit();
        await resolveOffset(message.offset);
        await heartbeat();
      } catch (e) {
        await transaction.abort();
        throw e;
      }
    }

    await commitOffsetsIfNecessary();
    await producer.disconnect();
  },
});
```

## Exemple 9 : Redis Streams — Event store

```javascript
import Redis from 'ioredis';

class EventStore {
  constructor(redisUrl) {
    this.redis = new Redis(redisUrl);
  }

  async append(stream, event) {
    return this.redis.xadd(
      stream,
      'MAXLEN', '~', 10000, // trim to ~10000 entries
      '*',                   // auto-generated ID
      'type', event.type,
      'data', JSON.stringify(event.data),
      'metadata', JSON.stringify(event.metadata || {}),
      'timestamp', Date.now()
    );
  }

  async *readStream(stream, start = '0', count = 100) {
    let lastId = start;

    while (true) {
      const results = await this.redis.xread(
        'COUNT', count,
        'STREAMS', stream, lastId
      );

      if (!results) break;

      for (const [, messages] of results) {
        for (const [id, fields] of messages) {
          yield {
            id,
            type: fields[1],      // fields are key1, val1, key2, val2...
            data: JSON.parse(fields[3]),
            metadata: JSON.parse(fields[5]),
            timestamp: parseInt(fields[7]),
          };
          lastId = id;
        }
      }

      if (results.length < count) break;
    }
  }

  async createConsumerGroup(stream, group) {
    try {
      await this.redis.xgroup('CREATE', stream, group, '$', 'MKSTREAM');
    } catch (e) {
      if (!e.message.includes('BUSYGROUP')) throw e;
    }
  }

  async consume(stream, group, consumer, handler) {
    while (true) {
      const results = await this.redis.xreadgroup(
        'GROUP', group, consumer,
        'COUNT', 10,
        'BLOCK', 2000,
        'STREAMS', stream, '>'
      );

      if (results) {
        for (const [, messages] of results) {
          for (const [id, fields] of messages) {
            const event = {
              id,
              type: fields[1],
              data: JSON.parse(fields[3]),
            };
            await handler(event);
            await this.redis.xack(stream, group, id);
          }
        }
      }
    }
  }
}
```

## Exemple 10 : Saga — Choreography Pattern

```javascript
// Order Service
async function createOrderSaga(orderData) {
  const order = await db.orders.create(orderData);

  await producer.send({
    topic: 'saga.orders',
    messages: [{
      key: `order-${order.id}`,
      value: JSON.stringify({
        sagaId: order.id,
        step: 'order.created',
        data: order,
      }),
    }],
  });
}

consumer.run({
  eachMessage: async ({ message }) => {
    const event = JSON.parse(message.value.toString());

    switch (event.step) {
      case 'payment.completed':
        await db.orders.update(event.sagaId, { status: 'paid' });
        break;

      case 'payment.failed':
        await db.orders.update(event.sagaId, { status: 'cancelled' });
        // Compensating action: release inventory
        await producer.send({ topic: 'saga.inventory', messages: [{
          key: `order-${event.sagaId}`,
          value: JSON.stringify({ sagaId: event.sagaId, step: 'inventory.release' }),
        }]});
        break;

      case 'inventory.reserved':
        await db.orders.update(event.sagaId, { status: 'confirmed' });
        break;

      case 'inventory.failed':
        // Compensating action: cancel payment
        await producer.send({ topic: 'saga.payments', messages: [{
          key: `order-${event.sagaId}`,
          value: JSON.stringify({ sagaId: event.sagaId, step: 'payment.refund' }),
        }]});
        break;
    }
  },
});
```
