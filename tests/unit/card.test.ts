import { describe, expect, it } from 'vitest';
import { cardBundle } from '../../src/card/bundle.ts';
import { describeProvenance, modelCard, type ModelCard } from '../../src/card/card.ts';
import { cardHtml, cardJson, cardMarkdown } from '../../src/card/render.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { inputsOf } from '../../src/model/provenance.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import { kernelHash } from '../../src/model/kernel-json.ts';
import type { RunResult } from '../../src/sim/run.ts';

const kernel = { version: '5.3.0', sha256: 'a'.repeat(64) };
const generated = '2026-12-21T00:00:00.000Z';
const reservoir = () => cloneModel(EXAMPLES.find((e) => e.id === 'reservoir')!.model);

/** A run of the model where every level equals its observations exactly, so the fit is perfect. */
async function perfectRun(m: StudioModel): Promise<RunResult> {
  const obs = m._observations![0]!;
  return {
    manifest: {
      kernelVersion: '5.3.0',
      kernelSha256: kernel.sha256,
      modelHash: await kernelHash(m),
      method: 'rk4',
      t_start: 0,
      t_end: 100,
      dt: 0.1,
      steps: 1000,
      samples: obs.times.length,
      seed: '1',
      assumedInputs: 0,
      rk4FallbackSteps: 0,
      stepsTaken: 1000,
    },
    times: Float64Array.from(obs.times),
    nodes: [
      {
        id: obs.target!,
        label: 'Reservoir',
        type: 'storage',
        holdsState: true,
        column: 0,
        values: Float64Array.from(obs.values),
      },
    ],
    flows: [],
    final: {},
    diagnostics: {
      solverConfident: true,
      fallbackSteps: 0,
      firstFallbackT: null,
      fallbackSpans: [],
      blowUp: null,
      maxConservationError: 0,
    },
    elapsedMs: 1,
  };
}

