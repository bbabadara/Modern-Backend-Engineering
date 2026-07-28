# Exemples — Testing Backend

## Exemple 1 : Test unitaire (Vitest)

```javascript
// user-service.test.js
import { describe, it, expect, vi } from 'vitest';
import { UserService } from './user-service';
import { UserRepository } from './user-repository';

vi.mock('./user-repository');

describe('UserService', () => {
  it('should create a user', async () => {
    const repo = new UserRepository();
    vi.mocked(repo.save).mockResolvedValue({ id: 1, name: 'John' });

    const service = new UserService(repo);
    const user = await service.createUser({ name: 'John', email: 'john@test.com' });

    expect(repo.save).toHaveBeenCalledWith({ name: 'John', email: 'john@test.com' });
    expect(user).toEqual({ id: 1, name: 'John' });
  });

  it('should throw if email already exists', async () => {
    const repo = new UserRepository();
    vi.mocked(repo.findByEmail).mockResolvedValue({ id: 1 });
    vi.mocked(repo.save).mockRejectedValue(new Error('Email exists'));

    const service = new UserService(repo);
    await expect(service.createUser({ name: 'John', email: 'exists@test.com' }))
      .rejects.toThrow('Email exists');
  });
});
```

## Exemple 2 : Test d'intégration (PostgreSQL + Testcontainers)

```javascript
// user-repository.integration.test.js
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { Pool } from 'pg';
import { UserRepository } from './user-repository';

describe('UserRepository Integration', () => {
  let pool;
  let repo;

  beforeAll(async () => {
    const container = await new PostgreSqlContainer().start();
    pool = new Pool({ connectionString: container.getConnectionUri() });
    await pool.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE,
        name VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    repo = new UserRepository(pool);
  });

  it('should persist and retrieve a user', async () => {
    const created = await repo.create({ name: 'Alice', email: 'alice@test.com' });
    expect(created.id).toBeDefined();
    expect(created.name).toBe('Alice');

    const found = await repo.findById(created.id);
    expect(found.email).toBe('alice@test.com');
  });

  it('should enforce unique email', async () => {
    await repo.create({ name: 'Bob', email: 'bob@test.com' });
    await expect(repo.create({ name: 'Bob2', email: 'bob@test.com' }))
      .rejects.toThrow();
  });

  afterAll(async () => {
    await pool.end();
  });
});
```

## Exemple 3 : Test de charge (k6)

```javascript
// k6-load-test.js
import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const errorRate = new Rate('errors');
const responseTime = new Trend('response_time');

export const options = {
  stages: [
    { duration: '1m', target: 10 },   // warmup
    { duration: '3m', target: 100 },  // ramp up
    { duration: '5m', target: 100 },  // stress
    { duration: '2m', target: 200 },  // spike
    { duration: '2m', target: 0 },    // cool down
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000', 'p(99)<2000'],
    errors: ['rate<0.05'],
  }
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  group('User API', () => {
    // GET users
    const getRes = http.get(`${BASE_URL}/api/users`);
    check(getRes, {
      'GET /api/users status 200': (r) => r.status === 200,
      'GET /api/users fast enough': (r) => r.timings.duration < 500,
    });
    errorRate.add(getRes.status !== 200);
    responseTime.add(getRes.timings.duration);
    sleep(1);
  });

  group('Create User', () => {
    const payload = JSON.stringify({
      name: `User_${__VU}`,
      email: `user${__VU}@test.com`
    });
    const postRes = http.post(`${BASE_URL}/api/users`, payload, {
      headers: { 'Content-Type': 'application/json' }
    });
    check(postRes, {
      'POST /api/users status 201': (r) => r.status === 201,
    });
  });
}
```

## Exemple 4 : Test de contrat (Pact) — Provider

```javascript
// provider.pact.test.js
import { Verifier } from '@pact-foundation/pact';
import { app } from '../app';
import { server } from '../server';

describe('Pact Verification', () => {
  let apiServer;

  beforeAll(async () => {
    apiServer = app.listen(3000);
  });

  it('validates the expectations of UserService Consumer', async () => {
    const opts = {
      provider: 'UserService',
      providerBaseUrl: 'http://localhost:3000',
      pactUrls: [path.resolve(__dirname, '../pacts/webapp-userservice.json')],
      stateHandlers: {
        'user exists': async () => {
          await setupTestUser({ id: 1, name: 'John', email: 'john@test.com' });
        },
        'users exist': async () => {
          await setupTestUsers([{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }]);
        },
        'no users exist': async () => {
          await clearTestUsers();
        }
      }
    };

    await new Verifier(opts).verifyProvider();
  });

  afterAll(() => {
    apiServer.close();
  });
});
```

