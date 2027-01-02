const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./monaco-V-lCRFhC.js","./main-CSlau-Uf.js","./main-CMiFeHrd.css","./positions-BHxJlRKu.js","./ui-commands-RNUQhqZM.js","./roles-DG7xP_YC.js","./mathml-BfSNsi_N.js","./analyze-UZ-3Pi80.js","./cite-context-DUa_5iGY.js","./figures-CYM0B6Mf.js","./escape-D0ZlaCi7.js","./monaco-Cinof4lG.css"])))=>i.map(i=>d[i]);
import{t as e}from"./base-component-C_QmhJ9v.js";import{t}from"./diagnostics-merge-Cud8stoG.js";import{f as n,h as r,p as i,t as a,v as o}from"./language-client-B5YXszDQ.js";import{t as s}from"./debounce-Cz3zduh_.js";import{t as c}from"./figures-CYM0B6Mf.js";import{n as l}from"./analyze-UZ-3Pi80.js";import{t as u}from"./upgrade-properties-CNSh5YVO.js";import{n as d}from"./main-CSlau-Uf.js";var f=({changes:e,source:t})=>o(e).map(e=>{let n=e.changes[0].start,i=e.changes.at(-1).end,a=t.slice(n,i);return{id:e.id,start:n,end:i,line:t.slice(0,n).split(`
`).length,old:r(a,e.changes.map(e=>({...e,start:e.start-n,end:e.end-n}))),text:a,intent:e.note??``}}),p=(e,t)=>e.length===t.length&&e.every((e,n)=>e.id===t[n].id&&e.old===t[n].old&&e.text===t[n].text),m=({changes:e,focus:t})=>e.map(e=>({start:e.start,end:e.end,old:e.old,author:e.author,focused:e.group===t,hover:[`Suggested change.`,e.note,e.old&&`It was: ${e.old}`].filter(Boolean).join(`
`)})),h=`<div class="host" data-loading="true"></div>
`,g=`:host {
  display: flex;
  min-height: 0;
  position: relative;
}

:host .host {
  flex: 1;
  min-width: 0;
  min-height: 0;
  /* Monaco measures its container; keep it a real box. */
  position: relative;
  overflow: hidden;
}

/* Suggested edits (ADR 0056), as the app shows tracked changes: new text underlined, old text struck through. */
:host .latex-inserted,
:host .latex-deleted,
:host .latex-change-gutter {
  --change: 13 148 136;
}

:host .latex-change-assistant {
  --change: 124 58 237;
}

:host .latex-inserted {
  background: rgb(var(--change) / 0.12);
  border-bottom: 2px solid rgb(var(--change));
}

:host .latex-deleted {
  color: rgb(185 28 28);
  text-decoration: line-through;
  opacity: 0.8;
}

:host .latex-change-focused {
  background: rgb(var(--change) / 0.28);
}

:host .latex-change-gutter {
  margin-left: 6px;
  width: 3px !important;
  background: rgb(var(--change));
}

@media (prefers-color-scheme: dark) {
  :host .latex-deleted {
    color: rgb(252 165 165);
  }
}
`,_=100,v=4e3,y=class extends e{static tagName=`latex-source-editor`;editor=null;#e=``;#t=!1;#n=[];#r=null;#i=null;#a=null;#o=s(()=>this.#a?.analyze(this.value),_);#s=null;#c=!1;#l=null;#u=[];#d=new n({store:new i,newId:()=>crypto.randomUUID(),now:()=>Date.now(),edit:e=>this.editor?.edit(e)??!1});constructor(){super(h,g),this.#d.store.addEventListener(`change`,()=>this.#_())}get value(){return this.editor?.getValue()??this.#e}set value(e){this.#e=e,this.editor&&this.editor.getValue()!==e&&this.editor.setValue(e),this.#o()}get readOnly(){return this.#t}set readOnly(e){this.#t=e,this.editor?.setReadOnly(e)}get figures(){return this.#n}set figures(e){this.#n=e}set renderDiagnostics(e){this.#r=e,this.#v(),this.#g()}init(){u(this,[`value`,`readOnly`,`figures`,`renderDiagnostics`]),this.#f()}connectedCallback(){super.connectedCallback(),this.#c||this.#f()}disconnectedCallback(){queueMicrotask(()=>{this.isConnected||this.#p()})}#f(){this.#c=!0,this.#h(),this.#s=(this.#s??Promise.resolve()).then(()=>this.#m())}#p(){this.#c=!1,this.#a?.dispose(),this.#a=null,this.#i=null,this.#e=this.value,this.editor?.dispose(),this.editor=null;let e=this.querySelector(`.host`);e?.replaceChildren(),e?.setAttribute(`data-loading`,`true`)}whenLoaded(){return this.#s??Promise.resolve()}insert(e){this.editor?.insert(e)}async insertFigure(e){if(await this.#s,!this.editor||this.#t)return!1;let{edits:t,caret:n}=c(this.editor.getValue(),this.editor.caret(),e);return this.editor.applyEdits(t,n),!0}focus(){this.editor?.focus()}async getDiagnostics(){return(await this.findings()).diagnostics}async findings(){let e=()=>this.#l?.source===this.value?this.#l:null;e()||await new Promise(e=>{let t=()=>{clearTimeout(n),this.removeEventListener(`latex-diagnostics`,t),e()},n=setTimeout(t,v);this.addEventListener(`latex-diagnostics`,t)});let t=e();return{diagnostics:t?.diagnostics??l(this.value).diagnostics,complete:t!==null}}getSuggestions(){return this.#u}suggest(e){let{start:t,end:n,text:r,intent:i}=e;return this.#d.suggest({start:t,end:n,text:r,note:i,author:`assistant`})?this.#d.store.getState().focus:null}edit({start:e,end:t,text:n}){return this.#d.edit({start:e,end:t,text:n,author:`assistant`})}acceptSuggestion(e){return this.#u.some(t=>t.id===e)?(this.#d.accept(e),!0):!1}rejectSuggestion(e){return this.#d.reject(e)}async#m(){let e=this.querySelector(`.host`),{createLatexEditor:t}=await d(async()=>{let{createLatexEditor:e}=await import(`./monaco-V-lCRFhC.js`);return{createLatexEditor:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11]),import.meta.url);this.#c&&!this.editor&&(this.editor=t(e,this.#e,e=>{this.#e=e,this.#o(),this.dispatchEvent(new CustomEvent(`latex-change`,{bubbles:!0,detail:e}))},void 0,{figures:()=>this.#n,onEdits:(e,{replaced:t,...n})=>{let r=this.editor.getValue();t?this.#d.sourceReplaced(r,n.version):this.#d.applyEdits(e,r,n)},onCaret:e=>this.#d.caretAt(e)}),this.#d.sourceReplaced(this.#e,this.editor.version()),this.editor.setReadOnly(this.#t),e.removeAttribute(`data-loading`),this.#v())}#h(){if(typeof Worker<`u`)try{let e=new Worker(new URL(new URL(`language.worker-9x2x7QER.js`,import.meta.url).href,``+import.meta.url),{type:`module`,name:`language`}),t=new a(e,(e,t)=>{this.#i={source:e,diagnostics:t},this.#v(),this.#g()});e.addEventListener(`error`,()=>{t.dispose(),this.#a=null,this.#i=null,this.#g()}),this.#a=t,this.#o()}catch{}}#g(){let e=this.value,n=this.#r??this.#i;if(!n||this.#a&&this.#i?.source!==e)return;let r=t({...n,language:this.#i},e);if(!r)return;let i=this.#l;(i?.source!==e||JSON.stringify(i.diagnostics)!==JSON.stringify(r))&&(this.#l={source:e,diagnostics:r},this.dispatchEvent(new CustomEvent(`latex-diagnostics`,{bubbles:!0,detail:this.#l})))}#_(){let e=this.#d.store.getState();this.editor?.getValue()===e.source&&this.editor.setChanges(m(e));let t=this.#u;this.#u=f(e),p(t,this.#u)||this.dispatchEvent(new CustomEvent(`latex-suggestions`,{bubbles:!0,detail:{suggestions:this.#u}}))}#v(){if(!this.editor)return;let e=this.editor.getValue(),n=this.#r??this.#i;if(!n)return;let r=t({...n,language:this.#r?this.#i:null},e);r&&this.editor.setDiagnostics(e,r)}};customElements.get(y.tagName)||customElements.define(y.tagName,y);export{y as LatexSourceEditorComponent};