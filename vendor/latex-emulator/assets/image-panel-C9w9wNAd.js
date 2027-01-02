import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{f as n}from"./ui-store-qd6atJSf.js";import{t as r}from"./workspace-store-BRh5LMEC.js";import{u as i}from"./workspace-service-DA4U0M3w.js";var a=e=>e<1e3?`${e} B`:e<1e6?`${(e/1e3).toFixed(1)} KB`:`${(e/1e6).toFixed(1)} MB`;function o(e,t){let n=[e.type.toUpperCase()];return e.type===`pdf`?e.widthBp!==void 0&&e.heightBp!==void 0&&n.push(`${Math.round(e.widthBp)} × ${Math.round(e.heightBp)} pt`):(n.push(`${e.widthPx} × ${e.heightPx} px`),e.dpiX!==void 0&&n.push(`${e.dpiX} dpi`)),n.push(a(t)),n.join(` · `)}function s(e){return`\\includegraphics[width=\\linewidth]{${e}}`}var c=`<section class="images" aria-label="Images">
  <div class="explorer-header">
    <h2 class="explorer-title">Images</h2>
    <div class="explorer-actions">
      <button
        type="button"
        class="icon-button add-image"
        aria-label="Add images"
        title="Add PNG, JPEG or PDF images (or drop or paste them here)"
      >
        <span aria-hidden="true">⇪</span>
      </button>
      <input
        class="add-image-input"
        type="file"
        accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
        multiple
        hidden
      />
    </div>
  </div>
  <p class="image-empty">
    No images in this document. Add, drop or paste PNG, JPEG or PDF files, then
    use <code>\\includegraphics{name}</code>.
  </p>
  <ul class="image-list" aria-label="This document’s images"></ul>
  <details class="image-reuse" hidden>
    <summary>Reuse from another document</summary>
    <ul class="reuse-list" aria-label="Images in other documents"></ul>
  </details>
  <p class="image-status" aria-live="polite"></p>
</section>
<template class="image-item-template">
  <li class="image-item">
    <span class="image-text">
      <code class="image-name"></code>
      <span class="image-meta"></span>
    </span>
    <span class="image-actions">
      <button type="button" class="icon-button image-copy">
        <span aria-hidden="true">⧉</span>
      </button>
      <button type="button" class="icon-button image-rename">
        <span aria-hidden="true">✎</span>
      </button>
      <button type="button" class="icon-button image-download">
        <span aria-hidden="true">⤓</span>
      </button>
      <button type="button" class="icon-button image-delete">
        <span aria-hidden="true">✕</span>
      </button>
    </span>
  </li>
</template>
<template class="reuse-item-template">
  <li class="reuse-item">
    <span class="image-text">
      <code class="image-name"></code>
      <span class="image-meta"></span>
    </span>
    <button type="button" class="reuse-add">Add</button>
  </li>
</template>
<template class="image-rename-template">
  <input class="image-name-input" type="text" aria-label="Image name" />
</template>
`,l=`/* Images: the open document's folder for \\includegraphics (ADR 0013). */
:host {
  display: block;
  border-top: 1px solid var(--boba-border);
}

:host .images.dragging {
  outline: 2px dashed var(--boba-accent, currentColor);
  outline-offset: -4px;
}

:host .image-empty,
:host .image-status {
  margin: 0;
  padding: 0 0.75rem 0.75rem;
  font-size: 0.8rem;
  color: var(--boba-text-muted);
  overflow-wrap: anywhere;
}

:host .image-status:empty {
  display: none;
}

:host .image-list,
:host .reuse-list {
  list-style: none;
  margin: 0;
  padding: 0 0 0.5rem;
}

:host .image-item,
:host .reuse-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.25rem 0.25rem 0.75rem;
}

:host .image-item:hover,
:host .image-item:focus-within {
  background: var(--boba-border);
}

:host .image-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

:host .image-name {
  font-size: 0.85rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:host .image-meta {
  font-size: 0.7rem;
  color: var(--boba-text-muted);
}

:host .image-actions {
  display: flex;
  opacity: 0;
}

:host .image-item:hover .image-actions,
:host .image-item:focus-within .image-actions {
  opacity: 1;
}

:host .image-name-input {
  font: inherit;
  font-size: 0.85rem;
  min-width: 0;
  padding: 0.125rem 0.25rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .image-reuse {
  padding: 0 0.5rem 0.5rem 0.75rem;
  font-size: 0.8rem;
}

:host .image-reuse summary {
  cursor: pointer;
  color: var(--boba-text-muted);
  padding: 0.25rem 0;
}

:host .reuse-item {
  padding-left: 0;
}

:host .reuse-add {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}
`,u=e({ImagePanelComponent:()=>d}),d=class extends t{static tagName=`image-panel`;list;reuseList;renaming=null;replacing=!1;constructor(){super(c,l)}init(){this.list=this.querySelector(`.image-list`),this.reuseList=this.querySelector(`.reuse-list`);let e=this.querySelector(`.add-image-input`);this.querySelector(`.add-image`).addEventListener(`click`,()=>e.click()),e.addEventListener(`change`,async()=>{await this.add([...e.files??[]]),e.value=``});let t=this.querySelector(`.images`);t.addEventListener(`dragover`,e=>{e.dataTransfer?.types.includes(`Files`)&&(e.preventDefault(),t.classList.add(`dragging`))}),t.addEventListener(`dragleave`,()=>t.classList.remove(`dragging`)),t.addEventListener(`drop`,e=>{e.preventDefault(),t.classList.remove(`dragging`),this.add([...e.dataTransfer?.files??[]])}),window.addEventListener(`paste`,e=>{let t=[...e.clipboardData?.files??[]].filter(e=>/^image\/|^application\/pdf$/.test(e.type));t.length&&(e.preventDefault(),i.addImages(t.map(e=>({name:f(e),blob:e}))))}),this.render(n.getState()),n.addEventListener(`change`,(e=>this.render(e.detail))),r.addEventListener(`change`,()=>this.render(n.getState()))}add(e){return i.addImages(e.map(e=>({name:e.name,blob:e})))}render(e){let{images:t,elsewhere:n,status:a,documentId:o}=e,s=t.map(e=>this.renderImage(e));this.replacing=!0;try{this.list.replaceChildren(...s)}finally{this.replacing=!1}this.querySelector(`.image-empty`).hidden=t.length>0||o===null,this.querySelector(`.image-status`).textContent=a;let c=new Map(r.getState().documents.map(e=>[e.id,e.name])),l=this.querySelector(`.image-reuse`);l.hidden=n.length===0;let u=this.querySelector(`.reuse-item-template`);this.reuseList.replaceChildren(...n.map(e=>{let t=u.content.cloneNode(!0).firstElementChild;t.querySelector(`.image-name`).textContent=e.name,t.querySelector(`.image-meta`).textContent=`in ${c.get(e.documentId)??`another document`}`;let n=t.querySelector(`.reuse-add`);return n.setAttribute(`aria-label`,`Add ${e.name} to this document`),n.addEventListener(`click`,()=>i.reuseImage(e.id)),t}))}renderImage(e){let t=this.querySelector(`.image-item-template`).content.cloneNode(!0).firstElementChild;t.title=s(e.name),t.querySelector(`.image-name`).textContent=e.name,t.querySelector(`.image-meta`).textContent=o(e.info,e.bytes);let n=(n,r,i)=>{let a=t.querySelector(n);return a.setAttribute(`aria-label`,`${r} ${e.name}`),a.title=i,a};if(n(`.image-copy`,`Copy \\includegraphics for`,`Copy \\includegraphics`).addEventListener(`click`,()=>void this.copy(e.name)),n(`.image-rename`,`Rename`,`Rename`).addEventListener(`click`,()=>this.startRename(t,e.name)),n(`.image-download`,`Download`,`Download`).addEventListener(`click`,()=>i.downloadImage(e.name)),n(`.image-delete`,`Delete`,`Delete`).addEventListener(`click`,()=>{confirm(`Delete ${e.name} from this document?`)&&i.deleteImage(e.name)}),this.renaming?.name===e.name){let n=this.renaming.value;queueMicrotask(()=>{t.isConnected&&this.renaming?.name===e.name&&this.startRename(t,e.name,n)})}return t}async copy(e){let t=s(e);try{await navigator.clipboard.writeText(t),n.setState({status:`Copied ${t}`})}catch{n.setState({status:`Use ${t}`})}}startRename(e,t,r=t){this.renaming={name:t,value:r};let a=this.querySelector(`.image-rename-template`).content.cloneNode(!0).firstElementChild;a.value=r,e.querySelector(`.image-name`).replaceWith(a),a.focus(),r===t&&a.setSelectionRange(0,t.lastIndexOf(`.`)>0?t.lastIndexOf(`.`):t.length),a.addEventListener(`input`,()=>{this.renaming?.name===t&&(this.renaming.value=a.value)});let o=!1,s=async e=>{o||(o=!0,this.renaming=null,e&&a.value.trim()&&a.value.trim()!==t&&await i.renameImage(t,a.value),this.render(n.getState()))};a.addEventListener(`keydown`,e=>{e.key===`Enter`&&s(!0),e.key===`Escape`&&s(!1)}),a.addEventListener(`blur`,()=>{!this.replacing&&!this.hasAttribute(`data-moving`)&&s(!0)})}};function f(e){return/^image\.\w+$/.test(e.name)||!e.name?null:e.name}customElements.get(d.tagName)||customElements.define(d.tagName,d);export{u as t};