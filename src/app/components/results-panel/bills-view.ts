/**
 * The results panel's Bills view (issue #80, FR-BIL-001): for each billed
 * transaction and billing period, the forecast usage and amount with a band,
 * and the actual bill once entered, with the difference and whether it falls
 * in the band. Each row exports a report of the tariff lines and where every
 * number comes from (NFR-HON-001). Bills are entered by hand or from a CSV
 * file and stay with the model on this device (NFR-PRIV-002).
 */
import { billedTransactions } from '../../../model/billing.ts';
import {
  addBills,
  forecastBills,
  parseBillsCsv,
  removeBill,
  type BillForecast,
} from '../../../model/bills.ts';
import type { StudioModel } from '../../../model/types.ts';
import type { RunResult } from '../../../sim/run.ts';
import { downloadText, el, formatNumber, toast } from '../../ui.ts';

export type BillEdit = (model: StudioModel, label: string) => void;

const money = (v: number, c: string) => `${formatNumber(Number(v.toFixed(2)))}${c ? ` ${c}` : ''}`;

/** A bill report as a standalone HTML document, built with DOM APIs, never from strings. */
export function billReport(f: BillForecast, m: StudioModel): string {
  const doc = document.implementation.createHTMLDocument(
    `Bill report: ${f.company}, ${formatNumber(f.start)}–${formatNumber(f.end)}`
  );
  const style = doc.createElement('style');
  style.textContent =
    'body{font:14px system-ui,sans-serif;max-width:46em;margin:2em auto;padding:0 1em}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ccc;padding:4px 8px;text-align:left}td.num{text-align:right;font-variant-numeric:tabular-nums}';
  doc.head.append(style);
  const add = <K extends keyof HTMLElementTagNameMap>(
    parent: HTMLElement,
    tag: K,
    text?: string
  ) => {
    const e = doc.createElement(tag);
    if (text !== undefined) e.textContent = text;
    parent.append(e);
    return e;
  };
  const b = doc.body;
  add(b, 'h1', `Bill from ${f.company}`);
  add(
    b,
    'p',
    `${m.metadata.name}: billing period ${formatNumber(f.start)} to ${formatNumber(f.end)}${m.metadata._time_unit ? ` (${m.metadata._time_unit})` : ''}, tariff “${f.tariff}”.`
  );
  const table = add(b, 'table');
  const row = (label: string, value: string, head = false) => {
    const tr = add(table, 'tr');
    add(tr, head ? 'th' : 'td', label);
    const td = add(tr, head ? 'th' : 'td', value);
    td.className = 'num';
  };
  row('Forecast', 'Amount', true);
  row(`Usage over the period`, `${formatNumber(f.usage)} ${f.usageUnit}`);
  for (const l of f.lines) row(l.label, money(l.amount, f.currency));
  row('Forecast amount', money(f.amount, f.currency));
  row('Band', `${money(f.band.lo, f.currency)} to ${money(f.band.hi, f.currency)}`);
  if (f.actual) {
    row('Actual amount', money(f.actual.amount, f.currency));
    if (f.actual.usage !== undefined)
      row('Actual usage', `${formatNumber(f.actual.usage)} ${f.usageUnit}`);
    row('Difference (actual − forecast)', money(f.diff ?? 0, f.currency));
    row(
      'Within the band',
      f.inBand ? 'yes' : 'no: worth checking (a leak, a meter or a billing error)'
    );
  }
  add(b, 'h2', 'Where each number comes from');
  const ul = add(b, 'ul');
  for (const p of f.provenance) add(ul, 'li', p);
  add(b, 'p', 'Made by GSSK Studio. Print this page to save it as PDF.');
  return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
}

