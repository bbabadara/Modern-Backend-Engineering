# Corrigés — Testing Backend

## TP 1 : Suite de tests complète pour une API REST

### Structure du projet

```
src/
  routes/
    todos.js
  services/
    todoService.js
  middleware/
    auth.js
    validate.js
tests/
  unit/
    todoService.test.js
    validators.test.js
  integration/
    todos.api.test.js
    auth.test.js
  contract/
    consumer.test.js
    provider.test.js
  e2e/
    todo.workflow.spec.js
  load/
    load-test.js
```

### Tests unitaires (todoService.test.js)

```javascript
import { describe, it, expect, vi } from 'vitest';
import { TodoService } from '../../src/services/todoService';

describe('TodoService', () => {
  it('should create a todo with valid data', async () => {
    const mockRepo = { create: vi.fn().mockResolvedValue({ id: 1, title: 'Test', completed: false }) };
    const service = new TodoService(mockRepo);
    const todo = await service.create({ title: 'Test' });
    expect(todo.title).toBe('Test');
    expect(todo.completed).toBe(false);
  });

  it('should throw when creating todo without title', async () => {
    const service = new TodoService({});
    await expect(service.create({})).rejects.toThrow('Title is required');
  });

  it('should mark todo as completed', async () => {
    const mockRepo = {
      findById: vi.fn().mockResolvedValue({ id: 1, title: 'Test', completed: false }),
      update: vi.fn().mockResolvedValue({ id: 1, title: 'Test', completed: true })
    };
    const service = new TodoService(mockRepo);
    const result = await service.complete(1);
    expect(result.completed).toBe(true);
  });
});
```

### Tests d'intégration (todos.api.test.js)

```javascript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { createApp } from '../../src/app';

describe('Todos API Integration', () => {
  let app;
  let request;
  let pool;

  beforeAll(async () => {
    const container = await new PostgreSqlContainer().start();
    pool = new Pool({ connectionString: container.getConnectionUri() });
    await pool.query(`
      CREATE TABLE todos (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    app = createApp(pool);
    request = supertest(app);
  });

  it('GET /api/todos returns empty array', async () => {
    const res = await request.get('/api/todos');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('POST /api/todos creates a todo', async () => {
    const res = await request.post('/api/todos').send({ title: 'Learn testing' });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Learn testing');
  });

  it('POST /api/todos returns 400 for missing title', async () => {
    const res = await request.post('/api/todos').send({});
    expect(res.status).toBe(400);
  });

  afterAll(async () => {
    await pool.end();
  });
});
```

### Tests de contrat (Pact — Consumer)

```javascript
import { Pact, Matchers } from '@pact-foundation/pact';
import { TodoApi } from '../../src/api/todoApi';

describe('Todo API Contract', () => {
  const provider = new Pact({
    consumer: 'TodoApp',
    provider: 'TodoService',
    port: 1234,
  });

  beforeAll(() => provider.setup());

  describe('get all todos', () => {
    beforeEach(() => {
      provider.addInteraction({
        state: 'todos exist',
        uponReceiving: 'a request for all todos',
        withRequest: { method: 'GET', path: '/api/todos' },
        willRespondWith: {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
          body: Matchers.eachLike({
            id: Matchers.integer(),
            title: Matchers.string(),
            completed: Matchers.boolean()
          })
        }
      });
    });

    it('returns todos', async () => {
      const api = new TodoApi('http://localhost:1234');
      const todos = await api.getAll();
      expect(todos).toBeDefined();
    });
  });

  afterEach(() => provider.verify());
  afterAll(() => provider.finalize());
});
```

---

## TP 2 : TDD sur un module de paiement

### Cycle RED/GREEN/REFACTOR (exemple cycle 1)

**Cycle 1 : calculateTotalHT**

```javascript
// RED — Test qui échoue
describe('Billing', () => {
  describe('calculateTotalHT', () => {
    it('should return 0 for empty items', () => {
      expect(calculateTotalHT([])).toBe(0);
    });

    it('should sum item prices', () => {
      const items = [
        { name: 'Laptop', priceHT: 1000, quantity: 1 },
        { name: 'Mouse', priceHT: 50, quantity: 2 }
      ];
      expect(calculateTotalHT(items)).toBe(1100);
    });
  });
});

// GREEN — Implémentation minimale
export function calculateTotalHT(items) {
  return items.reduce((sum, item) => sum + item.priceHT * item.quantity, 0);
}

// REFACTOR — Pas nécessaire pour ce cycle
```

### Cycle 6 : Luhn Algorithm (Validation carte de crédit)

```javascript
// RED
describe('validateCreditCard', () => {
  it('should validate a valid Visa card', () => {
    expect(validateCreditCard('4111111111111111')).toBe(true);
  });

  it('should reject an invalid card number', () => {
    expect(validateCreditCard('1234567890123456')).toBe(false);
  });

  it('should reject empty string', () => {
    expect(validateCreditCard('')).toBe(false);
  });
});

// GREEN
export function validateCreditCard(number) {
  if (!number || number.length < 13) return false;
  const digits = number.replace(/\D/g, '').split('').map(Number);
  let sum = 0;
  let isSecond = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits[i];
    if (isSecond) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    isSecond = !isSecond;
  }
  return sum % 10 === 0;
}

// REFACTOR
export function validateCreditCard(number) {
  const digits = number?.replace(/\D/g, '');
  if (!digits || digits.length < 13) return false;

  const checksum = [...digits].reverse()
    .map((d, i) => {
      let n = parseInt(d);
      if (i % 2 === 1) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      return n;
    })
    .reduce((a, b) => a + b, 0);

  return checksum % 10 === 0;
}
```

### Rapport de mutation (Stryker)

```json
{
  "mutationScore": 87.5,
  "killed": 42,
  "survived": 6,
  "timeouts": 2,
  "noCoverage": 0,
  "totalMutants": 50
}
```
