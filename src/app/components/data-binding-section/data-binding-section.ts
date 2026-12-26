/**
 * <data-binding-section>: a symbol's or flow's live data in the inspector
 * (issue #52, ADR 0040). It lists the series bound to it, with Refresh and
 * Remove, and binds a new one: pick a source (one turned on in Settings),
 * search for a site, pick a variable, a role, a range and a step, and any
 * transform. Binding fetches through the data gate, so the person approves
 * the request, and the values set are marked as data. The model is changed
 * only through `onEdit`, as every inspector edit is.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import {
  applySeries,
  bindingsOf,
  removeBinding,
  rolesFor,
  setBinding,
} from '../../../data/bindings.ts';
import { DataEgressRefused } from '../../../data/egress.ts';
import { sourceById } from '../../../data/registry.ts';
import { STEPS, type Site, type Variable } from '../../../data/types.ts';
import { uniqueId } from '../../../model/ids.ts';
import {
  GAP_FILLS,
  type BindingRole,
  type DataBinding,
  type StudioModel,
} from '../../../model/types.ts';
import {
  fetchSeries,
  isSourceOn,
  searchSource,
  sourceVariables,
  SOURCES,
} from '../../data-state.ts';
import { el } from '../../ui.ts';
import style from './data-binding-section.css?raw';

const ROLE_LABEL: Record<BindingRole, string> = {
  observation: 'As observation (for fitting)',
  forcing: 'As forcing (drives it)',
  initial: 'As initial value',
};

const DAY = 86_400_000;
const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);
const parseDay = (s: string) => (s ? Date.parse(`${s}T00:00:00Z`) : Number.NaN);

export class DataBindingSection extends BaseComponent {
  private model: StudioModel | null = null;
  private target = '';
  private onEdit: (m: StudioModel, label: string) => void = () => undefined;
  private section!: HTMLElement;

  constructor() {
    super('', style);
  }

  /** Set what it shows and how it edits; renders at once. */
  configure(
    model: StudioModel,
    target: string,
    onEdit: (m: StudioModel, label: string) => void
  ): void {
    this.model = model;
    this.target = target;
    this.onEdit = onEdit;
    this.render();
  }

  override init(): void {
    if (!this.section) {
      this.section = el('section', { class: 'data-binding', 'aria-labelledby': 'data-h' });
      this.append(this.section);
    }
    this.render();
  }

  private say(text: string, kind: 'good' | 'bad' | '' = ''): void {
    const msg = this.section.querySelector<HTMLElement>('.msg');
    if (!msg) return;
    msg.textContent = text;
    msg.className = `msg ${kind}`;
  }

  private fail(err: unknown): void {
    const refused = err instanceof DataEgressRefused;
    this.say(err instanceof Error ? err.message : String(err), refused ? '' : 'bad');
  }

  private render(): void {
    if (!this.section || !this.model) return;
    const m = this.model;
    const bound = bindingsOf(m, this.target);
    const heading = el('h3', { id: 'data-h', text: 'Live data' });
    if (bound.length) heading.append(el('span', { class: 'badge', text: 'bound' }));
    this.section.replaceChildren(
      heading,
      ...(bound.length ? [this.list(bound)] : []),
      this.bindForm(m),
      el('p', { class: 'msg', role: 'status', 'aria-live': 'polite' })
    );
  }

  private list(bound: DataBinding[]): HTMLElement {
    return el(
      'ul',
      { class: 'bindings', 'aria-label': 'Bound series' },
      ...bound.map((b) => {
        const src = sourceById(b.source);
        const refresh = el('button', { type: 'button', text: 'Refresh' });
        const remove = el('button', { type: 'button', class: 'danger', text: 'Remove' });
        refresh.onclick = () => void this.fetchInto(b, true);
        remove.onclick = () => {
          if (this.model) this.onEdit(removeBinding(this.model, b.id), 'Remove data binding');
        };
        const fetched = b.fetched
          ? `${b.fetched.points} points, fetched ${new Date(b.fetched.at).toLocaleString()} (SHA-256 ${b.fetched.sha256.slice(0, 12)}…)`
          : 'Not fetched yet';
        return el(
          'li',
          { 'data-binding': b.id },
          el('span', {
            class: 'name',
            text: `${b.siteName ?? b.site}: ${b.variableName ?? b.variable}`,
          }),
          el('span', {
            class: 'meta',
            text: `${ROLE_LABEL[b.role]} · ${src?.name ?? b.source} · ${isoDay(b.from)} to ${isoDay(b.to)}, ${b.step}`,
          }),
          el('span', { class: 'meta', text: fetched }),
          ...(src ? [el('span', { class: 'meta', text: src.licence.attribution })] : []),
          el('div', { class: 'actions' }, refresh, remove)
        );
      })
    );
  }

  /** Fetch a binding's series (through the gate) and set what it binds. */
  private async fetchInto(b: DataBinding, fresh: boolean): Promise<void> {
    const src = sourceById(b.source);
    if (!src || !this.model) return;
    this.say(`Fetching ${b.variableName ?? b.variable}…`);
    try {
      const s = await fetchSeries(
        src,
        { site: b.site, variable: b.variable, from: b.from, to: b.to, step: b.step },
        fresh
      );
      const next = applySeries(this.model, b.id, s, new Date().toISOString());
      this.onEdit(next, fresh ? 'Refresh bound data' : 'Bind data');
    } catch (err) {
      this.fail(err);
    }
  }

  private bindForm(m: StudioModel): HTMLElement {
    const on = SOURCES.filter((s) => isSourceOn(s.id));
    const roles = rolesFor(m, this.target);
    const details = el(
      'details',
      { class: 'bind' },
      el('summary', { text: 'Bind to a data source…' })
    );
    if (!on.length) {
      details.append(
        el(
          'p',
          { class: 'hint' },
          'No data source is on. Turn one on in ',
          el('a', { href: 'settings', 'data-link': '', text: 'Settings → Data sources' }),
          '.'
        )
      );
      return details;
    }
    const source = el('select', { name: 'source' });
    for (const s of on) source.append(el('option', { value: s.id, text: s.name }));
    const query = el('input', { name: 'query', type: 'search', autocomplete: 'off' });
    const search = el('button', { type: 'button', text: 'Search' });
    const site = el('select', { name: 'site', disabled: '' });
    const variable = el('select', { name: 'variable', disabled: '' });
    const role = el('select', { name: 'role' });
    for (const r of roles) role.append(el('option', { value: r, text: ROLE_LABEL[r] }));
    const now = Date.now();
    const from = el('input', { name: 'from', type: 'date', value: isoDay(now - 30 * DAY) });
    const to = el('input', { name: 'to', type: 'date', value: isoDay(now) });
    const step = el('select', { name: 'step' });
    for (const s of STEPS) step.append(el('option', { value: s, text: s }));
    step.value = 'day';
    const unit = el('input', {
      name: 'unit',
      type: 'text',
      placeholder: 'as fetched',
      spellcheck: 'false',
    });
    const scale = el('input', { name: 'scale', type: 'number', step: 'any', placeholder: '1' });
    const offset = el('input', { name: 'offset', type: 'number', step: 'any', placeholder: '0' });
    const fill = el('select', { name: 'fill' });
    fill.append(el('option', { value: '', text: 'Default' }));
    for (const f of GAP_FILLS) fill.append(el('option', { value: f, text: f }));
    const bind = el('button', {
      type: 'submit',
      class: 'primary',
      text: 'Bind and fetch',
      disabled: '',
    });
    let sites: Site[] = [];
    let vars: Variable[] = [];

    search.onclick = () => {
      const src = sourceById(source.value);
      if (!src) return;
      this.say(`Searching ${src.name}…`);
      searchSource(src, query.value.trim())
        .then((found) => {
          sites = found;
          site.replaceChildren(
            ...found
              .slice(0, 100)
              .map((x) => el('option', { value: x.id, text: `${x.name} (${x.id})` }))
          );
          site.toggleAttribute('disabled', !found.length);
          this.say(found.length ? `${found.length} found.` : 'Nothing found.');
          if (found.length) site.dispatchEvent(new Event('change'));
        })
        .catch((e: unknown) => this.fail(e));
    };
    site.onchange = () => {
      const src = sourceById(source.value);
      if (!src || !site.value) return;
      sourceVariables(src, site.value)
        .then((found) => {
          vars = found;
          variable.replaceChildren(
            ...found.map((v) => el('option', { value: v.id, text: `${v.name} (${v.unit})` }))
          );
          variable.toggleAttribute('disabled', !found.length);
          bind.toggleAttribute('disabled', !found.length);
          if (!found.length) this.say('That site offers no series this studio can read.');
        })
        .catch((e: unknown) => this.fail(e));
    };
    source.onchange = () => {
      site.replaceChildren();
      variable.replaceChildren();
      site.setAttribute('disabled', '');
      variable.setAttribute('disabled', '');
      bind.setAttribute('disabled', '');
    };

    const form = el(
      'form',
      { 'aria-label': 'Bind to a data source' },
      el('label', { class: 'field' }, 'Source', source),
      el('div', { class: 'row' }, el('label', { class: 'field' }, 'Find a site', query), search),
      el('label', { class: 'field' }, 'Site', site),
      el('label', { class: 'field' }, 'Series', variable),
      el('label', { class: 'field' }, 'Use it', role),
      el(
        'div',
        { class: 'row2' },
        el('label', { class: 'field' }, 'From (t start)', from),
        el('label', { class: 'field' }, 'To', to)
      ),
      el('label', { class: 'field' }, 'Step', step),
      el(
        'details',
        {},
        el('summary', { text: 'Transform' }),
        el('label', { class: 'field' }, 'Convert to unit', unit),
        el(
          'div',
          { class: 'row2' },
          el('label', { class: 'field' }, 'Scale', scale),
          el('label', { class: 'field' }, 'Offset', offset)
        ),
        el('label', { class: 'field' }, 'Fill gaps', fill)
      ),
      el('div', { class: 'actions' }, bind)
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      const cur = this.model;
      if (!cur) return;
      const s = sites.find((x) => x.id === site.value);
      const v = vars.find((x) => x.id === variable.value);
      if (!s || !v) return;
      const t: NonNullable<DataBinding['transform']> = {};
      if (unit.value.trim()) t.unit = unit.value.trim();
      if (scale.value !== '' && Number.isFinite(Number(scale.value))) t.scale = Number(scale.value);
      if (offset.value !== '' && Number.isFinite(Number(offset.value)))
        t.offset = Number(offset.value);
      if (fill.value) t.fill = fill.value as NonNullable<DataBinding['transform']>['fill'];
      const taken = new Set((cur._bindings ?? []).map((b) => b.id));
      const b: DataBinding = {
        id: uniqueId('bind', taken),
        target: this.target,
        role: role.value as BindingRole,
        source: source.value,
        site: s.id,
        siteName: s.name,
        variable: v.id,
        variableName: v.name,
        from: parseDay(from.value),
        to: parseDay(to.value),
        step: step.value as DataBinding['step'],
        by: 'user',
        ...(Object.keys(t).length ? { transform: t } : {}),
      };
      let next: StudioModel;
      try {
        next = setBinding(cur, b);
      } catch (err) {
        return this.fail(err);
      }
      // Fetch first, so a refused or failed fetch leaves the model as it was.
      const src = sourceById(b.source)!;
      this.say(`Fetching ${v.name}…`);
      fetchSeries(src, { site: b.site, variable: b.variable, from: b.from, to: b.to, step: b.step })
        .then((series) =>
          this.onEdit(applySeries(next, b.id, series, new Date().toISOString()), 'Bind data')
        )
        .catch((err: unknown) => this.fail(err));
    };
    details.append(form);
    return details;
  }
}

define('data-binding-section', DataBindingSection);
