import{t as e}from"./alerts-service-4wmMEDkc.js";import{t}from"./base-component-C_QmhJ9v.js";import{t as n}from"./ui-store-CE4NHXFG.js";import{D as r,E as i,d as a,y as o}from"./workspace-service-hWdE8W23.js";import{t as s}from"./extensions-service-B-rb7bZl.js";import{u as c}from"./main-BKoWjywJ.js";import{l}from"./palette-service-TwdzA0bF.js";var u=`<div
  class="activity-bar"
  role="tablist"
  aria-label="Side bar views"
  aria-orientation="vertical"
>
  <button
    type="button"
    role="tab"
    class="activity"
    data-view="explorer"
    data-command="view-explorer"
    aria-controls="side-view-explorer"
    title="Explorer: documents and images"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 5.5A1.5 1.5 0 0 1 5.5 4H9l2 2h7.5A1.5 1.5 0 0 1 20 7.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z"
      />
    </svg>
    <span class="activity-name">Explorer</span>
  </button>
  <button
    type="button"
    role="tab"
    class="activity"
    data-view="versions"
    data-command="view-versions"
    aria-controls="side-view-versions"
    title="Versions"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5V12l3 2" />
    </svg>
    <span class="activity-name">Versions</span>
  </button>
  <button
    type="button"
    role="tab"
    class="activity"
    data-view="plan"
    data-command="view-plan"
    aria-controls="side-view-plan"
    title="Plan: the article’s sections, and those the assistant suggests"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 6h14M9 10.5h10M9 15h10M5 19.5h14" />
    </svg>
    <span class="activity-name">Plan</span>
  </button>
  <button
    type="button"
    role="tab"
    class="activity"
    data-view="references"
    data-command="view-references"
    aria-controls="side-view-references"
    title="References: .bib library, DOI and Zotero"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 4.5h4v15H5zM10 4.5h4v15h-4zM15.2 5.3l3.8-1 3.6 14.3-3.8 1z" />
    </svg>
    <span class="activity-name">References</span>
  </button>
  <button
    type="button"
    role="tab"
    class="activity"
    data-view="zettels"
    data-command="view-zettels"
    aria-controls="side-view-zettels"
    title="Zettels: your notes in Zotero, and the paragraphs that draw on them"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8.5 7h7M7.4 8.6l3.4 7.2M16.6 8.6l-3.4 7.2" />
      <circle cx="6.5" cy="7" r="2" />
      <circle cx="17.5" cy="7" r="2" />
      <circle cx="12" cy="17.5" r="2" />
    </svg>
    <span class="activity-name">Zettels</span>
  </button>
  <button
    type="button"
    role="tab"
    class="activity"
    data-view="storage"
    data-command="view-storage"
    aria-controls="side-view-storage"
    title="Storage: backup, restore and folders"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <ellipse cx="12" cy="6" rx="7" ry="2.5" />
      <path
        d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"
      />
    </svg>
    <span class="activity-name">Storage</span>
    <span class="activity-badge" hidden></span>
  </button>
  <button
    type="button"
    role="tab"
    class="activity"
    data-view="comments"
    data-command="view-comments"
    aria-controls="side-view-comments"
    title="Comments on this document"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M8 9h8M8 12h5" />
    </svg>
    <span class="activity-name">Comments</span>
  </button>
  <button
    type="button"
    role="tab"
    class="activity"
    data-view="career"
    data-command="view-career"
    aria-controls="side-view-career"
    title="Career: where each paper is"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 8h16v11.5H4zM9 8V5h6v3M4 13h16M12 11.8v2.4" />
    </svg>
    <span class="activity-name">Career</span>
    <span class="activity-badge" hidden></span>
  </button>
  <button
    type="button"
    role="tab"
    class="activity"
    data-view="assistant"
    data-command="view-assistant"
    aria-controls="side-view-assistant"
    title="Assistant setup: providers, keys and models"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 7h8M17 7h2M5 12h3M12 12h7M5 17h10M19 17h0" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="17" cy="17" r="2" />
    </svg>
    <span class="activity-name">Assistant setup</span>
  </button>
  <button
    type="button"
    role="tab"
    class="activity"
    data-view="extensions"
    data-command="view-extensions"
    aria-controls="side-view-extensions"
    title="Extensions: add checkers, packs, views and tools"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M10 5.5a2 2 0 0 1 4 0V8h4.5v4H17a2 2 0 0 0 0 4h1.5v3.5h-13V16H7a2 2 0 0 0 0-4H5.5V8H10z"
      />
    </svg>
    <span class="activity-name">Extensions</span>
  </button>
</div>
<!-- An extension's view (ADR 0069), after the app's own. -->
<template class="extension-tab">
  <button type="button" role="tab" class="activity">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path /></svg>
    <span class="activity-letter" aria-hidden="true"></span>
    <span class="activity-name"></span>
  </button>
</template>
`,d=`/* The activity bar (ADR 0022): icons choosing the primary side bar's view. */
:host {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid var(--boba-border);
  background: var(--boba-surface);
}

:host .activity-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding-top: 0.375rem;
  min-height: 0;
  overflow: hidden auto;
  scrollbar-width: none;
}

:host .activity {
  position: relative;
  width: 2.5rem;
  height: 2.5rem;
  display: grid;
  place-items: center;
  padding: 0;
  border: none;
  border-left: 2px solid transparent;
  border-radius: 0;
  background: transparent;
  color: var(--boba-text-muted);
  cursor: pointer;
}

:host .activity svg {
  width: 1.375rem;
  height: 1.375rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

:host .activity:hover {
  color: var(--boba-text);
}

:host .activity[aria-selected='true'] {
  color: var(--boba-text);
  border-left-color: var(--boba-accent, currentColor);
}

:host .activity:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: -2px;
}

/* An extension's view without an icon of its own. */
:host .activity-letter {
  font-size: 1rem;
  font-weight: 600;
}

/* The name is for assistive technology and tests; the title is the tooltip. */
:host .activity-name {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

:host .activity-badge {
  position: absolute;
  top: 0.4rem;
  right: 0.45rem;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: #f59e0b;
}

:host .activity-badge[hidden] {
  display: none;
}
`,f=class extends t{static tagName=`activity-bar`;tabs=[];constructor(){super(u,d)}init(){l(this),this.tabs=[...this.querySelectorAll(`[role="tab"]`)],c!==null&&(this.storageTab().hidden=!0,this.tabs=this.tabs.filter(e=>e!==this.storageTab()));for(let e of this.tabs)this.wire(e);let t=[...this.tabs],r=()=>{let e=this.extensionTabs();for(let e of this.tabs)t.includes(e)||e.remove();t.at(-1).after(...e),this.tabs=[...t,...e],this.render(n.getState())};r();let i=``;s.store.addEventListener(`change`,()=>{let e=JSON.stringify(s.active().map(e=>e.views));e!==i&&r(),i=e}),n.addEventListener(`change`,(e=>this.render(e.detail))),this.renderBadge(o.getState()),o.addEventListener(`change`,(e=>this.renderBadge(e.detail))),this.renderAlerts(),e.store.addEventListener(`change`,()=>this.renderAlerts())}wire(e){e.addEventListener(`click`,()=>a.showView(r(e.dataset.view??null))),e.addEventListener(`keydown`,t=>{let n=t.key===`ArrowDown`?1:t.key===`ArrowUp`?-1:0;if(!n)return;t.preventDefault();let r=this.tabs.indexOf(e);this.tabs[(r+n+this.tabs.length)%this.tabs.length].focus()})}extensionTabs(){let e=this.querySelector(`.extension-tab`);return s.active().flatMap(t=>t.views.map(n=>{let r=e.content.firstElementChild.cloneNode(!0);return r.dataset.view=i(t.id,n.id),r.title=[n.title,n.about].filter(Boolean).join(`: `),r.setAttribute(`aria-controls`,`extension-view`),r.querySelector(`.activity-name`).textContent=n.title,n.icon?(r.querySelector(`path`).setAttribute(`d`,n.icon),r.querySelector(`.activity-letter`).remove()):(r.querySelector(`.activity-letter`).textContent=n.title[0].toUpperCase(),r.querySelector(`svg`).remove()),this.wire(r),r}))}render({explorerOpen:e,sideView:t}){for(let n of this.tabs){let r=n.dataset.view===t;n.setAttribute(`aria-selected`,String(e&&r)),n.tabIndex=r?0:-1}}storageTab=()=>this.querySelector(`[data-view="storage"]`);renderBadge({health:e}){let t=e?.level===`warn`,n=this.storageTab();n.querySelector(`.activity-badge`).hidden=!t,n.querySelector(`.activity-name`).textContent=t?`Storage (needs attention)`:`Storage`}renderAlerts(){let{fresh:t}=e.store.getState(),n=this.tabs.find(e=>e.dataset.view===`career`);n.querySelector(`.activity-badge`).hidden=!t,n.querySelector(`.activity-name`).textContent=t?`Career (${t} new)`:`Career`}};customElements.get(f.tagName)||customElements.define(f.tagName,f);export{f as ActivityBarComponent};