import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{_ as n,g as r,u as i}from"./workspace-service-DA4U0M3w.js";import{t as a}from"./bib-store-p5D0bmRn.js";import{t as o}from"./document-store-DQ-ZRPV_.js";import{t as s}from"./debounce-Cz3zduh_.js";var c=`<div class="bib-notice twice" hidden>
  <p class="bib-notice-text" id="bib-twice"></p>
  <button
    type="button"
    class="bib-notice-button merge"
    aria-describedby="bib-twice"
  >
    Merge duplicates
  </button>
</div>
<div class="bib-notice old" hidden>
  <p class="bib-notice-text" id="bib-old"></p>
  <button
    type="button"
    class="bib-notice-button update"
    aria-describedby="bib-old"
  >
    Update citations
  </button>
</div>
<button type="button" class="bib-notice-button undo" hidden>Undo merge</button>
`,l=`/* Works a .bib file has twice (ADR 0100). */
:host {
  display: block;
}

:host .bib-notice {
  margin: 0 0.75rem 0.75rem;
  padding: 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  font-size: 0.8rem;
}

:host .bib-notice[hidden],
:host .bib-notice-button[hidden] {
  display: none;
}

:host .bib-notice-text {
  margin: 0 0 0.375rem;
  overflow-wrap: anywhere;
}

:host .bib-notice-button {
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: inherit;
  font: inherit;
  font-size: 0.8rem;
  cursor: pointer;
}

:host .bib-notice-button:hover {
  background: var(--boba-border);
}

:host .undo {
  margin: 0 0.75rem 0.75rem;
}
`,u=e({BibDuplicatesComponent:()=>f}),d=3,f=class extends t{static tagName=`bib-duplicates`;found=null;constructor(){super(c,l)}init(){let e=(e,t)=>this.querySelector(e).addEventListener(`click`,()=>void t());e(`.merge`,()=>i.mergeDuplicates()),e(`.update`,()=>i.updateCitations()),e(`.undo`,()=>i.undoMerge()),this.render();let t=s(()=>this.render(),300);a.addEventListener(`change`,t),o.addEventListener(`change`,t)}render(){let{sources:e,canUndoMerge:t}=a.getState(),{source:i}=o.getState();this.found?.sources!==e&&(this.found={sources:e,works:Object.entries(e).flatMap(([e,t])=>n(t).map(({keep:t,drop:n})=>[`${e}.bib`,[...new Set([t,...n].map(e=>e.key))].join(` and `)]))});let{works:s}=this.found,c=[...new Set(s.map(([e])=>e))].join(`, `),l=s.slice(0,d).map(([,e])=>e);s.length>d&&l.push(`…`),this.show(`.twice`,s.length&&`${s.length===1?`1 work is`:`${s.length} works are`} in ${c} more than once: ${l.join(`; `)}.`);let u=r(i,e).length;this.show(`.old`,u&&`${u===1?`1 citation uses`:`${u} citations use`} a key from before a merge. ${u===1?`It still works`:`They still work`} here.`),this.querySelector(`.undo`).hidden=!t}show(e,t){let n=this.querySelector(e);n.hidden=!t,n.querySelector(`.bib-notice-text`).textContent=t||``}};customElements.get(f.tagName)||customElements.define(f.tagName,f);export{u as t};