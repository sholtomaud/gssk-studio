import{t as e}from"./base-component-C_QmhJ9v.js";import{t}from"./document-store-B7Ain4wm.js";import{C as n,Kt as r}from"./workspace-service-hWdE8W23.js";import{r as i}from"./language-service-CWkyKxAD.js";import{t as a}from"./preview-frame-BJbIgyec.js";import{r as o}from"./zoom-Dtap6md7.js";import{a as s,o as c,r as l,u}from"./main-BKoWjywJ.js";import{t as d}from"./debounce-Cz3zduh_.js";import{t as f}from"./bib-store-COZoIg74.js";import{f as p,h as m,p as h}from"./ui-store-CE4NHXFG.js";import{t as g}from"./image-urls-DOvb_o5i.js";import{n as _}from"./comments-service-B--fsfK3.js";import{n as v,r as y}from"./margin-view-DM2-AzDL.js";import{l as b}from"./editor-bridge-ZDzlYIvc.js";import{a as x,n as S,t as C}from"./review-margin-AzzDlNUT.js";import"./preview-zoom-DbeCDz9Z.js";import{n as w,r as T}from"./scroll-lock-service-ByGKm27G.js";import{i as E}from"./commands-service-BfDvuOmo.js";var D=`<preview-zoom></preview-zoom>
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
`,O=`:host {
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
  background: var(--desk, #e5e7eb);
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
`,k=150,A=`previewZoom`,j=`previewWindowZoom`,M=`page-marks`,N=class extends e{static tagName=`latex-preview`;preview;imageUrls=new g;constructor(){super(D,O)}connectedCallback(){let e=this.preview!==void 0;super.connectedCallback(),e&&this.load()}get zoomPref(){return this.ownerDocument===document?A:j}init(){this.preview=new a(this.querySelector(`iframe`),()=>({source:t.getState().source,bibFiles:f.getState().sources,images:m(this.imageUrls.update(p.getState()))}),(e,t)=>i.setState({source:e,diagnostics:i.getState().language?t.renderDiagnostics:t.diagnostics})),this.preview.onFigureOpen=e=>{Object.hasOwn(h.getState().images,e)&&h.dispatchEvent(new CustomEvent(`open`,{detail:e}))},this.preview.readable=u!==null;let e=()=>this.preview.setDesk(l.getState().theme?.colors?.border??null);l.addEventListener(`change`,e),e(),this.querySelector(`preview-zoom`).connect(this.preview),this.preview.addEventListener(`zoom`,()=>c(this.zoomPref,String(this.preview.zoom))),this.load().then(()=>{this.listen(),this.showMarks(),this.showLock(),this.connectPage()})}async load(){this.preview.stop(),this.preview.setZoom(o(s(this.zoomPref))),await this.preview.start(),this.#e&&this.connectPage()}showMarks(){let{preview:e}=this,n=this.querySelector(`.marks-toggle`),i=S(`page`),a=()=>{let{source:i}=t.getState(),a=_.store.getState(),o=r.store.getState(),s=this.marks=y(a,o);n.hidden=!s.length;let{on:c}=x.getState();n.setAttribute(`aria-pressed`,String(c));let l=a.source===i&&o.source===i;!c||!s.length?e.setMarks(i,null):l&&e.setMarks(i,s)};x.setState({on:s(M)===`true`});for(let e of[_.store,r.store,t])e.addEventListener(`change`,a);x.addEventListener(`change`,a),n.addEventListener(`click`,()=>{let e=!x.getState().on;c(M,String(e)),x.setState({on:e})}),e.addEventListener(`zoom`,()=>i.relayout()),e.addEventListener(`layout`,()=>i.relayout()),e.addEventListener(`rendered`,()=>i.relayout()),a()}#e=!1;marks=[];connectPage(){this.#e=!0;let{preview:e}=this,t=e.frame.contentWindow,n=S(`page`);t.addEventListener(`keydown`,E),t.addEventListener(`click`,n=>{if(!x.getState().on)return;let i=e.marks.sourceAt(t.document,n.clientX,n.clientY),a=i===null?null:v(this.marks,i);a&&(b(a),a.group?r.focus(a.group):(r.focus(null),_.focus(a.thread)))}),C(`page`,{topOf:n=>(e.marks.box(n)?.top??0)+t.scrollY,contentHeight:()=>t.document.documentElement.scrollHeight,scrollTop:()=>t.scrollY,setScrollTop:e=>t.scrollTo({top:e,left:t.scrollX,behavior:`instant`})},this),t.addEventListener(`scroll`,()=>n.scrolledTo(t.scrollY)),w(e)}showLock(){let e=this.querySelector(`.lock-toggle`),t=()=>e.setAttribute(`aria-pressed`,String(T.store.getState().on)),n=()=>this.preview.locate(T.store.getState().on||x.getState().level);T.store.addEventListener(`change`,t),T.store.addEventListener(`change`,n),x.addEventListener(`change`,n),e.addEventListener(`click`,()=>T.toggle()),t(),n()}listen(){let e=d(e=>this.preview.render(e),k);t.addEventListener(`change`,(t=>e(t.detail.source)));let r=f.getState().sources;f.addEventListener(`change`,()=>{f.getState().sources!==r&&(r=f.getState().sources,e(t.getState().source))});let i=p.getState().files;p.addEventListener(`change`,()=>{p.getState().files!==i&&(i=p.getState().files,e(t.getState().source))});let{drawn:a}=h.getState();h.addEventListener(`change`,()=>{h.getState().drawn!==a&&(a=h.getState().drawn,e(t.getState().source))}),n.addEventListener(`print`,e=>void this.preview.print(e.detail))}};customElements.get(N.tagName)||customElements.define(N.tagName,N);export{N as LatexPreviewComponent};