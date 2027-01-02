const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./monaco-V-lCRFhC.js","./main-CSlau-Uf.js","./main-CMiFeHrd.css","./positions-BHxJlRKu.js","./ui-commands-RNUQhqZM.js","./roles-DG7xP_YC.js","./mathml-BfSNsi_N.js","./analyze-UZ-3Pi80.js","./cite-context-DUa_5iGY.js","./figures-CYM0B6Mf.js","./escape-D0ZlaCi7.js","./monaco-Cinof4lG.css"])))=>i.map(i=>d[i]);
import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{p as n}from"./names-CoosIzBO.js";import{t as r}from"./bib-store-p5D0bmRn.js";import{t as i}from"./debounce-Cz3zduh_.js";import{u as a}from"./workspace-service-DA4U0M3w.js";import{n as o}from"./main-CSlau-Uf.js";var s=`<dialog class="bib-editor" aria-labelledby="bib-editor-title">
  <h2 class="bib-editor-title" id="bib-editor-title"></h2>
  <div class="host"></div>
  <p class="bib-editor-about"></p>
  <p class="bib-editor-status" role="status"></p>
  <div class="bib-editor-actions">
    <button type="button" class="bib-editor-close">Close</button>
    <button type="button" class="bib-editor-save" disabled>Save</button>
  </div>
</dialog>
`,c=`/* A .bib file's text, to edit (ADR 0100). */
:host .bib-editor {
  width: min(56rem, calc(100vw - 2rem));
  height: min(44rem, calc(100vh - 4rem));
  max-height: none;
  margin: auto;
  padding: 1rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.5rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font-size: 0.875rem;
}

:host .bib-editor[open] {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

:host .bib-editor::backdrop {
  background: rgb(0 0 0 / 0.4);
}

:host .bib-editor-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

:host .host {
  flex: 1;
  min-height: 0;
  border: 1px solid var(--boba-border);
}

:host .bib-editor-about,
:host .bib-editor-status {
  max-height: 5rem;
  margin: 0;
  overflow-y: auto;
  color: var(--boba-text-muted);
  overflow-wrap: anywhere;
}

:host .bib-editor-status:empty {
  display: none;
}

:host .bib-editor-actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
}

:host .bib-editor-actions button {
  padding: 0.375rem 0.75rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: inherit;
  font: inherit;
  cursor: pointer;
}

:host .bib-editor-actions button:disabled {
  opacity: 0.5;
  cursor: default;
}
`,l=e({BibEditorComponent:()=>f}),u=5;function d(e){let{entries:t,warnings:r}=n(e),i=r.filter(e=>!e.startsWith(`Warning--string name`)).map(e=>e.replace(/^Repeated entry---line (\d+): (.*)/,`Line $1 repeats the key $2, so BibTeX skips it`));return[`${t.length} ${t.length===1?`entry`:`entries`}.`,...i.slice(0,u).map(e=>`${e}.`),...i.length>u?[`And ${i.length-u} more.`]:[]].join(` `)}var f=class extends t{static tagName=`bib-editor`;name=null;base=``;text=``;editor=null;describe=i(()=>this.showAbout(),300);constructor(){super(s,c)}init(){let e=this.querySelector(`dialog`);r.addEventListener(`change`,()=>{let{editing:e}=r.getState();e!==this.name&&this.open(e)}),this.querySelector(`.bib-editor-save`).addEventListener(`click`,()=>void this.save()),this.querySelector(`.bib-editor-close`).addEventListener(`click`,()=>this.leave()),e.addEventListener(`keydown`,e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`s`&&(e.preventDefault(),this.save()),e.key!==`Escape`)return;let t=e.target.closest(`.host`);e.preventDefault(),t||this.leave()}),e.addEventListener(`cancel`,e=>{e.preventDefault(),this.leave()}),e.addEventListener(`close`,()=>a.editBib(null))}async open(e){let t=this.querySelector(`dialog`);if(this.editor?.dispose(),this.editor=null,this.name=e,e===null)return t.close();this.base=this.text=r.getState().sources[e]??``,this.querySelector(`.bib-editor-title`).textContent=`${e}.bib`,this.showAbout(),this.say(``),t.showModal();let{createBibEditor:n}=await o(async()=>{let{createBibEditor:e}=await import(`./monaco-V-lCRFhC.js`);return{createBibEditor:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11]),import.meta.url);this.name!==e||this.editor||(this.editor=n(this.querySelector(`.host`),this.text,`${e}.bib source`,e=>{this.text=e,this.say(``),this.describe()}),this.editor.focus())}showAbout(){this.querySelector(`.bib-editor-about`).textContent=d(this.text)}say(e){this.querySelector(`.bib-editor-status`).textContent=e;let t=this.querySelector(`.bib-editor-save`);t.disabled=this.text===this.base,t.textContent=`Save`}async save(){let{name:e,text:t}=this;if(e===null||t===this.base)return;let n=await a.saveBib(e,this.base,t);this.name===e&&(n?n===`changed`?(this.base=r.getState().sources[e]??``,this.say(`${e}.bib has changed since you opened it: a reference was added, or it was merged. Save again to replace it with this text.`)):this.say(`It couldn’t be saved. Copy your text somewhere safe, then reload the page.`):(this.base=t,this.say(`Saved.`)))}leave(){(this.text===this.base||confirm(`Close ${this.name}.bib without saving your changes?`))&&this.querySelector(`dialog`).close()}};customElements.get(f.tagName)||customElements.define(f.tagName,f);export{l as t};