---
title: "Daily Log - {{ LOG_DATE }}"
tags: ["daily-log", "journal", "reflection", "notes", "cbt", "attitude-adjustment"]
date: "{{ LOG_DATE }}"
created: "{{ LOG_DATE }}"
# Calendar plugin compatibility
workday: true
all_day: false
---

# Daily Log - {{ LOG_DATE }}

> **Comprehensive daily driver for Obsidian** — integrates workspaces, CBT/TEAM-CBT, attitude adjustment goals, wisdom sources, and reflection
>
> **Mode:** ☐ **Full** (complete all sections) &nbsp;|&nbsp; ☐ **Minimal** (morning intentions, workspace highlights, evening 3-line review, CBT spot-check only)
> **Day Type:** ☐ Weekday &nbsp;|&nbsp; ☐ Weekend &nbsp;|&nbsp; ☐ Holiday/PTO
> **Weekend Note:** If Weekend/Holiday → skip Workspaces or treat as "Personal Projects" only

---

## 🌙 Almanac
*Moon phase, Western/Celtic/Chinese astrology, astronomical events, pagan holidays, and druidic teachings for {{ LOG_DATE }}*

> **Note:** This section requires the Templater version of the template (`daily_log_template_templater.md`) with the `almanac.js` user script to auto-populate. For manual use, consult your preferred almanac/ephemeris.

---

## 📋 Template Variables Reference
*For Templater / manual fill — copy this block to a snippet if helpful*

```
{{ LOG_DATE }}           → YYYY-MM-DD (today)
{{ MORNING_START }}      → e.g., 05:30
{{ MORNING_END }}        → e.g., 08:30
{{ ALX_START }}          → e.g., 08:30
{{ ALX_END }}            → e.g., 17:00
{{ DMA_START }}          → e.g., 17:30
{{ DMA_END }}            → e.g., 20:00
{{ TM_TIME }}            → e.g., "Tue/Thu 19:00-20:30"
{{ AREA_NUM }}           → e.g., 42
{{ MIDDAY_TIME }}        → e.g., 12:30
{{ AFTERNOON_START }}    → e.g., 13:00
{{ EVENING_END }}        → e.g., 21:00
{{ EVENING_REFLECTION_START }} → e.g., 21:00
{{ EVENING_REFLECTION_END }}   → e.g., 21:30
{{ SLEEP_TARGET }}       → e.g., 22:30
{{ PRE_DAWN_ACTIVITIES }}     → free text
{{ MORNING_ROUTINE }}         → free text
{{ INITIAL_THOUGHTS }}        → free text
{{ ALX_NOTES }}               → free text
{{ DMA_NOTES }}               → free text
{{ TM_NOTES }}                → free text
{{ PERSONAL_NOTES }}          → free text
{{ AFTERNOON_WORK }}          → free text
{{ PERSONAL_DEV_SECTION }}    → free text
{{ SOCIAL_SECTION }}          → free text
{{ WELLNESS_SECTION }}        → free text
{{ DAY_ACCOMPLISHMENTS }}     → free text
{{ EMOTIONAL_STATE }}         → free text
{{ KEY_LEARNINGS }}           → free text
{{ TOMORROWS_PRIORITIES }}    → free text
{{ WIND_DOWN_ROUTINE }}       → free text
{{ FUTURE_NOTES }}            → free text
{{ LINKS }}                   → free text (wiki-links, URLs)
```

> **🎤 Voice Capture Tip:** Dictate sections marked with 🎤 — works well with Obsidian Mobile + iOS/Android voice input

---

## Morning ({{ MORNING_START }} – {{ MORNING_END }})

### Pre-Dawn / Early Morning 🎤
{{ PRE_DAWN_ACTIVITIES }}

### Morning Routine 🎤
{{ MORNING_ROUTINE }}

### Medication / Supplements / Physical Check
| Item | Dose | Time Taken | Notes |
|---|---|---|---|
| | | | |
| | | | |

**Physical Symptoms (1-10):** Sleep ___ | Energy ___ | Appetite ___ | Tension ___ | Focus ___

### Intentions & Initial Thoughts 🎤
**Top 3 Priorities Today:**
1. 
2. 
3. 

**Energy Budget for Today (allocate 100%):**
- Deep Work: ___% | Meetings: ___% | Admin: ___% | Personal: ___% | Recovery: ___%

**Immediate Thoughts / Goals:**
{{ INITIAL_THOUGHTS }}

