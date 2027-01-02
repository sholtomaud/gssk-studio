import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{i as n,n as r,r as i,t as a}from"./zoom-CJGAhYyb.js";var o=`<div class="zoom-bar" role="group" aria-label="Zoom">
  <button
    type="button"
    class="zoom-button zoom-out"
    aria-label="Zoom out"
    title="Zoom out (Ctrl/⌘ −, in the preview)"
  >
    <span aria-hidden="true">−</span>
  </button>
  <select class="zoom-level" aria-label="Zoom level"></select>
  <button
    type="button"
    class="zoom-button zoom-in"
    aria-label="Zoom in"
    title="Zoom in (Ctrl/⌘ +, in the preview)"
  >
    <span aria-hidden="true">+</span>
  </button>
</div>
`,s=`/* Also used in <latex-document>, whose host has none of the app's colours:
   each has its light value to fall back on. */
:host {
  display: block;
  flex: none;
}

:host .zoom-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  padding: 0.125rem 0.5rem;
  border-bottom: 1px solid var(--boba-border, #e2e8f0);
  background: var(--boba-surface, #f8fafc);
  color: var(--boba-text, #0f172a);
}

:host .zoom-button {
  width: 1.75rem;
  height: 1.75rem;
  padding: 0;
  border: none;
  border-radius: 0.375rem;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 1.1rem;
  line-height: 1;
  cursor: pointer;
}

:host .zoom-button:hover:not(:disabled) {
  background: var(--boba-border, #e2e8f0);
}

:host .zoom-button:disabled {
  opacity: 0.4;
  cursor: default;
}

:host .zoom-level {
  /* One width, so the buttons stay put as the percentage changes. */
  width: 9.5rem;
  height: 1.75rem;
  padding: 0 0.25rem;
  border: 1px solid var(--boba-border, #e2e8f0);
  border-radius: 0.375rem;
  background: var(--boba-bg, #ffffff);
  color: inherit;
  font: inherit;
  font-size: 0.8125rem;
}

:host .zoom-button:focus-visible,
:host .zoom-level:focus-visible {
  outline: 2px solid var(--boba-accent, #334155);
  outline-offset: 1px;
}
`,c=e({PreviewZoomComponent:()=>u}),l={auto:`Automatic`,width:`Page width`,text:`Text width`},u=class extends t{static tagName=`preview-zoom`;constructor(){super(o,s)}connect(e){let t=this.querySelector(`.zoom-out`),o=this.querySelector(`.zoom-in`),s=this.querySelector(`.zoom-level`),c=Object.entries(l).map(([e,t])=>new Option(t,e)),u=new Option(``,`between`);u.hidden=!0,s.replaceChildren(...c,...r.map(e=>new Option(n(e),String(e))),u);let d=()=>{let{zoom:r,scale:i}=e;for(let e of c){let t=l[e.value];e.textContent=e.value===r?`${t} (${n(i)})`:t}u.textContent=n(i),s.value=String(r),s.selectedIndex<0&&(s.value=u.value),t.disabled=i<=a,o.disabled=i>=4};t.addEventListener(`click`,()=>e.stepZoom(-1)),o.addEventListener(`click`,()=>e.stepZoom(1)),s.addEventListener(`change`,()=>e.setZoom(i(s.value))),e.addEventListener(`zoom`,d),d()}};customElements.get(u.tagName)||customElements.define(u.tagName,u);export{c as t};