import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{t as n}from"./roles-DG7xP_YC.js";import{t as r}from"./shared-service-0htC2fW4.js";var i=`<details class="notes">
  <summary class="notes-title"></summary>
  <p class="notes-about">
    Known in the chat, the comments and the review of this document only.
  </p>
  <ul class="notes-list"></ul>
  <form class="notes-add">
    <input
      type="text"
      class="notes-text"
      maxlength="200"
      aria-label="Tell the assistant something to remember"
      placeholder="Such as: British spelling"
    />
    <button type="submit" class="notes-button">Add</button>
  </form>
  <p class="notes-problem" role="status"></p>
</details>
<template class="note-template">
  <li class="note">
    <input type="text" class="notes-text" maxlength="200" aria-label="Note" />
    <button type="button" class="notes-button" aria-label="Remove this note">
      <span aria-hidden="true">×</span>
    </button>
  </li>
</template>
`,a=`/* What the author has told the assistant, in its settings (ADR 0099). */
:host {
  display: block;
  padding: 0.25rem 0.75rem 0;
  font-size: 0.8rem;
}

:host .notes-title {
  cursor: pointer;
}

:host .notes-about,
:host .notes-problem {
  margin: 0.125rem 0 0.25rem;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .notes-problem:empty {
  display: none;
}

:host .notes-list {
  max-height: 10rem;
  overflow-y: auto;
  /* Room for the focus ring. */
  margin: -3px;
  padding: 3px;
}

:host .note,
:host .notes-add {
  display: flex;
  gap: 0.25rem;
  margin-bottom: 0.25rem;
}

:host .notes-text {
  flex: 1;
  min-width: 0;
  padding: 0.125rem 0.25rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
}

:host .notes-button {
  padding: 0 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  cursor: pointer;
}

:host .notes-title:focus-visible,
:host .notes-text:focus-visible,
:host .notes-button:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,o=e({SharedNotesComponent:()=>s}),s=class extends t{static tagName=`shared-notes`;constructor(){super(i,a)}init(){let e=e=>this.querySelector(e),t=e(`.notes-add .notes-text`),i=e(`.notes-problem`),a=async()=>{i.textContent=await r.add({text:t.value,at:Date.now()})??``,i.textContent||(t.value=``)};e(`.notes-add`).addEventListener(`submit`,e=>{e.preventDefault(),t.value.trim()&&a()});let o=()=>{let{notes:t}=r.store.getState();e(`.notes-title`).textContent=`What you have told it${t.length?` (${t.length})`:``}`;let i=e(`.notes-list`),a=[...i.children];for(let e of a)t.some(t=>String(t.id)===e.dataset.note)||e.remove();for(let e of t){let t=(a.find(t=>t.dataset.note===String(e.id))??i.appendChild(this.row(e))).querySelector(`input`);t!==document.activeElement&&(t.value=e.text),t.title=e.role?`Said in ${n[e.role]}`:`You wrote this here`}};r.store.addEventListener(`change`,o),o()}row({id:e}){let t=this.querySelector(`.note-template`).content.firstElementChild.cloneNode(!0);t.dataset.note=String(e);let n=t.querySelector(`input`);return n.addEventListener(`change`,()=>void r.edit(e,n.value)),t.querySelector(`button`).addEventListener(`click`,()=>{this.querySelector(`summary`).focus(),r.edit(e,``)}),t}};customElements.get(s.tagName)||customElements.define(s.tagName,s);export{o as t};