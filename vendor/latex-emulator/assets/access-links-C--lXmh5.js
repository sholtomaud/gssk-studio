import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{l as n,o as r}from"./main-CSlau-Uf.js";import{v as i,y as a}from"./zotero-plugin-service-C4m-W3aH.js";import{n as o}from"./literature-service-DLgFfXXQ.js";import{f as s,t as c}from"./names-CoosIzBO.js";import{i as l,r as u,t as d}from"./cite-index-C6eOBPvw.js";import{s as f}from"./paper-B_Ed0esZ.js";var p={resolver:``,proxy:``,email:``};function m(e){let t={resolver:e.resolver.trim(),proxy:e.proxy.trim(),email:e.email.trim()};return t.resolver&&!f(t.resolver)?{ok:!1,field:`resolver`}:t.proxy&&!f(t.proxy)?{ok:!1,field:`proxy`}:t.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t.email)?{ok:!1,field:`email`}:{ok:!0,access:t}}function h(e,t){let n=new URL(e),r=!t.journal&&!!t.isbn,i={url_ver:`Z39.88-2004`,ctx_ver:`Z39.88-2004`,rfr_id:`info:sid/latex-emulator`,rft_val_fmt:`info:ofi/fmt:kev:mtx:${r?`book`:`journal`}`,"rft.genre":r?`book`:`article`,[r?`rft.btitle`:`rft.atitle`]:t.title,"rft.jtitle":t.journal,"rft.volume":t.volume,"rft.issue":t.issue,"rft.spage":t.page,"rft.isbn":t.isbn.replace(/[^\dX]/gi,``),"rft.aulast":t.author,"rft.date":t.year,rft_id:t.doi&&`info:doi/${t.doi}`};for(let[e,t]of Object.entries(i))t&&n.searchParams.set(e,t);return n.href}function g(e,t){return/[?&]qurl=$/.test(e)?e+encodeURIComponent(t):/[?&]url=$/.test(e)?e+t:`${e.replace(/\/+$/,``).replace(/\/login$/,``)}/login?url=${t}`}function _(e){let t=e.doi||`"${e.title.replace(/"/g,``)}"`;return`https://scholar.google.com/scholar?${new URLSearchParams({q:t})}`}function v(e){return d(e).map(({key:t,file:n,authors:r,year:i,title:a})=>{let{fields:o}=s(e[n]).entries.find(e=>e.key===t),d=e=>u(o.get(e)??``),f=o.get(`author`)||o.get(`editor`)||``,p=l(d(`doi`)||d(`url`));return{key:t,authors:r,title:a,author:f?u(c(f,1,`{vv~}{ll}`)):``,year:i,doi:p.kind===`doi`?p.doi:``,isbn:d(`isbn`),journal:d(`journal`),volume:d(`volume`),issue:d(`number`),page:/^[^\s,–-]+/.exec(d(`pages`))?.[0]??``}})}var y=e=>({title:e.title,author:e.authors[0]?.name.split(/\s+/).at(-1)??``,year:e.year,doi:e.doi,isbn:``,journal:e.venue,volume:``,issue:``,page:``}),b={submittedVersion:`preprint`,acceptedVersion:`accepted manuscript`};async function x(e,{fetch:t,signal:n,email:r,openAlexKey:i}){let a=r?`Unpaywall`:`OpenAlex`,o=e.split(`/`).map(encodeURIComponent).join(`/`),s=r?`https://api.unpaywall.org/v2/${o}?${new URLSearchParams({email:r})}`:`https://api.openalex.org/works/doi:${o}?${new URLSearchParams({select:`best_oa_location`,...i?{api_key:i}:{}})}`;try{let e=await t(s,{signal:n,credentials:`omit`,referrerPolicy:`no-referrer`});if(e.status===404)return{state:`none`};if(!e.ok)return{state:`failed`,by:a};let{best_oa_location:r}=await e.json(),i=f(r?.url_for_pdf)||f(r?.pdf_url)||f(r?.url)||f(r?.landing_page_url);return i?{state:`found`,url:i,version:b[String(r?.version)]??``}:{state:`none`}}catch{return{state:`failed`,by:a}}}var S=`library-access`,C={...p,...r?.library},w=e=>({...e,resolver:e.resolver||C.resolver,proxy:e.proxy||C.proxy});function T(){try{let e=JSON.parse(i(S)??`{}`),t=e=>typeof e==`string`?e:``,n=m({resolver:t(e.resolver),proxy:t(e.proxy),email:t(e.email)});return n.ok?w(n.access):C}catch{return C}}var E=new n(T());function D(e){let t=m(e);return t.ok?(a(S,JSON.stringify(t.access)),E.setState(w(t.access)),null):t.field}var O=e=>x(e,{fetch:(e,t)=>fetch(e,t),signal:AbortSignal.timeout(2e4),email:E.getState().email,...o()}),k=`<span class="access">
  <a class="access-library" target="_blank" rel="noopener noreferrer" hidden
    >Your library</a
  >
  <a class="access-proxy" target="_blank" rel="noopener noreferrer" hidden
    >Publisher, by proxy</a
  >
  <button type="button" class="access-find" hidden>Find a free copy</button>
  <a class="access-free" target="_blank" rel="noopener noreferrer" hidden
    >Free copy</a
  >
  <a class="access-scholar" target="_blank" rel="noopener noreferrer"
    >Google Scholar</a
  >
  <span class="access-status" role="status"></span>
</span>
`,A=`/* Ways to a work's full text (ADR 0059). */
:host {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.75rem;
}

:host .access {
  display: flex;
  flex-wrap: wrap;
  gap: 0.125rem 0.625rem;
}

:host a,
:host .access-find {
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  color: var(--boba-text);
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}

:host .access-find:disabled {
  opacity: 0.6;
  cursor: default;
}

:host a:focus-visible,
:host .access-find:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .access-status {
  color: var(--boba-text-muted);
}

:host .access-status:empty,
:host a[hidden],
:host .access-find[hidden] {
  display: none;
}
`,j=e({AccessLinksComponent:()=>M,accessLinks:()=>N}),M=class extends t{static tagName=`access-links`;work=null;free=``;constructor(){super(k,A)}init(){this.querySelector(`.access-find`).addEventListener(`click`,()=>void this.find()),this.render()}connectedCallback(){super.connectedCallback(),E.addEventListener(`change`,this.render),this.render()}disconnectedCallback(){E.removeEventListener(`change`,this.render)}render=()=>{let{work:e,free:t}=this;if(!e)return;let{resolver:n,proxy:r}=E.getState(),i=(t,n,r)=>{let i=this.querySelector(t);i.hidden=!r,r&&(i.href=r),i.setAttribute(`aria-label`,`${n}: “${e.title}”`)};i(`.access-library`,`Your library`,n&&h(n,e)),i(`.access-proxy`,`Publisher, by proxy`,r&&e.doi&&g(r,`https://doi.org/${e.doi}`)),i(`.access-free`,`Free copy`,t),i(`.access-scholar`,`Google Scholar`,_(e));let a=this.querySelector(`.access-find`);a.hidden=!!t||!e.doi,a.setAttribute(`aria-label`,`Find a free copy: “${e.title}”`)};async find(){let e=this.querySelector(`.access-find`),t=this.querySelector(`.access-status`);e.disabled=!0,t.textContent=`Looking…`;let n=await O(this.work.doi);e.disabled=!1,t.textContent=n.state===`none`?`No free copy found.`:n.state===`failed`?`${n.by} didn’t answer.`:n.version,n.state===`found`&&(this.free=n.url,this.render(),this.querySelector(`.access-free`).focus())}};customElements.get(M.tagName)||customElements.define(M.tagName,M);function N(e,t=``){let n=new M;return n.work=e,n.free=t,n}export{v as a,D as i,j as n,y as o,E as r,N as t};