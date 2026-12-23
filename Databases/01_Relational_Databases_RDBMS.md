# Relational Databases (RDBMS)

> **Audience:** Senior DBA / data architect  
> **Type:** Relational / SQL  
> **Consistency model:** ACID (strong) by default  
> **Status:** The default system of record for most enterprises — start here unless a workload demands otherwise.

---

## 1. What it is

A relational database stores data in **tables (relations)** of rows and columns, enforces a predefined schema, relates tables through **primary and foreign keys**, and is queried with **SQL**. The relational model (Codd, 1970) separates logical data organization from physical storage, and ACID transactions make it the canonical choice for systems of record: anything where correctness and consistency matter more than raw write volume — ledgers, inventory, customer accounts, payroll.

The relational model's enduring strength is **declarative query + strong consistency + broad tooling**. Its enduring cost is **schema rigidity and coordination overhead at scale**.

---

## 2. Core concepts & architecture

| Concept | What it means operationally |
|---------|-----------------------------|
| **Schema (DDL)** | Tables, columns, data types, constraints defined upfront; `ALTER TABLE` is a DDL operation that locks/rewrites |
| **Primary key** | Uniquely identifies each row; clustered in many engines (InnoDB, SQL Server) |
| **Foreign key** | Declarative referential integrity; enforced by the engine (cost: write coordination) |
| **Normalization (1NF–5NF)** | Eliminate redundancy and update anomalies; trades storage efficiency for join complexity |
| **ACID transactions** | Atomicity, Consistency, Isolation, Durability; default isolation is usually Read Committed or Repeatable Read |
| **SQL** | Declarative DML/DDL; optimizer chooses execution plan |
| **Indexes** | B-tree (default), bitmap, GIN/GIST (Postgres), columnstore; speed reads, slow writes, consume storage |
| **MVCC** | Multi-version concurrency control (Postgres, Oracle, SQL Server with RCSI) — readers don't block writers |
| **Storage engine** | Pluggable in MySQL/MariaDB (InnoDB, MyRocks, ColumnStore); monolithic in Postgres/Oracle/SQL Server |
| **Replication** | Primary-standby (logical or physical), multi-primary (conflict resolution required) |
| **Sharding** | Application- or middleware-driven horizontal partitioning; native in some NewSQL, not in classic RDBMS |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **ACID guarantees** | Correctness for money, inventory, state machines; no application-level compensation logic |
| **Declarative SQL** | Ad-hoc queries, reporting, and analytics without writing application code |
| **Referential integrity** | Foreign keys prevent orphaned rows; the engine guards the data |
| **Mature ecosystem** | Drivers for every language, BI/ETL tooling, monitoring, backup, DBA expertise widely available |
| **Complex joins** | Efficiently combine many tables in one query with a cost-based optimizer |
| **Strong consistency** | Read-your-writes, serializable isolation options, linearizable replication |
| **Fine-grained security** | Row/column security, grants, auditing, encryption at rest/in transit |
| **Point-in-time recovery** | WAL/binlog-based PITR, flashback, flashback query (Oracle) |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **Schema rigidity** | Frequent `ALTER TABLE` on large tables is expensive/locking; slows iterative development |
| **Horizontal write scaling is hard** | Classic RDBMS scales reads via replicas, but writes go to a single primary; sharding is application-managed |
| **Join cost at scale** | Joining billions of rows across nodes is slow; denormalization eventually creeps in |
| **Write amplification** | Indexes and FK checks slow bulk loads; use bulk-load/disable-constraints patterns |
| **Semi-structured pain** | Storing and querying evolving JSON is possible (Postgres JSONB, MySQL JSON) but not the native strength |
| **Vertical scaling ceiling** | Bigger hardware hits diminishing returns and cost walls; then you must shard or move to NewSQL |
| **Connection overhead** | One connection per client is heavy; requires connection pooling (PgBouncer, RDS Proxy) |
| **DBA toil** | Index tuning, vacuuming (Postgres), statistics, patching, upgrade testing |

**Common DBA traps:** selecting `SELECT *` in hot paths, missing indexes causing table scans, running reports on the primary, forgetting vacuum/autovacuum (Postgres bloat), no connection pooling under load, skipping FKs "for performance" and enforcing integrity in the app instead.

---

## 5. Ideal use cases

- **Systems of record:** customer accounts, orders, invoices, inventory, general ledger
- **Transactional applications:** ERP, CRM, banking core, payroll, booking/reservation
- **Complex reporting & ad-hoc analytics** on structured data (with read replicas or a reporting warehouse)
- **Applications requiring strong referential integrity** (healthcare claims, supply chain)
- **Regulated environments** needing audit, encryption, and fine-grained access control

---

## 6. When to avoid it

- **Write volumes in the millions/sec** with simple key access → Key-Value or Wide-Column
- **Relationship traversal is the dominant query** (friends-of-friends, fraud rings) → Graph
- **Full-text search or log exploration** → Search & Analytics
- **Embedding/semantic similarity** → Vector
- **Rapidly evolving semi-structured schemas** where migrations block deploys → Document (but consider Postgres JSONB as a hybrid)
- **Geospatial proximity as the primary query** → Spatial (though PostGIS closes much of this gap)

