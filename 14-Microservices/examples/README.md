# Exemples — Microservices

## Exemple 1 : API Gateway avec Express

```javascript
import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';

const app = express();

// Rate limiting global
app.use(rateLimit({ windowMs: 60000, max: 1000 }));

// Auth middleware
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(403).json({ error: 'Invalid token' });
  }
}

// Service routing
const services = {
  '/api/users': { target: 'http://user-service:3001' },
  '/api/orders': { target: 'http://order-service:3002' },
  '/api/payments': { target: 'http://payment-service:3003' },
  '/api/inventory': { target: 'http://inventory-service:3004' },
};

for (const [path, config] of Object.entries(services)) {
  app.use(path, authenticate, createProxyMiddleware({
    target: config.target,
    changeOrigin: true,
    timeout: 5000,
    proxyTimeout: 5000,
    onError: (err, req, res) => {
      res.status(503).json({ error: 'Service unavailable' });
    },
  }));
}

app.listen(8080);
```

## Exemple 2 : Circuit Breaker avec opossum

```javascript
import CircuitBreaker from 'opossum';
import axios from 'axios';
import express from 'express';

// Payment service circuit breaker
const paymentBreaker = new CircuitBreaker(
  async (amount, currency) => {
    const { data } = await axios.post('http://payment-service/charge', {
      amount, currency,
    });
    return data;
  },
  {
    timeout: 5000,
    errorThresholdPercentage: 50,
    resetTimeout: 30000,
    name: 'payment-service',
    rollingCountTimeout: 30000,
    rollingCountBuckets: 10,
  }
);

// Events
paymentBreaker.on('open', () => console.warn('⚠ Payment circuit OPEN'));
paymentBreaker.on('halfOpen', () => console.log('⏳ Payment circuit HALF-OPEN'));
paymentBreaker.on('close', () => console.log('✅ Payment circuit CLOSED'));

// Fallback
paymentBreaker.fallback((amount) => ({
  status: 'queued',
  message: 'Payment queued for later processing',
  amount,
}));

// Health endpoint for monitoring
paymentBreaker.on('open', () => {
  // Alert PagerDuty / Slack
});

// Express route
const app = express();
app.post('/api/charge', async (req, res) => {
  try {
    const result = await paymentBreaker.fire(req.body.amount, req.body.currency);
    res.json({ status: 'success', transaction: result });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      message: 'Payment service unavailable, payment queued',
    });
  }
});

// Stats endpoint
app.get('/api/circuit-stats', (req, res) => {
  res.json({
    name: paymentBreaker.name,
    state: paymentBreaker.status,
    stats: paymentBreaker.stats,
    failures: paymentBreaker.failureCount,
    successes: paymentBreaker.successCount,
    cooldown: paymentBreaker.openedAt,
  });
});
```

## Exemple 3 : gRPC Server (Node.js)

```protobuf
// proto/user.proto
syntax = "proto3";

service UserService {
  rpc GetUser (GetUserRequest) returns (User);
  rpc ListUsers (ListUsersRequest) returns (stream User);
  rpc CreateUser (CreateUserRequest) returns (User);
}

message GetUserRequest {
  string id = 1;
}

message User {
  string id = 1;
  string name = 2;
  string email = 3;
  repeated string roles = 4;
  int64 created_at = 5;
}

message ListUsersRequest {
  int32 page = 1;
  int32 limit = 2;
}

message CreateUserRequest {
  string name = 1;
  string email = 2;
  string password = 3;
}
```

```javascript
// server.js
import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';

const packageDef = protoLoader.loadSync('./proto/user.proto');
const proto = grpc.loadPackageDefinition(packageDef);

const server = new grpc.Server();

server.addService(proto.UserService.service, {
  GetUser: async (call, callback) => {
    const user = await db.users.findById(call.request.id);
    callback(null, user);
  },

  ListUsers: async (call) => {
    const users = await db.users.findAll({ page: call.request.page, limit: call.request.limit });
    for (const user of users) {
      call.write(user);
    }
    call.end();
  },

  CreateUser: async (call, callback) => {
    const user = await db.users.create(call.request);
    callback(null, user);
  },
});

server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), () => {
  console.log('gRPC server running on :50051');
});
```

## Exemple 4 : gRPC Client

