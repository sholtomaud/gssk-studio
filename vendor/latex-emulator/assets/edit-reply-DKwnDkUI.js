import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{n}from"./assistant-service-DjNyPe-g.js";import{_ as r}from"./measure-layout-Nl0VPiKT.js";import{t as i}from"./document-store-DQ-ZRPV_.js";var a=`<form class="edit-reply-form">
  <textarea
    class="edit-reply-input"
    rows="1"
    aria-label="Reply"
    placeholder="Reply…"
  ></textarea>
  <button type="submit" class="edit-reply-send">Reply</button>
</form>
`,o=`/* Replying to an edit proposed in the chat (ADR 0092). */
:host {
  display: block;
  margin-top: 0.375rem;
}

edit-reply[hidden] {
  display: none;
}

:host .edit-reply-form {
  display: flex;
  align-items: flex-end;
  gap: 0.375rem;
}

:host .edit-reply-input {
  flex: 1;
  min-width: 0;
  box-sizing: border-box;
  resize: vertical;
  font: inherit;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .edit-reply-send {
  font: inherit;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .edit-reply-send:disabled {
  opacity: 0.5;
  cursor: default;
}

:host .edit-reply-send:hover:enabled {
  background: var(--boba-border);
}

:host .edit-reply-input:focus-visible,
:host .edit-reply-send:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,s=e({EditReplyComponent:()=>c}),c=class extends t{static tagName=`edit-reply`;edit=null;constructor(){super(a,o)}showBusy=()=>{let e=this.querySelector(`.edit-reply-send`);e.disabled=n.store.getState().streaming,e.title=e.disabled?`Wait for the assistant to finish, or stop it`:``};connectedCallback(){super.connectedCallback(),n.store.addEventListener(`change`,this.showBusy),this.showBusy()}disconnectedCallback(){n.store.removeEventListener(`change`,this.showBusy)}init(){let e=this.querySelector(`textarea`),t=()=>{if(!this.edit||!e.value.trim()||n.store.getState().streaming)return;let t=r(this.edit,e.value);e.value=``,n.send(t,i.getState().source)};this.querySelector(`form`).addEventListener(`submit`,e=>{e.preventDefault(),t()}),e.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),t())})}};customElements.get(c.tagName)||customElements.define(c.tagName,c);export{s as t};