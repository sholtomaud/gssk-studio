const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./outreach-service-wxsbe3Z-.js","./assistant-service-DBFV_rAO.js","./main-BKoWjywJ.js","./main-ByMC8xmN.css","./measure-layout-BTKma5xf.js","./svg-to-png-CwQSIfI3.js","./mathml-BfSNsi_N.js","./names-CoosIzBO.js","./render-document-BWXAP7TL.js","./typeset-text-BZbgWhzJ.js","./cite-index-C6eOBPvw.js","./cite-check-eXwoSKWi.js","./roles-DG7xP_YC.js","./analyze-CDV_sTEC.js","./commands-service-BfDvuOmo.js","./bib-store-COZoIg74.js","./document-store-B7Ain4wm.js","./ui-store-CE4NHXFG.js","./workspace-store-BL8TxUtF.js","./editor-bridge-ZDzlYIvc.js","./zotero-plugin-service-DHhMHKyR.js","./language-client-maywqJ4U.js","./diff-Dni6JPYY.js","./workspace-service-hWdE8W23.js","./escape-D0ZlaCi7.js","./pieces-CEee6Jxe.js","./paper-B_Ed0esZ.js","./comments-service-B--fsfK3.js","./versions-BojlVCmy.js","./debounce-Cz3zduh_.js","./download-CxKOnGao.js","./cite-context-DUa_5iGY.js","./language-service-CWkyKxAD.js","./style-store-B9IEj1mw.js","./hosted-store-Dt7Zzq6X.js","./recall-service-BI6Udej1.js","./find-DzcoXPpq.js","./diagnostics-merge-CYtPI9Jh.js","./shared-service-0htC2fW4.js","./deleted-documents-Cnrk2e2O.js","./agents-service-D7mbfAyn.js","./extensions-service-B-rb7bZl.js","./style-service-GXUbSdNq.js","./packs-CNd8ONn5.js","./site-DlJyuJ5i.js","./symbols-9sWdu8T9.js","./ask-model-BXfCeY69.js"])))=>i.map(i=>d[i]);
import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{n,t as r}from"./pieces-CEee6Jxe.js";import{t as i}from"./document-store-B7Ain4wm.js";import{c as a}from"./main-BKoWjywJ.js";var o=`<section class="kit-panel" aria-labelledby="kit-panel-title">
  <h2 class="kit-panel-title" id="kit-panel-title">Make it known</h2>
  <p class="kit-panel-note">
    Summaries, posts, emails, a plan and a talk about the open document. The
    assistant drafts, you edit, and you send them yourself.
  </p>
  <button type="button" class="kit-open">Communication kit</button>
</section>
<dialog class="kit" aria-labelledby="kit-title">
  <header class="kit-head">
    <h2 class="kit-title" id="kit-title">Communication kit</h2>
    <button type="button" class="kit-close">Close</button>
  </header>
  <p class="kit-note kit-for"></p>
  <p class="kit-note kit-link"></p>
  <label
    >Who should hear of it, and anything else the drafts should know
    <textarea
      class="kit-notes"
      rows="2"
      placeholder="Wetland managers in Queensland; I post on Bluesky"
    ></textarea>
  </label>
  <p class="kit-note">
    “Draft” sends the document and these notes to the assistant’s model.
  </p>
  <p class="kit-problem" role="alert"></p>
  <div class="kit-pieces"></div>
  <p class="kit-status" role="status"></p>
</dialog>
<template class="kit-piece-template">
  <details class="kit-piece">
    <summary>
      <span class="kit-name"></span> <span class="kit-state"></span>
    </summary>
    <p class="kit-note kit-about"></p>
    <textarea class="kit-text"></textarea>
    <p class="kit-length"></p>
    <p class="kit-check"></p>
    <div class="kit-actions">
      <button type="button" class="kit-draft"></button>
      <button type="button" class="kit-swap">Swap with the last draft</button>
      <button type="button" class="kit-copy">Copy</button>
      <a class="kit-compose" target="_blank" rel="noopener noreferrer"></a>
      <button type="button" class="kit-make"></button>
    </div>
  </details>
</template>
`,s=`/* A paper's communication kit (ADR 0062). */
:host .kit {
  width: min(34rem, calc(100vw - 2rem));
  max-height: calc(100vh - 4rem);
  margin: auto;
  padding: 1.25rem;
  overflow-y: auto;
  border: 1px solid var(--boba-border);
  border-radius: 0.5rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font-size: 0.875rem;
}

:host .kit::backdrop {
  background: rgb(0 0 0 / 0.4);
}

:host .kit-head,
:host .kit-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

:host .kit-title {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: 1.125rem;
  font-weight: 600;
}

:host .kit p {
  margin: 0.25rem 0 0.5rem;
}

:host .kit .kit-note {
  color: var(--boba-text-muted);
  font-size: 0.8125rem;
}

:host .kit label {
  display: block;
  margin-top: 0.5rem;
}

:host .kit textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin-top: 0.125rem;
  padding: 0.375rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  resize: vertical;
}

:host .kit button {
  padding: 0.375rem 0.875rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font: inherit;
  cursor: pointer;
}

:host .kit :is(button, textarea, a, summary):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}

:host .kit-actions {
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

:host .kit-status {
  font-weight: 600;
}

:host .kit-piece {
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
}

:host .kit-piece > summary {
  font-weight: 600;
  cursor: pointer;
}

:host .kit-state {
  color: var(--boba-text-muted);
  font-size: 0.8125rem;
  font-weight: 400;
}

:host .kit .kit-check {
  color: #b45309;
}

:host .kit-compose {
  align-self: center;
  color: inherit;
  text-decoration: underline;
}

:host .kit-pieces {
  margin-top: 0.75rem;
}

:host .kit :is(p, a, span):empty {
  display: none;
}

:host .kit-panel {
  padding: 0.75rem;
  font-size: 0.8rem;
}

:host .kit-panel-title {
  margin: 0;
  color: var(--boba-text-muted);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

:host .kit-panel-note {
  margin: 0.375rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .kit-open {
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  font-size: 0.75rem;
  cursor: pointer;
}

:host .kit-open:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,c=e({OutreachDialogComponent:()=>l}),l=class extends t{static tagName=`outreach-dialog`;dialog;service=null;rows=new Map;constructor(){super(o,s)}$(e){return this.querySelector(e)}init(){this.dialog=this.$(`dialog`),this.$(`.kit-open`).addEventListener(`click`,()=>void this.open()),this.$(`.kit-close`).addEventListener(`click`,()=>this.dialog.close()),this.dialog.addEventListener(`close`,()=>this.service?.kit.stop());let e=this.$(`.kit-notes`);e.addEventListener(`input`,()=>void this.service?.kit.setNotes(e.value))}async open(){this.service||(this.service=await a(()=>import(`./outreach-service-wxsbe3Z-.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46]),import.meta.url),this.$(`.kit-pieces`).replaceChildren(...r.map(e=>this.row(e,this.service))),this.service.kit.store.addEventListener(`change`,()=>this.show()));let{openKit:e,link:t,kit:n}=this.service,i=await e();if(i===null||this.dialog.open)return;this.$(`.kit-for`).textContent=`For “${i}”.`;let o=t();this.$(`.kit-link`).textContent=o?`Readers are sent to ${o}`:`It has no DOI or archived copy yet, so drafts say [LINK]. Versions, “Timestamp or deposit”, can give it one.`,this.$(`.kit-notes`).value=n.store.getState().kit?.notes??``,this.say(``),this.show(),this.dialog.showModal()}say(e){this.$(`.kit-status`).textContent=e}row(e,t){let{kit:n}=t,r=this.$(`.kit-piece-template`).content.firstElementChild.cloneNode(!0),i=e=>r.querySelector(e);i(`.kit-name`).textContent=e.name,i(`.kit-about`).textContent=e.about;let a=i(`.kit-text`);a.setAttribute(`aria-label`,e.name),a.rows=e.limit&&e.limit<1e3?4:10,a.addEventListener(`input`,()=>void n.edit(e.id,a.value));let o=(e,t)=>i(e).addEventListener(`click`,()=>void t());o(`.kit-draft`,()=>{this.say(``),n.store.getState().drafting===e.id?n.stop():n.draft(e.id)}),o(`.kit-swap`,()=>n.swap(e.id)),o(`.kit-copy`,async()=>{try{await navigator.clipboard.writeText(a.value),this.say(`Copied: ${e.name}.`)}catch{a.select(),this.say(`Press Ctrl/⌘+C to copy the selected text.`)}});let s=i(`.kit-compose`);e.compose&&(s.textContent=`Open ${new URL(e.compose).host} with it`),s.setAttribute(`aria-label`,`Open ${e.name} on its site, to post it yourself`);let c=i(`.kit-make`);return e.id===`visual`?(c.textContent=`Make the page`,o(`.kit-make`,async()=>{let e=a.value;this.dialog.close(),await t.makeVisual(e)})):e.id===`talk`&&(c.textContent=`Download slides (.tex, Beamer)`,o(`.kit-make`,()=>t.downloadSlides(a.value))),this.rows.set(e,r),r}show(){if(!this.service)return;let{kit:e,drafting:t,problem:r}=this.service.kit.store.getState();this.$(`.kit-problem`).textContent=r;for(let[r,i]of this.rows){let a=e?.pieces[r.id],o=a?.text??``,s=e=>i.querySelector(e),c=s(`.kit-text`);c.value!==o&&(c.value=o);let l=t===r.id;c.readOnly=l,s(`.kit-state`).textContent=l?`Writing…`:o.trim()?`Drafted`:``;let u=s(`.kit-draft`);u.textContent=l?`Stop`:o.trim()?`Draft again`:`Draft`,u.disabled=!!t&&!l,s(`.kit-length`).textContent=n(r,o),s(`.kit-check`).textContent=this.checks(o),s(`.kit-swap`).hidden=a?.before===void 0;let d=!o.trim();s(`.kit-copy`).hidden=d,s(`.kit-make`).hidden=d||r.id!==`visual`&&r.id!==`talk`;let f=s(`.kit-compose`);f.hidden=d||!r.compose,r.compose&&(f.href=r.compose+encodeURIComponent(o))}}checks(e){if(!e.trim()||!i.getState().source)return``;let{strays:t,gaps:n}=this.service.check(e);return[t.length&&`Not in the paper: ${t.join(`, `)}.`,n.length&&`Still to fill in: ${n.join(`, `)}.`].filter(Boolean).join(` `)}};customElements.get(l.tagName)||customElements.define(l.tagName,l);export{c as t};