# Survival Analysis

Survival analysis (also called **time-to-event analysis** or **reliability analysis**) models the time until one or more events occur, such as death, failure, relapse, churn, or machine breakdown. Its defining feature is **censoring**: some subjects' event times are not observed because the study ends, they drop out, or the event has not yet happened.

## 1. Goal & Key Questions

- How long, on average, does it take for an event to occur?
- What proportion of subjects survive beyond a given time?
- How do covariates (treatment, age, dosage) affect the risk of the event?
- How do survival curves compare between groups?
- What is the hazard (instantaneous risk) at time t, given survival up to t?

---

## 2. Core Concepts

| Concept | Definition |
|---------|------------|
| **Event** | The outcome of interest (death, failure, relapse, churn, etc.). |
| **Time to event (T)** | Duration from origin (start of study, treatment, installation) to the event. |
| **Censoring** | The event time is only partially known. Most common is **right-censoring** (subject survives past end of follow-up or is lost to follow-up). Less common: left-censoring (event occurred before observation began) and interval-censoring (event occurred within a time window). |
| **Survival function S(t)** | Probability of surviving beyond time t: $S(t) = P(T > t)$. |
| **Hazard function h(t)** | Instantaneous risk of the event at time t, given survival to t: $h(t) = \lim_{\Delta t \to 0} \frac{P(t \le T < t + \Delta t \vert T \ge t)}{\Delta t}$. |
| **Cumulative hazard H(t)** | Accumulated hazard up to time t: $H(t) = -\ln S(t)$. |

---

## 3. Essential Statistical Tests & Methods

### A. Non-Parametric Estimation (no distributional assumptions)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Kaplan-Meier (KM) estimator** | Non-parametric estimate of the survival function $S(t)$; handles right-censoring | Univariate survival curves; comparing crude survival between groups |
| **Nelson-Aalen estimator** | Non-parametric estimate of cumulative hazard $H(t)$ | Estimating cumulative hazard; basis for some tests |

### B. Comparing Survival Curves (Group Tests)
| Test | Description | When to use |
|------|-------------|-------------|
| **Log-rank test (Mantel-Cox)** | Compares survival distributions between two or more groups; weights all event times equally | Most common test for comparing KM curves; assumes proportional hazards |
| **Gehan-Breslow (generalized Wilcoxon)** | Weights early events more heavily than the log-rank test | When differences are expected early in follow-up |
| **Tarone-Ware test** | Intermediate weighting between log-rank and Gehan-Breslow | Alternative when early vs. late differences are uncertain |

### C. Regression Modeling (covariate effects on hazard)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Cox Proportional Hazards (PH) model** | Semi-parametric regression: models hazard as $h(t \vert X) = h_0(t) \exp(\beta X)$; estimates **hazard ratios (HR)** | Multivariate survival analysis; most widely used survival regression |
| **Accelerated Failure Time (AFT) model** | Parametric model that directly models $\log(T)$; assumes effect accelerates/ decelerates time | When PH assumption is violated; distributions: Weibull, log-normal, log-logistic, exponential |
| **Poisson regression (piecewise exponential)** | Approximates survival model using Poisson regression on split time intervals | Large datasets, time-dependent effects |

### D. Model Diagnostics & Assumptions
| Check | Method | Purpose |
|-------|--------|---------|
| **Proportional hazards assumption** | Schoenfeld residuals test; log-log survival plots; time-dependent covariates | Verify Cox PH assumption (hazard ratios constant over time) |
| **Functional form of covariates** | Martingale residuals, dfbeta plots | Check linearity of continuous predictors |
| **Influential observations** | Deviance residuals, dfbeta, likelihood displacement | Detect outliers / influential subjects |
| **Goodness-of-fit** | Cox-Snell residuals, AIC/BIC for parametric models | Assess overall model fit |

---

## 4. Essential Outputs & Interpretation

| Output | Meaning |
|--------|---------|
| **Hazard Ratio (HR)** | HR > 1: higher hazard (risk) with the covariate; HR < 1: lower hazard (protective); HR = 1: no effect. From Cox model: $HR = e^\beta$. |
| **Median survival time** | Time at which $S(t) = 0.5$ (50% have experienced the event). |
| **Survival probability at time t** | $S(t)$ read from the KM curve (e.g., 3-year survival rate). |
| **Restricted Mean Survival Time (RMST)** | Mean survival up to a time horizon $t^*$; useful when PH assumption fails. |

---

## 5. Typical Workflow

1. **Define origin, event, and time scale** — when does the clock start, what counts as the event, and what are the units (days, months, years)?
2. **Identify censoring** — flag right-censored observations (last known alive/event-free time).
3. **Estimate KM curves** — overall and by group; plot with confidence intervals.
4. **Compare groups** — log-rank test (or Breslow/Tarone-Ware if early differences matter).
5. **Fit Cox PH model** — adjust for covariates; check proportional hazards with Schoenfeld residuals.
6. **If PH violated** — use stratification, time-dependent coefficients, or an AFT model.
7. **Report** — HRs with 95% confidence intervals, median survival, survival probabilities at key time points.

---

## 6. Example Scenario

A clinical trial compares a new drug vs. placebo for time to cancer recurrence.
- **Origin**: date of randomization.
- **Event**: cancer recurrence (confirmed by imaging).
- **Censoring**: patients still recurrence-free at end of study, or lost to follow-up.
- **KM curves**: 2-year recurrence-free survival is 68% (drug) vs. 49% (placebo).
- **Log-rank test**: p = 0.003 → statistically significant difference.
- **Cox PH model**: adjusted HR = 0.52 (95% CI: 0.36–0.75), p < 0.001 → the drug reduces the hazard of recurrence by 48% after adjusting for age and stage.
- **PH check**: Schoenfeld residuals test p = 0.31 → assumption holds.

---

## 7. Related Notes

- [[Reliability Analysis]] — closely related; focuses on time-to-failure of systems/components (engineering framing).
- [[Cox Proportional Hazards]] — detailed treatment of the Cox model (if created separately).
- [[Time Series Analysis]] — both handle time, but survival analysis focuses on *time to an event* with censoring rather than sequential values.
- [[Predictive Analytics]] — survival models are predictive tools for risk scoring.
- [[Kaplan-Meier]] — non-parametric survival estimation (if created separately).
