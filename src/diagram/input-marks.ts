/**
 * The small marks that say where a symbol's numbers come from (#73): drawn
 * the same on the canvas, in the inspector and in the model's inputs table,
 * and never colour alone (NFR-A11Y-001): each is its own shape, with a
 * tooltip and a line of text beside it. A fixed value has none.
 *
 * Static markup in a 16 × 16 box, drawn in `currentColor` with its own paint
 * on each shape (FR-EDIT-009), never built from data.
 */
import type { InputKind } from '../model/input-origin.ts';

const LINE =
  'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';

export const INPUT_MARK_SVG: Readonly<Record<Exclude<InputKind, 'fixed'>, string>> = {
  // A wave: the ∿ forced symbols have always shown, drawn rather than typed.
  forcing: `<path d="M1.5,8 C3.5,2.5 6,2.5 8,8 S12.5,13.5 14.5,8" ${LINE} />`,
  // A small table: rows of measured values. This is the badge a bound symbol shows (#52).
  data: `<rect x="2" y="2.5" width="12" height="11" rx="1.5" ${LINE} /><line x1="2" y1="6.5" x2="14" y2="6.5" ${LINE} /><line x1="2" y1="10" x2="14" y2="10" ${LINE} /><line x1="7" y1="2.5" x2="7" y2="13.5" ${LINE} />`,
  // A target: fitted to observations.
  calibrated: `<circle cx="8" cy="8" r="6" ${LINE} /><circle cx="8" cy="8" r="2.5" ${LINE} /><circle cx="8" cy="8" r="0.8" fill="currentColor" stroke="none" />`,
  // A dashed wave: a made-up example pattern, not a measurement.
  example: `<path d="M1.5,8 C3.5,2.5 6,2.5 8,8 S12.5,13.5 14.5,8" ${LINE} stroke-dasharray="2 2" /><circle cx="14" cy="2.5" r="1.4" fill="currentColor" stroke="none" />`,
};

/** A standalone <svg> of a mark, for the inspector and the inputs table. */
export function inputMarkSvg(kind: InputKind): string {
  if (kind === 'fixed') return '';
  return `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">${INPUT_MARK_SVG[kind]}</svg>`;
}
