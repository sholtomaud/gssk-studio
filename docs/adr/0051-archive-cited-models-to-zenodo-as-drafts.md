# ADR 0051 — Archive models that pass cited criteria to Zenodo, as drafts the person publishes

**Status**: accepted (issue #69). Steps 1 and 2 are built: Zenodo drafts. The Internet Archive is not.
Builds on ADR 0014 (services through a token proxy), ADR 0016 (the egress gate), ADR 0034 (the
capsule) and the model card (issue #65).

## Context

A model worth citing should outlive the app and any one machine, with a DOI. Zenodo issues DOIs,
keeps versions under a concept DOI, and has a REST API and a sandbox (developers.zenodo.org). The
Internet Archive keeps items through S3-style keys. Publishing is not undoable: a published
Zenodo record cannot be deleted. And it publishes data, which may not be the person's to
publish (NFR-PRIV-002).

## Decision

1. **Eligibility** (`src/archive/eligibility.ts`). Only a model whose active acceptance criteria
   each cite a published standard (for example Moriasi et al. 2007 for hydrology) and all pass,
   with no error in its checks (unit and dimension errors block it, ADR 0022), and a complete
   model card: a purpose, a licence, at least one person as an author, and a run of the model as
   it is. A refusal lists every reason in plain words. The archive records which criteria and
   which standards (`notes`). Until acceptance criteria exist (#58) no model is eligible, by
   design.
2. **Zenodo first, as a draft** (`src/archive/zenodo.ts`). Create a deposition (or, for a model
   already archived, `actions/newversion` on its latest version, so the new version shares its
   concept DOI, and replace the copied files), upload the bundle to the deposition's bucket, and
   fill the metadata from the card: title, creators (people, `Family, Given`, with ORCID where
   given), licence, keywords, version, the criteria and standards, the studio as
   `isCompiledBy`, and `prereserve_doi`. Agents who helped are named in the description, not as
   creators. **The app never calls `actions/publish`**: the client refuses any URL that would,
   and any URL outside the Zenodo API base (so a reply cannot redirect an upload). The person
   reviews and publishes on zenodo.org. Uploads are `upload_type: software`, since the model and
   its code run on the kernel.
3. **Privacy check before upload** (`src/archive/privacy.ts`). List every file and, in the
   model, every observed series, every input read from a data source and every reason the
   assistant gave, marking which are data. The person confirms the list; data goes only if they
   include it and have the right to publish it.
4. **The network (step 2).** `https://zenodo.org` and `https://sandbox.zenodo.org` are in
   `ALLOWED_ORIGINS` and so in the build's CSP (`ARCHIVE_ORIGINS`); the assistant's gate still
   refuses them, so only the archive dialog calls Zenodo, through `fetchTransport`, which allows
   those two origins only and sends no cookies. Nothing is called until the person, in the
   dialog, has a model that qualifies, types a Zenodo token, presses Create draft and agrees in
   the consent dialog (ADR 0016) to the whole upload shown in full: every call, every file with
   its size, and the metadata exactly as sent; the token is never shown there. One consent
   covers the upload's calls, since a half-made draft is worse than none, and refusing sends
   nothing. There is no separate Settings switch: the token, typed for each upload, is the
   switch. The token lives only in the dialog's field and is cleared when it closes; it is never
   remembered (stricter than the assistant's keys). The person enters the creators (`Family,
Given` and an ORCID iD) and the licence in the dialog, starting from a capsule's, and chooses
   whether the observed data goes (on by default, listed and marked as data). For a new
   version they give the earlier deposition's ID. The result is a link to the draft on Zenodo
   with its reserved DOI. Zenodo answers its `/api` endpoints with
   `Access-Control-Allow-Origin: *` (zenodo/zenodo#1897, #2246); a preflight with an
   `Authorization` header could not be checked from this environment, so if the browser blocks
   it, the calls move to the token proxy (ADR 0014) without changing the client.
   The model card's criteria now come from the model's active acceptance criteria (#58, ADR
   0037), judged on the card's latest run; a criterion's citation is its provenance `source`
   (the suggested defaults cite Moriasi et al. 2007).
5. **Internet Archive second**: the same bundle as an item through the person's IA S3-style
   keys, under the same rules (eligibility, privacy list, consent, no silent network). Not built.
6. **Tests**: unit tests replay Zenodo replies in the documented shape
   (`tests/fixtures/zenodo/`, synthetic ids and test-prefix DOIs; written from the documentation,
   since CI cannot reach the sandbox), covering a new deposit, a new version, a refusal, a
   redirecting bucket and a malformed reply. An e2e test checks that an ineligible model is
   refused with its reasons and that nothing leaves the origin; another (Zenodo mocked) that an
   accepted model is uploaded as a draft only after consent, with the token only in the
   `Authorization` header, never to `actions/publish`, and without the data when it is left out.

## Consequences

- Nothing is archived by accident: three gates (eligibility, the privacy list, consent per call)
  and a draft the person publishes themselves.
- The archive dialog is also a checklist of what a model needs before it can be archived.
- The CSP now names Zenodo: the sealed privacy test's list changed with it.
- Still to do: the Internet Archive; checking the browser's preflight against the live sandbox.
