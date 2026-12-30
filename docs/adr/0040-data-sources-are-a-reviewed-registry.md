# ADR 0040 — Data sources are a reviewed registry, called through their own gate

**Status**: accepted (issue #50). Extends SPEC §13 and NFR-PRIV-003; the second way out of the
app after the assistant's (ADR 0016).

## Context

Issue #50 asks for live, opt-in sources for model inputs (flows, rainfall, storage levels,
prices) with typed, unit-tagged series and full provenance, many side by side. Issue #32 found
the catalogue; issues #52 to #56 build binding, roll-ups, keyed sources and assistant tools on
top. Three constraints shape it:

- The CSP is a `<meta>` tag written at build time (`vite.config.ts`). A page cannot widen it, so
  the browser blocks any origin the build did not list.
- Many government APIs send no CORS headers, so a browser cannot call them directly.
- NFR-PRIV-003: no silent network. The assistant already shows each call before it goes and
  logs it (ADR 0016).

## Decision

### A registry in code

`src/data/registry.ts` lists every source. A **descriptor** (`src/data/types.ts`) says its id,
name, publisher, licence and attribution text, terms and rate limits, the origins it calls,
whether it needs a key, and the quantities it offers (a carrier and a UCUM unit, §5.5). Its
**adapter** has three calls:

- `search(query)` → sites or tickers;
- `series(site)` → the variables a site offers, each with its unit;
- `fetch({ site, variable, from, to, step })` → `{ t[], v[], unit, provenance }`, times in
  epoch milliseconds (UTC), values a number or `null` for a gap.

Every series is checked before use (`src/data/series.ts`): ascending times, one value per time,
a unit the app can read. Provenance records the source, the URL fetched (with any key, token or
credential removed), when, the licence and attribution, and the SHA-256 of the response body as
received (NFR-HON-001).

**Adding a source is a reviewed code change.** Its origins join the CSP list:
`ALLOWED_ORIGINS` (`src/assistant/egress.ts`, which the build reads) is now the assistant's
`ASSISTANT_ORIGINS` followed by every source's origins, each once. Being in the CSP only lets
the browser make the call; each gate still checks its own list, so the assistant can never call
a data source, nor a source an origin that is another source's or the assistant's.

### One gate for data

Adapters never call `fetch`. They get `ctx.get`, which goes through the data gate
(`src/data/egress.ts`):

1. the source must be **on** (Settings → Data sources; all are off by default);
2. the URL's origin must be **one of that source's** origins, and in the CSP list;
3. the person **sees the request** (in the same consent dialog as the assistant) and says Send or
   Don't send; "without asking" lasts for that source until the page reloads, and turning a
   source off asks again from then on;
4. it is a **GET with no body and no cookies** (`credentials: 'omit'`);
5. each call is **logged** for the session: time, source, purpose, redacted URL, bytes
   received, status, SHA-256 of the response. Settings shows the log.

### CORS: only sources a browser may call, plus one on this machine

We ship only sources that answer a browser (they send `Access-Control-Allow-Origin`). For one
that does not, the choices are, in order:

1. **Import a downloaded file** (as ADR 0028 does for SDMX-CSV): no network at all.
2. **The local data server** source: the person runs anything that speaks a three-endpoint JSON
   protocol on localhost (documented in `src/data/sources/local-server.ts`), which can itself
   call a source without CORS, or serve their own data. Localhost is already in the CSP, and
   nothing leaves the machine. It is the first source in the registry, and the one the privacy
   tests drive.
3. A stateless proxy (ADR 0014) is not taken up: it would put a server of ours between the
   person and the source, and see their requests.

There is no "custom URL" source beyond localhost: a remote URL the person types could not pass
the CSP anyway, and would make the CSP list meaningless.

### The first keyless sources (issue #55)

Each was checked from outside the browser in December 2026 by sending a request with an
`Origin` header and reading the answer's `Access-Control-Allow-Origin`:

| Source                                     | Origin                                            | CORS        | How it is handled                                        |
| ------------------------------------------ | ------------------------------------------------- | ----------- | -------------------------------------------------------- |
| Environment Agency flood monitoring        | `https://environment.data.gov.uk`                 | `*`         | Shipped (`uk-ea`). OGL v3.0, about the last four weeks.  |
| USGS Water Data (OGC API v1)               | `https://api.waterdata.usgs.gov`                  | `*`         | Shipped (`usgs`). Public domain; daily values.           |
| CoinGecko keyless public API               | `https://api.coingecko.com`                       | `*`         | Shipped (`coingecko`). About 5 calls/min, 365 days.      |
| Queensland WMIP (Hydstra `webservice.exe`) | `https://water-monitoring.information.qld.gov.au` | none        | Not shipped: through the local data server, or a file.   |
| Binance public market data                 | `https://api.binance.com`                         | not checked | Refused from the checking location (HTTP 451); left out. |

- **Units.** Each adapter maps the source's units to UCUM and offers only series whose unit it
  can read: the Environment Agency's heights above a datum (`mAOD`, `mASD`) are metres; USGS
  cubic feet per second, feet and inches are `[cft_i]/s`, `[ft_i]` and `[in_i]`, which the unit
  reader now knows. A price is in an ISO 4217 currency, which a series may carry as its unit.
- **Steps.** A coarser step than the source's own is made in the app (`resample`, UTC buckets):
  the sum of each bucket for totals (rainfall, a daily-sum statistic), the mean otherwise.
- **Paging.** USGS answers in pages; the adapter follows at most five `next` links, each through
  the gate, and refuses a link to another origin. The provenance keeps each page's hash.
