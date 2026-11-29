# Client Engagement Process

> **Version**: 0.1  
> **Status**: Draft  
> **Goal**: Consistent, professional, profitable engagements from discovery to delivery

---

## 🔄 Engagement Lifecycle

```
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│   INQUIRY    │──▶│  DISCOVERY   │──▶│   SCOPING    │──▶│  EXECUTION   │──▶│  CLOSURE     │
│  (0–1 week)  │   │  (1–2 weeks) │   │  (1 week)    │   │  (2–8 weeks) │   │  (1 week)    │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘
```

---

## Phase 1: INQUIRY → DISCOVERY (Week 0–1)

### Trigger
- Inbound inquiry (email, referral, website)
- Outbound outreach (target accounts, conferences)
- Existing client expansion

### Qualification Checklist (Must Have All)

| Criterion | Yes/No | Notes |
|-----------|--------|-------|
| **Decision-maker identified** | ☐ | Budget authority + technical sponsor |
| **Real problem defined** | ☐ | Not "we want synthetic data" but "we need X to decide Y" |
| **Budget range discussed** | ☐ | Ballpark: $25K–$500K+ depending on scope |
| **Timeline realistic** | ☐ | Minimum 4 weeks for non-trivial work |
| **Data access path clear** | ☐ | Or explicit zero-real-data approach agreed |

### Discovery Call Agenda (60–90 min)

1. **Context** (15 min): Business problem, current pain, prior attempts
2. **Decisions** (20 min): What specific decisions will synthetic data enable?
3. **Data Landscape** (15 min): What real data exists? Schema? Volume? Access?
4. **Constraints** (15 min): Privacy? Standards? Scale? Integration? Team?
5. **Success** (10 min): How will we measure "this worked"?
6. **Next Steps** (5 min): NDA? Data sample? Technical deep-dive?

### Output: **Discovery Summary** (1-pager)

| Field | Content |
|-------|---------|
| Client & Contacts |  |
| Problem Statement |  |
| Target Decisions |  |
| Real Data Availability |  |
| Constraints (Privacy/Standards/Scale) |  |
| Success Metrics |  |
| Budget Indication |  |
| Timeline Need |  |
| **Go/No-Go** | ☐ Proceed to Scoping ☐ Decline (reason) |

---

## Phase 2: DISCOVERY → SCOPING (Week 1–2)

### Activities

| Activity | Owner | Duration |
|----------|-------|----------|
| **NDA Execution** | Legal | 1–3 days |
| **Data Sample Review** | DMA Technical Lead | 2–5 days |
| **Technical Deep-Dive** | DMA + Client Engineers | 1–2 sessions |
| **SCM Elicitation Workshop** | DMA Lead | 2–4 hours |
| **Draft SDS** | DMA Lead | 1 week |
| **Client SDS Review** | Client Sponsor + Tech | 3–5 days |
| **Finalize Scope & Pricing** | DMA Lead | 1–2 days |

### SDS (Synthetic Data Specification) — Core Scoping Artifact

| Section | Required? |
|---------|-----------|
| Decision Context & Success Metrics | ✅ Yes |
| Real Data Profile (schema, distributions, samples) | ✅ Yes |
| Causal Assumptions (SCM diagram + narrative) | ✅ Yes |
| Privacy & Standards Requirements | ✅ Yes |
| Scale, Refresh, Integration Targets | ✅ Yes |
| Acceptance Criteria (quantitative gates) | ✅ Yes |
| Out of Scope (explicit) | ✅ Yes |
| Timeline & Milestones | ✅ Yes |
| Pricing & Payment Terms | ✅ Yes |

### Pricing Model Selection

| Model | When to Use | Pricing Basis |
|-------|-------------|---------------|
| **Fixed Price** | Clear scope, known data, standard domain | SDS deliverables × rate card |
| **Time & Materials** | Exploratory, evolving scope, novel domain | Hourly rate × estimated hours + 20% buffer |
| **Milestone-Based** | Multi-phase, client wants checkpoints | % at each milestone (e.g., 30/40/30) |
| **Retainer** | Ongoing generation needs | Monthly hours × rate (rollover ≤ 20%) |

---

## Phase 3: SCOPING → EXECUTION (Week 2+)

### Kickoff (Week 2, Day 1)

**Attendees**: DMA Lead, Client Sponsor, Client Tech Lead, DMA Engineers

**Agenda**:
1. Confirm SDS v1.0 (sign-off)
2. Introduce team, communication channels (Slack/Teams, email, Jira/GH)
3. Review timeline, milestones, gate dates
4. Data access provisioning (VPN, DB creds, sample exports)
5. First QC gate date locked
6. Retrospective cadence (bi-weekly)

### Execution Cadence

| Cadence | Meeting | Duration | Participants |
|---------|---------|----------|--------------|
| **Daily** | Standup (async OK) | 15 min | DMA engineers |
| **Bi-weekly** | Sync + Demo | 30–60 min | DMA + Client Tech |
| **Monthly** | Steering Review | 60 min | DMA Lead + Client Sponsor |
| **Per Gate** | Gate Review | 30 min | DMA Lead + Client Tech |

