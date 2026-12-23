# Legacy Models: Hierarchical, Network & Object Databases

> **Audience:** Senior DBA / data architect  
> **Type:** Legacy / pre-relational and object-oriented  
> **Consistency model:** Varies; often proprietary  
> **Status:** Know them to maintain legacy systems and understand why the relational model won — almost never adopt for new development.

---

## 1. What these are

These are **pre-relational and object-oriented** data models that dominated before SQL and relational databases became the default (roughly 1960s–1990s), plus object databases that tried to map application objects directly to storage in the 1990s–2000s. None use SQL as their native language, none enforce the relational model, and none have the modern tooling, optimizer, or DBA talent pool of relational systems.

- **Hierarchical:** data organized as a tree (parent → children); one-to-many only; a child has exactly one parent.
- **Network:** data organized as a graph of records and sets; many-to-many allowed via "sets"; navigational access paths.
- **Object-Oriented (OODBMS):** database stores application objects directly (with inheritance, methods, references); object query language instead of SQL.

Examples: IBM IMS (hierarchical), IDS/IDMS (network), ObjectStore / Versant / db4o (object-oriented).

---

## 2. Core concepts & architecture

| Model | Structure | Access pattern | Typical example |
|-------|-----------|----------------|-----------------|
| **Hierarchical** | Tree (parent-child) | Navigate from root down; one parent per child | IBM IMS (mainframes) |
| **Network** | Graph of records + sets | Navigational via set links; many-to-many | IDS / IDMS |
| **Object-Oriented** | Objects with inheritance & references | Object query language; traverse object references | ObjectStore, Versant, db4o |

Common traits across all three:
- **Navigational access:** You follow pointers/paths from record to record; there is no declarative query optimizer like SQL.
- **No ad-hoc queries:** Changing a query often requires changing the access path or program.
- **Tight coupling:** Data structure is tied to the application program that navigates it.
- **No standard SQL:** Proprietary APIs, precompilers, or navigational languages.

---

## 3. Strengths (in their era)

| Strength | Context |
|----------|---------|
| **Fast predictable traversal** | If you know the access path, hierarchical/network reads are very fast — no optimizer overhead |
| **Natural for one-to-many hierarchies** | Org charts, bill of materials, product structures fit the tree model |
| **Object-model fit** (OODBMS) | No object-relational mapping; objects stored as-is; good for CAD/CAM, CASE tools in the 1990s |
| **Mature in specific verticals** | IMS still runs major banking/telecom/mainframe workloads; IDMS in insurance/government |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **Rigid access paths** | Queries not anticipated by the schema are slow or impossible without restructuring |
| **Many-to-many is awkward** (hierarchical) | Requires virtual logical children or duplication |
| **No declarative SQL** | No ad-hoc reporting; every query is a program; BI tooling absent |
| **Tight app-data coupling** | Changing the database schema requires changing application programs |
| **Shrinking talent pool** | Few DBAs know IMS/IDMS/ObjectStore; retiring workforce |
| **Poor tooling ecosystem** | No modern backup, monitoring, replication, or cloud-native tooling |
| **Vendor lock-in / obsolescence** | Proprietary formats; vendors have consolidated or exited |
| **Object-relational impedance "solution" failed** | OODBMS never gained broad adoption; relational + ORM won |

**Common DBA traps:** assuming hierarchical/network can be queried like SQL, trying to build new systems on OODBMS, underestimating the cost of maintaining mainframe navigational databases, no disaster-recovery modernization path.

---

## 5. Ideal use cases (today)

- **Maintaining existing production systems:** IMS/IDMS workloads still running banking, insurance, telecom, government mainframes
- **Specific hierarchical data with fixed access paths:** bill of materials where traversal patterns never change (and even then, modern relational handles it)
- **Niche engineering/CAD:** object databases in legacy design systems

These are **maintain, don't adopt** scenarios.

---

## 6. When to avoid it (i.e., almost always for new work)

- **Any new application development** → Relational, Document, or appropriate modern type
- **Ad-hoc reporting / BI** → No SQL, no BI tools → Relational warehouse
- **Changing access patterns** → Navigational models break
- **You need a modern DBA ecosystem** → These lack tooling, talent, cloud options

---

## 7. Implementations (legacy)

| Model | Product | Status |
|-------|---------|--------|
| Hierarchical | IBM IMS / IMS DB | Active on IBM mainframes; legacy banking/telecom |
| Network | CA IDMS (IDS), TOTAL | Legacy; insurance/government mainframes |
| Object-Oriented | ObjectStore, Versant, db4o, Objectivity | Largely obsolete; some embedded/niche use |
| Modern descendant | XML databases (eXist, BaseX), JSON document stores | Document stores (MongoDB, CouchDB) are the spiritual successor to flexible-schema storage |

---

## 8. Why relational won (and what it teaches us)

- **Declarative SQL** separates what you want from how to get it; the optimizer chooses access paths, not the programmer.
- **Physical/logical independence** lets you change storage without rewriting applications.
- **Ad-hoc queries** enable BI and analytics without new code.
- **Standardization** created a massive ecosystem of tools, drivers, and talent.
- **Normalization** reduces redundancy and update anomalies.

Object databases failed partly because the "object-relational impedance mismatch" was better solved by ORMs on relational databases than by abandoning the relational model.

---

## 9. Senior DBA decision checklist — legacy models

- [ ] Are you maintaining an existing IMS/IDMS/ObjectStore system? → Plan a **modernization/offload** path, not new feature development on it.
- [ ] Are you considering a hierarchical/network/object DB for a new app? → **No.** Use relational (PostgreSQL) as the default, or a modern NoSQL type if a specific workload demands it.
- [ ] Do you have fixed, predictable hierarchical traversal with never-changing queries? → Even so, relational + recursive CTEs or graph is more maintainable.
- [ ] Do you need to extract data from a legacy system? → Build ETL/CDC to a relational or document store; don't extend the legacy DB.

**Recommendation:** Treat hierarchical, network, and object databases as **legacy to be maintained and eventually migrated off**. For any new application, start with PostgreSQL (relational) and add specialty stores (document, graph, search, etc.) only when a workload genuinely requires them. The relational model's victory was not accidental.

---

## 10. Resources

- **[IBM IMS Documentation](https://www.ibm.com/docs/en/ims)** — hierarchical mainframe database (maintenance reference)
- **[Bachman diagrams / network model](https://en.wikipedia.org/wiki/Network_model)** — historical context
- **[Object database (Wikipedia)](https://en.wikipedia.org/wiki/Object_database)** — OODBMS overview and why it faded
- **[The relational model (Codd, 1970)](https://www.seas.upenn.edu/~zives/03f/cis550/codd.pdf)** — foundational paper
- **Reference sites:** InterSystems "11 Types of Databases"; Matillion "Types of Databases with Examples"; MongoDB "Types of Databases"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 11. Quick reference card

```
Legacy models — senior DBA one-liner
------------------------------------
Hierarchical:   Tree, one parent per child, navigational (IBM IMS — mainframes)
Network:        Graph of sets, many-to-many, navigational (IDMS — legacy)
Object-Oriented: Store app objects directly; no O/R mapping (largely obsolete)
Consistency:    Varies, proprietary
Scales:         Vertical/mainframe; no modern horizontal story
Best for:       Maintaining existing legacy production systems only
Avoid for:      Any new development — use relational (PostgreSQL) default
Key lesson:     Declarative SQL + physical/logical independence is why relational won
Golden rule:    Maintain legacy, migrate off; never start new on these
```

*Last updated: 2026-12-23 | Legacy/mainframe context*