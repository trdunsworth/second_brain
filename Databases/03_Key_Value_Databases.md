# Key-Value Databases

> **Audience:** Senior DBA / data architect  
> **Type:** NoSQL — key-value store  
> **Consistency model:** Tunable; often eventual, strong consistency available  
> **Status:** The fastest simple store — use it for lookups by key, sessions, caching, and counters, never as your system of record.

---

## 1. What it is

A key-value database is the simplest NoSQL model: each item is an **opaque value** stored and retrieved by a unique **key** using `GET`, `PUT`, `SET`, and `DELETE`. The value is typically a blob (string, JSON, binary) that the database does not interpret — the application understands its structure. Queries are almost exclusively by key; there are no joins, no secondary indexes (in pure KV stores), and no complex query language.

Key-value stores optimize for one thing: **sub-millisecond reads and writes by key at massive scale**. They are the workhorse of caching, session stores, feature flags, and simple lookups in high-throughput applications.

---

## 2. Core concepts & architecture

| Concept | What it means operationally |
|---------|-----------------------------|
| **Key** | Unique identifier; often a string; hash-partitioned across nodes |
| **Value** | Opaque blob — string, JSON, binary; the DB does not index inside it |
| **GET / PUT / DELETE** | The full API surface in a pure key-value store |
| **In-memory vs disk** | Redis (RAM-first, optional persistence), DynamoDB (SSD-backed), RocksDB (embedded KV) |
| **Persistence** | Snapshots (RDB), append-only log (AOF), or none (pure cache) |
| **Replication** | Primary-replica (Redis), multi-master (DynamoDB-style), gossip |
| **Sharding** | Consistent hashing / hash slots (Redis Cluster), partition keys (DynamoDB) |
| **TTL / expiry** | Auto-delete after a time — essential for caches and sessions |
| **Data structures** (Redis) | Strings, hashes, lists, sets, sorted sets, bitmaps, hyperloglogs, streams |
| **Lua scripting** | Server-side atomic scripts (Redis EVAL) — multi-step operations without round trips |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **Sub-millisecond latency** | In-memory stores serve reads/writes in micro-to-single-digit milliseconds |
| **Extreme throughput** | Millions of ops/sec per node; scales horizontally by adding shards |
| **Dead-simple data model** | No schema, no migrations, no joins; trivial to operate and reason about |
| **Horizontal write scalability** | Sharding by key spreads load naturally |
| **Rich data structures** (Redis) | Sorted sets for leaderboards, hashes for objects, streams for eventing — without leaving KV |
| **Built-in expiration** | TTL makes caches and sessions self-cleaning |
| **Low operational complexity** | Few knobs compared to relational or wide-column stores |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **Key-only access** | No querying by value; you must know the key. Secondary lookups require a separate index (another KV or search index). |
| **No relationships / joins** | Everything is application-managed; denormalization or fan-out is on you. |
| **Opaque values** | Cannot search inside a value; to filter on a field, fetch and deserialize in the app. |
| **Memory cost** (in-memory) | RAM is expensive; dataset must fit (or you must accept eviction/overflow to disk). |
| **Durability trade-offs** | Pure-cache nodes lose data on restart unless snapshotted/AOF; tune for your loss tolerance. |
| **Eviction policies** | When memory fills, keys get evicted (LRU, LFU, TTL) — missing keys in production is a common outage cause. |
| **Hot keys** | A single heavily-read key (flash sale, celebrity tweet) can saturate a shard; needs read-through cache or key partitioning. |

**Common DBA traps:** using KV as a system of record (no durability/ACID), no eviction policy → OOM, storing large values (fragmentation, slow transfers), no sharding-key planning (hot partitions), skipping TTL → unbounded growth, caching without cache-invalidation strategy (stale data).

---

## 5. Ideal use cases

- **Application caching:** database query result cache, API response cache (Redis/Memcached)
- **Session storage:** web/session state with TTL (Redis, DynamoDB)
- **Feature flags & configuration:** fast read-by-key for toggles
- **Counters & rate limiting:** INCR/decr, sliding-window rate limiters (Redis)
- **Shopping carts / ephemeral state:** short-lived user baskets
- **Message broker lightweight queuing:** Redis Streams, list-based queues
- **Leaderboards / real-time rankings:** Redis sorted sets
- **Simple metadata lookup:** service discovery, feature-store embeddings by key

---

## 6. When to avoid it

- **You need to query by anything other than the key** → Document, Wide-Column, or Search
- **You need joins or multi-row transactions** → Relational
- **You need to search inside values** → Search & Analytics or Document
- **You need strong durability for money-like data** → Relational or Ledger
- **The dataset exceeds affordable RAM** and you need disk-bound scale → Wide-Column or Relational

---

## 7. Implementations

