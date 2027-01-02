import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{n as t,r as n,t as r}from"./alerts-service-BPXpLkAR.js";import{bt as i,kt as a,yt as o}from"./workspace-service-DA4U0M3w.js";import{t as s}from"./base-component-C_QmhJ9v.js";import{t as c}from"./document-store-DQ-ZRPV_.js";import{t as l}from"./ui-store-qd6atJSf.js";import{r as u}from"./template-service-D4c34jyg.js";import{n as d}from"./templates-DaYBgs4i.js";import{t as f}from"./debounce-Cz3zduh_.js";function p(e){if(e.kind===`tender`)return`tender`;if(/^eu-portal:ERC-2027-(?:STG|COG|ADG|SYG)\b/i.test(e.id))return`erc-2027-b1`;if(/national science foundation/i.test(e.funder))return e.kind===`grant`?`nsf`:``;if(/national institutes of health/i.test(e.funder)){if(/\bR01\b/.test(e.title))return`nih-r01`;if(/\bR(?:21|03)\b/.test(e.title))return`nih-r21`}return``}var m=`<details class="alerts">
  <summary>Funding and tenders<span class="alerts-count"></span></summary>
  <p class="alerts-note">
    Grants, fellowships, prizes and research tenders that match this document.
    The whole public list is downloaded and compared here, so your keywords
    stay on this device.
  </p>
  <label class="alerts-switch">
    <input type="checkbox" class="alerts-on" />
    Look for this document
  </label>
  <div class="alerts-body" hidden>
    <label class="alerts-label">
      Keywords, separated by commas
      <textarea class="alerts-words" rows="3"></textarea>
    </label>
    <div class="alerts-actions">
      <button type="button" class="alerts-button alerts-suggest">
        Suggest from the document
      </button>
    </div>
    <div class="alerts-actions">
      <select class="alerts-show" aria-label="Show"></select>
      <select class="alerts-country" aria-label="Offered in">
        <option value="">Anywhere</option>
        <option value="EU">European Union</option>
        <option value="GB">United Kingdom</option>
        <option value="US">United States</option>
      </select>
    </div>
    <p class="alerts-status" role="status"></p>
    <ul class="alerts-list" aria-label="Matching opportunities"></ul>
    <p class="alerts-note alerts-sources"></p>
    <p class="alerts-note">
      Not listed here:
      <a
        href="https://www.ukri.org/opportunity/"
        target="_blank"
        rel="noopener noreferrer"
        >UKRI</a
      >,
      <a
        href="https://www.grants.gov.au/Go/List"
        target="_blank"
        rel="noopener noreferrer"
        >GrantConnect (Australia)</a
      >
      and
      <a
        href="https://euraxess.ec.europa.eu/jobs"
        target="_blank"
        rel="noopener noreferrer"
        >EURAXESS</a
      >.
    </p>
  </div>
  <template class="alerts-item-template">
    <li class="alerts-item">
      <span class="alerts-new"></span>
      <a class="alerts-title" target="_blank" rel="noopener noreferrer"></a>
      <span class="alerts-due"></span>
      <span class="alerts-meta"></span>
      <details class="alerts-more">
        <summary>Details</summary>
        <p class="alerts-summary"></p>
        <p class="alerts-who"></p>
      </details>
      <span class="alerts-why"></span>
      <div class="alerts-actions">
        <button type="button" class="alerts-button alerts-start"></button>
        <button type="button" class="alerts-button alerts-hide">Hide</button>
      </div>
    </li>
  </template>
</details>
`,h=`/* Funding and tenders, in Career (#79, ADR 0068). */
:host {
  display: block;
  padding: 0.25rem 0.75rem;
  font-size: 0.8rem;
}

:host .alerts > summary {
  padding: 0.25rem 0;
  color: var(--boba-text-muted);
  font-weight: 600;
  cursor: pointer;
}

:host .alerts-note,
:host .alerts-status {
  margin: 0.375rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .alerts-status {
  color: var(--boba-text);
}

:host .alerts-switch {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

:host .alerts-label {
  display: block;
  margin: 0.5rem 0 0.25rem;
}

:host :is(.alerts-words, .alerts-show, .alerts-country) {
  box-sizing: border-box;
  min-width: 0;
  padding: 0.125rem 0.25rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
}

:host .alerts-words {
  display: block;
  width: 100%;
  margin-top: 0.25rem;
  resize: vertical;
}

:host .alerts-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin: 0.375rem 0;
}

:host .alerts-button {
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  font-size: 0.75rem;
  cursor: pointer;
}

:host .alerts-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .alerts-item {
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
  line-height: 1.4;
  overflow-wrap: anywhere;
}

:host .alerts-new {
  padding: 0 0.375rem;
  border: 1px solid var(--boba-accent);
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
}

:host .alerts-title {
  display: block;
  color: var(--boba-text);
  font-weight: 600;
}

:host .alerts a[href] {
  text-decoration: underline;
  text-underline-offset: 2px;
}

:host .alerts-due {
  display: block;
}

:host .alerts-due[data-soon] {
  color: #b91c1c;
  font-weight: 600;
}

:host :is(.alerts-meta, .alerts-why) {
  display: block;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .alerts-more > summary {
  cursor: pointer;
  font-size: 0.75rem;
}

:host :is(.alerts-summary, .alerts-who) {
  margin: 0.25rem 0;
}

:host .alerts :is(button, summary, textarea, select, a):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .alerts [hidden],
:host .alerts :is(p, .alerts-count):empty {
  display: none;
}
`,g=e({AlertsPanelComponent:()=>y}),_={grant:`Grant`,fellowship:`Fellowship`,scholarship:`Scholarship`,prize:`Prize`,tender:`Tender`,consultation:`Consultation`},v=14,y=class extends s{static tagName=`alerts-panel`;shown=null;constructor(){super(m,h)}init(){let e=()=>c.getState().source,n=this.querySelector(`.alerts-on`);n.addEventListener(`change`,()=>void r.setOn(n.checked,e()));let i=this.querySelector(`.alerts-words`),a=f((e,t)=>{r.store.getState().documentId===e&&r.choose({words:t})},400);i.addEventListener(`input`,()=>a(r.store.getState().documentId,i.value)),this.querySelector(`.alerts-suggest`).addEventListener(`click`,()=>r.suggest(e()));let o=this.querySelector(`.alerts-show`);for(let[e,n]of Object.entries(t))o.add(new Option(n,e));o.addEventListener(`change`,()=>r.choose({show:o.value}));let s=this.querySelector(`.alerts-country`);s.addEventListener(`change`,()=>r.choose({country:s.value})),this.querySelector(`.alerts`).addEventListener(`toggle`,()=>this.seen()),l.addEventListener(`change`,()=>this.seen()),r.store.addEventListener(`change`,(e=>this.render(e.detail))),this.render(r.store.getState())}seen(){let{explorerOpen:e,sideView:t}=l.getState(),n=this.querySelector(`.alerts`).open;e&&t===`career`&&n&&r.markSeen()}render(e){this.querySelector(`.alerts-on`).checked=e.on,this.querySelector(`.alerts-body`).hidden=!e.on,this.querySelector(`.alerts-count`).textContent=e.fresh?` (${e.fresh} new)`:``;let t=this.querySelector(`.alerts-words`);document.activeElement!==t&&(t.value=e.words),this.querySelector(`.alerts-show`).value=e.show,this.querySelector(`.alerts-country`).value=e.country,this.querySelector(`.alerts-status`).textContent=e.status;let r=a(new Date);this.querySelector(`.alerts-sources`).textContent=e.sources.length?`From ${n(e.sources,r)}. Check the official page before you apply.`:``,this.shown!==e.matches&&(this.shown=e.matches,this.querySelector(`.alerts-list`).replaceChildren(...e.matches.map(t=>this.item(t,e.seen,r)))),e.fresh&&this.seen()}item({item:e,words:t},n,a){let s=this.querySelector(`.alerts-item-template`).content.firstElementChild.cloneNode(!0),c=(e,t)=>{let n=s.querySelector(e);n.textContent=t,n.hidden=!t};c(`.alerts-new`,e.added>n?`New`:``);let l=s.querySelector(`.alerts-title`);l.textContent=e.title,l.href=e.url,c(`.alerts-due`,[e.forecast?`Not open yet`:``,e.closes?`closes ${i(e.closes,a)} (${o(e.closes)})`:`no closing date given`].filter(Boolean).join(`, `).replace(/^./,e=>e.toUpperCase()));let f=(Date.parse(e.closes)-Date.parse(a))/864e5;s.querySelector(`.alerts-due`).toggleAttribute(`data-soon`,f<=v),c(`.alerts-meta`,[_[e.kind],e.funder,e.country,e.amount].filter(Boolean).join(` · `)),c(`.alerts-summary`,e.summary),c(`.alerts-who`,e.eligibility.length?`Who may apply: ${e.eligibility.join(`; `)}.`:``),s.querySelector(`.alerts-more`).hidden=!e.summary&&!e.eligibility.length,c(`.alerts-why`,`Matches ${t.join(`, `)}`);let m=d.find(t=>t.id===p(e));c(`.alerts-start`,m?`Start: ${m.name}`:``),m&&s.querySelector(`.alerts-start`).addEventListener(`click`,()=>void u(m));let h=s.querySelector(`.alerts-hide`);return h.setAttribute(`aria-label`,`Hide “${e.title}”`),h.addEventListener(`click`,()=>r.hide(e.id)),s}};customElements.get(y.tagName)||customElements.define(y.tagName,y);export{g as t};