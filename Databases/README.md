# @Databases

> **Scope:** Teaching-grade reference notes on database types, written for a senior DBA audience. Each note covers the data model, strengths, weaknesses, ideal use cases, production implementations, and a "when to recommend it" decision frame.
> **Audience:** Senior DBAs, data architects, and tech leads who need to teach database categories and recommend the right store for an application.

## How these notes are organized

| File | What it covers |
|------|----------------|
| `00_Database_Types_Overview_and_Decision_Framework.md` | The full taxonomy, CAP / PACELC grounding, and a step-by-step method for choosing a database for an application |
| `01_Relational_Databases_RDBMS.md` | SQL / relational model, ACID, normalization, RDBMS products |
| `02_Document_Databases.md` | JSON/BSON document stores, schema flexibility, indexing |
| `03_Key_Value_Databases.md` | Simple get/put/delete, ultra-fast lookups, caching |
| `04_Wide_Column_Databases.md` | Column-family / wide-column stores, sparse rows, time-ordered writes |
| `05_Graph_Databases.md` | Nodes, edges, properties, relationship traversal |
| `06_Time_Series_Databases.md` | Timestamped metrics/events, downsampling, retention |
| `07_Search_and_Analytics_Engines.md` | Full-text search, inverted indexes, log/event analytics |
| `08_In_Memory_Databases.md` | RAM-first stores, sub-millisecond latency, durability trade-offs |
| `09_Vector_Databases.md` | Embedding similarity search, ANN indexes, RAG / AI workloads |
| `10_Spatial_Geospatial_Databases.md` | Geometry/geography types, spatial indexes, GIS workloads |
| `11_Ledger_and_Immutable_Databases.md` | Append-only, cryptographic verification, audit trails |
| `12_Multi_Model_Databases.md` | One engine, multiple data models (doc + graph + KV + etc.) |
| `13_NewSQL_Databases.md` | Horizontal SQL scalability with ACID, distributed SQL |
| `14_Legacy_Hierarchical_Network_Object.md` | Pre-relational models and object databases — know them, rarely choose them |
| `15_Application_Database_Selection_Guide.md` | Worked recommendation examples by application archetype |

## The senior-DBA framing

Every note answers the same six questions so you can teach from them and compare across types:

1. **What is it?** — Core data model and the problem it was built to solve.
2. **How does it scale?** — Vertical vs. horizontal, sharding model, read/write scaling.
3. **Strengths** — Where it earns its keep in production.
4. **Weaknesses / pitfalls** — Where it falls over, and the operational tax.
5. **Implementations** — Mature open-source and commercial products, plus managed cloud options.
6. **Recommendation frame** — "Choose this when… / Avoid this when… / Pair it with…"

## Guiding principle

There is no "best" database — only the best fit for a workload's consistency, latency, throughput, query, and operational requirements. Modern applications are usually **polyglot**: a relational system of record, a document store for flexible content, a key-value cache, and a search index, each owned by the team that operates it. Use these notes to make that choice deliberately instead of by default.

---

*Maintained as a living reference. Contributions and corrections welcome.*