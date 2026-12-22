/**
 * Printable worksheets (issue #99): a LaTeX article a household or class
 * prints and fills in, whose reading table comes from the measurement method
 * and whose prediction comes from a run.
 */
import { describe, expect, it } from 'vitest';
import { methodById, METHODS } from '../../src/measure/methods.ts';
import {
  WorksheetError,
  checkProtocol,
  cisternWorksheet,
  predictionAt,
  tableColumns,
  unitLatex,
  worksheetFor,
  worksheetLatex,
  plannedTimes,
} from '../../src/measure/worksheet.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';

const cistern = () => structuredClone(EXAMPLES.find((e) => e.id === 'cistern')!.model);

/**
 * The commands latex-emulator renders today (its src/latex/commands/registry.ts),
 * which a worksheet keeps to so it prints from the studio alone.
 */
const EMULATOR_SUBSET = new Set([
  'documentclass',
  'usepackage',
  'title',
  'author',
  'date',
  'maketitle',
  'section',
  'textbf',
  'emph',
  'texttt',
  'noindent',
  'hline',
  'toprule',
  'midrule',
  'bottomrule',
  'large',
  'Large',
  'begin',
  'end',
  'ldots',
  '\\',
  '_',
  '&',
  '%',
  '#',
  '$',
]);
const commandsIn = (tex: string) =>
  new Set([...tex.matchAll(/\\([A-Za-z]+|.)/g)].map((m) => m[1]!));

describe('the reading table mirrors the method (issue #99)', () => {
  it('has the clock and each reading, each with its unit', () => {
    expect(tableColumns(methodById('ruler-clock'))).toEqual([
      { id: 't', heading: 'Clock time', unit: 's' },
      { id: 'depth', heading: 'Depth', unit: 'mm' },
    ]);
    expect(tableColumns(methodById('ruler-clock'), { depth: 'cm' })[1]!.unit).toBe('cm');
    expect(tableColumns(methodById('flow-meter')).map((c) => c.heading)).toEqual([
      'Started at',
      'For',
      'Pulses',
    ]);
  });

  it('writes UCUM units as LaTeX', () => {
    expect(unitLatex('cm2')).toBe('cm$^{2}$');
    expect(unitLatex('L/s')).toBe('L/s');
    expect(unitLatex('m3/s')).toBe('m$^{3}$/s');
    expect(unitLatex('{pulse}')).toBe('pulses');
    expect(unitLatex('mL/{pulse}')).toBe('mL/pulse');
    expect(unitLatex('%')).toBe('\\%');
  });
});

describe('the prediction', () => {
  it('reads a run at the planned times', () => {
    const p = predictionAt([0, 10, 20], [6, 4, 2], [0, 5, 20, 30]);
    expect(p).toEqual([6, 5, 2, null]);
  });
});

describe('a worksheet (issue #99)', () => {
  const method = methodById('ruler-clock');
  const base = {
    title: 'Can a model predict your toilet?',
    method,
    times: [0, 5, 10],
    steps: ['Tape the ruler upright.', 'Flush, and read the depth when the time is called.'],
  };

  it('has a header box, the safety box, numbered steps and a blank table with units', () => {
    const tex = worksheetLatex(base);
    expect(tex).toContain('\\documentclass[11pt,a4paper]{article}');
    expect(tex).toMatch(/Name: & Date: & Site:/);
    expect(tex).toContain('\\section*{Safety}');
    expect(tex).toMatch(/1\. & Tape the ruler upright\./);
    expect(tex).toMatch(/2\. & Flush, and read/);
    expect(tex).toContain('Clock time (s) & Depth (mm)');
    // One row per planned time, the time printed and the reading left blank.
    expect(tex).toMatch(/^5 & \{\\Large ~\} \\\\$/m);
    expect(tex.trimEnd().endsWith('\\end{document}')).toBe(true);
  });

  it('asks for the method’s site constants, and states where the uncertainty comes from', () => {
    const tex = worksheetLatex({ ...base, method: methodById('ultrasonic') });
    expect(tex).toContain('Sensor height above zero depth (mm)');
    expect(tex).toContain('Sensor specification and its calibration');
  });

  it('fills in the model’s prediction from a run, with where it came from', () => {
    const tex = worksheetLatex({
      ...base,
      prediction: {
        values: [6, 2.25, null],
        unit: 'L',
        quantity: 'Cistern',
        source: 'run 1a2b3c4d of Toilet cistern on GSSK 0.9',
      },
    });
    expect(tex).toContain('\\section*{The model predicts}');
    expect(tex).toContain('Clock time (s) & Cistern, predicted (L)');
    expect(tex).toMatch(/^5 & 2\.25 \\\\$/m);
    expect(tex).toMatch(/^10 & -- \\\\$/m);
    expect(tex).toContain('run 1a2b3c4d of Toilet cistern on GSSK 0.9');
  });

  it('pads the table with blank rows for readings off the plan', () => {
    const tex = worksheetLatex({ ...base, times: [0], blankRows: 2 });
    expect(tex.match(/^\{\\Large ~\} & \{\\Large ~\} \\\\$/gm)).toHaveLength(2);
  });

  it('escapes what LaTeX treats as special in the person’s text', () => {
    const tex = worksheetLatex({
      ...base,
      title: 'Tank #2 & 50% full',
      steps: ['Use the 1_2 jug.'],
    });
    expect(tex).toContain('Tank \\#2 \\& 50\\% full');
    expect(tex).toContain('1\\_2');
  });

  it('uses only commands latex-emulator renders', () => {
    for (const m of METHODS) {
      const tex = worksheetLatex({
        ...base,
        method: m,
        prediction: { values: [1, 2, 3], unit: 'L', quantity: 'Tank', source: 'a run' },
      });
      const extra = [...commandsIn(tex)].filter((c) => !EMULATOR_SUBSET.has(c));
      expect(extra, m.id).toEqual([]);
    }
  });
});

