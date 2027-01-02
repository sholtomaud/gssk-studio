import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{a as n,n as r,t as i}from"./extensions-service-B-rb7bZl.js";import"./dictation-status-BkDBdE8x.js";var a=`<section class="extensions" aria-label="Extensions">
  <div class="extensions-header">
    <h2 class="extensions-title">Extensions</h2>
    <button type="button" class="extensions-button add-file">
      Add from a file…
    </button>
    <input
      class="extension-file"
      type="file"
      accept=".zip,application/zip"
      aria-label="Extension file"
      hidden
    />
  </div>
  <p class="extensions-note">
    An extension you add runs in a frame of its own. It can’t use the network,
    and gets only what is listed with it.
  </p>
  <form class="extension-pending" aria-label="Add this extension?" hidden>
    <h3 class="pending-title"></h3>
    <p class="pending-about"></p>
    <p class="pending-more" hidden>
      This version asks for more than the one you have.
    </p>
    <p class="pending-label">It will be able to:</p>
    <ul class="pending-permissions"></ul>
    <p class="extensions-note">Only add extensions from people you trust.</p>
    <div class="extension-actions">
      <button type="submit" class="extensions-button pending-add">Add</button>
      <button type="button" class="extensions-button pending-cancel">
        Cancel
      </button>
    </div>
  </form>
  <p class="extensions-status" role="status"></p>
  <ul class="extension-list"></ul>
  <template class="extension-template">
    <li class="extension">
      <label class="extension-switch">
        <input type="checkbox" />
        <span class="extension-name"></span>
      </label>
      <p class="extension-meta"></p>
      <p class="extension-about"></p>
      <p class="extension-problem" hidden></p>
      <ul class="extension-permissions"></ul>
      <div class="extension-actions"></div>
    </li>
  </template>
</section>
`,o=`/* The Extensions view (ADR 0069). */
:host {
  display: block;
}

:host .extensions {
  padding: 0 0.75rem 0.75rem;
  font-size: 0.8rem;
}

:host .extensions-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0.375rem 0;
}

:host .extensions-title {
  margin: 0;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--boba-text-muted);
}

:host .extensions-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .extensions-note,
:host .extensions-status,
:host .extension-meta,
:host .extension-about,
:host .extension-permissions,
:host .pending-about,
:host .pending-label,
:host .pending-more,
:host .pending-permissions {
  margin: 0.25rem 0;
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .extensions-note,
:host .extensions-status,
:host .extension-meta,
:host .extension-permissions {
  color: var(--boba-text-muted);
}

:host .extensions-status:empty,
:host .extension-actions:empty,
:host [hidden] {
  display: none;
}

:host .extension-pending {
  margin: 0.5rem 0;
  padding: 0.5rem;
  border: 1px solid var(--boba-accent);
  border-radius: 0.25rem;
}

:host .pending-title {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 600;
}

:host .pending-more,
:host .extension-problem {
  font-weight: 600;
}

:host .extension-problem {
  margin: 0.25rem 0;
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .extension-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .extension {
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
  overflow-wrap: anywhere;
}

:host .extension-switch {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-weight: 600;
}

:host .extension-permissions,
:host .pending-permissions {
  padding-left: 1rem;
  list-style: disc;
}

:host .extension-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.375rem;
}

:host :is(button, input):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,s=e({ExtensionsPanelComponent:()=>u}),c=e=>e.map(e=>{let t=document.createElement(`li`);return t.textContent=e,t});function l(e){return[[e.checkers,`checker`],[e.commands,`command`],[e.views,`view`],[e.tools,`assistant tool`],[e.packs,`submission pack`],[e.styles,`style profile`]].filter(([e])=>e.length).map(([e,t])=>`${e.length} ${t}${e.length>1?`s`:``}`).join(`, `)}var u=class extends t{static tagName=`extensions-panel`;constructor(){super(a,o)}init(){let e=e=>this.querySelector(e),t=e(`.extension-file`),a=e(`.extension-pending`),o=e(`.add-file`);o.hidden=!r(),o.addEventListener(`click`,()=>t.click()),t.addEventListener(`change`,async()=>{let[e]=t.files??[];t.value=``,e&&await i.open(new Uint8Array(await e.arrayBuffer()))}),a.addEventListener(`submit`,e=>{e.preventDefault(),i.add()}),e(`.pending-cancel`).addEventListener(`click`,()=>i.cancel());let s=null,l=t=>{e(`.extensions-status`).textContent=r()?t.status:`Your organisation has turned extensions off.`;let i=t.pending;if(a.hidden=!i,i&&i!==s){let{name:t,version:r,publisher:a,description:o}=i.manifest;e(`.pending-title`).textContent=i.replaces?`Replace ${t} ${i.replaces.version} with ${r}?`:`Add ${t} ${r}?`,e(`.pending-about`).textContent=`${o} By ${a}.`,e(`.pending-more`).hidden=!i.asksForMore,e(`.pending-permissions`).replaceChildren(...c(n(i.manifest))),e(`.pending-add`).textContent=i.replaces?`Replace`:`Add`,e(`.pending-add`).focus()}s=i,this.list(t.extensions)};l(i.store.getState()),i.store.addEventListener(`change`,(e=>l(e.detail)))}listed=``;list(e){let t=JSON.stringify(e.map(e=>[e.manifest.id,e.manifest.version,e.enabled,e.problem]));t!==this.listed&&(this.listed=t,this.querySelector(`.extension-list`).replaceChildren(...e.map(e=>this.item(e))))}item({manifest:e,shipped:t,enabled:r,problem:a}){let o=this.querySelector(`.extension-template`).content.firstElementChild.cloneNode(!0),s=o.querySelector(`input`);s.checked=r,s.addEventListener(`change`,()=>void i.enable(e.id,s.checked)),o.querySelector(`.extension-name`).textContent=e.name,o.querySelector(`.extension-meta`).textContent=`${e.version} · ${e.publisher} · ${t?`comes with the app`:`added by you`}`,o.querySelector(`.extension-about`).textContent=`${e.description} Adds: ${l(e)||`nothing`}.`,o.querySelector(`.extension-permissions`).replaceChildren(...c(n(e)));let u=o.querySelector(`.extension-problem`);u.hidden=!a||!r,u.textContent=`Stopped: ${a}`;let d=o.querySelector(`.extension-actions`);e.id===`dictation`&&r&&d.before(document.createElement(`dictation-status`));let f=(e,t,n=``)=>{let r=document.createElement(`button`);return r.type=`button`,r.className=`extensions-button`,r.textContent=e,r.title=n,r.addEventListener(`click`,t),d.append(r),r};if(r&&a&&f(`Start again`,()=>void i.enable(e.id,!0)),r&&!a)for(let t of e.commands)f(t.title,async()=>{let n=await i.command(e.id,t.id);this.querySelector(`.extensions-status`).textContent=n},t.about);return t||f(`Remove`,()=>void i.remove(e.id)).setAttribute(`aria-label`,`Remove ${e.name}`),o}};customElements.get(u.tagName)||customElements.define(u.tagName,u);export{s as t};