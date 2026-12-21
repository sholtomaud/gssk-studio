# ADR 0035 — Archive models that pass cited criteria to Zenodo, as drafts the person publishes

**Status**: proposed (issue #69). Step 1 is built; step 2 (the network) waits for review.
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
4. **The network (step 2, not built here).** Each call goes through the egress gate (ADR 0016):
   the person sees and approves it, and it is logged. The token is kept like the assistant's keys
   (#51), in memory unless remembered. `https://zenodo.org` and `https://sandbox.zenodo.org`
   must join `ALLOWED_ORIGINS` and the build's CSP; a meta CSP cannot be widened at runtime, so
   they are listed in review and the person turns the feature on in Settings before any call.
   That changes the sealed privacy test's CSP list, so it lands in its own PR with the
   maintainer's labels. If Zenodo refuses cross-origin requests from the page, the calls go
   through the token proxy (ADR 0014) instead; whether it does could not be checked from this
   environment.
5. **Internet Archive second**: the same bundle as an item through the person's IA S3-style
   keys, under the same rules (eligibility, privacy list, consent, no silent network). Not built.
6. **Tests**: unit tests replay Zenodo replies in the documented shape
   (`tests/fixtures/zenodo/`, synthetic ids and test-prefix DOIs; written from the documentation,
   since CI cannot reach the sandbox), covering a new deposit, a new version, a refusal, a
   redirecting bucket and a malformed reply. An e2e test checks that an ineligible model is
   refused with its reasons and that nothing leaves the origin.

## Consequences

- Nothing is archived by accident: three gates (eligibility, the privacy list, consent per call)
  and a draft the person publishes themselves.
- The archive dialog works today as a checklist of what a model needs before it can be archived.
- Still to do: acceptance criteria (#58); setting the card's authors (with ORCID) and licence in
  the app; step 2's origins, token and consent; then the Internet Archive.
