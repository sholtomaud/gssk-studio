/**
 * The Bayesian workflow in the calibrate dialog's result (#66): priors per
 * value, a prior predictive check, posterior sampling with progress and
 * Cancel, the diagnostics (R̂, ESS, traces), and the posterior predictive
 * band. A posterior that fails its diagnostics is refused, not shown.
 */
import { defaultPrior, type Likelihood, type Prior } from '../fit/bayes.ts';
import type { CalibrationResult } from '../fit/calibrate.ts';
import { resolveParam, type FitParamSpec } from '../fit/parameters.ts';
import { ESS_MIN, RHAT_MAX, type BandSeries, type PosteriorResult } from '../fit/posterior.ts';
import type { StudioModel } from '../model/types.ts';
import { bandChart, traceChart } from '../viz/band-chart.ts';
import { tickLabel } from '../viz/scale.ts';
import { simWorker } from './sim-client.ts';
import { el, formatNumber, svg } from './ui.ts';

const describePrior = (p: Prior) =>
  p.kind === 'lognormal'
    ? `log-normal, median ${formatNumber(p.median)}, ×÷${formatNumber(Math.exp(p.sdLog))} per sd`
    : p.kind === 'normal'
      ? `normal, mean ${formatNumber(p.mean)}, sd ${formatNumber(p.sd)}`
      : `uniform ${formatNumber(p.lo)} – ${formatNumber(p.hi)}`;

function bandFigure(b: BandSeries, what: string, cutoff?: number): HTMLElement {
  const g = bandChart({ ...b, ...(cutoff !== undefined ? { cutoff } : {}) });
  const root = svg('svg', {
    class: 'forecast-chart band-chart',
    viewBox: `0 0 ${g.width} ${g.height}`,
    role: 'img',
    'aria-label': `${what} of ${b.name}`,
  });
  for (const t of g.yTicks) {
    root.append(
      svg('line', { class: 'grid', x1: g.x.range[0], x2: g.x.range[1], y1: g.y(t), y2: g.y(t) })
    );
    const tx = svg('text', {
      class: 'tick',
      x: g.x.range[0] - 6,
      y: g.y(t) + 4,
      'text-anchor': 'end',
    });
    tx.textContent = tickLabel(t);
    root.append(tx);
  }
  for (const t of g.xTicks) {
    const tx = svg('text', { class: 'tick', x: g.x(t), y: g.height - 6, 'text-anchor': 'middle' });
    tx.textContent = tickLabel(t);
    root.append(tx);
  }
  root.append(
    svg('path', { class: 'band band90', d: g.band90, fill: 'var(--series-1)' }),
    svg('path', { class: 'band band50', d: g.band50, fill: 'var(--series-1)' }),
    svg('path', { class: 'median', d: g.median, stroke: 'var(--series-1)' })
  );
  if (g.cutoff !== undefined)
    root.append(
      svg('line', {
        class: 'cutoff',
        x1: g.cutoff,
        x2: g.cutoff,
        y1: g.y.range[1],
        y2: g.y.range[0],
      })
    );
  for (const p of g.points)
    root.append(svg('circle', { class: p.held ? 'obs held' : 'obs', cx: p.cx, cy: p.cy, r: 2.5 }));
  const c = b.coverage;
  return el(
    'figure',
    { class: 'forecast-series', 'data-band': what },
    root,
    el('figcaption', {
      text: `${what} of ${b.name}: median, 50 % and 90 % bands (with observation noise).${
        c && Number.isFinite(c.fit)
          ? ` ${Math.round(c.fit * 100)} % of ${c.fitN} fitted points inside the 90 % band${c.holdout !== undefined ? `, ${Math.round(c.holdout * 100)} % of ${c.holdoutN} held-out points` : ''}.`
          : ''
      }`,
    })
  );
}

function traceFigure(label: string, chains: readonly (readonly number[])[]): HTMLElement {
  const t = traceChart(chains);
  const root = svg('svg', {
    class: 'trace',
    viewBox: `0 0 ${t.width} ${t.height}`,
    role: 'img',
    'aria-label': `Trace of ${label}`,
  });
  t.paths.forEach((d, i) =>
    root.append(svg('path', { d, stroke: `var(--series-${(i % 8) + 1})` }))
  );
  return el('figure', { class: 'trace-figure' }, root, el('figcaption', { text: label }));
}

