import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{a as t,c as n,i as r,l as i,o as a,s as o,t as s,u as c}from"./alerts-service-TlvIAzp5.js";import{At as l,bt as u,xt as d}from"./workspace-service-D0U9HrQk.js";import{t as f}from"./base-component-C_QmhJ9v.js";import{n as p}from"./literature-service-bebr4W36.js";import{t as m}from"./workspace-store-bg4drRWV.js";import{l as h}from"./main-Dk7sOawh.js";import{h as g}from"./analyze-AeRO5wn9.js";import{m as _,r as v}from"./mathml-BfSNsi_N.js";import{a as y,s as b}from"./paper-B_Ed0esZ.js";import{n as x}from"./topic-BALQ6jqw.js";import{t as ee}from"./document-store-B1JuWNpv.js";var S=/\b(?:we|our|this (?:paper|work|study))\b.{0,80}\b(?:invent|develop|design|engineer|build|built|fabricat|synthesi[sz]|prototyp|introduc|present|releas)\w*\b.{0,80}\b(?:device|sensor|instrument|apparatus|prototype|material|compound|catalyst|alloy|coating|vaccine|drug|assay|biomarker|software|toolkit|platform|dataset|chip|battery|electrode|process for|method for)\b/i,C=/\b(?:patent(?:ed|s|able)?|spin-?(?:out|off)|commerciali[sz]\w*|licen[cs]ing deal)\b/i,w=3;function T(e){let{root:t}=_(e),{body:n}=v(t);return g({...t,children:n}).flatMap(e=>e.map(e=>`value`in e?String(e.value):` `).join(``).replace(/\s+/g,` `).trim().split(/(?<=[.!?]) (?=\p{Lu})/u)).filter(e=>S.test(e)||C.test(e)).slice(0,w)}var te=`https://api.openalex.org`,ne=5,re=.15,E=e=>e.slice(0,ne).map(e=>e.replace(/["()~*?]/g,` `).replace(/\s+/g,` `).trim()).filter(Boolean).map(e=>`"${e}"`).join(` OR `),D=(e,t,n=`publication_year`)=>`${n}:>${e-1},${n}:<${t+1}`;function O(e,t,{openAlexKey:n}){return{url:`${te}/${e}?${new URLSearchParams({...t,...n?{api_key:n}:{}})}`}}function k(e,t,n){let r={"search.title_and_abstract":E(e)},i=D(t-10+1,t),a=D(t-3+1,t),o=D(t-6+1,t-3),s=(e,t,i=!0)=>O(`works`,{...i?r:{},filter:e,group_by:t,per_page:`200`},n);return{years:s(i,`publication_year`),allYears:s(i,`publication_year`,!1),preprints:s(`${i},type:preprint`,`publication_year`),topics:s(a,`primary_topic.id`),topicsBefore:s(o,`primary_topic.id`),fields:s(a,`primary_topic.field.id`),fieldsBefore:s(o,`primary_topic.field.id`),venues:s(a,`primary_location.source.id`),funders:s(a,`funders.id`),grants:O(`awards`,{search:E(e),filter:D(t-10+1,t,`start_year`),group_by:`start_year`,per_page:`200`},n)}}function A(e){return i(c(e).group_by).map(e=>{let t=c(e);return{key:String(t.key??``).replace(/^https?:\/\/openalex\.org\//,``),name:y(t.key_display_name),count:typeof t.count==`number`?t.count:0}}).filter(e=>e.key&&e.key!==`unknown`&&e.count>0).sort((e,t)=>t.count-e.count)}function j(e,t,n){return e+t<15||n<=0?null:t?e/t/n-1:1/0}var M=e=>e===null?`unclear`:e>re?`growing`:e<-.15?`shrinking`:`steady`,ie=e=>e===null?``:e===1/0?`new`:`${e<0?`−`:`+`}${Math.abs(Math.round(e*100))}%`;function N(e,t){let n=new Map(e.map(e=>[e.key,e.count]));return Array.from({length:10},(e,r)=>n.get(String(t-10+1+r))??0)}var P=e=>e.reduce((e,t)=>e+t,0),F=e=>[P(e.slice(-3)),P(e.slice(-6,-3))];function I(e,t,n){let r=new Map(t.map(e=>[e.key,e.count]));return e.map(e=>({...e,change:j(e.count,r.get(e.key)??0,n)}))}var L=20,R=(e,t)=>O(`sources`,{filter:`ids.openalex:${e.slice(0,L).map(e=>e.key).join(`|`)}`,per_page:String(L),select:`id,display_name,type,homepage_url,issn,is_oa,apc_usd,summary_stats,host_organization_name`},t);function z(e,t){let n=new Map(t.map(e=>[e.key,e.count])),r=e=>typeof e==`number`&&e>=0?e:null;return i(c(e).results).map(c).map(e=>{let t=String(e.id??``).replace(/^.*\//,``);return{id:t,name:y(e.display_name),papers:n.get(t)??0,type:y(e.type),url:b(e.homepage_url),issns:i(e.issn).map(y).filter(Boolean),openAccess:e.is_oa===!0,apc:r(e.apc_usd),citedness:r(c(e.summary_stats)[`2yr_mean_citedness`]),publisher:y(e.host_organization_name)}}).filter(e=>e.name&&e.papers).sort((e,t)=>t.papers-e.papers)}function B(e,t,n=``){let r=[`title_and_abstract.search:${E(e)}`,`publication_year:${t-3+1}-${t}`,n].filter(Boolean).join(`,`);return`https://openalex.org/works?${new URLSearchParams({filter:r})}`}var V=3,H=6,U=10,W=class extends Error{},G=class{store=new h({running:!1,status:``,findings:null});deps;abort=null;constructor(e){this.deps=e}clear(){this.abort?.abort(),this.abort=null,this.store.setState({running:!1,status:``,findings:null})}stop(){this.abort&&(this.abort.abort(),this.abort=null,this.store.setState({running:!1,status:`Stopped.`}))}async ask(e,t){let n=await this.deps.fetch(e,{signal:t,credentials:`omit`,referrerPolicy:`no-referrer`});if(n.status===429)throw new W(`OpenAlex has answered as much as it does in a day without a key. Try tomorrow, or enter a free OpenAlex key under Find papers in References.`);if(!n.ok)throw Error(`OpenAlex answered ${n.status}.`);return n.json()}async look(e,n){let r=t(e);if(!r.length){this.store.setState({status:`Write a few keywords first.`});return}this.abort?.abort();let i=new AbortController;this.abort=i,this.store.setState({running:!0,status:`Counting papers in OpenAlex…`,findings:null});let a;try{let e=await this.find(r,n,i.signal);a=e.papers.counts.some(Boolean)?{findings:e,status:``}:{status:`No papers found on that. Try broader keywords.`}}catch(e){let t=e instanceof Error?e.message:``;a={status:t.startsWith(`OpenAlex`)?t:`OpenAlex couldn’t be reached.`}}this.abort===i&&(this.abort=null,this.store.setState({running:!1,...a}))}async find(e,t,i){let a=this.deps.today(),o=Number(a.slice(0,4))-1,s=this.deps.keys(),c=Object.entries(k(e,o,s)),l=new Map;await Promise.all(Array.from({length:V},async()=>{for(let e=c.shift();e;e=c.shift()){let[t,{url:n}]=e;try{l.set(t,A(await this.ask(n,i)))}catch(e){if(e instanceof W||t===`years`||t===`allYears`)throw e}}}));let u=e=>l.get(e)??[],[d,f]=F(N(u(`allYears`),o)),p=f?d/f:1,m=e=>{let t=N(u(e),o),n=j(...F(t),p);return{counts:t,change:n,direction:M(n)}},h=I(u(`topics`),u(`topicsBefore`),p),g=u(`venues`).length?await this.ask(R(u(`venues`),s).url,i).then(e=>z(e,u(`venues`))).catch(()=>[]):[],[_,...v]=await Promise.all([this.deps.journals(),...[`grants.json`,`tenders.json`,`consultations.json`].map(e=>this.deps.feed(e))]),y=t=>r(e,t.flatMap(e=>e?.items??[]).filter(e=>n(e,a))).slice(0,H).map(e=>e.item);return{words:e,year:o,papers:m(`years`),preprints:l.has(`preprints`)?m(`preprints`):null,grants:l.has(`grants`)?N(u(`grants`),o):null,gaining:h.filter(e=>M(e.change)===`growing`).sort((e,t)=>t.change-e.change||t.count-e.count).slice(0,H),crowded:h.filter(e=>/steady|shrinking/.test(M(e.change))).slice(0,H),fields:I(u(`fields`),u(`fieldsBefore`),p).slice(1).filter(e=>e.change!==null).slice(0,H),venues:g.filter(e=>e.type!==`repository`).slice(0,U).map(e=>({...e,...e.issns.map(e=>_.get(e)).find(Boolean)??{weeks:null,fee:``}})),servers:g.filter(e=>e.type===`repository`).slice(0,3),funders:u(`funders`).slice(0,H),opportunities:y(v.slice(0,2)),consultations:y(v.slice(2)),signs:T(t)}}},K=e=>`${e-10+1} to ${e}`;function q({papers:e,year:t}){let[n]=F(e.counts),r=`${n.toLocaleString(`en`)} papers from ${t-2} to ${t}.`;switch(e.direction){case`growing`:return`${r} It is growing faster than research as a whole.`;case`shrinking`:return`${r} It is growing more slowly than research as a whole, or shrinking.`;case`steady`:return`${r} It is growing about as fast as research as a whole.`;default:return`${r} That is too few to say which way it is moving.`}}var J=new G({fetch:(e,t)=>fetch(e,t),keys:p,feed:e=>o.get(e),journals:()=>o.journals(),today:()=>l(new Date)}),Y=m.getState().activeId;m.addEventListener(`change`,()=>{let{activeId:e}=m.getState();e!==Y&&J.clear(),Y=e});var ae=`<details class="direction">
  <summary>Where this work could matter</summary>
  <p class="direction-note">
    Where the topic is growing or crowded, other fields that use it, journals
    that publish it, and who pays for it. Only the keywords below go to
    OpenAlex, when you click. This is evidence to weigh, not a verdict on what
    is worth doing.
  </p>
  <label class="direction-label">
    Topic keywords, separated by commas
    <textarea class="direction-words" rows="2"></textarea>
  </label>
  <div class="direction-actions">
    <button type="button" class="direction-button direction-suggest">
      Suggest from this document
    </button>
    <button type="button" class="direction-button primary direction-look">
      Look
    </button>
    <button type="button" class="direction-button direction-stop" hidden>
      Stop
    </button>
  </div>
  <p class="direction-status" role="status"></p>
  <div class="direction-findings"></div>
  <template class="direction-section-template">
    <section class="direction-section">
      <h3 class="direction-heading"></h3>
      <p class="direction-note"></p>
      <ul class="direction-list"></ul>
    </section>
  </template>
  <template class="direction-item-template">
    <li class="direction-item">
      <a class="direction-name" target="_blank" rel="noopener noreferrer"></a>
      <span class="direction-meta"></span>
    </li>
  </template>
  <template class="direction-years-template">
    <table class="direction-years">
      <caption></caption>
      <thead>
        <tr>
          <th scope="col">Year</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
  </template>
</details>
`,oe=`/* The direction advisor, in Career (#81, ADR 0068). */
:host {
  display: block;
  padding: 0.25rem 0.75rem;
  font-size: 0.8rem;
}

:host .direction > summary {
  padding: 0.25rem 0;
  color: var(--boba-text-muted);
  font-weight: 600;
  cursor: pointer;
}

:host .direction-note,
:host .direction-status {
  margin: 0.375rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .direction-status {
  color: var(--boba-text);
}

:host .direction-label {
  display: block;
  margin: 0.5rem 0 0.25rem;
}

:host .direction-words {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin-top: 0.25rem;
  padding: 0.125rem 0.25rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  resize: vertical;
}

:host .direction-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin: 0.375rem 0;
}

:host .direction-button {
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  font-size: 0.75rem;
  cursor: pointer;
}

:host .direction-button.primary {
  border-color: var(--boba-accent);
  background: var(--boba-accent);
  color: #fff;
}

:host .direction-button:disabled {
  opacity: 0.6;
  cursor: default;
}

:host .direction-section {
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
}

:host .direction-heading {
  margin: 0 0 0.25rem;
  font-size: 0.8rem;
  font-weight: 600;
}

:host .direction-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .direction-item {
  padding: 0.25rem 0;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

:host .direction-name {
  color: var(--boba-text);
}

:host .direction a[href] {
  text-decoration: underline;
  text-underline-offset: 2px;
}

:host .direction-meta {
  display: block;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .direction-years {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}

:host .direction-years caption {
  color: var(--boba-text-muted);
  text-align: left;
}

:host .direction-years :is(th, td) {
  padding: 0.0625rem 0.25rem 0.0625rem 0;
  font-weight: 400;
  text-align: right;
}

:host .direction-years :is(th:first-child, thead th:nth-child(2)) {
  text-align: left;
}

:host .direction-bar {
  display: block;
  height: 0.5rem;
  min-width: 1px;
  border-radius: 0 0.125rem 0.125rem 0;
  background: var(--boba-accent);
}

:host .direction-bar-cell {
  width: 40%;
}

:host .direction :is(button, summary, textarea, a):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .direction [hidden],
:host .direction :is(p, span:not(.direction-bar), ul):empty {
  display: none;
}
`,X=e({DirectionPanelComponent:()=>Q}),se=2,Z=(e,t,n=`${t}s`)=>`${e.toLocaleString(`en`)} ${e===1?t:n}`,Q=class extends f{static tagName=`direction-panel`;shown=null;constructor(){super(ae,oe)}init(){let e=this.querySelector(`.direction-words`),t=()=>ee.getState().source,n=()=>{e.value=s.store.getState().words||a(x(t())).slice(0,se).join(`, `)};this.querySelector(`.direction`).addEventListener(`toggle`,()=>{e.value||n()}),this.querySelector(`.direction-suggest`).addEventListener(`click`,n),this.querySelector(`.direction-look`).addEventListener(`click`,()=>void J.look(e.value,t())),this.querySelector(`.direction-stop`).addEventListener(`click`,()=>J.stop()),J.store.addEventListener(`change`,(e=>this.render(e.detail)))}render({running:e,status:t,findings:n}){this.querySelector(`.direction-look`).disabled=e,this.querySelector(`.direction-stop`).hidden=!e,this.querySelector(`.direction-status`).textContent=t,this.shown!==n&&(this.shown=n,this.querySelector(`.direction-findings`).replaceChildren(...n?this.sections(n):[]))}clone(e){return this.querySelector(e).content.firstElementChild.cloneNode(!0)}section(e,t,n){if(!n.length)return[];let r=this.clone(`.direction-section-template`);return r.querySelector(`.direction-heading`).textContent=e,r.setAttribute(`aria-label`,e),r.querySelector(`.direction-note`).textContent=t,r.querySelector(`.direction-list`).append(...n.map(({name:e,url:t,meta:n})=>{let r=this.clone(`.direction-item-template`),i=r.querySelector(`.direction-name`);return i.textContent=e,t&&(i.href=t),r.querySelector(`.direction-meta`).textContent=n??``,r})),[r]}sections(e){let t=`${e.year-3+1} to ${e.year}`,n=t=>n=>({name:n.name,url:B(e.words,e.year,`${t}:${n.key.split(`/`).at(-1)}`),meta:[Z(n.count,`paper`),ie(n.change)].filter(Boolean).join(` · `)}),r=`Papers from ${t}, and the change on the three years before, after taking out the growth of research as a whole.`,i=l(new Date),a=e=>({name:e.title,url:e.url,meta:[e.funder,e.closes?`closes ${d(e.closes,i)} (${u(e.closes)})`:``].filter(Boolean).join(` · `)}),[o]=this.section(`The topic over ten years`,q(e),[{name:`See these papers in OpenAlex`,url:B(e.words,e.year)}]);return o.append(this.years(e)),[o,...this.section(`Gaining papers`,r,e.gaining.map(n(`primary_topic.id`))),...this.section(`Already crowded`,`The largest narrower topics that aren’t gaining. A new paper there has more to stand out from.`,e.crowded.map(n(`primary_topic.id`))),...this.section(`Other fields that use it`,`The same work may matter more to one of these.`,e.fields.map(n(`primary_topic.field.id`))),...this.section(`Journals and conferences`,`Those with the most papers on the topic from ${t}. Time to publication and fees are what open-access journals told DOAJ. Few journals publish an acceptance rate, and no open source collects them, so none are shown.`,e.venues.map(e=>({name:e.name,url:$(e),meta:ce(e)}))),...this.section(`Preprint routes`,`Where preprints on it are kept.`,e.servers.map(e=>({name:e.name,url:$(e),meta:Z(e.papers,`paper`)}))),...this.section(`Who pays for it`,`Funders named most in papers from ${t}.`,e.funders.map(e=>({name:e.name,url:`https://openalex.org/${encodeURIComponent(e.key)}`,meta:Z(e.count,`paper`)}))),...this.section(`Open now`,`Funding and research tenders that match the keywords.`,e.opportunities.map(a)),...this.section(`Governments asking for evidence`,`Open consultations in the UK and proposed rules in the US. A short reply that cites your work can reach policy sooner than a paper.`,e.consultations.map(a)),...this.section(`Before you publish`,`These sentences may describe something that can be protected or sold. Publishing first, a preprint included, can rule out a patent in many countries. Talk to your university’s technology transfer office before you do.`,e.signs.map(e=>({name:`“${e}”`})))]}years(e){let t=this.clone(`.direction-years-template`);t.querySelector(`caption`).textContent=`By year, ${K(e.year)}`;let n=[[`Papers`,e.papers.counts],...e.preprints?[[`Preprints`,e.preprints.counts]]:[],...e.grants?.some(Boolean)?[[`Grants`,e.grants]]:[]],r=(e,t)=>{let n=document.createElement(e);return n.textContent=t,n},i=t.querySelector(`thead tr`);n.forEach(([e],t)=>{let n=r(`th`,e);n.scope=`col`,t||(n.colSpan=2),i.append(n)});let a=Math.max(...e.papers.counts,1);return t.querySelector(`tbody`).append(...Array.from({length:10},(t,i)=>{let o=document.createElement(`tr`),s=r(`th`,String(e.year-10+1+i));s.scope=`row`;let c=document.createElement(`span`);c.className=`direction-bar`,c.style.width=`${100*e.papers.counts[i]/a}%`;let l=r(`td`,``);return l.className=`direction-bar-cell`,l.setAttribute(`aria-hidden`,`true`),l.append(c),o.append(s,l,...n.map(([,e])=>r(`td`,e[i].toLocaleString(`en`)))),o})),t}},$=e=>e.url||`https://openalex.org/${encodeURIComponent(e.id)}`;function ce(e){return[Z(e.papers,`paper`),e.type===`journal`?e.openAccess?`open access`:`subscription or hybrid`:e.type,e.fee===`no fee`?`no fee`:e.fee||e.apc?`open-access fee ${e.fee||`about ${e.apc.toLocaleString(`en`)} USD`}`:``,e.weeks?`about ${Z(e.weeks,`week`)} to publication`:``,e.citedness===null?``:`${e.citedness.toFixed(1)} citations a paper over two years`].filter(Boolean).join(` · `)}customElements.get(Q.tagName)||customElements.define(Q.tagName,Q);export{X as t};