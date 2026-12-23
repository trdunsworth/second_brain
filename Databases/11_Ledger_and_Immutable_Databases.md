# Ledger & Immutable Databases

> **Audience:** Senior DBA / data architect  
> **Type:** Specialized — ledger / immutable / append-only  
> **Consistency model:** Strong, cryptographically verifiable  
> **Status:** For audit trails, financial ledgers, and compliance where "the record cannot be altered or deleted" is a hard requirement.

---

## 1. What it is

A ledger database is an **append-only, immutable journal** of transactions. Every change is recorded as a new entry; existing entries are never updated or deleted (only superseded by new entries). Entries are **cryptographically chained** (hash of previous entry) so any tampering is detectable, and the database provides a **verifiable history** — you can prove what the data was at any point in time and that it hasn't been altered.

Ledger stores are **systems of record for truth and audit**, not general-purpose application databases. You use them for balances, money movements, compliance records, and anything where regulators or auditors demand an immutable, tamper-evident history.

---

## 2. Core concepts & architecture

| Concept | What it means operationally |
|---------|-----------------------------|
| **Append-only journal** | Writes create new entries; no UPDATE/DELETE of committed history |
| **Transaction / entry** | A record with timestamp, sequence number, and payload |
| **Cryptographic chaining** | Each entry's hash includes the previous entry's hash → tamper-evident chain |
| **Digest / hash** | SHA-256 (or similar) summary of entries for verification |
| **Verifiable history** | Query the state of any entry at any point in time (time travel) |
| **Revision / version** | Each item has versions; you can diff between revisions |
| **Strong consistency** | Typically ACID; linearizable reads of the ledger |
| **Ledger vs blockchain** | Ledger DB is centralized (one operator, trusted); blockchain is decentralized. Ledger DBs are faster and simpler; blockchains add consensus you usually don't need. |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **Immutability** | History cannot be rewritten; meets audit and regulatory requirements |
| **Tamper evidence** | Cryptographic hashing detects any alteration |
| **Time-travel queries** | Reconstruct state as of any point in time |
| **Strong consistency** | ACID; correct balances and transaction ordering |
| **Audit-ready** | Built-in provenance — who changed what, when |
| **Simpler than blockchain** | No mining, no consensus, no tokens; centralized operation |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **Append-only grows forever** | Storage grows with every change; needs archival/retention strategy |
| **No true delete** | GDPR "right to be forgotten" conflicts with immutability; you can redact payloads but the entry remains |
| **Not for general app data** | Poor fit for frequently-updated user profiles, content catalogs |
| **Write overhead** | Hashing and chaining add latency vs a plain relational write |
| **Query model is narrower** | Optimized for ledger queries; ad-hoc analytics needs export to a warehouse |
| **Smaller ecosystem** | Fewer tools, drivers, and DBA expertise than relational |
| **Vendor lock-in risk** | Proprietary ledger formats (QLDB) make migration harder |

**Common DBA traps:** using a ledger DB as the general application database, forgetting GDPR/data-retention implications of immutability, not verifying hashes periodically (trust but verify), no archival plan (unbounded growth), confusing "ledger database" with "blockchain" and paying for decentralization you don't need.

---

## 5. Ideal use cases

- **Financial ledgers:** general ledger, payments, balances, wallet transactions
- **Audit trails:** who changed what, when, and why (compliance: SOX, HIPAA, GDPR records of processing)
- **Supply chain provenance:** origin and custody history of goods
- **Identity / credential history:** issuance, revocation, rotation history
- **Regulatory compliance:** records that must be retained and unalterable
- **Security event logging:** tamper-evident audit logs

---

## 6. When to avoid it

