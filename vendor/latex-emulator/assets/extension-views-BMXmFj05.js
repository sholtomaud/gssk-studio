import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{r as n,t as r}from"./extensions-service-BvUM4tX-.js";import{t as i}from"./ui-store-KUBCkgnM.js";import{S as a}from"./workspace-service-D0U9HrQk.js";var o=`<div
  class="extension-view"
  id="extension-view"
  role="tabpanel"
  aria-label="Extension"
  hidden
></div>
`,s=`/* The side bar view of an extension (ADR 0069): its frame fills it. */
:host {
  display: contents;
}

:host .extension-view {
  height: 100%;
}

:host .extension-view[hidden] {
  display: none;
}

:host iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: none;
}
`,c=e({ExtensionViewsComponent:()=>l}),l=class extends t{static tagName=`extension-views`;shown=``;close=null;constructor(){super(o,s)}init(){this.show(),i.addEventListener(`change`,()=>this.show()),r.store.addEventListener(`change`,()=>this.show())}show(){let{explorerOpen:e,sideView:t}=i.getState(),o=this.querySelector(`.extension-view`),s=r.active().flatMap(e=>e.views.map(t=>({manifest:e,view:t}))).find(e=>a(e.manifest.id,e.view.id)===t);o.hidden=!s;let c=s&&e?`${t} ${s.manifest.version}`:``;c!==this.shown&&(this.shown=c,this.close?.then(e=>e()),this.close=null,s&&c&&(o.setAttribute(`aria-label`,s.view.title),this.close=n(s.manifest,s.view,o)))}};customElements.get(l.tagName)||customElements.define(l.tagName,l);export{c as t};