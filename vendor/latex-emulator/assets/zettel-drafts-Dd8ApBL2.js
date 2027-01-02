import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{_ as t,g as n,n as r}from"./assistant-service-fWr-bBon.js";import{t as i}from"./base-component-C_QmhJ9v.js";import{t as a}from"./zotero-plugin-service-_Vw2DLI2.js";import{i as o,n as s,s as c}from"./zettels-service-DCmmzJTI.js";var l=1e3;function u(){let{model:e,baseUrl:t}=r.config(`local`);return e?`${e} at ${t}`:`the model at ${t}`}var d=new c({zettels:()=>a.zettels(),library:()=>a.library(),material:e=>a.material(e),create:e=>a.callTool(`zettel_create`,e),async ask(e,i,a){let o=await n({cfg:r.config(`local`),system:e,history:[{role:`user`,content:i}],tools:null,fetch:(e,t)=>fetch(e,t),signal:a});if(o.error)throw Error(t(o.error));let s=o.history.at(-1);return s?.role===`assistant`?s.content:``},done:{all:async()=>(await s()).done.all(),add:async e=>(await s()).done.add(e)},pause:e=>new Promise(t=>{let n=setTimeout(t,l);e.addEventListener(`abort`,()=>{clearTimeout(n),t()})})});async function f(){return navigator.locks.request(`latex-emulator-zettel-drafts`,{ifAvailable:!0},async e=>e?(await d.run(),await o.load(),!0):!1)}var p=`<details class="drafts">
  <summary>Draft zettels from your library</summary>
  <p class="drafts-note drafts-about"></p>
  <p class="drafts-status" role="status"></p>
  <div class="drafts-actions">
    <button type="button" class="drafts-button drafts-plan">
      See what it would do
    </button>
    <button type="button" class="drafts-button drafts-try" hidden>
      Try 3 works, save nothing
    </button>
    <button type="button" class="drafts-button drafts-start" hidden></button>
    <button type="button" class="drafts-button drafts-stop" hidden>Stop</button>
  </div>
  <ul class="drafts-samples" aria-label="Drafts, not saved"></ul>
</details>
<template class="sample-template">
  <li class="sample">
    <p class="sample-work"></p>
    <p class="drafts-note sample-none"></p>
    <ul></ul>
  </li>
</template>
<template class="draft-template">
  <li class="draft">
    <p class="draft-title"></p>
    <p class="draft-body"></p>
    <p class="drafts-note draft-quote"></p>
  </li>
</template>
`,m=`/* Drafting zettels for a library (ADR 0070). */
:host {
  display: block;
}

:host summary {
  margin: 0.75rem 0 0.25rem;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

:host p {
  margin: 0.25rem 0;
}

:host :is(.drafts-note, .drafts-status) {
  font-size: 0.75rem;
  color: var(--boba-text-muted);
}

:host .drafts-status {
  color: var(--boba-text);
}

:host :is(p, ul):empty,
:host [hidden] {
  display: none;
}

:host .drafts-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin: 0.375rem 0;
}

:host .drafts-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .sample {
  padding: 0.375rem 0;
  border-top: 1px solid var(--boba-border);
}

:host .sample-work {
  color: var(--boba-text-muted);
}

:host .draft-title {
  font-weight: 600;
}

:host :is(button, summary):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,h=e({ZettelDraftsComponent:()=>v}),g=(e,t,n=`${t}s`)=>`${e} ${e===1?t:n}`;function _(e){let t=[`${g(e.checked,`work`)} looked at`,`${g(e.made,`draft`)} in the inbox`,e.empty?`${e.empty} with nothing to read`:``,e.failed?`${e.failed} failed`:``].filter(Boolean).join(`, `);switch(e.phase){case`idle`:return e.message;case`planning`:return`Reading your library…`;case`planned`:return[`${g(e.works,`work`)} in your library, ${e.todo} not drafted yet.`,e.todo?`The model would be asked up to ${g(e.todo,`time`)}, for up to 3 drafts each. Works without an abstract, marks or notes are passed over.`:``].filter(Boolean).join(` `);case`running`:return e.samples.length||!e.checked?`Asking the model…`:`${t}. ${e.todo} to go. Keep this tab open.`;case`stopped`:return[e.message,e.checked?`Stopped: ${t}.`:`Stopped.`].filter(Boolean).join(` `);case`finished`:return`Finished: ${t}.`}}var v=class extends i{static tagName=`zettel-drafts`;constructor(){super(p,m)}init(){let e=(e,t)=>this.querySelector(`.drafts-${e}`).addEventListener(`click`,t);e(`plan`,()=>void d.plan()),e(`try`,()=>void d.attempt()),e(`start`,()=>void this.start()),e(`stop`,()=>d.stop());let t=()=>this.querySelector(`.drafts-about`).textContent=`Reads the abstract, your marks and your notes on each work, with ${u()}, on this computer. Drafts wait in the inbox, tagged zk/llm. Another server or model: Assistant setup.`;t(),r.store.addEventListener(`change`,t),d.store.addEventListener(`change`,()=>this.show()),this.show()}async start(){await f()||(this.querySelector(`.drafts-status`).textContent=`Another tab is drafting already.`)}show(){let e=d.store.getState();this.querySelector(`.drafts-status`).textContent=_(e);let t=(e,t)=>{let n=this.querySelector(`.drafts-${e}`);return n.hidden=!t,n};t(`plan`,e.phase!==`running`&&e.phase!==`planning`),t(`try`,e.phase===`planned`&&e.todo>0),t(`start`,(e.phase===`planned`||e.phase===`stopped`)&&e.todo>0).textContent=`Draft for ${g(e.todo,`work`)}`,t(`stop`,e.phase===`running`),this.querySelector(`.drafts-samples`).replaceChildren(...e.samples.map(e=>this.sample(e)))}clone(e){return this.querySelector(`.${e}-template`).content.firstElementChild.cloneNode(!0)}sample({work:e,drafts:t,problem:n}){let r=this.clone(`sample`);return r.querySelector(`.sample-work`).textContent=e,r.querySelector(`.sample-none`).textContent=n||(t.length?``:`Nothing worth a note.`),r.querySelector(`ul`).append(...t.map(e=>{let t=this.clone(`draft`);return t.querySelector(`.draft-title`).textContent=e.title,t.querySelector(`.draft-body`).textContent=e.body,t.querySelector(`.draft-quote`).textContent=`From: “${e.quote}”`,t})),r}};customElements.get(v.tagName)||customElements.define(v.tagName,v);export{h as t};