### Gate Reviews (Mandatory)

| Gate | Timing | Criteria | Go/No-Go |
|------|--------|----------|----------|
| **Config Freeze** | Week 2–3 | SDS signed, realism config approved, seeds locked | ☐ |
| **First Generation** | Week 3–4 | Sample dataset (10K rows) passes all QC gates | ☐ |
| **Scale Test** | Week 4–6 | Full-volume generation passes performance + QC | ☐ |
| **Final Delivery** | Target - 1 week | All gates green, package complete, docs ready | ☐ |

### Change Control

| Change Type | Process |
|-------------|---------|
| **Scope Addition** | New SDS section → impact analysis (time/cost) → client approval → amended SDS |
| **Config Adjustment** | Document in config changelog → re-run affected gates → notify client |
| **Timeline Shift** | Early warning (2+ weeks) → revised plan → sponsor approval |
| **Team Change** | Notify client → knowledge transfer plan → no billing for ramp-up |

---

## Phase 4: EXECUTION → CLOSURE (Final Week)

### Delivery Package Assembly

| Component | Owner | Reviewer |
|-----------|-------|----------|
| Data Package | Engineer | DMA Lead |
| QC Report | Engineer | Client Tech |
| Documentation | Engineer | DMA Lead |
| Config Repo | Engineer | Client Tech (access) |
| Compliance Evidence | DMA Lead | Legal (if needed) |

### Client Acceptance

1. **Delivery** — Secure transfer (SFTP, S3 signed URL, physical media)
2. **Verification** — Client runs provided validation notebook
3. **Sign-off** — Client Sponsor signs Acceptance Certificate
4. **Invoice** — Final milestone invoice issued

### Retrospective (Internal + Client)

| Meeting | Focus | Output |
|---------|-------|--------|
| **Internal Retro** | What worked? What didn't? Process improvements? | Action items in `TODO.md` |
| **Client Retro** | Value delivered? Gaps? Next opportunities? | Testimonial / Case study permission / Expansion scope |

### Knowledge Transfer

- [ ] Config repo access granted to client
- [ ] Generation documentation complete
- [ ] Validation notebooks executable by client
- [ ] Support contact defined (30-day post-delivery included)

---

## 📋 Communication Standards

| Channel | Purpose | SLA |
|---------|---------|-----|
| **Slack/Teams** | Daily coordination, quick questions | 4 hr business hours |
| **Email** | Formal decisions, scope changes, invoices | 24 hr |
| **Video Call** | Gate reviews, deep-dives, retrospectives | Scheduled |
| **GitHub/Jira** | Task tracking, config changes, issues | Real-time |

### Status Report Template (Weekly, Friday EOD)

```
## Week <N> Status — <Project ID>

### Completed
- [ ] Item 1
- [ ] Item 2

### In Progress
- [ ] Item 3 (50%)
- [ ] Item 4 (blocked on X)

### Upcoming (Next Week)
- [ ] Item 5
- [ ] Item 6

### Gates
- ✅ Config Freeze (Week 2)
- ⏳ First Generation (Week 4) — on track / at risk

### Risks / Blockers
1. **Risk**: Data access delayed — **Mitigation**: Using synthetic-to-synthetic for now
2. **Blocker**: Client VPN not provisioned — **Owner**: Client IT

### Decisions Needed
- [ ] Approve realism config v1.2 (see attached)
```

---

## 🚫 Engagement Anti-Patterns (Red Flags)

| Anti-Pattern | Detection | Response |
|--------------|-----------|----------|
| "We'll know it when we see it" | No quantitative success metrics | **Require** SDS success metrics before scoping |
| "Just make it look like production" | No causal thinking, wants Level 1 | **Educate** on causal grounding; decline if refused |
| Scope creep without change control | New requests in standups | **Enforce** change control process |
| No real data access after 2 weeks | Blocked on validation | **Escalate** to sponsor; switch to expert-review mode |
| Client team unavailable for gates | Gates delayed > 1 week | **Pause** billing; reset timeline |

---

## 📚 Templates & Assets

| Template | Location |
|----------|----------|
| Discovery Summary | `05_Client_Engagement/templates/Discovery_Summary.md` |
| SDS (Synthetic Data Spec) | `04_Project_Templates/Project_Spec_Template.md` |
| Gate Review Checklist | `05_Client_Engagement/templates/Gate_Review.md` |
| Weekly Status Report | `05_Client_Engagement/templates/Weekly_Status.md` |
| Acceptance Certificate | `05_Client_Engagement/templates/Acceptance_Certificate.md` |
| Retrospective Template | `05_Client_Engagement/templates/Retrospective.md` |
| NDA (Mutual) | Legal / `05_Client_Engagement/legal/NDA_Template.md` |
| MSA (Master Services Agreement) | Legal / `05_Client_Engagement/legal/MSA_Template.md` |

---

*Process version: 0.1 | Reviewed: 2026-11-29 | Next: 2027-02-28*