import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{t as n}from"./thread-work-service-DuX-VUj1.js";import{Vt as r}from"./workspace-service-D0U9HrQk.js";import{n as i,r as a}from"./comments-service-Cyt850hy.js";import{a as o,c as s,i as c,o as l,s as u,t as d}from"./check-in-service-C0kTJSOd.js";import{l as f}from"./editor-bridge-rxzWaN8k.js";import{v as p,y as m}from"./zotero-plugin-service-_Vw2DLI2.js";import"./thread-actions-CRPTjwuz.js";function h({asking:e,problem:t,advice:n,askedAt:r},i){if(e)return`Checking in…`;if(t)return`Check-in: ${t}`;if(!n||r===null)return``;let a=new Date(r);return`Checked in ${a.toDateString()===i.toDateString()?a.toLocaleTimeString(`en-GB`,{hour:`2-digit`,minute:`2-digit`}):a.toLocaleDateString(`en-GB`,{day:`numeric`,month:`long`})}${n.note?`: ${n.note}`:``}`}var g=`<section class="focus" aria-label="What to focus on">
  <div class="focus-head">
    <button
      type="button"
      class="focus-fold"
      aria-expanded="true"
      aria-controls="focus-body"
    >
      <span class="focus-mark" aria-hidden="true">▾</span> Focus on
    </button>
    <button type="button" class="focus-link focus-answer"></button>
  </div>
  <div class="focus-body" id="focus-body">
    <ol class="focus-top"></ol>
    <p class="focus-since"></p>
    <p class="focus-check" role="status">
      <span class="focus-note"></span>
      <button type="button" class="focus-link focus-ask">Check now</button>
    </p>
    <div class="focus-step" role="group" aria-label="Needs your answer" hidden>
      <div class="focus-step-head">
        <span class="focus-place" aria-live="polite"></span>
        <span class="focus-steps">
          <button type="button" class="focus-button focus-prev">
            Previous
          </button>
          <button type="button" class="focus-button focus-next">Next</button>
          <button type="button" class="focus-link focus-back">
            Back to the list
          </button>
        </span>
      </div>
      <button
        type="button"
        class="focus-said"
        title="Select its text in the editor"
      ></button>
      <form class="focus-reply">
        <textarea
          class="focus-input"
          rows="1"
          aria-label="Your answer"
          placeholder="Reply…"
        ></textarea>
        <thread-actions></thread-actions>
        <button type="submit" class="focus-button focus-send">Reply</button>
      </form>
    </div>
  </div>
  <template class="item-template">
    <li class="focus-item">
      <button type="button" class="focus-title"></button>
      <span class="focus-why"></span>
    </li>
  </template>
</section>
`,_=`/* What to focus on, at the top of the chat (ADR 0095). */
:host {
  display: block;
  flex: none;
  max-height: 45%;
  overflow-y: auto;
  border-bottom: 1px solid var(--boba-border);
  font-size: 0.8125rem;
  line-height: 1.4;
}

focus-list[hidden],
:host [hidden] {
  display: none;
}

:host .focus {
  padding: 0.375rem 0.75rem;
}

:host .focus-head,
:host .focus-step-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0 0.75rem;
}

:host .focus-fold,
:host .focus-title,
:host .focus-said,
:host .focus-link {
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

:host .focus-fold {
  font-weight: 600;
}

:host .focus-fold[aria-expanded='false'] .focus-mark {
  display: inline-block;
  transform: rotate(-90deg);
}

:host .focus-link {
  color: var(--boba-accent);
  font-size: 0.75rem;
  text-decoration: underline;
}

:host .focus-top {
  margin: 0.25rem 0 0;
  padding-left: 1.25rem;
  list-style: decimal;
}

:host .focus-item {
  margin-bottom: 0.25rem;
}

:host .focus-title {
  overflow-wrap: anywhere;
}

:host .focus-title:hover,
:host .focus-said:hover {
  text-decoration: underline;
}

:host .focus-why {
  display: block;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

/* What changed since last time, and what the last check-in said. */
:host .focus-since,
:host .focus-check {
  margin: 0.125rem 0 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  overflow-wrap: anywhere;
}

:host .focus-place {
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .focus-steps {
  display: inline-flex;
  align-items: baseline;
  gap: 0.375rem;
}

:host .focus-said {
  display: block;
  margin: 0.375rem 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

:host .focus-input {
  display: block;
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
  font: inherit;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .focus-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.0625rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .focus-button:hover {
  background: var(--boba-border);
}

:host .focus-send {
  display: block;
  margin: 0.25rem 0 0 auto;
}

:host button:focus-visible,
:host .focus-input:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,v=e({FocusListComponent:()=>b}),y=`focus-folded`,b=class extends t{static tagName=`focus-list`;at=null;drafts=new Map;answered=!1;constructor(){super(g,_)}init(){let e=(e,t)=>this.querySelector(e).addEventListener(`click`,t);e(`.focus-fold`,()=>{m(y,this.folded()?``:`yes`),this.show()}),e(`.focus-answer`,()=>{m(y,``);let[e]=this.waiting();e&&this.open(e),this.querySelector(`.focus-next`).focus()}),e(`.focus-prev`,()=>this.move(-1)),e(`.focus-next`,()=>this.move(1)),e(`.focus-back`,()=>{this.at=null,this.show(),this.querySelector(`.focus-answer`).focus()}),e(`.focus-ask`,()=>void d.askNow()),e(`.focus-said`,()=>this.reveal(this.current()));let t=this.querySelector(`textarea`),r=()=>{let e=this.current()?.thread;if(!e||!t.value.trim())return;let r=t.value;t.value=``,this.drafts.delete(e),this.answered=!0,n.reply(e,r)};e(`thread-actions`,()=>this.answered=!0),this.querySelector(`form`).addEventListener(`submit`,e=>{e.preventDefault(),r()}),t.addEventListener(`input`,()=>{let e=this.current()?.thread;e&&this.drafts.set(e,t.value)}),t.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),r())});let i=()=>this.show();l.addEventListener(`change`,i),n.store.addEventListener(`change`,i),d.store.addEventListener(`change`,i),c.addEventListener(`change`,i),i()}folded=()=>!!p(y);waiting=()=>u(l.getState().items);current=()=>this.waiting().find(e=>e.key===this.at?.key)??null;move(e){this.answered=!1;let t=s(this.waiting(),this.at?.key??null,e,this.at?.index??0);t&&this.open(t)}open(e){let t=this.waiting().findIndex(t=>t.key===e.key);this.at={key:e.key,index:t},this.reveal(e),this.show()}reveal(e){e&&(e.range&&f(e.range,!!this.at),e.groups?r.focus(e.groups[0]):e.thread&&(r.focus(null),i.focus(e.thread)))}show(){let{items:e}=l.getState(),t=this.waiting(),{since:n}=c.getState(),r=d.store.getState();this.hidden=!e.length&&!n;let i=e=>this.querySelector(e),a=this.folded();if(i(`.focus-fold`).setAttribute(`aria-expanded`,String(!a)),i(`.focus-body`).hidden=a,this.at){let{key:e,index:n}=this.at,r=t.findIndex(t=>t.key===e);if(r>=0)this.at.index=r;else{let r=s(t,e,1,n),{answered:a}=this;if(this.answered=!1,r&&a)return this.open(r),this.querySelector(`textarea`).focus();r?this.at={key:r.key,index:t.findIndex(e=>e.key===r.key)}:(this.at=null,a&&i(`.focus-fold`).focus())}}let u=i(`.focus-answer`);u.textContent=`${t.length} ${t.length===1?`needs`:`need`} your answer`,u.hidden=!t.length||!!this.at&&!a,i(`.focus-top`).hidden=!!this.at,i(`.focus-since`).textContent=n,i(`.focus-since`).hidden=!n||!!this.at,i(`.focus-check`).hidden=!r.on||!!this.at;let f=h(r,new Date);i(`.focus-note`).textContent!==f&&(i(`.focus-note`).textContent=f),i(`.focus-ask`).hidden=r.asking||!e.length,i(`.focus-step`).hidden=!this.at,this.at?this.showStep(t):i(`.focus-top`).replaceChildren(...o(e,r.on?r.advice:null).map(e=>this.item(e)))}item(e){let t=this.querySelector(`.item-template`).content.firstElementChild.cloneNode(!0),n=t.querySelector(`.focus-title`);return n.textContent=e.title,n.addEventListener(`click`,()=>{if(!u([e]).length)return this.reveal(e);this.open(e),this.querySelector(`.focus-next`).focus()}),t.querySelector(`.focus-why`).textContent=x(e),t}showStep(e){let{index:t}=this.at,n=e[t],r=i.store.getState().threads.find(e=>e.id===n.thread);if(!r)return;this.querySelector(`.focus-place`).textContent=`${t+1} of ${e.length}${n.place?` · ${n.place}`:``}`;for(let t of this.querySelectorAll(`.focus-prev, .focus-next`))t.disabled=e.length<2;this.querySelector(`.focus-said`).textContent=S(r);let a=this.querySelector(`textarea`),o=this.drafts.get(r.id)??``;a.value!==o&&(a.value=o),this.querySelector(`thread-actions`).show(r)}},x=({title:e,why:t,place:n})=>n&&!e.includes(n)?`${t} In ${n}.`:t;function S(e){let t=e.messages.findLast(e=>e.author!==`you`)??e.messages[0];return`${a(t)}: ${t.text}`}customElements.get(b.tagName)||customElements.define(b.tagName,b);export{v as t};