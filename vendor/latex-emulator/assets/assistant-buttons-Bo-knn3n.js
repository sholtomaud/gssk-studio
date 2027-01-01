import{t as e}from"./base-component-C_QmhJ9v.js";import{c as t,l as n,o as r}from"./palette-service-CB0kTAI7.js";import{t as i}from"./ui-store-KUBCkgnM.js";import{u as a}from"./workspace-service-D0U9HrQk.js";var o=`<div class="assistant-group" role="group" aria-label="Assistant">
  <button
    type="button"
    class="toolbar-icon assistant-toggle"
    aria-label="Chat"
    aria-controls="assistant"
    aria-expanded="false"
    title="Chat: ask the assistant about your document"
    data-command="toggle-assistant"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 5.5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4 3v-3H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"
      />
      <path d="M8.5 10h7M8.5 13h4.5" />
    </svg>
  </button>
  <button
    type="button"
    class="toolbar-icon plan-toggle"
    aria-label="Plan"
    aria-controls="side-view-plan"
    aria-expanded="false"
    title="Plan: the article’s sections"
    data-command="view-plan"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 6h14M9 10.5h10M9 15h10M5 19.5h14" />
    </svg>
  </button>
  <button
    type="button"
    class="toolbar-icon review-toggle"
    aria-label="Review"
    aria-expanded="false"
    title="Review: comments and changes"
    data-command="toggle-review"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5.5h7M4 10h7M4 14.5h7M4 19h4" />
      <path d="M14.5 5h5.5v5.5h-5.5zM14.5 13.5h5.5V19h-5.5z" />
    </svg>
  </button>
</div>
`,s=`/* Set apart from the toolbar's other buttons (#249), which share
   .toolbar-icon (app-shell.css). */
:host {
  display: block;
  padding: 0 0.625rem;
  border: solid var(--boba-border);
  border-width: 0 1px;
}

:host .assistant-group {
  display: flex;
  gap: 0.125rem;
}

:host svg {
  width: 1.25rem;
  height: 1.25rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 768px) {
  :host {
    padding: 0 0.25rem 0 0;
    border-left: none;
  }
}
`,c=class extends e{static tagName=`assistant-buttons`;constructor(){super(o,s)}init(){n(this);let e=this.querySelector(`.assistant-toggle`);e.addEventListener(`click`,()=>a.toggleAssistant());let o=this.querySelector(`.plan-toggle`);o.addEventListener(`click`,()=>a.showView(`plan`));let s=this.querySelector(`.review-toggle`);s.addEventListener(`click`,()=>t(`toggle-review`));let c=(e,t)=>e.setAttribute(`aria-expanded`,String(t)),l=()=>{let t=i.getState();c(e,t.assistantOpen),c(o,t.explorerOpen&&t.sideView===`plan`);let{cards:n,view:a}=r();c(s,n||a)};l(),i.addEventListener(`change`,l),new MutationObserver(l).observe(this.closest(`.shell`).querySelector(`.panes`),{subtree:!0,attributeFilter:[`hidden`]})}};customElements.get(c.tagName)||customElements.define(c.tagName,c);export{c as AssistantButtonsComponent};