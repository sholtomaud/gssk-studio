import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{n}from"./submission-service-yW-fM1V2.js";import{t as r}from"./document-store-B7Ain4wm.js";import{s as i}from"./editor-bridge-ZDzlYIvc.js";import{d as a}from"./workspace-service-hWdE8W23.js";import{n as o}from"./svg-to-png-CwQSIfI3.js";import{i as s,r as c}from"./matrix-DC0ablB2.js";var l=/^(\(?[a-z]\)|\(?[ivx]+\)|[A-Z]{0,3}\d+(?:\.\d+)*[a-z]?)[.):]?\s+(?=\S)/,u=/^[•▪◦‣·*–-]\s+/,d=/\.{4,}\s*\d+\s*$|…\s*\d+\s*$/,f=/\b(must|shall|(is|are|be) required to|(is|are) mandatory|needs? to)\b/i,p=/\b(should|(is|are) (expected|encouraged|invited) to|desirable|would be an advantage)\b/i,m=/^(please\s+)?(describe|provide|explain|demonstrate|set out|state|submit|include|confirm|detail|outline|give|list|show|complete|attach|identify|specify)\b/i,h=/^(the\s+)?(authority|council|buyer|customer|client|agency|department|university|purchaser|principal|contracting (authority|entity)|we)\s+(shall|must|will|should|may|reserves?)\b/i,g=/\b(?:max(?:imum|\.)?(?: of)?|up to|no more than|not (?:to )?exceed(?:ing)?|at most|limit(?:ed)?(?: of| to|:)?|within)\s*(\d[\d,]*)\s*(?:A4 |single-sided |sides of )*(word|page|character)s?\b/i,_=/\b(\d[\d,]*)\s*(word|page|character)s?\s*(?:max(?:imum)?|limit)\b/i;function v(e){let t=[],n=new Map,r=``,i=``,a=0;for(let{number:o,text:s}of y(e)){if(b(o,s)){r=[o,s].filter(Boolean).join(` `),i=o.replace(/\.$/,``);continue}let e=/^\(?[a-z]+\)/.test(o),c=o.replace(/[.:]$/,``);o&&!e&&(i=c);let l=S(s);if(!l)continue;let u=e?`${i}(${o.replace(/[().]/g,``)})`:c||`R${++a}`,d=(n.get(u)??0)+1;n.set(u,d),d>1&&(u+=`-${d}`);let f=g.exec(s)??_.exec(s);t.push({id:u,text:s,kind:l,heading:r,...f?{limit:`${f[1]} ${f[2].toLowerCase()}s`}:{}})}return t}function y(e){let t=[],n=!1;for(let r of e.split(/\r?\n/)){let e=r.replace(/\s+/g,` `).trim();if(!e||d.test(e)){n=!1;continue}let i=n&&/^\d+\s+\p{Ll}/u.test(e)?null:l.exec(e),a=u.exec(e);i?t.push({number:e.slice(0,i[0].length).trim(),text:e.slice(i[0].length)}):a?t.push({number:``,text:e.slice(a[0].length)}):n&&!b(t.at(-1).number,t.at(-1).text)?t.at(-1).text+=` ${e}`:t.push({number:``,text:e}),n=!0}return t}var b=(e,t)=>t.length<=80&&!/[.;:,?!]$/.test(t)&&!S(t)&&(/^[A-Z]?\d/.test(e)||!e&&/^\p{Lu}/u.test(t)),x=new Intl.Segmenter(`en`,{granularity:`sentence`});function S(e){let t=null;for(let{segment:n}of x.segment(e)){let e=n.trim().replace(h,``);if(f.test(e)||m.test(e))return`must`;p.test(e)&&(t=`should`)}return t}async function C(e,t){let n=/\.([^.]+)$/.exec(e)?.[1].toLowerCase()??``;if(n===`pdf`)throw Error(`This app can’t read the text in a PDF. Open ${e}, select all its text, and paste it here.`);if(n===`docx`)return w(e,t);if([`txt`,`md`,`csv`,`text`].includes(n))return new TextDecoder().decode(t);throw Error(`This app can’t read ${e}. Use a .docx or .txt file, or paste the text.`)}async function w(e,t){let n;try{n=await o(t)}catch{throw Error(`${e} can’t be opened: it may be damaged.`)}let r=n.find(e=>e.path===`word/document.xml`);if(!r)throw Error(`${e} isn’t a Word document.`);let i=new TextDecoder().decode(r.bytes),a=``,s=0,c=!1;for(let[,e,t]of i.matchAll(/<([^>]*)>([^<]*)/g)){let n=/^\/?[\w:]+/.exec(e)?.[0],r=e.endsWith(`/`);n===`w:t`?c=!r:n===`/w:t`?c=!1:n===`w:tab`||n===`w:br`?a+=` `:n===`w:tc`?s++:n===`/w:tc`?s--:n===`/w:tr`?a=`${a.trimEnd()}\n\n`:(n===`/w:p`||n===`w:p`&&r)&&(a+=s?` `:`

`),c&&(a+=E(t))}return a}var T={amp:`&`,lt:`<`,gt:`>`,quot:`"`,apos:`'`},E=e=>e.replace(/&(?:#(x?)([\da-f]+)|(\w+));/gi,(e,t,n,r)=>n?String.fromCodePoint(parseInt(n,t?16:10)):T[r]??e);async function D(e){let t=[],n=[];for(let r of e)try{let e=new Uint8Array(await r.arrayBuffer());t.push((await C(r.name,e)).trim())}catch(e){n.push(e instanceof Error?e.message:String(e))}return{text:t.join(`

`),problems:n}}async function O(e,t){await a.createFrom(`Response to ${e}`,s(e,t)),n(`tender`)}function k(e){let{source:t}=r.getState();return i(c(t,e))?(n(`tender`),!0):!1}var A=`<dialog class="tender" aria-labelledby="tender-title">
  <h2 class="tender-title" id="tender-title">Answer a tender</h2>
  <p class="tender-note">
    Choose the buyer’s documents (.docx or .txt), or paste their text. For a
    PDF, open it, select all, and paste. Nothing leaves this browser.
  </p>
  <div class="tender-row">
    <button type="button" class="tender-choose">Choose files…</button>
    <input
      class="tender-input"
      type="file"
      accept=".docx,.txt,.md,.csv,text/plain"
      aria-label="Tender documents"
      multiple
      hidden
    />
    <input
      class="tender-name"
      type="text"
      aria-label="Name of the tender"
      placeholder="Name of the tender"
    />
  </div>
  <textarea
    class="tender-text"
    rows="7"
    aria-label="Text of the tender"
    placeholder="3.1 The supplier must …"
  ></textarea>
  <button type="button" class="tender-find">Find requirements</button>
  <p class="tender-status" role="status"></p>
  <ul class="tender-list" aria-label="Requirements"></ul>
  <div class="tender-actions">
    <button type="button" class="tender-close">Close</button>
    <button type="button" class="tender-add" hidden>
      Add the matrix to this document
    </button>
    <button type="button" class="tender-start" hidden>Start a response</button>
  </div>
  <template class="tender-item-template">
    <li>
      <label class="tender-item">
        <input type="checkbox" checked />
        <span class="tender-id"></span>
        <span class="tender-words"></span>
        <span class="tender-kind"></span>
      </label>
    </li>
  </template>
</dialog>
`,j=`/* A tender's requirements, chosen for the compliance matrix (ADR 0072). */
:host .tender {
  width: min(44rem, calc(100vw - 2rem));
  max-height: calc(100vh - 4rem);
  margin: auto;
  padding: 1.25rem;
  overflow-y: auto;
  border: 1px solid var(--boba-border);
  border-radius: 0.5rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font-size: 0.875rem;
}

:host .tender::backdrop {
  background: rgb(0 0 0 / 0.4);
}

:host .tender-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

:host .tender-note {
  margin: 0.5rem 0;
  color: var(--boba-text-muted);
}

:host .tender-row,
:host .tender-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

:host .tender-name {
  flex: 1;
  min-width: 10rem;
}

:host .tender-text {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin: 0.5rem 0;
  resize: vertical;
}

:host .tender-status {
  margin: 0.5rem 0;
  font-weight: 600;
}

:host .tender-status:empty {
  display: none;
}

:host .tender-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .tender-item {
  display: flex;
  gap: 0.75rem;
  align-items: start;
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
}

:host .tender-id {
  min-width: 3rem;
  font-weight: 600;
}

:host .tender-words {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

:host .tender-kind {
  color: var(--boba-text-muted);
}

:host .tender-actions {
  justify-content: flex-end;
  margin-top: 1rem;
}

:host .tender :is(button, textarea, .tender-name) {
  padding: 0.375rem 0.875rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font: inherit;
}

:host .tender button {
  cursor: pointer;
}

:host .tender .tender-start {
  border-color: var(--boba-primary);
  background: var(--boba-primary);
  color: var(--boba-bg);
  font-weight: 600;
}

:host .tender :is(button, textarea, input):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}
`,M=e({TenderDialogComponent:()=>N}),N=class extends t{static tagName=`tender-dialog`;dialog;text;name;found=[];constructor(){super(A,j)}init(){this.dialog=this.querySelector(`dialog`),this.text=this.querySelector(`.tender-text`),this.name=this.querySelector(`.tender-name`);let e=this.querySelector(`.tender-input`),t=(e,t)=>this.querySelector(e).addEventListener(`click`,t);t(`.tender-choose`,()=>e.click()),e.addEventListener(`change`,()=>{let t=[...e.files??[]];e.value=``,t.length&&this.read(t)}),this.text.addEventListener(`input`,()=>this.clear()),t(`.tender-find`,()=>this.find()),t(`.tender-close`,()=>this.dialog.close()),t(`.tender-add`,()=>{k(this.chosen())?this.dialog.close():this.say(`This document can’t be edited here.`)}),t(`.tender-start`,()=>{let e=this.chosen();this.dialog.close(),O(this.name.value.trim()||`the tender`,e)})}open(){this.text.value=``,this.name.value=``,this.clear(),this.dialog.showModal()}say(e){this.querySelector(`.tender-status`).textContent=e}clear(){this.found=[],this.say(``),this.querySelector(`.tender-list`).replaceChildren(),this.offer(!1)}offer(e){for(let t of this.querySelectorAll(`.tender-add, .tender-start`))t.hidden=!e}async read(e){let{text:t,problems:n}=await D(e);t&&(this.text.value=t,this.name.value||=e[0].name.replace(/\.[^.]+$/,``),this.find()),n.length&&this.say([...n,this.querySelector(`.tender-status`).textContent??``].join(` `))}find(){this.clear(),this.found=v(this.text.value);let e=this.found.length;this.say(e?`Found ${e} ${e===1?`requirement`:`requirements`}. Untick what isn’t one, and check the tender for any that were missed.`:`Found no requirements. They are clauses that say must, shall or should, or ask you to describe or provide something.`),this.offer(e>0),this.querySelector(`.tender-list`).replaceChildren(...this.found.map(e=>this.item(e)))}chosen(){let e=this.querySelectorAll(`.tender-list input`);return this.found.filter((t,n)=>e[n].checked)}item(e){let t=this.querySelector(`.tender-item-template`).content.cloneNode(!0).firstElementChild;return t.querySelector(`.tender-id`).textContent=e.id,t.querySelector(`.tender-words`).textContent=e.text,t.querySelector(`.tender-kind`).textContent=(e.kind===`must`?`Must`:`Should`)+(e.limit?`, ${e.limit}`:``),t.querySelector(`input`).addEventListener(`change`,()=>this.offer(this.chosen().length>0)),t}};customElements.get(N.tagName)||customElements.define(N.tagName,N);export{M as t};