### CBT/TEAM-CBT Morning Spot-Check
| Check | Status | Notes |
|---|---|---|
| Mood check-in (0-100%): Sad__ Anxious__ Angry__ Guilty__ Hopeless__ | | |
| Anticipated challenges / triggers today | | |
| Values-aligned intention | | |
| One behavioral experiment / exposure planned | | Prediction — Difficulty: __% Satisfaction: __% |

---

## Workspaces
*Use consistent structure: **Meetings → Key Tasks (☐) → Accomplishments → Blockers/Follow-ups → Notes → Shutdown Ritual***
*Weekend/Holiday: skip or rename to "Personal Projects"*

### 🏛️ ALX Work (City of Alexandria)
**Role:** ________________________  
**Hours:** {{ ALX_START }} – {{ ALX_END }}

#### Meetings / Calls 🎤
- 

#### Key Tasks
- [ ] 
- [ ] 
- [ ] 

#### Accomplishments
- 

#### Blockers / Follow-ups
- 

#### Notes 🎤
{{ ALX_NOTES }}

#### 🔚 Shutdown Ritual (ALX)
- [ ] Inbox zero / flagged emails handled
- [ ] Tomorrow's top 3 identified
- [ ] Physical transition: ________________________ (walk, breath, stretch, change location)

---

### 🏢 DMA Work (LLC — Reporting, Research, Modeling for 911 Centers)
**Role:** Co-founder / ________________________  
**Hours:** {{ DMA_START }} – {{ DMA_END }}

#### Meetings / Calls 🎤
- 

#### Key Tasks
- [ ] 
- [ ] 
- [ ] 

#### Accomplishments
- 

#### Blockers / Follow-ups
- 

#### Notes 🎤
{{ DMA_NOTES }}

#### 🔚 Shutdown Ritual (DMA)
- [ ] Client comms cleared
- [ ] Tomorrow's top 3 identified
- [ ] Physical transition: ________________________

---

### 🎤 Toastmasters (District Statistician / Area Director)
**Role:** District Statistician, Area {{ AREA_NUM }} Director  
**Time Allocation:** {{ TM_TIME }}

#### Meetings / Calls 🎤
- 

#### Key Tasks
- [ ] District Statistics: 
- [ ] Area Director: Club visits/reports ____ | Area Council ____ | Contests/Events ____
- [ ] Communication/Correspondence: 

#### Accomplishments
- 

#### Blockers / Follow-ups
- 

#### Notes 🎤
{{ TM_NOTES }}

#### 🔚 Shutdown Ritual (TM)
- [ ] Comms cleared
- [ ] Next actions captured
- [ ] Physical transition: ________________________

---

### 🧘 Personal Notes & Wellness 🎤
{{ PERSONAL_NOTES }}

#### Card of the Day (Tarot)
**Card:** ________________________  
**Reflection:** ________________________

#### Relationship Check-In (Goal: Good Husband)
**Connection moment today:** ________________________  
**Appreciation expressed:** ________________________  
**Repair needed?:** ________________________

---

## Projects & Creative

### Active Projects
| Project | Type (Work/Personal) | Status | Next Action | Time Spent |
|---|---|---|---|---|
| | | | | |
| | | | | |

### Blog Post Ideas / Writing
- 

### Research Interests Progress
- **AI / Agent Dev:** 
- **Time Series Forecasting:** 
- **AI Reporting Engines:** 
- **Constructed Languages:** 
- **Synthetic Data:** 
- **CAD Product:** 
- **Queueing Theory:** 


---

## ⌨️ Command Line Practice (2027 Goal: CLI for data science, analytics, writing)

> Track progress toward mastering the command line by 12/31/2027. See [[@Command_Line/Command_Line_Tutorial]] for the phased path.

| Area | Today's practice | Time spent | Notes / links |
|------|-----------------|------------|---------------|
| Core fluency | | min | [[Command_Line_Tutorial]] |
| Data science CLI | | min | [[@Command_Line/Data_Science_CLI]] |
| Writing CLI | | min | [[@Command_Line/Writing_CLI]] |
| Tool discovery | | min | [[@Command_Line/Command_Line_Toolkit]] |

