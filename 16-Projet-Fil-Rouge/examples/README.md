# Exemples — Projet Fil Rouge

## Exemple 1 : Docker Compose complet

```yaml
# docker-compose.yml
version: '3.8'

networks:
  ebp-network:
    driver: bridge

volumes:
  postgres-data:
  redis-data:

services:
  # API Gateway
  gateway:
    build:
      context: ./apps/gateway
      target: runner
    ports:
      - "8080:8080"
    environment:
      NODE_ENV: development
      JWT_SECRET: dev-secret-change-in-prod
      LOG_LEVEL: debug
    depends_on:
      - auth-service
      - user-service
      - order-service
    networks:
      - ebp-network

  # Auth Service
  auth-service:
    build:
      context: ./apps/auth-service
      target: runner
    ports:
      - "3001:3001"
    environment:
      DATABASE_URL: postgresql://ebp:ebp@postgres:5432/ebp
      REDIS_URL: redis://redis:6379
      JWT_SECRET: dev-secret-change-in-prod
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
    networks:
      - ebp-network

  # User Service
  user-service:
    build:
      context: ./apps/user-service
      target: runner
    ports:
      - "3002:3002"
    environment:
      DATABASE_URL: postgresql://ebp:ebp@postgres:5432/ebp
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - ebp-network

  # Order Service
  order-service:
    build:
      context: ./apps/order-service
      target: runner
    ports:
      - "3003:3003"
    environment:
      DATABASE_URL: postgresql://ebp:ebp@postgres:5432/ebp
      KAFKA_BROKERS: kafka:9092
    depends_on:
      postgres:
        condition: service_healthy
      kafka:
        condition: service_healthy
    networks:
      - ebp-network

  # Payment Service (Python)
  payment-service:
    build:
      context: ./apps/payment-service
    ports:
      - "3004:3004"
    environment:
      DATABASE_URL: postgresql://ebp:ebp@postgres:5432/ebp
      STRIPE_API_KEY: sk_test_xxx
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - ebp-network

  # Notification Service (Go)
  notification-service:
    build:
      context: ./apps/notification-service
    ports:
      - "3005:3005"
    environment:
      KAFKA_BROKERS: kafka:9092
      SENDGRID_API_KEY: ${SENDGRID_API_KEY}
    depends_on:
      kafka:
        condition: service_healthy
    networks:
      - ebp-network

  # Infrastructure
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ebp
      POSTGRES_USER: ebp
      POSTGRES_PASSWORD: ebp
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ebp"]
      interval: 5s
      timeout: 5s
      retries: 5
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - ebp-network

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
    volumes:
      - redis-data:/data
    networks:
      - ebp-network

  kafka:
    image: confluentinc/cp-kafka:7.6.0
    ports:
      - "9092:9092"
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
    depends_on:
      - zookeeper
    healthcheck:
      test: ["CMD", "kafka-topics", "--list", "--bootstrap-server", "localhost:9092"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - ebp-network

  zookeeper:
    image: confluentinc/cp-zookeeper:7.6.0
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_TICK_TIME: 2000
    networks:
      - ebp-network
```

## Exemple 2 : Nx — Library partagée

```typescript
// libs/shared/src/types/index.ts
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export type UserRole = 'admin' | 'manager' | 'user';

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  total: number;
  currency: string;
  items: OrderItem[];
  createdAt: string;
}

export type OrderStatus = 'PENDING' | 'PAID' | 'CONFIRMED' | 'SHIPPED' | 'CANCELLED';

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface ApiError {
  statusCode: number;
  message: string;
  correlationId: string;
  timestamp: string;
}
```

```typescript
// libs/shared/src/errors.ts
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource} not found`);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(401, message);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message);
  }
}

export class ValidationError extends AppError {
  constructor(details: unknown) {
    super(400, 'Validation failed', details);
  }
}
```

## Exemple 3 : Middleware partagé (correlation-id)

```typescript
// libs/shared/src/middleware/correlation.ts
import { Request, Response, NextFunction } from 'express';
import { v4 as uuid } from 'uuid';

export function correlationId(req: Request, res: Response, next: NextFunction) {
  const id = req.headers['x-correlation-id'] as string || uuid();
  req.correlationId = id;
  res.setHeader('x-correlation-id', id);
  next();
}

// Augmentation de type Express
declare global {
  namespace Express {
    interface Request {
      correlationId: string;
      user?: {
        id: string;
        role: string;
      };
    }
  }
}
```

## Exemple 4 : Script de déploiement local

```bash
#!/bin/bash
# tools/scripts/deploy-local.sh

set -e

echo "🏗️  Building services..."
npx nx run-many --target=build --all

echo "🐳 Starting infrastructure..."
docker compose up -d postgres redis kafka zookeeper

echo "⏳ Waiting for services to be healthy..."
sleep 10

echo "🚀 Starting microservices..."
docker compose up -d gateway auth-service user-service order-service payment-service notification-service

