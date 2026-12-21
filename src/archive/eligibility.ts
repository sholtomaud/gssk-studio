/**
 * Which models may be archived (issue #69, ADR 0035): only one whose active
 * acceptance criteria each cite a published standard and all pass, with no
 * error that blocks fitting (unit and dimension errors, ADR 0022), and a
 * complete model card. Pure: the reasons are shown to the person as they are.
 */
import type { ModelCard } from '../card/card.ts';
import type { Issue } from '../model/validate.ts';

export interface Eligibility {
  eligible: boolean;
  /** Why not, one plain sentence each; empty when eligible. */
  reasons: string[];
  /** The criteria and standards the archive will record (from the card). */
  standards: { criterion: string; citation: string }[];
}

export function archiveEligibility(card: ModelCard, issues: readonly Issue[]): Eligibility {
  const reasons: string[] = [];
  if (!card.criteria.length) {
    reasons.push(
      'The model has no acceptance criteria (issue #58): set at least one, citing a published standard.'
    );
  }
  for (const c of card.criteria) {
    if (!c.citation?.trim())
      reasons.push(`Criterion “${c.statement}” cites no published standard.`);
    if (c.result !== 'pass') {
      reasons.push(
        c.result === 'fail'
          ? `Criterion “${c.statement}” fails.`
          : `Criterion “${c.statement}” has not been checked against a run.`
      );
    }
  }
  const errors = issues.filter((i) => i.severity === 'error');
  if (errors.length) {
    reasons.push(
      `The model has ${errors.length} error(s) in its checks, such as: ${errors[0]!.message}`
    );
  }
  if (!card.purpose) reasons.push('The model card has no purpose: write the model’s description.');
  if (!card.licence) reasons.push('The model card has no licence.');
  if (!card.authors.some((a) => a.kind === 'person')) {
    reasons.push('The model card names no person as an author.');
  }
  if (!card.runs.length) reasons.push('There is no run of the model as it is now: run it first.');
  return {
    eligible: reasons.length === 0,
    reasons,
    standards: card.criteria
      .filter((c) => c.citation)
      .map((c) => ({ criterion: c.statement, citation: c.citation! })),
  };
}