describe('model card (issue #65)', () => {
  it('lists every input of the Reservoir example with its provenance', async () => {
    const m = reservoir();
    const card = await modelCard(m, { kernel, generated });
    expect(card.inputs.map((i) => i.key).sort()).toEqual([...inputsOf(m).keys()].sort());
    for (const i of card.inputs) expect(i.provenance.text.length).toBeGreaterThan(10);
    const k = card.inputs.find((i) => i.key === 'edge:runoff:params.k')!;
    expect(k.value).toBe(0.8);
    expect(k.name).toBe('runoff (Catchment inflow → Reservoir): rate k');
    expect(k.provenance.by).toBe('unrecorded');
  });

  it('lists every criterion with its result, and says when there are none (#58)', async () => {
    const card = await modelCard(reservoir(), { kernel, generated });
    expect(card.criteria).toEqual([]);
    expect(cardMarkdown(card)).toContain('No acceptance criteria are defined for this model yet');
    const withOne: ModelCard = {
      ...card,
      criteria: [
        {
          id: 'nse',
          statement: 'NSE of the reservoir gauge above 0.5',
          setBy: 'A. Person',
          citation: 'Moriasi et al. 2007',
          result: 'pass',
        },
      ],
    };
    const md = cardMarkdown(withOne);
    expect(md).toContain(
      '| NSE of the reservoir gauge above 0.5 | A. Person | Moriasi et al. 2007 | pass |'
    );
  });

  it('says who set a marked input: data with its source, calibration, the assistant', async () => {
    const m = reservoir();
    m._provenance = {
      'node:rain:value': {
        by: 'data',
        at: '2026-12-01T00:00:00Z',
        source: 'Synthetic gauge',
        series: 'inflow',
        retrieved: '2026-12-01',
        hash: 'c'.repeat(64),
      },
      'edge:release:params.k': { by: 'calibration', at: '2026-12-02T00:00:00Z' },
      'edge:supply:params.k': {
        by: 'assistant',
        at: '2026-12-03T00:00:00Z',
        provider: 'anthropic',
        model: 'claude',
        why: 'typical town draw',
      },
    };
    const card = await modelCard(m, { kernel, generated });
    const p = (key: string) => card.inputs.find((i) => i.key === key)!.provenance;
    expect(p('node:rain:value').text).toBe(
      'Read from data (Synthetic gauge, inflow), retrieved 2026-12-01, response SHA-256 cccccccccccc….'
    );
    expect(p('edge:release:params.k').text).toBe(
      'Fitted by calibration against observations on 2026-12-02.'
    );
    expect(p('edge:supply:params.k').text).toContain('Assumed by the assistant (anthropic claude)');
    expect(p('edge:supply:params.k').mark?.why).toBe('typical town draw');
    expect(card.assumedInputs).toBe(1);
    expect(card.calibration.inputs.map((i) => i.key)).toEqual(['edge:release:params.k']);
  });

  it('describes a person’s and an example’s marks', () => {
    expect(describeProvenance({ by: 'user', at: '2026-12-01T09:00:00Z' }).text).toBe(
      'Set by a person on 2026-12-01.'
    );
    expect(describeProvenance({ by: 'example', at: '', source: 'a fridge' }).text).toBe(
      'Synthetic example value, not a measurement, after a fridge.'
    );
  });

  it('includes the data used, the run, its fit, the kernel and the model hash', async () => {
    const m = reservoir();
    const run = await perfectRun(m);
    const card = await modelCard(m, { kernel, generated, runs: [run], licence: 'CC-BY-4.0' });
    expect(card.data).toEqual([
      expect.objectContaining({ id: 'gauge', target: 'reservoir', n: 13, period: [0, 100] }),
    ]);
    expect(card.runs).toHaveLength(1);
    expect(card.runs[0]!.fit[0]).toMatchObject({ series: 'gauge', n: 13, rmse: 0, nse: 1 });
    expect(card.modelHash).toBe(await kernelHash(m));
    const md = cardMarkdown(card);
    expect(md).toContain(`Model hash (SHA-256 of the canonical kernel JSON): ${card.modelHash}.`);
    expect(md).toContain('Licence: CC-BY-4.0.');
  });

  it('leaves out a run of the model as it was before an edit', async () => {
    const m = reservoir();
    const run = await perfectRun(m);
    m.edges[0]!.params.k = 0.9;
    const card = await modelCard(m, { kernel, generated, runs: [run] });
    expect(card.runs).toEqual([]);
    expect(cardMarkdown(card)).toContain('No run of the model as it is now is included.');
  });

  it('writes labels as text, never markup, in HTML and Markdown', async () => {
    const m = reservoir();
    m.nodes[0]!.visual.label = '<img src=x onerror=alert(1)> | *rain*';
    const card = await modelCard(m, { kernel, generated });
    const html = cardHtml(card);
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt; | *rain*');
    expect(html).not.toMatch(/<script|https?:\/\//);
    const md = cardMarkdown(card);
    expect(md).toContain('\\<img src=x onerror=alert(1)\\> \\| \\*rain\\*');
  });

  it('JSON has the same content as the card', async () => {
    const card = await modelCard(reservoir(), { kernel, generated });
    expect(JSON.parse(cardJson(card))).toEqual(JSON.parse(JSON.stringify(card)));
  });
});

describe('model card bundle', () => {
  it('holds the model, the card three ways and the code, and no data unless asked', async () => {
    const m = reservoir();
    const card = await modelCard(m, { kernel, generated });
    const names = (includeData: boolean) =>
      cardBundle(m, card, { includeData, energese: '// code\n' }).map((e) => e.name);
    expect(names(false)).toEqual([
      'reservoir/model.gssk.json',
      'reservoir/model-card.md',
      'reservoir/model-card.html',
      'reservoir/model-card.json',
      'reservoir/model.energese.ts',
    ]);
    const model = cardBundle(m, card, { includeData: false })[0]!.text!;
    expect(JSON.parse(model)._observations).toBeUndefined();
    expect(m._observations).toHaveLength(1);
    expect(names(true)).toContain('reservoir/data/gauge.csv');
    const withData = cardBundle(m, card, { includeData: true });
    expect(JSON.parse(withData[0]!.text!)._observations).toHaveLength(1);
    expect(withData.find((e) => e.name.endsWith('gauge.csv'))!.text).toMatch(
      /^time,Reservoir gauge \(synthetic\)\n0,/
    );
  });
});