---

## 7. Implementations

### Open source
| Product | License | Notes |
|---------|---------|-------|
| PostgreSQL | PostgreSQL/MIT | Most feature-rich open-source RDBMS; JSONB, PostGIS, advanced indexes, extensible. Default recommendation for new greenfield work. |
| MySQL / MariaDB | GPL | Web-scale read workloads, replication mature, InnoDB default; MyRocks for write-heavy SSD. |
| SQLite | Public domain | Embedded, zero-administration, file-based. Great for edge devices, mobile, local-first apps; not client-server. |

### Commercial
| Product | Notes |
|---------|-------|
| Oracle Database | Enterprise flagship; advanced security, partitioning, RAC, Exadata, autonomous DB; high cost, deep DBA skill pool. |
| Microsoft SQL Server | Strong Windows/Azure integration, columnstore indexes, Always On, SSIS/SSRS/SSIS ecosystem. |
| IBM Db2 | Mainframe and LUW heritage; strong in finance/insurance. |
| SAP HANA | In-memory relational; ERP/SAP workloads. |

### Managed cloud
- **AWS:** Amazon RDS (Postgres, MySQL, MariaDB, Oracle, SQL Server, Db2), Amazon Aurora (Postgres/MySQL-compatible, distributed storage)
- **Google Cloud:** Cloud SQL, AlloyDB (Postgres-compatible, high performance)
- **Microsoft Azure:** Azure Database for PostgreSQL/MySQL, Azure SQL Database / Managed Instance
- **MongoDB Atlas** (document — see note 02; included here only because teams often compare)

---

## 8. Typical patterns senior DBAs should teach

- **Write to primary, read from replicas:** offload reporting/analytics to read replicas; monitor replication lag.
- **Connection pooling:** PgBouncer / RDS Proxy / PgCat in front of the DB; never one connection per web thread at scale.
- **Partitioning:** declarative partitioning (Postgres 10+) or table inheritance for large time-series-like tables inside Postgres.
- **Bulk loading:** `COPY` / `LOAD DATA` with indexes dropped or `UNLOGGED` tables for staging, then swap.
- **Change data capture (CDC):** logical replication / Debezium to stream changes to search, cache, or data warehouse without loading the primary.
- **Connection & query hygiene:** prepared statements, parameterized queries (no string interpolation = injection), explain analyze for slow queries.

---

## 9. Relational vs alternatives (quick comparison)

| Scenario | Relational | Better alternative |
|----------|-----------|-------------------|
| ACID money movement | ✅ Best fit | — |
| Product catalog with evolving attributes | ⚠️ Works (JSONB) | Document |
| Session cart, 100k req/sec by key | ⚠️ Overkill | Key-Value |
| Friend-of-friend queries | ❌ Joins explode | Graph |
| Full-text product search | ⚠️ `LIKE` is slow | Search & Analytics |
| Metrics at 100k writes/sec | ❌ Not built for it | Time-Series / Wide-Column |
| Global scale, strong SQL | ⚠️ Sharding pain | NewSQL |

---

## 10. Senior DBA decision checklist — "Choose relational when…"

- [ ] The data is the **system of record** and correctness is non-negotiable
- [ ] You need multi-row transactions, FK integrity, or serializable isolation
- [ ] Ad-hoc SQL reporting / BI is a requirement
- [ ] The schema is relatively stable (changes weekly/monthly, not per deploy)
- [ ] Write throughput fits a single primary (or you accept sharding complexity)
- [ ] Your team can operate backups, PITR, replication, and patching

**Recommendation:** For a new application without a proven specialty requirement, **start with PostgreSQL on a managed service**. It is the safest default: ACID, extensible (JSONB, PostGIS, full-text), rich optimizer, and you can bolt on document/search/vector features inside the same engine before introducing a second database type.

---

## 11. Resources

- **[PostgreSQL Documentation](https://www.postgresql.org/docs)** — the best open-source RDBMS reference
- **[The Art of PostgreSQL](https://book.artofpostgresql.com)** — advanced SQL for developers/DBAs
- **[Use The Index, Luke](https://use-the-index-luke.com)** — indexing and tuning essentials
- **[MongoDB vs PostgreSQL](https://www.mongodb.com/compare/mongodb-vs-postgresql)** — document vs relational framing
- **[AWS RDS / Aurora documentation](https://aws.amazon.com/rds/)** — managed relational operations
- **Reference sites:** InterSystems "11 Types of Databases"; MongoDB "Types of Databases"; Matillion "Types of Databases with Examples"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
Relational (RDBMS) — senior DBA one-liner
-----------------------------------------
Model:        Tables, rows, columns, FKs; SQL
Consistency:  ACID (strong)
Scales:       Reads via replicas; writes vertical or sharded
Best for:     Systems of record, transactions, complex queries, reporting
Avoid for:    Massive simple key writes, graph traversal, full-text search, vectors
Start here:   PostgreSQL (managed) — the safe default
Pair with:    Key-Value cache, Search index, Document store (polyglot)
```

*Last updated: 2026-12-23 | PostgreSQL 17 / MySQL 8 / SQL Server 2022 context*