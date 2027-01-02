import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{a as n,c as r,i,l as a,n as o,r as s,s as c}from"./quality-service-CND_q1BJ.js";import{t as l}from"./extensions-service-B-rb7bZl.js";import{t as u}from"./style-store-B9IEj1mw.js";import{l as d,s as f}from"./editor-bridge-ZDzlYIvc.js";var p=`<section class="quality" aria-label="Readiness">
  <h3 class="quality-title">Readiness</h3>
  <p class="quality-empty">The checks haven’t run yet.</p>
  <div class="quality-sections"></div>
  <div class="quality-actions">
    <button type="button" class="quality-button fix-certain" hidden></button>
    <span class="extension-commands"></span>
    <button type="button" class="quality-button model-check"></button>
  </div>
  <p class="quality-status fix-status" role="status"></p>
  <p class="quality-note">
    Check the writing asks the assistant’s model about one passage at a time.
    Its edits are checked, then wait for you to accept.
  </p>
  <details class="check-choice">
    <summary>What to check</summary>
    <ul class="check-list"></ul>
  </details>
  <p class="quality-status model-status" role="status"></p>
  <template class="section-template">
    <details class="quality-section">
      <summary>
        <span class="light" aria-hidden="true"></span>
        <span class="section-name"></span>
        <span class="section-light"></span>
        <span class="section-count"></span>
      </summary>
      <ul class="findings"></ul>
      <p class="more" hidden></p>
    </details>
  </template>
  <template class="choice-template">
    <li>
      <label>
        <input type="checkbox" />
        <span class="choice-name"></span>
      </label>
      <span class="choice-about"></span>
    </li>
  </template>
  <template class="finding-template">
    <li class="finding">
      <button type="button" class="finding-reveal">
        <span class="finding-kind"></span>
        <span class="finding-message"></span>
        <span class="finding-evidence"></span>
      </button>
      <button type="button" class="quality-button finding-fix" hidden></button>
    </li>
  </template>
</section>
`,m=`/* How ready each section is, and what holds it back (ADR 0050). */
:host {
  display: block;
  margin-bottom: 0.75rem;
}

:host .quality-title {
  margin: 0 0 0.25rem;
  font-size: 0.8rem;
  font-weight: 600;
}

:host .quality-empty,
:host .quality-status,
:host .quality-note,
:host .more {
  margin: 0.25rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .quality-status:empty,
:host .quality-empty[hidden],
:host .quality-button[hidden],
:host .more[hidden] {
  display: none;
}

:host .quality-section {
  border-top: 1px solid var(--boba-border);
}

:host .quality-section summary {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  column-gap: 0.375rem;
  padding: 0.375rem 0;
  cursor: pointer;
  list-style: none;
}

:host .quality-section summary::-webkit-details-marker {
  display: none;
}

:host .section-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:host .section-light {
  font-size: 0.75rem;
}

:host .section-count {
  grid-column: 2 / -1;
  color: var(--boba-text-muted);
  font-size: 0.7rem;
}

/* Shape as well as colour: a disc, a half disc, a square. */
:host .light {
  width: 0.625rem;
  height: 0.625rem;
  box-sizing: border-box;
  border-radius: 50%;
  border: 2px solid rgb(22 163 74);
  background: rgb(22 163 74);
}

:host .nearly .light {
  border-color: rgb(217 119 6);
  background: linear-gradient(90deg, rgb(217 119 6) 50%, transparent 50%);
}

:host .not-ready .light {
  border-color: rgb(220 38 38);
  border-radius: 0;
  background: rgb(220 38 38);
}

:host .findings {
  margin: 0 0 0.375rem;
  padding: 0;
  list-style: none;
}

:host .finding {
  display: flex;
  align-items: start;
  gap: 0.375rem;
  padding: 0.25rem 0 0.25rem 1rem;
}

:host .finding-reveal {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  line-height: 1.4;
  text-align: left;
  cursor: pointer;
  overflow-wrap: anywhere;
}

:host .finding-kind {
  font-weight: 600;
}

:host .finding-evidence {
  display: block;
  overflow: hidden;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  font-style: italic;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:host .quality-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.375rem;
}

:host .extension-commands {
  display: contents;
}

:host .quality-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .quality-button:focus-visible,
:host .finding-reveal:focus-visible,
:host summary:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .check-choice {
  margin: 0.25rem 0;
  font-size: 0.75rem;
}

:host .check-choice summary {
  cursor: pointer;
}

:host .check-list {
  margin: 0.25rem 0 0;
  padding: 0;
  list-style: none;
}

:host .check-list li {
  padding: 0.125rem 0;
}

:host .choice-about {
  display: block;
  padding-left: 1.25rem;
  color: var(--boba-text-muted);
}
`,h=e({QualityPanelComponent:()=>v}),g=50,_={error:`Error`,warning:`Warning`,comment:`Comment`,change:`Change`,suggestion:`Suggestion`},v=class extends t{static tagName=`quality-panel`;constructor(){super(p,m)}init(){let e=e=>this.querySelector(e),t=e(`.quality-sections`),p=e(`.section-template`),m=e(`.finding-template`),h=e(`.fix-certain`),v=e(`.model-check`);h.addEventListener(`click`,()=>void i());let y=()=>e(`.extension-commands`).replaceChildren(...l.active().flatMap(e=>e.commands.filter(e=>e.panel===`checks`).map(t=>{let n=document.createElement(`button`);return n.type=`button`,n.className=`quality-button`,n.textContent=t.title,n.title=t.about,n.addEventListener(`click`,async()=>c.setState({status:await l.command(e.id,t.id)})),n})));y(),l.store.addEventListener(`change`,y),v.addEventListener(`click`,()=>{n.store.getState().running?n.stop():n.run()});let b=e(`.choice-template`),x=()=>e(`.check-list`).replaceChildren(...o().map(({id:e,name:t,about:n,on:r})=>{let i=b.content.firstElementChild.cloneNode(!0),a=i.querySelector(`input`);return a.checked=r,a.addEventListener(`change`,()=>s(e,a.checked)),i.querySelector(`.choice-name`).textContent=t,i.querySelector(`.choice-about`).textContent=n,i}));x(),u.addEventListener(`change`,x);let S=e=>{let t=m.content.firstElementChild.cloneNode(!0);if(t.querySelector(`.finding-kind`).textContent=`${_[e.kind]}:`,t.querySelector(`.finding-message`).textContent=e.message,t.querySelector(`.finding-evidence`).textContent=e.evidence.replace(/\s+/g,` `).slice(0,100),t.querySelector(`.finding-reveal`).addEventListener(`click`,()=>d(e.range)),e.fix){let{title:n,edits:r}=e.fix,i=t.querySelector(`.finding-fix`);i.hidden=!1,i.textContent=`Fix`,i.title=n,i.setAttribute(`aria-label`,`Fix: ${n}`),i.addEventListener(`click`,()=>f(r.map(e=>({...e.range,text:e.text}))))}return t},C=(e,t)=>{e.querySelector(`.findings`).replaceChildren(...t.findings.slice(0,g).map(S));let n=e.querySelector(`.more`);n.hidden=t.findings.length<=g,n.textContent=`And ${t.findings.length-g} more.`},w=({sections:n,certain:i,status:o})=>{e(`.quality-empty`).hidden=!!n,e(`.fix-status`).textContent=o,h.hidden=!i,h.textContent=`Fix ${i} simple ${i===1?`problem`:`problems`}`;let s=new Set([...t.querySelectorAll(`details[open]`)].map(e=>e.dataset.section));t.replaceChildren(...(n??[]).map((e,t)=>{let n=p.content.firstElementChild.cloneNode(!0);return n.dataset.section=`${t} ${e.title}`,n.classList.add(e.light),n.querySelector(`.section-name`).textContent=e.title,n.querySelector(`.section-light`).textContent=r[e.light],n.querySelector(`.section-count`).textContent=a(e.findings),n.addEventListener(`toggle`,()=>{n.open&&C(n,e)}),s.has(n.dataset.section)&&(C(n,e),n.open=!0),n}))};w(c.getState()),c.addEventListener(`change`,(e=>w(e.detail)));let T=({running:t,status:n})=>{v.textContent=t?`Stop checking`:`Check the writing`,e(`.model-status`).textContent=n};T(n.store.getState()),n.store.addEventListener(`change`,(e=>T(e.detail)))}};customElements.get(v.tagName)||customElements.define(v.tagName,v);export{h as t};