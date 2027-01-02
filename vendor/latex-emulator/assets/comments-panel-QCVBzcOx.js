import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{c as n,n as r,r as i}from"./comments-service-B--fsfK3.js";import{l as a}from"./editor-bridge-ZDzlYIvc.js";import{h as o,u as s}from"./main-BKoWjywJ.js";import{t as c}from"./bib-store-COZoIg74.js";import{t as l}from"./document-store-B7Ain4wm.js";import{t as u}from"./workspace-store-BL8TxUtF.js";import{Kt as d,O as f,d as p,k as m}from"./workspace-service-hWdE8W23.js";import{t as h}from"./site-DlJyuJ5i.js";import{t as g}from"./ui-store-CE4NHXFG.js";import{a as _,c as v,f as y,l as b,n as x,p as S,s as C,t as w}from"./review-MeNprH7i.js";import{n as T,r as E}from"./submission-pass-By5XM4B9.js";import{t as D}from"./thread-work-service-Ct02GlzH.js";import{y as O}from"./language-client-maywqJ4U.js";import{n as k}from"./change-card-Drs58-9v.js";import"./thread-actions-DR05HiRR.js";import"./paper-reading-BMCXlrCD.js";import"./quality-panel-BP8suc1j.js";import"./style-panel-D7Imz3zW.js";import{r as A}from"./scroll-lock-service-ByGKm27G.js";var j=new o({link:``,status:``});async function M(){let{activeId:e,documents:t}=u.getState();if(!e)return;let n=t.find(t=>t.id===e)?.name??`document`,r=v({id:e,name:n,source:l.getState().source,bibSources:c.getState().sources}),i=new URL(h()),a=_(i.origin,i.pathname,await y(r)),o=!1;try{await navigator.clipboard.writeText(a),o=!0}catch{}j.setState({link:a,status:C(a.length,o)})}async function N(){let e=S(location.hash);e.startsWith(`comments=`)&&(history.replaceState(history.state,``,location.pathname+location.search),await P(e))}async function P(e){let t=await b(e),n=e=>{j.setState({status:e}),g.setState({explorerOpen:!0,sideView:`comments`})};if(!t){n(`That reply link is damaged or incomplete; ask for it again.`);return}let{documents:i,activeId:a}=u.getState();if(!i.some(e=>e.id===t.id)){n(`Those comments are on “${t.name}”, which isn’t in this browser. Open the link where you shared it from.`);return}if(a!==t.id&&await p.open(t.id),!await r.ready(t.id))return;let o=l.getState().source,{items:s,unmatched:c}=w(o,t.comments),d=await r.addReview(t.reviewer,s);n(x(t.reviewer,t.name,d,c))}var F=u.getState().activeId;u.addEventListener(`change`,()=>{let{activeId:e}=u.getState();e!==F&&(F=e,j.getState().link&&j.setState({link:``,status:``}))});var I=`<section class="comments" aria-label="Comments">
  <h2 class="comments-title">Comments</h2>
  <div class="share" aria-label="Share for feedback" role="group">
    <button type="button" class="comment-button share-button">
      Share for feedback
    </button>
    <p class="share-status" role="status"></p>
    <input
      class="comment-input share-link"
      type="text"
      readonly
      aria-label="Review link"
      hidden
    />
    <input
      class="comment-input reply-link"
      type="text"
      aria-label="A reviewer’s reply link"
      placeholder="Paste a reviewer’s reply link"
      autocomplete="off"
      spellcheck="false"
      hidden
    />
  </div>
  <submission-pass></submission-pass>
  <quality-panel></quality-panel>
  <paper-reading></paper-reading>
  <style-panel></style-panel>
  <div class="cite-check" aria-label="Citation check" role="group">
    <button type="button" class="comment-button cite-check-button">
      Check citations
    </button>
    <p class="cite-check-note">
      Looks for retractions (Crossref gets the DOIs), then asks the assistant’s
      model whether each source supports your sentence. The model gets the
      sentence and passages of the source from your Zotero.
    </p>
    <p class="cite-check-status" role="status"></p>
  </div>
  <div class="cite-check" aria-label="Originality" role="group">
    <button type="button" class="comment-button originality-button">
      Check originality
    </button>
    <p class="cite-check-note">
      Compares your text, on this device, with the papers you indexed in
      References and the abstracts of what you cite. OpenAlex gets the DOIs of
      cited works to find their abstracts. Your text isn’t sent anywhere.
    </p>
    <p class="cite-check-status originality-status" role="status"></p>
  </div>
  <label class="margin-switch">
    <input type="checkbox" class="margin-check" />
    Show beside the text
  </label>
  <select
    class="margin-dock"
    aria-label="Where the comments and changes go"
  ></select>
  <section class="changes" aria-label="Tracked changes" hidden>
    <h3 class="changes-title"></h3>
    <div class="comment-actions">
      <button type="button" class="comment-button accept-all">
        Accept all
      </button>
      <button type="button" class="comment-button reject-all">
        Reject all
      </button>
    </div>
    <div class="change-cards"></div>
  </section>
  <form class="comment-draft" aria-label="New comment" hidden>
    <blockquote class="comment-quote draft-quote"></blockquote>
    <textarea
      class="comment-input draft-input"
      rows="3"
      aria-label="Comment"
      placeholder="Comment… (Ctrl/⌘ Enter)"
    ></textarea>
    <div class="comment-actions">
      <button type="button" class="comment-button draft-cancel">Cancel</button>
      <button type="submit" class="comment-button primary">Comment</button>
    </div>
  </form>
  <p class="comments-empty">
    Select text in the editor and press Ctrl/⌘ Alt M (or right-click → Add
    Comment) to comment on it. Comments stay
    <span class="comments-where">in this browser and its backups</span>, never
    in the .tex.
  </p>
  <ol class="comment-threads" aria-label="Comment threads"></ol>
  <template class="thread-template">
    <li class="comment-thread">
      <button type="button" class="comment-quote thread-quote"></button>
      <ol class="comment-messages"></ol>
      <p class="thread-lost" hidden>Its text is no longer in the document.</p>
      <form class="thread-reply">
        <textarea
          class="comment-input reply-input"
          rows="2"
          placeholder="Reply…"
        ></textarea>
        <thread-actions></thread-actions>
        <div class="comment-actions">
          <button type="button" class="comment-button thread-resolve"></button>
          <button type="submit" class="comment-button">Reply</button>
        </div>
      </form>
    </li>
  </template>
  <template class="message-template">
    <li class="comment-message">
      <span class="message-author"></span>
      <span class="message-text"></span>
    </li>
  </template>
</section>
`,L=`/* The Comments view (ADR 0025). */
:host {
  display: block;
}

:host .comments {
  padding: 0 0.75rem 0.75rem;
  font-size: 0.8rem;
}

:host .comments-title {
  margin: 0.5rem 0 0.375rem;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--boba-text-muted);
}

:host .comments-empty {
  margin: 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .share,
:host .cite-check {
  margin-bottom: 0.5rem;
}

:host .share-status,
:host .cite-check-status,
:host .cite-check-note {
  margin: 0.25rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .margin-switch {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  margin-bottom: 0.5rem;
}

:host .margin-dock {
  display: block;
  width: 100%;
  margin-bottom: 0.5rem;
  padding: 0.25rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
}

:host .margin-dock[hidden] {
  display: none;
}

:host .changes {
  margin-bottom: 0.75rem;
}

:host .changes-title {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 600;
}

:host .change-cards {
  display: grid;
  gap: 0.375rem;
  margin-top: 0.375rem;
}

:host .changes[hidden],
:host .share-status:empty,
:host .cite-check-status:empty,
:host .share-link[hidden],
:host .comments-empty[hidden],
:host .comment-draft[hidden],
:host .thread-lost[hidden] {
  display: none;
}

:host .comment-threads,
:host .comment-messages {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .comment-thread,
:host .comment-draft {
  margin-bottom: 0.5rem;
  padding: 0.375rem 0.5rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-left: 3px solid rgb(217 119 6);
  border-radius: 0.25rem;
}

:host .comment-thread.focused {
  background: rgb(245 158 11 / 0.08);
}

:host .comment-thread.resolved {
  border-left-color: var(--boba-border);
  opacity: 0.75;
}

:host .comment-quote {
  display: block;
  width: 100%;
  margin: 0 0 0.25rem;
  padding: 0;
  border: none;
  background: none;
  text-align: left;
  font: inherit;
  font-style: italic;
  color: var(--boba-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

:host .comment-message {
  margin: 0.25rem 0;
  line-height: 1.4;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

:host .message-author {
  font-weight: 600;
  margin-right: 0.25rem;
}

:host .thread-lost {
  margin: 0.25rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .comment-input {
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

:host .comment-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.375rem;
  margin-top: 0.25rem;
}

:host .comment-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .comment-button.primary {
  border-color: var(--boba-accent);
  background: var(--boba-accent);
  color: #fff;
}

:host .comment-button:focus-visible,
:host .comment-quote:focus-visible,
:host .comment-input:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,R=e({CommentsPanelComponent:()=>B}),z=e=>{let t=e.replace(/\s+/g,` `).trim();return t.length>80?`${t.slice(0,79)}…`:t},B=class extends t{static tagName=`comments-panel`;constructor(){super(I,L)}init(){let e=e=>this.querySelector(e),t=e(`.comment-draft`),o=e(`.draft-quote`),c=e(`.draft-input`),l=e(`.comments-empty`),u=e(`.comment-threads`),p=e(`.thread-template`),h=e(`.message-template`),_=e(`.share-link`),v=e(`.share-status`);if(e(`.share-button`).addEventListener(`click`,()=>void M()),s!==null){e(`.comments-where`).textContent=`with your document`;let t=e(`.reply-link`);t.hidden=!1,t.addEventListener(`change`,()=>{let e=t.value.indexOf(`#`);e>=0&&P(S(t.value.slice(e).trim())),t.value=``})}_.addEventListener(`focus`,()=>_.select());let y=({link:e,status:t})=>{v.textContent=t,_.value=e,_.hidden=!e};y(j.getState()),j.addEventListener(`change`,(e=>y(e.detail)));let b=e(`.cite-check-button`);b.addEventListener(`click`,()=>{E.store.getState().running?E.stop():E.run()});let x=({running:t,status:n})=>{b.textContent=t?`Stop checking`:`Check citations`,e(`.cite-check-status`).textContent=n};x(E.store.getState()),E.store.addEventListener(`change`,(e=>x(e.detail)));let C=e(`.originality-button`);C.addEventListener(`click`,()=>{T.store.getState().running?T.stop():T.run()});let w=({running:t,status:n})=>{C.textContent=t?`Stop checking`:`Check originality`,e(`.originality-status`).textContent=n};w(T.store.getState()),T.store.addEventListener(`change`,(e=>w(e.detail)));let N=e(`.margin-check`);N.addEventListener(`change`,()=>g.setState({reviewMargin:N.checked}));let F=e(`.margin-dock`);for(let e of f)F.append(new Option(e.label,e.dock));F.addEventListener(`change`,()=>g.setState({reviewDock:m(F.value)}));let I=({reviewMargin:e,reviewDock:t})=>{N.checked=e,F.value=t,F.hidden=!e};I(g.getState()),g.addEventListener(`change`,(e=>I(e.detail))),e(`.accept-all`).addEventListener(`click`,()=>void d.acceptAll()),e(`.reject-all`).addEventListener(`click`,()=>d.rejectAll());let L=t=>{let n=O(t.changes);e(`.changes`).hidden=!n.length,e(`.changes-title`).textContent=`${n.length} tracked ${n.length===1?`change`:`changes`}`,k(e(`.change-cards`),n,t)};L(d.store.getState()),d.store.addEventListener(`change`,(e=>L(e.detail)));let R=()=>void r.addDraft(c.value);t.addEventListener(`submit`,e=>{e.preventDefault(),R()}),c.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),R()),e.key===`Escape`&&r.cancelDraft()}),e(`.draft-cancel`).addEventListener(`click`,()=>r.cancelDraft());let B=(e,t)=>{let n=p.content.firstElementChild.cloneNode(!0);n.dataset.thread=e.id,n.classList.toggle(`resolved`,e.status===`resolved`),n.classList.toggle(`focused`,t),n.setAttribute(`aria-label`,`Comment on “${z(e.anchor.quote)}”${e.status===`resolved`?`, resolved`:``}`);let o=r.isLost(e),s=n.querySelector(`.thread-quote`);s.textContent=`“${z(e.anchor.quote)}”`,s.title=o?e.anchor.quote:`Select this text in the editor`,s.disabled=o,s.addEventListener(`click`,()=>{r.focus(e.id),a(e.anchor)}),n.querySelector(`.thread-lost`).hidden=!o;let c=n.querySelector(`.comment-messages`);for(let t of e.messages){let e=h.content.firstElementChild.cloneNode(!0);e.classList.add(t.author),e.querySelector(`.message-author`).textContent=i(t),e.querySelector(`.message-text`).textContent=t.text,c.append(e)}let l=n.querySelector(`.thread-reply`),u=n.querySelector(`.reply-input`);u.setAttribute(`aria-label`,`Reply`);let d=()=>{u.value.trim()&&D.reply(e.id,u.value)};l.addEventListener(`submit`,e=>{e.preventDefault(),d()}),u.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),d())});let f=n.querySelector(`.thread-resolve`),m=e.status===`open`;return f.textContent=m?`Resolve`:`Reopen`,f.addEventListener(`click`,()=>void r.resolve(e.id,m,`you`)),n},V=({threads:e})=>e.filter(e=>!n(e)),H=e=>{let t=u.querySelectorAll(`.comment-thread thread-actions`);e.forEach((e,n)=>t[n]?.show(e))};D.store.addEventListener(`change`,()=>H(V(r.store.getState())));let U=null,W=e=>{t.hidden=!e.draft,e.draft&&e.draft!==U&&(o.textContent=`“${z(e.draft.quote)}”`,c.value=``,c.focus()),U=e.draft;let n=V(e);l.hidden=n.length>0||!!e.draft;let r=new Map([...u.querySelectorAll(`.comment-thread`)].map(e=>[e.dataset.thread,e.querySelector(`.reply-input`)])),i=document.activeElement;u.replaceChildren(...n.map(t=>{let n=B(t,t.id===e.focus),a=r.get(t.id),o=n.querySelector(`.reply-input`),s=a&&t.messages.at(-1)?.text===a.value.trim()&&a.value;return a&&!s&&(o.value=a.value),a&&a===i&&!s&&queueMicrotask(()=>o.focus()),n})),H(n)};A.store.addEventListener(`change`,()=>{let{passage:e}=A.store.getState();if(!e||this.contains(document.activeElement))return;let t=V(r.store.getState()).findIndex(t=>t.status===`open`&&t.anchor.start<e.end&&t.anchor.end>e.start);u.children[t]?.scrollIntoView({block:`nearest`})}),W(r.store.getState()),r.store.addEventListener(`change`,(e=>W(e.detail)))}};customElements.get(B.tagName)||customElements.define(B.tagName,B);export{N as n,R as t};