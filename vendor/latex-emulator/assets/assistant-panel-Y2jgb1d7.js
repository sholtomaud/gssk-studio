import{t as e}from"./base-component-C_QmhJ9v.js";import{n as t,u as n}from"./workspace-service-D0U9HrQk.js";import{i as r,r as i,t as a}from"./ui-store-KUBCkgnM.js";import{t as o}from"./bib-store-CBV3x4gC.js";import{t as s}from"./document-store-B1JuWNpv.js";import{_ as c,d as l,f as u,g as d,h as ee,i as f,m as p,n as m,o as h,p as g,r as te,s as _,u as ne}from"./assistant-service-fWr-bBon.js";import{v as re}from"./measure-layout-v-rNH1OM.js";import{r as ie}from"./cite-check-eXwoSKWi.js";import{b as ae,n as v,o as oe,y as se}from"./main-Dk7sOawh.js";import{n as ce,r as le,t as y}from"./review-controller-BuhNsvF0.js";import{a as ue,n as b,o as x,t as de}from"./paragraphs-CSxTlRKN.js";import{n as S}from"./shared-service-Dl4cVRAr.js";import{l as fe,n as C}from"./comments-service-Cyt850hy.js";import{t as w}from"./workspace-store-bg4drRWV.js";import{n as pe,r as me}from"./inline-service-Dxf513Mc.js";import{c as he,l as ge,n as T}from"./editor-bridge-rxzWaN8k.js";import{l as _e}from"./palette-service-CB0kTAI7.js";import"./edit-reply-BvxH1c_V.js";import"./check-in-settings-B27Am0mS.js";import"./shared-notes-DSD4TKKl.js";import"./focus-list-02wkA4EV.js";function ve({key:e,state:t,known:n,candidates:r,message:i}){let a=r.length?` The closest you have:`:``;switch(t){case`library`:return``;case`checking`:return`Looking for ${e} in Zotero…`;case`zotero`:return`${e} is in Zotero. Using this adds it to your references.`;case`missing`:return n?`${e} is in your references already, as ${n}.`:`${e} isn’t in your references or Zotero, so the work may not exist.${a}`;case`no-zotero`:return`${e} isn’t in your references. Connect Zotero (References → Zotero plugin) to look there too.${a}`;case`failed`:return`${e} isn’t in your references, and Zotero couldn’t be searched: ${i}${a}`;case`unchecked`:return`${e} isn’t in your references.${a}`}}var E=(e,t)=>e.length>t?`${e.slice(0,t)}…`:e,D=e=>typeof e==`string`?`“${E(e,60)}”`:Array.isArray(e)?`[${e.map(D).join(`, `)}]`:JSON.stringify(e);function ye(e){let t=Object.entries(e.input).map(([e,t])=>`${e}: ${D(t)}`).join(`, `);return`${e.name}(${t})`}function be(e){return`${e.isError?`✗`:`→`} ${E(e.content.replace(/\s+/g,` `),160)}`}var O=(e,t)=>n=>`${e} ${n} ${t}`,k=(e,t)=>[e,()=>e,t],A=[`Added a comment`,O(`Added`,`comments`),`add a comment`],j=[`Suggested a change`,O(`Suggested`,`changes`),`suggest a change`],M=k(`Read the document`,`read the document`),N={document_read:M,get_outline:M,get_node:M,get_source:M,check:k(`Checked the document`,`check the document`),export_project:k(`Read the project’s files`,`read the project’s files`),document_edit:j,propose_edit:j,apply_edit:[`Changed the text`,O(`Made`,`changes to the text`),`change the text`],save_version:k(`Saved a version`,`save a version`),comments_list:k(`Read the comments`,`read the comments`),comment_add:A,comment_reply:[`Replied to a comment`,O(`Replied to`,`comments`),`reply to a comment`],comment_resolve:[`Closed a comment`,O(`Closed`,`comments`),`close a comment`],section_suggest:[`Suggested a section`,O(`Suggested`,`sections`),`suggest a section`],section_revise:[`Revised a suggested section`,O(`Revised`,`suggested sections`),`revise a suggested section`],references_search:k(`Searched your references`,`search your references`),lookup_citation:k(`Looked up a citation`,`look up a citation`),references_duplicates:k(`Looked for duplicate references`,`look for duplicate references`),references_merge:k(`Merged duplicate references`,`merge duplicate references`),recall_papers:k(`Searched your papers`,`search your papers`),verify_doi:k(`Checked a DOI`,`check a DOI`),add_reference:[`Added a reference`,O(`Added`,`references`),`add a reference`],search_items:k(`Searched Zotero`,`search Zotero`),get_item:k(`Read an item in Zotero`,`read an item in Zotero`),get_annotations:k(`Read your annotations`,`read your annotations`),get_fulltext:k(`Read a paper in Zotero`,`read a paper in Zotero`),remember:k(`Noted what you said`,`note what you said`),zettel_create:[`Made a zettel`,O(`Made`,`zettels`),`make a zettel`]};function xe(e){if(Object.hasOwn(N,e))return N[e];let t=e.replace(/[_.:/-]+/g,` `).trim();return k(`Used “${t}”`,`use “${t}”`)}var P=[[/^No comment thread/,`it isn’t there any more`],[/quote (is not in|was not found)/,`the words it quoted aren’t there`],[/that quote occurs/i,`the words it quoted are there more than once`],[/hasn’t allowed you to read/,`it may not read this document. You can allow it in the assistant’s settings`],[/has changed since/,`the text had changed`],[/^Stopped before running/,`it was stopped`],[/^Not run/,`the answer ended first`]],F=e=>P.find(([t])=>t.test(e))?.[1]??/^(?=.*\bZotero\b)[^{}]{1,300}$/.exec(e)?.[0]??``;function I(e,t){let n=e?.input.thread_id;if(typeof n==`string`)return n;if(!/^(comment_add|section_suggest)$/.test(t.name))return null;try{let e=JSON.parse(t.content);return typeof e?.thread_id==`string`?e.thread_id:null}catch{return null}}function L(e,t){let n=[];for(let r of t){if(r.edit)continue;let t=e.find(e=>e.id===r.callId),[i,a,o]=xe(r.name),s=[...t?[ye(t)]:[r.name],be(r)],c=I(t,r),l=n.at(-1);if(!r.isError&&l&&!l.failed&&l.done===i){l.count++,c&&!l.threads.includes(c)&&l.threads.push(c);let e=l.threads.length||l.count;l.text=e>1?a(e):i,l.raw.push(...s);continue}let u=r.isError?F(r.content):``;n.push({text:r.isError?`Couldn’t ${o}${u?`: ${u}`:``}`:i,failed:!!r.isError,threads:c?[c]:[],raw:s,done:i,count:1})}return n.map(({text:e,failed:t,threads:n,raw:r})=>({text:e,failed:t,threads:n,raw:r}))}function Se(e){let t=e.map(()=>({hidden:!1,lines:[],working:!1})),n=null,r=()=>{n&&(t[n.at].lines=L(n.calls,n.results)),n=null},i=[];return e.forEach((a,o)=>{if(a.role!==`tool`){let n=a.role===`assistant`&&!a.content.trim();n||r(),i=a.role===`assistant`?a.toolCalls??[]:[];let s=new Set;for(let t=o+1;e[t]?.role===`tool`;t++)s.add(e[t].callId);t[o].working=i.some(e=>!s.has(e.id)),t[o].hidden=n&&i.length>0&&!t[o].working}else{if(a.edit)return r();t[o].hidden=!!n,n??={at:o,calls:[],results:[]},n.calls.push(...i.filter(e=>e.id===a.callId)),n.results.push(a)}}),r(),t}var Ce=`${g}\n\n${p}\n\n${de}`;async function R(e,t,n){let r=e.problem();if(r)throw Error(r);let i=ue({name:e.name(),source:t.source,paragraphs:t.paragraphs,index:t.index,threads:x(e.threads(),t.paragraphs[t.index]),told:e.told?.()}),a=await d({cfg:e.config(),system:Ce,history:[{role:`user`,content:i}],tools:e.tools(t),fetch:e.fetch,signal:n});if(a.error)throw Error(c(a.error));let o=a.history.at(-1);return(o?.role===`assistant`?o.content.trim():``).split(`
`)[0].trim()||`Reviewed.`}var z=(()=>{let e=null,t=()=>e??=v(()=>import(`./reviewed-db-Dp-T9EaZ.js`).then(e=>e.IndexedDbReviewed.open()),[],import.meta.url).catch(()=>new y);return{get:async e=>(await t()).get(e),put:async(e,n)=>(await t()).put(e,n),delete:async e=>(await t()).delete(e)}})(),B=new ce({reviewed:z,now:()=>Date.now(),setTimer:(e,t)=>setTimeout(e,t),clearTimer:e=>clearTimeout(e),review:(e,t)=>R({fetch:(e,t)=>fetch(e,t),config:()=>m.config(m.store.getState().settings.provider),problem:()=>m.reviewProblem(),name:()=>m.store.getState().documentName,told:S,threads:()=>C.store.getState().threads,tools:e=>{let t=e.paragraphs[e.index];return new _({...h,role:()=>`review`,scope:()=>b(s.getState().source,t.text,t.start)})}},e,t)});function V(e){e.documentId&&(e.documentId===B.store.getState().documentId?B.setOn(e.reviewing):B.openDocument(e.documentId,w.getState().activeSource,e.reviewing))}V(m.store.getState()),m.store.addEventListener(`change`,(e=>V(e.detail)));var H=s.getState().source;s.addEventListener(`change`,(e=>{e.detail.source!==H&&(H=e.detail.source,B.changed(H))}));var U=new Set;function W({documents:e}){let t=new Set(e.map(e=>e.id));for(let e of U)t.has(e)||z.delete(e);U=t}W(w.getState()),w.addEventListener(`change`,(e=>W(e.detail)));function we(e){return e.ready?e.mayRead?`${e.provider} gets this document${e.suggesting?`, also as you type`:``}`:`${e.provider} gets your messages, not the document`:`${e.provider} isn’t set up yet`}function Te(e){if(!e.mayRead)return`Only your messages are sent, not the document.`;let t=e.suggestModel&&` (${e.suggestModel})`,n=e.suggesting?` As you type, the text around the cursor goes there too${t}.`:``,r=e.checkingIn?` Now and then, headings, counts and what is waiting (comments too) go there${t} to choose what to do next.`:``;return`Each message sends this document’s source to ${e.provider}.${n}${r}`}var Ee=e=>e.includes(`Assistant setup`),De=class{dismissed=``;dismiss(e){this.dismissed=e}show(e){return e!==this.dismissed&&(this.dismissed=``),this.dismissed?``:e}},G=`<aside class="assistant" aria-labelledby="assistant-title">
  <div
    class="assistant-resize"
    role="separator"
    tabindex="0"
    aria-orientation="vertical"
    aria-label="Resize chat"
    title="Drag to resize (or use ← →)"
  ></div>
  <header class="assistant-header">
    <h2 class="assistant-title" id="assistant-title">Chat</h2>
    <span class="assistant-tools">
      <button
        type="button"
        class="assistant-icon assistant-settings-open"
        aria-label="Assistant settings"
        aria-haspopup="dialog"
        aria-expanded="false"
        aria-controls="assistant-settings"
        title="Provider, and what the assistant may do with this document"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 7h8M17 7h2M5 12h3M12 12h7M5 17h10M19 17h0" />
          <circle cx="15" cy="7" r="2" />
          <circle cx="10" cy="12" r="2" />
          <circle cx="17" cy="17" r="2" />
        </svg>
        <span class="assistant-badge" hidden></span>
      </button>
      <button
        type="button"
        class="assistant-icon assistant-clear"
        aria-label="Clear conversation"
        title="Clear this document’s conversation"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" />
        </svg>
      </button>
      <button
        type="button"
        class="assistant-icon assistant-pin"
        aria-label="Pin chat"
        aria-pressed="true"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 4h6l-1 5 3 3H7l3-3zM12 12v8" />
        </svg>
      </button>
      <button
        type="button"
        class="assistant-icon assistant-close"
        aria-label="Close chat"
        title="Close"
        data-command="toggle-assistant"
      >
        <span aria-hidden="true">×</span>
      </button>
    </span>
  </header>
  <div
    class="assistant-settings"
    id="assistant-settings"
    role="dialog"
    aria-label="Assistant settings"
    hidden
  >
    <div class="assistant-model">
      <label class="assistant-provider-label">
        <span class="visually-hidden">Provider</span>
        <select class="assistant-provider" aria-label="Provider"></select>
      </label>
      <span class="assistant-model-name"></span>
    </div>
    <label class="assistant-consent">
      <input type="checkbox" class="assistant-read" />
      <span>Let the assistant read this document</span>
    </label>
    <label class="assistant-consent">
      <input type="checkbox" class="assistant-review-on" />
      <span>Review as I write</span>
    </label>
    <label class="assistant-consent">
      <input type="checkbox" class="assistant-suggest-on" />
      <span>Suggest as I type (Tab accepts)</span>
    </label>
    <check-in-settings></check-in-settings>
    <shared-notes></shared-notes>
    <p class="assistant-consent-note"></p>
    <p class="assistant-review-status"></p>
    <div class="assistant-settings-links">
      <button type="button" class="assistant-link assistant-review-all">
        Review whole document
      </button>
      <button type="button" class="assistant-link assistant-setup-open">
        Assistant setup
      </button>
    </div>
  </div>
  <focus-list hidden></focus-list>
  <div class="assistant-scroll">
    <div class="assistant-empty">
      <p>Ask about your document, LaTeX or your writing.</p>
      <p class="assistant-empty-hint">
        Choose a provider and add its key in Assistant setup. A local llama.cpp
        server needs no key, and nothing leaves this computer.
      </p>
    </div>
    <ol class="assistant-messages" role="log" aria-label="Conversation"></ol>
  </div>
  <div class="assistant-problem" hidden>
    <p class="assistant-problem-text" role="status"></p>
    <button type="button" class="assistant-link assistant-problem-fix" hidden>
      Assistant setup
    </button>
    <button
      type="button"
      class="assistant-icon assistant-problem-dismiss"
      aria-label="Dismiss"
    >
      <span aria-hidden="true">×</span>
    </button>
  </div>
  <p class="assistant-error" role="alert" hidden></p>
  <div class="assistant-attach">
    <span class="assistant-attachment" hidden>
      <span class="assistant-attachment-label"></span>
      <button
        type="button"
        class="assistant-icon assistant-attachment-remove"
        aria-label="Don’t ask about the selection"
      >
        <span aria-hidden="true">×</span>
      </button>
    </span>
    <button
      type="button"
      class="assistant-link assistant-ask-selection"
      title="Send the selected lines with your next question"
      data-command="ask-selection"
      hidden
    ></button>
    <span
      class="assistant-quick"
      role="group"
      aria-label="Change the selected text"
      hidden
    ></span>
    <button
      type="button"
      class="assistant-link assistant-apply-all"
      hidden
    ></button>
    <button
      type="button"
      class="assistant-link assistant-open-plan"
      hidden
    ></button>
  </div>
  <form class="assistant-composer">
    <textarea
      class="assistant-input"
      rows="1"
      aria-label="Message the assistant"
      placeholder="Ask… (Ctrl/⌘ Enter to send)"
    ></textarea>
    <div class="assistant-actions">
      <button type="button" class="assistant-button assistant-stop" hidden>
        Stop
      </button>
      <button type="submit" class="assistant-button assistant-send">
        Send
      </button>
    </div>
  </form>
  <div class="assistant-meta">
    <button
      type="button"
      class="assistant-summary"
      title="Change this in the assistant’s settings"
    ></button>
    <button type="button" class="assistant-link assistant-review-stop" hidden>
      Stop reviewing
    </button>
  </div>
  <template class="message-template">
    <li class="message">
      <span class="message-role"></span>
      <div class="message-body"></div>
    </li>
  </template>
  <template class="action-template">
    <div class="action">
      <span class="action-text"></span>
      <ul class="action-links" hidden></ul>
      <details class="action-details">
        <summary>Details</summary>
        <pre class="action-raw"></pre>
      </details>
    </div>
  </template>
  <template class="code-template">
    <div class="message-code">
      <span class="code-actions">
        <button type="button" class="assistant-link code-insert">Insert</button>
        <button type="button" class="assistant-link code-copy">Copy</button>
      </span>
      <pre><code></code></pre>
      <div class="cite-notes" role="status"></div>
    </div>
  </template>
  <template class="edit-template">
    <div class="edit-card" role="group" aria-label="Suggested edit">
      <p class="edit-text"></p>
      <p class="edit-reason"></p>
      <div class="cite-notes" role="status"></div>
      <span class="edit-actions">
        <button type="button" class="assistant-link edit-apply">Apply</button>
        <button type="button" class="assistant-link edit-dismiss">
          Dismiss
        </button>
        <button type="button" class="assistant-link edit-show">
          Show in document
        </button>
      </span>
      <edit-reply></edit-reply>
      <span class="edit-status"></span>
    </div>
  </template>
  <template class="cite-note-template">
    <div class="cite-note">
      <p class="cite-note-text"></p>
      <ul class="cite-note-options"></ul>
    </div>
  </template>
</aside>
`,K=`/* The secondary side bar (ADR 0022): the Assistant's chat (ADR 0023). */
:host {
  display: block;
  position: relative;
  min-height: 0;
  border-left: 1px solid var(--boba-border);
  background: var(--boba-surface);
}

:host[hidden] {
  display: none;
}

:host .assistant {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

/* The left edge: a splitter, wide enough to grab. */
:host .assistant-resize {
  position: absolute;
  inset: 0 auto 0 -3px;
  width: 6px;
  z-index: 1;
  cursor: col-resize;
  touch-action: none;
}

:host .assistant-resize:hover,
:host .assistant-resize:focus-visible {
  background: var(--boba-accent);
  outline: none;
}

:host .assistant-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.25rem 0.5rem 0.25rem 0.75rem;
  border-bottom: 1px solid var(--boba-border);
}

/* The settings, over the top of the chat (#220). */
:host .assistant-settings {
  position: absolute;
  top: 2.5rem;
  left: 0.5rem;
  right: 0.5rem;
  z-index: 2;
  max-height: calc(100% - 3rem);
  overflow-y: auto;
  padding: 0.625rem 0;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  box-shadow: 0 4px 16px rgb(0 0 0 / 0.25);
}

:host .assistant-settings[hidden] {
  display: none;
}

:host .assistant-settings-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  padding: 0 0.75rem;
}

:host .assistant-settings-open {
  position: relative;
}

:host .assistant-badge {
  position: absolute;
  top: 0.125rem;
  right: 0.125rem;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: #f59e0b;
}

:host .assistant-badge[hidden] {
  display: none;
}

/* Why the reviewer or the suggestions stopped, until it is put away. */
:host .assistant-problem {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.375rem 0.25rem 0.75rem;
  border-top: 1px solid var(--boba-border);
  font-size: 0.75rem;
}

:host .assistant-problem[hidden],
:host .assistant-problem-fix[hidden] {
  display: none;
}

:host .assistant-problem-text {
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
}

:host .assistant-problem-fix {
  flex: none;
}

:host .assistant-title {
  margin: 0;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--boba-text-muted);
}

:host .assistant-tools {
  display: inline-flex;
  gap: 0.125rem;
}

:host .assistant-icon {
  width: 1.75rem;
  height: 1.75rem;
  display: inline-grid;
  place-items: center;
  padding: 0;
  border: none;
  border-radius: 0.25rem;
  background: transparent;
  color: var(--boba-text-muted);
  font-size: 1.1rem;
  cursor: pointer;
}

:host .assistant-icon svg {
  width: 1rem;
  height: 1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

:host .assistant-pin[aria-pressed='true'] {
  color: var(--boba-accent);
}

:host .assistant-pin[aria-pressed='true'] svg {
  fill: currentColor;
}

:host .assistant-icon:hover:not(:disabled) {
  background: var(--boba-border);
  color: var(--boba-text);
}

:host .assistant-icon:disabled {
  opacity: 0.4;
  cursor: default;
}

:host .assistant-icon:focus-visible,
:host .assistant-link:focus-visible,
:host .assistant-button:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .assistant-model {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.75rem 0.375rem;
  font-size: 0.8rem;
  min-width: 0;
}

:host .assistant-provider {
  font: inherit;
  max-width: 11rem;
  padding: 0.125rem 0.25rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .assistant-model-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--boba-text-muted);
  font-family: ui-monospace, monospace;
  font-size: 0.75rem;
}

:host .assistant-link {
  font: inherit;
  font-size: 0.75rem;
  padding: 0;
  border: none;
  background: none;
  color: var(--boba-accent);
  cursor: pointer;
  text-decoration: underline;
}

:host .assistant-consent {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0 0.75rem;
  font-size: 0.8rem;
}

:host .assistant-consent-note {
  margin: 0.375rem 0;
  padding: 0 0.75rem;
  font-size: 0.75rem;
  color: var(--boba-text-muted);
}

:host .assistant-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0.5rem 0.75rem;
}

:host .assistant-empty {
  font-size: 0.8125rem;
  line-height: 1.45;
}

:host .assistant-empty[hidden] {
  display: none;
}

:host .assistant-empty p {
  margin: 0 0 0.5rem;
}

:host .assistant-empty-hint {
  color: var(--boba-text-muted);
}

:host .assistant-messages {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .message {
  margin-bottom: 0.75rem;
  font-size: 0.8125rem;
  line-height: 1.5;
}

:host .message-role {
  display: block;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--boba-text-muted);
}

:host .message.user .message-body {
  padding: 0.375rem 0.5rem;
  border-radius: 0.375rem;
  background: var(--boba-bg);
}

:host .message-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

:host .message-code {
  position: relative;
  margin: 0.375rem 0;
}

:host .message-code pre {
  margin: 0;
  padding: 0.5rem;
  padding-top: 1.5rem;
  overflow-x: auto;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .code-actions {
  position: absolute;
  top: 0.25rem;
  right: 0.375rem;
  display: inline-flex;
  gap: 0.5rem;
  padding: 0 0.25rem;
  background: var(--boba-bg);
}

:host .assistant-link:disabled {
  color: var(--boba-text-muted);
  cursor: default;
  text-decoration: none;
}

:host .assistant-attach {
  padding: 0 0.75rem;
  font-size: 0.75rem;
}

:host .assistant-attach:has(> :not([hidden])) {
  padding-top: 0.375rem;
}

:host .assistant-attachment {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.125rem 0.125rem 0.125rem 0.5rem;
  border: 1px solid var(--boba-accent);
  border-radius: 0.25rem;
  color: var(--boba-text);
}

:host .assistant-attachment-label {
  flex: 1;
}

:host .assistant-quick {
  display: flex;
  flex-wrap: wrap;
  gap: 0.125rem 0.75rem;
}

:host .assistant-quick[hidden],
:host .assistant-apply-all[hidden],
:host .assistant-open-plan[hidden],
:host .assistant-attachment[hidden],
:host .assistant-ask-selection[hidden] {
  display: none;
}

:host .assistant-error {
  margin: 0;
  padding: 0.375rem 0.75rem;
  font-size: 0.8rem;
  color: #991b1b;
  background: #fef2f2;
  border-top: 1px solid #fecaca;
}

:host .assistant-error[hidden] {
  display: none;
}

/* One line that grows as you type, with Send beside it. */
:host .assistant-composer {
  display: flex;
  align-items: flex-end;
  gap: 0.375rem;
  padding: 0.5rem 0.75rem 0.25rem;
  border-top: 1px solid var(--boba-border);
}

:host .assistant-input {
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  resize: none;
  field-sizing: content;
  max-height: 40vh;
  font: inherit;
  font-size: 0.8125rem;
  line-height: 1.4;
  padding: 0.3125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

/* No growing there: room for a few lines, and a handle. */
@supports not (field-sizing: content) {
  :host .assistant-input {
    min-height: 3.5rem;
    resize: vertical;
  }
}

:host .assistant-actions {
  display: flex;
  gap: 0.375rem;
}

/* Who answers and what is sent there: always in view, never cut off. */
:host .assistant-meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0 0.75rem 0.5rem;
}

:host .assistant-meta .assistant-link {
  flex: none;
}

:host .assistant-summary {
  padding: 0;
  border: none;
  background: none;
  color: var(--boba-text-muted);
  font: inherit;
  font-size: 0.75rem;
  text-align: left;
  cursor: pointer;
}

:host .assistant-summary:hover {
  color: var(--boba-text);
  text-decoration: underline;
}

:host .assistant-summary:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .assistant-button {
  font: inherit;
  font-size: 0.8rem;
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .assistant-send {
  border-color: var(--boba-accent);
  background: var(--boba-accent);
  color: #fff;
}

:host .assistant-button[hidden] {
  display: none;
}

:host .visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* What the assistant did, in words (ADR 0097): quiet lines. */
:host .message.tool {
  margin: -0.5rem 0 0.5rem;
  font-size: 0.75rem;
  color: var(--boba-text-muted);
  overflow-wrap: anywhere;
}

:host .message[hidden] {
  display: none;
}

:host .action {
  display: flex;
  flex-wrap: wrap;
  column-gap: 0.5rem;
}

:host .action.failed .action-text {
  color: #b91c1c;
}

:host .action-links {
  display: contents;
  list-style: none;
}

:host .action-links[hidden] {
  display: none;
}

:host .action-details[open] {
  flex-basis: 100%;
}

:host .action-details summary {
  cursor: pointer;
}

:host .action-raw {
  margin: 0.25rem 0;
  font-family: ui-monospace, monospace;
  font-size: 0.7rem;
  white-space: pre-wrap;
}

/* The reviewing agent (ADR 0025 §3): where it is, in the settings. */
:host .assistant-consent input:disabled + span {
  color: var(--boba-text-muted);
}

:host .assistant-review-stop[hidden],
:host .assistant-review-status:empty {
  display: none;
}

:host .assistant-review-status {
  margin: 0 0 0.375rem;
  padding: 0 0.75rem;
  font-size: 0.75rem;
  color: var(--boba-text-muted);
  overflow-wrap: anywhere;
}

/* An edit the assistant proposes (ADR 0034): what goes and what comes. */
:host .message.tool.edit {
  margin: 0 0 0.5rem;
  font-family: inherit;
  font-size: 0.8125rem;
  color: var(--boba-text);
}

:host .edit-card {
  padding: 0.375rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-left: 3px solid var(--boba-accent);
  border-radius: 0.25rem;
}

:host .edit-card:not([data-status='pending']) {
  border-left-color: var(--boba-border);
}

:host .edit-text {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

:host .edit-text del {
  color: #991b1b;
  background: #fef2f2;
}

:host .edit-text ins {
  color: #166534;
  background: #f0fdf4;
  text-decoration: underline;
}

:host .edit-reason,
:host .edit-status {
  margin: 0.125rem 0 0;
  font-size: 0.75rem;
  color: var(--boba-text-muted);
}

:host .edit-reason:empty,
:host .edit-status:empty,
:host .edit-actions[hidden] {
  display: none;
}

:host .edit-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.25rem;
}

/* A citation in a suggestion that isn't in the library (ADR 0034). */
:host .cite-note {
  margin-top: 0.25rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  color: #92400e;
  background: #fffbeb;
  overflow-wrap: anywhere;
}

:host .cite-note[data-state='zotero'],
:host .cite-note[data-state='checking'] {
  color: var(--boba-text-muted);
  background: none;
  padding-left: 0;
}

:host .cite-note-text {
  margin: 0;
}

:host .cite-note-options {
  margin: 0;
  padding: 0;
  list-style: none;
}
`;function q(e){if(e.section)return e.section.title;let t=e.anchor.quote.replace(/\s+/g,` `).trim();return`“${t.length>50?`${t.slice(0,49)}…`:t}”`}var J=class extends e{static tagName=`assistant-panel`;constructor(){super(G,K)}init(){_e(this);let e=e=>this.querySelector(e),c=e(`.assistant-close`),d=e(`.assistant-pin`),p=e(`.assistant-clear`),h=e(`.assistant-resize`),g=e(`.assistant-provider`),_=e(`.assistant-model-name`),v=e(`.assistant-read`),ce=e(`.assistant-consent-note`),y=e(`.assistant-scroll`),ue=e(`.assistant-empty`),b=e(`.assistant-messages`),x=e(`.assistant-error`),de=e(`.assistant-composer`),S=e(`.assistant-input`),w=e(`.assistant-send`),E=e(`.assistant-stop`),D=e(`.action-template`),ye=e(`.message-template`),be=e(`.code-template`),O=e(`.assistant-attachment`),k=e(`.assistant-attachment-label`),A=e(`.assistant-ask-selection`),j=e(`.assistant-quick`),M=e(`.assistant-apply-all`),N=e(`.edit-template`),xe=e(`.cite-note-template`),P=e(`.assistant-review-on`),F=e(`.assistant-suggest-on`),I=e(`.assistant-review-all`),L=e(`.assistant-review-stop`),Ce=e(`.assistant-review-status`),R=e(`.assistant-settings`),z=e(`.assistant-settings-open`),V=e(`.assistant-summary`),H=e(`.assistant-problem`),U=e(`.assistant-problem-text`),W=e(`.assistant-problem-fix`),G=e=>{R.hidden=!e,z.setAttribute(`aria-expanded`,String(e)),e&&g.focus()},K=e=>{let t=e.target;R.hidden||R.contains(t)||z.contains(t)||V.contains(t)||G(!1)};z.addEventListener(`click`,()=>G(!!R.hidden)),V.addEventListener(`click`,()=>G(!!R.hidden)),document.addEventListener(`pointerdown`,K),document.addEventListener(`focusin`,K),this.addEventListener(`keydown`,e=>{e.key!==`Escape`||R.hidden||(e.preventDefault(),G(!1),z.focus())}),P.addEventListener(`change`,()=>m.setReviewing(P.checked)),F.addEventListener(`change`,()=>m.setSuggesting(F.checked)),I.addEventListener(`click`,()=>B.reviewWhole()),L.addEventListener(`click`,()=>B.stop());let J=()=>{let e=m.store.getState(),t=B.store.getState();P.checked=e.reviewing,P.disabled=!e.mayRead,I.disabled=!e.mayRead||t.whole;let n=e.mayRead?``:`Let the assistant read this document first.`;P.parentElement.title=n,I.title=n,F.checked=e.suggesting,F.disabled=!e.mayRead,F.parentElement.title=n,L.hidden=!t.whole&&t.reviewing===null;let r=me(pe.store.getState());Ce.textContent=[le(t),r].filter(Boolean).join(` `);let i=[t.error&&le(t),r].filter(Boolean).join(` `),a=Oe.show(i);H.hidden=!a,U.textContent!==a&&(U.textContent=a),W.hidden=!Ee(a);let o=!!i||!!m.providerProblem(e.settings.provider);z.querySelector(`.assistant-badge`).hidden=!o,z.setAttribute(`aria-label`,`Assistant settings${o?` (needs attention)`:``}`)},Oe=new De;e(`.assistant-problem-dismiss`).addEventListener(`click`,()=>{Oe.dismiss(U.textContent??``),J(),S.focus()}),B.store.addEventListener(`change`,J),pe.store.addEventListener(`change`,J),e(`.assistant-attachment-remove`).addEventListener(`click`,()=>{m.attach(null),S.focus()}),A.addEventListener(`click`,()=>{let{selection:e}=T.getState();e&&m.attach(e,{focus:!0})}),m.store.addEventListener(`focus-composer`,()=>S.focus());for(let{label:e,prompt:t}of u){let n=document.createElement(`button`);n.type=`button`,n.className=`assistant-link`,n.textContent=e,n.addEventListener(`click`,()=>{let{selection:e}=T.getState();e&&(m.attach(e),m.send(t,s.getState().source))}),j.append(n)}M.addEventListener(`click`,()=>{for(let e of f.pending())f.apply(e)});let Y=e(`.assistant-open-plan`);Y.addEventListener(`click`,()=>n.showView(`plan`));let X=()=>{let{explorerOpen:e,sideView:t}=a.getState(),n=C.store.getState().threads.filter(fe).length;Y.hidden=!n||e&&t===`plan`,Y.textContent=`See the plan: ${n} suggested ${n===1?`section`:`sections`}`};X(),C.store.addEventListener(`change`,X),a.addEventListener(`change`,X);let ke=e=>{let t=!!T.getState().selection;e.textContent=t?`Replace selection`:`Insert`,e.setAttribute(`aria-label`,t?`Replace the selection with this code`:`Insert this code at the cursor`),e.disabled=a.getState().readOnly},Ae=()=>{j.hidden=!T.getState().selection||m.store.getState().streaming},Z=({selection:e})=>{A.hidden=!e,Ae(),e&&(A.textContent=`Ask about the selection (${ee(e)})`);for(let e of b.querySelectorAll(`.code-insert`))ke(e)};c.addEventListener(`click`,()=>{n.closeAssistant(),document.querySelector(`.assistant-toggle`)?.focus()}),d.addEventListener(`click`,()=>n.setAssistantPinned(!a.getState().assistantPinned)),p.addEventListener(`click`,()=>void m.clear());let je=()=>{let e=a.getState();e.explorerOpen&&e.sideView===`assistant`||n.showView(`assistant`),G(!1)};e(`.assistant-setup-open`).addEventListener(`click`,je),W.addEventListener(`click`,je);let Me=e=>n.setAssistantWidth(e);h.addEventListener(`pointerdown`,e=>{e.preventDefault(),h.setPointerCapture(e.pointerId);let t=window.innerWidth-this.getBoundingClientRect().right,n=e=>Me(r(e.clientX+t,window.innerWidth)),i=()=>{h.removeEventListener(`pointermove`,n),h.removeEventListener(`pointerup`,i),h.removeEventListener(`pointercancel`,i)};h.addEventListener(`pointermove`,n),h.addEventListener(`pointerup`,i),h.addEventListener(`pointercancel`,i)}),h.addEventListener(`keydown`,e=>{let t=i(e.key,a.getState().assistantWidth,window.innerWidth);t!==null&&(e.preventDefault(),Me(t))}),h.setAttribute(`aria-valuemin`,`280`),h.setAttribute(`aria-valuemax`,`720`);let Ne=({assistantPinned:e,assistantWidth:t})=>{d.setAttribute(`aria-pressed`,String(e)),d.title=e?`Pinned: it has its own column where there is room. Unpin to let it float.`:`Floating; it closes when you go back to the editor. Pin it to give it its own column.`,h.setAttribute(`aria-valuenow`,String(t))};Ne(a.getState()),a.addEventListener(`change`,(e=>Ne(e.detail)));for(let e of oe?.assistant.providers??ae){let t=document.createElement(`option`);t.value=e,t.textContent=se[e].name,g.append(t)}g.addEventListener(`change`,()=>m.setProvider(g.value)),v.addEventListener(`change`,()=>m.allowReading(v.checked));let Pe=()=>{let e=S.value;e.trim()&&(S.value=``,m.send(e,s.getState().source))};de.addEventListener(`submit`,e=>{e.preventDefault(),Pe()}),S.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),Pe())}),E.addEventListener(`click`,()=>m.stop());let Fe=()=>y.scrollHeight-y.scrollTop-y.clientHeight<24,Q=new Map,Ie=(e,n,r)=>{let i=``,a=()=>{let o=t.keysIn(n()).map(e=>t.view(e)).filter(e=>e.state!==`library`),s=JSON.stringify(o);s!==i&&(i=s,e.replaceChildren(...o.map(e=>{let n=xe.content.firstElementChild.cloneNode(!0);n.dataset.state=e.state,n.querySelector(`.cite-note-text`).textContent=ve(e);let i=n.querySelector(`.cite-note-options`),o=(e,t,n)=>{let r=document.createElement(`li`),a=document.createElement(`button`);a.type=`button`,a.className=`assistant-link`,a.textContent=e,a.addEventListener(`click`,n),r.append(a,t?` ${t}`:``),i.append(r)};for(let n of e.candidates)o(`Use ${n.key}`,`${`${n.authors} ${n.year}`.trim()}, ${n.title}`,()=>{t.adopt(n),r(e.key,n.key),a()});return[`unchecked`,`no-zotero`,`failed`].includes(e.state)&&o(`Look in Zotero`,``,()=>void t.check(e.key)),n})))};Q.set(e,a),a()},Le=()=>{let e=Fe();for(let[e,t]of Q)e.isConnected?t():Q.delete(e);e&&(y.scrollTop=y.scrollHeight)};t.addEventListener(`change`,Le),o.addEventListener(`change`,Le);let Re={pending:``,applied:`Applied.`,dismissed:`Dismissed.`,gone:`Not applied: this text has changed since.`},ze=(e,t)=>{let n=N.content.firstElementChild.cloneNode(!0),r=e=>n.querySelector(e),i=()=>{let{before:e,removed:n,added:i,after:a}=re(t.quote,t.text),o=document.createElement(`del`);o.textContent=n;let s=document.createElement(`ins`);s.textContent=i,r(`.edit-text`).replaceChildren(e,o,s,a)};i(),r(`.edit-reason`).textContent=t.reason,n.dataset.status=t.status,r(`.edit-status`).textContent=Re[t.status];let o=t.status===`pending`;if(r(`.edit-actions`).hidden=!o,o){let e=r(`.edit-apply`);e.disabled=a.getState().readOnly,e.addEventListener(`click`,()=>f.apply(t)),r(`.edit-dismiss`).addEventListener(`click`,()=>f.dismiss(t)),r(`.edit-show`).addEventListener(`click`,()=>ge(t)),Ie(r(`.cite-notes`),()=>t.text,(e,n)=>{t.text=ie(t.text,e,n),i()})}e.replaceChildren(n);let s=r(`edit-reply`);s.edit=t,s.hidden=!o},Be=(e,t)=>{e.replaceChildren(...t.map(e=>{let t=D.content.firstElementChild.cloneNode(!0);t.classList.toggle(`failed`,e.failed),t.querySelector(`.action-text`).textContent=e.text;let n=t.querySelector(`.action-links`);n.hidden=!e.threads.length;for(let t of e.threads){let e=()=>C.store.getState().threads.find(e=>e.id===t),r=e(),i=document.createElement(`li`);if(n.append(i),!r||C.isLost(r)){i.textContent=r?`${q(r)} (its text is gone)`:`One that isn’t there any more`;continue}let a=document.createElement(`button`);a.type=`button`,a.className=`assistant-link`,a.textContent=q(r),a.addEventListener(`click`,()=>{let n=e();n&&(ge(n.anchor),C.focus(t))}),i.append(a)}return t.querySelector(`.action-raw`).textContent=e.raw.join(`
`),t}))},Ve=(e,n,r,i,a)=>{e.replaceChildren();for(let o of l(n)){if(o.kind===`text`){let t=document.createElement(`div`);t.className=`message-text`,t.textContent=o.text.replace(/^\n+|\n+$/g,``),t.textContent&&e.append(t);continue}let n=be.content.firstElementChild.cloneNode(!0),s=n.querySelector(`code`);s.textContent=o.text,o.lang&&(n.dataset.lang=o.lang);let c=n.querySelector(`.code-insert`);r===`user`?c.remove():(ke(c),c.addEventListener(`click`,()=>{he(o.text,a()),t.ensure(o.text)}),i||Ie(n.querySelector(`.cite-notes`),()=>o.text,(e,t)=>{o.text=ie(o.text,e,t),s.textContent=o.text}));let l=n.querySelector(`.code-copy`);l.setAttribute(`aria-label`,`Copy code`),l.addEventListener(`click`,()=>{navigator.clipboard?.writeText(o.text).then(()=>l.textContent=`Copied`,()=>l.textContent=`Copy failed`)}),e.append(n)}},He=e=>{let{threads:t}=C.store.getState();return JSON.stringify(e.map(e=>[e,e.threads.map(e=>{let n=t.find(t=>t.id===e);return n&&[q(n),C.isLost(n)]})]))},Ue=``,$=e=>{let t=e.settings.provider;g.value=t;let n=m.config(t);_.textContent=n.model||`server’s model`,_.title=n.model,v.checked=e.mayRead,v.disabled=!e.documentId;let r={provider:se[t].name,mayRead:e.mayRead,suggesting:e.suggesting,checkingIn:e.checkingIn,suggestModel:m.suggestConfig().model,ready:!m.providerProblem(t)};ce.textContent=Te(r),V.textContent=we(r);let i=Fe(),o=[...b.children],s=Se(e.messages);e.messages.forEach((t,n)=>{let r=o[n];r||(r=ye.content.firstElementChild.cloneNode(!0),b.append(r)),r.className=`message ${t.role}`,t.role===`tool`&&r.classList.toggle(`edit`,!!t.edit);let i=r.querySelector(`.message-role`);i.textContent=t.role===`user`?`You`:t.role===`tool`?``:`Assistant`,i.hidden=t.role===`tool`;let a=r.querySelector(`.message-body`),c=t.role===`tool`?t.edit?t.content:He(s[n].lines):s[n].working&&e.streaming?[t.content,`Working…`].filter(Boolean).join(`
`):t.content;r.hidden=s[n].hidden;let l=e.streaming&&n===e.messages.length-1,u=`${l&&t.role===`assistant`?`live `:``}${c}`;a.dataset.text!==u&&(a.dataset.text=u,t.role===`tool`&&t.edit?ze(a,t.edit):t.role===`tool`?Be(a,s[n].lines):Ve(a,c,t.role===`user`?`user`:`assistant`,l,()=>{let e=m.store.getState().messages[n];return e?.role===`assistant`?ne(e):null}))});for(let t of o.slice(e.messages.length))t.remove();ue.hidden=e.messages.length>0,b.setAttribute(`aria-busy`,String(e.streaming)),x.textContent=e.error,x.hidden=!e.error,w.hidden=e.streaming,E.hidden=!e.streaming,p.disabled=e.streaming||e.messages.length===0,e.draft&&e.draft!==Ue&&!S.value&&(S.value=e.draft),Ue=e.draft,Ae();let c=f.pending().length;M.hidden=c<2,M.disabled=a.getState().readOnly,M.textContent=`Apply all ${c} suggested edits`,O.hidden=!e.attachment,k.textContent=e.attachment?`Asking about ${ee(e.attachment)}; they are sent with your question.`:``,i&&(y.scrollTop=y.scrollHeight)};Z(T.getState()),T.addEventListener(`change`,(e=>Z(e.detail))),a.addEventListener(`change`,()=>Z(T.getState())),$(m.store.getState()),J(),m.store.addEventListener(`change`,J);let We=0;C.store.addEventListener(`change`,()=>{window.clearTimeout(We),We=window.setTimeout(()=>$(m.store.getState()),200)}),m.store.addEventListener(`change`,(e=>$(e.detail))),te.addEventListener(`change`,()=>{$(m.store.getState()),J()})}};customElements.get(J.tagName)||customElements.define(J.tagName,J);export{J as AssistantPanelComponent};