### In-memory (RAM-first)
| Product | License | Notes |
|---------|---------|-------|
| Redis | Redis Source Available License (RSALv2 / SSPL for Redis 7.4+) | The dominant KV store; rich data structures, pub/sub, streams, Lua, cluster mode, optional persistence (RDB/AOF). Valkey is the open-source fork (Linux Foundation). |
| Valkey | Apache 2.0 | Open-source fork of Redis; drop-in compatible; backed by Linux Foundation, AWS, Google Cloud. |
| Memcached | BSD | Pure distributed memory cache; no persistence, no data structures beyond strings. Simpler than Redis; use when you only need a cache. |

### Disk-backed / distributed
| Product | Notes |
|---------|-------|
| Amazon DynamoDB | Proprietary, fully managed; SSD-backed; single-digit ms at any scale; partition key + sort key; ACID transactions (limited); on-demand and provisioned capacity. |
| Redis Enterprise | Commercial Redis with active-active geo-distribution, flash storage tiers, search/vector modules. |
| Apache Ignite | In-memory compute + KV; SQL and compute grid; Java ecosystem. |
| Etcd | Go, Raft-based, strongly consistent; service discovery and configuration (Kubernetes backbone) — not a general app KV. |
| FoundationDB | Distributed KV with ACID; Apple; layers on top (document, etc.). |

### Embedded
| Product | Notes |
|---------|-------|
| RocksDB / LevelDB | Embedded KV storage engines (Facebook/Google); used inside Cassandra, Kafka, etc. Not network services. |
| BoltDB / Badger | Embedded KV for Go applications. |

---

## 8. Typical patterns senior DBAs should teach

- **Cache-aside (look-aside):** Application checks cache first; on miss, reads system of record, writes to cache with TTL. The database owns truth; the cache is a copy.
- **Read-through / write-through:** Cache layer populates itself on miss and writes through to system of record; abstracts cache misses from the app.
- **Write-behind (write-back):** Writes go to cache first, flushed to system of record asynchronously — faster writes, risk of data loss on cache failure.
- **Cache invalidation:** TTL is the blunt instrument; use versioned keys, pub/sub invalidation, or write-through for correctness. Never cache without an invalidation strategy.
- **Hot-key mitigation:** Add a random suffix/salt to popular keys, or front them with a local in-process cache (L1) + shared cache (L2).
- **Connection pooling:** Redis is single-threaded per shard; use pooled connections, not one-per-request.
- **Persistence tuning:** Choose RDB (snapshots, fast restart, potential data loss) vs AOF (every write, durable, slower rewrite) vs both; match to your RPO.
- **Lua scripts:** Perform atomic read-modify-write (e.g., check-then-set) in one round trip; avoid race conditions.

---

## 9. Key-value vs alternatives

| Scenario | Key-value | Better alternative |
|----------|-----------|-------------------|
| Session store, sub-ms | ✅ Best fit | — |
| Product lookup by ID | ✅ Good | — |
| Query products by price/category | ❌ No secondary query | Document or Search |
| Shopping cart with TTL | ✅ Best fit | — |
| Financial ledger | ❌ No ACID/integrity | Relational or Ledger |
| Friend-of-friend | ❌ No relationships | Graph |
| Full-text log search | ❌ No index inside values | Search & Analytics |

---

## 10. Senior DBA decision checklist — "Choose key-value when…"

- [ ] Access is almost always by a known key
- [ ] Sub-millisecond latency matters more than complex queries
- [ ] Data fits in RAM (or you accept disk-backed KV performance)
- [ ] You need TTL-based auto-expiry (sessions, cache)
- [ ] You do **not** need joins, secondary indexes, or multi-record transactions
- [ ] The value is opaque to the database (you serialize/deserialize)
- [ ] You have a cache-invalidation/eviction story and a system of record behind it

**Recommendation:** Redis (or Valkey) is the default for caching, sessions, and counters; Amazon DynamoDB is the default managed, disk-backed KV when you need managed durability and seamless scale. Treat KV as a **cache or derived layer** in front of a system of record — never as the system of record itself.

---

## 11. Resources

- **[Redis Documentation](https://redis.io/docs)** — data structures, cluster, persistence
- **[Valkey](https://valkey.io)** — open-source Redis fork
- **[Amazon DynamoDB Developer Guide](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/)** — partition keys, capacity modes
- **[Memcached Protocol](https://github.com/memcached/memcached/wiki/Protocol)** — simple cache wire protocol
- **Reference sites:** MongoDB "Types of Databases"; Matillion "Types of Databases with Examples"; InterSystems "11 Types of Databases"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
Key-value databases — senior DBA one-liner
-----------------------------------------
Model:        Opaque value by unique key; GET/PUT/DELETE
Consistency:  Tunable; often eventual, strong available
Scales:       Horizontal by key sharding; in-memory = microsecond latency
Best for:     Caching, sessions, counters, rate limits, carts, feature flags
Avoid for:    Query-by-value, joins, system of record, search-inside-value
Start here:   Redis/Valkey (cache), DynamoDB (managed durable KV)
Golden rule:  KV is a cache/copy layer — the system of record lives elsewhere
TTL tip:      Always set expiry; unbounded growth is the #1 KV outage cause
```

*Last updated: 2026-12-23 | Redis 7 / Valkey 8 / DynamoDB context*