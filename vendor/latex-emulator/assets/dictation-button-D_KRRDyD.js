import{t as e}from"./base-component-C_QmhJ9v.js";import{c as t,s as n}from"./extensions-service-CJnGKRLG.js";import{d as r}from"./palette-service-Dsz7kVdE.js";var i=`<button type="button" class="dictate" aria-label="Dictate" aria-pressed="false">
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6"
    />
  </svg>
  <span class="dictate-percent" aria-hidden="true"></span>
</button>
`,a=`/* The toolbar's microphone (ADR 0085), there while Dictation is on. */
:host[hidden] {
  display: none;
}

:host .dictate {
  min-width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.25rem;
  border: 1px solid transparent;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--boba-text);
  font: inherit;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

:host .dictate svg {
  width: 1.25rem;
  height: 1.25rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

:host .dictate:hover {
  background: var(--boba-border);
}

:host .dictate[aria-pressed='true'] {
  border-color: rgb(220 38 38);
  background: rgb(220 38 38 / 0.15);
}

:host .dictate[aria-pressed='true'] svg {
  fill: rgb(220 38 38);
}

:host .dictate:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}
`,o=class extends e{static tagName=`dictation-button`;constructor(){super(i,a)}init(){let e=this.querySelector(`button`),i=this.querySelector(`.dictate-percent`);e.addEventListener(`click`,()=>void n.toggle());let a=({phase:n,done:a,total:o})=>{this.hidden=n===`off`;let s=n===`starting`||n===`listening`;e.setAttribute(`aria-pressed`,String(s)),i.textContent=n===`downloading`?`${t(a,o)}%`:``,e.title=r(n===`missing`?`Download the speech model, to dictate`:n===`downloading`?`The speech model is downloading`:s?`Stop dictating`:`Dictate at the cursor`,`ext:dictation/toggle`)};a(n.store.getState()),n.store.addEventListener(`change`,(e=>a(e.detail)))}};customElements.get(o.tagName)||customElements.define(o.tagName,o);export{o as DictationButtonComponent};