# Corrigés — Message Queues

## TP 1 : Système de notification RabbitMQ

### Structure du projet

```
notification-service/
├── src/
│   ├── producer.js          # Event publisher API
│   ├── consumers/
│   │   ├── email-consumer.js
│   │   ├── sms-consumer.js
│   │   └── push-consumer.js
│   ├── config/
│   │   └── rabbitmq.js       # Connection + setup
│   └── monitor.js            # Queue monitoring
├── docker-compose.yml
└── package.json
```

### RabbitMQ Setup

```javascript
// config/rabbitmq.js
import amqp from 'amqplib';

export class RabbitMQConfig {
  async setup() {
    this.conn = await amqp.connect(process.env.RABBITMQ_URL);
    this.channel = await this.conn.createChannel();

    // Notification exchange
    await this.channel.assertExchange('notifications', 'topic', {
      durable: true,
    });

    // Queues
    await this.channel.assertQueue('email.queue', {
      durable: true,
      deadLetterExchange: '',
      deadLetterRoutingKey: 'notifications.dlq',
      messageTtl: 86400000, // 24h
    });

    await this.channel.assertQueue('sms.queue', {
      durable: true,
      deadLetterExchange: '',
      deadLetterRoutingKey: 'notifications.dlq',
    });

    await this.channel.assertQueue('push.queue', {
      durable: true,
      deadLetterExchange: '',
      deadLetterRoutingKey: 'notifications.dlq',
    });

    // DLQ
    await this.channel.assertQueue('notifications.dlq', {
      durable: true,
    });

    // Bindings
    await this.channel.bindQueue('email.queue', 'notifications', 'notification.email.*');
    await this.channel.bindQueue('sms.queue', 'notifications', 'notification.sms.*');
    await this.channel.bindQueue('push.queue', 'notifications', 'notification.push.*');

    return this.channel;
  }
}
```

### Producer

```javascript
// producer.js
import express from 'express';
import { RabbitMQConfig } from './config/rabbitmq.js';

const app = express();
app.use(express.json());

const rabbit = new RabbitMQConfig();
const channel = await rabbit.setup();

app.post('/api/events', async (req, res) => {
  const { type, userId, data } = req.body;

  const event = {
    id: generateUUID(),
    type,
    userId,
    data,
    priority: data.priority || 'normal',
    timestamp: Date.now(),
  };

  // Determine routing key
  const routingKeys = {
    'order.created': ['notification.email.order', 'notification.push.order'],
    'payment.received': ['notification.email.payment'],
    'delivery.shipped': ['notification.email.delivery', 'notification.sms.delivery', 'notification.push.delivery'],
  };

  const keys = routingKeys[type] || ['notification.email.general'];

  for (const key of keys) {
    channel.publish('notifications', key, Buffer.from(JSON.stringify(event)), {
      persistent: true,
      priority: event.priority === 'high' ? 10 : event.priority === 'normal' ? 5 : 1,
    });
  }

  res.status(201).json({ eventId: event.id });
});
```

### Consumer with retry

```javascript
// consumers/email-consumer.js
import { RabbitMQConfig } from '../config/rabbitmq.js';

class EmailConsumer {
  async start() {
    const rabbit = new RabbitMQConfig();
    const channel = await rabbit.setup();

    channel.prefetch(5);
    channel.consume('email.queue', async (msg) => {
      const event = JSON.parse(msg.content.toString());
      const retryCount = msg.properties.headers['x-retry-count'] || 0;

      try {
        await this.sendEmail(event);
        console.log(`✓ Email sent for event ${event.id}`);
        channel.ack(msg);
      } catch (error) {
        if (retryCount < 3) {
          const delay = Math.pow(2, retryCount) * 1000;
          console.log(`Retry ${retryCount + 1} for event ${event.id} in ${delay}ms`);
          setTimeout(() => {
            channel.sendToQueue('email.queue', msg.content, {
              headers: { ...msg.properties.headers, 'x-retry-count': retryCount + 1 },
              persistent: true,
            });
            channel.ack(msg);
          }, delay);
        } else {
          console.error(`✗ Event ${event.id} sent to DLQ after 3 retries`);
          channel.reject(msg, false);
        }
      }
    });
  }

  async sendEmail(event) {
    // Simulate email sending
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000));
    if (Math.random() < 0.1) throw new Error('Email provider error');
    console.log(`[Email] To: ${event.userId}, Subject: ${event.type}`);
  }
}
```

---

## TP 2 : Pipeline Kafka Streams

### Métrics Producer

