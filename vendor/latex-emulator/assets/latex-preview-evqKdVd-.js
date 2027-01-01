import{t as e}from"./base-component-C_QmhJ9v.js";import{t}from"./document-store-B1JuWNpv.js";import{Vt as n,y as r}from"./workspace-service-D0U9HrQk.js";import{r as i}from"./language-service-BmCS1UB3.js";import{t as a}from"./preview-frame-DNtzzctP.js";import{r as o}from"./zoom-CJGAhYyb.js";import{v as s,y as c}from"./zotero-plugin-service-_Vw2DLI2.js";import{t as l}from"./debounce-Cz3zduh_.js";import{t as u}from"./bib-store-CBV3x4gC.js";import{f as d,h as f,p}from"./ui-store-KUBCkgnM.js";import{t as m}from"./image-urls-DOvb_o5i.js";import{n as h}from"./comments-service-Cyt850hy.js";import{n as g,r as _}from"./margin-view-FSg1_X1m.js";import{l as v}from"./editor-bridge-rxzWaN8k.js";import{a as y,n as b,t as x}from"./review-margin-D4r2Xxqf.js";import"./preview-zoom-4OU6vt8w.js";import{n as S,r as C}from"./scroll-lock-service-BkI5NWOq.js";var w=`<preview-zoom></preview-zoom>
<button
  type="button"
  class="lock-toggle"
  aria-pressed="false"
  aria-label="Lock scrolling"
  title="Scroll the LaTeX, the page and the comments together"
>
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
</button>
<button
  type="button"
  class="marks-toggle"
  aria-pressed="false"
  aria-label="Show marks on the page"
  title="Mark comments and tracked changes on the page (never in the PDF)"
  hidden
>
  <span aria-hidden="true">✎</span>
  <span class="marks-word">Marks</span>
</button>
<!--
  srcdoc gives the preview a doctype, so it (and the printed PDF) is laid out
  in standards mode; a bare about:blank iframe is in quirks mode.
-->
<iframe
  class="frame"
  title="Document preview"
  srcdoc="<!doctype html><html lang='en'><head></head><body></body></html>"
></iframe>
<review-margin data-place="page" hidden></review-margin>
`,T=`:host {
  position: relative;
  display: grid;
  /* The zoom bar, then the page and the margin beside it (ADR 0043). */
  grid-template: auto minmax(0, 1fr) / minmax(0, 1fr) auto;
}

:host preview-zoom {
  grid-column: 1 / -1;
}

:host .frame {
  min-height: 0;
  width: 100%;
  height: 100%;
  border: none;
  background: #e5e7eb;
}

:host review-margin {
  width: 13.5rem;
}

:host .marks-toggle {
  position: absolute;
  top: 0.125rem;
  right: 0.5rem;
  height: 1.75rem;
  padding: 0 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  font-size: 0.8125rem;
  cursor: pointer;
}

:host .lock-toggle {
  position: absolute;
  top: 0.125rem;
  left: 0.25rem;
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  padding: 0;
  border: none;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--boba-text-muted);
  cursor: pointer;
}

:host .lock-toggle svg {
  width: 1.125rem;
  height: 1.125rem;
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

:host .marks-toggle[hidden] {
  display: none;
}

:host .lock-toggle:hover,
:host .marks-toggle:hover {
  background: var(--boba-border);
}

:host .lock-toggle[aria-pressed='true'],
:host .marks-toggle[aria-pressed='true'] {
  border-color: var(--boba-accent);
  background: var(--boba-accent);
  color: var(--boba-bg);
}

:host .lock-toggle:focus-visible,
:host .marks-toggle:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

/* The zoom bar makes room for the lock, also where that leaves little. */
:host preview-zoom .zoom-bar {
  padding-left: 2.125rem;
}

@container (max-width: 24rem) {
  :host preview-zoom .zoom-bar .zoom-level {
    width: 7.75rem;
  }
}
`,E=150,D=`previewZoom`,O=`page-marks`,k=class extends e{static tagName=`latex-preview`;preview;imageUrls=new m;constructor(){super(w,T)}init(){this.preview=new a(this.querySelector(`iframe`),()=>({source:t.getState().source,bibFiles:u.getState().sources,images:f(this.imageUrls.update(d.getState()))}),(e,t)=>i.setState({source:e,diagnostics:i.getState().language?t.renderDiagnostics:t.diagnostics})),this.preview.onFigureOpen=e=>{Object.hasOwn(p.getState().images,e)&&p.dispatchEvent(new CustomEvent(`open`,{detail:e}))},this.preview.setZoom(o(s(D))),this.querySelector(`preview-zoom`).connect(this.preview),this.preview.addEventListener(`zoom`,()=>c(D,String(this.preview.zoom))),this.preview.start().then(()=>{this.listen(),this.showMarks(),this.showLock()})}showMarks(){let{preview:e}=this,r=this.querySelector(`iframe`).contentWindow,i=this.querySelector(`.marks-toggle`),a=b(`page`),o=[],l=()=>{let{source:r}=t.getState(),a=h.store.getState(),s=n.store.getState();o=_(a,s),i.hidden=!o.length;let{on:c}=y.getState();i.setAttribute(`aria-pressed`,String(c));let l=a.source===r&&s.source===r;!c||!o.length?e.setMarks(r,null):l&&e.setMarks(r,o)};y.setState({on:s(O)===`true`});for(let e of[h.store,n.store,t])e.addEventListener(`change`,l);y.addEventListener(`change`,l),i.addEventListener(`click`,()=>{let e=!y.getState().on;c(O,String(e)),y.setState({on:e})}),r.addEventListener(`keydown`,e=>{if(e.defaultPrevented)return;let t=new KeyboardEvent(`keydown`,{key:e.key,code:e.code,ctrlKey:e.ctrlKey,metaKey:e.metaKey,altKey:e.altKey,shiftKey:e.shiftKey,bubbles:!0,cancelable:!0});this.dispatchEvent(t)||e.preventDefault()}),r.addEventListener(`click`,t=>{if(!y.getState().on)return;let i=e.marks.sourceAt(r.document,t.clientX,t.clientY),a=i===null?null:g(o,i);a&&(v(a),a.group?n.focus(a.group):(n.focus(null),h.focus(a.thread)))}),x(`page`,{topOf:t=>(e.marks.box(t)?.top??0)+r.scrollY,contentHeight:()=>r.document.documentElement.scrollHeight,scrollTop:()=>r.scrollY,setScrollTop:e=>r.scrollTo({top:e,left:r.scrollX,behavior:`instant`})},this),r.addEventListener(`scroll`,()=>a.scrolledTo(r.scrollY)),e.addEventListener(`zoom`,()=>a.relayout()),e.addEventListener(`layout`,()=>a.relayout()),e.addEventListener(`rendered`,()=>a.relayout()),l()}showLock(){let e=this.querySelector(`.lock-toggle`),t=()=>e.setAttribute(`aria-pressed`,String(C.store.getState().on)),n=()=>this.preview.locate(C.store.getState().on||y.getState().level);C.store.addEventListener(`change`,t),C.store.addEventListener(`change`,n),y.addEventListener(`change`,n),e.addEventListener(`click`,()=>C.toggle()),t(),n(),S(this.preview)}listen(){let e=l(e=>this.preview.render(e),E);t.addEventListener(`change`,(t=>e(t.detail.source)));let n=u.getState().sources;u.addEventListener(`change`,()=>{u.getState().sources!==n&&(n=u.getState().sources,e(t.getState().source))});let i=d.getState().files;d.addEventListener(`change`,()=>{d.getState().files!==i&&(i=d.getState().files,e(t.getState().source))});let{drawn:a}=p.getState();p.addEventListener(`change`,()=>{p.getState().drawn!==a&&(a=p.getState().drawn,e(t.getState().source))}),r.addEventListener(`print`,e=>void this.preview.print(e.detail))}};customElements.get(k.tagName)||customElements.define(k.tagName,k);export{k as LatexPreviewComponent};