import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{n,t as r}from"./templates-b_WRswGJ.js";import{n as i,r as a,t as o}from"./template-service-DKCxHfAM.js";import"./tender-dialog-Bpo2ZsZn.js";var s=`<dialog class="templates" aria-labelledby="templates-title">
  <h2 class="templates-title" id="templates-title">Templates and formats</h2>
  <section aria-labelledby="templates-new">
    <h3 class="templates-subtitle" id="templates-new">Start a new document</h3>
    <ul class="templates-list" aria-labelledby="templates-new"></ul>
  </section>
  <section aria-labelledby="templates-tender">
    <h3 class="templates-subtitle" id="templates-tender">Answer a tender</h3>
    <div class="templates-item">
      <p class="templates-text templates-description">
        Find what the buyer’s documents ask for, and get a compliance matrix
        with a place for each answer.
      </p>
      <button type="button" class="templates-answer">Read a tender…</button>
    </div>
  </section>
  <section aria-labelledby="templates-switch">
    <h3 class="templates-subtitle" id="templates-switch">
      Switch this document to another format
    </h3>
    <p class="templates-note">
      The text stays as it is. The class, the title page and the bibliography
      style are rewritten, and one undo takes it all back.
    </p>
    <div class="templates-row">
      <select class="templates-format" aria-label="Format"></select>
      <button type="button" class="templates-plan">See what changes</button>
    </div>
    <p class="templates-status" role="status"></p>
    <ul class="templates-findings" aria-label="Changes"></ul>
  </section>
  <div class="templates-actions">
    <button type="button" class="templates-close">Close</button>
    <button type="button" class="templates-apply" hidden>Switch format</button>
  </div>
  <template class="templates-item-template">
    <li class="templates-item">
      <span class="templates-text">
        <span class="templates-name"></span>
        <span class="templates-description"></span>
      </span>
      <button type="button" class="templates-use">Use</button>
    </li>
  </template>
  <template class="templates-finding-template">
    <li class="templates-finding">
      <span class="templates-kind"></span>
      <span class="templates-message"></span>
    </li>
  </template>
</dialog>
<tender-dialog></tender-dialog>
`,c=`/* The template gallery and the format switch (ADR 0048). */
:host .templates {
  width: min(38rem, calc(100vw - 2rem));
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

:host .templates::backdrop {
  background: rgb(0 0 0 / 0.4);
}

:host .templates-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

:host .templates-subtitle {
  margin: 1rem 0 0.25rem;
  font-size: 0.875rem;
  font-weight: 600;
}

:host .templates-list,
:host .templates-findings {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .templates-item,
:host .templates-finding {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
}

:host .templates-finding {
  align-items: start;
}

:host .templates-text,
:host .templates-message {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

:host .templates-name {
  display: block;
  font-weight: 600;
}

:host .templates-description,
:host .templates-note {
  color: var(--boba-text-muted);
}

:host .templates-note {
  margin: 0 0 0.5rem;
}

:host .templates-kind {
  width: 3rem;
  font-weight: 600;
}

:host .templates-finding[data-severity='info'] .templates-kind {
  color: var(--boba-text-muted);
}

:host .templates-row,
:host .templates-actions {
  display: flex;
  gap: 0.5rem;
}

:host .templates-status {
  margin: 0.5rem 0;
  font-weight: 600;
}

:host .templates-status:empty {
  display: none;
}

:host .templates-actions {
  justify-content: flex-end;
  margin-top: 1rem;
}

:host .templates :is(button, select) {
  padding: 0.375rem 0.875rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font: inherit;
}

:host .templates button {
  cursor: pointer;
}

:host .templates .templates-apply {
  border-color: var(--boba-primary);
  background: var(--boba-primary);
  color: var(--boba-bg);
  font-weight: 600;
}

:host .templates :is(button, select):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}
`,l=e({TemplateDialogComponent:()=>d}),u={error:`Fix`,warning:`Check`,info:`Done`},d=class extends t{static tagName=`template-dialog`;dialog;format;apply;plan=null;constructor(){super(s,c)}init(){this.dialog=this.querySelector(`dialog`),this.format=this.querySelector(`.templates-format`),this.apply=this.querySelector(`.templates-apply`),this.querySelector(`.templates-list`).append(...n.map(e=>this.item(e))),this.format.append(...r.map(({id:e,name:t})=>{let n=document.createElement(`option`);return n.value=e,n.textContent=t,n})),this.format.addEventListener(`change`,()=>this.clear()),this.querySelector(`.templates-plan`).addEventListener(`click`,()=>void this.preview()),this.apply.addEventListener(`click`,()=>{this.plan&&(o(this.plan)?this.dialog.close():this.say(`The document changed, or can’t be edited here. Look at the changes again.`))}),this.querySelector(`.templates-answer`).addEventListener(`click`,()=>{this.dialog.close(),this.querySelector(`tender-dialog`).open()}),this.querySelector(`.templates-close`).addEventListener(`click`,()=>this.dialog.close())}open(){this.clear(),this.dialog.showModal()}say(e){this.querySelector(`.templates-status`).textContent=e}clear(){this.plan=null,this.apply.hidden=!0,this.say(``),this.querySelector(`.templates-findings`).replaceChildren()}async preview(){this.clear();let e=await i(this.format.value);if(!e||e.format!==this.format.value)return;this.plan=e,this.apply.hidden=e.edits.length===0;let t=e.findings.filter(e=>e.severity!==`info`).length;this.say(e.edits.length?t?`Ready to switch. ${t} ${t===1?`thing needs`:`things need`} you afterwards.`:`Ready to switch. Nothing is left for you to decide.`:`Nothing to switch.`),this.querySelector(`.templates-findings`).replaceChildren(...e.findings.map(e=>this.finding(e)))}clone(e){return this.querySelector(e).content.cloneNode(!0).firstElementChild}item(e){let t=this.clone(`.templates-item-template`);t.querySelector(`.templates-name`).textContent=e.name,t.querySelector(`.templates-description`).textContent=e.styleFile?`${e.description} Needs ${e.styleFile} from the venue to compile.`:e.description;let n=t.querySelector(`button`);return n.setAttribute(`aria-label`,`Use ${e.name}`),n.addEventListener(`click`,()=>{this.dialog.close(),a(e)}),t}finding(e){let t=this.clone(`.templates-finding-template`);return t.dataset.severity=e.severity,t.querySelector(`.templates-kind`).textContent=u[e.severity],t.querySelector(`.templates-message`).textContent=e.message,t}};customElements.get(d.tagName)||customElements.define(d.tagName,d);export{l as t};