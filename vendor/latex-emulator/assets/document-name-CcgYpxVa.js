import{t as e}from"./base-component-C_QmhJ9v.js";import{t}from"./workspace-store-bg4drRWV.js";import{u as n}from"./workspace-service-D0U9HrQk.js";var r=`<span class="name-live" aria-live="polite">
  <button type="button" class="name-button" title="Rename the document" hidden>
    <span class="name-action">Rename the document:</span>
    <span class="name-text"></span>
  </button>
</span>
<input
  class="name-input"
  type="text"
  aria-label="Name of this document"
  spellcheck="false"
  hidden
/>
`,i=`/* The open document's name in the toolbar (#245). */
:host {
  display: flex;
  min-width: 0;
  flex: 0 1 auto;
}

:host .name-live {
  display: flex;
  min-width: 0;
}

:host .name-button,
:host .name-input {
  min-width: 0;
  box-sizing: border-box;
  padding: 0.25rem 0.5rem;
  border: 1px solid transparent;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--boba-text);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
}

:host .name-button {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: text;
}

:host .name-button:hover {
  border-color: var(--boba-border);
  background: var(--boba-bg);
}

:host .name-button:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: -2px;
}

:host .name-input {
  width: 22rem;
  border-color: var(--boba-accent);
  background: var(--boba-bg);
}

:host .name-button[hidden],
:host .name-input[hidden] {
  display: none;
}

/* What the button does, for screen readers. */
:host .name-action {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
`,a=class extends e{static tagName=`document-name`;constructor(){super(r,i)}init(){let e=this.querySelector(`.name-button`),r=this.querySelector(`.name-text`),i=this.querySelector(`.name-input`),a=null,o=()=>{let{documents:e,activeId:n}=t.getState();return e.find(e=>e.id===n)},s=()=>{let t=o();r.textContent=t?.name??``,e.hidden=!t||a!==null,i.hidden=a===null},c=e=>{let t=a;t!==null&&(a=null,s(),e&&n.rename(t,i.value))};e.addEventListener(`click`,()=>{let e=o();e&&(a=e.id,i.value=e.name,s(),i.focus(),i.select())}),i.addEventListener(`keydown`,t=>{t.isComposing||t.key!==`Enter`&&t.key!==`Escape`||(t.preventDefault(),c(t.key===`Enter`),e.focus())}),i.addEventListener(`blur`,()=>c(!0)),s(),t.addEventListener(`change`,s)}};customElements.get(a.tagName)||customElements.define(a.tagName,a);export{a as DocumentNameComponent};