export function bayesSection(model: StudioModel, r: CalibrationResult): HTMLElement[] {
  const params = r.params ?? [];
  const specs: FitParamSpec[] = params.map((p) => p.key);
  const priorRows = params.map((p) => {
    const def = defaultPrior(p.before, resolveParam(model, p.key)?.scale ?? 'linear');
    const kind = el(
      'select',
      { name: `prior-kind:${p.key}`, 'aria-label': `Prior for ${p.label}` },
      ...(['lognormal', 'normal', 'uniform'] as const).map((k) =>
        el('option', {
          value: k,
          text: k === 'lognormal' ? 'log-normal' : k,
          ...(k === def.kind ? { selected: '' } : {}),
        })
      )
    );
    const a = el('input', {
      type: 'number',
      step: 'any',
      name: `prior-a:${p.key}`,
      'aria-label': `Prior centre for ${p.label}`,
    });
    const b = el('input', {
      type: 'number',
      step: 'any',
      name: `prior-b:${p.key}`,
      'aria-label': `Prior spread for ${p.label}`,
    });
    const fill = () => {
      const k = kind.value;
      const x = p.before;
      if (k === 'lognormal') {
        a.value = String(x > 0 ? x : 1);
        b.value = '10';
        a.title = 'median';
        b.title = '×÷ at about 95 % (two sd)';
      } else if (k === 'normal') {
        a.value = String(x);
        b.value = String(2 * Math.max(Math.abs(x), 1));
        a.title = 'mean';
        b.title = 'sd';
      } else {
        a.value = String(x > 0 ? x / 10 : x - 10);
        b.value = String(x > 0 ? x * 10 : x + 10);
        a.title = 'lowest';
        b.title = 'highest';
      }
    };
    fill();
    kind.onchange = fill;
    return {
      key: p.key,
      row: el(
        'tr',
        { 'data-prior': p.key },
        el('td', { text: p.label }),
        el('td', {}, kind),
        el('td', {}, a),
        el('td', {}, b)
      ),
      kind,
      a,
      b,
    };
  });
  const read = (): Record<string, Prior> =>
    Object.fromEntries(
      priorRows.map(({ key, kind, a, b }) => {
        const x = Number(a.value);
        const y = Number(b.value);
        const prior: Prior =
          kind.value === 'lognormal'
            ? { kind: 'lognormal', median: x, sdLog: Math.log(Math.max(y, 1.0001)) / 2 }
            : kind.value === 'normal'
              ? { kind: 'normal', mean: x, sd: y }
              : { kind: 'uniform', lo: Math.min(x, y), hi: Math.max(x, y) };
        return [key, prior];
      })
    );
  const likelihood = el(
    'select',
    { name: 'likelihood', 'aria-label': 'Likelihood' },
    el('option', { value: 'gaussian', text: 'Gaussian' }),
    el('option', { value: 'student-t', text: 'Student-t (ν = 4): outliers' })
  );
  const num = (name: string, value: string, label: string) =>
    el('input', { type: 'number', name, value, min: '1', 'aria-label': label });
  const chains = num('chains', '4', 'Chains');
  const warmup = num('warmup', '500', 'Warm-up steps');
  const draws = num('draws', '1000', 'Draws per chain');
  const seed = el('input', {
    type: 'text',
    inputmode: 'numeric',
    name: 'bayes-seed',
    value: '1',
    size: '8',
    'aria-label': 'Sampling seed',
  });
  const out = el('div', { class: 'bayes-out', 'aria-live': 'polite' });
  const options = () => ({
    priors: read(),
    likelihood: likelihood.value as Likelihood,
    chains: Number(chains.value) || 4,
    warmup: Number(warmup.value) || 500,
    draws: Number(draws.value) || 1000,
    seed: seed.value.trim() || '1',
    ...(r.holdoutFrom !== undefined ? { holdoutFrom: r.holdoutFrom } : {}),
  });
  const fail = (err: unknown) =>
    out.replaceChildren(
      el('p', { class: 'flag', text: err instanceof Error ? err.message : String(err) })
    );
  const priorBtn = el('button', {
    type: 'button',
    name: 'prior-predictive',
    text: 'Prior predictive',
  });
  priorBtn.onclick = async () => {
    out.replaceChildren(
      el('p', { class: 'note', text: 'Simulating from the priors: 100 kernel runs…' })
    );
    try {
      const p = await simWorker().priorPredictive(model, specs, { ...options(), samples: 100 });
      out.replaceChildren(
        el('h4', { text: 'Prior predictive check' }),
        ...p.bands.map((b) => bandFigure(b, 'Prior predictive', r.holdoutFrom)),
        el('p', {
          class: 'note',
          text: `${p.samples} draws from the priors (${p.failed} the kernel could not run). If the band is absurd against the data, the priors are, too: narrow them before sampling. Priors: ${p.priors.map(describePrior).join('; ')}.`,
        })
      );
    } catch (err) {
      fail(err);
    }
  };
  let token = 0;
  let cancelled = false;
  const sampleBtn = el('button', {
    type: 'button',
    class: 'primary',
    name: 'sample',
    text: 'Sample posterior',
  });
  sampleBtn.onclick = async () => {
    const w = simWorker();
    const bar = el('progress', { 'aria-label': 'Sampling progress', value: '0' });
    const cancel = el('button', { type: 'button', text: 'Cancel' });
    cancelled = false;
    cancel.onclick = () => (cancelled = true);
    out.replaceChildren(
      el('p', { class: 'note', text: 'Sampling: a kernel run per step, per chain…' }),
      bar,
      cancel
    );
    sampleBtn.disabled = true;
    try {
      token = await w.posteriorBegin(model, specs, options());
      for (;;) {
        if (cancelled) {
          await w.posteriorCancel(token);
          out.replaceChildren(el('p', { class: 'note', text: 'Sampling cancelled.' }));
          return;
        }
        const p = await w.posteriorAdvance(token, 150);
        bar.max = p.total;
        bar.value = p.step;
        if (p.done) break;
      }
      out.replaceChildren(...posteriorView(await w.posteriorFinish(token), r));
    } catch (err) {
      fail(err);
    } finally {
      sampleBtn.disabled = false;
    }
  };
  const th = (...h: string[]) => el('tr', {}, ...h.map((t) => el('th', { text: t })));
  return [
    el('h3', { text: 'Bayesian posterior' }),
    el(
      'table',
      { class: 'priors' },
      el('thead', {}, th('Value', 'Prior', 'Centre', 'Spread')),
      el('tbody', {}, ...priorRows.map((x) => x.row))
    ),
    el(
      'div',
      { class: 'row' },
      el('label', { class: 'field' }, 'Likelihood', likelihood),
      el('label', { class: 'field' }, 'Chains', chains),
      el('label', { class: 'field' }, 'Warm-up', warmup),
      el('label', { class: 'field' }, 'Draws', draws),
      el('label', { class: 'field' }, 'Seed', seed),
      el('span', { class: 'spacer' }),
      priorBtn,
      sampleBtn
    ),
    el('p', {
      class: 'note',
      text: 'Adaptive Metropolis on the kernel, several seeded chains started near the least-squares fit; the residual scale σ is sampled too. A posterior is shown only if every value has R̂ under 1.01 and at least 100 effective draws.',
    }),
    out,
  ];
}

