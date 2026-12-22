import { describe, expect, it } from 'vitest';
import {
  checkInteraction,
  interactionIssues,
  parseFormula,
  type CheckResult,
} from '../../src/model/interactions/check.ts';
import { emergyByAlgebra } from '../../src/model/emergy/algebra.ts';
import { toEmergyGraph } from '../../src/model/emergy/model.ts';
import { LIBRARY, matchLibrary } from '../../src/model/interactions/library.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { createProcess, flowToProcess, pathways } from '../../src/model/processes.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { emptyModel, type Carrier, type StudioModel } from '../../src/model/types.ts';
import { validate } from '../../src/model/validate.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';

const CARRIERS: Carrier[] = [
  { id: 'sunlight', unit: 'J', _energy_form: 'radiant', _role: 'donor' },
  {
    id: 'water',
    unit: 'kg',
    conserved: true,
    _species: 'H2O',
    _phase: 'liquid',
    _energy_form: 'none',
    _role: 'ingredient',
  },
  { id: 'vapour', unit: 'kg', conserved: true, _species: 'H2O', _phase: 'gas' },
  {
    id: 'bricks',
    unit: 'kg',
    conserved: true,
    _phase: 'solid',
    _energy_form: 'none',
    _role: 'ingredient',
  },
];

/** input + control → product, with the carriers given; returns the model and process id. */
function proc(input: string, control: string, product: string, carriers = CARRIERS) {
  const m = emptyModel();
  m.carriers = structuredClone(carriers);
  m.nodes.push(
    {
      id: 'a',
      type: input === 'sunlight' ? 'source' : 'storage',
      value: 10,
      carrier: input,
      visual: { x: 0, y: 100, label: input },
    },
    {
      id: 'b',
      type: 'storage',
      value: 10,
      carrier: control,
      visual: { x: 200, y: 0, label: control },
    },
    {
      id: 'p',
      type: 'storage',
      value: 0,
      carrier: product,
      visual: { x: 400, y: 100, label: product },
    }
  );
  const { model, id } = createProcess(
    m,
    { x: 200, y: 100 },
    {
      op: 'product',
      input: 'a',
      target: 'p',
      controls: [{ node: 'b', used: true }],
    }
  );
  return { m: model, id };
}

const status = (r: CheckResult[], check: string) => r.find((x) => x.check === check)?.status;
const run = (m: StudioModel, id: string) =>
  checkInteraction(
    m,
    m._diagram.processes!.find((p) => p.id === id)!
  );

function withMechanism(m: StudioModel, id: string, mech: object) {
  m._diagram.processes!.find((p) => p.id === id)!.mechanism = mech as never;
}

