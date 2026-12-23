/**
 * "Build from photos" (FR-VAL-011, ADR 0053): the Validate page names the case
 * and the model to build it in, then opens the studio, whose assistant sends
 * the case's photos. Held in memory only, for the one navigation.
 */
let pending: { modelId: string; caseId: string } | null = null;

export function requestPhotoBuild(modelId: string, caseId: string): void {
  pending = { modelId, caseId };
}

/** The case to build in this model, once: taking it clears it. */
export function takePhotoBuild(modelId: string): string | null {
  if (pending?.modelId !== modelId) return null;
  const { caseId } = pending;
  pending = null;
  return caseId;
}
