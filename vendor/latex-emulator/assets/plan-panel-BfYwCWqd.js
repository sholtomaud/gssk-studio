import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{n}from"./assistant-service-fWr-bBon.js";import{t as r}from"./thread-work-service-DuX-VUj1.js";import{n as i,r as a}from"./comments-service-Cyt850hy.js";import{d as o,u as s}from"./commands-service-CvncHv3b.js";import{n as c,r as l}from"./thread-actions-CRPTjwuz.js";import{l as u}from"./editor-bridge-rxzWaN8k.js";import{r as d}from"./scroll-lock-service-BkI5NWOq.js";import{t as f}from"./ui-store-KUBCkgnM.js";var p=`<section class="plan" aria-label="Plan">
  <div class="plan-head">
    <h2 class="plan-title">Plan</h2>
    <button type="button" class="plan-button plan-edit">Edit plan</button>
  </div>
  <form class="plan-doc" aria-label="Edit the plan" hidden>
    <textarea
      class="plan-input plan-doc-text"
      rows="16"
      spellcheck="true"
      aria-label="The plan, as Markdown"
      aria-describedby="plan-doc-help"
      placeholder="# Introduction
- What it should cover

## A subsection

# Discussion"
    ></textarea>
    <p class="plan-doc-help" id="plan-doc-help">
      # starts a section, ## a subsection. What you write under one is a note
      that never prints. A section you move takes its text with it.
    </p>
    <div class="plan-effect" role="status">
      <p class="plan-effect-title"></p>
      <ul class="plan-steps"></ul>
    </div>
    <div class="plan-actions">
      <button type="button" class="plan-button plan-doc-cancel">Cancel</button>
      <button type="submit" class="plan-button primary plan-doc-save">
        Save plan
      </button>
    </div>
  </form>
  <details class="plan-assistant">
    <summary>Ask the assistant for a plan</summary>
    <form class="plan-ask" aria-label="Suggest a plan">
      <textarea
        class="plan-input plan-goal"
        rows="2"
        aria-label="What should this article become?"
        placeholder="What should this article become? For example: expand it to 5,000 words."
      ></textarea>
      <div class="plan-actions">
        <button type="button" class="plan-button plan-stop" hidden>Stop</button>
        <button type="submit" class="plan-button primary plan-suggest">
          Suggest a plan
        </button>
      </div>
    </form>
  </details>
  <p class="plan-status" role="status"></p>
  <div class="plan-waiting" role="group" aria-label="The whole plan" hidden>
    <span class="plan-count"></span>
    <button type="button" class="plan-button plan-reject-all">
      Reject all
    </button>
    <button type="button" class="plan-button primary plan-approve-all">
      Approve all
    </button>
  </div>
  <p class="plan-empty">
    This document has no sections yet. Write a plan with Edit plan, ask the
    assistant for one, or write a \\section.
  </p>
  <div class="plan-loose" role="group" aria-label="Before the first section" hidden>
    <span class="plan-loose-title">Before the first section</span>
    <ul class="plan-todos" aria-label="TODOs"></ul>
  </div>
  <ol class="plan-rows" aria-label="Sections"></ol>
  <template class="row-template">
    <li class="plan-row">
      <div class="plan-line">
        <button
          type="button"
          class="plan-heading"
          title="Show this section in the text"
        ></button>
        <span class="plan-tag" hidden></span>
        <span class="plan-words"></span>
        <button type="button" class="plan-button plan-note-add">
          Add note
        </button>
      </div>
      <div class="plan-note" role="group" hidden>
        <p class="plan-note-text"></p>
        <div class="plan-actions">
          <button type="button" class="plan-button plan-note-remove">
            Remove
          </button>
          <button type="button" class="plan-button plan-note-edit">Edit</button>
        </div>
      </div>
      <button type="button" class="plan-others" hidden></button>
      <ul class="plan-todos" aria-label="TODOs" hidden></ul>
      <div class="plan-cards"></div>
    </li>
  </template>
  <template class="note-template">
    <form class="plan-note-form">
      <textarea
        class="plan-input"
        rows="3"
        placeholder="What this section should cover. Kept in the LaTeX as a comment: it never prints."
      ></textarea>
      <p class="plan-note-problem" role="alert"></p>
      <div class="plan-actions">
        <button type="button" class="plan-button plan-note-cancel">
          Cancel
        </button>
        <button type="submit" class="plan-button primary">Save note</button>
      </div>
    </form>
  </template>
  <template class="todo-template">
    <li>
      <button
        type="button"
        class="plan-todo"
        title="Show this comment in the LaTeX"
      >
        <span class="plan-todo-marker"></span>
        <span class="plan-todo-text"></span>
      </button>
    </li>
  </template>
  <template class="card-template">
    <article class="plan-card">
      <h3 class="plan-card-title"></h3>
      <p class="plan-about"></p>
      <ol class="plan-messages"></ol>
      <form class="plan-reply">
        <textarea
          class="plan-input"
          rows="1"
          aria-label="Reply"
          placeholder="Reply…"
        ></textarea>
        <div class="plan-actions">
          <button type="submit" class="plan-button">Reply</button>
        </div>
        <thread-actions></thread-actions>
      </form>
    </article>
  </template>
  <template class="message-template">
    <li class="plan-message">
      <span class="message-author"></span>
      <span class="message-text"></span>
    </li>
  </template>
</section>
`,m=`/* The Plan view (ADR 0084). */
:host {
  display: block;
}

:host .plan {
  padding: 0 0.75rem 0.75rem;
  font-size: 0.8rem;
}

:host .plan-title {
  margin: 0.5rem 0 0.375rem;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--boba-text-muted);
}

:host .plan-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

:host .plan-doc-text {
  min-height: 16rem;
  line-height: 1.5;
}

:host .plan-doc-help {
  margin: 0.25rem 0 0.5rem;
  color: var(--boba-text-muted);
  line-height: 1.4;
}

:host .plan-effect {
  margin: 0.375rem 0;
  line-height: 1.4;
}

:host .plan-effect-title {
  margin: 0;
}

:host .plan-steps {
  margin: 0;
  padding-left: 1rem;
  list-style: disc;
  overflow-wrap: anywhere;
}

/* What can't be had back by reading the plan. */
:host .plan-step-removes {
  font-weight: 600;
}

:host .plan-assistant {
  margin: 0.25rem 0 0.5rem;
}

:host .plan-assistant summary {
  margin-bottom: 0.25rem;
  cursor: pointer;
}

/* While the plan is edited as a whole, only that shows. */
:host .plan.editing > :not(.plan-head, .plan-doc) {
  display: none;
}

:host [hidden],
:host .plan-status:empty {
  display: none;
}

:host .plan-input {
  display: block;
  box-sizing: border-box;
  width: 100%;
  resize: vertical;
  font: inherit;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .plan-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.25rem;
  margin-top: 0.25rem;
}

:host .plan-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.0625rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  white-space: nowrap;
  cursor: pointer;
}

:host .plan-button:hover {
  background: var(--boba-border);
}

:host .plan-button.primary {
  border-color: var(--boba-accent);
  background: var(--boba-accent);
  color: #fff;
}

:host .plan-button.primary:hover {
  background: var(--boba-accent-hover);
}

:host .plan-status,
:host .plan-empty {
  margin: 0.375rem 0;
  color: var(--boba-text-muted);
  line-height: 1.4;
}

:host .plan-waiting {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.25rem;
  margin: 0.5rem 0;
  padding: 0.375rem 0;
  border-block: 1px solid var(--boba-border);
}

:host .plan-count {
  flex: 1 0 100%;
  white-space: nowrap;
}

:host .plan-rows,
:host .plan-todos,
:host .plan-messages {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .plan-row {
  margin-left: calc(var(--level) * 0.75rem);
}

:host .plan-line {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.375rem;
  padding: 0.1875rem 0;
}

:host .plan-heading,
:host .plan-others {
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  text-align: left;
  color: inherit;
  cursor: pointer;
}

:host .plan-heading {
  flex: 1 1 40%;
  min-width: 0;
  overflow-wrap: anywhere;
}

:host .plan-heading:hover,
:host .plan-others {
  text-decoration: underline;
}

:host .plan-words,
:host .plan-others,
:host .plan-tag {
  font-size: 0.7rem;
  color: var(--boba-text-muted);
  white-space: nowrap;
}

:host .plan-tag {
  padding: 0 0.3125rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.5rem;
}

:host .plan-note,
:host .plan-note-form {
  margin: 0.125rem 0 0.375rem;
}

:host .plan-note {
  padding-left: 0.5rem;
  border-left: 3px solid var(--boba-accent);
  line-height: 1.4;
}

:host .plan-note-text {
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

:host .plan-note-problem {
  margin: 0.25rem 0 0;
}

:host .plan-note-problem:empty {
  display: none;
}

:host .plan-loose {
  padding: 0.1875rem 0;
}

:host .plan-loose-title {
  color: var(--boba-text-muted);
}

/* As in the editor, where a comment is green. */
:host .plan-todo {
  display: block;
  width: 100%;
  padding: 0.0625rem 0 0.0625rem 0.5rem;
  border: none;
  border-left: 3px solid rgb(21 128 61);
  background: none;
  font: inherit;
  line-height: 1.4;
  text-align: left;
  color: inherit;
  overflow-wrap: anywhere;
  cursor: pointer;
}

:host .plan-todos li {
  margin: 0.125rem 0 0.25rem;
}

:host .plan-todo:hover .plan-todo-text {
  text-decoration: underline;
}

:host .plan-todo-marker {
  font-size: 0.7rem;
  font-weight: 600;
  color: rgb(21 128 61);
}

:host .plan-card {
  margin: 0.125rem 0 0.375rem;
  padding: 0.25rem 0.5rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-left: 3px solid rgb(217 119 6);
  border-radius: 0.25rem;
  line-height: 1.4;
}

:host .plan-row.suggested .plan-card {
  border: 1px dashed rgb(217 119 6);
}

:host .plan-card-title {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}

:host .plan-about {
  margin: 0.125rem 0;
  color: var(--boba-text-muted);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

:host .plan-message {
  margin: 0.125rem 0;
  padding: 0;
  overflow-wrap: anywhere;
}

:host .message-text {
  white-space: pre-wrap;
}

:host .message-author {
  font-weight: 600;
}

:host .plan-reply {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  column-gap: 0.25rem;
  margin-top: 0.25rem;
}

:host .plan-button:focus-visible,
:host .plan-input:focus-visible,
:host .plan-heading:focus-visible,
:host .plan-assistant summary:focus-visible,
:host .plan-todo:focus-visible,
:host .plan-others:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,h=e({PlanPanelComponent:()=>v}),g=e=>`${e.toLocaleString(`en`)} ${e===1?`word`:`words`}`,_=250,v=class extends t{static tagName=`plan-panel`;cards=new Map;timer;noteForm=null;drafts=new Map;checkTimer;asked=!1;constructor(){super(p,m)}init(){let e=e=>this.querySelector(e),t=e(`.plan-goal`),a=()=>{let e=l(t.value);if(e)return this.say(e);this.asked=!0,t.value=``,this.showAsking(n.store.getState())};e(`.plan-ask`).addEventListener(`submit`,e=>{e.preventDefault(),a()}),t.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),a())}),e(`.plan-stop`).addEventListener(`click`,()=>n.stop()),e(`.plan-approve-all`).addEventListener(`click`,()=>void c.approveAll()),e(`.plan-reject-all`).addEventListener(`click`,()=>void c.rejectAll()),this.initDoc(),n.store.addEventListener(`change`,(e=>this.showAsking(e.detail)));let{source:o,threads:s,documentId:u}=i.store.getState();i.store.addEventListener(`change`,()=>{let e=i.store.getState();e.documentId!==u&&(this.say(``),this.noteForm=null);let t=e.source!==o&&e.threads.length===s.length;({source:o,threads:s,documentId:u}=e),clearTimeout(this.timer),t?this.timer=setTimeout(()=>this.update(),_):this.update()}),r.store.addEventListener(`change`,()=>this.showWork());let p=this.isOpen();f.addEventListener(`change`,()=>{let e=p;p=this.isOpen(),this.stale&&this.update(),p&&!e&&requestAnimationFrame(()=>this.follow())}),d.store.addEventListener(`change`,()=>this.follow()),this.update()}stale=!1;isOpen(){let{explorerOpen:e,sideView:t}=f.getState();return e&&t===`plan`}places=[];follow(){let{passage:e}=d.store.getState();!e||this.stale||this.contains(document.activeElement)||(this.places.findLast(t=>t.start<=e.start)??this.places[0])?.line.scrollIntoView({block:`nearest`})}say(e){let t=this.querySelector(`.plan-status`);t.textContent!==e&&(t.textContent=e)}showAsking({streaming:e,error:t,documentId:n}){if(!this.asked)return;let r=n===i.store.getState().documentId;if(this.querySelector(`.plan-stop`).hidden=!e,this.querySelector(`.plan-suggest`).disabled=e,e)this.say(`The assistant is working on the plan…`);else{if(this.asked=!1,!r)return this.say(``);if(t)return this.say(t);this.say(c.waiting().length?``:`The assistant suggested nothing here: its answer is in the chat.`)}}update(){if(this.stale=!this.isOpen(),this.stale)return;let{source:e,threads:t,documentId:n}=i.store.getState();if(this.showDoc(n))return;let r=o(e,t),a=c.waiting().length;this.querySelector(`.plan-empty`).hidden=r.length>0,this.querySelector(`.plan-waiting`).hidden=!a;let l=this.querySelector(`.plan-loose`);this.showTodos(l,s(e)),l.hidden=l.querySelector(`.plan-todos`).hidden,this.querySelector(`.plan-count`).textContent=`${a} ${a===1?`suggestion`:`suggestions`} waiting`;let u=document.activeElement,d=this.cards;this.cards=new Map;let f=this.querySelector(`.plan-rows`);this.followNote(r),this.places=[],f.replaceChildren(...r.map(e=>this.row(e,d))),this.showWork(),u&&u!==document.activeElement&&f.contains(u)&&u.focus({preventScroll:!0})}initDoc(){let e=e=>this.querySelector(e),t=e(`.plan-doc-text`),n=()=>i.store.getState().documentId,r=()=>{this.drafts.delete(n()??``),this.update(),e(`.plan-edit`).focus()},a=async()=>{let e=n(),t=e&&this.drafts.get(e);if(!t)return;let i=await c.save(t.base,t.text);i?this.showEffect(i):n()===e?r():this.drafts.delete(e)};e(`.plan-edit`).addEventListener(`click`,()=>{let e=n();if(!e)return;let r=c.markdown();this.drafts.set(e,{base:r,text:r}),this.update(),t.focus(),t.setSelectionRange(0,0),t.scrollTop=0}),t.addEventListener(`input`,()=>{let e=this.drafts.get(n()??``);e&&(e.text=t.value),clearTimeout(this.checkTimer),this.checkTimer=setTimeout(()=>this.showCheck(),_)}),t.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),a())}),e(`.plan-doc`).addEventListener(`submit`,e=>{e.preventDefault(),a()}),e(`.plan-doc-cancel`).addEventListener(`click`,r)}showDoc(e){let t=this.drafts.get(e??``);if(this.querySelector(`.plan`).classList.toggle(`editing`,!!t),this.querySelector(`.plan-doc`).hidden=!t,this.querySelector(`.plan-edit`).hidden=!!t,!t)return!1;t.text===t.base&&(t.base=t.text=c.markdown());let n=this.querySelector(`.plan-doc-text`);return n.value!==t.text&&(n.value=t.text),this.showCheck(),!0}showCheck(){let e=this.drafts.get(i.store.getState().documentId??``);if(!e)return;let t=c.check(e.text);`problem`in t?this.showEffect(t.problem):t.steps.length?this.showEffect(`Saving will change the LaTeX:`,t.steps):this.showEffect(`Nothing to save yet.`)}showEffect(e,t=[]){this.querySelector(`.plan-effect-title`).textContent=e,this.querySelector(`.plan-steps`).replaceChildren(...t.map(e=>{let t=document.createElement(`li`);return t.textContent=e,t.classList.toggle(`plan-step-removes`,e.startsWith(`Remove `)),t}))}row(e,t){let n=this.clone(`.row-template`);n.style.setProperty(`--level`,String(e.level-1)),n.classList.toggle(`suggested`,!!e.thread);let r=e=>n.querySelector(e),a=e.thread?[e.thread]:e.comments;if(r(`.plan-cards`).append(...a.map(e=>this.card(e,t))),this.showTodos(n,e.todos??[]),e.thread)return r(`.plan-line`).remove(),r(`.plan-others`).remove(),r(`.plan-note`).remove(),n;let o=r(`.plan-heading`);o.textContent=[e.number,e.title].filter(Boolean).join(` `),o.addEventListener(`click`,()=>u(e.heading)),this.places.push({start:e.heading.start,line:r(`.plan-line`)}),this.showNote(n,e);let s=r(`.plan-tag`);s.hidden=!e.empty,e.empty&&(s.textContent=e.comments.some(e=>e.section?.added)?`approved, not written`:`not written`),r(`.plan-words`).textContent=e.empty?``:g(e.words);let c=r(`.plan-others`),l=e.others.length;return c.hidden=!l,l&&(c.textContent=`${l} ${l===1?`comment`:`comments`} in the text`),c.addEventListener(`click`,()=>{i.focus(e.others[0].id),u(e.others[0].anchor)}),n}followNote(e){let{noteForm:t}=this;if(!t)return;let n=e.filter(e=>!e.thread),r=n.findIndex(e=>e.id===t.id);t.index=r>=0?r:Math.min(t.index,n.length-1);let i=n[t.index]?.id;i&&(t.id=i)}showNote(e,{id:t,title:n,note:r}){let i=t=>e.querySelector(t),a=this.noteForm?.id===t?this.noteForm.form:null,o=i(`.plan-note`);i(`.plan-note-add`).hidden=!!r||!!a,i(`.plan-note-add`).setAttribute(`aria-label`,`Add note to “${n}”`),o.hidden=!r||!!a,o.setAttribute(`aria-label`,`Note on “${n}”`),i(`.plan-note-text`).textContent=r,a&&(a.querySelector(`textarea`).setAttribute(`aria-label`,`Note on “${n}”`),o.after(a));let s=()=>this.writeNote(t,r);i(`.plan-note-add`).addEventListener(`click`,s),i(`.plan-note-edit`).addEventListener(`click`,s),i(`.plan-note-remove`).addEventListener(`click`,()=>{this.say(c.setNote(t,``)??``),this.update()})}writeNote(e,t){let n=this.clone(`.note-template`),r=n.querySelector(`textarea`);r.value=t;let i=()=>{this.noteForm=null,this.update()},a=()=>{let e=c.setNote(this.noteForm.id,r.value);n.querySelector(`.plan-note-problem`).textContent=e??``,e||i()};n.addEventListener(`submit`,e=>{e.preventDefault(),a()}),n.querySelector(`.plan-note-cancel`).addEventListener(`click`,i),r.addEventListener(`keydown`,e=>{e.key===`Escape`&&i(),e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),a())}),this.noteForm={form:n,id:e,index:0},this.update(),r.focus()}showTodos(e,t){let n=e.querySelector(`.plan-todos`);n.hidden=!t.length,n.replaceChildren(...t.map(e=>{let t=this.clone(`.todo-template`);return t.querySelector(`.plan-todo-marker`).textContent=e.marker,t.querySelector(`.plan-todo-text`).textContent=e.text,t.querySelector(`button`).addEventListener(`click`,()=>u(e)),t}))}card(e,t){let n=t.get(e.id)??this.newCard(e.id);this.cards.set(e.id,n);let{section:r}=e,i=n.querySelector(`.plan-card-title`);i.textContent=r&&!r.added?r.title:``,i.hidden=!i.textContent;let o=n.querySelector(`.plan-about`);o.textContent=r?.about??``,o.hidden=!r?.about,n.setAttribute(`aria-label`,r&&!r.added?`Suggested section “${r.title}”`:`Comment on “${e.anchor.quote.slice(0,80)}”`);let s=n.querySelector(`.plan-messages`),c=e.messages.slice(+!!r);for(let e of c.slice(s.childElementCount)){let t=this.clone(`.message-template`);t.querySelector(`.message-author`).textContent=a(e),t.querySelector(`.message-text`).textContent=e.text,s.append(t)}return n}newCard(e){let t=this.clone(`.card-template`),n=t.querySelector(`textarea`),i=()=>{if(!n.value.trim())return;let{value:t}=n;n.value=``,r.reply(e,t)};return t.querySelector(`form`).addEventListener(`submit`,e=>{e.preventDefault(),i()}),n.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),i())}),t}showWork(){let{threads:e}=i.store.getState();for(let t of e)this.cards.get(t.id)?.querySelector(`thread-actions`)?.show(t)}clone(e){return this.querySelector(e).content.firstElementChild.cloneNode(!0)}};customElements.get(v.tagName)||customElements.define(v.tagName,v);export{h as t};