describe('interaction checks (issue #75)', () => {
  it('sun + water → vapour passes: radiant donor, radiative absorption', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    withMechanism(m, id, {
      class: 'radiative',
      citation: 'Odum and Odum 2000, ch. 2',
      mass: { in: { H2O: 10 }, out: { H2O: 10 } },
      energy: { in: 1000, product: 226, heat: 774 },
    });
    const r = run(m, id);
    expect(
      r.filter((x) => x.status !== 'pass'),
      JSON.stringify(r)
    ).toEqual([]);
    for (const c of ['donor', 'mechanism', 'mass', 'energy', 'second-law'])
      expect(status(r, c)).toBe('pass');
  });

  it('bricks + water → vapour fails with “no energy donor”', () => {
    const { m, id } = proc('bricks', 'water', 'vapour');
    const r = run(m, id);
    expect(status(r, 'donor')).toBe('fail');
    expect(r.find((x) => x.check === 'donor')!.reason).toMatch(/no energy donor/i);
  });

  it('a phase change by mechanical work fails: that mechanism can’t evaporate water', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    withMechanism(m, id, { class: 'mechanical' });
    const r = run(m, id);
    expect(status(r, 'mechanism')).toBe('fail');
  });

  it('a mechanism whose donor is missing fails', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    withMechanism(m, id, {
      class: 'chemical',
      reaction: { reactants: { H2O: 1 }, products: { H2O: 1 } },
    });
    expect(status(run(m, id), 'mechanism')).toBe('fail');
  });

  it('no mechanism named: a warning that offers the library’s match', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    const r = run(m, id);
    expect(status(r, 'mechanism')).toBe('warn');
    expect(r.find((x) => x.check === 'mechanism')!.reason).toMatch(/evaporation/i);
  });

  it('a process without a heat sink fails the second law', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    const p = m._diagram.processes!.find((x) => x.id === id)!;
    const heat = pathways(m, id).heat!;
    m.edges = m.edges.filter((e) => e.id !== heat.id);
    delete p.sink;
    const r = run(m, id);
    expect(status(r, 'second-law')).toBe('fail');
    expect(r.find((x) => x.check === 'second-law')!.reason).toMatch(/heat sink/);
  });

  it('a product with more energy than went in fails both laws', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    withMechanism(m, id, { class: 'radiative', energy: { in: 100, product: 120, heat: 5 } });
    const r = run(m, id);
    expect(status(r, 'energy')).toBe('fail');
    expect(status(r, 'second-law')).toBe('fail');
  });

  it('an efficiency above the mechanism’s limit fails the second law (photosynthesis)', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    withMechanism(m, id, { class: 'biological', energy: { in: 100, product: 20, heat: 80 } });
    const r = run(m, id);
    expect(status(r, 'second-law')).toBe('fail');
    expect(r.find((x) => x.check === 'second-law')!.reason).toMatch(/Zhu/);
  });

  it('a heat engine above Carnot fails', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    withMechanism(m, id, {
      class: 'heat',
      temperatures: { hot: 400, cold: 300 },
      energy: { in: 100, product: 30, heat: 70 },
    });
    expect(status(run(m, id), 'second-law')).toBe('fail');
  });

  it('an unbalanced reaction fails continuity; a balanced one passes', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    withMechanism(m, id, {
      class: 'chemical',
      reaction: { reactants: { CH4: 1, O2: 1 }, products: { CO2: 1, H2O: 2 } },
    });
    expect(status(run(m, id), 'mass')).toBe('fail');
    withMechanism(m, id, {
      class: 'biological',
      reaction: { reactants: { CO2: 6, H2O: 6 }, products: { C6H12O6: 1, O2: 6 } },
    });
    expect(status(run(m, id), 'mass')).toBe('pass');
  });

  it('a mass balance that loses water fails continuity', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    withMechanism(m, id, { class: 'radiative', mass: { in: { H2O: 10 }, out: { H2O: 7 } } });
    expect(status(run(m, id), 'mass')).toBe('fail');
  });

  it('reads chemical formulas by element', () => {
    expect(parseFormula('C6H12O6')).toEqual({ C: 6, H: 12, O: 6 });
    expect(parseFormula('Ca(OH)2')).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(() => parseFormula('h2o')).toThrow();
  });

  it('checks the energy hierarchy on a run’s flows, with every input’s emergy in the product', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    m.nodes[0]!.quality_input = 1;
    m.nodes[1]!.type = 'source';
    m.nodes[1]!.quality_input = 1000;
    const p = m._diagram.processes!.find((x) => x.id === id)!;
    const w = pathways(m, id);
    const flows = new Map<string, number>([
      [w.product!.id, 5000],
      [w.heat!.id, 10],
      [[...w.uses.values()][0]!.id, 20],
    ]);
    expect(checkInteraction(m, p).some((r) => r.check === 'hierarchy')).toBe(false);
    const r = checkInteraction(m, p, flows);
    expect(status(r, 'hierarchy')).toBe('pass');
    // The process is a unit of the algebra: the used-up water's emergy reaches the product.
    const g = toEmergyGraph(m, flows);
    const em = emergyByAlgebra(g);
    expect(em.flows.get(w.product!.id)!.emergy).toBeCloseTo(5010 + 20_000);
    expect(em.flows.get(w.heat!.id)!.emergy).toBe(0);
  });

  it('stays quiet on a process with no physical description (the examples)', () => {
    for (const ex of EXAMPLES) {
      const codes = validate(ex.model).map((i) => i.code);
      expect(
        codes.filter((c) => c.startsWith('interaction-')),
        ex.id
      ).toEqual([]);
    }
  });

  it('reports through the model checks: a fail warns, a warn informs', () => {
    const { m } = proc('bricks', 'water', 'vapour');
    const issues = interactionIssues(m);
    expect(issues.find((i) => i.code === 'interaction-donor')?.severity).toBe('warning');
    expect(validate(m).some((i) => i.code === 'interaction-donor')).toBe(true);
    const sun = proc('sunlight', 'water', 'vapour');
    expect(interactionIssues(sun.m).find((i) => i.code === 'interaction-mechanism')?.severity).toBe(
      'info'
    );
  });

  it('keeps carrier physics and a mechanism through a file', () => {
    const { m, id } = proc('sunlight', 'water', 'vapour');
    withMechanism(m, id, {
      class: 'chemical',
      citation: 'x',
      library: 'photosynthesis',
      reaction: { reactants: { CO2: 6 }, products: { O2: 6 } },
      mass: { in: { H2O: 1 }, out: { H2O: 1 } },
      energy: { in: 3, product: 1, heat: 2 },
      temperatures: { hot: 500, cold: 300 },
    });
    const back = parseModel(serialiseModel(m)).model;
    expect(back.carriers).toEqual(m.carriers);
    expect(back._diagram.processes!.find((p) => p.id === id)!.mechanism).toEqual(
      m._diagram.processes!.find((p) => p.id === id)!.mechanism
    );
    const raw = JSON.parse(serialiseModel(m));
    raw._diagram.processes[0].mechanism.class = 'magic';
    raw.carriers[0]._energy_form = 'vibes';
    const bad = parseModel(JSON.stringify(raw)).model;
    expect(bad._diagram.processes![0]!.mechanism).toBeUndefined();
    expect(bad.carriers![0]!._energy_form).toBeUndefined();
  });
});

