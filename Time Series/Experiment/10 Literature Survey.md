---
type: literature-review
status: active
created: 2026-12-30
updated: 2026-12-30
tags:
  - time-series
  - experiment
  - literature
  - 9-1-1
  - queueing
  - cox-process
  - ems
  - call-center
  - abandonment
  - jockeying
aliases:
  - Literature Survey — 9-1-1 Staffing Forecast Experiment
---
# 10 — Literature Survey: Stochastic Arrival, Abandonment, and Staffing in 9-1-1 Centers

This note surveys the literature most relevant to the staffing-guide experiment (notes 00–09). It is organized around the **stochastic structure of the problem** the experiment is designed to test:

1. **Arrival process** — 9-1-1 volumes are typically modeled as a (nonhomogeneous) Poisson or Cox (doubly stochastic Poisson) process; callers' decisions to engage are doubly stochastic.
2. **Queue discipline and abandonment** — reneging (hanging up while waiting), balking (not joining), jockeying (moving between queues), and retrials (calling back after hanging up).
3. **9-1-1-specific queueing** — LCFS (last-come-first-served) discipline used by many centers because emergency callers hang up and call back persistently; staffing levels affecting abandonment.
4. **Forecasting EMS/9-1-1 volumes** — hourly and daily call-volume prediction, the direct antecedent to this experiment.

For each paper below: full citation, link, a synthesis of the abstract/contribution, and **why it was included** in this list.

---

## 1. Arrival process modeling — Cox / doubly stochastic / NHPP

### 1.1 Whitt & colleagues (Columbia) — service-system arrival processes

