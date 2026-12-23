# Vector Databases

> **Audience:** Senior DBA / data architect  
> **Type:** Specialized — vector / embedding similarity  
> **Consistency model:** Usually eventual; varies by engine  
> **Status:** The store for AI/ML embeddings — semantic search, RAG, recommendation — usually a specialty layer alongside your system of record.

---

## 1. What it is

A vector database stores **embeddings** — high-dimensional vectors (arrays of floating-point numbers) produced by ML models — and supports **approximate nearest neighbor (ANN) search**: given a query vector, find the most similar stored vectors by cosine similarity, dot product, or Euclidean distance. Each vector is typically paired with metadata (a document ID, text, filtering attributes) so you can combine similarity search with filtered queries.

Vector stores are the retrieval backbone of **RAG (retrieval-augmented generation)**, semantic search, recommendation systems, and similarity matching. They are almost never the system of record; they index embeddings of data that lives in a relational or document store.

---

## 2. Core concepts & architecture

| Concept | What it means operationally |
|---------|-----------------------------|
| **Vector / embedding** | Fixed-length array of floats (e.g., 384, 768, 1536, 4096 dims) representing semantic meaning |
| **Similarity metric** | Cosine similarity, dot product, Euclidean (L2) distance — chosen by embedding model |
| **ANN index** | Approximate nearest-neighbor index (HNSW, IVF, IVF-PQ, LSH, diskANN) — trades perfect recall for speed |
| **Recall** | Fraction of true nearest neighbors returned; the key quality metric (trade with latency) |
| **Metadata / payload** | Filterable attributes stored with each vector (tenant_id, category, date) |
| **Hybrid search** | Vector similarity + keyword/BM25/filtering in one query |
| **Sharding / replication** | Distribute vectors across nodes; replicas for availability |
| **Embedding model** | External model (OpenAI, Cohere, SentenceTransformers, Bedrock) that creates vectors — the DB does not embed |
| **Re-embedding on model change** | Changing models changes vector space; you must re-embed and re-index everything |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **Semantic similarity** | Finds conceptually related items even with no shared keywords |
| **Fast ANN search** | Sub-second nearest-neighbor over millions/billions of vectors |
| **Metadata filtering** | Combine vector search with `tenant_id = X AND date > Y` filters |
| **Hybrid search** | Semantic + keyword search in one query (best of both) |
| **RAG enablement** | Retrieves relevant context for LLMs to ground generation |
| **Recommendation** | Item-item and user-item similarity for recommendations |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **Approximate, not exact** | ANN may miss true nearest neighbors; tune recall vs latency; not for "the exact top-k" guarantees |
| **Embedding model coupling** | Vectors are model-specific; changing models requires re-embedding and re-indexing all data |
| **No transactions / weak consistency** | Most vector stores lack ACID; not for system-of-record data |
| **High-dimensional cost** | More dimensions = bigger index, slower search, more RAM |
| **Filtering can kill performance** | Highly selective metadata filters force post-filtering and can scan many vectors |
| **Not for raw data storage** | Store metadata and references; keep the actual documents elsewhere |
| **Immature operational tooling** | Backup, PITR, migration, and DBA expertise less mature than RDBMS |
| **Recall drift** | Data distribution shifts over time; recall and relevance degrade; needs re-evaluation |

**Common DBA traps:** expecting exact nearest neighbors (ANN is approximate), changing embedding models without a re-embed plan, storing large documents in the vector DB, no recall evaluation (how do you know search is good?), over-filtering causing slow queries, treating vector DB as the system of record.

---

## 5. Ideal use cases

- **RAG / LLM applications:** retrieve relevant document chunks to ground LLM answers
- **Semantic search:** search by meaning, not keywords (help centers, documentation, enterprise search)
- **Recommendation systems:** "similar items," "users like you," content-based recommendations
- **Duplicate / near-duplicate detection:** find similar documents, images, or records
- **Image / audio / video similarity:** perceptual hashing and embedding search
- **Fraud / anomaly:** embeddings of transactions or behavior, find outliers
- **Semantic cache:** cache LLM responses by similar queries

---

## 6. When to avoid it

- **System of record / transactions** → Relational
- **Keyword-only search** → Search & Analytics (Elasticsearch/OpenSearch) — often cheaper
- **Simple metadata lookup by key** → Key-Value or Relational
- **You need exact guarantees, not approximate** → Exact search (brute force) only feasible at small scale
- **The vectors are the only data** → You still need a system of record for the underlying documents

---

## 7. Implementations

### Dedicated vector databases
| Product | License | Notes |
|---------|---------|-------|
| Milvus | Apache 2.0 | Cloud-native vector DB; distributed; multiple index types; good at scale. |
| Weaviate | BSL | Vector + hybrid search (vector + BM25); GraphQL/REST; modules for embedding; cloud and self-hosted. |
| Pinecone | Proprietary (managed) | Fully managed vector DB; serverless and pod-based; simple API; you don't operate infra. |
| Qdrant | Apache 2.0 | Rust-based; vector + payload filtering; good ops story; self-hosted and cloud. |
| Chroma | Apache 2.0 | Embedded/local-first vector DB; popular for prototyping and small RAG apps. |
| pgvector | PostgreSQL license | **PostgreSQL extension** for vector storage and ANN search — brings vectors into a relational DB. |

