import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{Ct as t,Dt as n,Et as r,Ft as i,Pt as a,St as o,_t as s,kt as c,wt as l,xt as u}from"./workspace-service-hWdE8W23.js";import{t as d}from"./base-component-C_QmhJ9v.js";import{t as f}from"./ui-store-CE4NHXFG.js";import{t as p}from"./workspace-store-BL8TxUtF.js";import"./submission-dialog-Dl3GRIBP.js";var m=`<section class="subs" aria-labelledby="subs-title">
  <div class="subs-head">
    <h2 class="subs-title" id="subs-title">Submissions</h2>
    <button type="button" class="subs-add">Add a paper from elsewhere</button>
  </div>
  <p class="subs-note">
    Where each paper is, and what is due. Kept in this browser and its backups.
  </p>
  <div class="subs-groups"></div>
</section>
<submission-dialog></submission-dialog>
<template class="subs-group-template">
  <details class="subs-group">
    <summary></summary>
    <ul></ul>
  </details>
</template>
<template class="subs-paper-template">
  <li class="subs-paper">
    <button type="button" class="subs-open"></button>
    <span class="subs-state"></span>
    <span class="subs-due"></span>
    <span class="subs-since"></span>
  </li>
</template>
`,h=`/* Where each paper is (ADR 0062). */
:host {
  display: block;
  padding: 0.5rem 0.75rem;
  font-size: 0.8rem;
}

:host .subs-title {
  margin: 0;
  color: var(--boba-text-muted);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

:host .subs-note {
  margin: 0.375rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .subs-add {
  margin-top: 0.5rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  font-size: 0.75rem;
  cursor: pointer;
}

:host .subs-group > summary {
  padding: 0.375rem 0;
  font-weight: 600;
  cursor: pointer;
}

:host .subs-group ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .subs-paper {
  padding: 0.375rem 0;
  border-top: 1px solid var(--boba-border);
  line-height: 1.4;
  overflow-wrap: anywhere;
}

:host .subs-open {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: var(--boba-text);
  font: inherit;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

:host .subs-open:hover {
  text-decoration: underline;
}

:host .subs-since {
  display: block;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .subs-due {
  display: block;
}

:host .subs-due[data-late] {
  color: #b91c1c;
  font-weight: 600;
}

:host .subs :is(span):empty {
  display: none;
}

:host .subs :is(button, summary):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,g=e({SubmissionsPanelComponent:()=>_}),_=class extends d{static tagName=`submissions-panel`;folded=new Map;constructor(){super(m,h)}init(){this.querySelector(`.subs-add`).addEventListener(`click`,()=>this.dialog().open(c(crypto.randomUUID(),``)));let e=()=>this.show();p.addEventListener(`change`,e),s.store.addEventListener(`change`,e),f.addEventListener(`change`,e),this.show()}dialog=()=>this.querySelector(`submission-dialog`);show(){let{explorerOpen:e,sideView:r}=f.getState();if(!e||r!==`career`)return;s.load();let a=t(s.list(p.getState().documents)),o=i(new Date);this.querySelector(`.subs-groups`).replaceChildren(...u.flatMap(([e,t])=>{let r=a.filter(t=>n(t)===e);return r.length?[this.group(e,t,r,o)]:[]}))}clone(e){return this.querySelector(e).content.firstElementChild.cloneNode(!0)}group(e,t,n,r){let i=this.clone(`.subs-group-template`);return i.open=this.folded.get(e)??e!==`done`,i.addEventListener(`toggle`,()=>this.folded.set(e,i.open)),i.querySelector(`summary`).textContent=`${t} (${n.length})`,i.querySelector(`ul`).append(...n.map(e=>this.paper(e,r))),i}paper(e,t){let n=this.clone(`.subs-paper-template`),i=n.querySelector(`.subs-open`);i.textContent=e.title,i.addEventListener(`click`,()=>this.dialog().open(e));let{state:s,venue:c,since:u}=l(e),d=(e,t)=>n.querySelector(e).textContent=t;return s!==`drafting`&&(d(`.subs-state`,`${o[s]}: ${c}`),d(`.subs-since`,a(u,t))),e.due&&(d(`.subs-due`,`${e.dueFor||`Due`} ${r(e.due,t)}`),n.querySelector(`.subs-due`).toggleAttribute(`data-late`,e.due<t)),n}};customElements.get(_.tagName)||customElements.define(_.tagName,_);export{g as t};