describe('safety (issue #99)', () => {
  it('every worksheet carries a safety box, including one for its method', () => {
    for (const m of METHODS) {
      const tex = worksheetLatex({ title: 'x', method: m, times: [0], steps: ['Measure.'] });
      expect(tex, m.id).toContain('\\section*{Safety}');
      expect(tex, m.id).toContain('No step involves mains electricity');
    }
    expect(
      worksheetLatex({ title: 'x', method: methodById('ultrasonic'), times: [0], steps: ['a'] })
    ).toMatch(/USB|battery/);
  });

  it('refuses a protocol that involves mains wiring', () => {
    expect(checkProtocol(['Turn the mains water tap off under the cistern.'])).toBeNull();
    expect(checkProtocol(['Wire the sensor into a power point.'])).toMatch(/mains/);
    expect(checkProtocol(['Connect it to the 240 V supply.'])).toMatch(/mains/);
    expect(() =>
      worksheetLatex({
        title: 'x',
        method: methodById('ruler-clock'),
        times: [0],
        steps: ['Rewire the mains wiring.'],
      })
    ).toThrow(WorksheetError);
  });
});

describe('the cistern worksheet (issue #99)', () => {
  it('is the ruler-and-clock method at the example’s reading times', () => {
    const m = cistern();
    const tex = cisternWorksheet(m);
    expect(tex).toContain('Ruler and clock');
    for (const t of [0, 10.5, 180.5, 320]) expect(tex).toMatch(new RegExp(`^${t} & `, 'm'));
    expect(tex).toContain('Inside length');
    expect(tex).toContain('No step involves mains electricity');
  });

  it('takes a prediction for the cistern’s level', () => {
    const m = cistern();
    const times = m._observations![0]!.times;
    const tex = cisternWorksheet(m, {
      values: times.map(() => 6),
      unit: 'L',
      quantity: 'Cistern',
      source: 'a run',
    });
    expect(tex).toContain('Cistern, predicted (L)');
  });
});

describe('a worksheet for any model (issue #99)', () => {
  it('uses the cistern’s own protocol for the cistern’s tank, with the prediction at its times', () => {
    const m = cistern();
    const { tex, times } = worksheetFor(m, methodById('ruler-clock'), {
      target: 'tank',
      prediction: { unit: 'L', quantity: 'Cistern', source: 'a run', at: (ts) => ts.map(() => 6) },
    });
    expect(times).toEqual(m._observations![0]!.times);
    expect(tex).toContain('Can a model predict your toilet?');
    expect(tex).toContain('Cistern, predicted (L)');
  });

  it('otherwise gives the method’s general protocol, in the run’s time unit', () => {
    const m = cistern();
    delete m._observations;
    m.metadata._time_unit = 'min';
    const { tex, times } = worksheetFor(m, methodById('jug'), {
      target: 'tank',
      units: { t: 'min' },
    });
    expect(times).toEqual([0, 33, 66, 99, 132, 165, 198, 231, 264, 297, 330]);
    expect(tex).toContain('Toilet cistern: jug or bucket worksheet');
    expect(tex).toContain('Started at (min)');
    expect(tex).toContain('Hold a measuring jug');
  });

  it('plans times from the target’s observations', () => {
    const m = cistern();
    expect(plannedTimes(m, 'tank')).toEqual(m._observations![0]!.times);
    expect(plannedTimes(m, 'bowl')).toHaveLength(11);
  });
});
