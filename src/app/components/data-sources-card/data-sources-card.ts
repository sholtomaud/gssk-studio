/**
 * <data-sources-card>: Settings → Data sources (issue #50, ADR 0040). Each
 * source with its publisher, licence, terms and the origins it calls; a switch
 * to turn it on (all off by default); a search to try it; and the log of every
 * data request made this session.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import {
  dataGate,
  dataSettings,
  isSourceOn,
  onDataChange,
  searchSource,
  setLocalBase,
  setSourceOn,
  SOURCES,
} from '../../data-state.ts';
import { DataEgressRefused } from '../../../data/egress.ts';
import type { SourceDescriptor } from '../../../data/types.ts';
import { el } from '../../ui.ts';
import template from './data-sources-card.html?raw';
import style from './data-sources-card.css?raw';

export class DataSourcesCard extends BaseComponent {
  private stop: (() => void) | null = null;

  constructor() {
    super(template, style);
  }

  override init(): void {
    this.renderSources();
    this.renderLog();
    this.stop = onDataChange(() => this.renderLog());
  }

  override destroy(): void {
    this.stop?.();
    this.stop = null;
  }

  private say(text: string, kind: 'good' | 'bad' | '' = ''): void {
    const msg = this.$('.data-msg');
    msg.textContent = text;
    msg.className = `data-msg ${kind}`;
  }

  private renderSources(): void {
    this.$('ul.sources').replaceChildren(...SOURCES.map((s) => this.sourceItem(s)));
  }

  private sourceItem(s: SourceDescriptor): HTMLLIElement {
    const on = el('input', { type: 'checkbox', 'aria-label': `Use ${s.name}` });
    on.checked = isSourceOn(s.id);
    const licence = s.licence.url
      ? el('a', { href: s.licence.url, target: '_blank', rel: 'noopener', text: s.licence.name })
      : s.licence.name;
    const details = el(
      'dl',
      {},
      el('dt', { text: 'Publisher' }),
      el('dd', { text: s.publisher }),
      el('dt', { text: 'Licence' }),
      el('dd', {}, licence, ` — ${s.licence.attribution}`),
      el('dt', { text: 'Terms' }),
      el('dd', { text: s.terms }),
      el('dt', { text: 'Calls' }),
      el('dd', { class: 'origins', text: s.origins.join(', ') }),
      el('dt', { text: 'Key' }),
      el('dd', { text: s.needsKey ? 'Needs an API key' : 'No key needed' }),
      el('dt', { text: 'Offers' }),
      el('dd', { text: s.quantities.map((q) => `${q.name} (${q.unit})`).join('; ') })
    );
    const live = el('div', { class: 'live' });
    const item = el(
      'li',
      { class: 'source', 'data-source': s.id },
      el(
        'div',
        { class: 'head' },
        el('h3', { text: s.name }),
        el('label', { class: 'switch' }, on, ' On')
      ),
      el('p', { text: s.about }),
      details,
      live
    );
    const renderLive = () => {
      live.hidden = !on.checked;
      if (!on.checked) return void live.replaceChildren();
      const results = el('ul', { class: 'results', 'aria-label': `${s.name} results` });
      const query = el('input', { name: 'q', type: 'search', autocomplete: 'off' });
      const form = el(
        'form',
        { 'aria-label': `Search ${s.name}` },
        el('label', { class: 'field' }, 'Search for a site or series', query),
        el('button', { type: 'submit', text: 'Search' })
      );
      form.onsubmit = (e) => {
        e.preventDefault();
        this.say('');
        searchSource(s, query.value.trim())
          .then((sites) => {
            results.replaceChildren(
              ...sites.slice(0, 50).map((x) => el('li', { text: `${x.name} (${x.id})` }))
            );
            this.say(`${sites.length} found in ${s.name}.`, 'good');
          })
          .catch((err: unknown) =>
            this.say(
              err instanceof DataEgressRefused
                ? err.message
                : `${s.name}: ${err instanceof Error ? err.message : String(err)}`,
              err instanceof DataEgressRefused ? '' : 'bad'
            )
          );
      };
      const parts: Node[] = [];
      if (s.id === 'local-server') {
        const addr = el('input', { name: 'base', type: 'url', spellcheck: 'false' });
        addr.value = dataSettings().localBase;
        addr.onchange = () => setLocalBase(addr.value);
        parts.push(
          el(
            'div',
            { class: 'fields' },
            el('label', { class: 'field' }, 'Address on this computer', addr)
          )
        );
      }
      live.replaceChildren(...parts, form, results);
    };
    on.onchange = () => {
      setSourceOn(s.id, on.checked);
      this.say(on.checked ? `${s.name} is on. Each request asks you first.` : `${s.name} is off.`);
      renderLive();
    };
    renderLive();
    return item;
  }

  private renderLog(): void {
    const log = dataGate().log;
    this.$('table.data-calls tbody').replaceChildren(
      ...(log.length
        ? [...log]
            .reverse()
            .map((c) =>
              el(
                'tr',
                {},
                el('td', { text: new Date(c.at).toLocaleTimeString() }),
                el('td', { text: c.source }),
                el('td', { text: c.purpose }),
                el('td', {}, el('code', { text: c.url })),
                el('td', { class: 'num', text: String(c.bytes) }),
                el('td', { text: String(c.status) }),
                el('td', {}, el('code', { text: c.responseSha256.slice(0, 16) }))
              )
            )
        : [el('tr', {}, el('td', { colspan: '7', text: 'None yet.' }))])
    );
    this.$('details.data-log summary').textContent = `Data requests this session (${log.length})`;
  }
}

define('data-sources-card', DataSourcesCard);
