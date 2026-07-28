# Fondamentaux Backend — Slides

## Slide 1 — HTTP : évolution
```
HTTP/1.1 (1999)    → 1 req = 1 connexion (keep-alive)
HTTP/2   (2015)    → Multiplexage, binaire, HPACK
HTTP/3   (2022)    → QUIC (UDP), 0-RTT, no HOL
gRPC     (2015+)   → HTTP/2, Protobuf, streaming
```

## Slide 2 — TCP 3-way handshake
```
CLIENT                    SERVER
  │                         │
  ├── SYN (seq=x) ────────►│
  │                         │
  │◄── SYN-ACK(seq=y,      │
  │         ack=x+1) ──────┤
  │                         │
  ├── ACK (seq=x+1, ──────►│
  │         ack=y+1)       │
  │                         │
  ◄─────── DATA ──────────►│
```

## Slide 3 — HTTP/2 multiplexage
```
TCP Connection
├── Stream 1: GET /api/users
│   └── HEADERS frame + DATA frame
├── Stream 2: GET /api/products
│   └── HEADERS frame + DATA frame
├── Stream 3: POST /api/orders
│   └── HEADERS frame + DATA frame
└── ...
```
Avantage : pas d'attente entre requêtes.
Inconvénient : HOL au niveau TCP.

## Slide 4 — HTTP/3 (QUIC)
```
┌─── Client ───┐         ┌─── Server ───┐
│  Stream 1    │         │  Stream 1    │
│  Stream 2    │ ──UDP──►│  Stream 2    │
│  Stream 3    │         │  Stream 3    │
└──────────────┘         └──────────────┘
```
Loss on Stream 1 → only Stream 1 is blocked.

## Slide 5 — I/O Models
```
Blocking      : read() ──── DORMIR ────► data
Non-blocking  : read() → EAGAIN → poll() → data
Async (epoll) : epoll_wait() → ready → read()
io_uring     : SQ → [kernel] → CQ
```

## Slide 6 — Processus vs Threads
```
Processus A           Processus B
┌──────────────┐      ┌──────────────┐
│ Stack        │      │ Stack        │
│ Heap         │      │ Heap         │
│ Code         │      │ Code         │
│ File Descs   │      │ File Descs   │
└──────────────┘      └──────────────┘
  Thread A1  A2         Thread B1
  (same heap)          (same heap)
```

## Slide 7 — Concurrence models
```
1. Threads OS     → preemptive, scheduler noyau
2. Goroutines     → cooperative, scheduler user-space
3. Actor Model    → acteurs + messages (Erlang)
4. CSP            → goroutines + channels (Go)
5. Async/await    → coroutines, event loop
6. Reactor        → epoll + callbacks (Node.js, Netty)
7. Proactor       → io_uring + completion (Boost.Asio)
```

## Slide 8 — Latency numbers (2025)
```
L1 cache reference       1 ns
L2 cache reference       4 ns
Mutex lock              25 ns
Main memory reference  100 ns
SSD random read        150 μs
Network packet (DC)      0.5 ms
Network packet (inter-region)  30-100 ms
Full TCP handshake      ~1 RTT
TLS 1.3 handshake       ~1 RTT
```

## Slide 9 — DNS resolution
```
1. Client asks resolver: "example.com ?"
2. Resolver → Root (.) → .com → example.com
3. Returns: A record 93.184.216.34
4. Cached for TTL (e.g., 300s)
```
Total: typically 20-100ms (with cache: ~1ms).

## Slide 10 — Load Balancing
```
           ┌──── Load Balancer ────┐
           │  Round Robin           │
           │  Least Connections     │
           │  IP Hash               │
           └───────────┬────────────┘
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
      Server 1     Server 2     Server 3
        pool          pool         pool
```
Health checks actifs (/)health every 5s.

## Slide 11 — C10k → C10M
```
C10k  (2000) : 10 000 concurrent connections
C100k (2010) : 100 000 (epoll, nginx)
C1M   (2015) : 1 000 000 (kqueue, Go netpoller)
C10M  (2025) : 10 000 000 (io_uring, eBPF, XDP)
```

## Slide 12 — Memory hierarchy
```
Register     ─ 1 ns      1 KB
L1 Cache     ─ 2 ns     32 KB
L2 Cache     ─ 7 ns    256 KB
L3 Cache     ─ 15 ns     8 MB
RAM          ─ 80 ns    32 GB
SSD (NVMe)   ─ 10 μs     1 TB
Network      ─ 0.5 ms     ∞
```

Key insight: Cache misses cost more than CPU cycles.
Data-oriented design matters.

## Slide 13 — OS async : epoll details
```c
int epfd = epoll_create1(0);
struct epoll_event ev = {
    .events = EPOLLIN | EPOLLET,  // edge-triggered
    .data.fd = sock
};
epoll_ctl(epfd, EPOLL_CTL_ADD, sock, &ev);

struct epoll_event events[1024];
while (1) {
    int n = epoll_wait(epfd, events, 1024, -1);
    for (int i = 0; i < n; i++) {
        handle_event(events[i]);
    }
}
```

## Slide 14 — io_uring (zero-copy async)
```
SQ (Submission Queue)     CQ (Completion Queue)
┌──────┬──────┬──────┐    ┌──────┬──────┬──────┐
│ SQE  │ SQE  │ SQE  │    │ CQE  │ CQE  │ CQE  │
│read()│send()│open()│    │  OK  │ ERR  │  OK  │
└──────┴──────┴──────┘    └──────┴──────┴──────┘
```

No system calls for I/O → submit batch via io_uring_enter().

## Slide 15 — Graceful shutdown
```
1. SIGTERM received
2. Health → 503 (stop new traffic)
3. Close listening socket
4. Wait for in-flight requests (timeout: 30s)
5. Close database connections
6. Flush logs
7. Exit(0)
```

## Slide 16 — OS & network checklist
- [ ] HTTP/3 support (QUIC) for mobile/low-latency
- [ ] Connection pooling (keep-alive, max-idle)
- [ ] Epoll/kqueue/IOCP (not select/poll)
- [ ] TLS 1.3 (0-RTT session resumption)
- [ ] DNS caching (TTL-aware, negative cache)
- [ ] Load balancer health checks
- [ ] Graceful shutdown
- [ ] ulimit (open files, max user processes)
- [ ] TCP tuning (tcp_tw_reuse, tcp_fastopen)
- [ ] io_uring for high-performance I/O
