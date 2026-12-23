# Database Types — Overview & Decision Framework

> **Audience:** Senior DBA / data architect  
> **Purpose:** Teach the major database categories, ground them in CAP / PACELC, and give a repeatable method for recommending a database (or combination) for an application.  
> **Status:** Reference — companion to the per-type notes in `@Databases`.

---

## 1. The taxonomy in one view

| Category | Data model | Typical query API | Consistency | Best-known for |
|----------|-----------|-------------------|-------------|----------------|
| **Relational (RDBMS)** | Tables, rows, columns, FKs | SQL | ACID (strong) | Systems of record, transactions, complex joins |
| **Document** | JSON / BSON documents | Document query + indexes | Tunable (often eventual) | Flexible schemas, content catalogs, user profiles |
| **Key-Value** | opaque value by key | GET / PUT / DELETE | Eventual or strong | Caching, sessions, simple lookups, sub-ms latency |
| **Wide-Column / Column-Family** | Sparse distributed rows × columns | CQL / Thrift-like | Tunable | Time-ordered writes, high ingest, telemetry |
| **Graph** | Nodes, edges, properties | Cypher / Gremlin / SPARQL | ACID usually | Relationships, recommendations, fraud, networks |
| **Time-Series** | Timestamped metrics/events | SQL-like or custom TSQL | Eventual / strong | Monitoring, IoT, financial ticks, downsampling |
| **Search & Analytics** | Documents + inverted index | JSON query DSL (Lucene-based) | Eventual | Full-text search, log analysis, observability |
| **In-Memory** | Tables / KV in RAM | SQL or GET/PUT | Tunable, durability optional | Sub-millisecond caching, feature stores, ad-tech |
| **Vector** | Embedding vectors | ANN similarity search | Eventual | RAG, semantic search, recommendation embeddings |
| **Spatial / Geospatial** | Geometry / geography | SQL with spatial functions | ACID usually | GIS, routing, location-based services |
| **Ledger / Immutable** | Append-only journal | SQL-like ledger queries | Strong, verifiable | Audit trails, financial ledgers, compliance |
| **Multi-Model** | 2+ models in one engine | Multiple APIs | Varies by model | Reducing operational sprawl when needs overlap |
| **NewSQL** | Relational tables + distributed storage | SQL | ACID (distributed) | Horizontal scale without giving up SQL/ACID |
| **Legacy (Hierarchical / Network / Object)** | Tree / graph / objects | Proprietary navigational APIs | Varies | Legacy mainframe / niche — maintain, don't adopt |

---

## 2. The theory you teach with

### CAP theorem
In the presence of a network partition (**P**), a distributed store can provide at most two of:
- **C**onsistency — every read receives the most recent write or an error
- **A**vailability — every request receives a (non-error) response
- **P**artition tolerance — the system keeps working despite network splits

**Practical translation for DBAs:** partitions happen. You're really choosing between consistency and availability when things break. There is no "avoid P."

### PACELC (refines CAP)
- **P**artitions → trade off **A**vailability vs **C**onsistency
- **E**lse (normal operation) → trade off **L**atency vs **C**onsistency

Use this to explain why a "strongly consistent" relational DB can still feel slow under cross-region latency, and why an eventually consistent key-value store stays fast.

### ACID vs BASE
- **ACID** (Atomicity, Consistency, Isolation, Durability): relational and most graph/ledger stores. Cost: coordination, lower write throughput at scale.
- **BASE** (Basically Available, Soft state, Eventual consistency): most NoSQL stores. Cost: application must handle temporary inconsistency, read-your-writes is not guaranteed.

### One size does not fit all
A single database type rarely satisfies every workload in an application. Expect **polyglot persistence**: match the store to the access pattern, not the other way around.

---

## 3. Decision framework: how to recommend a database

Walk stakeholders through these steps in order. Document the answers — they become your architecture decision record (ADR).

### Step 1 — Characterize the workload
| Question | Why it matters |
|----------|----------------|
| What is the primary access pattern? (point lookups, range scans, joins, full-text, graph traversal, similarity search) | Each store is optimized for one or two patterns |
| What is the read/write ratio and expected throughput (ops/sec)? | Determines sharding and caching needs |
| What are the latency SLAs? (sub-ms, <50 ms, seconds) | Rules out disk-bound or cross-region strongly-consistent stores |
| How large is the dataset and how fast is it growing? | Drives partitioning strategy and cost |
| What is the data shape? (fixed schema, evolving semi-structured, nested, geospatial, vectors) | Rules in or out document, wide-column, spatial, vector |
| How critical is consistency? (financial ledger = strong; activity feed = eventual acceptable) | Drives ACID vs BASE choice |
| What are the operational constraints? (team skills, existing licenses, cloud vendor, multi-region, backup/recovery) | The best technical fit fails if nobody can operate it |

### Step 2 — Map workload to type(s)
Use the per-type notes for details, but the short version:

