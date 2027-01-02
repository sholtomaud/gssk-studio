import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{Vt as n}from"./workspace-service-D0U9HrQk.js";import{_ as r,g as i,v as a}from"./language-client-ChJHAJoK.js";import{n as o,r as s}from"./comments-service-Cyt850hy.js";import{t as c}from"./thread-work-service-DuX-VUj1.js";import{l}from"./editor-bridge-rxzWaN8k.js";import"./thread-actions-CRPTjwuz.js";var u=new class{deps;seen=null;constructor(e){this.deps=e;let t=()=>this.sync();e.changes.store.addEventListener(`change`,t),e.comments.store.addEventListener(`change`,t)}of(e){let{threads:t}=this.deps.comments.store.getState();return t.find(t=>t.change===e)??null}async start(e){let{comments:t,changes:n}=this.deps,{source:i,changes:o}=n.store.getState(),s=a(o).find(t=>t.id===e),c=n.passage(e);if(!s||!c)return null;let l=this.of(e);if(l)return l.status===`resolved`&&await t.resolve(l.id,!1,`you`),l.id;let{start:u,end:d,now:f,was:p}=c,m=r(s,i);return t.discuss(e,{start:u,end:d,quote:f||p},s.note?`${m} ${s.note}`:m,s.role)}sync(){let{comments:e,changes:t}=this.deps,n=e.store.getState(),r=t.store.getState(),{documentId:i}=r;if(!i||i!==n.documentId||r.source!==n.source||!t.isLoaded())return;let a=new Set(r.changes.map(e=>e.group)),o=this.seen?.documentId===i?this.seen.groups:null;this.seen={documentId:i,groups:a};let s=new Map,c=[];for(let e of n.threads){if(!e.change)continue;if(!a.has(e.change)){if(e.status===`resolved`)continue;s.set(e.id,{...e,status:`resolved`}),c.push(e.id);continue}let n=o&&!o.has(e.change)&&e.status===`resolved`,{start:r,end:i,now:l}=t.passage(e.change),u=e.anchor.start!==r||e.anchor.end!==i;(n||u)&&s.set(e.id,{...e,...n?{status:`open`}:{},anchor:{start:r,end:i,quote:l||e.anchor.quote}})}if(s.size){e.revise(e=>s.get(e.id)??e);for(let e of c)this.deps.settled(e)}}}({comments:o,changes:n,settled:e=>c.stop(e)});async function d(e,t){let n=await u.start(e);n&&c.reply(n,t)}var f=`<button
  type="button"
  class="change-text"
  title="Select this text in the editor"
>
  <span class="change-author"></span>
  <span class="change-list"></span>
  <span class="change-note" hidden></span>
</button>
<button type="button" class="change-more" aria-expanded="false" hidden>
  Show all
</button>
<ol class="change-messages" aria-label="Discussion" hidden></ol>
<form class="change-reply">
  <textarea
    class="change-input"
    rows="1"
    aria-label="Reply"
    placeholder="Reply…"
  ></textarea>
  <thread-actions></thread-actions>
  <div class="change-actions">
    <button type="button" class="change-button accept">Accept</button>
    <button type="button" class="change-button reject">Reject</button>
    <button type="submit" class="change-button reply">Reply</button>
  </div>
</form>
`,p=`/* One tracked change, or one suggestion's changes (ADR 0035). */
:host {
  display: block;
  box-sizing: border-box;
  padding: 0.375rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-left: 3px solid rgb(13 148 136);
  border-radius: 0.25rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font-size: 0.75rem;
  line-height: 1.4;
}

change-card.assistant {
  border-left-color: rgb(124 58 237);
}

change-card.focused {
  box-shadow: 0 1px 6px rgb(0 0 0 / 0.25);
}

:host .change-text {
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}

:host .change-author {
  font-weight: 600;
}

:host .change-line {
  display: block;
  white-space: pre-wrap;
}

:host .change-more {
  padding: 0;
  border: none;
  background: none;
  color: var(--boba-accent);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

:host .change-more[hidden] {
  display: none;
}

:host .change-old {
  text-decoration: line-through;
}

:host .change-note {
  display: block;
  margin-top: 0.125rem;
  font-style: italic;
  color: var(--boba-text-muted);
}

:host .change-note[hidden] {
  display: none;
}

:host .change-actions {
  display: flex;
  gap: 0.375rem;
  margin-top: 0.25rem;
}

:host .change-button {
  font: inherit;
  padding: 0.0625rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .change-button:hover {
  background: var(--boba-border);
}

:host .change-button:focus-visible,
:host .change-more:focus-visible,
:host .change-text:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host [hidden] {
  display: none;
}

:host .change-messages {
  margin: 0.25rem 0 0;
  padding: 0;
  list-style: none;
}

:host .change-message {
  margin-bottom: 0.25rem;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

:host .change-input {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin-top: 0.25rem;
  resize: vertical;
  font: inherit;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .change-input:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .change-button.reply {
  margin-left: auto;
}
`,m=e({ChangeCardComponent:()=>y,showChangeCards:()=>b}),h=160,g=e=>{let t=e.replace(/\n/g,`⏎`);return`“${t.length>h?`${t.slice(0,159)}…`:t}”`},_=new Set,v=new Map,y=class extends t{static tagName=`change-card`;group=null;constructor(){super(f,p)}talkChanged=()=>this.showTalk();connectedCallback(){super.connectedCallback(),o.store.addEventListener(`change`,this.talkChanged),c.store.addEventListener(`change`,this.talkChanged)}disconnectedCallback(){o.store.removeEventListener(`change`,this.talkChanged),c.store.removeEventListener(`change`,this.talkChanged)}init(){let e=()=>this.group?.id??``;this.querySelector(`.accept`).addEventListener(`click`,()=>void n.accept(e())),this.querySelector(`.reject`).addEventListener(`click`,()=>n.reject(e())),this.querySelector(`.change-text`).addEventListener(`click`,()=>{let[t]=this.group?.changes??[];t&&(l(t),n.focus(e()))}),this.querySelector(`.change-more`).addEventListener(`click`,()=>{_.delete(e())||_.add(e());let{source:t,focus:r}=n.store.getState();for(let n of document.querySelectorAll(`change-card`))n.group?.id===e()&&n.show(n.group,t,r===e())});let t=this.querySelector(`textarea`),r=()=>{let n=t.value;n.trim()&&(t.value=``,v.delete(e()),d(e(),n))};this.querySelector(`form`).addEventListener(`submit`,e=>{e.preventDefault(),r()}),t.addEventListener(`input`,()=>v.set(e(),t.value)),t.addEventListener(`focus`,()=>n.focus(e())),t.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),r())})}show(e,t,n){this.group=e,this.classList.toggle(`assistant`,e.author===`assistant`),this.classList.toggle(`focused`,n),this.querySelector(`.change-author`).textContent=s(e);let r=i(e,t),a=r.some(e=>Math.max(e.old.length,e.text.length)>h),o=a&&_.has(e.id),c=this.querySelector(`.change-more`);c.hidden=!a,c.textContent=o?`Show less`:`Show all`,c.setAttribute(`aria-expanded`,String(o)),this.querySelector(`.change-list`).replaceChildren(...r.map(e=>this.line(e,o?e=>`“${e}”`:g)));let l=this.querySelector(`.change-note`);l.textContent=e.note??``,l.hidden=!e.note;let u=this.querySelector(`textarea`),d=v.get(e.id)??``;u.value!==d&&(u.value=d),this.showTalk()}showTalk(){let{group:e}=this;if(!e)return;let t=e.author===`assistant`;this.querySelector(`textarea`).hidden=!t,this.querySelector(`.reply`).hidden=!t;let n=t?u.of(e.id):null,r=n?.messages.slice(1)??[],i=this.querySelector(`.change-messages`);i.hidden=!r.length;for(let e of r.slice(i.childElementCount)){let t=document.createElement(`li`);t.className=`change-message`;let n=document.createElement(`span`);n.className=`change-author`,n.textContent=s(e),t.append(n,` ${e.text}`),i.append(t)}let a=this.querySelector(`thread-actions`);n?a.show(n):a.hidden=!0}line({kind:e,old:t,text:n},r){let i=document.createElement(`span`);i.className=`change-line`;let a=document.createElement(`span`);return a.className=`change-old`,a.textContent=r(t),e===`inserted`?i.append(`Inserted ${r(n)}`):e===`deleted`?i.append(`Deleted `,a):i.append(`Replaced `,a,` with ${r(n)}`),i}};customElements.get(y.tagName)||customElements.define(y.tagName,y);function b(e,t,{source:n,focus:r}){let i=new Map([...e.querySelectorAll(`change-card`)].map(e=>[e.group?.id,e])),a=t.map(t=>{let a=i.get(t.id)??document.createElement(`change-card`);return i.delete(t.id),a.isConnected||e.append(a),a.show(t,n,t.id===r),a});for(let e of i.values())e.remove();return a.forEach((e,t)=>{let n=a[t+1];n&&!(e.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING)&&e.after(n)}),a}export{b as n,m as t};