**Whitt, W.** Service system arrival-process literature (Columbia IEOR, multiple papers).
- 🔗 [Fitting Queueing Models to Service System Data: What Arrival Process Model is Appropriate?](http://columbia.edu/~ww2040/Whitt_umn_091615.pdf)
- 🔗 [Are Call Center and Hospital Arrivals Well Modeled by Nonhomogeneous Poisson Processes?](https://columbia.edu/~ww2040/Kim_W_MSOM_2014.pdf) (Kim & Whitt, MSOM 2014)
- 🔗 [Forecasting service-system arrivals](http://columbia.edu/~ww2040/4615S15/Forecasting_032818submit.pdf)
- 🔗 [Staffing with nonstationary Cox-process arrivals](http://columbia.edu/~ww2040/staffing_PEIS_032116.dvi)

**Synthesis.** Whitt and co-authors (Kim, Liu, He) are the leading academic group on service-system arrival modeling. Their central claim: call centers and hospital emergency rooms have **strongly time-varying arrivals**, for which a nonhomogeneous Poisson process (NHPP) is the natural first model — but it must be **statistically tested**, not assumed. Where the NHPP fails (overdispersion beyond the mean), they propose a **periodic doubly stochastic nonhomogeneous Poisson process** — i.e. a **Cox process** — in which the arrival rate λ(t) is itself a stochastic process, plus an overdispersion parameter c²ₐ capturing non-Poisson stochastic variability. This directly formalizes the experiment's premise: the caller's decision to engage is doubly stochastic (a stochastic intensity driving a Poisson count).

**Why included.** It is the canonical reference for "Cox process for service arrivals" and gives the experiment its stochastic null model: if 9-1-1 volume is a Cox process rather than a plain NHPP, a seasonal linear extrapolation (Approach B) will systematically understate uncertainty and the 168-point seasonal forecast (Approach A) should dominate.

---

### 1.2 Channouf, L'Ecuyer, Ingolfsson & Simard — EMS call volume forecasting (Calgary)

**Channouf, N., L'Ecuyer, P., Ingolfsson, A., & Simard, R. (2006/2007).** *The Application of Forecasting Techniques to Modeling EMS Call Volumes.*
- 🔗 [PDF (Montreal)](http://www.iro.umontreal.ca/~lecuyer/myftp/papers/ambul.pdf)
- 🔗 ~262 citations — one of the most-cited EMS forecasting papers.

**Synthesis.** The authors model **daily and hourly EMS call volumes** using historical observations from Calgary, Alberta. They compare several forecasting techniques (including seasonal/holiday-adjusted models) and demonstrate application to real EMS data. The paper establishes that hourly EMS volume has strong **intra-day and day-of-week seasonality** plus holiday effects — the same structure this experiment's Approach A is built to capture.

**Why included.** It is the closest direct antecedent: real EMS (9-1-1-adjacent) hourly call volumes, forecasting techniques, and a demonstrated seasonal structure. It justifies the 2-year history recommendation (note 09) and the seasonal-naive/Naive-2 benchmark used as the OWA denominator (note 05).

---

### 1.3 Brown et al. — EMS call volume predictions, 73 weeks hourly

**Brown, L. H., et al. (2007).** *Are EMS Call Volume Predictions Based on Demand Patterns Accurate?*
- 🔗 [PubMed](https://pubmed.ncbi.nlm.nih.gov/17454807/)

**Synthesis.** Seven EMS systems contributed **73 consecutive weeks of hourly call-volume data** (61,152 hourly observations in the test period). The paper evaluates prediction accuracy against demand-pattern benchmarks and finds hourly EMS volume is forecastable but with system-specific variation.

**Why included.** Provides the scale of data typical for this domain (weeks-to-years of hourly observations) and a benchmark for what "accurate" means in EMS hourly forecasting (± calls per hour). It reinforces the experiment's choice of hourly granularity and multi-year history.

---

### 1.4 Liu & Whitt — forecasting EMS call arrival rates

**Liu, Y. & Whitt, W. Forecasting Emergency Medical Service Call Arrival Rates.**
- 🔗 [Annals of Applied Statistics (Project Euclid)](https://projecteuclid.org/journalArticle/Download?urlId=10.1214/10-AOAS442)
- 🔗 [arXiv](https://arxiv.org/html/1107.4919v1)

**Synthesis.** Directly models **count-valued EMS arrivals per hour** rather than imposing normality. They assume call arrivals follow a **Cox process** (Poisson with stochastic intensity), cite Cox & Isham (1980), and show empirically that modeling the count structure significantly reduces hourly forecast error.

**Why included.** Explicitly connects the Cox-process arrival model to hourly EMS forecasting — the exact modeling layer the experiment tests. Supports using count-valued (integer) y in the synthetic panel (note 01) and justifies Approach A's seasonal count model over Approach B's continuous linear extrapolation.

---

### 1.5 Log-Gaussian Cox processes for emergency calls (spatio-temporal)

**arXiv:2004.08416** — Spatio-temporal modeling and forecasting of emergency calls using log-Gaussian Cox processes (LGCP).
- 🔗 [arXiv PDF](https://arxiv.org/pdf/2004.08416v2)

**Synthesis.** Employs log-Gaussian Cox processes for spatio-temporal modeling and forecasting of emergency calls. Treates the intensity as a latent Gaussian random field, capturing clustering in space and time beyond a homogeneous Poisson process.

**Why included.** Extends the Cox process from univariate hourly counts to spatio-temporal clustering — relevant if the experiment is later extended across multiple centers or geographic zones. Supports the "clustered incident" layer in the synthetic generator (Hawkes/regime components in note 01).

---

## 2. EMS / emergency-services forecasting specifically

### 2.1 Ingolfsson et al. — EMS demand, response times, workload

**Ingolfsson, A. et al.** Forecasting EMS demand, response times, and workload.
- 🔗 [CWI presentation PDF](http://event.cwi.nl/mtw2014/media/files/Ingolfsson,%20Armann%20-%20Forecasting%20EMS%20demand,%20response%20times,%20and%20workload%20.pdf)

**Synthesis.** Discusses why Poisson arises (Cox & Smith 1954 superposition theorem) and presents forecasting models for EMS demand, response times, and workload — the three linked quantities a 9-1-1 staffing guide must predict.

**Why included.** Connects call-volume forecasting to the downstream staffing decision (workload → staffing → response time). Reinforces that volume accuracy (this experiment's focus) is the input to staffing adequacy.

---

### 2.2 OpenWavelength — Calgary 911 Erlang C staffing

**Dynamic Forecasting in Emergency Communications** (OpenWavelength).
- 🔗 [Article](https://www.openwavelength.ca/index.php/OW/article/view/13/29)

**Synthesis.** Describes how Calgary 911 uses the **Erlang C model** — the classical queueing staffing tool — together with dynamic forecasting to set staffing requirements. Shows the real-world pipeline: forecast volume → Erlang C → staffing.

**Why included.** Documents that operational 9-1-1 centers already combine volume forecasting with queueing staffing — the exact chain this experiment's staffing-guide comparison sits within.

---

## 3. Queueing with abandonment — reneging, balking, jockeying

### 3.1 Reneging and abandonment in many-server queues

**Cornell (ORIE) — Two Issues in queueing with abandonment.**
- 🔗 [PDF](https://people.orie.cornell.edu/shane/pubs/ros2.pdf)

**Synthesis.** Notes that it is desirable to incorporate **customer abandonment (reneging)** — hanging up before receiving service — into service measures. Reneging is central to call-center and 9-1-1 operations where callers abandon while in queue.

**Why included.** Abandonment is the mechanism by which staffing levels influence observed call outcomes. In the experiment, abandonment/reneging is part of the noise structure that Approach A (seasonal) may capture better than Approach B (linear).

---

### 3.2 Balking, reneging, and retrials from censored data

**Journal of the Royal Statistical Society (Series C), 2021.** *Estimating the True Arrival, Balking, and Reneging Processes from Censored Transactional Data.*
- 🔗 [SAGE](https://journals.sagepub.com/doi/10.1177/00375497211061115)

**Synthesis.** Estimates the **latent** external arrival, balking (refusing to join on arrival), and reneging (leaving after joining) processes from observed censored transactional data — i.e., what you see in a 9-1-1 system is a censored version of the true demand.

**Why included.** The experiment's observed y is call volume *presented to the center*, which is itself censored: callers who balk (never queue) or renege are partially observed. This paper justifies treating the panel as an imperfect observation of true demand.

---

### 3.3 Balking as "joining the queue" → jockeying

**General queueing references defining balking/reneging/jockeying.**
- 🔗 [Reneging, Balking and Jockeying (definitions)](https://des.hsma.co.uk/reneging_balking_jockeying.html)
- 🔗 [Columbia IEOR 6707 — balking vs reneging questions](http://www.columbia.edu/~ww2040/CallCenterF04/questions1a.pdf)

**Synthesis.** Defines the three behaviors: **balking** = leaving immediately upon arrival when immediate service is not possible; **reneging** = abandoning after joining the queue; **jockeying** = moving between separate queues to improve position.

**Why included.** The experiment note's framing — *"balking could be redefined as just going into queue in the first place, which could engender jockeying"* — maps directly onto these definitions. In a 9-1-1 context, every call that enters the queue is technically a "non-balk" (the caller chose to join), and once in queue, callers may renege (hang up) or retry (jockey by calling again). These behaviors are staffing-sensitive: more staff → shorter queues → less reneging/jockeying → different observed volume. This is the stochastic link between staffing and observed call counts that the experiment's staffing-guide comparison is probing.

---

### 3.4 Online scheduling with impatient customers (no jockeying allowed)

**Europen Journal of Operational Research.** *Online Scheduling Policies for Multiclass Call Centers with Impatient Customers.*
- 🔗 [ScienceDirect](https://sciencedirect.com/science/article/pii/S0377221710001670)

**Synthesis.** Studies impatient customers (reneging) in multiclass call centers; explicitly does **not** allow jockeying between queues, noting that abandonments are not allowed once service starts.

**Why included.** Provides the counterpoint: many queueing models deliberately exclude jockeying, but 9-1-1 systems may not (callers call back = informal jockeying). This supports including retrial/re-call behavior in the synthetic panel and interpreting abandonment as staffing-dependent.

---

## 4. 9-1-1-specific queue discipline — LCFS, retrials, impatient callers

### 4.1 LCFS queue with impatient customers — 9-1-1 explicitly

**Annals of Operations Research (2015).** *Waiting Time in the M/M/m LCFS Nonpreemptive Priority Queue with Impatient Customers.*
- 🔗 [Springer](https://link.springer.com/10.1007/s10479-015-1876-7)

**Synthesis.** States that emergency-management systems such as **9-1-1 calls in the U.S.** use an **LCFS (last-come-first-served)** policy because callers under true emergency tend to **hang up and try again persistently**, generating high rates of **reneging**. Other callers wait patiently or renege at lower rates.

**Why included.** This is the most 9-1-1-specific queueing paper found. It directly validates the experiment's premise that caller behavior (hang up / call back = retry = reneging) is stochastic and discipline-dependent. LCFS means recent callers get priority, which changes the observed arrival pattern — a staffing-sensitive effect Approach A may capture and Approach B will miss.

---

### 4.2 Retrials and persistent call-back

**arXiv:1906.09560** — Customer retrial behavior after hanging up.
- 🔗 [arXiv PDF](https://arxiv.org/pdf/1906.09560v1)

**Synthesis.** Models customers who hang up and **try again after some time** — the classic 9-1-1 "persistent caller" behavior. Distinguishes immediate hang-up from waiting, and retry-after-time.

**Why included.** Formalizes the retry/reneging loop that generates overdispersion in observed hourly volume. Supports the Hawkes-style self-exciting incident layer in the synthetic generator (note 01): one caller hanging up and retrying excites further calls.

---

## 5. Staffing, time-varying demand, and the staffing-volume link

### 5.1 Green, Kolesar & Whitt — coping with time-varying demand

**Green, L. V., Kolesar, P., & Whitt, W. Coping with Time-Varying Demand in Service Systems Staffing.**
- 🔗 [Columbia PDF](https://business.columbia.edu/sites/default/files-efs/pubfiles/3871/Green_Kolesar_Whitt_coping.pdf)

**Synthesis.** Reviews queueing-theory methods for setting staffing requirements where customer demand varies predictably over the day. Shows that staffing must track the time-varying arrival rate; static staffing underperforms.

**Why included.** Establishes the staffing side of the experiment: the company's staffing guide is essentially a time-varying staffing rule driven by a volume forecast. This paper is the theoretical basis for why accurate volume forecasting (Approach A vs B) translates into staffing adequacy.

---

### 5.2 Staffing many-server queues with autoregressive / Cox inputs

**Naval Research Logistics (2021).** *Staffing Many-Server Queues with Autoregressive Inputs.*
- 🔗 [RePEc](http://econpapers.repec.org/RePEc:wly:navres:v:68:y:2021:i:3:p:312-326)

**Synthesis.** Studies a multiserver queue where arrivals follow a **doubly stochastic Poisson (Cox) process** whose intensity is driven by a mean-reverting (CIR) process — i.e., demand itself reverts to a level, generating clustering.

**Why included.** Another Cox-process staffing reference, this time with mean-reverting intensity. Supports the regime-switching layer in the synthetic panel (note 01): demand regimes (normal/elevated/suppressed) are a discrete analog of the CIR-driven Cox intensity.

---

## 6. Forecast-accuracy metrics — OWA, MASE, sMAPE, adjusted R²

The experiment uses two metrics (adjusted R² and Sekitani–Murakami OWA) plus supporting losses (MASE, sMAPE). This section surveys the metric literature.

### 6.1 Sekitani–Murakami Overall Weighted Average (OWA)

**Sekitani, K. & Murakami, S.** Framework for comparing accuracy of time-series forecasting methods.
- 🔗 [AAI 2022 paper (Osaka City University)](https://murakami.omumlab.jp/papers/AAI22sekitani-AAM.pdf)
- 🔗 [Repository version](https://omu.repo.nii.ac.jp/record/2000461/files/2023000392.pdf)

**Synthesis.** Creates a simple experimental framework for selecting time-series forecasting methods based on M4/M5-style benchmarks. Defines the **Overall Weighted Average (OWA)** as a composite metric:
OWA = 0.5 × (MASE / MASE_Naive2 + sMAPE / sMAPE_Naive2), where Naive-2 is the seasonal-naive benchmark. OWA = 1 means "as accurate as Naive-2"; OWA < 1 means better; lower is better.

**Why included.** OWA is the experiment's primary relative accuracy metric. The Naive-2 denominator (weekly repeat of the previous 168 hours) is exactly the benchmark the company's 168-point staffing guide must beat. The composite form balances scale-sensitive (sMAPE) and scale-free (MASE) errors, which matters when comparing small centers (few calls) against mega centers (many calls) in the same table.

---

### 6.2 MASE and sMAPE component metrics

**Hyndman, R. J. & Koehler, A. B. (2006).** *Another look at measures of forecast accuracy.* International Journal of Forecasting.
- 🔗 [MASE paper](https://robjhyndman.com/papers/mase.pdf)

**Synthesis.** Defines **Mean Absolute Scaled Error (MASE)** = mean(|y − ŷ|) / mean(|y_t − y_{t−season}|), a scale-free accuracy measure that works on count data and is robust to zero actuals. Recommends MASE over MAPE for intermittent and low-volume series.

**Why included.** MASE is the numerator of the OWA's first term. Its robustness to zero/low counts is essential for the small-center tier in this experiment, where many hourly observations are zero or near-zero.

**Makridakis, S. (1993).** *Accuracy measures: theoretical and practical concerns.* International Journal of Forecasting.
- 🔗 [DOI: 10.1016/0169-2070(93)90079-3](https://doi.org/10.1016/0169-2070(93)90079-3)

**Synthesis.** Introduces **sMAPE** (symmetric MAPE) and discusses the theoretical and practical concerns of accuracy measures, including asymmetry, scale-dependency, and interpretability.

**Why included.** sMAPE is the numerator of the OWA's second term. The experiment uses it alongside MASE to capture both relative and absolute error behavior across volume tiers.

---

### 6.3 Adjusted R²

**Kvålseth, T. O. (1985).** *Cautionary note about R².* American Statistician.
- 🔗 [DOI: 10.1080/00031305.1985.10479487](https://doi.org/10.1080/00031305.1985.10479487)

**Synthesis.** Discusses limitations of R² and the need for adjusted R² when comparing models with different numbers of parameters. Adjusted R² penalizes model complexity, preventing overfitting rewards.

**Why included.** Adjusted R² is the experiment's absolute accuracy metric. The p-parameter penalty matters when comparing a simple linear extrapolation (Approach B, few parameters) against a seasonal model (Approach A, more parameters). The experiment uses p=1 as a proxy for black-box/ensemble models where parameter count is opaque.

---

### 6.4 Botchkarev — evaluating regression/forecasting error metrics (SSRN, 2018)

**Botchkarev, A. (2018).** *Evaluating Performance of Regression Machine Learning Models Using Multiple Error Metrics in Azure Machine Learning Studio.* SSRN.
- 🔗 [SSRN abstract 3177507](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3177507)

**Synthesis.** Evaluates multiple error metrics for regression and machine-learning forecasting models, using Azure Machine Learning Studio as the computational environment. Demonstrates that different error metrics can rank models differently and argues that metric choice should be driven by the properties of the data and the goals of the analysis rather than by convention alone.

**Why included.** Directly relevant to the experiment's metric choice (adjusted R² + OWA). Provides a practical demonstration that no single error measure tells the whole story, which supports the experiment's dual-metric design (adjusted R² for absolute fit, OWA for relative accuracy vs Naive-2) and the caution in note 07 not to rely on adjusted R² alone.

---

### 6.5 Botchkarev — a typology of performance metrics (IJIKM, 2019)

**Botchkarev, A. (2019).** *A New Typology Design of Performance Metrics to Measure Errors in Machine Learning Regression Algorithms.* Interdisciplinary Journal of Information, Knowledge, and Management, 14, 45–76.
- 🔗 [IJIKM PDF](https://www.ijikm.org/Volume14/IJIKMv14p045-076Botchkarev5064.pdf)
- 🔗 [Informing Science record](https://www.informingscience.org/Publications/4184)

**Synthesis.** Develops a typology that classifies regression/forecasting performance metrics into categories (primary metrics, extended metrics, and related groups) based on their mathematical properties and appropriate use cases. The goal is to improve understanding of metrics and facilitate their correct selection. Cited by 960+ works, making it one of the more influential recent treatments of forecast-error metrics.

**Why included.** This is the paper you cited in your dissertation. It gives the experiment a principled basis for choosing adjusted R² and OWA as complementary measures from different metric families, rather than defaulting to a single convention. Its typology also frames the experiment's caution that MASE/sMAPE (scale-free vs relative) behave differently across the small-to-mega volume tiers.

---

### 6.6 Botchkarev — properties and typology of error measures (arXiv, 2018)

**Botchkarev, A. (2018).** *Performance Metrics (Error Measures) in Machine Learning Regression, Forecasting and Prognostics: Properties and Typology.* arXiv:1809.03006.
- 🔗 [arXiv:1809.03006](https://arxiv.org/abs/1809.03006)

**Synthesis.** Overview of performance metrics for machine-learning regression, forecasting, and prognostics, with a focus on properties and classification. Develops a typology to advance knowledge and understanding of metrics and their appropriate application. Provides the foundational version of the typology later published in IJIKM (section 6.5).

**Why included.** The arXiv precursor to the IJIKM typology; useful as an openly accessible reference for the metric-classification reasoning behind the experiment's evaluation design. Reinforces that metric selection is an explicit, justified design decision — not an afterthought.

---

### 6.7 Your dissertation — foundational models on polystochastic 9-1-1 data

**Author (you).** *Applicability of foundational forecasting models on polystochastic datasets: 9-1-1 call centers.* Doctoral dissertation. ProQuest Dissertations & Theses Global (open view).
- 🔗 [ProQuest open view](https://www.proquest.com/openview/ae5915030ac635120b2c4a8207022e65/1?cbl=18750&diss=y&pq-origsite=gscholar)
- **Status:** Author's own prior work — included with transparent self-citation flag.

**Synthesis.** Investigates whether foundation models (TimeGPT, Chronos, TimesFM, TiRex, etc.) can be applied to polystochastic — i.e., multi-component, regime-switching, overdispersed — 9-1-1 call-center datasets. Directly relevant to this experiment: the synthetic panel in `01` is deliberately polystochastic (baseline + daily/weekly seasonality + trend + regime shifts + Hawkes incident spikes + holiday effects), and the experiment tests both classical (StatsForecast) and foundation (TimeCopilot) models against it.

**Why included.** Your dissertation is the most direct precedent for this experiment. It establishes that foundational models can be evaluated on 9-1-1 polystochastic data — which is exactly what `04 TimeCopilot Implementation` (foundation models via TimeCopilot hub) and `03 Nixtlaverse Implementation` (NeuralForecast global models) do. Cite it as author's own prior work; weight it no more heavily than external sources.

**To finalize:** fill in author name, year, university, and ProQuest publication number in section 12 below.

---

## 7. Nixtlaverse / shared-data-contract foundations

The experiment runs both libraries on the same long panel `[unique_id, ds, y]` and compares them through one `evaluate()` call. This section surveys the ecosystem design.

### 7.1 The Nixtlaverse paper

**Sprangers, O., Mergenthaler Canseco, M., Peixeiro, M. et al. (2026).** *The Nixtlaverse: An Open-Source Ecosystem for Forecasting.* Accepted, International Journal of Forecasting.
- 🔗 [arXiv:2609.39741](https://arxiv.org/abs/2609.39741)

**Synthesis.** Proposes a **shared data contract, separate engines** design: every library takes the same long panel and emits the same keyed forecast frame; implementations stay specialized. Documents seven components (StatsForecast, MLForecast, NeuralForecast, HierarchicalForecast, UtilsForecast, CoreForecast, DatasetsForecast) plus TimeGPT. Shows cross-family evaluation on M5 with one rolling-origin evaluation.

**Why included.** This is the experiment's methodological backbone. The shared long-panel contract is what allows Approach A and Approach B to be run across StatsForecast, MLForecast, NeuralForecast, and TimeCopilot and scored with one merge + one `evaluate()` call (notes 03, 04, 07).

---

### 7.2 Component libraries

**StatsForecast** — Garza Ramirez, A. et al. (2022). 🔗 https://github.com/Nixtla/statsforecast  
**NeuralForecast** — Olivares, K.G. et al. (2022). 🔗 https://github.com/Nixtla/neuralforecast  
**MLForecast** — Nixtla contributors (2023). 🔗 https://github.com/Nixtla/mlforecast  
**UtilsForecast** — evaluation, `fill_gaps`, `evaluate()` — part of the Nixtlaverse.

**Synthesis.** StatsForecast provides compiled local statistical models (AutoETS, AutoARIMA, SeasonalNaive, Theta); MLForecast turns any scikit-learn regressor into a forecaster; NeuralForecast provides global neural architectures; UtilsForecast provides the evaluation layer used in note 05.

**Why included.** These are the engines behind Approach A (seasonal models) and Approach B (linear regressors) in note 03. The shared contract means their forecast frames are directly comparable.

---

## 8. TimeCopilot / agentic-forecasting foundations

The experiment also runs forecasts through TimeCopilot's Forecaster and MedianEnsemble as a comparison point.

### 8.1 The TimeCopilot paper

**Garza, A. & Rosillo, R. (2025).** *TimeCopilot.* arXiv 2509.00616v3. CC BY 4.0.
- 🔗 [arXiv:2509.00616](https://arxiv.org/abs/2509.00616)

**Synthesis.** Positions TimeCopilot as the first open-source framework for agentic forecasting. LLMs decide how to act (feature analysis → model selection → evaluation → final forecast + explanation). Separately, the **Forecaster** provides a unified API over a model hub of foundation, statistical, ML, and neural models, plus `MedianEnsemble` across families. The published GIFT-Eval SOTA comes from `MedianEnsemble([Chronos-2, TimesFM, TiRex])` + isotonic regression — **no LLM involved**.

**Why included.** The TimeCopilot Forecaster is note 04's implementation path. The MedianEnsemble result provides a no-LLM baseline to compare against the staffing guide. The paper's caution — that the Agent's autonomous CV cannot be held to rigorous validation standards — directly informs note 06's requirement to drive evaluation via the Forecaster, not the Agent.

---

### 8.2 GIFT-Eval benchmark

**Aksu, T. et al. (2024).** *GIFT-Eval.* 🔗 https://arxiv.org/abs/2410.10393

**Synthesis.** GIFT-Eval spans 24 datasets, 144k+ time series, 177M data points — a large-scale benchmark for time-series forecasting methods. TimeCopilot's reported SOTA was achieved on this benchmark.

**Why included.** Provides the benchmark context for TimeCopilot's MedianEnsemble result and the "≈$24 GPU inference" cost figure cited in notes 00 and 04.

---

## 9. Synthetic data generation for emergency services

The experiment's panel is synthetic (note 01), using SynthCCD and/or SynForecast. This section surveys synthetic-data methods relevant to 9-1-1.

### 9.1 SynthCCD — synthetic 9-1-1 CAD and call-center data

**Dunsworth, T. (trdunsworth).** *SynthCCD: Realistic synthetic CAD and call-center data for 9-1-1.*
- 🔗 [GitHub](https://github.com/trdunsworth/synth911gen3)
- 🔗 [Announcement post](https://drddatascience.com/posts/SynthCCD/)

**Synthesis.** SynthCCD generates realistic synthetic CAD incidents and **hourly phone-center call counts** (9-1-1 received, non-emergency, abandoned, outbound) with answer-time metrics. One row per hour over a configurable date range. Includes realism YAML configuration, shift presets, and OpenStreetMap-backed address generation. MIT licensed.

**Why included.** SynthCCD's `DatasetKind.PHONE` is the primary volume source in note 01's `synthccd` and `hybrid` modes. It produces the hourly 9-1-1 call counts the experiment needs, with realistic diurnal/weekly patterns, abandonment, and answer-time distributions.

---

### 9.2 SynForecast — synthetic time-series generation

**Nixtla (2026).** *SynForecast: Synthetic time series generation, injection, and augmentation.* Alpha, Apache-2.0.
- 🔗 [GitHub](https://github.com/Nixtla/synforecast)
- 🔗 [Generator reference](https://github.com/Nixtla/synforecast/blob/main/GENERATORS.md)

**Synthesis.** 32 generators across five categories emitting the standard `[unique_id, ds, y]` long format. Includes `RegimeSwitching`, `HawkesProcess`, `INAR`, `IntermittentDemand`, `EnergyLoad`, `FractionalBrownianMotion`, and more. Native Rust via PyO3, seed-deterministic.

**Why included.** SynForecast is note 01's `synforecast` and `hybrid` modes. Its `RegimeSwitching` and `HawkesProcess` generators create the known-regime and incident-clustering layers used for RQ3 (peak-hour analysis) and changepoint/anomaly evaluation. Seed-determinism ensures reproducibility.

---

### 9.3 Synthetic data for emergency-services research

**arXiv:2004.08416.** *Log-Gaussian Cox processes for spatio-temporal emergency-call forecasting.*
- 🔗 [arXiv PDF](https://arxiv.org/pdf/2004.08416v2)

**Synthesis.** Employs log-Gaussian Cox processes for spatio-temporal modeling and forecasting of emergency calls, treating intensity as a latent Gaussian random field.

**Why included.** Extends the Cox process to spatio-temporal clustering — relevant if the experiment is later extended across multiple centers or geographic zones. Supports the clustered-incident layer in the synthetic generator.

---

## 10. Expanded synthesis — how literature substantiates each methodology choice

| Experiment choice | Literature basis | Key papers |
|---|---|---|
| **Cox / doubly stochastic arrival process** | Caller engagement is doubly stochastic; arrivals overdispersed beyond Poisson | Whitt & Kim (NHPP/Cox); Liu & Whitt (EMS Cox); Channouf et al. (Calgary EMS) |
| **Hourly granularity + 2-year history** | EMS hourly volume has strong intra-day/day-of-week/holiday seasonality; need multiple annual cycles | Channouf et al.; Brown et al. (73 weeks hourly); note 09 recommendation |
| **Naive-2 / SeasonalNaive benchmark** | Weekly repeat is the natural seasonal benchmark for 168-hour forecasts | Sekitani–Murakami OWA; Whitt service-system staffing |
| **OWA as composite metric** | Balances scale-sensitive (sMAPE) and scale-free (MASE) errors across volume tiers | Sekitani–Murakami; Hyndman & Koehler (MASE); Makridakis (sMAPE); Botchkarev (metric typology) |
| **Adjusted R² as absolute metric** | Penalizes complexity when comparing linear vs seasonal models | Kvålseth (R² caution); Botchkarev (metric properties) |
| **Metric typology & selection rationale** | No single error measure ranks models consistently; metric choice must match data properties and goals | Botchkarev (SSRN 2018; IJIKM 2019; arXiv 2018) |
| **Shared long-panel contract** | Enables one merge + one `evaluate()` across libraries | Nixtlaverse paper |
| **Approach A = seasonal 168-point** | Captures weekly/daily seasonality that linear extrapolation misses | Liu & Whitt (count-valued hourly EMS); Channouf et al. |
| **Approach B = linear 168-step** | Pure trend extrapolation; no seasonality → weak baseline | Kvålseth (complexity penalty); basic forecasting theory |
| **Rolling-origin validation** | Time series cannot use random train/test splits; must respect temporal order | note 06; [[Model Validation Strategies]] |
| **Three-way train/calibrate/test** | Prevents calibration-set contamination; conformal intervals need held-out calibration | note 06; [[Nixtlaverse]] §3 caution on `calibrate_cv` |
| **Purge gap** | Prevents lag-feature leakage into forecast targets | [[Model Validation Strategies]] §5; note 06 |
| **LCFS / retrials / reneging** | 9-1-1 callers hang up and call back persistently; observed volume is staffing-dependent | Springer 2015 (LCFS 9-1-1); arXiv:1906.09560 (retrials) |
| **Balking → joining → jockeying link** | Every call reaching the queue is a "non-balk"; retries are informal jockeying | HSMA definitions; Columbia IEOR 6707; EJOR scheduling paper |
| **Staffing → abandonment link** | Staffing levels change queue length, which changes abandonment and observed counts | Green et al. (time-varying staffing); Cornell abandonment; NRL 2021 (Cox staffing) |
| **SynthCCD as volume source** | Realistic hourly 9-1-1 phone counts with answer-time/abandonment metrics | SynthCCD GitHub |
| **SynForecast as label source** | Known regime/incident labels for RQ3 and changepoint evaluation | SynForecast GitHub |

---

## 11. Cross-links within the experiment series

| Literature theme | Experiment note it informs |
|---|---|
| Cox / doubly stochastic arrivals | `01 Synthetic Call-Volume Data` (regime + Hawkes layers), `09 Data-Amount Recommendation` |
| Seasonal hourly EMS volume | `01` (seasonal_profile), `05` (Naive-2 / OWA denominator), `02` (Approach A) |
| OWA / MASE / sMAPE / adjusted R² | `05 Evaluation Metrics` |
| Reneging / abandonment / staffing link | `02` (Approach A vs B framing), `07` (interpretation guardrails) |
| LCFS / retrials / jockeying | `01` (Hawkes incident layer = retry clustering), `07` (hour-of-week stratification, H3) |
| Shared long-panel contract | `03 Nixtlaverse Implementation`, `04 TimeCopilot Implementation` |
| Agentic forecasting / TimeCopilot | `04 TimeCopilot Implementation` (Forecaster vs Agent caution) |
| Synthetic data for emergency services | `01` (SynthCCD + SynForecast sources) |
| Forecast-accuracy metrics | `05 Evaluation Metrics`, `07 Analysis and Comparison Template` |
| Multivariate call types & staffing feedback | `01` (multivariate schema), `02` (multivariate specs), `07` (Table 4), `09` (history length) |

---

## 12. Multivariate forecasting considerations

The experiment's primary arm is univariate (total 9-1-1 calls per hour). SynthCCD's phone-metrics output supports a multivariate arm by ingestion method/call type (see `01 Schema — Multivariate`).

**Methodological considerations:**

| Issue | Guidance |
|---|---|
| **Series per call type** | Treat each call-type column as a separate `unique_id` series in the long panel; the Nixtlaverse contract still holds. |
| **Sparse/intermittent series** | Abandoned and outbound columns are low-volume and zero-inflated — interpret with Croston/TSB cautions (`[[Intermittent and Sparse Demand]]`). |
| **Cross-series correlation** | Call types within a center are correlated (a busy hour raises all types). Univariate models per series ignore this; multivariate/global models (NeuralForecast global architectures, TimeCopilot foundation models) can exploit it. |
| **Metric comparability** | OWA's Naive-2 denominator is per-series; compare call types within tier, not across tiers of different volume. |
| **Staffing link** | Abandonment and answer-rate columns are staffing-dependent outcomes — treat as downstream indicators, not independent demand (`02` §Staffing considerations). |

**Why included.** The staffing guide forecasts total volume, but staffing adequacy also depends on call mix and downstream outcomes. The multivariate arm tests whether Approach A's advantage is uniform across call types or concentrated in high-volume series.

---

## 13. Staffing, abandonment, and answer-rate feedback (future work)

Answer rates and abandonment rates change depending on staffing levels — more staff → shorter queues → less abandonment/reneging → different observed call outcomes. This creates a staffing→volume feedback loop that a univariate demand forecast cannot capture.

**The feedback chain:**

> Staffing level → queue length → abandonment/reneging → observed call volume (censored) → staffing decision

**Implications for the experiment:**

- The staffing guide's volume forecast implicitly assumes a staffing policy. Approach B (linear extrapolation) ignores this feedback entirely.
- Abandonment/answer-rate columns from SynthCCD should be scored in the multivariate arm but interpreted as *downstream indicators* of staffing adequacy, not independent demand.
- True demand (calls that would be placed regardless of wait) is partially observed — consistent with the censored-arrival literature in section 3.2.

**Future work (not in this experiment):**

- Model staffing as an exogenous covariate or scenario variable: forecast volume under alternative staffing levels, then propagate to expected abandonment via queueing relations (Erlang C / many-server queue with abandonment; see §3 and §5 references).
- Use answer-time and abandonment columns to validate staffing adequacy, not just volume accuracy.

**Why included.** This directly addresses your note that staffing affects answer/abandonment rates. It is deliberately scoped as future work so the primary experiment (univariate volume forecast comparison) stays focused, while the multivariate arm and SynthCCD's staffing-sensitive columns keep the door open.

---

## 14. References (full list)

**Arrival process modeling**
1. Kim, S. & Whitt, W. (2014). *Are Call Center and Hospital Arrivals Well Modeled by Nonhomogeneous Poisson Processes?* MSOM. 🔗 https://columbia.edu/~ww2040/Kim_W_MSOM_2014.pdf
2. Liu, Y. & Whitt, W. *Forecasting Emergency Medical Service Call Arrival Rates.* Annals of Applied Statistics. 🔗 https://projecteuclid.org/journalArticle/Download?urlId=10.1214/10-AOAS442 · 🔗 https://arxiv.org/html/1107.4919v1
3. Whitt, W. *Fitting Queueing Models to Service System Data: What Arrival Process Model is Appropriate?* 🔗 http://columbia.edu/~ww2040/Whitt_umn_091615.pdf
4. Whitt, W. et al. *Forecasting service-system arrivals / staffing with nonstationary Cox-process arrivals.* 🔗 http://columbia.edu/~ww2040/4615S15/Forecasting_032818submit.pdf · 🔗 http://columbia.edu/~ww2040/staffing_PEIS_032116.dvi
5. Channouf, N., L'Ecuyer, P., Ingolfsson, A., & Simard, R. (2006/2007). *The Application of Forecasting Techniques to Modeling EMS Call Volumes.* 🔗 http://www.iro.umontreal.ca/~lecuyer/myftp/papers/ambul.pdf
6. Brown, L. H. et al. (2007). *Are EMS Call Volume Predictions Based on Demand Patterns Accurate?* 🔗 https://pubmed.ncbi.nlm.nih.gov/17454807/
7. arXiv:2004.08416. *Log-Gaussian Cox processes for spatio-temporal emergency-call forecasting.* 🔗 https://arxiv.org/pdf/2004.08416v2

**EMS / emergency-services forecasting**
8. Ingolfsson, A. et al. *Forecasting EMS Demand, Response Times, and Workload.* 🔗 http://event.cwi.nl/mtw2014/media/files/Ingolfsson,%20Armann%20-%20Forecasting%20EMS%20demand,%20response%20times,%20and%20workload%20.pdf
9. OpenWavelength. *Dynamic Forecasting in Emergency Communications* (Calgary 911 Erlang C). 🔗 https://www.openwavelength.ca/index.php/OW/article/view/13/29

**Queueing with abandonment**
10. Springer / Annals of Operations Research (2015). *Waiting Time in the M/M/m LCFS Nonpreemptive Priority Queue with Impatient Customers.* 🔗 https://link.springer.com/10.1007/s10479-015-1876-7
11. arXiv:1906.09560. *Customer retrial behavior after hanging up.* 🔗 https://arxiv.org/pdf/1906.09560v1
12. SAGE / JRSS-C (2021). *Estimating the True Arrival, Balking, and Reneging Processes from Censored Transactional Data.* 🔗 https://journals.sagepub.com/doi/10.1177/00375497211061115
13. Cornell ORIE. *Two Issues in Queueing with Abandonment.* 🔗 https://people.orie.cornell.edu/shane/pubs/ros2.pdf
14. EJOR. *Online Scheduling Policies for Multiclass Call Centers with Impatient Customers.* 🔗 https://sciencedirect.com/science/article/pii/S0377221710001670

**Staffing and service levels**
15. Green, L. V., Kolesar, P., & Whitt, W. *Coping with Time-Varying Demand in Service Systems Staffing.* 🔗 https://business.columbia.edu/sites/default/files-efs/pubfiles/3871/Green_Kolesar_Whitt_coping.pdf
16. Naval Research Logistics (2021). *Staffing Many-Server Queues with Autoregressive Inputs.* 🔗 http://econpapers.repec.org/RePEc:wly:navres:v:68:y:2021:i:3:p:312-326

**Forecast-accuracy metrics**
17. Sekitani, K. & Murakami, S. *Framework for comparing accuracy of time-series forecasting methods.* 🔗 https://murakami.omumlab.jp/papers/AAI22sekitani-AAM.pdf · 🔗 https://omu.repo.nii.ac.jp/record/2000461/files/2023000392.pdf
18. Hyndman, R. J. & Koehler, A. B. (2006). *Another look at measures of forecast accuracy.* IJF. 🔗 https://robjhyndman.com/papers/mase.pdf
19. Makridakis, S. (1993). *Accuracy measures: theoretical and practical concerns.* IJF. 🔗 https://doi.org/10.1016/0169-2070(93)90079-3
20. Kvålseth, T. O. (1985). *Cautionary note about R².* American Statistician. 🔗 https://doi.org/10.1080/00031305.1985.10479487
21. Makridakis, S. et al. (2020). *The M4 Competition.* 🔗 https://doi.org/10.1016/j.ijforecast.2019.11.001

**Nixtlaverse / shared contract**
22. Sprangers, O. et al. (2026). *The Nixtlaverse: An Open-Source Ecosystem for Forecasting.* IJF. 🔗 https://arxiv.org/abs/2609.39741
23. Garza Ramirez, A. et al. (2022). StatsForecast. 🔗 https://github.com/Nixtla/statsforecast
24. Olivares, K.G. et al. (2022). NeuralForecast. 🔗 https://github.com/Nixtla/neuralforecast
25. Nixtla contributors (2023). MLForecast. 🔗 https://github.com/Nixtla/mlforecast

**TimeCopilot / agentic forecasting**
26. Garza, A. & Rosillo, R. (2025). *TimeCopilot.* arXiv 2509.00616v3. CC BY 4.0. 🔗 https://arxiv.org/abs/2509.00616
27. Aksu, T. et al. (2024). *GIFT-Eval.* 🔗 https://arxiv.org/abs/2410.10393

**Synthetic data for emergency services**
28. Dunsworth, T. (trdunsworth). *SynthCCD: Realistic synthetic CAD and call-center data for 9-1-1.* 🔗 https://github.com/trdunsworth/SynthCCD
29. Nixtla (2026). *SynForecast: Synthetic time series generation, injection, and augmentation.* 🔗 https://github.com/Nixtla/synforecast

**Queueing definitions**
30. HSMA. *Reneging, Balking and Jockeying (definitions).* 🔗 https://des.hsma.co.uk/reneging_balking_jockeying.html
31. Columbia IEOR 6707. *Balking vs. Reneging (course notes/questions).* 🔗 http://www.columbia.edu/~ww2040/CallCenterF04/questions1a.pdf

**Forecast-accuracy metric typology (Botchkarev)**
32. Botchkarev, A. (2018). *Evaluating Performance of Regression Machine Learning Models Using Multiple Error Metrics in Azure Machine Learning Studio.* SSRN. 🔗 https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3177507
33. Botchkarev, A. (2019). *A New Typology Design of Performance Metrics to Measure Errors in Machine Learning Regression Algorithms.* Interdisciplinary Journal of Information, Knowledge, and Management, 14, 45–76. 🔗 https://www.ijikm.org/Volume14/IJIKMv14p045-076Botchkarev5064.pdf · 🔗 https://www.informingscience.org/Publications/4184
34. Botchkarev, A. (2018). *Performance Metrics (Error Measures) in Machine Learning Regression, Forecasting and Prognostics: Properties and Typology.* arXiv:1809.03006. 🔗 https://arxiv.org/abs/1809.03006

**Author's own prior work**
35. Dunsworth, T., 2024. *Applicability of foundational forecasting models on polystochastic datasets: 9-1-1 call centers.* Doctoral dissertation, [National University](https:nu.edu) . ProQuest Dissertations & Theses Global (open view). 🔗 https://www.proquest.com/openview/ae5915030ac635120b2c4a8207022e65/1?cbl=18750&diss=y&pq-origsite=gscholar
    > Fill in author name, year, and university. Flagged as author's own prior work — cite transparently.

---

## Cross-links

- `00 Experiment Index and Protocol` — experiment RQs and hypotheses
- `01 Synthetic Call-Volume Data` — panel generation (seasonal, regime, Hawkes layers)
- `02 Forecast Specifications` — Approach A vs B definitions
- `05 Evaluation Metrics` — adjusted R² and OWA
- `07 Analysis and Comparison Template` — hypothesis scoring, interpretation guardrails
- `09 Data-Amount Recommendation` — 2-year history rationale
- `[[Nixtlaverse]]` — shared data contract for the panel
- `[[TimeCopilot]]` — alternative forecasting entry point
- `[[Model Validation Strategies]]` — validation design cautions
