# Document Databases

> **Audience:** Senior DBA / data architect  
> **Type:** NoSQL — document-oriented  
> **Consistency model:** Tunable; usually eventual by default, strong consistency available per-read/write  
> **Status:** The default choice for flexible, semi-structured content; often paired with a relational system of record.

---

## 1. What it is

A document database stores data as **documents** — typically JSON, BSON, or JSONB — where each document is a self-contained record with nested fields, arrays, and sub-documents. There is no enforced cross-document schema (schema-on-read rather than schema-on-write), and queries target documents by field values, ranges, or full-text. The unit of atomicity is usually a **single document**; multi-document transactions exist (MongoDB 4.0+, Couchbase, FoundationDB) but carry performance cost and are not the default design assumption.

Think of document stores as "the application object serialized and stored." They excel when the data shape varies per record, evolves rapidly, or is consumed as a whole object by the application.

---

## 2. Core concepts & architecture

| Concept | What it means operationally |
|---------|-----------------------------|
| **Document** | JSON/BSON/JSONB record; may nest arrays and sub-objects; flexible schema per document |
| **Collection** | Bucket of documents (roughly analogous to a table, but unstructured) |
| **Schema-on-read** | Structure is interpreted by the application/query at read time; no `ALTER TABLE` for new fields |
| **Secondary indexes** | B-tree or inverted indexes on any field path; support range and equality queries |
| **Query language** | JSON-fluent DSL (MongoDB MQL), Couchbase N1QL (SQL for JSON), CouchDB Mango/MapReduce |
| **Atomicity** | Single-document atomic operations; multi-document ACID transactions available in modern engines |
| **Replication / sharding** | Replica sets for availability; automatic sharding by shard key (range or hash) |
| **Aggregation pipeline** | Stage-based processing ($match, $group, $lookup, $unwind) — the equivalent of SQL GROUP BY/joins |
| **TTL indexes** | Auto-expire documents after a time (sessions, cache) |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **Flexible / evolving schema** | Add fields per document without migrations; ideal for rapid iteration and heterogeneous content |
| **Natural object mapping** | Document maps 1:1 to application objects (ORM impedance mismatch largely disappears) |
| **Horizontal write scalability** | Native sharding by shard key; scales writes by adding shards |
| **High availability** | Replica sets with automatic failover |
| **Rich indexing** | Indexes on nested fields, arrays, geospatial, text, TTL |
| **Aggregation framework** | Server-side analytics without moving data to the app |
| **Developer velocity** | No DBA gatekeeping for schema changes; schema evolves with code |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **No enforced schema** | Inconsistent field names/types across documents push validation into the application; data rot over time |
| **Joins are weak** | `$lookup` / joins exist but are expensive at scale; denormalization or application-side joins required |
| **Multi-document transactions are costly** | Available but slow; not the design sweet spot — don't build a financial ledger on eventual consistency |
| **Data duplication** | Denormalized nested data duplicates information; updates touch many documents |
| **Index bloat** | Indexing every nested path consumes RAM and slows writes; index only query paths |
| **Query complexity ceiling** | Complex ad-hoc analytical queries are harder than SQL; BI tooling is weaker |
| **Eventual consistency traps** | Read-after-write may miss recent writes depending on read concern/write concern |
| **Schema drift goes unnoticed** | Without governance, "flexible schema" becomes "no schema"; hard to refactor later |

**Common DBA traps:** indexing every field ("index everything" kills write throughput), skipping data validation (use JSON schema validation in MongoDB/Couchbase), treating the document store as a system of record for money, running unbounded aggregation pipelines without `$match` early, no sharding-key planning (hot shards).

---

## 5. Ideal use cases

- **Content management & catalogs:** product catalogs, articles, media metadata, CMS content
- **User profiles & preferences:** heterogeneous attributes per user, social profiles
- **Content management & catalogs:** product catalogs, articles, media metadata, CMS content
- **IoT device shadows / telemetry documents:** varying sensor attributes per device
- **Rapid prototyping & MVPs:** schema changes with every sprint
- **E-commerce product data:** attributes differ by category (shirt vs laptop)

---

## 6. When to avoid it

- **Financial transactions requiring multi-document ACID** → Relational or Ledger
- **Heavy multi-table/collection joins and reporting** → Relational
- **Strict schema governance and data standardization** → Relational
- **Sub-millisecond simple key lookups at massive scale** → Key-Value
- **Graph traversals as the core workload** → Graph

---

## 7. Implementations