**CLI win today:** ________________________  (append to Friday's speed round)

**Commands looked up (log to `~/lab/drills.md`):** ________________________

---

## Midday Check-In ({{ MIDDAY_TIME }})

### Energy & Focus
**Energy (1-10):** __ | **Focus (1-10):** __ | **Mood (1-10):** __

### Quick Wins So Far
- 

### Course Corrections Needed
- 

### Transition Note 🎤
*How did morning → afternoon go? Any boundary needed?*

---

## Afternoon / Evening ({{ AFTERNOON_START }} – {{ EVENING_END }})

### Continued Work / Deep Work Blocks 🎤
{{ AFTERNOON_WORK }}

### Personal Development 🎤
{{ PERSONAL_DEV_SECTION }}

### Social / Relationship Activities 🎤
{{ SOCIAL_SECTION }}

### Wellness Practices 🎤
{{ WELLNESS_SECTION }}

---

## CBT/TEAM-CBT Daily Spot-Check (Evening)
*See [[daily_mood_log_template]] for full mood log | [[pleasure_predicting_sheet]] | [[anti_procrastination_sheet]] | [[relapse_prevention_toolbox]]*

| Check | Status | Details |
|---|---|---|
| Completed Daily Mood Log (1+ entries) | [ ] Yes / [ ] No | Link: [[daily_mood_log_{{ LOG_DATE }}]] |
| Identified top distortion today | | |
| Used evidence-based challenge | [ ] Yes / [ ] No | |
| Practiced positive reframe | [ ] Yes / [ ] No | |
| Behavioral experiment / exposure done | [ ] Yes / [ ] No | |
| Values-aligned action taken | | |
| Pleasure-Predicting entry made | [ ] Yes / [ ] No | |

---

## Evening Reflection ({{ EVENING_REFLECTION_START }} – {{ EVENING_REFLECTION_END }})

### Day Review
**What I accomplished today:**
{{ DAY_ACCOMPLISHMENTS }}

**What didn't get done (and why):**
- 

### Emotional State Summary
**Overall mood trend:** ⬆️ Improved  ➡️ Stable  ⬇️ Declined  
**Dominant emotions:** ________________________  
**Mood range (1-10):** __ – __

{{ EMOTIONAL_STATE }}

### Key Learnings & Insights 🎤
{{ KEY_LEARNINGS }}

### Wisdom Source Application — *Top 3 Today*
| Source | Applied? | How? |
|---|---|---|
| | [ ] | |
| | [ ] | |
| | [ ] | |

*Full list for reference: CBT/Burns, Stoicism, Buddhism, Taoism, Takeuchi, Moore, Webb, Brown, Tarot, Other*

### Gratitude (3 things)
1. 
2. 
3. 

### Win Celebration
**One thing I handled well today:** ________________________

---

## Tomorrow's Setup

### Top 3 Priorities
1. 
2. 
3. 

### Scheduled Commitments
*Syncs with Obsidian Calendar plugin via frontmatter `date` + this table*
| Time | Commitment | Workspace | Prep Needed |
|---|---|---|---|
| | | | |
| | | | |

### Tomorrow's Plan 🎤
{{ TOMORROWS_PRIORITIES }}

### CBT Intention for Tomorrow
**One behavioral experiment / exposure:** ________________________  
**Prediction — Difficulty:** __% | **Satisfaction:** __%  
**Values connection:** ________________________

---

## Wind-Down Routine 🎤
{{ WIND_DOWN_ROUTINE }}

### Sleep Target
**Lights out:** {{ SLEEP_TARGET }} | **Hours planned:** __

**Pre-sleep transition:** ________________________ (no screens, reading, breath, etc.)

---

## Notes for Future Reference
{{ FUTURE_NOTES }}

---

## Links & References
{{ LINKS }}

---

## Quick Capture (Parking Lot)
*Ideas, tasks, thoughts to process later*
- 
- 
- 

---

## 📋 Quick Reference: 10 Cognitive Distortions (Burns)
1. **All-or-Nothing** — Black/white; perfect or failure
2. **Overgeneralization** — Single event = endless pattern ("always/never")
3. **Mental Filter** — Focus on negative; ignore positive
4. **Disqualifying Positive** — Positives "don't count"
5. **Jumping to Conclusions** — Mind reading / Fortune telling
6. **Magnification/Minimization** — Blow up negatives; shrink positives
7. **Emotional Reasoning** — "I feel it → it's true"
8. **Should Statements** — Rigid rules → guilt (self) / anger (others)
9. **Labeling** — Global label vs. specific behavior
10. **Personalization** — Blame self for external events not primarily your responsibility

---

*Template version: Unified Daily Log v2.1 | Sources: Daily Note Template + daily_log_template + CBT/TEAM-CBT integration + Attitude Adjustment goals | Variables documented for Templater/manual use | Voice-capture ready | Calendar-plugin compatible*