import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{i as n,s as r,t as i}from"./zotero-plugin-service-_Vw2DLI2.js";import{t as a}from"./editor-bridge-rxzWaN8k.js";import{t as o}from"./ui-store-KUBCkgnM.js";import{t as s}from"./debounce-Cz3zduh_.js";import{l as c}from"./analyze-AeRO5wn9.js";import{m as l}from"./mathml-BfSNsi_N.js";import{n as u}from"./cite-check-eXwoSKWi.js";import{a as d}from"./commands-service-CvncHv3b.js";import{c as f,i as p,l as m,r as h,t as g}from"./zettels-service-DCmmzJTI.js";import"./zettel-drafts-Dd8ApBL2.js";function _(e,t){let n=c(l(e).root,e);return n.findLast(e=>e.range.start<=t)??n[0]}function v(e,t,n,r){let i=new Set(m(t,{...r,quote:``}).map(e=>e.key)),a=new Set(u(n.slice(r.start,r.end)).map(e=>e.key));return e.filter(e=>i.has(e.key)||e.sources.some(e=>a.has(e.citationKey))).map(e=>e.id)}function y(e,t,n){let r=new Map(e.map(e=>[e.id,e])),i=new Map;for(let{id:t}of e){let e=d(t);e&&i.set(e,[...i.get(e)??[],t])}let a=[...new Set(t)].filter(e=>r.has(e)),o=new Set(a);for(let e of a){for(let t of r.get(e).links)o.add(t);let t=d(e);t&&r.has(t)&&o.add(t);for(let t of i.get(e)??[])o.add(t)}let s=[...o].filter(e=>r.has(e)),c=s.slice(0,n),l=new Set(c),u=[];for(let e of c){for(let t of r.get(e).links)l.has(t)&&!u.some(n=>n.from===t&&n.to===e)&&u.push({from:e,to:t,kind:`link`});let t=d(e);t&&l.has(t)&&u.push({from:e,to:t,kind:`branch`})}return{nodes:c.map((e,t)=>({id:e,title:r.get(e).title,near:t>=a.length})),edges:u,more:s.length-c.length}}function b({nodes:e,edges:t},n,r,i){let a=e.length;if(a===1)return[{x:n/2,y:r/2}];let o=e.map((e,t)=>{let n=Math.sqrt((t+.5)/a),r=t*2.39996;return{x:n*Math.cos(r),y:n*Math.sin(r)}}),s=new Map(e.map((e,t)=>[e.id,t])),c=1.6/Math.sqrt(a);for(let e=0;e<200;e++){let n=o.map(()=>({x:0,y:0})),r=(e,t,r)=>{let i=o[e].x-o[t].x,a=o[e].y-o[t].y,s=r/(Math.hypot(i,a)||.001);n[e].x+=i*s,n[e].y+=a*s,n[t].x-=i*s,n[t].y-=a*s},i=(e,t)=>Math.hypot(o[e].x-o[t].x,o[e].y-o[t].y)||.001;for(let e=0;e<a;e++)for(let t=e+1;t<a;t++)r(e,t,c*c/i(e,t));for(let e of t){let t=s.get(e.from),n=s.get(e.to);r(t,n,-(i(t,n)**2)/c)}let l=.12*(1-e/200);n.forEach((e,t)=>{e.x-=o[t].x*.3,e.y-=o[t].y*.3;let n=Math.hypot(e.x,e.y)||1;o[t].x+=e.x/n*Math.min(n,l),o[t].y+=e.y/n*Math.min(n,l)})}let l=(e,t)=>{let n=o.map(t=>t[e]),r=Math.min(...n),a=Math.max(...n)-r||1;return e=>i+(e-r)/a*(t-2*i)},u=l(`x`,n),d=l(`y`,r);return o.map(e=>({x:u(e.x),y:d(e.y)}))}function x(e,t){let n=t.toLowerCase().split(/\s+/).filter(Boolean);return e.filter(e=>{let t=[e.id,e.title,e.body,...e.tags,...e.sources.flatMap(e=>[e.title,e.citationKey])].join(`
`).toLowerCase();return n.every(e=>t.includes(e))})}var S=`<section class="zettels" aria-label="Zettels">
  <div class="zettels-header">
    <h2 class="zettels-title">Zettels</h2>
    <button type="button" class="zettels-button zettels-refresh">
      Refresh
    </button>
  </div>
  <div class="zettels-connect" hidden>
    <p class="zettels-note">
      Your zettels are notes in Zotero. To see them here, connect Zotero.
    </p>
    <button type="button" class="zettels-button zettels-connect-open">
      Connect Zotero
    </button>
  </div>
  <p class="zettels-status" role="status"></p>
  <div class="zettels-all" hidden>
    <section class="zettels-here" aria-label="This paragraph">
      <h3>This paragraph</h3>
      <p class="zettels-note here-empty"></p>
      <ul class="here-list"></ul>
      <details class="lost" hidden>
        <summary></summary>
        <ul class="lost-list"></ul>
      </details>
    </section>
    <section class="zettels-graph" aria-label="Around this section">
      <h3 class="graph-title"></h3>
      <p class="zettels-note graph-empty">
        Nothing yet. It shows zettels linked to these paragraphs, or drawing on
        a work cited here.
      </p>
      <div class="graph"></div>
      <p class="zettels-note graph-more" hidden></p>
    </section>
    <details class="zettels-inbox" hidden>
      <summary></summary>
      <p class="zettels-note">
        Written by agents. Reject moves the note to Zotero’s trash.
      </p>
      <ul class="inbox-list"></ul>
      <p class="zettels-note inbox-more" hidden></p>
    </details>
    <zettel-drafts></zettel-drafts>
    <section aria-label="All zettels">
      <h3 class="all-title"></h3>
      <input
        class="zettels-query"
        type="search"
        aria-label="Search zettels"
        placeholder="ID, words, tag or source"
      />
      <ul class="zettel-list"></ul>
      <p class="zettels-note list-more" hidden></p>
    </section>
  </div>
  <datalist id="zettels-ids"></datalist>
  <template class="zettel-template">
    <li class="zettel" draggable="true">
      <button type="button" class="zettel-open">
        <span class="zettel-id"></span> <span class="zettel-name"></span>
      </button>
    </li>
  </template>
  <template class="detail-template">
    <div class="zettel-detail">
      <p class="detail-body"></p>
      <p class="zettels-note detail-tags"></p>
      <ul class="detail-sources" aria-label="Sources"></ul>
      <ul class="detail-links" aria-label="Linked zettels"></ul>
      <div class="zettels-actions detail-actions">
        <button type="button" class="zettels-button detail-use">
          Use in the text
        </button>
        <button type="button" class="zettels-button detail-link">
          Link to this paragraph
        </button>
        <a class="zettels-button detail-zotero">Open in Zotero</a>
      </div>
      <form class="detail-relate">
        <input
          list="zettels-ids"
          aria-label="Link to another zettel"
          placeholder="Link to another: its ID"
          autocomplete="off"
          required
        />
        <button type="submit" class="zettels-button">Link</button>
      </form>
    </div>
  </template>
  <template class="link-template">
    <li class="zettel-link">
      <button type="button" class="link-open"></button>
      <button type="button" class="link-remove">
        <span aria-hidden="true">✕</span>
      </button>
    </li>
  </template>
  <template class="inbox-template">
    <li class="inbox-item">
      <p class="inbox-name"></p>
      <p class="detail-body"></p>
      <p class="zettels-note inbox-sources"></p>
      <div class="zettels-actions">
        <button type="button" class="zettels-button inbox-accept">
          Accept
        </button>
        <button type="button" class="zettels-button inbox-reject">
          Reject
        </button>
      </div>
    </li>
  </template>
</section>
`,C=`/* The Zettels view (ADR 0070). */
:host {
  display: block;
}

:host .zettels {
  padding: 0 0.75rem 0.75rem;
  font-size: 0.8rem;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

:host .zettels-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0.375rem 0;
}

:host .zettels-title {
  margin: 0;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--boba-text-muted);
}

:host :is(h3, summary) {
  margin: 0.75rem 0 0.25rem;
  font-size: 0.8rem;
  font-weight: 600;
}

:host summary {
  cursor: pointer;
}

:host .zettels-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
}

:host .zettels-note,
:host .zettels-status {
  margin: 0.25rem 0;
  font-size: 0.75rem;
  color: var(--boba-text-muted);
}

:host .zettels-status:empty,
:host .detail-body:empty,
:host .zettels-note:empty,
:host ul:empty,
:host [hidden] {
  display: none;
}

:host ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .zettels-query,
:host .detail-relate input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 0.25rem 0.375rem;
  font: inherit;
  font-size: 0.75rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .zettel-list {
  margin-top: 0.375rem;
}

:host :is(.zettel, .inbox-item) {
  border-top: 1px solid var(--boba-border);
}

:host .inbox-item {
  padding: 0.375rem 0;
}

:host :is(.zettel-open, .link-open) {
  flex: 1;
  padding: 0.25rem 0;
  font: inherit;
  text-align: left;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
}

:host .zettel-open {
  width: 100%;
}

:host :is(.zettel-open, .link-open:enabled):hover {
  text-decoration: underline;
}

:host .link-open:disabled {
  cursor: default;
}

:host .zettel-id,
:host .inbox-name {
  font-weight: 600;
}

:host .inbox-name,
:host .detail-body {
  margin: 0 0 0.25rem;
}

:host .detail-body {
  white-space: pre-line;
}

:host .zettel-detail {
  padding: 0 0 0.5rem;
}

:host .detail-sources {
  margin: 0.25rem 0;
  padding-left: 1rem;
  list-style: disc;
  font-size: 0.75rem;
}

:host .zettel-link {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
}

:host .link-remove {
  border: 0;
  background: none;
  color: var(--boba-text-muted);
  cursor: pointer;
}

:host .zettels-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.375rem;
}

:host .detail-relate {
  display: flex;
  gap: 0.375rem;
  margin-top: 0.375rem;
}

:host .graph svg {
  display: block;
  width: 100%;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
}

:host .graph line {
  stroke: var(--boba-text-muted);
  stroke-width: 1;
}

:host .graph line.branch {
  stroke-dasharray: 3 3;
}

:host .graph .node {
  cursor: pointer;
}

:host .graph circle {
  fill: var(--boba-accent);
}

:host .graph .near circle {
  fill: var(--boba-bg);
  stroke: var(--boba-text-muted);
}

:host .graph text {
  font-size: 10px;
  text-anchor: middle;
  fill: var(--boba-text);
}

:host .graph .node:focus-visible {
  outline: none;
}

:host .graph .node:focus-visible circle {
  stroke: var(--boba-accent);
  stroke-width: 3;
}

:host :is(button, input, a, summary):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,w=e({ZettelsPanelComponent:()=>A}),T=`http://www.w3.org/2000/svg`,E={width:260,height:190,margin:18},D=24,O=200,k=20,A=class extends t{static tagName=`zettels-panel`;opened=null;drawn=[];constructor(){super(S,C)}init(){this.on(`.zettels-refresh`,`click`,()=>void this.load()),this.on(`.zettels-connect-open`,`click`,()=>{o.setState({sideView:`references`});let e=document.querySelector(`.zotero-plugin-details`);e&&(e.open=!0),e?.scrollIntoView({block:`nearest`})}),this.on(`.zettels-query`,`input`,()=>this.list());let e=s(()=>this.show(),100);p.store.addEventListener(`change`,e),a.addEventListener(`change`,e),o.addEventListener(`change`,e),r.addEventListener(`change`,e),this.show()}on(e,t,n){this.querySelector(e).addEventListener(t,n)}clone(e){return this.querySelector(`.${e}-template`).content.firstElementChild.cloneNode(!0)}say(e){this.querySelector(`.zettels-status`).textContent=e}async load(){await i.check(),r.getState().status.state===`connected`&&await p.load()}asked=!1;show(){let{explorerOpen:e,sideView:t}=o.getState();if(!e||t!==`zettels`)return;let n=r.getState().status.state,{status:i,message:a,zettels:s}=p.store.getState();(!this.asked||i===`idle`&&n===`connected`)&&(this.asked=!0,this.load());let c=(e,t)=>this.querySelector(e).hidden=t;c(`.zettels-connect`,n===`connected`),c(`.zettels-all`,i!==`ready`&&!s.length&&!this.links()),this.say(a||(i===`loading`&&!s.length?`Reading your zettels…`:i===`ready`&&!s.length?`No zettels yet. In Zotero, write a note whose first line is an ID and a claim, such as “1 Energy is the currency of systems”, and put it in the Zettelkasten collection.`:``)),this.here(),this.graph(),this.inbox(),this.list()}links=()=>p.store.getState().links.length;open(e){this.opened=e;let t=this.querySelector(`.zettels-query`),n=p.store.getState().zettels.find(t=>t.key===e);n&&(t.value=n.id),this.list();let r=this.querySelector(`.zettel-detail`)?.closest(`li`);r?.scrollIntoView({block:`nearest`}),r?.querySelector(`.zettel-open`).focus()}here(){let{offset:e}=a.getState(),t=p.linksHere(e),n=this.querySelector(`.here-empty`);n.hidden=!!t.length,n.textContent=`No zettels linked. Open one below, then Link to this paragraph.`,this.querySelector(`.here-list`).replaceChildren(...t.map(e=>this.paragraphLink(e)));let r=p.store.getState().links.filter(f),i=this.querySelector(`.lost`);i.hidden=!r.length,i.querySelector(`summary`).textContent=`Links to deleted paragraphs (${r.length})`,i.querySelector(`ul`).replaceChildren(...r.map(e=>this.paragraphLink(e)))}paragraphLink(e){let t=p.store.getState().zettels.find(t=>t.key===e.key),{id:n,title:r}=t??e;return this.link(`${n} ${r}`,t?()=>this.open(e.key):null,`Unlink ${n} from this paragraph`,()=>p.unlinkParagraph(e))}link(e,t,n,r){let i=this.clone(`link`),a=i.querySelector(`.link-open`);a.textContent=e,a.disabled=!t,t&&a.addEventListener(`click`,t);let o=i.querySelector(`.link-remove`);return o.setAttribute(`aria-label`,n),o.setAttribute(`title`,n),o.addEventListener(`click`,r),i}graph(){let{zettels:e,links:t,source:n}=p.store.getState(),r=_(n,a.getState().offset);this.querySelector(`.graph-title`).textContent=`Around “${r.title}”`;let i=y(e,v(e,t,n,r.range),D);this.querySelector(`.graph-empty`).hidden=!!i.nodes.length;let o=this.querySelector(`.graph-more`);o.hidden=!i.more,o.textContent=`${i.more} more aren’t drawn.`;let s=this.querySelector(`.graph`);if(!i.nodes.length)return s.replaceChildren();let c=(e,t)=>{let n=document.createElementNS(T,e);for(let[e,r]of Object.entries(t))n.setAttribute(e,String(r));return n},{width:l,height:u,margin:d}=E,f=b(i,l,u,d),m=new Map(i.nodes.map((e,t)=>[e.id,f[t]])),h=c(`svg`,{viewBox:`0 0 ${l} ${u}`,role:`group`,"aria-label":`Graph of zettels`});for(let e of i.edges){let t=m.get(e.from),n=m.get(e.to);h.append(c(`line`,{x1:t.x,y1:t.y,x2:n.x,y2:n.y,class:e.kind}))}i.nodes.forEach((t,n)=>{let r=`${t.id} ${t.title}`,i=c(`g`,{class:t.near?`node near`:`node`,role:`button`,tabindex:0,"aria-label":r,transform:`translate(${f[n].x} ${f[n].y})`}),a=c(`title`,{});a.textContent=r;let o=c(`text`,{y:-8});o.textContent=t.id,i.append(a,c(`circle`,{r:t.near?4:6}),o);let s=e.find(e=>e.id===t.id).key;i.addEventListener(`click`,()=>this.open(s)),i.addEventListener(`keydown`,e=>{[`Enter`,` `].includes(e.key)&&(e.preventDefault(),this.open(s))}),h.append(i)}),s.replaceChildren(h)}inbox(){let e=p.inbox(),t=this.querySelector(`.zettels-inbox`);t.hidden=!e.length,t.querySelector(`summary`).textContent=`Inbox (${e.length})`;let n=t.querySelector(`.inbox-more`);n.hidden=e.length<=k,n.textContent=`The first ${k} are shown.`,t.querySelector(`ul`).replaceChildren(...e.slice(0,k).map(e=>{let t=this.clone(`inbox`);t.querySelector(`.inbox-name`).textContent=`${e.id} ${e.title}`,t.querySelector(`.detail-body`).textContent=e.body,t.querySelector(`.inbox-sources`).textContent=e.sources.map(e=>e.title).join(`; `);let n=(n,r)=>{let i=t.querySelector(`.inbox-${n}`);i.setAttribute(`aria-label`,`${i.textContent.trim()} ${e.id}`),i.addEventListener(`click`,()=>{for(let e of t.querySelectorAll(`button`))e.disabled=!0;r()})};return n(`accept`,()=>p.accept(e)),n(`reject`,()=>p.reject(e)),t}))}list(){let{zettels:e}=p.store.getState(),t=this.querySelector(`.zettels-query`).value,n=[e,t,this.opened];if(n.every((e,t)=>e===this.drawn[t]))return;e!==this.drawn[0]&&this.querySelector(`#zettels-ids`).replaceChildren(...e.map(e=>new Option(e.title,e.id))),this.drawn=n;let r=x(e,t);this.querySelector(`.all-title`).textContent=t?`Found (${r.length})`:`All zettels (${e.length})`,this.querySelector(`.zettel-list`).replaceChildren(...r.slice(0,O).map(e=>this.zettel(e)));let i=this.querySelector(`.list-more`);i.hidden=r.length<=O,i.textContent=`The first ${O} are shown. Search to see others.`}zettel(e){let t=this.clone(`zettel`);t.title=`Drag it into the text to use it`,t.querySelector(`.zettel-id`).textContent=e.id,t.querySelector(`.zettel-name`).textContent=e.title,t.addEventListener(`dragstart`,t=>{t.dataTransfer.setData(g,e.key),t.dataTransfer.setData(`text/plain`,`${e.title}\n\n${e.body}`.trim()),t.dataTransfer.effectAllowed=`copy`});let n=t.querySelector(`.zettel-open`),r=this.opened===e.key;return n.setAttribute(`aria-expanded`,String(r)),n.addEventListener(`click`,()=>{this.opened=r?null:e.key,this.list(),this.querySelectorAll(`.zettel-open`).values().find(t=>t.querySelector(`.zettel-id`).textContent===e.id)?.focus()}),r&&t.append(this.detail(e)),t}detail(e){let t=p.store.getState().zettels,r=this.clone(`detail`);r.querySelector(`.detail-body`).textContent=e.body,r.querySelector(`.detail-tags`).textContent=e.tags.join(`, `),r.querySelector(`.detail-sources`).append(...e.sources.map(e=>{let t=document.createElement(`li`);return t.textContent=`${e.title} (${e.citationKey})`,t})),r.querySelector(`.detail-links`).append(...e.links.flatMap(n=>{let r=t.find(e=>e.id===n);return r?this.link(`${n} ${r.title}`,()=>this.open(r.key),`Unlink ${e.id} and ${n}`,()=>void p.relate(e.id,n,!1)):[]})),r.querySelector(`.detail-use`).addEventListener(`click`,()=>void h(e,a.getState().offset).then(e=>this.say(e))),r.querySelector(`.detail-link`).addEventListener(`click`,()=>{p.linkParagraph(e,a.getState().offset)?this.say(``):this.say(`Put the caret in a paragraph of the text first, then link it.`)}),r.querySelector(`a`).href=n(e.key);let i=r.querySelector(`form`);return i.addEventListener(`submit`,n=>{n.preventDefault();let r=i.querySelector(`input`).value.trim();t.some(e=>e.id===r)?r===e.id?this.say(`A zettel can’t link to itself.`):p.relate(e.id,r,!0):this.say(`There is no zettel ${r}.`)}),r}};customElements.get(A.tagName)||customElements.define(A.tagName,A);export{w as t};