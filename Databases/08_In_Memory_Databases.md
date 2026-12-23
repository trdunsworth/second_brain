# In-Memory Databases

> **Audience:** Senior DBA / data architect  
> **Type:** Specialized — memory-first / in-memory  
> **Consistency model:** Tunable; durability is optional or asynchronous  
> **Status:** Sub-millisecond stores for caching, feature stores, and low-latency workloads — almost always a layer in front of a durable system of record.

---

## 1. What it is

An in-memory database (IMDB) keeps its primary data store in **RAM** rather than on disk, with disk used only for durability (snapshots, logs) or not at all. Because memory access is orders of magnitude faster than disk, IMDBs deliver **microsecond-to-single-digit-millisecond latency** and very high throughput. The trade-off: RAM is expensive, volatile, and capacity-limited, so dataset size and durability are the governing constraints.

IMDBs appear in two forms: (a) pure in-memory caches/stores (Redis, Memcached), and (b) in-memory relational/analytical engines (SAP HANA, Oracle TimesTen, VoltDB/ActiveSpaces, MemSQL/SingleStore's in-memory tier). Most application use cases are caching or feature serving, not system-of-record.

---

## 2. Core concepts & architecture

| Concept | What it means operationally |
|---------|-----------------------------|
| **RAM-first storage** | Data lives in memory; disk is a durability copy, not the working store |
| **Durability options** | None (pure cache), snapshots, write-ahead log, synchronous replication |
| **Eviction policy** | LRU, LFU, TTL, volatile-LRU — what gets dropped when memory fills |
| **Persistence** | RDB snapshots (Redis), AOF log (Redis), checkpoint + log (HANA/TimesTen) |
| **Replication** | Primary-replica async or sync; cluster sharding |
| **Single-threaded event loop** (Redis) | One command at a time per shard — atomic but a single slow command blocks the shard |
| **Memory overhead** | Keys and values have metadata overhead; actual RAM use >> raw data size |
| **Cache tiers** | L1 (local in-process) + L2 (shared IMDB) pattern for hot data |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **Sub-millisecond latency** | Micro-to-low-single-digit-millisecond reads/writes |
| **Extreme throughput** | Tens of thousands to millions of ops/sec per node |
| **Simple data model** | KV, or tables with SQL (in-memory RDBMS) |
| **Built-in data structures** (Redis) | Sorted sets, hashes, streams, bitmaps — server-side atomic operations |
| **TTL / expiration** | Self-cleaning caches and sessions |
| **Feature serving** | Low-latency lookup of ML features and embeddings by key |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **RAM cost & capacity** | Dataset must fit in memory (or accept eviction); RAM costs 10–100× disk per GB |
| **Volatility** | Power/node failure loses data unless persisted/replicated |
| **Eviction surprises** | LRU eviction removes hot keys under memory pressure → cache misses → database stampede |
| **Persistence latency** | Snapshots and AOF rewrite cause latency spikes and disk I/O |
| **Single-threaded bottlenecks** (Redis) | A slow command (big `KEYS *`, large sort) blocks the entire shard |
| **Durability gaps** | Async persistence means acknowledged writes can be lost on crash (tune `appendfsync`) |
| **Not a general system of record** | Limited query language, no joins (pure KV), durability trade-offs |

**Common DBA traps:** no eviction policy → OOM crash; storing values larger than a few MB (fragmentation, slow transfers, blocked event loop); `KEYS *` in production (O(N) block); no TTL → unbounded growth; using IMDB as the only copy of data; undersizing replicas for failover; ignoring replication lag on async replicas.

---

## 5. Ideal use cases

- **Application caching:** database query results, API responses, HTML fragments
- **Session storage:** web sessions with TTL
- **Counters & rate limiting:** INCR/decr, sliding-window rate limiters
- **Feature store:** ML model features served at inference latency (sub-ms)
- **Shopping carts / ephemeral baskets:** short-lived user state
- **Leaderboards & real-time counters:** Redis sorted sets
- **Message broker (lightweight):** Redis Streams, pub/sub
- **Feature flags & config:** fast read-by-key toggles
- **Ad-tech / bidding:** real-time bid lookups, user segment membership

---

## 6. When to avoid it

- **Dataset exceeds affordable RAM** → Wide-column, relational, or disk-based KV
- **You need durable system of record** → Relational or Ledger (IMDB as cache only)
- **Complex queries / joins / ad-hoc SQL** → Relational
- **You need to query by value / full-text** → Document or Search
- **You cannot tolerate any data loss** → Use synchronous replication + durable persistence, or don't use IMDB as primary store

---

## 7. Implementations

### Pure in-memory KV / cache
| Product | License | Notes |
|---------|---------|-------|
| Redis | RSALv2 / SSPL (7.4+) | Dominant in-memory store; rich data structures, pub/sub, streams, Lua, cluster, optional persistence (RDB/AOF). Valkey is the open-source fork. |
| Valkey | Apache 2.0 | Open-source Redis fork; drop-in compatible; Linux Foundation-backed. |
| Memcached | BSD | Pure distributed memory cache; strings only; no persistence. Use when you only need a cache and want operational simplicity. |

### In-memory relational / analytical
| Product | Notes |
|---------|-------|
| SAP HANA | In-memory relational + analytical engine; column and row store; ERP/enterprise workloads; high cost. |
| Oracle TimesTen | In-memory relational; Oracle backend; telecom/finance low-latency. |
| SingleStore (MemSQL) | Distributed SQL; in-memory rowstore + disk columnstore; HTAP. |
| VoltDB | In-memory, ACID, partitioned SQL; high-velocity decisioning (fraud, ad-tech). |
| Apache Ignite | In-memory compute + KV; SQL and compute grid; Java ecosystem; can persist to disk. |
| H2 / SQLite (in-memory mode) | Embedded in-memory relational for testing/single-node. |

### Managed cloud
- **AWS:** ElastiCache for Redis / Valkey, ElastiCache for Memcached, MemoryDB for Redis (durable, multi-AZ)
- **Google Cloud:** Memorystore for Redis / Memcached
- **Azure:** Azure Cache for Redis, Azure Managed Redis
- **Redis Enterprise / Cloud:** Managed Redis with active-active geo-distribution, flash tiers

---

## 8. Typical patterns senior DBAs should teach

- **Cache-aside (look-aside):** App reads cache → on miss reads system of record → writes cache with TTL. The database owns truth; cache is a copy.
- **Read-through / write-through:** Cache layer populates on miss and writes through to the system of record; hides cache misses from the app.
- **Write-behind (write-back):** Writes hit cache first, flushed asynchronously to durable store. Faster writes, but risk of loss on cache failure — match to your RPO.
- **Cache stampede protection:** On cache miss under high load, many requests hit the DB simultaneously. Use per-key locks, probabilistic early expiration, or request collapsing.
- **Hot-key mitigation:** Salt popular keys (random suffix) or add an L1 local in-process cache in front of the shared IMDB.
- **Connection pooling:** Use pooled connections; IMDBs (especially Redis) are sensitive to connection churn.
- **Persistence tuning:** RDB (fast restart, possible data loss) vs AOF (durable, slower) vs both; match to your RPO/RTO.
- **Lua scripts:** Atomic read-modify-write (check-then-set) in one round trip; avoid race conditions; keep scripts short (they block the event loop).
- **Replication & failover:** Monitor replication lag; async replicas can serve stale reads; plan for failover and client reconnection.

---

## 9. In-memory vs alternatives

| Scenario | In-memory | Better alternative |
|----------|-----------|-------------------|
| Session store, sub-ms | ✅ Best fit | — |
| Query result cache | ✅ Best fit | — |
| Rate limiting / counters | ✅ Best fit | — |
| Feature store for ML | ✅ Good | — |
| System of record | ❌ No | Relational / Ledger |
| Complex queries / joins | ❌ No | Relational |
| Dataset >> RAM | ❌ No | Wide-column / Relational / disk KV |
| Full-text search | ❌ No | Search & Analytics |

---

## 10. Senior DBA decision checklist — "Choose in-memory when…"

- [ ] Sub-millisecond latency is a hard requirement for this path
- [ ] Access is by key (or simple data-structure operations)
- [ ] Dataset fits comfortably in RAM with headroom (monitor eviction)
- [ ] You can accept eventual/limited durability or have a durable source behind it
- [ ] You need TTL-based auto-expiry (sessions, cache, feature flags)
- [ ] You have an eviction + stampede strategy and a system of record behind the cache

**Recommendation:** Redis (or Valkey) is the default in-memory store; Memcached when you only need a simple cache; Amazon ElastiCache / Memorystore / Azure Cache for Redis for managed operations. Use MemoryDB for Redis if you need a **durable**, multi-AZ in-memory primary on AWS. Treat IMDB as a cache or derived layer — never as your only system of record.

---

## 11. Resources

- **[Redis Documentation](https://redis.io/docs)** — data structures, persistence, cluster
- **[Valkey](https://valkey.io)** — open-source Redis fork
- **[Amazon ElastiCache / MemoryDB](https://aws.amazon.com/elasticache/)** — managed in-memory
- **[SAP HANA](https://www.sap.com/products/hana.html)** — in-memory relational/analytical
- **[Memcached Protocol](https://github.com/memcached/memcached/wiki/Protocol)** — simple cache wire protocol
- **Reference sites:** InterSystems "11 Types of Databases"; MongoDB "Types of Databases"; Matillion "Types of Databases with Examples"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
In-memory databases — senior DBA one-liner
-----------------------------------------
Model:        RAM-first; KV or in-memory tables; disk only for durability
Consistency:  Tunable; durability optional/async
Scales:       Horizontal by sharding; microsecond latency
Best for:     Caching, sessions, counters, rate limits, feature stores, leaderboards
Avoid for:    System of record, complex queries, datasets > RAM, no-loss requirements
Start here:   Redis/Valkey (cache), ElastiCache/Memorystore (managed)
Durability rule: Never the only copy of data; pair with a system of record
Eviction rule: Always set TTL + eviction policy; monitor eviction rate
Blocking rule: No KEYS * / big scripts — they block the single-threaded event loop
```

*Last updated: 2026-12-23 | Redis 7 / Valkey 8 context*