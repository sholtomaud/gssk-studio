# ADR 0036 — Bayesian calibration by adaptive Metropolis on the kernel, refused unless it converges

**Status**: accepted (#66)

## Context

Levenberg–Marquardt with linearised intervals (ADR 0008, ADR 0020) understates uncertainty when
the model is far from linear in its parameters or the data are thin, and it cannot use prior
knowledge. The issue asks for the Bayesian workflow of Gelman et al. (2020): priors, prior
predictive checks, posterior inference, diagnostics, posterior predictive checks and comparison.
The WASM kernel gives no gradients (K-6 is unreliable), so HMC/NUTS is out for now.

## Decision

- **When to use it**: when intervals matter more than speed, when values are poorly identified
  (#63), or when there is prior knowledge to bring. LM stays the default: it is about 100× cheaper.
- **Sampler**: random-walk Metropolis with a multivariate normal proposal, adapted during warm-up
  from the chain's own covariance scaled by 2.38²/d and frozen afterwards (Haario, Saksman &
  Tamminen 2001; Roberts & Rosenthal 2009). Chosen over the affine-invariant ensemble sampler
  because independent chains give an honest R̂. Gradient-free, in TypeScript, no dependency
  (ADR 0001).
- **Parameterisation**: φ = ln x for values fitted on a log scale, x otherwise, and ln σ; priors
  are stated on x and their densities written on φ with the Jacobian. Bounds give −∞.
- **Likelihood** on the fit's own scaled residuals (each series divided by its spread), with one
  σ sampled: the same error model least squares assumes, made explicit. Student-t (ν = 4) as the
  robust choice.
- **Start and proposal** from an LM fit: chains start at the mode dispersed by 2× the linearised
  standard errors, the linearised covariance as the first proposal.
- **Diagnostics gate the result**: split-R̂ < 1.01 and ESS ≥ 100 for every quantity (Vehtari et al.
  2021, thresholds; BDA3's estimators), else no posterior figures are shown, only what failed.
- **Checks and comparison**: prior and posterior predictive bands with observation noise, and
  coverage of fitted and held-out points; WAIC (Watanabe 2010) shown beside AIC. PSIS-LOO is
  left out: WAIC needs no Pareto smoothing code and the issue accepts either.
- **Cost limits**: chains 2–8, every step one kernel run. The defaults (4 × 1,000 after 500
  warm-up) cost about 6,000 runs; a 1,000-step reservoir run takes a few ms in the browser.
- **Manifest**: the result records chains, warm-up, draws, seed, likelihood, priors, acceptance
  rates and kernel runs.

## Consequences

- Sampling runs in the one sim worker; on the pool (#59, ADR 0033) the chains are independent
  and parallel.
- Pair plots, applying posterior medians to the model, and using posterior draws in forecasts
  (#64) are follow-ups.
- Tests: `tests/unit/bayes.test.ts` (prior densities on φ integrate to 1, likelihoods normalised,
  the sampler recovers a correlated normal with R̂ < 1.01, ESS on i.i.d. and AR(1) draws, R̂ on
  disagreeing chains, WAIC); `tests/kernel/posterior.test.ts` (true rates inside the 90 %
  intervals with R̂ < 1.01; refusal on short chains; a prior predictive band);
  `tests/e2e/bayes.spec.ts`.