### Vector search added to existing engines
| Product | Notes |
|---------|-------|
| Elasticsearch / OpenSearch | Dense vector field + k-NN search; hybrid search with BM25 |
| MongoDB Atlas | Vector search (Lucene-based) on documents |
| Amazon OpenSearch | k-NN and vector search |
| Azure AI Search | Vector + hybrid search; managed |
| Redis (RedisVL) | Vector search on Redis via RedisVL / RediSearch |
| Cassandra / DataStax Astra | Vector search add-on on wide-column |
| PostgreSQL + pgvector | Vector in Postgres; ANN indexes (HNSW, IVFFlat) |

---

## 8. Typical patterns senior DBAs should teach

- **Store references, not documents:** Keep the vector + an ID + small metadata; keep full documents in the relational/document store.
- **Hybrid search > pure vector:** Combine vector similarity with keyword (BM25) and metadata filters; semantic alone misses exact keyword matches.
- **Evaluate recall:** Measure recall@k against a ground-truth set; tune index (HNSW `M`, `efConstruction`) for your recall/latency target.
- **Plan for re-embedding:** Version your embedding model; when it changes, re-embed all vectors. Keep old and new indexes side-by-side during migration.
- **Filter before/after vector search wisely:** Selective filters → pre-filter (post-filtering scans many vectors); use metadata indexes.
- **Choose the right similarity metric:** Cosine for text embeddings (most common), dot product for normalized embeddings, L2 for distance-based models — match your embedding model.
- **Dimension discipline:** Don't use more dimensions than your model produces; more dims = cost with no benefit.
- **Operational maturity:** Backup strategy, index rebuild, rolling upgrades — test before production.

---

## 9. Vector vs alternatives

| Scenario | Vector DB | Better alternative |
|----------|-----------|-------------------|
| Semantic search / RAG | ✅ Best fit | — |
| Product recommendation by similarity | ✅ Best fit | — |
| Keyword search only | ⚠️ Overkill | Elasticsearch/OpenSearch |
| Simple key lookup | ❌ No | Key-Value / Relational |
| ACID system of record | ❌ No | Relational / Ledger |
| Vectors inside relational app | ⚠️ pgvector | pgvector if you want one engine |

**Note:** pgvector is the pragmatic choice if you already run PostgreSQL and your vector needs are moderate — it avoids adding a new engine. Dedicated vector DBs (Milvus, Weaviate, Qdrant, Pinecone) make sense at large scale or when you need advanced hybrid search.

---

## 10. Senior DBA decision checklist — "Choose vector when…"

- [ ] You need semantic similarity search (meaning, not keywords)
- [ ] You are building RAG, recommendation, or duplicate detection
- [ ] You have embeddings from an external model (or will generate them)
- [ ] You can tolerate approximate results (ANN)
- [ ] You have a system of record for the underlying documents
- [ ] You can evaluate recall and tune the index

**Recommendation:** Start with **pgvector on PostgreSQL** if you already run Postgres and vector volume is moderate — one engine to operate. For large scale, dedicated hybrid search, or managed simplicity, use **Weaviate, Qdrant, Milvus, or Pinecone**. Always pair with a relational system of record and evaluate recall from day one.

---

## 11. Resources

- **[pgvector Documentation](https://github.com/pgvector/pgvector)** — Postgres vector extension, HNSW/IVFFlat indexes
- **[Milvus Documentation](https://milvus.io/docs)** — distributed vector DB
- **[Weaviate Documentation](https://weaviate.io/developers/weaviate)** — hybrid vector + BM25 search
- **[Qdrant Documentation](https://qdrant.tech/documentation)** — Rust vector DB, payload filtering
- **[Pinecone Documentation](https://docs.pinecone.io)** — managed vector DB
- **[Hugging Face Embeddings](https://huggingface.co/models?other=embeddings)** — embedding models
- **Reference sites:** Matillion "Types of Databases with Examples"; InterSystems "11 Types of Databases"; MongoDB "Types of Databases"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
Vector databases — senior DBA one-liner
---------------------------------------
Model:        High-dimensional embeddings + metadata; ANN similarity search
Consistency:  Usually eventual; not ACID
Scales:       Horizontal sharding; recall trades with latency
Best for:     RAG, semantic search, recommendations, similarity/dedup
Avoid for:    System of record, transactions, exact guarantees, keyword-only search
Start here:   pgvector (Postgres) if you run Postgres; else Weaviate/Qdrant/Milvus/Pinecone
Golden rule:  Store ID + vector + small metadata; documents live elsewhere
Recall rule:  Measure recall@k; tune index; re-embed when model changes
```

*Last updated: 2026-12-23 | pgvector / Weaviate / Qdrant / Pinecone context*