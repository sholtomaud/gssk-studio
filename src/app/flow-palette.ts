/**
 * The palette's Flows (FR-EDIT-017, issue #29): one button per flow type,
 * drawn in Odum's line style for its kind, to drag onto the canvas (a loose
 * flow) or onto a flow (what it carries); and a small form to add a flow type
 * of the model's own. A custom type is a carrier of the model, edited and
 * removed under the model's Carriers (select nothing).
 */
import { addCarrier, isCurrency, isDti } from '../model/carriers.ts';
import { flowTypes, type FlowType } from '../model/flows.ts';
import { slugify } from '../model/ids.ts';
import { CARRIER_KINDS, type Carrier, type CarrierKind, type StudioModel } from '../model/types.ts';
import { el, svg, toast } from './ui.ts';

export const FLOW_DRAG_TYPE = 'application/x-gssk-flow-type';

const KIND_TITLES: Record<CarrierKind | 'other', string> = {
  energy: 'Energy',
  material: 'Material',
  information: 'Information',
  monetary: 'Money',
  other: 'Other',
};

/** A short arrow in the kind's line style: solid, dashed for money, dotted for information. */
export function flowIcon(kind: CarrierKind | undefined): SVGSVGElement {
  const s = svg('svg', { class: `flow-icon kind-${kind ?? 'unknown'}`, viewBox: '0 0 40 16' });
  s.setAttribute('aria-hidden', 'true');
  s.append(
    svg('path', { class: 'shaft', d: 'M3,8 L31,8' }),
    svg('path', { class: 'head', d: 'M29,3 L37,8 L29,13 Z' })
  );
  return s;
}

export interface FlowPaletteHost {
  model(): StudioModel | null;
  /** Place a loose flow of a type near the viewport centre. */
  use(type: Carrier): void;
  commit(model: StudioModel, label: string): void;
}

export class FlowPalette {
  readonly element: HTMLElement;
  private readonly list: HTMLElement;
  private shown = '';
  private readonly host: FlowPaletteHost;

  constructor(host: FlowPaletteHost) {
    this.host = host;
    this.list = el('div', { class: 'flow-types' });
    this.element = el(
      'section',
      { class: 'flows', 'aria-label': 'Flows' },
      el('h3', { text: 'Flows' }),
      this.list,
      this.addForm()
    );
    this.refresh();
  }

  /** Redraw the list when the model's carriers changed. */
  refresh(): void {
    const types = flowTypes(this.host.model());
    const key = JSON.stringify(types);
    if (key === this.shown) return;
    this.shown = key;
    const groups = new Map<string, FlowType[]>();
    for (const t of types) {
      const k = t.kind ?? 'other';
      groups.set(k, [...(groups.get(k) ?? []), t]);
    }
    this.list.replaceChildren(
      ...[...groups].map(([kind, ts]) =>
        el(
          'div',
          { class: 'flow-group', 'data-kind': kind },
          el('h4', { text: KIND_TITLES[kind as CarrierKind | 'other'] }),
          el('div', { class: 'grid' }, ...ts.map((t) => this.button(t)))
        )
      )
    );
  }

  private button(t: FlowType): HTMLButtonElement {
    const c = t.carrier;
    const label = c._label ?? c.id;
    const unit = c._currency ?? c._dti ?? c.unit;
    const b = el(
      'button',
      {
        type: 'button',
        class: `flow-type${t.custom ? ' custom' : ''}`,
        draggable: 'true',
        'data-flow-type': c.id,
        title: `${label}${unit ? ` (${unit})` : ''}: click or drag onto the canvas for a flow to connect; drop onto a flow to set what it carries.${t.custom ? ' Edit or remove it under Carriers (select nothing).' : ''}`,
        'aria-label': `Add ${label} flow`,
      },
      flowIcon(t.kind),
      el('span', { text: label })
    );
    b.onclick = () => this.host.use(c);
    b.addEventListener('dragstart', (e) => {
      e.dataTransfer?.setData(FLOW_DRAG_TYPE, JSON.stringify(c));
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
    });
    return b;
  }

  /** Add flow type…: a carrier of the model's own, measured in a unit, a currency or a token. */
  private addForm(): HTMLElement {
    const name = el('input', { type: 'text', name: 'flow-type-name', placeholder: 'Bitcoin' });
    const measure = el(
      'select',
      { name: 'flow-type-measure' },
      el('option', { value: 'unit', text: 'UCUM unit' }),
      el('option', { value: 'currency', text: 'ISO 4217 currency' }),
      el('option', { value: 'dti', text: 'ISO 24165 token (DTI)' })
    );
    const code = el('input', {
      type: 'text',
      name: 'flow-type-code',
      placeholder: 'm3, EUR, or a DTI',
      spellcheck: 'false',
    });
    const kind = el(
      'select',
      { name: 'flow-type-kind' },
      el('option', { value: '', text: 'Kind from the unit' }),
      ...CARRIER_KINDS.map((k) => el('option', { value: k, text: KIND_TITLES[k] }))
    );
    const add = el('button', { type: 'submit', class: 'primary', text: 'Add' });
    const form = el(
      'form',
      { class: 'flow-type-form' },
      el('label', {}, 'Name', name),
      el('label', {}, 'Measured in', measure),
      el('label', {}, 'Code', code),
      el('label', {}, 'Kind', kind),
      add
    );
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const m = this.host.model();
      const label = name.value.trim();
      const value = code.value.trim();
      if (!m || !label) {
        toast('Give the flow type a name.');
        return;
      }
      const type: Carrier = { id: slugify(label), _label: label };
      if (measure.value === 'currency') {
        if (!isCurrency(value.toUpperCase())) {
          toast(`“${value}” is not an ISO 4217 currency code.`);
          return;
        }
        type._currency = value.toUpperCase();
      } else if (measure.value === 'dti') {
        if (!isDti(value.toUpperCase())) {
          toast('A DTI has nine characters, digits and capitals.');
          return;
        }
        type._dti = value.toUpperCase();
      } else if (value) type.unit = value;
      if (kind.value) type._kind = kind.value as CarrierKind;
      const { model, id } = addCarrier(m, type);
      this.host.commit(model, `Add flow type ${id}`);
      form.reset();
      details.open = false;
    });
    const details = el(
      'details',
      { class: 'add-flow-type' },
      el('summary', { text: 'Add flow type…' }),
      form
    );
    return details;
  }
}