## Exemple 5 : Test E2E (Playwright pour API)

```javascript
// api.e2e.test.js
import { test, expect } from '@playwright/test';

const API = 'http://localhost:3000/api';

test.describe('User API E2E', () => {
  let authToken;

  test('should complete auth flow', async ({ request }) => {
    const loginRes = await request.post(`${API}/auth/login`, {
      data: { email: 'admin@test.com', password: 'admin123' }
    });
    expect(loginRes.ok()).toBeTruthy();
    const body = await loginRes.json();
    authToken = body.token;
  });

  test('should CRUD a document', async ({ request }) => {
    // Create
    const createRes = await request.post(`${API}/documents`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: { title: 'Test Doc', content: 'Hello' }
    });
    expect(createRes.status()).toBe(201);
    const doc = await createRes.json();

    // Read
    const getRes = await request.get(`${API}/documents/${doc.id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    expect(getRes.status()).toBe(200);

    // Update
    const updateRes = await request.put(`${API}/documents/${doc.id}`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: { title: 'Updated' }
    });
    expect(updateRes.status()).toBe(200);

    // Delete
    const deleteRes = await request.delete(`${API}/documents/${doc.id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    expect(deleteRes.status()).toBe(204);
  });
});
```

## Exemple 6 : Configuration Vitest avec coverage

```javascript
// vitest.config.js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./test/setup.js'],
    testTimeout: 10000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: ['src/**/*.js'],
      exclude: ['src/**/*.test.js', 'src/**/*.spec.js'],
      thresholds: {
        lines: 85,
        branches: 80,
        functions: 85,
        statements: 85,
      },
    },
  },
});
```

## Exemple 7 : Test de base de données avec rollback

```javascript
// test/setup.js
import { Pool } from 'pg';
import { randomUUID } from 'crypto';

let pool;
let schemas = [];

beforeAll(async () => {
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
});

beforeEach(async () => {
  const schema = `test_${randomUUID().replace(/-/g, '_')}`;
  await pool.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
  await pool.query(`SET search_path TO ${schema}`);
  schemas.push(schema);
});

afterEach(async () => {
  for (const schema of schemas) {
    await pool.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
  }
  schemas = [];
});

afterAll(async () => {
  await pool.end();
});
```

## Exemple 8 : Mocking d'API externe (Python + pytest)

```python
# test_user_service.py
import pytest
from unittest.mock import AsyncMock, patch
from user_service import UserService

@pytest.mark.asyncio
async def test_get_user_from_github():
    mock_response = {"login": "octocat", "id": 1, "name": "Octocat"}

    with patch("httpx.AsyncClient.get") as mock_get:
        mock_get.return_value = AsyncMock(
            status_code=200,
            json=lambda: mock_response
        )

        service = UserService()
        user = await service.get_github_user("octocat")

        assert user["login"] == "octocat"
        mock_get.assert_called_once_with(
            "https://api.github.com/users/octocat"
        )
```

## Exemple 9 : Test de validation (Zod)

```javascript
// validation.test.js
import { describe, it, expect } from 'vitest';
import { z } from 'zod';

const createUserSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 chars').max(128),
  age: z.number().int().positive().optional(),
});

describe('User Validation', () => {
  it('accepts valid input', () => {
    const result = createUserSchema.safeParse({
      email: 'test@test.com',
      password: 'strongPass123'
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email', () => {
    const result = createUserSchema.safeParse({
      email: 'not-an-email',
      password: 'strongPass123'
    });
    expect(result.success).toBe(false);
    expect(result.error.flatten().fieldErrors.email).toBeDefined();
  });

  it('rejects short password', () => {
    const result = createUserSchema.safeParse({
      email: 'test@test.com',
      password: '123'
    });
    expect(result.success).toBe(false);
  });
});
```

## Exemple 10 : Smoke test (vérification déploiement)

```javascript
// smoke.test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 1,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(99)<2000'],
    http_req_failed: ['rate<0.01'],
  }
};

const ENDPOINTS = [
  { method: 'GET', url: '/health', expectedStatus: 200 },
  { method: 'GET', url: '/api/v1/status', expectedStatus: 200 },
  { method: 'POST', url: '/api/v1/auth/login', expectedStatus: 401 },
];

export default function () {
  for (const ep of ENDPOINTS) {
    const res = http.request(ep.method, `${__ENV.BASE_URL}${ep.url}`);
    check(res, {
      [`${ep.method} ${ep.url} → ${ep.expectedStatus}`]: (r) =>
        r.status === ep.expectedStatus,
    });
  }
  sleep(1);
}
```
