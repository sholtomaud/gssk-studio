/**
 * The group inspector's Data roll-up section (issue #54, ADR 0040): roll the
 * observations of the symbols inside a group up into one series for the
 * group, by a rule and weights, and check it against a series of the macro
 * level. Packed, the group shows its combined series; unpacked, its members'.
 * Edits go through `emit`, as every inspector edit does.
 */
import {
  defaultRule,
  removeRollup,
  rolledUp,
  rollupMembers,
  rollupsOf,
  setRollup,
} from '../data/rollup.ts';
import { findGroup } from '../model/groups.ts';
import { uniqueId } from '../model/ids.ts';
import { ROLLUP_RULES, type Rollup, type RollupRule, type StudioModel } from '../model/types.ts';
import { el } from './ui.ts';

const RULE_LABEL: Record<RollupRule, string> = {
  sum: 'Sum (flows into one storage)',
  mean: 'Mean',
  weighted: 'Weighted mean (areas)',
  max: 'Maximum',
  min: 'Minimum',
};

const fmt = (x: number) => (Number.isFinite(x) ? +x.toPrecision(4) : '—');

export function rollupSection(
  m: StudioModel,
  groupId: string,
  emit: (next: StudioModel, label: string) => void
): HTMLElement {
  const g = findGroup(m, groupId);
  const section = el('section', { class: 'rollups', 'aria-labelledby': 'rollup-h' });
  if (!g) return section;
  const msg = el('p', { class: 'hint msg', role: 'status', 'aria-live': 'polite' });
  const byId = new Map((m._observations ?? []).map((o) => [o.id, o]));
  const items = rollupsOf(m, groupId).map((r) => {
    const li = el('li', { 'data-rollup': r.id });
    const remove = el('button', { type: 'button', class: 'danger', text: 'Remove' });
    remove.onclick = () => emit(removeRollup(m, r.id), `Remove roll-up of ${g.label}`);
    try {
      const { combined, check } = rolledUp(m, r.id);
      const weights = combined.weights
        ? ` · weights ${Object.entries(combined.weights)
            .map(([k, w]) => `${byId.get(k)?.name ?? k} ${w}`)
            .join(', ')}`
        : '';
      li.append(
        el('strong', { text: `${RULE_LABEL[r.rule]} of ${combined.members.length} series` })
      );
      if (g.collapsed) {
        const filled = Object.entries(combined.filled).filter(([, n]) => n > 0);
        li.append(
          el('span', {
            class: 'combined',
            text: `Combined: ${combined.times.length} points in ${combined.unit}, t ${fmt(combined.times[0]!)} to ${fmt(combined.times.at(-1)!)}${weights}`,
          }),
          el('span', {
            class: 'hint',
            text: filled.length
              ? `Joined to a common time: ${filled.map(([k, n]) => `${byId.get(k)?.name ?? k} ${n} point${n === 1 ? '' : 's'}`).join(', ')}.`
              : 'Every member had a value at every time.',
          })
        );
      } else
        li.append(
          el(
            'ul',
            { class: 'members', 'aria-label': 'Members' },
            ...combined.members.map((k) => {
              const o = byId.get(k)!;
              return el('li', { text: `${o.name}: ${o.times.length} points in ${o.unit ?? '?'}` });
            })
          )
        );
      if (check)
        li.append(
          el('span', {
            class: 'check',
            text: `Against ${byId.get(r.aggregate!)?.name ?? r.aggregate}: bias ${fmt(check.bias)} ${check.unit}, RMSE ${fmt(check.rmse)} ${check.unit} over ${check.points} points.`,
          })
        );
    } catch (err) {
      li.append(
        el('span', { class: 'bad', text: err instanceof Error ? err.message : String(err) })
      );
    }
    li.append(el('div', { class: 'actions' }, remove));
    return li;
  });

  const candidates = rollupMembers(m, groupId);
  const form = el('form', { 'aria-label': `Roll up data in ${g.label}` });
  if (!candidates.length) {
    form.append(
      el('p', {
        class: 'hint',
        text: 'No symbol inside has observations yet. Bind them to data (Live data) or import observations first.',
      })
    );
  } else {
    const rows = candidates.map((o) => {
      const box = el('input', { type: 'checkbox', name: 'member', value: o.id, checked: '' });
      const weight = el('input', {
        type: 'number',
        step: 'any',
        min: '0',
        name: `weight-${o.id}`,
        'aria-label': `Weight of ${o.name}`,
        value: '1',
      });
      return {
        o,
        box,
        weight,
        row: el(
          'div',
          { class: 'row' },
          el('label', {}, box, ` ${o.name} (${o.unit ?? '?'})`),
          weight
        ),
      };
    });
    const rule = el('select', { name: 'rule' });
    for (const r of ROLLUP_RULES) rule.append(el('option', { value: r, text: RULE_LABEL[r] }));
    rule.value = defaultRule(candidates[0]!.unit ?? '1');
    const macro = el('select', { name: 'aggregate' });
    macro.append(el('option', { value: '', text: '— none —' }));
    for (const o of m._observations ?? [])
      macro.append(el('option', { value: o.id, text: o.name }));
    const add = el('button', { type: 'submit', class: 'primary', text: 'Roll up' });
    form.append(
      el('p', { class: 'hint', text: 'Members (weights count only for a weighted mean):' }),
      ...rows.map((x) => x.row),
      el('label', { class: 'field' }, 'Combine by', rule),
      el('label', { class: 'field' }, 'Check against a series of the whole group', macro),
      el('div', { class: 'actions' }, add)
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      const chosen = rows.filter((x) => x.box.checked);
      const taken = new Set((m._rollups ?? []).map((r) => r.id));
      const r: Rollup = {
        id: uniqueId(`${groupId}-rollup`, taken),
        group: groupId,
        rule: rule.value as RollupRule,
        members: chosen.map((x) => x.o.id),
        ...(rule.value === 'weighted'
          ? { weights: Object.fromEntries(chosen.map((x) => [x.o.id, Number(x.weight.value)])) }
          : {}),
        ...(macro.value ? { aggregate: macro.value } : {}),
      };
      try {
        const next = setRollup(m, r);
        rolledUp(next, r.id);
        emit(next, `Roll up data in ${g.label}`);
      } catch (err) {
        msg.textContent = err instanceof Error ? err.message : String(err);
      }
    };
  }
  section.append(
    el('h3', { id: 'rollup-h', text: 'Data roll-up' }),
    ...(items.length
      ? [el('ul', { class: 'rollup-list', 'aria-label': 'Roll-ups' }, ...items)]
      : []),
    el(
      'details',
      { open: items.length ? undefined : '' },
      el('summary', { text: 'Roll up members’ data…' }),
      form
    ),
    msg
  );
  return section;
}