echo "🔄 Running database migrations..."
npx nx run auth-service:migrate
npx nx run user-service:migrate
npx nx run order-service:migrate

echo "✅ Local deployment complete!"
echo "   Gateway: http://localhost:8080"
echo "   Health:  http://localhost:8080/health"
echo "   Grafana: http://localhost:3001 (admin/admin)"
```

## Exemple 5 : Communication inter-service

```typescript
// libs/messaging/src/service-client.ts
export class ServiceClient {
  constructor(
    private baseUrl: string,
    private timeout = 5000
  ) {}

  async get<T>(path: string, correlationId?: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        'x-correlation-id': correlationId || uuid(),
      },
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new AppError(response.status, error.message);
    }

    return response.json();
  }

  async post<T>(path: string, body: unknown, correlationId?: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-correlation-id': correlationId || uuid(),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new AppError(response.status, error.message);
    }

    return response.json();
  }
}

// Usage in Order Service
const paymentClient = new ServiceClient('http://payment-service:3004');
const notificationClient = new ServiceClient('http://notification-service:3005');

const payment = await paymentClient.post('/charge', {
  userId: order.userId,
  amount: order.total,
  currency: order.currency,
}, req.correlationId);

await notificationClient.post('/send', {
  userId: order.userId,
  type: 'order.confirmed',
  channel: 'email',
}, req.correlationId);
```

## Exemple 6 : Script de test de charge (k6)

```javascript
// tools/load-tests/scenario.js
import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';
const errorRate = new Rate('errors');
const orderLatency = new Trend('order_latency');

export const options = {
  stages: [
    { duration: '2m', target: 50 },   // Ramp up
    { duration: '5m', target: 50 },   // Steady
    { duration: '2m', target: 100 },  // Spike
    { duration: '2m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000', 'p(99)<5000'],
    errors: ['rate<0.05'],
  },
};

// Simulate login once per VU
export function setup() {
  const res = http.post(`${BASE_URL}/api/v1/auth/login`, {
    email: 'test@ebp.com',
    password: 'test123',
  });
  return { token: res.json().accessToken };
}

export default function (data) {
  const headers = {
    Authorization: `Bearer ${data.token}`,
    'Content-Type': 'application/json',
  };

  group('Order Flow', () => {
    // Create order
    const createRes = http.post(`${BASE_URL}/api/v1/orders`, JSON.stringify({
      items: [
        { productId: 'prod-1', quantity: 2, price: 49.99 },
        { productId: 'prod-2', quantity: 1, price: 99.99 },
      ],
      currency: 'EUR',
    }), { headers });

    check(createRes, {
      'Order created successfully': (r) => r.status === 201,
    });

    orderLatency.add(createRes.timings.duration);
    errorRate.add(createRes.status !== 201);

    if (createRes.status === 201) {
      const orderId = createRes.json().id;

      // Get order
      const getRes = http.get(`${BASE_URL}/api/v1/orders/${orderId}`, { headers });
      check(getRes, { 'Order retrieved': (r) => r.status === 200 });
    }
  });

  sleep(1);
}
```

## Exemple 7 : Logging structuré commun

```typescript
// libs/shared/src/logger.ts
import pino from 'pino';

export function createLogger(service: string) {
  return pino({
    name: service,
    level: process.env.LOG_LEVEL || 'info',
    formatters: {
      level(label) {
        return { level: label };
      },
    },
    serializers: {
      req: (req) => ({
        method: req.method,
        url: req.url,
        correlationId: req.correlationId,
        userId: req.user?.id,
      }),
      res: (res) => ({
        statusCode: res.statusCode,
      }),
      err: pino.stdSerializers.err,
    },
    redact: {
      paths: ['req.headers.authorization', 'password', 'token', 'secret'],
      censor: '[REDACTED]',
    },
  });
}
```

## Exemple 8 : Makefile

```makefile
# Makefile
.PHONY: help install lint test build dev deploy clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies
	npm ci

lint: ## Run linting
	npx nx run-many --target=lint

test: ## Run tests
	npx nx run-many --target=test

test:coverage ## Test with coverage
	npx nx run-many --target=test --coverage

build: ## Build all services
	npx nx run-many --target=build --all

dev: ## Start development environment
	docker compose up -d postgres redis kafka zookeeper
	npx nx run-many --target=serve --all --parallel=6

deploy: ## Deploy to staging
	./tools/scripts/deploy-staging.sh

deploy:prod ## Deploy to production
	./tools/scripts/deploy-prod.sh

clean: ## Clean all artifacts
	npx nx reset
	rm -rf dist/ node_modules/
	docker compose down -v

db:migrate: ## Run migrations
	npx nx run-many --target=migrate

db:seed: ## Seed database
	npx nx run-many --target=seed

load:test: ## Run load tests
	k6 run tools/load-tests/scenario.js
```
