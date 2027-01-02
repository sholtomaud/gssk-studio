import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{h as t}from"./main-BKoWjywJ.js";import{d as n,dt as r,ft as i,ht as a,mt as o,pt as s,ut as c}from"./workspace-service-hWdE8W23.js";import{t as l}from"./bib-store-COZoIg74.js";import{t as u}from"./document-store-B7Ain4wm.js";import{t as d}from"./base-component-C_QmhJ9v.js";import{c as f}from"./editor-bridge-ZDzlYIvc.js";import{t as p}from"./debounce-Cz3zduh_.js";var m=3,h=class{store=new t({left:0,results:{}});fetch;now;running=null;constructor(e,t){this.fetch=e,this.now=t}async check(e){if(this.running||!e.length)return;let t=this.running=new AbortController,n=[...e];this.store.setState({left:n.length}),await Promise.all(Array.from({length:m},async()=>{for(;;){let e=n.shift();if(!e||t.signal.aborted)return;let r=await this.one(e,t.signal);if(t.signal.aborted)return;let{results:i,left:a}=this.store.getState();this.store.setState({left:a-1,results:{...i,[e]:r}})}})),this.running===t&&this.stop()}stop(){this.running?.abort(),this.running=null,this.store.setState({left:0})}async one(e,t){let n={fetch:this.fetch,signal:t};try{let[t,r]=await Promise.all([i(n,e,this.now()),c(n,e)]);return{copy:t,life:r,problem:``}}catch(e){return{copy:null,life:`unknown`,problem:e instanceof Error?e.message:String(e)}}}};function g(e,t){let n=({url:e})=>{let n=t[e];return n?n.life===`gone`?0:n.copy||n.problem?2:1:2};return[...e].sort((e,t)=>n(e)-n(t))}function _(e,t){let n=e.flatMap(({url:e})=>t[e]??[]);if(!n.length)return``;let r=e=>n.filter(e).length,i=r(e=>e.life===`gone`),a=r(e=>!e.copy&&!e.problem),o=r(e=>!!e.problem),s=[...i?[`${i} no longer ${i===1?`works`:`work`}`]:[],...a?[`${a} ${a===1?`has`:`have`} no archived copy`]:[],...o?[`${o} couldn’t be checked`]:[]];return`Checked ${n.length} ${n.length===1?`link`:`links`}: ${s.join(`, `)||`all have an archived copy`}.`}var v=new h((e,t)=>fetch(e,t),()=>Date.now()),y=()=>a(u.getState().source,l.getState().sources);function b(e){let t=v.store.getState().results[e.url]?.copy;return!!t&&e.entries.some(e=>e.archiveUrl!==t.url)}async function x(e){let t=v.store.getState().results[e.url]?.copy;if(t)for(let r of e.entries)await n.setBibFields(r.file,r.key,{archiveurl:t.url,archivedate:s(t.at)})}var S=`<details class="links">
  <summary>Cited links</summary>
  <p class="links-note">
    Web pages disappear. This looks up the links you cite at archive.org, so
    that you can save a copy and keep its address with the reference. Only the
    links are sent.
  </p>
  <p class="links-none">
    No web links are cited here. DOIs aren’t listed: they keep working.
  </p>
  <div class="links-actions">
    <button type="button" class="links-button primary links-check"></button>
    <button type="button" class="links-button links-stop" hidden>Stop</button>
    <button type="button" class="links-button links-keep-all" hidden>
      Keep all copies in my references
    </button>
  </div>
  <p class="links-status" role="status"></p>
  <ul class="links-list" aria-label="Cited links"></ul>
  <template class="links-item-template">
    <li class="links-item">
      <a class="links-url" target="_blank" rel="noopener noreferrer"></a>
      <span class="links-where"></span>
      <p class="links-state">
        <span class="links-life"></span>
        <span class="links-said"></span>
        <a class="links-copy" target="_blank" rel="noopener noreferrer"></a>
      </p>
      <div class="links-actions">
        <a
          class="links-button links-save"
          target="_blank"
          rel="noopener noreferrer"
          title="Opens the Wayback Machine’s Save Page Now"
          >Save a copy</a
        >
        <button type="button" class="links-button links-again">
          Check again
        </button>
        <button type="button" class="links-button links-keep">
          Keep in my references
        </button>
        <button type="button" class="links-button links-insert">
          Insert the copy
        </button>
      </div>
    </li>
  </template>
</details>
`,C=`/* The links a document cites and their archived copies (ADR 0061). */
:host {
  display: block;
  padding: 0 0.75rem;
  font-size: 0.8rem;
}

:host .links > summary {
  cursor: pointer;
  color: var(--boba-text-muted);
  font-weight: 600;
  padding: 0.25rem 0;
}

:host .links-note,
:host .links-none,
:host .links-status,
:host .links-state {
  margin: 0.375rem 0;
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .links-note,
:host .links-none,
:host .links-where {
  color: var(--boba-text-muted);
}

:host .links-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

:host .links-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .links-button.primary {
  border-color: var(--boba-accent);
  background: var(--boba-accent);
  color: #fff;
}

:host .links-button:disabled {
  opacity: 0.6;
  cursor: default;
}

:host .links :is(a, button, summary):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .links-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

:host .links-item {
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
  overflow-wrap: anywhere;
}

:host .links-url,
:host .links-copy {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
}

:host .links-where {
  display: block;
  font-size: 0.75rem;
}

:host .links-life {
  padding: 0 0.375rem;
  border: 1px solid #b91c1c;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
}

:host .links :is(p, span, a):empty,
:host .links [hidden][hidden] {
  display: none;
}
`,w=e({CitedLinksComponent:()=>T}),T=class extends d{static tagName=`cited-links`;links=[];constructor(){super(S,C)}$(e){return this.querySelector(e)}init(){this.$(`.links-check`).addEventListener(`click`,()=>void v.check(this.links.map(e=>e.url))),this.$(`.links-stop`).addEventListener(`click`,()=>v.stop()),this.$(`.links-keep-all`).addEventListener(`click`,async()=>{for(let e of this.links)b(e)&&await x(e)});let e=this.$(`.links`),t=()=>{e.open&&(this.links=y(),this.show())};e.addEventListener(`toggle`,t);let n=p(t,500);u.addEventListener(`change`,n),l.addEventListener(`change`,t),v.store.addEventListener(`change`,()=>this.show())}show(){let{left:e,results:t}=v.store.getState(),{links:n}=this,r=this.$(`.links-check`);r.textContent=`Check ${n.length===1?`the link`:`all ${n.length} links`}`,r.disabled=e>0,r.hidden=!n.length,this.$(`.links-none`).hidden=n.length>0,this.$(`.links-stop`).hidden=!e,this.$(`.links-keep-all`).hidden=e>0||n.filter(b).length<2,this.$(`.links-status`).textContent=e?`Checking: ${e} to go…`:_(n,t);let i=this.querySelector(`:focus`),a=i?.closest(`.links-item`)?.dataset.url;this.$(`.links-list`).replaceChildren(...g(n,t).map(e=>this.item(e))),i&&a&&[...this.querySelectorAll(`.links-item`)].find(e=>e.dataset.url===a)?.querySelector(`.${i.classList[1]}`)?.focus()}item(e){let t=this.$(`.links-item-template`).content.cloneNode(!0).firstElementChild,{url:n,entries:i,inText:a}=e;t.dataset.url=n;let c=e=>t.querySelector(e),l=v.store.getState().results[n],u=c(`.links-url`);u.href=n,u.textContent=n,c(`.links-where`).textContent=[...i.map(e=>e.key),...a?[`in the text`]:[]].join(`, `);let d=i.find(e=>e.archiveUrl),p=c(`.links-copy`),m=(e,t)=>{p.href=e,p.textContent=t};c(`.links-life`).textContent=l?.life===`gone`?`No longer works`:``,c(`.links-said`).textContent=l?l.problem||[...l.life===`unknown`?[`Couldn’t tell if it still works: open it to see.`]:[],...l.copy?[]:[`Never archived.`]].join(` `):``,l?.copy?m(l.copy.url,`Copy of ${s(l.copy.at)}`):d?m(d.archiveUrl,`Copy in your references, ${d.archiveDate}`):l?.life===`gone`&&m(r(n),`Look for older copies`);let h=c(`.links-save`);h.href=o(n),h.textContent=l?.copy?`Save a new copy`:`Save a copy`,h.hidden=l?.life===`gone`;let g=(e,t,r)=>{let i=c(e);i.hidden=!t,i.setAttribute(`aria-label`,`${i.textContent.trim()}: ${n}`),i.addEventListener(`click`,()=>void r())};return h.setAttribute(`aria-label`,`${h.textContent}: ${n}`),g(`.links-again`,!!l,()=>v.check([n])),g(`.links-keep`,b(e),()=>x(e)),g(`.links-insert`,a&&!!l?.copy,()=>f(`\\url{${l.copy.url}}`,null)),t}};customElements.get(T.tagName)||customElements.define(T.tagName,T);export{w as t};