```javascript
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'metrics-collector', brokers: ['localhost:9092'] });
const producer = kafka.producer();

async function generateMetrics() {
  await producer.connect();

  const servers = ['server-01', 'server-02', 'server-03'];
  const metricTypes = ['cpu', 'memory', 'disk', 'network'];

  setInterval(async () => {
    for (const server of servers) {
      for (const metric of metricTypes) {
        await producer.send({
          topic: 'raw-metrics',
          messages: [{
            key: `${server}:${metric}`,
            value: JSON.stringify({
              serverId: server,
              metricType: metric,
              value: generateMetricValue(metric),
              timestamp: Date.now(),
            }),
          }],
        });
      }
    }
  }, 1000);
}

function generateMetricValue(type) {
  switch (type) {
    case 'cpu': return Math.random() * 100;
    case 'memory': return 40 + Math.random() * 40;
    case 'disk': return 30 + Math.random() * 20;
    case 'network': return Math.random() * 1000;
  }
}
```

### Aggregation Stream Processor

```javascript
import { Kafka } from 'kafkajs';

class MetricsAggregator {
  constructor() {
    this.windows = {
      '1m': 60000,
      '5m': 300000,
      '1h': 3600000,
    };
    this.stores = {};
  }

  async start() {
    const consumer = kafka.consumer({ groupId: 'metrics-aggregator' });
    const producer = kafka.producer();

    await consumer.connect();
    await producer.connect();
    await consumer.subscribe({ topic: 'raw-metrics' });

    await consumer.run({
      eachMessage: async ({ message }) => {
        const metric = JSON.parse(message.value.toString());
        const windowKey = `${metric.serverId}:${metric.metricType}`;

        for (const [windowName, windowMs] of Object.entries(this.windows)) {
          const store = this.getStore(windowName);
          const slot = Math.floor(metric.timestamp / windowMs);

          if (!store[windowKey]) store[windowKey] = {};
          if (!store[windowKey][slot]) {
            store[windowKey][slot] = { values: [], count: 0 };
          }

          store[windowKey][slot].values.push(metric.value);
          store[windowKey][slot].count++;

          // Emit aggregated metrics
          if (store[windowKey][slot].count >= 10) {
            const agg = this.aggregate(store[windowKey][slot].values);
            await producer.send({
              topic: 'aggregated-metrics',
              messages: [{
                key: `${windowKey}:${windowName}`,
                value: JSON.stringify({
                  serverId: metric.serverId,
                  metricType: metric.metricType,
                  window: windowName,
                  ...agg,
                  timestamp: slot * windowMs,
                }),
              }],
            });
            store[windowKey][slot].values = [];
          }
        }
      },
    });
  }

  aggregate(values) {
    const sorted = [...values].sort((a, b) => a - b);
    return {
      avg: values.reduce((s, v) => s + v, 0) / values.length,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      count: values.length,
    };
  }

  getStore(name) {
    if (!this.stores[name]) this.stores[name] = {};
    return this.stores[name];
  }
}
```

### Alert Engine

```javascript
class AlertEngine {
  constructor() {
    this.rules = [
      { metric: 'cpu', condition: '>', threshold: 80, window: '5m', severity: 'warning' },
      { metric: 'cpu', condition: '>', threshold: 95, window: '1m', severity: 'critical' },
      { metric: 'memory', condition: '>', threshold: 90, window: '5m', severity: 'warning' },
      { metric: 'disk', condition: '>', threshold: 85, window: '1h', severity: 'warning' },
    ];
    this.suppressed = new Map(); // alert dedup
  }

  async start() {
    const consumer = kafka.consumer({ groupId: 'alert-engine' });
    const producer = kafka.producer();

    await consumer.connect();
    await producer.connect();
    await consumer.subscribe({ topic: 'aggregated-metrics' });

    await consumer.run({
      eachMessage: async ({ message }) => {
        const metric = JSON.parse(message.value.toString());

        for (const rule of this.rules) {
          if (metric.metricType !== rule.metric) continue;
          if (metric.window !== rule.window) continue;

          const triggered = rule.condition === '>'
            ? metric.avg > rule.threshold
            : metric.avg < rule.threshold;

          if (triggered) {
            const alertKey = `${metric.serverId}:${rule.metric}:${rule.condition}${rule.threshold}`;
            const lastAlert = this.suppressed.get(alertKey);

            if (!lastAlert || Date.now() - lastAlert > 300000) { // 5 min dedup
              await producer.send({
                topic: 'alerts',
                messages: [{
                  key: alertKey,
                  value: JSON.stringify({
                    serverId: metric.serverId,
                    metric: rule.metric,
                    value: metric.avg,
                    threshold: rule.threshold,
                    severity: rule.severity,
                    timestamp: Date.now(),
                  }),
                }],
              });
              this.suppressed.set(alertKey, Date.now());
            }
          }
        }
      },
    });
  }
}
```
