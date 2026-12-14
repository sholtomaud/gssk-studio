import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ObservationFormatError } from '../../src/fit/observations.ts';
import { isSdmxCsv, observationsFromSdmx, parsePeriod, splitLabel } from '../../src/fit/sdmx.ts';
import type { StudioModel } from '../../src/model/types.ts';

const V = { x: 0, y: 0 };
const bills = (timeUnit?: string): StudioModel => ({
  metadata: { schema_version: 4, name: 'Bills', ...(timeUnit ? { _time_unit: timeUnit } : {}) },
  config: { t_start: 0, t_end: 12, dt: 0.1, method: 'rk4' },
  nodes: [
    { id: 'electricity', type: 'source', value: 1, visual: { ...V, label: 'Electricity' } },
    { id: 'spent', type: 'storage', value: 0, visual: V },
  ],
  edges: [],
  _diagram: { boundaries: [] },
});

const abs = readFileSync(
  new URL('../fixtures/abs-household-spending-sdmx.csv', import.meta.url),
  'utf8'
);

/** SDMX-CSV 1 with codes only, as the ABS Data API returns for text/csv. */
const CPI_CODES = `DATAFLOW,MEASURE,INDEX,TSEST,REGION,FREQ,TIME_PERIOD,OBS_VALUE,UNIT_MEASURE,UNIT_MULT
ABS:CPI(2.0.0),1,20001,10,50,Q,2023-Q3,100.0,IN,0
ABS:CPI(2.0.0),1,20001,10,50,Q,2023-Q4,101.2,IN,0
ABS:CPI(2.0.0),1,20001,10,50,Q,2024-Q1,102.5,IN,0
ABS:CPI(2.0.0),1,20001,10,50,Q,2024-Q2,103.1,IN,0
`;

describe('SDMX-CSV import (issue #32)', () => {
  it('splits codes from labels, even when a code holds a colon', () => {
    expect(splitLabel('Q: Quarterly')).toEqual({ id: 'Q', label: 'Quarterly' });
    expect(splitLabel('ABS:CPI(2.0.0): Consumer Price Index')).toEqual({
      id: 'ABS:CPI(2.0.0)',
      label: 'Consumer Price Index',
    });
    expect(splitLabel('ABS:CPI(2.0.0)')).toEqual({ id: 'ABS:CPI(2.0.0)', label: 'ABS:CPI(2.0.0)' });
    expect(splitLabel('FREQ:Frequency', true)).toEqual({ id: 'FREQ', label: 'Frequency' });
  });

  it('reads every SDMX period format', () => {
    const at = (s: string) => parsePeriod(s)?.start.toISOString().slice(0, 10);
    expect(at('2024')).toBe('2024-01-01');
    expect(at('2024-A1')).toBe('2024-01-01');
    expect(at('2024-S2')).toBe('2024-07-01');
    expect(at('2024-Q3')).toBe('2024-07-01');
    expect(at('2024-M04')).toBe('2024-04-01');
    expect(at('2024-04')).toBe('2024-04-01');
    expect(at('2024-W01')).toBe('2024-01-01');
    expect(at('2021-W01')).toBe('2021-01-04');
    expect(at('2024-04-17')).toBe('2024-04-17');
    expect(at('2024-D032')).toBe('2024-02-01');
    expect(parsePeriod('2024-02-30')).toBeUndefined();
    expect(parsePeriod('Q3 2024')).toBeUndefined();
  });

  it('recognises SDMX-CSV by its TIME_PERIOD and OBS_VALUE columns', () => {
    expect(isSdmxCsv(abs)).toBe(true);
    expect(isSdmxCsv(CPI_CODES)).toBe(true);
    expect(isSdmxCsv('t,prey,predators\n0,1,2\n')).toBe(false);
  });

  it('makes one series per combination of dimensions, named by what tells them apart', () => {
    const r = observationsFromSdmx(abs, bills('mo'), 'hsi.csv');
    expect(r.series.map((s) => s.name)).toEqual(['Electricity', 'Water and sewerage']);
    // Matched to the symbol of the same name; the other waits for a target.
    expect(r.series.map((s) => s.target)).toEqual(['electricity', null]);
    const [elec, water] = r.series;
    // Months from the first period, which lands on t_start.
    expect(elec!.times).toEqual([0, 1, 2, 3]);
    // UNIT_MULT 9: billions arrive as dollars, in the currency the studio checks.
    expect(elec!.values[0]).toBeCloseTo(1.21e9, 0);
    expect(elec!.unit).toBe('AUD');
    // A blank OBS_VALUE is a missing observation, not a zero.
    expect(water!.times).toEqual([0, 1, 3]);
    expect(water!.source).toBe('hsi.csv');
    expect(r.origin).toBe('2024-01');
    expect(r.timeUnit).toBe('month');
  });

  it('converts periods to the model time unit, from t_start', () => {
    const years = observationsFromSdmx(CPI_CODES, bills('a'), 'cpi.csv');
    expect(years.series[0]!.times).toEqual([0, 0.25, 0.5, 0.75]);
    expect(years.timeUnit).toBe('year');
    const m = bills('d');
    m.config.t_start = 10;
    const days = observationsFromSdmx(CPI_CODES, m, 'cpi.csv');
    // 2023-07-01 → 2023-10-01 is 92 days.
    expect(days.series[0]!.times.slice(0, 2)).toEqual([10, 102]);
    // Without a time unit, time counts the data's own periods.
    const quarters = observationsFromSdmx(CPI_CODES, bills(), 'cpi.csv');
    expect(quarters.series[0]!.times).toEqual([0, 1, 2, 3]);
    expect(quarters.timeUnit).toBe('quarter');
  });

  it('names a single series after its dataset and leaves index numbers unitless', () => {
    const r = observationsFromSdmx(CPI_CODES, bills('mo'), 'cpi.csv');
    expect(r.series).toHaveLength(1);
    expect(r.series[0]!.name).toBe('ABS:CPI(2.0.0)');
    expect(r.series[0]!.unit).toBeUndefined();
    expect(r.series[0]!.times).toEqual([0, 3, 6, 9]);
  });

  it('reads SDMX-CSV 2 and skips deleted rows', () => {
    const v2 = `STRUCTURE,STRUCTURE_ID,ACTION,FREQ,GEO,TIME_PERIOD,OBS_VALUE,OBS_STATUS
dataflow,ESTAT:PRC_HICP_MIDX(1.0),I,M,AT,2024-01,120.1,
dataflow,ESTAT:PRC_HICP_MIDX(1.0),I,M,DE,2024-01,118.3,
dataflow,ESTAT:PRC_HICP_MIDX(1.0),D,M,DE,2024-02,0,
dataflow,ESTAT:PRC_HICP_MIDX(1.0),I,M,AT,2024-02,120.9,
`;
    const r = observationsFromSdmx(v2, bills('mo'), 'hicp.csv');
    expect(r.series.map((s) => [s.name, s.times])).toEqual([
      ['AT', [0, 1]],
      ['DE', [0]],
    ]);
  });

  it('says which row has a period it cannot read', () => {
    const bad = CPI_CODES.replace('2024-Q1', 'March 2024');
    expect(() => observationsFromSdmx(bad, bills(), 'cpi.csv')).toThrow(ObservationFormatError);
    expect(() => observationsFromSdmx(bad, bills(), 'cpi.csv')).toThrow(/Row 4: “March 2024”/);
  });
});