describe('the library of known interactions (issue #75)', () => {
  it('cites every entry and gives an efficiency range', () => {
    for (const e of LIBRARY) {
      expect(e.citation, e.id).toMatch(/\d{4}/);
      expect(e.efficiency[0]).toBeLessThanOrEqual(e.efficiency[1]);
    }
    expect(LIBRARY.map((e) => e.id)).toEqual(
      expect.arrayContaining(['evaporation', 'photosynthesis', 'consumption', 'goods', 'engine'])
    );
  });

  it('matches sun and water to vapour as evaporation', () => {
    expect(matchLibrary(['radiant', 'none'], 'gas').map((e) => e.id)).toContain('evaporation');
    expect(matchLibrary(['none', 'none'], 'gas')).toEqual([]);
  });
});

describe('the Seasonal river (issue #74) passes the interaction checks', () => {
  it('sun + wetland water → evaporation, described physically, as a process', () => {
    const m = structuredClone(exampleById('seasonal')!.model);
    m.carriers = [
      { id: 'sunlight', unit: 'J', _energy_form: 'radiant', _role: 'donor' },
      {
        id: 'water',
        unit: 'kg',
        conserved: true,
        _species: 'H2O',
        _phase: 'liquid',
        _energy_form: 'none',
        _role: 'ingredient',
      },
      { id: 'vapour', unit: 'kg', conserved: true, _species: 'H2O', _phase: 'gas' },
    ];
    for (const [id, c] of [
      ['sun', 'sunlight'],
      ['wetland', 'water'],
      ['air', 'vapour'],
    ] as const)
      m.nodes.find((x) => x.id === id)!.carrier = c;
    const { model, id } = flowToProcess(m, 'evaporation', 'sun', { x: 480, y: 320 });
    const p = model._diagram.processes!.find((x) => x.id === id)!;
    p.mechanism = { class: 'radiative', citation: 'Odum and Odum 2000, ch. 2' };
    const r = checkInteraction(model, p);
    expect(
      r.filter((x) => x.status !== 'pass'),
      JSON.stringify(r)
    ).toEqual([]);
    expect(validate(model).filter((i) => i.code.startsWith('interaction-'))).toEqual([]);
  });
});