### Open source / source-available
| Product | License | Notes |
|---------|---------|-------|
| MongoDB | SSPL (source-available) | The dominant document store; rich query language, aggregation, sharding, replica sets; JSON schema validation; ACID multi-document transactions (4.0+). |
| CouchDB | Apache | REST/HTTP-first, MapReduce views, multi-master replication, P2P sync; good for offline-first/mobile. |
| Couchbase | Community/Enterprise | Memory-first architecture (managed cache + persistent), N1QL (SQL for JSON), key-value + document, cross-datacenter replication. |
| FerretDB | AGPL | Open-source MongoDB-compatible proxy on PostgreSQL — if you want the Mongo API on Postgres. |

### Commercial / managed
| Product | Notes |
|---------|-------|
| MongoDB Atlas | Fully managed MongoDB; serverless, multi-region, search indexes (Lucene-based), data lake. |
| Amazon DocumentDB | MongoDB-compatible managed service (AWS); not MongoDB under the hood, compatibility lags versions. |
| Azure Cosmos DB (NoSQL API) | Multi-model; document API is JSON; globally distributed, tunable consistency (5 levels). |
| Google Cloud Firestore / Datastore | Document-native, serverless, mobile/web sync; Firestore is the modern choice. |
| Couchbase Capella | Managed Couchbase. |
| AWS DynamoDB | Key-value primary but supports JSON document values; often used as a document store (see note 03). |

---

## 8. Typical patterns senior DBAs should teach

- **Schema validation:** Enforce JSON schema at the database level (MongoDB `validator`, Couchbase) so "flexible" doesn't become "chaotic."
- **One document = one aggregate root:** Store what is read/written together together; avoid spanning documents.
- **Shard key selection:** Choose a high-cardinality, write-distributed key (e.g., `tenant_id + timestamp` hash); avoid monotonically increasing keys that create hot shards.
- **Read/write concerns:** Tune `w` (write concern) and `r` (read concern) per operation — majority for financial, majority-or-faster for feeds.
- **Aggregation pipeline hygiene:** Put `$match` and `$project` early; avoid `$unwind` on large arrays without bounds; use indexes on match fields.
- **TTL for ephemeral data:** Sessions, carts, cache entries with auto-expiry.
- **Change streams:** CDC equivalent — subscribe to document changes to update search indexes or caches.

---

## 9. Document vs relational (decision frame)

| Question | Relational | Document |
|----------|-----------|----------|
| Schema stability | Stable, versioned migrations | Evolving, per-deploy |
| Primary access | Rows via SQL, many joins | Whole documents by key/field |
| Multi-record integrity | ACID across tables | Single-document atomic; multi-doc txn costly |
| Data shape | Fixed columns | Nested, heterogeneous |
| Analytical/BI needs | Strong | Weak; use aggregation or export to warehouse |

**Rule of thumb:** If every record looks the same and you join heavily → relational. If records differ by type and you fetch whole objects → document.

---

## 10. Senior DBA decision checklist — "Choose document when…"

- [ ] The data is semi-structured or heterogeneous (fields vary per record)
- [ ] Schema changes every sprint and migrations would block deploys
- [ ] The application reads and writes whole objects, not normalized rows
- [ ] Horizontal write scaling matters more than multi-record transactions
- [ ] You can validate schema at the app or DB level to prevent drift
- [ ] You do **not** need cross-document ACID for money-like operations

**Recommendation:** Use MongoDB (Atlas or self-managed) as the default document store; prefer CouchDB for offline-first/mobile sync; consider FerretDB if you want the Mongo API backed by Postgres. Keep a relational system of record for anything transactional, and treat the document store as a flexible content layer — not a ledger.

---

## 11. Resources

- **[MongoDB Manual](https://www.mongodb.com/docs/manual)** — data modeling, sharding, transactions
- **[CouchDB Guide](https://docs.couchdb.org/en/stable/)** — REST API, replication
- **[Couchbase Docs](https://docs.couchbase.com)** — N1QL, memory-first architecture
- **[JSON Schema](https://json-schema.org)** — validation for flexible documents
- **Reference sites:** MongoDB "Types of Databases"; Matillion "Types of Databases with Examples"; InterSystems "11 Types of Databases"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
Document databases — senior DBA one-liner
-----------------------------------------
Model:        JSON/BSON/JSONB documents in collections
Consistency:  Tunable; eventual default, strong available
Scales:       Horizontal via sharding; reads via replicas
Best for:     Flexible content, catalogs, user profiles, rapid iteration
Avoid for:    Money/ledgers, heavy joins, strict schema governance
Start here:   MongoDB (managed Atlas) — default document store
Pair with:    Relational system of record, Key-Value cache, Search index
Schema tip:   Enforce JSON schema validation so flexible != chaotic
```

*Last updated: 2026-12-23 | MongoDB 7 / CouchDB 3 / Couchbase 7 context*