| If your workload is… | Start here |
|----------------------|------------|
| System of record, money, inventory, complex transactions, many joins | **Relational (RDBMS)** |
| Flexible/semi-structured content, catalogs, user profiles, rapid iteration | **Document** |
| Sub-millisecond lookups by key, sessions, caching, counters | **Key-Value** |
| High-volume time-ordered writes, metrics, IoT, telemetry | **Wide-Column** or **Time-Series** |
| Relationships are the data (recommendations, fraud, social, network) | **Graph** |
| Full-text search, log/observability, "find me everything about X" | **Search & Analytics** |
| Embedding similarity, semantic search, RAG, AI embeddings | **Vector** |
| Geographic shapes, routing, proximity search | **Spatial / Geospatial** |
| Immutable audit trail, financial compliance, tamper evidence | **Ledger / Immutable** |
| Horizontal SQL scale with ACID, replacing sharded RDBMS | **NewSQL** |
| Multiple of the above, want to reduce engines | **Multi-Model** |

### Step 3 — Check the "avoid" conditions
Before committing, confirm none of the type's weaknesses disqualify it (see each per-type note under "When to avoid it"). Common dealbreakers:
- Needing multi-table transactions across a document store
- Needing graph traversals in a relational store at scale
- Needing strong consistency in an eventually consistent wide-column store under partitions
- Needing ad-hoc SQL analytics on a pure key-value store

### Step 4 — Plan the deployment topology
- Single-region vs multi-region (latency vs consistency cost)
- Managed cloud service vs self-hosted (operational burden vs lock-in)
- Replication factor, backup strategy, point-in-time recovery, disaster recovery
- Monitoring: query latency, cache hit ratio, replication lag, connection pool saturation

### Step 5 — Define the rollout and exit criteria
- Pilot on one bounded context (one microservice, one domain)
- Success metrics: latency p95/p99, error rate, ops cost per million queries, DBA toil hours
- Exit/rollback plan if the chosen type misses its SLA

---

## 4. Recommended application stacks (reference)

These are starting points, not mandates. Adjust per the framework above.

| Application archetype | Suggested persistence | Rationale |
|-----------------------|----------------------|-----------|
| E-commerce (catalog, orders, payments) | RDBMS (orders/payments) + Document (catalog) + Search (product discovery) + Key-Value (cart/session) | ACID for money; flexible schema for products; full-text for discovery; fast session state |
| SaaS multi-tenant B2B app | RDBMS (tenant data, subscriptions) + Search (workspace search) + Key-Value (caching/rate limiting) | Relational integrity per tenant; full-text across tenant content |
| IoT / telemetry platform | Time-Series (metrics) + Wide-Column (events) + Object storage (raw) + RDBMS (device registry) | Optimized for high write volume; relational for device metadata |
| Fraud detection / recommendation engine | Graph (relationships) + Vector (embeddings) + RDBMS (accounts) | Traverse relationships; similarity search; system of record |
| Content / media platform | Document (articles/profiles) + Search (discovery) + Key-Value (caching, CDN state) + Object storage (assets) | Semi-structured content; fast discovery; low-latency delivery |
| Financial ledger / payments | Ledger/immutable + RDBMS (balances) | Tamper-evident audit trail + strong balance consistency |

---

## 5. Teaching checklist (for the senior DBA presenting this)

- [ ] Draw the CAP triangle and explain why partitions are non-negotiable
- [ ] Contrast ACID (one node / coordinated) vs BASE (distributed / eventual)
- [ ] Show a real query in SQL vs the equivalent in a document, key-value, and graph API
- [ ] Walk one application archetype through the 5-step framework
- [ ] Label which stores are "systems of record" vs "caches/derived data"
- [ ] Define the operational runbook: backups, replication lag, failover, patching

---

## 6. Quick reference: pick-one heuristic

```
Needs ACID + joins + complex transactions        → Relational (RDBMS)
Needs flexible schema + hierarchical data        → Document
Needs sub-ms key lookups / caching               → Key-Value
Needs massive time-ordered write volume          → Wide-Column / Time-Series
Needs relationship traversal as the core query   → Graph
Needs full-text / log search                     → Search & Analytics
Needs embedding similarity / semantic search     → Vector
Needs geographic proximity / shapes              → Spatial
Needs tamper-evident audit trail                 → Ledger
Needs horizontal SQL scale with ACID             → NewSQL
Unsure / mixed needs                             → Start with Relational; add specialty stores as patterns emerge
```

---

## Related notes

- `01_Relational_Databases_RDBMS.md`
- `02_Document_Databases.md`
- `03_Key_Value_Databases.md`
- `04_Wide_Column_Databases.md`
- `05_Graph_Databases.md`
- `06_Time_Series_Databases.md`
- `07_Search_and_Analytics_Engines.md`
- `08_In_Memory_Databases.md`
- `09_Vector_Databases.md`
- `10_Spatial_Geospatial_Databases.md`
- `11_Ledger_and_Immutable_Databases.md`
- `12_Multi_Model_Databases.md`
- `13_NewSQL_Databases.md`
- `14_Legacy_Hierarchical_Network_Object.md`
- `15_Application_Database_Selection_Guide.md`

---

**Reference sites:** InterSystems "11 Types of Databases," MongoDB "Types of Databases," Matillion "Types of Databases with Examples," Medium "Choosing the Right Database" (Dinesh Arney)

*Last updated: 2026-12-23*