```javascript
import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';

const packageDef = protoLoader.loadSync('./proto/user.proto');
const proto = grpc.loadPackageDefinition(packageDef);

const client = new proto.UserService(
  'user-service:50051',
  grpc.credentials.createInsecure()
);

// Unary call
client.GetUser({ id: '123' }, (error, user) => {
  if (error) console.error(error);
  else console.log('User:', user.name);
});

// Server streaming
const call = client.ListUsers({ page: 1, limit: 10 });
call.on('data', (user) => console.log('User:', user.name));
call.on('end', () => console.log('Stream ended'));

// With deadline (timeout)
client.GetUser({ id: '123' }, {
  deadline: Date.now() + 5000,
}, callback);
```

## Exemple 5 : Distributed Tracing avec OpenTelemetry

```javascript
// tracing.js
import { NodeTracerProvider } from '@opentelemetry/sdk-trace-node';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-base';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { ExpressInstrumentation } from '@opentelemetry/instrumentation-express';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { registerInstrumentations } from '@opentelemetry/instrumentation';

const provider = new NodeTracerProvider({
  resource: new Resource({
    [SemanticResourceAttributes.SERVICE_NAME]: 'order-service',
    [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]: process.env.NODE_ENV,
  }),
});

provider.addSpanProcessor(
  new BatchSpanProcessor(new OTLPTraceExporter({
    url: 'http://jaeger:4318/v1/traces',
  }))
);

provider.register();

registerInstrumentations({
  instrumentations: [
    new HttpInstrumentation(),
    new ExpressInstrumentation(),
  ],
});

// Custom span
import { trace } from '@opentelemetry/api';

const tracer = trace.getTracer('order-service');

async function createOrder(data) {
  const span = tracer.startSpan('createOrder', {
    attributes: {
      'order.userId': data.userId,
      'order.total': data.total,
    },
  });

  try {
    const order = await db.orders.create(data);
    span.setStatus({ code: SpanStatusCode.OK });
    return order;
  } catch (error) {
    span.setStatus({ code: SpanStatusCode.ERROR, message: error.message });
    span.recordException(error);
    throw error;
  } finally {
    span.end();
  }
}
```

## Exemple 6 : Saga Orchestrator

```javascript
export class CreateOrderSaga {
  constructor() {
    this.steps = [
      { name: 'createOrder', action: this.createOrder, compensate: this.cancelOrder },
      { name: 'reserveInventory', action: this.reserveInventory, compensate: this.releaseInventory },
      { name: 'processPayment', action: this.processPayment, compensate: this.refundPayment },
      { name: 'confirmOrder', action: this.confirmOrder, compensate: null },
    ];
  }

  async execute(orderData) {
    const sagaId = generateUUID();
    const context = { sagaId, orderData, completedSteps: [] };

    try {
      for (const step of this.steps) {
        console.log(`Executing step: ${step.name}`);
        await step.action.call(this, context);
        context.completedSteps.push(step);
      }
      console.log(`✅ Saga ${sagaId} completed successfully`);
      return { success: true, orderId: context.orderId };
    } catch (error) {
      console.error(`❌ Saga ${sagaId} failed at step ${error.step}`);
      await this.compensate(context, error.step);
      return { success: false, error: error.message };
    }
  }

  async compensate(context, failedStepName) {
    const reversedSteps = [...context.completedSteps].reverse();
    for (const step of reversedSteps) {
      if (step.compensate) {
        try {
          console.log(`Compensating step: ${step.name}`);
          await step.compensate.call(this, context);
        } catch (error) {
          console.error(`Compensation failed for ${step.name}:`, error);
        }
      }
    }
  }

  async createOrder(ctx) {
    const order = await db.orders.create(ctx.orderData);
    ctx.orderId = order.id;
  }

  async cancelOrder(ctx) {
    await db.orders.update(ctx.orderId, { status: 'cancelled' });
  }

  async reserveInventory(ctx) {
    await axios.post('http://inventory-service/reserve', {
      orderId: ctx.orderId,
      items: ctx.orderData.items,
    });
  }

  async releaseInventory(ctx) {
    await axios.post('http://inventory-service/release', {
      orderId: ctx.orderId,
    });
  }

  // ... autres étapes
}
```

## Exemple 7 : Health Check aggregator

```javascript
import express from 'express';
import axios from 'axios';

const app = express();

const services = {
  'user-service': 'http://user-service:3001/health',
  'order-service': 'http://order-service:3002/health',
  'payment-service': 'http://payment-service:3003/health',
  'inventory-service': 'http://inventory-service:3004/health',
};

app.get('/health', async (req, res) => {
  const results = await Promise.allSettled(
    Object.entries(services).map(async ([name, url]) => {
      const start = Date.now();
      const response = await axios.get(url, { timeout: 3000 });
      return {
        service: name,
        status: response.status === 200 ? 'healthy' : 'degraded',
        latency: Date.now() - start,
      };
    })
  );

  const health = results.map(r =>
    r.status === 'fulfilled' ? r.value : {
      service: 'unknown',
      status: 'unhealthy',
      error: r.reason.message,
    }
  );

  const allHealthy = health.every(h => h.status === 'healthy');
  res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? 'healthy' : 'degraded',
    checks: health,
    timestamp: new Date().toISOString(),
  });
});
```