- **Frequently updated content / user profiles** → Relational or Document
- **You need to delete data (GDPR right to erasure)** → Careful; immutability conflicts; use relational with audit table instead
- **General-purpose application database** → Relational
- **Decentralized trust needed** → Blockchain (but most organizations don't need this)
- **High-volume analytics on ledger history** → Export to a data warehouse; don't run BI on the ledger

---

## 7. Implementations

### Managed / cloud
| Product | Notes |
|---------|-------|
| **Amazon QLDB** | Managed ledger database; immutable, cryptographically verifiable, SQL-like ( PartiQL ), journal + history tables. AWS-native. (Note: AWS announced QLDB end-of-life/migration path — verify current status before adopting.) |
| **Amazon Aurora PostgreSQL** | Can build ledger patterns with immutable audit tables + pgcrypto; not a native ledger but often sufficient. |

### Relational-ledger patterns (build your own)
| Product | Notes |
|---------|-------|
| PostgreSQL + append-only audit tables | Immutable insert-only audit log, triggers, row-level security, pgcrypto for hashing; a common DIY ledger |
| Event sourcing on Kafka + relational | Append-only event log (Kafka) as the ledger; materialized views in relational |

### Blockchain / distributed ledger (only if decentralization required)
| Product | Notes |
|---------|-------|
| Hyperledger Fabric | Permissioned blockchain/DLT; enterprise consortiums |
| Ethereum / public chains | Public, decentralized; slow, expensive; rarely the right choice for internal ledgers |

---

## 8. Typical patterns senior DBAs should teach

- **Append-only audit table:** Every mutating transaction writes an insert-only audit row (before/after images, user, timestamp, hash). Cheap DIY ledger in PostgreSQL.
- **Hash chain:** Store `hash = SHA256(prev_hash || entry_payload)`; verify periodically by recomputing the chain.
- **Time-travel views:** Query `AS OF` system-versioned tables (SQL Server) or build bitemporal tables (valid time + transaction time) in PostgreSQL.
- **Separate system of record from audit ledger:** The operational DB handles current state; the ledger holds the immutable history. Sync via CDC (Debezium).
- **Retention & archival:** Archive old ledger entries to object storage (S3/Glacier) to bound primary storage cost.
- **Redaction vs deletion:** For GDPR, redact payload fields (PII) while keeping the entry hash and metadata — immutability preserved, privacy addressed.
- **Don't run analytics on the ledger:** Replicate ledger data to a warehouse for BI; keep the ledger for transaction integrity.

---

## 9. Ledger vs alternatives

| Scenario | Ledger DB | Better alternative |
|----------|-----------|-------------------|
| Financial general ledger | ✅ Best fit | — |
| Tamper-evident audit trail | ✅ Best fit | — |
| GDPR right-to-be-forgotten heavy | ❌ Conflicts | Relational + audit table |
| General app state | ❌ No | Relational / Document |
| Decentralized multi-party trust | ⚠️ Blockchain instead | Hyperledger / public chain |
| Analytics on history | ❌ No | Data warehouse (replicate from ledger) |

---

## 10. Senior DBA decision checklist — "Choose ledger when…"

- [ ] The data must be append-only and never altered or deleted
- [ ] You need cryptographic tamper evidence and verifiable history
- [ ] Auditors/regulators require proof of data integrity over time
- [ ] You are recording money, balances, or compliance-critical events
- [ ] You do **not** need decentralization (a single trusted operator is fine)
- [ ] You have an archival/retention plan for unbounded growth

**Recommendation:** If you need a managed ledger, evaluate cloud ledger offerings carefully (watch vendor longevity — e.g., QLDB's status). More commonly and more flexibly, implement a **ledger pattern in PostgreSQL**: insert-only audit tables, `pgcrypto` hash chains, system-versioned/bitemporal tables, and CDC to a warehouse for analytics. Reserve true ledger/blockchain for when immutability is a legal requirement, not a preference.

---

## 11. Resources

- **[Amazon QLDB Developer Guide](https://docs.aws.amazon.com/qldb/latest/developerguide/)** — ledger concepts, journal, verification (verify current AWS availability)
- **[PostgreSQL Documentation — Row Security / Triggers](https://www.postgresql.org/docs)** — building DIY audit ledgers
- **[Event Sourcing (Martin Fowler)](https://martinfowler.com/eaaDev/EventSourcing.html)** — append-only event log pattern
- **[Bitemporal data modeling](https://www.vldb.org/)** — valid time + transaction time
- **Reference sites:** InterSystems "11 Types of Databases"; Matillion "Types of Databases with Examples"; MongoDB "Types of Databases"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
Ledger & immutable databases — senior DBA one-liner
---------------------------------------------------
Model:        Append-only journal; cryptographic hash chain; time-travel queries
Consistency:  Strong / ACID
Scales:       Writes grow storage forever; archive old entries
Best for:     Financial ledgers, audit trails, compliance, provenance, tamper-evident logs
Avoid for:    General app state, frequent updates, GDPR-heavy deletion, analytics
Start here:   DIY ledger in PostgreSQL (append-only audit + pgcrypto); evaluate managed ledger only if required
Golden rule:  Immutability is a feature, not a default — don't pay for it unless you need it
GDPR note:    Redact payloads, don't delete entries; immutability conflicts with right-to-erasure
```

*Last updated: 2026-12-23 | QLDB / PostgreSQL context*