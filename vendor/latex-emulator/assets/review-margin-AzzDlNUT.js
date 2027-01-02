import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{A as n,Kt as r,O as i,k as a}from"./workspace-service-hWdE8W23.js";import{y as o}from"./language-client-maywqJ4U.js";import{n as s,r as c}from"./comments-service-B--fsfK3.js";import{t as l}from"./margin-view-DM2-AzDL.js";import{l as u}from"./editor-bridge-ZDzlYIvc.js";import{h as d}from"./main-BKoWjywJ.js";import{i as f,t as p}from"./ui-store-CE4NHXFG.js";import{t as m}from"./thread-work-service-Ct02GlzH.js";import{n as h}from"./change-card-Drs58-9v.js";import"./thread-actions-DR05HiRR.js";function g(e,t,n){let r=e.map(e=>e.top);if(t!==null)for(let i=t-1;i>=0;i--)r[i]=Math.min(r[i],r[i+1]-n-e[i].height);let i=0;for(let t=0;t<r.length;t++)r[t]=Math.max(r[t],i),i=r[t]+e[t].height+n;return r}var _=new d({on:!1,level:!1}),v=`<aside class="margin" aria-label="Review margin">
  <header class="margin-head">
    <h2 class="margin-title">Review</h2>
    <button type="button" class="margin-button accept-all">Accept all</button>
    <button type="button" class="margin-button reject-all">Reject all</button>
    <label class="margin-place" title="Where the comments and changes go">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 4h6l-1 5 3 3H7l3-3zM12 12v8" />
      </svg>
      <select aria-label="Where the comments and changes go"></select>
    </label>
    <button
      type="button"
      class="margin-button margin-hide"
      aria-label="Hide the margin"
      title="Hide the margin (show it again from the Comments view)"
    >
      ✕
    </button>
  </header>
  <p class="margin-empty" hidden>
    No comments or changes. Select text in the editor and press Ctrl/⌘ Alt M to
    comment on it.
  </p>
  <div class="margin-scroll">
    <div class="margin-cards">
      <form class="margin-card margin-draft" aria-label="New comment" hidden>
        <textarea
          class="margin-input"
          rows="3"
          aria-label="Comment"
          placeholder="Comment… (Ctrl/⌘ Enter)"
        ></textarea>
        <div class="margin-actions">
          <button type="button" class="margin-button draft-cancel">
            Cancel
          </button>
          <button type="submit" class="margin-button">Comment</button>
        </div>
      </form>
    </div>
  </div>
</aside>
<template class="thread-template">
  <article class="margin-card margin-thread">
    <ol class="margin-messages"></ol>
    <form class="margin-reply">
      <textarea
        class="margin-input"
        rows="1"
        aria-label="Reply"
        placeholder="Reply…"
      ></textarea>
      <thread-actions></thread-actions>
      <div class="margin-actions">
        <button type="button" class="margin-button thread-resolve">
          Resolve
        </button>
        <button type="submit" class="margin-button">Reply</button>
      </div>
    </form>
  </article>
</template>
<template class="message-template">
  <li class="margin-message">
    <span class="message-author"></span>
    <span class="message-text"></span>
  </li>
</template>
`,y=`/* The margin beside the editor: comments and tracked changes level with
   their text (ADR 0035). */
:host {
  display: flex;
  flex: 0 0 13.5rem;
  min-height: 0;
}

review-margin[hidden] {
  display: none;
}

:host .margin {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  border-left: 1px solid var(--boba-border);
  background: var(--boba-bg);
  font-size: 0.75rem;
}

/* At the foot, so the cards' tops stay level with the editor's lines. */
:host .margin-head {
  position: absolute;
  inset: auto 0 0 0;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.375rem;
  border-top: 1px solid var(--boba-border);
  background: var(--boba-surface);
}

/* Named where it is a panel of its own, at the window's edge (ADR 0094). */
:host .margin-title {
  display: none;
  margin: 0 0.25rem 0 0;
  font-size: 0.75rem;
  font-weight: 600;
}

review-margin.at-edge .margin-title {
  display: block;
}

/* A pin, with the list of places laid over it. */
:host .margin-place {
  position: relative;
  display: grid;
  place-items: center;
  width: 1.375rem;
  height: 1.375rem;
  margin-left: auto;
  border-radius: 0.25rem;
  color: var(--boba-text-muted);
}

:host .margin-place svg {
  width: 0.875rem;
  height: 0.875rem;
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.6;
  stroke-linejoin: round;
}

:host .margin-place.pinned {
  color: var(--boba-accent);
}

:host .margin-place.pinned svg {
  fill: currentcolor;
}

:host .margin-place:hover {
  background: var(--boba-border);
}

:host .margin-place:focus-within {
  outline: 2px solid var(--boba-accent);
}

:host .margin-place select {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  cursor: pointer;
}

:host .margin-empty {
  position: absolute;
  inset: 0 0 auto 0;
  margin: 0;
  padding: 0.75rem;
  color: var(--boba-text-muted);
  line-height: 1.4;
}

:host .margin-scroll {
  flex: 1;
  min-width: 0;
  margin-bottom: 2rem;
  overflow: hidden auto;
  scrollbar-width: none;
}

:host .margin-cards {
  position: relative;
}

:host .margin-cards > * {
  position: absolute;
  left: 0.375rem;
  right: 0.375rem;
}

:host .margin-card {
  box-sizing: border-box;
  padding: 0.375rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-left: 3px solid rgb(217 119 6);
  border-radius: 0.25rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  line-height: 1.4;
}

:host .margin-card.focused,
:host .margin-draft {
  z-index: 1;
  box-shadow: 0 1px 6px rgb(0 0 0 / 0.25);
}

:host .margin-card[hidden],
:host .margin-button[hidden],
:host .margin-empty[hidden] {
  display: none;
}

:host .margin-messages {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .margin-message {
  margin-bottom: 0.25rem;
  overflow-wrap: anywhere;
}

:host .message-text {
  white-space: pre-wrap;
}

:host .message-author {
  font-weight: 600;
}

:host .margin-input {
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

:host .margin-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.25rem;
  margin-top: 0.25rem;
}

:host .margin-button {
  font: inherit;
  padding: 0.0625rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  white-space: nowrap;
  cursor: pointer;
}

:host .margin-button:hover {
  background: var(--boba-border);
}

:host .margin-button:focus-visible,
:host .margin-input:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,b=e({ReviewMarginComponent:()=>j,attachText:()=>A,cardsOf:()=>k,placeNow:()=>D}),x=6,S=e=>e.key===`Enter`&&(e.ctrlKey||e.metaKey),C={},w={},T=new Set,E=()=>T.forEach(e=>e.update());function D(){let e=p.getState();return n({...e,marks:_.getState().on,edge:!!f(e,window.innerWidth)?.reviewAtEdge,editorWidth:C.editor?.pane.clientWidth??0,pageWidth:C.page?.pane.clientWidth??0})}var O=e=>e===`window`?p.getState().view===`preview`?`page`:`editor`:e,k=e=>{let t=()=>[...T].filter(t=>O(t.place)===e);return{scrolledTo:e=>t().forEach(t=>t.scrolledTo(e)),relayout:()=>t().forEach(e=>e.relayout())}};function A(e,t,n){C[e]={text:t,pane:n};let r=n.ownerDocument.defaultView;w[e]?.disconnect(),w[e]=new r.ResizeObserver(()=>r.requestAnimationFrame(E)),w[e].observe(n),E()}var j=class extends t{static tagName=`review-margin`;place=`editor`;scroller;list;draft;frame=0;constructor(){super(v,y)}init(){this.scroller=this.querySelector(`.margin-scroll`),this.list=this.querySelector(`.margin-cards`),this.draft=this.querySelector(`.margin-draft`);let e=(e,t)=>this.querySelector(e).addEventListener(`click`,t);e(`.accept-all`,()=>void r.acceptAll()),e(`.reject-all`,()=>r.rejectAll()),e(`.margin-hide`,()=>p.setState({reviewMargin:!1})),e(`.draft-cancel`,()=>s.cancelDraft());let t=this.draft.querySelector(`textarea`),n=()=>{t.value.trim()&&(s.addDraft(t.value),t.value=``)};this.draft.addEventListener(`submit`,e=>{e.preventDefault(),n()}),t.addEventListener(`keydown`,e=>{S(e)&&(e.preventDefault(),n()),e.key===`Escape`&&s.cancelDraft()}),this.scroller.addEventListener(`scroll`,()=>this.text?.setScrollTop(this.scroller.scrollTop)),this.listPlaces(),this.sizes.observe(this.draft),this.place=this.dataset.place??`editor`,this.classList.toggle(`at-edge`,this.place===`window`),T.add(this);let i=()=>this.update();for(let e of[s.store,r.store,m.store,p,_])e.addEventListener(`change`,i);window.addEventListener(`resize`,i),i()}get text(){return C[O(this.place)]?.text??null}listPlaces(){let e=this.querySelector(`select`);for(let{dock:t,label:n}of i)e.append(new Option(n,t));e.addEventListener(`change`,()=>{p.setState({reviewDock:a(e.value)}),[...T].find(e=>!e.hidden)?.querySelector(`select`).focus({preventScroll:!0})})}sizes=new ResizeObserver(()=>this.relayout());connectedCallback(){super.connectedCallback();let e=this.ownerDocument.defaultView;this.sizes.disconnect(),this.sizes=new e.ResizeObserver(()=>this.relayout());for(let e of this.list.children)this.sizes.observe(e)}update(){let e=s.store.getState(),t=r.store.getState(),n=e.threads.filter(l),i=o(t.changes),a=D(),c=O(a)===`page`;c!==_.getState().level&&_.setState({level:c});let{reviewDock:u}=p.getState(),d=n.length>0||i.length>0||!!e.draft,f=a===this.place&&(d||u!==`auto`);if(this.hidden=!f,!f)return;this.querySelector(`.margin-empty`).hidden=d,this.querySelector(`select`).value=u,this.querySelector(`.margin-place`).classList.toggle(`pinned`,u!==`auto`);for(let e of this.querySelectorAll(`.accept-all, .reject-all`))e.hidden=!i.length;h(this.list,i,t).forEach((e,t)=>{e.dataset.at=String(i[t].changes[0].start),this.sizes.observe(e)}),this.showThreads(n,t.focus?null:e.focus);let m=this.draft.hidden&&!!e.draft;this.draft.hidden=!e.draft,e.draft&&(this.draft.dataset.at=String(e.draft.start)),this.placeCards(),m&&this.draft.querySelector(`textarea`).focus({preventScroll:!0})}showThreads(e,t){let n=new Map([...this.list.querySelectorAll(`.margin-thread`)].map(e=>[e.dataset.thread,e]));for(let r of e){let e=n.get(r.id)??this.threadCard(r);n.delete(r.id),e.dataset.at=String(r.anchor.start),e.classList.toggle(`focused`,r.id===t);let i=e.querySelector(`.margin-messages`);for(let e of r.messages.slice(i.childElementCount)){let t=this.clone(`.message-template`);t.querySelector(`.message-author`).textContent=c(e),t.querySelector(`.message-text`).textContent=e.text,i.append(t)}e.querySelector(`thread-actions`).show(r)}for(let e of n.values())e.remove()}threadCard(e){let t=this.clone(`.thread-template`);t.dataset.thread=e.id;let n=e.anchor.quote.replace(/\s+/g,` `).trim();t.setAttribute(`aria-label`,`Comment on “${n.slice(0,80)}”`);let i=t.querySelector(`form`),a=t.querySelector(`textarea`),o=()=>{a.value.trim()&&(m.reply(e.id,a.value),a.value=``)};i.addEventListener(`submit`,e=>{e.preventDefault(),o()}),a.addEventListener(`keydown`,e=>{S(e)&&(e.preventDefault(),o())}),t.querySelector(`.thread-resolve`).addEventListener(`click`,()=>void s.resolve(e.id,!0,`you`));let c=()=>s.store.getState().threads.find(t=>t.id===e.id);return t.querySelector(`.margin-messages`).addEventListener(`click`,()=>{let t=c();t&&(u(t.anchor),s.focus(e.id))}),a.addEventListener(`focus`,()=>{r.focus(null),s.focus(e.id)}),this.list.append(t),this.sizes.observe(t),t}clone(e){return this.querySelector(e).content.firstElementChild.cloneNode(!0)}relayout(){cancelAnimationFrame(this.frame),this.frame=requestAnimationFrame(()=>this.placeCards())}placeCards(){let{text:e}=this;if(!e||this.hidden)return;let t=[...this.list.children].filter(e=>!e.hidden).sort((e,t)=>Number(e.dataset.at)-Number(t.dataset.at)),n=t.map(t=>({top:e.topOf(Number(t.dataset.at)),height:t.offsetHeight})),r=t.findIndex(e=>this.draft.hidden?e.classList.contains(`focused`):e===this.draft),i=g(n,r<0?null:r,x);t.forEach((e,t)=>e.style.top=`${i[t]}px`);let a=t.length?i.at(-1)+n.at(-1).height:0;this.list.style.height=`${Math.max(e.contentHeight(),a+x)}px`,this.scrolledTo(e.scrollTop())}scrolledTo(e){let{text:t,scroller:n}=this;t&&!this.hidden&&(e>=Math.max(0,t.contentHeight()-this.clientHeight)-1&&n.scrollTop>e||n.scrollTop!==e&&(n.scrollTop=e))}};customElements.get(j.tagName)||customElements.define(j.tagName,j);export{_ as a,b as i,k as n,D as r,A as t};