# Exemples — Architecture Backend

## 1. Clean Architecture : Structure complète

```typescript
// ============================================
// DOMAIN LAYER (ne dépend de rien)
// ============================================

// domain/entities/Product.ts
export class Product {
  private constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly price: Money,
    public readonly stock: number,
    public readonly createdAt: Date,
  ) {}

  static create(props: { name: string; price: number; currency?: string }): Product {
    if (props.name.length < 2) throw new DomainError('Name too short')
    return new Product(
      uuid(),
      props.name,
      new Money(props.price, props.currency || 'EUR'),
      0,
      new Date(),
    )
  }

  adjustStock(quantity: number): void {
    if (this.stock + quantity < 0) {
      throw new DomainError('Insufficient stock')
    }
    this.stock += quantity
    DomainEvents.raise(new StockAdjusted(this.id, quantity))
  }
}

// domain/value-objects/Money.ts
export class Money {
  constructor(
    public readonly amount: number,
    public readonly currency: string,
  ) {
    if (amount < 0) throw new DomainError('Negative amount')
  }

  add(other: Money): Money {
    if (this.currency !== other.currency) throw new DomainError('Currency mismatch')
    return new Money(this.amount + other.amount, this.currency)
  }

  multiply(factor: number): Money {
    return new Money(this.amount * factor, this.currency)
  }

  toString(): string {
    return `${(this.amount / 100).toFixed(2)} ${this.currency}`
  }
}

// domain/events/StockAdjusted.ts
export class StockAdjusted implements IDomainEvent {
  constructor(
    public readonly productId: string,
    public readonly quantity: number,
    public readonly occurredAt: Date = new Date(),
  ) {}
}

// domain/repositories/IProductRepository.ts
export interface IProductRepository {
  findById(id: string): Promise<Product | null>
  findByIds(ids: string[]): Promise<Product[]>
  save(product: Product): Promise<void>
  delete(id: string): Promise<void>
}

// domain/repositories/IUnitOfWork.ts
export interface IUnitOfWork {
  begin(): Promise<void>
  commit(): Promise<void>
  rollback(): Promise<void>
}

// domain/errors/DomainError.ts
export class DomainError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DomainError'
  }
}

// ============================================
// APPLICATION LAYER (dépend du domaine)
// ============================================

// application/use-cases/CreateProduct.ts
export class CreateProductUseCase {
  constructor(
    private productRepo: IProductRepository,
    private uow: IUnitOfWork,
  ) {}

  async execute(dto: CreateProductDTO): Promise<ProductResponseDTO> {
    const product = Product.create({
      name: dto.name,
      price: dto.price,
      currency: dto.currency,
    })

    await this.uow.begin()
    try {
      await this.productRepo.save(product)
      await this.uow.commit()
    } catch (err) {
      await this.uow.rollback()
      throw err
    }

    return {
      id: product.id,
      name: product.name,
      price: product.price.toString(),
      stock: product.stock,
      createdAt: product.createdAt.toISOString(),
    }
  }
}

// application/dto/CreateProductDTO.ts
export interface CreateProductDTO {
  name: string
  price: number
  currency?: string
}

export interface ProductResponseDTO {
  id: string
  name: string
  price: string
  stock: number
  createdAt: string
}

// ============================================
// INFRASTRUCTURE LAYER
// ============================================

// infrastructure/database/PostgresProductRepository.ts
export class PostgresProductRepository implements IProductRepository {
  constructor(private pool: Pool) {}

  async findById(id: string): Promise<Product | null> {
    const row = await this.pool.query(
      'SELECT * FROM products WHERE id = $1',
      [id],
    )
    if (row.rows.length === 0) return null
    return this.toDomain(row.rows[0])
  }

  async save(product: Product): Promise<void> {
    await this.pool.query(
      `INSERT INTO products (id, name, price_amount, price_currency, stock, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE SET
         name = $2, price_amount = $3, price_currency = $4, stock = $5`,
      [product.id, product.name, product.price.amount, product.price.currency, product.stock, product.createdAt],
    )
  }

  private toDomain(row: any): Product {
    // Reconstruction via méthode factory ou reflection
    const product = Reflect.construct(Product, [])
    Reflect.set(product, 'id', row.id)
    Reflect.set(product, 'name', row.name)
    Reflect.set(product, 'price', new Money(row.price_amount, row.price_currency))
    Reflect.set(product, 'stock', row.stock)
    Reflect.set(product, 'createdAt', row.created_at)
    return product
  }
}

// ============================================
// PRESENTATION LAYER
// ============================================

// presentation/http/controllers/ProductController.ts
export class ProductController {
  constructor(private createProduct: CreateProductUseCase) {}

  async create(req: Request, res: Response): Promise<void> {
    const dto: CreateProductDTO = {
      name: req.body.name,
      price: req.body.price,
      currency: req.body.currency,
    }

    try {
      const product = await this.createProduct.execute(dto)
      res.status(201).json(product)
    } catch (err) {
      if (err instanceof DomainError) {
        res.status(422).json({ error: err.message })
      } else {
        res.status(500).json({ error: 'Internal error' })
      }
    }
  }
}

// ============================================
// COMPOSITION ROOT
// ============================================

// composition-root.ts
function createApp() {
  const pool = new Pool(process.env.DATABASE_URL!)
  const productRepo = new PostgresProductRepository(pool)
  const uow = new PostgresUnitOfWork(pool)

  const createProduct = new CreateProductUseCase(productRepo, uow)
  const productController = new ProductController(createProduct)

  const app = express()
  app.post('/products', (req, res) => productController.create(req, res))
  return app
}
```

## 2. Saga Orchestrator

```typescript
export class OrderFulfillmentSaga {
  private steps: SagaStep[] = []
  private compensations: Compensation[] = []

  constructor(
    private orderClient: OrderServiceClient,
    private paymentClient: PaymentServiceClient,
    private inventoryClient: InventoryServiceClient,
    private shippingClient: ShippingServiceClient,
  ) {
    this.buildSteps()
  }

  private buildSteps() {
    this.steps = [
      {
        name: 'ReserveInventory',
        execute: () => this.inventoryClient.reserve(this.context.items),
        compensate: () => this.inventoryClient.release(this.context.reservationId),
      },
      {
        name: 'ProcessPayment',
        execute: () => this.paymentClient.charge(this.context.orderId, this.context.total),
        compensate: () => this.paymentClient.refund(this.context.paymentId),
      },
      {
        name: 'ConfirmShipping',
        execute: () => this.shippingClient.ship(this.context.orderId, this.context.address),
        compensate: () => this.shippingClient.cancel(this.context.shipmentId),
      },
    ]
  }

  async execute(context: SagaContext): Promise<SagaResult> {
    this.context = context
    const executed: SagaStep[] = []

    for (const step of this.steps) {
      try {
        await step.execute()
        executed.push(step)
      } catch (err) {
        // Compenser dans l'ordre inverse
        for (const done of executed.reverse()) {
          try {
            await done.compensate()
          } catch (compErr) {
            await this.saveToDeadLetterQueue(step, done, compErr)
          }
        }
        return { status: 'FAILED', error: err.message }
      }
    }

    return { status: 'COMPLETED', orderId: context.orderId }
  }
}
```

## 3. Event Sourcing projection

```typescript
// projection/OrderProjection.ts
export class OrderProjection {
  constructor(private readDb: Pool) {}

  async project(event: IDomainEvent): Promise<void> {
    switch (event.constructor) {
      case OrderCreated:
        await this.onOrderCreated(event as OrderCreated)
        break
      case OrderItemAdded:
        await this.onOrderItemAdded(event as OrderItemAdded)
        break
      case OrderPaid:
        await this.onOrderPaid(event as OrderPaid)
        break
      case OrderShipped:
        await this.onOrderShipped(event as OrderShipped)
        break
    }
  }

  private async onOrderCreated(event: OrderCreated): Promise<void> {
    await this.readDb.query(
      `INSERT INTO order_read_model (id, customer_id, status, total, created_at)
       VALUES ($1, $2, 'pending', 0, $3)`,
      [event.orderId, event.customerId, event.occurredAt],
    )
  }

  private async onOrderItemAdded(event: OrderItemAdded): Promise<void> {
    await this.readDb.query(
      `INSERT INTO order_item_read_model (order_id, product_id, quantity, unit_price)
       VALUES ($1, $2, $3, $4)`,
      [event.orderId, event.productId, event.quantity, event.price],
    )
    // Mettre à jour le total
    await this.readDb.query(
      `UPDATE order_read_model SET total = (
         SELECT COALESCE(SUM(quantity * unit_price), 0)
         FROM order_item_read_model WHERE order_id = $1
       ) WHERE id = $1`,
      [event.orderId],
    )
  }
}
```

## 4. Middleware Pipeline

```typescript
export class CommandBus {
  private middlewares: Middleware[] = []

  use(middleware: Middleware): this {
    this.middlewares.push(middleware)
    return this
  }

  async dispatch<T extends ICommand>(command: T): Promise<any> {
    const context = new CommandContext(command)

    const pipeline = [...this.middlewares]
    let index = 0

    const next = async (): Promise<void> => {
      if (index < pipeline.length) {
        await pipeline[index++](context, next)
      }
    }

    await next()
    return context.result
  }
}

// Usage
const bus = new CommandBus()

bus.use(async (ctx, next) => {
  const start = Date.now()
  await next()
  console.log(`${ctx.command.constructor.name} took ${Date.now() - start}ms`)
})

bus.use(async (ctx, next) => {
  if (!ctx.metadata.userId) throw new Error('Not authenticated')
  await next()
})

bus.use(async (ctx, next) => {
  ctx.unitOfWork = new UnitOfWork(connection)
  await ctx.unitOfWork.start()
  try {
    await next()
    await ctx.unitOfWork.commit()
  } catch (err) {
    await ctx.unitOfWork.rollback()
    throw err
  }
})

// Dernier middleware = handler
bus.use(async (ctx) => {
  const handler = container.resolve(ctx.command.constructor.name + 'Handler')
  ctx.result = await handler.handle(ctx.command)
})
```
