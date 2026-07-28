# Solutions — Architecture Backend

## Solution TP 1 — Clean Architecture + CQRS

### Domain tests
```typescript
// domain/__tests__/Order.test.ts
describe('Order Aggregate', () => {
  it('should create with initial state', () => {
    const order = Order.create({ customerId: 'c1' })
    expect(order.status).toBe(OrderStatus.PENDING)
    expect(order.items).toHaveLength(0)
    expect(order.total).toEqual(Money.ZERO)
  })

  it('should add items', () => {
    const order = Order.create({ customerId: 'c1' })
    order.addItem('p1', 2, new Money(1000, 'EUR'))
    expect(order.items).toHaveLength(1)
    expect(order.total).toEqual(new Money(2000, 'EUR'))
  })

  it('should prevent duplicate product addition', () => {
    const order = Order.create({ customerId: 'c1' })
    order.addItem('p1', 2, new Money(1000, 'EUR'))
    order.addItem('p1', 3, new Money(1000, 'EUR'))
    expect(order.items).toHaveLength(1)
    expect(order.items[0].quantity).toBe(5)
  })

  it('should reject order under minimum', () => {
    const order = Order.create({ customerId: 'c1' })
    order.addItem('p1', 1, new Money(500, 'EUR'))  // 5€ < 10€
    expect(() => order.submit()).toThrow('Minimum order total is 10.00 EUR')
  })

  it('should raise domain event on submit', () => {
    const order = Order.create({ customerId: 'c1' })
    order.addItem('p1', 2, new Money(1000, 'EUR'))
    order.submit()
    expect(order.domainEvents).toHaveLength(2) // OrderCreated + OrderSubmitted
    expect(order.domainEvents[1]).toBeInstanceOf(OrderSubmitted)
  })
})
```

### Application tests
```typescript
// application/__tests__/PlaceOrderHandler.test.ts
describe('PlaceOrderHandler', () => {
  it('should create order successfully', async () => {
    const orderRepo = new InMemoryOrderRepository()
    const productRepo = new InMemoryProductRepository()
    productRepo.add(new Product('p1', 'Laptop', new Money(99900, 'EUR'), 10))

    const handler = new PlaceOrderHandler(orderRepo, productRepo)
    const command = new PlaceOrderCommand('c1', [{ productId: 'p1', quantity: 1 }])

    await handler.handle(command)

    const order = await orderRepo.findById('1')
    expect(order).not.toBeNull()
    expect(order!.status).toBe(OrderStatus.SUBMITTED)
    expect(order!.total).toEqual(new Money(99900, 'EUR'))
  })

  it('should reject if insufficient stock', async () => {
    const orderRepo = new InMemoryOrderRepository()
    const productRepo = new InMemoryProductRepository()
    productRepo.add(new Product('p1', 'Laptop', new Money(99900, 'EUR'), 0))

    const handler = new PlaceOrderHandler(orderRepo, productRepo)
    const command = new PlaceOrderCommand('c1', [{ productId: 'p1', quantity: 1 }])

    await expect(handler.handle(command)).rejects.toThrow('Insufficient stock')
  })
})
```

---

## Solution TP 2 — Travel Booking Saga

### Saga orchestrator implémentation
```typescript
class TravelBookingOrchestrator {
  constructor(
    private flightService: FlightServiceClient,
    private hotelService: HotelServiceClient,
    private carService: CarServiceClient,
    private notificationService: NotificationServiceClient,
  ) {}

  async bookTrip(command: BookTripCommand): Promise<SagaResult> {
    const ctx: TravelBookingContext = {
      tripId: uuid(),
      customerId: command.customerId,
      flight: command.flight,
      hotel: command.hotel,
      car: command.car,
    }

    const saga = new SagaBuilder<TravelBookingContext>()
      .step('ReserveFlight')
        .action(() => this.flightService.reserve(ctx.flight))
        .compensation(() => this.flightService.cancel(ctx.flightReservationId!))
        .onSuccess((result) => { ctx.flightReservationId = result.id })
      .step('ReserveHotel')
        .action(() => this.hotelService.reserve(ctx.hotel))
        .compensation(() => this.hotelService.cancel(ctx.hotelReservationId!))
        .onSuccess((result) => { ctx.hotelReservationId = result.id })
      .step('ReserveCar')
        .action(() => this.carService.reserve(ctx.car))
        .compensation(() => this.carService.cancel(ctx.carReservationId!))
        .onSuccess((result) => { ctx.carReservationId = result.id })
      .step('SendConfirmation')
        .action(() => this.notificationService.sendConfirmation(ctx.tripId, command.email))
        .compensation(() => this.notificationService.sendCancellation(ctx.tripId, command.email))
      .build()

    return saga.execute(ctx)
  }
}
```

### Diagramme de séquence
```
Client    Orchestrator    Flight    Hotel     Car     Notification
  │           │             │        │         │           │
  ├── book───►│             │        │         │           │
  │           ├──reserve───►│        │         │           │
  │           │◄───ok──────┤         │         │           │
  │           ├──reserve────────────►│         │           │
  │           │◄──────ok────────────┤         │           │
  │           ├──reserve─────────────────────►│           │
  │           │◄───────ok────────────────────┤           │
  │           ├──confirm────────────────────────────────►│
  │           │◄───────ok────────────────────────────────┤
  │◄───ok────┤                             │         │           │
  │           │                             │         │           │

  Si échec à l'hôtel :
  │           │◄───fail────┤                         │           │
  │           ├──cancel───►│                         │           │
  │           │◄───ok──────┤                         │           │
  │           ├──cancel───────────────────────────►│           │
  │           │◄───ok─────────────────────────────┤           │
```

### Résultats attendus
```
Cas normal :
  - Réservation complétée en ~500ms
  - Tous les services réservés
  - Email de confirmation envoyé

Cas échec hôtel :
  - Vol et voiture annulés automatiquement
  - Email d'annulation envoyé
  - Log pour correction manuelle (dead letter queue)

Temps de compensation : < 200ms par étape
Taux de succès : > 99.9%
Taux de compensation réussie : > 99%
```
