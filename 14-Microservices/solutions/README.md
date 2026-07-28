# Corrigés — Microservices

## TP 1 : API Gateway avec résilience

### Gateway complète

```javascript
// gateway.js
import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import CircuitBreaker from 'opossum';
import { Bulkhead, retry, exponentialBackoff } from 'cockatiel';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';

const app = express();

// Configuration des services
const serviceConfigs = {
  users: { target: 'http://user-service:3001', maxConnections: 10, queueSize: 50 },
  orders: { target: 'http://order-service:3002', maxConnections: 10, queueSize: 50 },
  payments: { target: 'http://payment-service:3003', maxConnections: 10, queueSize: 50 },
};

// Middleware: Correlation ID
app.use((req, res, next) => {
  req.correlationId = req.headers['x-correlation-id'] || uuid();
  res.set('x-correlation-id', req.correlationId);
  next();
});

// Middleware: Auth
app.use('/api/*', (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(403).json({ error: 'Invalid token' });
  }
});

// Rate limiting
app.use(rateLimit({
  windowMs: 60000,
  max: 100,
  keyGenerator: (req) => req.ip,
}));

// Créer les proxys avec résilience
for (const [name, config] of Object.entries(serviceConfigs)) {
  const breaker = new CircuitBreaker(
    async (req, res, next) => {
      return new Promise((resolve, reject) => {
        const proxy = createProxyMiddleware({
          target: config.target,
          changeOrigin: true,
          timeout: 3000,
          on: {
            proxyReq: (proxyReq) => {
              proxyReq.setHeader('x-correlation-id', req.correlationId);
            },
            error: (err) => reject(err),
            proxyRes: (proxyRes) => resolve(proxyRes),
          },
        });
        proxy(req, res, next);
      });
    },
    {
      timeout: 3000,
      errorThresholdPercentage: 50,
      resetTimeout: 30000,
      name,
      volumeThreshold: 5,
    }
  );

  breaker.fallback((req, res) => {
    res.status(503).json({
      error: `${name} service unavailable`,
      correlationId: req.correlationId,
      queued: true,
    });
  });

  const bulkhead = new Bulkhead(config.maxConnections, config.queueSize);

  const retryPolicy = retry(1)
    .delay(exponentialBackoff({ initialDelay: 200, maxDelay: 1000 }))
    .breakWhen((err) => err.status === 400);

  const pipeline = retryPolicy.wrap(breaker, bulkhead);

  app.use(`/api/${name}`, async (req, res, next) => {
    try {
      await pipeline.execute(() => breaker.fire(req, res, next));
    } catch (error) {
      res.status(503).json({ error: 'Service temporarily unavailable' });
    }
  });
}

// Health endpoint
app.get('/health', async (req, res) => {
  const checks = {};
  let allHealthy = true;

  for (const [name, config] of Object.entries(serviceConfigs)) {
    try {
      const response = await axios.get(`${config.target}/health`, { timeout: 3000 });
      checks[name] = response.status === 200 ? 'healthy' : 'degraded';
    } catch {
      checks[name] = 'unhealthy';
      allHealthy = false;
    }
  }

  res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? 'healthy' : 'degraded',
    checks,
    timestamp: new Date().toISOString(),
  });
});

// Stats endpoint
app.get('/circuit-stats', (req, res) => {
  const stats = {};
  for (const [name] of Object.entries(serviceConfigs)) {
    const breaker = circuitBreakers.get(name);
    stats[name] = {
      state: breaker.status,
      failures: breaker.failureCount,
      successes: breaker.successCount,
      cooldown: breaker.openedAt,
    };
  }
  res.json(stats);
});
```

---

## TP 2 : Saga Choreography

### Order Service (extrait)

```javascript
// order-service/src/saga.js
import { Kafka } from 'kafkajs';

export class OrderSaga {
  constructor() {
    this.kafka = new Kafka({ clientId: 'order-service', brokers: ['kafka:9092'] });
    this.producer = this.kafka.producer();
  }

  async createOrder(data) {
    const order = await db.orders.create({
      userId: data.userId,
      items: data.items,
      total: data.total,
      status: 'pending',
    });

    // Step 1: Publish OrderCreated
    await this.publish('saga.orders', {
      sagaId: order.id,
      step: 'order.created',
      data: order,
      timestamp: Date.now(),
    });

    return order;
  }

  async startConsumer() {
    const consumer = this.kafka.consumer({ groupId: 'order-saga' });
    await consumer.connect();
    await consumer.subscribe({ topics: ['saga.payments', 'saga.inventory', 'saga.shipping'] });

    await consumer.run({
      eachMessage: async ({ topic, message }) => {
        const event = JSON.parse(message.value.toString());

        switch (event.step) {
          case 'payment.completed':
            await this.onPaymentCompleted(event);
            break;
          case 'payment.failed':
            await this.onPaymentFailed(event);
            break;
          case 'inventory.reserved':
            await this.onInventoryReserved(event);
            break;
          case 'inventory.failed':
            await this.onInventoryFailed(event);
            break;
          case 'shipping.scheduled':
            await this.onShippingScheduled(event);
            break;
          case 'shipping.failed':
            await this.onShippingFailed(event);
            break;
        }
      },
    });
  }

  async onPaymentCompleted(event) {
    await db.orders.update(event.sagaId, { status: 'paid' });
    await this.publish('saga.inventory', {
      sagaId: event.sagaId,
      step: 'inventory.reserve',
      data: event.data,
    });
  }

  async onPaymentFailed(event) {
    // Compensation: cancel order
    await db.orders.update(event.sagaId, { status: 'cancelled' });
    // No need to compensate further since nothing else happened
  }

  async onInventoryFailed(event) {
    // Compensation: cancel payment
    await this.publish('saga.payments', {
      sagaId: event.sagaId,
      step: 'payment.refund',
      data: event.data,
    });
    await db.orders.update(event.sagaId, { status: 'cancelled' });
  }

  async publish(topic, message) {
    await this.producer.send({
      topic,
      messages: [{ key: `saga-${message.sagaId}`, value: JSON.stringify(message) }],
    });
  }
}
```

### Payment Service (extrait)

```javascript
// payment-service/src/saga.js
consumer.run({
  eachMessage: async ({ message }) => {
    const event = JSON.parse(message.value.toString());

    if (event.step === 'payment.process') {
      try {
        const payment = await stripe.charge(event.data.total);
        await publish('saga.payments', {
          sagaId: event.sagaId,
          step: 'payment.completed',
          data: { ...event.data, paymentId: payment.id },
        });
      } catch (error) {
        await publish('saga.payments', {
          sagaId: event.sagaId,
          step: 'payment.failed',
          data: event.data,
          error: error.message,
        });
      }
    }

    if (event.step === 'payment.refund') {
      await stripe.refund(event.data.paymentId);
    }
  },
});
```
