import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{n}from"./assistant-service-fWr-bBon.js";import{y as r}from"./main-Dk7sOawh.js";import{l as i,n as a,r as o}from"./check-in-service-C0kTJSOd.js";var s=`<label class="check-in-on">
  <input type="checkbox" />
  <span>Check in on progress</span>
</label>
<div class="check-in-limit" hidden>
  <label>
    At most
    <input type="number" min="0" step="10000" inputmode="numeric" />
    tokens a month
  </label>
  <p class="check-in-used" role="status"></p>
</div>
`,c=`/* Check-ins in the assistant's settings (ADR 0096). */
:host {
  display: block;
  padding: 0 0.75rem;
  font-size: 0.8rem;
}

:host [hidden] {
  display: none;
}

:host .check-in-on {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

:host .check-in-on input:disabled + span {
  color: var(--boba-text-muted);
}

:host .check-in-limit {
  padding-left: 1.25rem;
}

:host input[type='number'] {
  width: 6.5rem;
  padding: 0.125rem 0.25rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
}

:host .check-in-used {
  margin: 0.125rem 0 0.25rem;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}
`,l=e({CheckInSettingsComponent:()=>u}),u=class extends t{static tagName=`check-in-settings`;constructor(){super(s,c)}init(){let e=this.querySelector(`[type=checkbox]`),t=this.querySelector(`[type=number]`),s=this.querySelector(`.check-in-limit`),c=this.querySelector(`.check-in-used`);e.addEventListener(`change`,()=>n.setCheckingIn(e.checked)),t.addEventListener(`change`,()=>{let e=Math.floor(t.valueAsNumber);e>=0?o(e):l()});let l=()=>{let{checkingIn:o,mayRead:l,settings:u}=n.store.getState(),d=a.getState();e.checked=o,e.disabled=!l,e.parentElement.title=l?`When you pause, it looks at how the document is coming along and chooses your top 3`:`Let the assistant read this document first.`,s.hidden=!o;let f=u.provider===`local`;t.parentElement.hidden=f,document.activeElement!==t&&(t.value=String(d.limit));let p=f?`${r.local.name} costs nothing: no limit.`:i(d,new Date);c.textContent!==p&&(c.textContent=p)};n.store.addEventListener(`change`,l),a.addEventListener(`change`,l),l()}};customElements.get(u.tagName)||customElements.define(u.tagName,u);export{l as t};