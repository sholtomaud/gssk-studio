import{t as e}from"./base-component-C_QmhJ9v.js";import"./latex-preview-CHdIqPws.js";import{t}from"./document-store-DQ-ZRPV_.js";import{t as n}from"./bib-store-p5D0bmRn.js";import{d as r,i,o as a,p as o,r as s,u as c}from"./review-MeNprH7i.js";import{v as l,y as u}from"./zotero-plugin-service-C4m-W3aH.js";var d=`<div class="review">
  <header class="review-bar">
    <h1 class="review-title">Review</h1>
    <span class="review-doc" aria-live="polite"></span>
    <label class="review-name">
      Your name
      <input class="review-name-input" type="text" autocomplete="name" />
    </label>
  </header>
  <p class="review-error" role="alert" hidden></p>
  <main class="review-panes">
    <section class="review-preview" aria-label="Document preview">
      <latex-preview></latex-preview>
    </section>
    <aside class="review-side" aria-label="Your comments">
      <p class="review-help">
        Select text in the document to comment on it. When you are done, send
        your comments back to the author as a link.
      </p>
      <form class="review-draft" aria-label="New comment" hidden>
        <blockquote class="review-quote draft-quote"></blockquote>
        <textarea
          class="review-input"
          rows="3"
          aria-label="Comment"
          placeholder="Comment… (Ctrl/⌘ Enter)"
        ></textarea>
        <div class="review-actions">
          <button type="submit" class="review-button primary">Comment</button>
        </div>
      </form>
      <ol class="review-comments" aria-label="Comments"></ol>
      <div class="review-send">
        <button type="button" class="review-button primary send-button">
          Send comments back
        </button>
        <p class="send-status" role="status"></p>
        <input
          class="review-input reply-link"
          type="text"
          readonly
          aria-label="Reply link"
          hidden
        />
      </div>
      <p class="review-note">
        The document came inside the link you opened; nothing was uploaded. Your
        comments stay in this tab until you send them.
      </p>
      <template class="comment-template">
        <li class="review-comment">
          <blockquote class="review-quote"></blockquote>
          <p class="review-text"></p>
          <button type="button" class="review-button remove">Remove</button>
        </li>
      </template>
    </aside>
  </main>
</div>
`,f=`/* The reviewer's page (ADR 0031): the shared document and their comments. */
:host {
  display: block;
  height: 100vh;
  height: 100dvh;
}

:host .review {
  display: flex;
  flex-direction: column;
  height: 100%;
}

:host .review-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid var(--boba-border);
  background: var(--boba-surface);
  min-width: 0;
}

:host .review-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

:host .review-doc {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--boba-text-muted);
  font-size: 0.875rem;
}

:host .review-name {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.8rem;
}

:host .review-name-input {
  width: 10rem;
  font: inherit;
  padding: 0.125rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .review-name-input:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .review-error {
  margin: 0;
  padding: 0.5rem 1rem;
  background: rgb(220 38 38 / 0.1);
  color: rgb(185 28 28);
}

:host .review-panes[hidden],
:host .review-error[hidden],
:host .review-draft[hidden],
:host .reply-link[hidden] {
  display: none;
}

:host .review-panes {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 20rem;
  min-height: 0;
}

:host .review-preview {
  min-width: 0;
  min-height: 0;
  display: flex;
}

:host .review-preview latex-preview {
  flex: 1;
}

:host .review-side {
  overflow-y: auto;
  padding: 0.75rem;
  border-left: 1px solid var(--boba-border);
  background: var(--boba-surface);
  font-size: 0.8rem;
}

:host .review-help,
:host .review-note,
:host .send-status {
  margin: 0 0 0.5rem;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .send-status:empty {
  display: none;
}

:host .review-comments {
  margin: 0 0 0.75rem;
  padding: 0;
  list-style: none;
}

:host .review-comment,
:host .review-draft {
  margin-bottom: 0.5rem;
  padding: 0.375rem 0.5rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-left: 3px solid rgb(217 119 6);
  border-radius: 0.25rem;
  background: var(--boba-bg);
}

:host .review-quote {
  margin: 0 0 0.25rem;
  color: var(--boba-text-muted);
  font-style: italic;
  overflow-wrap: anywhere;
}

:host .review-text {
  margin: 0 0 0.25rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

:host .review-input {
  box-sizing: border-box;
  width: 100%;
  margin-top: 0.25rem;
  font: inherit;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .review-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 0.25rem;
}

:host .review-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .review-button.primary {
  border-color: var(--boba-accent);
  background: var(--boba-accent);
  color: #fff;
}

:host .review-button:focus-visible,
:host .review-input:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

@media (max-width: 40rem) {
  :host .review-panes {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr auto;
  }
  :host .review-side {
    border-left: none;
    border-top: 1px solid var(--boba-border);
    max-height: 45vh;
  }
}
`,p=e=>`review-comments:${e}`;function m(e){try{let t=JSON.parse(sessionStorage.getItem(p(e))??`[]`);return Array.isArray(t)?t.filter(e=>typeof e?.quote==`string`&&typeof e?.text==`string`&&Number.isInteger(e?.occurrence)):[]}catch{return[]}}var h=class extends e{static tagName=`review-page`;constructor(){super(d,f)}init(){this.start()}async start(){let e=e=>this.querySelector(e),r=await c(o(location.hash));if(r)e(`.review-doc`).textContent=r.name,document.title=`Review: ${r.name}`,n.setState({sources:r.bib}),t.setState({source:r.source}),this.comments(r);else{let t=e(`.review-error`);t.textContent=`This review link is damaged or incomplete. Ask the author to send it again.`,t.hidden=!1,e(`.review-panes`).hidden=!0}}comments(e){let t=e=>this.querySelector(e),n=t(`.review-name-input`);n.value=l(`reviewer-name`)??``,n.addEventListener(`change`,()=>u(`reviewer-name`,n.value.trim()));let o=m(e.id),c=t(`.review-comments`),d=t(`.comment-template`),f=t(`.reply-link`),h=t(`.send-status`),g=t(`.send-button`),_=()=>{sessionStorage.setItem(p(e.id),JSON.stringify(o)),f.hidden=!0,h.textContent=``,v()},v=()=>{g.disabled=o.length===0,c.replaceChildren(...o.map((e,t)=>{let n=d.content.firstElementChild.cloneNode(!0);return n.querySelector(`.review-quote`).textContent=`“${e.quote}”`,n.querySelector(`.review-text`).textContent=e.text,n.querySelector(`.remove`).addEventListener(`click`,()=>{o=o.filter((e,n)=>n!==t),_()}),n}))};v();let y=t(`.review-draft`),b=t(`.draft-quote`),x=t(`.review-draft .review-input`),S=null,C=t(`latex-preview iframe`),w=()=>{let e=C.contentDocument;e&&e.addEventListener(`selectionchange`,()=>{let t=e.getSelection(),n=e.body;if(!t||t.isCollapsed||!t.rangeCount)return;let r=t.getRangeAt(0),i=e.createRange();i.selectNodeContents(n),i.setEnd(r.startContainer,r.startOffset);let o=a(i.toString(),t.toString());o&&(S=o,b.textContent=`“${o.quote}”`,y.hidden=!1)})};C.contentDocument?.readyState===`complete`&&C.contentDocument.compatMode===`CSS1Compat`?w():C.addEventListener(`load`,w,{once:!0});let T=()=>{S&&x.value.trim()&&(o=[...o,{...S,text:x.value.trim()}],S=null,x.value=``,y.hidden=!0,C.contentDocument?.getSelection()?.removeAllRanges(),_())};y.addEventListener(`submit`,e=>{e.preventDefault(),T()}),x.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),T())}),f.addEventListener(`focus`,()=>f.select()),g.addEventListener(`click`,async()=>{let t=n.value.trim();u(`reviewer-name`,t);let a=await r({id:e.id,name:e.name,reviewer:t,comments:o}),c=s(location.origin,window.BOBA_BASE_URL||`/`,a),l=!1;try{await navigator.clipboard.writeText(c),l=!0}catch{}f.value=c,f.hidden=!1,h.textContent=i(o.length,l)})}};customElements.get(h.tagName)||customElements.define(h.tagName,h);export{h as ReviewPageComponent};