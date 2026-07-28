# Labs — Architecture Backend

## TP 1 : Clean Architecture avec CQRS

**Objectif** : Implémenter un module de commandes avec Clean Architecture + CQRS

### Contexte
Système de gestion de commandes avec :
- Création de commande (avec validation stock)
- Paiement
- Expédition
- Historique des commandes

### Structure à implémenter
```
src/
  domain/
    entities/
      Order.ts           — Aggregate root
      OrderItem.ts       — Entity
    value-objects/
      OrderId.ts
      Money.ts
      Address.ts
      OrderStatus.ts
    events/
      OrderPlaced.ts
      OrderPaid.ts
      OrderShipped.ts
    repositories/
      IOrderRepository.ts
    services/
      IPricingService.ts

  application/
    commands/
      PlaceOrder/
        PlaceOrderCommand.ts
        PlaceOrderHandler.ts
        PlaceOrderDTO.ts
      PayOrder/
        PayOrderCommand.ts
        PayOrderHandler.ts
    queries/
      GetOrder/
        GetOrderQuery.ts
        GetOrderHandler.ts
        OrderDTO.ts
      GetCustomerOrders/
        GetCustomerOrdersQuery.ts
        GetCustomerOrdersHandler.ts

  infrastructure/
    persistence/
      PostgresOrderRepository.ts
      PostgresUnitOfWork.ts
    eventbus/
      RabbitMQEventBus.ts
    projections/
      OrderProjection.ts

  presentation/
    controllers/
      OrderController.ts
    middleware/
      AuthMiddleware.ts
```

### Règles métier
```typescript
// 1. Une commande ne peut être créée si le client a un paiement en souffrance
// 2. Le total minimum d'une commande est de 10€
// 3. Un produit ne peut être commandé en quantité > 10
// 4. Une commande payée ne peut plus être modifiée
// 5. Le stock est réservé à la création, libéré à l'annulation
```

### Tests
```typescript
// Tests du domaine (sans infrastructure)
test('should not allow order with total under 10€', () => {
  const order = Order.create({ customerId: 'c1' })
  order.addItem('p1', 1, new Money(500, 'EUR'))  // 5€
  expect(() => order.submit()).toThrow(DomainError)
})

test('should raise OrderPlaced event', () => {
  const order = Order.create({ customerId: 'c1' })
  order.addItem('p1', 2, new Money(1000, 'EUR'))  // 20€
  order.submit()
  expect(order.domainEvents).toContainEqual(
    expect.objectContaining({ type: 'OrderPlaced' })
  )
})
```

---

## TP 2 : Saga de réservation (Saga Pattern)

**Objectif** : Implémenter une Saga de réservation de voyage (vol + hôtel + voiture)

### Architecture
```
Saga Orchestrator
  1. Reserve Flight    ────→ Flight Service
  2. Reserve Hotel     ────→ Hotel Service
  3. Reserve Car       ────→ Car Rental Service
  4. Confirm Booking   ────→ Notification Service
  │
  └── Si échec → compenser
       ├── Cancel Car Rental
       ├── Cancel Hotel
       └── Cancel Flight
```

### Saga Context
```typescript
interface TravelBookingContext {
  tripId: string
  customerId: string
  flight: FlightRequest
  hotel: HotelRequest
  car: CarRequest
  // Résultats (set par les steps)
  flightReservationId?: string
  hotelReservationId?: string
  carReservationId?: string
  bookingConfirmed?: boolean
}

interface SagaStep {
  name: string
  execute: (ctx: TravelBookingContext) => Promise<void>
  compensate: (ctx: TravelBookingContext) => Promise<void>
}
```

### Implémentation
```typescript
class TravelBookingSaga {
  private steps: SagaStep[] = [
    {
      name: 'ReserveFlight',
      execute: async (ctx) => {
        const result = await flightService.reserve(ctx.flight)
        ctx.flightReservationId = result.reservationId
      },
      compensate: async (ctx) => {
        await flightService.cancel(ctx.flightReservationId!)
      },
    },
    {
      name: 'ReserveHotel',
      execute: async (ctx) => {
        const result = await hotelService.reserve(ctx.hotel)
        ctx.hotelReservationId = result.reservationId
      },
      compensate: async (ctx) => {
        await hotelService.cancel(ctx.hotelReservationId!)
      },
    },
    {
      name: 'ReserveCar',
      execute: async (ctx) => {
        const result = await carService.reserve(ctx.car)
        ctx.carReservationId = result.reservationId
      },
      compensate: async (ctx) => {
        await carService.cancel(ctx.carReservationId!)
      },
    },
    {
      name: 'ConfirmBooking',
      execute: async (ctx) => {
        await notificationService.sendConfirmation(ctx.customerId, ctx.tripId)
        ctx.bookingConfirmed = true
      },
      compensate: async (ctx) => {
        await notificationService.sendCancellation(ctx.customerId, ctx.tripId)
      },
    },
  ]

  // ... execute avec compensation loop
}
```

### Livrables
- Module Clean Architecture complet (domaine + application + infrastructure)
- Tests unitaires du domaine (sans DB)
- Tests d'intégration des use cases
- Saga de réservation avec compensation
- Documentation des décisions architecturales (ADR)
- Diagramme de séquence de la Saga
