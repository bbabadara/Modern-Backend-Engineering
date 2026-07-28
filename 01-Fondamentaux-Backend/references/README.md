# Références — Fondamentaux Backend

## RFCs
- **HTTP/1.1** : RFC 7230-7235 (2014, remplace RFC 2616)
- **HTTP/2** : RFC 7540 (2015), RFC 7541 (HPACK)
- **HTTP/3** : RFC 9114 (2022), RFC 9001 (QUIC TLS), RFC 9000 (QUIC)
- **TCP** : RFC 9293 (2022, spec consolidée)
- **DNS** : RFC 1034-1035, RFC 8484 (DNS over HTTPS)
- **TLS 1.3** : RFC 8446 (2018)

## Livres
- **TCP/IP Illustrated, Vol 1** — W. Richard Stevens (1994, toujours pertinent)
- **UNIX Network Programming** — Stevens, Fenner, Rudoff (2003)
- **Computer Networking: A Top-Down Approach** — Kurose & Ross (8e ed, 2021)
- **The Linux Programming Interface** — Michael Kerrisk (2010)
- **Systems Performance, 2nd Ed** — Brendan Gregg (2020)
- **High Performance Browser Networking** — Ilya Grigorik (2013, O'Reilly)
- **HTTP/2 in Action** — Barry Pollard (2019)
- **QUIC Implementation Guide** — Robin Marx (2024)

## Articles & Talks
- [The C10K problem](http://www.kegel.com/c10k.html) — Dan Kegel (1999, classique)
- [The C10M problem](https://c10m.robertgraham.com/p/manifesto.html) — Robert Graham (2013)
- [HTTP/3: From Root to Tip](https://quic.video) — Robin Marx
- [BBR Congestion Control](https://queue.acm.org/detail.cfm?id=3022184) — Google
- [io_uring walkthrough](https://unixism.net/loti/) — Shuveb Hussain
- [What Every Programmer Should Know About Memory](https://people.freebsd.org/~lstewart/articles/cpumemory.pdf) — Ulrich Drepper

## Outils
- **curl** : HTTP client (--http1.1, --http2, --http3)
- **h2load** : HTTP/2 benchmark (nghttp2)
- **wrk2** : HTTP benchmark (latency-focused)
- **tcpdump** : Packet capture
- **Wireshark** : Packet analysis
- **tc** : Linux traffic control (latency/loss simulation)
- **netstat, ss** : Socket statistics
- **iperf3** : Network throughput measurement
- **mtr** : Traceroute + ping combiné
- **dig** : DNS lookup (dig example.com ANY)
- **openssl s_client** : TLS debugging

## Configuration système
```bash
# /etc/sysctl.conf optimizations
net.core.somaxconn = 65535
net.ipv4.tcp_tw_reuse = 1
net.ipv4.tcp_fastopen = 3
net.ipv4.tcp_slow_start_after_idle = 0
net.core.rmem_max = 134217728
net.core.wmem_max = 134217728
net.ipv4.tcp_rmem = 4096 87380 134217728
net.ipv4.tcp_wmem = 4096 65536 134217728
net.ipv4.tcp_congestion_control = bbr
net.core.default_qdisc = fq
```