## Exemple 8 : Externalized Configuration (Config Server)

```javascript
// config/config-manager.js
import axios from 'axios';

class ConfigManager {
  constructor() {
    this.cache = new Map();
    this.watchInterval = 30000; // 30s refresh
  }

  async connect(configServerUrl) {
    this.configServer = configServerUrl;
    await this.refresh();
    setInterval(() => this.refresh(), this.watchInterval);
  }

  async refresh() {
    try {
      const { data } = await axios.get(`${this.configServer}/config`, {
        params: {
          application: process.env.APP_NAME,
          profile: process.env.NODE_ENV,
        },
      });
      this.cache = new Map(Object.entries(data));
      console.log('Configuration refreshed');
    } catch (error) {
      console.error('Config refresh failed, using cached values');
    }
  }

  get(key, defaultValue = undefined) {
    return this.cache.get(key) ?? defaultValue;
  }

  getDatabaseConfig() {
    return {
      host: this.get('db.host', 'localhost'),
      port: parseInt(this.get('db.port', '5432')),
      database: this.get('db.name', 'app'),
      user: this.get('db.user', 'postgres'),
      password: this.get('db.password'),
    };
  }
}

export const config = new ConfigManager();
```

## Exemple 9 : Rate Limiter distribué (Redis)

```javascript
import Redis from 'ioredis';

class DistributedRateLimiter {
  constructor(redisUrl) {
    this.redis = new Redis(redisUrl);
  }

  async check(serviceName, clientId, maxRequests, windowMs) {
    const key = `ratelimit:${serviceName}:${clientId}:${Math.floor(Date.now() / windowMs)}`;
    const count = await this.redis.incr(key);

    if (count === 1) {
      await this.redis.expire(key, Math.ceil(windowMs / 1000));
    }

    return count <= maxRequests;
  }

  async middleware(serviceName, maxRequests, windowMs) {
    return async (req, res, next) => {
      const clientId = req.ip || req.user?.id || 'anonymous';
      const allowed = await this.check(serviceName, clientId, maxRequests, windowMs);

      if (!allowed) {
        return res.status(429).json({
          error: 'Rate limit exceeded',
          retryAfter: Math.ceil(windowMs / 1000),
        });
      }

      next();
    };
  }
}
```

## Exemple 10 : Service Discovery avec Consul

```javascript
import Consul from 'consul';
import express from 'express';

class ServiceRegistry {
  constructor() {
    this.consul = new Consul({
      host: process.env.CONSUL_HOST || 'consul',
      port: 8500,
    });
  }

  async register(name, port, healthEndpoint = '/health') {
    const id = `${name}-${process.env.HOSTNAME || port}`;

    await this.consul.agent.service.register({
      id,
      name,
      address: this.getLocalIP(),
      port,
      check: {
        http: `http://${this.getLocalIP()}:${port}${healthEndpoint}`,
        interval: '10s',
        timeout: '5s',
        deregistercriticalserviceafter: '30s',
      },
      tags: ['v1', process.env.NODE_ENV],
    });

    console.log(`Registered ${name} with Consul (id: ${id})`);
  }

  async discover(serviceName) {
    const services = await this.consul.catalog.service.nodes(serviceName);
    if (!services.length) throw new Error(`Service ${serviceName} not found`);

    // Random load balancing
    const node = services[Math.floor(Math.random() * services.length)];
    return `http://${node.ServiceAddress || node.Address}:${node.ServicePort}`;
  }

  async watch(serviceName, callback) {
    const watcher = this.consul.watch({
      method: this.consul.health.service,
      options: { service: serviceName, passing: true },
    });

    watcher.on('change', (data) => {
      const endpoints = data.map(node => ({
        url: `http://${node.Node.Address}:${node.Service.Port}`,
        tags: node.Service.Tags,
      }));
      callback(endpoints);
    });

    watcher.on('error', console.error);
    return watcher;
  }

  getLocalIP() {
    const os = require('os');
    const interfaces = os.networkInterfaces();
    for (const iface of Object.values(interfaces)) {
      for (const addr of iface) {
        if (addr.family === 'IPv4' && !addr.internal) return addr.address;
      }
    }
    return '127.0.0.1';
  }
}

export const registry = new ServiceRegistry();
```
