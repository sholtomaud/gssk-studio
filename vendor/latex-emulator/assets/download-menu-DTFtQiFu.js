const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./docx-service-BHIKyr3P.js","./render-document-BWXAP7TL.js","./main-BKoWjywJ.js","./main-ByMC8xmN.css","./svg-to-png-CwQSIfI3.js","./mathml-BfSNsi_N.js","./names-CoosIzBO.js","./typeset-text-BZbgWhzJ.js","./lst-languages-DdNdXWMs.js","./bib-store-COZoIg74.js","./document-store-B7Ain4wm.js","./ui-store-CE4NHXFG.js","./workspace-store-BL8TxUtF.js","./download-CxKOnGao.js"])))=>i.map(i=>d[i]);
import{t as e}from"./base-component-C_QmhJ9v.js";import"./access-dialog-DJbDZiSr.js";import"./arxiv-dialog-Da7QZZfX.js";import"./revision-dialog-64NCOtZo.js";import{d as t,w as n}from"./workspace-service-hWdE8W23.js";import{t as r}from"./menu-keys-CCoQnhWr.js";import{c as i}from"./main-BKoWjywJ.js";var a=`<div class="download">
  <button
    type="button"
    class="download-button"
    aria-haspopup="menu"
    aria-expanded="false"
    aria-controls="download-menu"
    title="Download the PDF, a preprint, the project, the source, a Word file or a web page"
  >
    Download
    <span class="download-caret" aria-hidden="true">▾</span>
  </button>
  <div
    class="download-menu"
    id="download-menu"
    role="menu"
    aria-label="Download"
    hidden
  >
    <button
      type="button"
      role="menuitem"
      tabindex="-1"
      class="download-item"
      data-action="pdf"
      aria-label="Download PDF"
    >
      <span class="item-name">PDF</span>
      <span class="item-help"
        >Print-ready, as pdflatex would set it · Ctrl/⌘ P</span
      >
    </button>
    <button
      type="button"
      role="menuitem"
      tabindex="-1"
      class="download-item"
      data-action="preprint"
      aria-label="Download Preprint"
    >
      <span class="item-name">Preprint PDF</span>
      <span class="item-help"
        >Saves a version, stamped with its number and SHA-256</span
      >
    </button>
    <button
      type="button"
      role="menuitem"
      tabindex="-1"
      class="download-item"
      data-action="revision"
      aria-label="Revision: marked-up PDF and response letter"
    >
      <span class="item-name">Revision…</span>
      <span class="item-help"
        >A PDF of what changed between versions, and the response to
        reviewers</span
      >
    </button>
    <button
      type="button"
      role="menuitem"
      tabindex="-1"
      class="download-item"
      data-action="zip"
      aria-label="Download project (.zip)"
    >
      <span class="item-name">Project (.zip)</span>
      <span class="item-help"
        >The .tex, its .bib files and images, ready for pdflatex</span
      >
    </button>
    <button
      type="button"
      role="menuitem"
      tabindex="-1"
      class="download-item"
      data-action="arxiv"
      aria-label="Download arXiv package (.zip)"
    >
      <span class="item-name">arXiv package (.zip)</span>
      <span class="item-help"
        >Checks what arXiv would refuse, then packs it with its .bbl</span
      >
    </button>
    <button
      type="button"
      role="menuitem"
      tabindex="-1"
      class="download-item"
      data-action="tex"
      aria-label="Download .tex"
    >
      <span class="item-name">LaTeX source (.tex)</span>
      <span class="item-help">Just this document's source</span>
    </button>
    <button
      type="button"
      role="menuitem"
      tabindex="-1"
      class="download-item"
      data-action="word"
      aria-label="Download Word (.docx)"
    >
      <span class="item-name">Word (.docx)</span>
      <span class="item-help">For co-authors, with their changes tracked</span>
    </button>
    <button
      type="button"
      role="menuitem"
      tabindex="-1"
      class="download-item"
      data-action="html"
      aria-label="Accessible web page (.html)"
    >
      <span class="item-name">Accessible web page (.html)…</span>
      <span class="item-help"
        >Checks what a screen reader would miss, then saves one file</span
      >
    </button>
  </div>
  <access-dialog></access-dialog>
  <arxiv-dialog></arxiv-dialog>
  <revision-dialog></revision-dialog>
</div>
`,o=`/* One Download button; the downloads in a menu. */
:host {
  display: block;
}

:host .download {
  position: relative;
}

:host .download-button {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  padding: 0.375rem 0.875rem;
  border: 1px solid var(--boba-primary);
  border-radius: 0.375rem;
  background: var(--boba-primary);
  color: var(--boba-bg);
  cursor: pointer;
}

:host .download-button:hover {
  opacity: 0.9;
}

:host .download-button:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}

:host .download-caret {
  font-size: 0.75rem;
}

:host .download-menu {
  position: absolute;
  top: calc(100% + 0.375rem);
  right: 0;
  z-index: 20;
  width: min(20rem, calc(100vw - 1rem));
  padding: 0.25rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.5rem;
  background: var(--boba-surface);
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);
}

:host .download-menu[hidden] {
  display: none;
}

:host .download-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
  padding: 0.5rem 0.625rem;
  border: none;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--boba-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

:host .download-item:hover,
:host .download-item:focus {
  background: var(--boba-border);
  outline: none;
}

:host .item-name {
  font-size: 0.875rem;
  font-weight: 600;
}

:host .item-help {
  font-size: 0.75rem;
  color: var(--boba-text-muted);
}
`,s=class extends e{static tagName=`download-menu`;button;menu;items=[];constructor(){super(a,o)}init(){this.button=this.querySelector(`.download-button`),this.menu=this.querySelector(`.download-menu`),this.items=[...this.querySelectorAll(`.download-item`)];let e={pdf:()=>n(),preprint:()=>void t.preprint(),zip:()=>void t.downloadProject(),arxiv:()=>void this.querySelector(`arxiv-dialog`).open(),html:()=>void this.querySelector(`access-dialog`).open(),revision:()=>void this.querySelector(`revision-dialog`).open(),tex:()=>void t.download(),word:()=>void i(()=>import(`./docx-service-BHIKyr3P.js`).then(e=>e.downloadWord()),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13]),import.meta.url)};this.button.addEventListener(`click`,()=>this.menu.hidden?this.open(0):this.close(!1)),this.button.addEventListener(`keydown`,e=>{(e.key===`ArrowDown`||e.key===`ArrowUp`)&&(e.preventDefault(),this.open(e.key===`ArrowDown`?0:this.items.length-1))});for(let t of this.items)t.addEventListener(`click`,()=>{this.close(!0),e[t.dataset.action]()});this.menu.addEventListener(`keydown`,e=>{if(e.key===`Escape`){e.preventDefault(),this.close(!0);return}if(e.key===`Tab`)return this.close(!1);let t=this.items.indexOf(document.activeElement),n=r(t,this.items.length,e.key);n!==null&&(e.preventDefault(),this.items[n].focus())}),document.addEventListener(`pointerdown`,e=>{!this.menu.hidden&&!this.contains(e.target)&&this.close(!1)})}open(e){this.menu.hidden=!1,this.button.setAttribute(`aria-expanded`,`true`),this.items[e].focus()}close(e){this.menu.hidden=!0,this.button.setAttribute(`aria-expanded`,`false`),e&&this.button.focus()}};customElements.get(s.tagName)||customElements.define(s.tagName,s);export{s as DownloadMenuComponent};