export function billsView(
  model: StudioModel | null,
  r: RunResult,
  state: { uncertainty: number },
  edit: BillEdit,
  rerender: () => void
): HTMLElement {
  const root = el('div', { class: 'bills table-wrap' });
  if (!model) return root;
  const billed = billedTransactions(model);
  if (billed.length === 0) {
    root.append(
      el('p', {
        class: 'fit-note',
        text: 'No billed transactions. Set a transaction’s Payment to Billed in its flow’s inspector, and attach a tariff to the seller.',
      })
    );
    return root;
  }
  const band = el('input', {
    type: 'number',
    name: 'bill-band',
    min: '0',
    max: '100',
    step: '1',
    value: String(state.uncertainty * 100),
  });
  band.onchange = () => {
    if (Number.isFinite(band.valueAsNumber) && band.valueAsNumber >= 0) {
      state.uncertainty = band.valueAsNumber / 100;
      rerender();
    }
  };
  root.append(
    el(
      'div',
      { class: 'metric-form' },
      el('label', {}, 'Band: usage ± ', band, ' %'),
      el('span', {
        class: 'hint',
        text: 'A stated assumption, not a forecast distribution (until #64).',
      })
    )
  );
  const forecasts = forecastBills(model, r, { uncertainty: state.uncertainty });
  const head = el(
    'tr',
    {},
    ...[
      'Company',
      'Period',
      'Usage',
      'Forecast',
      'Band',
      'Actual usage',
      'Actual',
      'Difference',
      'In band',
      '',
    ].map((h) => el('th', { text: h }))
  );
  const rows = forecasts.map((f) => {
    const report = el('button', { type: 'button', text: 'Report' });
    report.onclick = () =>
      downloadText(`bill-${f.flow}-${f.end}.html`, billReport(f, model), 'text/html');
    const cells = [
      el('td', { text: f.company }),
      el('td', { text: `${formatNumber(f.start)}–${formatNumber(f.end)}` }),
      el('td', { class: 'num', text: `${formatNumber(f.usage)} ${f.usageUnit}` }),
      el('td', {
        class: 'num',
        text: money(f.amount, f.currency),
        title: f.lines.map((l) => `${l.label}: ${money(l.amount, f.currency)}`).join('\n'),
      }),
      el('td', { class: 'num', text: `${money(f.band.lo, '')}–${money(f.band.hi, '')}` }),
      el('td', {
        class: 'num',
        text: f.actual?.usage !== undefined ? `${formatNumber(f.actual.usage)} ${f.usageUnit}` : '',
      }),
      el('td', { class: 'num', text: f.actual ? money(f.actual.amount, f.currency) : '' }),
      el('td', { class: 'num', text: f.diff !== undefined ? money(f.diff, f.currency) : '' }),
      el('td', {
        class: f.actual && !f.inBand ? 'flag' : '',
        text: f.actual ? (f.inBand ? 'yes' : '⚠ outside') : '',
      }),
    ];
    const actions = el('td', {}, report);
    if (f.actual) {
      const del = el('button', { type: 'button', text: 'Remove bill' });
      const id = f.actual.id;
      del.onclick = () => edit(removeBill(model, id), 'Remove bill');
      actions.append(del);
    }
    return el(
      'tr',
      {
        'data-bill': `${f.flow}:${f.end}`,
        ...(f.actual && !f.inBand ? { 'data-flag': 'outside' } : {}),
      },
      ...cells,
      actions
    );
  });
  root.append(
    el('table', { class: 'fit bills-table' }, el('thead', {}, head), el('tbody', {}, ...rows))
  );
  root.append(
    entryForm(
      model,
      billed.map((b) => b.money.id),
      edit
    )
  );
  root.append(
    el('p', {
      class: 'fit-note',
      text: 'Forecast usage is what each billed flow moved in this run over the period; the amount is that usage at the seller’s tariff, block by block, plus the fixed charge, computed by the studio. Meter readings on entered bills become an observation of the flow, so Fit and Calibrate use them. Bills stay in this model on this device.',
    })
  );
  return root;
}

function entryForm(model: StudioModel, flows: string[], edit: BillEdit): HTMLElement {
  const flow = el('select', { name: 'bill-flow' });
  for (const f of flows) flow.append(el('option', { value: f, text: f }));
  const num = (name: string) => el('input', { type: 'number', step: 'any', name });
  const at = num('bill-at');
  const amount = num('bill-amount');
  const usage = num('bill-usage');
  const add = el('button', { type: 'button', class: 'calibrate', text: 'Add bill' });
  add.onclick = () => {
    if (!Number.isFinite(at.valueAsNumber) || !Number.isFinite(amount.valueAsNumber)) {
      toast('A bill needs its billing date (model time) and amount.');
      return;
    }
    edit(
      addBills(model, [
        {
          flow: flow.value,
          at: at.valueAsNumber,
          amount: amount.valueAsNumber,
          ...(Number.isFinite(usage.valueAsNumber) ? { usage: usage.valueAsNumber } : {}),
          source: 'typed',
        },
      ]),
      'Add bill'
    );
  };
  const file = el('input', { type: 'file', accept: '.csv,text/csv', name: 'bill-csv' });
  file.onchange = async () => {
    const f = file.files?.[0];
    if (!f) return;
    const { rows, problems } = parseBillsCsv(await f.text());
    if (problems.length) toast(problems.join(' '));
    if (rows.length)
      edit(
        addBills(
          model,
          rows.map((x) => ({ flow: flow.value, ...x, source: f.name }))
        ),
        `Import ${rows.length} bill${rows.length === 1 ? '' : 's'}`
      );
  };
  return el(
    'form',
    { class: 'metric-form', 'aria-label': 'Enter a bill' },
    el('label', {}, 'Bill for ', flow),
    el('label', {}, 'Billed at ', at),
    el('label', {}, 'Amount ', amount),
    el('label', {}, 'Usage ', usage),
    add,
    el('label', {}, 'or import CSV (at, amount, usage) ', file)
  );
}