export function posteriorView(p: PosteriorResult, fit: CalibrationResult): HTMLElement[] {
  const all = [...p.params, p.sigma];
  const th = (...h: string[]) => el('tr', {}, ...h.map((t) => el('th', { text: t })));
  const rows = all.map((x) =>
    el(
      'tr',
      { 'data-param': x.key },
      el('td', { text: x.label }),
      el('td', { text: x.summary ? formatNumber(x.summary.q50) : '—' }),
      el('td', {
        text: x.summary ? `${formatNumber(x.summary.q05)} – ${formatNumber(x.summary.q95)}` : '—',
      }),
      el('td', { class: x.rhat < RHAT_MAX ? '' : 'flag', text: x.rhat.toFixed(3) }),
      el('td', { class: x.ess >= ESS_MIN ? '' : 'flag', text: String(Math.round(x.ess)) }),
      el('td', { text: describePrior(x.prior) })
    )
  );
  const status = p.converged
    ? el('p', {
        class: 'lede',
        role: 'status',
        'data-converged': 'true',
        text: `Converged: ${p.chains} chains × ${p.draws} draws after ${p.warmup} warm-up steps (seed ${p.seed}, ${p.likelihood} likelihood), ${p.runs} kernel runs.`,
      })
    : el(
        'div',
        { role: 'status', 'data-converged': 'false' },
        el('p', {
          class: 'flag',
          text: 'Not reported: the chains failed their diagnostics, so there is no posterior to trust. Run longer chains, or fit fewer values.',
        }),
        el('ul', {}, ...p.problems.map((t) => el('li', { text: t })))
      );
  const waicText = p.waic
    ? `WAIC ${formatNumber(p.waic.waic)} (± ${formatNumber(p.waic.se)}, effective parameters ${formatNumber(p.waic.pWaic)}), on the scaled residuals.${fit.comparison ? ` Least squares: AIC ${formatNumber(fit.comparison.models.find((m) => m.name.startsWith('calibrated'))?.aic ?? NaN)}.` : ''}`
    : '';
  return [
    status,
    el(
      'table',
      { class: 'posterior' },
      el('thead', {}, th('Value', 'Median', '90 % credible interval', 'R̂', 'ESS', 'Prior')),
      el('tbody', {}, ...rows)
    ),
    el('div', { class: 'traces' }, ...all.map((x) => traceFigure(x.label, x.trace))),
    ...(p.predictive
      ? [
          el('h4', { text: 'Posterior predictive check' }),
          ...p.predictive.map((b) => bandFigure(b, 'Posterior predictive', p.holdoutFrom)),
        ]
      : []),
    ...(waicText ? [el('p', { class: 'note', 'data-waic': '', text: waicText })] : []),
  ];
}