- **Queensland.** Its Hydstra web service answers plain JSON but sends no CORS header, so a
  browser cannot read it. Its catchment data (rainfall, levels, flows, storage volumes) reaches
  the studio through the local data server, which can call it from the person's own computer,
  or through a downloaded file. A small bridge that speaks the local protocol is a follow-up.

### Cache

Fetched series go to IndexedDB (store `series`, schema version 2, NFR-STO-001), keyed by
source, site, variable, range and step, beside the models and never in the repository
(NFR-PRIV-002). A cached series is used before asking to fetch again. A model file holds
bindings (issue #52), not data; exporting with the cached data is part of #52, since only a
binding says which series a model uses.

### Bindings (issue #52)

A symbol is bound to a series in the model (`_bindings`), not by copying the series into it.
The binding records the source, site, variable, range, step and transform, and the last
fetch's hash; the values it sets (an observation, a `table` forcing, an initial value) are
what any input already is, so the kernel, fitting and calibration need nothing new. Binding
fetches before changing the model, so a refused request changes nothing. Time is measured
from the binding's start in the model's time unit, which must be set. A run's manifest lists
each binding's response hash, so a result says which data it rests on.

Not yet: an Energese construct for a binding (the SDK has no data-source notion yet), a
badge on the canvas for a bound symbol, and a "data changed since this run" notice after a
Refresh; and exporting a model with the cached series beside it.

### Roll-ups (issue #54)

A group's series is derived from its members' series, not fetched: a roll-up (`_rollups`) names
the group, the rule and the member observations, and the combined series is computed when it
is shown, so it always follows the members. Sum for flows and mean otherwise is the default
because summing depths or levels is the common mistake; a weighted mean takes the area (or
Thiessen) weights the modeller supplies. Units are checked before anything is combined, through
the same unit algebra as the rest of the model, so a flow in m3/s and a depth in mm are refused
rather than added. Alignment uses the span every member covers and reports what each member
needed filled, so a gap is never hidden. Naming a series of the group itself turns the roll-up
into a cross-level consistency check (bias and RMSE), shown beside each run's results. The
roll-up is not yet fed to the kernel as a forcing of the packed symbol; a modeller binds or
fits against it through the usual observation for now.

### Keys (issue #51)

ADR 0031 decides where a key lives: in memory for the page, never stored, while the studio
shares `sholtomaud.github.io` with other apps. The vault issue #51 first proposed (AES-GCM in
IndexedDB under a passphrase) is therefore not built: with the encrypted keys and the code that
unlocks them on one shared origin, another app's page could capture the passphrase or the
unlocked key, so it would protect only against a copied browser profile. It waits for the
studio's own origin, in its own ADR.

What is built: a descriptor says how its key is sent (`key`: header or query parameter, prefix,
required or not). The key ring (`src/data/keys.ts`) holds keys by source id and serialises to
the list of ids only. The data gate is the one reader: it refuses a source whose key is required
and not held before asking or sending anything, attaches the key only after the origin checks
pass (so only to that source's own origins), names it by its last 4 characters on the approval
card, and redacts it from the log, the provenance URL and any error. Adapters build URLs without
it, so the assistant's tools (#53) can work with sources without ever seeing a key. The local
data server takes an optional bearer token, which is also what the e2e test uses: a token sent
to the local server's origin and not to another source's, and found in no storage. No shipped
public source needs a key yet.

### Building a model from data (issue #56)

`build_from_data` is one tool call, not a run of add_symbol and bind calls, so the plan is
judged whole: it is built on a copy of the draft, every binding is checked and its series found
at its site before the first fetch, and a refusal anywhere leaves the draft as it was. The
turn's card is the plan the person approves; the requests are approved at the data gate as for
any other ("Send without asking" covers the rest of the plan's requests to that source). Groups
are made deepest first, so an outer group takes its inner ones whole through the same
`groupNodes` the canvas uses. A cap (12 bindings, 40 symbols) keeps one plan's requests and its
card readable. Not yet: related sites as the source gives them (upstream and downstream), since
the adapters do not report them, so `describe_site` gives distance among the sites already
searched and no period of record; and the plan is not offered as an Energese script.

## Consequences

- The CSP grows with each source, and `tests/e2e/privacy.spec.ts` lists it exactly, so each
  source's origins are approved twice in review: in its descriptor and in that test (which is
  sealed, so its change carries the maintainer's `allow-test-change` label).
- With only the local server the CSP was unchanged (localhost was already on it); the keyless
  sources add three origins.
- Sources that refuse CORS are reached by a file import or the local server, never directly.

## The assistant's data tools (issue #53)

The assistant can find a series and bind it (SPEC §13.1), with these choices:

- **The same way out.** Its tools use the person's settings, gate and cache. Agreeing to call the
  assistant's provider does not agree to a fetch, and "without asking" for a source covers the
  assistant's requests to it as it does the inspector's.
- **Chat only.** The iterate loop (ADR 0044) does not get them: binding or refreshing an observation
  would change what the loop is judged against.
- **Its own numbers are marked.** Unit conversion and gap filling follow the data, but a scale or
  offset is the assistant's choice. It must give a reason, and the mark on the value says so.
- **Searching near a location** is a form of the existing `search` text ("51.75, -1.25 within
  10 km", `src/data/place.ts`), not a new adapter call, so the inspector's site search takes it too.
  The Environment Agency and USGS answer it. For USGS the daily series in the area are searched
  first and then the names of the nearest sites, since most of its locations are wells with no
  daily series; that is two requests.
