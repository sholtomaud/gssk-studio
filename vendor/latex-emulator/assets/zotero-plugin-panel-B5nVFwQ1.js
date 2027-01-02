import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./site-B-ynm1QB.js";import{t as n}from"./base-component-C_QmhJ9v.js";import{g as r,n as i,s as a,t as o}from"./zotero-plugin-service-_Vw2DLI2.js";import{o as s}from"./main-Dk7sOawh.js";var c=`<section class="zotero-plugin" aria-label="Zotero plugin">
  <p class="zp-intro">
    Our Zotero plugin lets this app, and AI agents such as Claude Code, search
    the Zotero on this computer.
  </p>
  <ol class="zp-steps">
    <li>
      <a class="zp-get" download="latex-emulator-zotero.xpi" href=""
        >Get the Zotero plugin</a
      >
    </li>
    <li>
      In Zotero (version 10): Tools → Plugins → ⚙ → Install Plugin From File…,
      and choose the downloaded file.
    </li>
    <li>Connect, then allow it in Zotero.</li>
  </ol>
  <p class="zp-status" role="status"></p>
  <label class="zp-remember">
    <input type="checkbox" class="zp-remember-input" />
    <span class="zp-remember-text">Remember this connection</span>
  </label>
  <div class="zp-actions">
    <button type="button" class="zp-connect">Connect</button>
    <button type="button" class="zp-disconnect" hidden>Disconnect</button>
  </div>
  <div class="zp-suggested" role="group" aria-label="Suggested changes" hidden>
    <h3 class="zp-suggested-title">Suggested changes</h3>
    <p class="zp-problem" role="alert"></p>
    <ul class="zp-suggestions"></ul>
  </div>
  <template class="zp-suggestion">
    <li>
      <p class="zp-item"></p>
      <ul class="zp-changes"></ul>
      <p class="zp-reason"></p>
      <div class="zp-actions">
        <button type="button" class="zp-accept">Accept</button>
        <button type="button" class="zp-reject">Reject</button>
      </div>
    </li>
  </template>
</section>
`,l=`/* The Zotero plugin section in References (ADR 0024). */
:host {
  display: block;
}

:host .zotero-plugin {
  font-size: 0.8125rem;
  line-height: 1.45;
}

:host .zp-intro,
:host .zp-status {
  margin: 0 0 0.5rem;
}

:host .zp-steps {
  margin: 0 0 0.5rem;
  padding-left: 1.2rem;
  list-style: decimal;
  color: var(--boba-text-muted);
}

:host .zp-steps li + li {
  margin-top: 0.25rem;
}

:host .zp-get {
  color: var(--boba-accent, currentColor);
  font-weight: 600;
}

:host .zp-status {
  color: var(--boba-text);
}

:host .zp-status:empty {
  display: none;
}

:host .zp-remember {
  display: flex;
  gap: 0.375rem;
  align-items: flex-start;
  margin-bottom: 0.5rem;
  color: var(--boba-text-muted);
}

:host .zp-actions {
  display: flex;
  gap: 0.5rem;
}

:host .zp-actions button {
  font: inherit;
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .zp-actions button:disabled {
  opacity: 0.6;
  cursor: default;
}

:host .zp-suggested {
  margin-top: 0.75rem;
}

:host .zp-suggested-title,
:host .zp-item {
  margin: 0;
  font-weight: 600;
}

:host .zp-suggestions,
:host .zp-changes {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-wrap: anywhere;
}

:host .zp-suggestions > li {
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
}

:host .zp-reason {
  margin: 0.25rem 0;
  color: var(--boba-text-muted);
}

:host .zp-changes del {
  opacity: 0.75;
}

:host .zp-changes ins {
  font-weight: 600;
  text-decoration: none;
}

:host .zp-problem {
  margin: 0 0 0.375rem;
}

:host .zp-problem:empty,
:host .zp-suggested[hidden],
:host .zp-steps[hidden],
:host .zp-actions button[hidden],
:host .zp-remember[hidden] {
  display: none;
}
`,u=e({ZoteroPluginPanelComponent:()=>d}),d=class extends n{static tagName=`zotero-plugin-panel`;constructor(){super(c,l)}init(){let e=this.querySelector(`.zp-get`);e.href=t(`zotero/latex-emulator-zotero.xpi`);let n=this.querySelector(`.zp-remember-input`),c=this.querySelector(`.zp-connect`),l=this.querySelector(`.zp-disconnect`);n.addEventListener(`change`,()=>o.setRemember(n.checked)),c.addEventListener(`click`,()=>void o.connect()),l.addEventListener(`click`,()=>void o.disconnect());let u=this.closest(`details`);if(s&&!s.services.includes(`zotero-app`)){(u??this).hidden=!0;return}let d=()=>{(!u||u.open)&&o.check()};u?.addEventListener(`toggle`,d),d();let f=({status:e,remember:t,how:a,suggestions:o,suggestionProblem:s})=>{this.querySelector(`.zp-remember-text`).textContent=`Remember this connection ${r(a)}`.trim(),this.querySelector(`.zp-remember`).hidden=a===null,this.querySelector(`.zp-status`).textContent=i(e);let u=e.state===`connected`,d=e.state===`pairing`||e.state===`checking`;this.querySelector(`.zp-steps`).hidden=u,c.hidden=u,c.disabled=d,l.hidden=!u,this.renderSuggestions(o,s),n.checked=t,n.disabled=u||d};f(a.getState()),a.addEventListener(`change`,(e=>f(e.detail)))}renderSuggestions(e,t){this.querySelector(`.zp-suggested`).hidden=!e.length&&!t,this.querySelector(`.zp-problem`).textContent=t;let n=this.querySelector(`.zp-suggestion`),r=(...e)=>{let t=document.createElement(`li`);for(let n of e)if(typeof n==`string`)t.append(n);else{let e=document.createElement(n[0]);e.textContent=n[1],t.append(e)}return t};this.querySelector(`.zp-suggestions`).replaceChildren(...e.map(e=>{let t=n.content.firstElementChild.cloneNode(!0);t.querySelector(`.zp-item`).textContent=e.title||e.key,t.querySelector(`.zp-changes`).replaceChildren(...e.kind===`fix`?e.changes.map(e=>r(`${e.field}: `,...e.from?[[`del`,e.from],` `]:[],e.to?[`ins`,e.to]:`(empty)`)):e.duplicates.map(e=>r(`Merge in “${e.title||e.key}”, and move it to the trash`))),t.querySelector(`.zp-reason`).textContent=`${e.reason} (${e.by})`;for(let[n,r]of[[`.zp-accept`,!0],[`.zp-reject`,!1]])t.querySelector(n).addEventListener(`click`,()=>{for(let e of t.querySelectorAll(`button`))e.disabled=!0;o.decide(e.id,r)});return t}))}};customElements.get(d.tagName)||customElements.define(d.tagName,d);export{u as t};