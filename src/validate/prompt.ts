/**
 * The message that asks the assistant to build a model from a case's photos
 * (FR-VAL-011, ADR 0054). DOM-free, so its wording is tested.
 */
import { citation, type PhotoCase, type PhotoRole } from './photos.ts';

const SHOWS: Record<PhotoRole, string> = {
  diagram: 'the energy diagram',
  listing: 'the program listing or coefficients',
  plot: 'the plot of results',
  other: 'part of the figure',
};

export function photoBuildPrompt(c: PhotoCase): string {
  const cite = citation(c);
  const images = c.photos.map((p, i) => `- Image ${i + 1}: ${SHOWS[p.role]} (${p.name})`);
  const has = (r: PhotoRole) => c.photos.some((p) => p.role === r);
  return [
    `Build this model from the photos of a published figure: “${c.title}”${cite ? `, from ${cite}` : ''}.`,
    '',
    ...images,
    '',
    'Transcribe the published model as faithfully as you can, so that running it can be compared with the published results:',
    '- Read odum_reference for any symbol you are unsure of, then draw every storage, source, interaction, sink and flow the diagram shows, with its labels. Do not add, merge or tidy away anything the diagram has; say what you could not read.',
    has('listing')
      ? '- Take every coefficient, initial value and time step from the program listing or table, not from your own estimates. In each "why", say where you read it (for example "listing, line 40: K1 = 0.05"). Match each program variable to the symbol it belongs to.'
      : '- There is no program listing, so the numbers must be assumptions: give each a "why" that says so and what in the figure it rests on.',
    has('plot')
      ? '- Use the plot only to set the run length and time span (and time unit, if the axis gives one). Do not tune values to make the curves match: the plot is what the run will be compared with.'
      : '- Set the run length and time step from the listing or the text, if they are given.',
    '- For a whole model, one Energese script with propose_energese is usually best.',
    '- You never produce a result: do not run the model or quote figures from the plot as outcomes. When you have built it, list in a few lines what you transcribed, what you assumed, and anything unclear in the photos.',
  ].join('\n');
}
