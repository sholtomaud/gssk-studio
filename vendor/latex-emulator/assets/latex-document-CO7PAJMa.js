import{t as e}from"./base-component-C_QmhJ9v.js";import{t}from"./preview-frame-DNtzzctP.js";import{U as n,a as r,t as i}from"./svg-to-png-CwQSIfI3.js";import{r as a}from"./zoom-CJGAhYyb.js";import{t as o}from"./debounce-Cz3zduh_.js";import{t as s}from"./upgrade-properties-CNSh5YVO.js";import"./preview-zoom-4OU6vt8w.js";var c=`<preview-zoom></preview-zoom>
<!--
  srcdoc gives the preview a doctype, so it (and the printed PDF) is laid out
  in standards mode; a bare about:blank iframe is in quirks mode.
-->
<iframe
  class="frame"
  title="Document preview"
  srcdoc="<!doctype html><html lang='en'><head></head><body></body></html>"
></iframe>
`,l=`:host {
  display: flex;
  flex-direction: column;
}

:host .frame {
  flex: 1;
  min-height: 0;
  width: 100%;
  border: none;
  background: #e5e7eb;
}
`,u=150,d=class extends e{static tagName=`latex-document`;preview=null;#e=``;#t={};#n={};#r={};#i=new n;#a=`auto`;#o=Promise.resolve();#s=null;#c=o(()=>this.preview?.render(),u);constructor(){super(c,l)}get source(){return this.#e}set source(e){e!==this.#e&&(this.#e=e,this.#c())}get bibFiles(){return this.#t}set bibFiles(e){this.#t=e,this.#c()}get images(){return this.#n}set images(e){this.#n=e,this.isConnected&&this.#l()}#l(){let e=this.#n;this.#o=this.#i.update(e).then(t=>{this.#n===e&&this.isConnected&&(this.#r=t,this.#c())},e=>console.warn(`The images could not be read.`,e))}connectedCallback(){let e=this.preview!==null;super.connectedCallback(),e&&this.#u()}disconnectedCallback(){queueMicrotask(()=>{this.isConnected||(this.preview?.stop(),this.#r={},this.#i.update({}))})}get zoom(){return this.#a}set zoom(e){let t=a(String(e));this.preview?this.preview.setZoom(t):this.#a=t}#u(){this.#l(),this.#s=this.preview.start()}init(){s(this,[`source`,`bibFiles`,`images`,`zoom`]),this.preview=new t(this.querySelector(`iframe`),()=>({source:this.#e,bibFiles:this.#t,images:this.#r}),(e,t)=>this.dispatchEvent(new CustomEvent(`latex-rendered`,{bubbles:!0,detail:{source:e,diagnostics:t.diagnostics,renderDiagnostics:t.renderDiagnostics,title:t.title||`document`,figures:t.graphics.used,missingFigures:t.graphics.missing}}))),this.preview.onFigureOpen=e=>this.dispatchEvent(new CustomEvent(`latex-figure-open`,{bubbles:!0,detail:{name:e}}));let{preview:e}=this;e.setZoom(this.#a),this.querySelector(`preview-zoom`).connect(e),e.addEventListener(`zoom`,()=>{let{zoom:t,scale:n}=e;t!==this.#a&&(this.#a=t,this.dispatchEvent(new CustomEvent(`latex-zoom`,{bubbles:!0,detail:{zoom:t,scale:n}})))}),this.#u()}async ready(){await this.#s;let e;do await(e=this.#o);while(e!==this.#o);await this.preview?.loadFor(this.#e),this.preview?.render()}async print(e={}){await this.ready(),await this.preview?.print(e)}projectFiles(){return r({source:this.#e,bibFiles:this.#t,images:this.#n},i)}};customElements.get(d.tagName)||customElements.define(d.tagName,d);export{d as LatexDocumentComponent};