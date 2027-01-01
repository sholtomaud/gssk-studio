import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{n,t as r}from"./thread-work-service-DuX-VUj1.js";import{i,l as a,n as o}from"./comments-service-Cyt850hy.js";import{a as s}from"./roles-DG7xP_YC.js";import{_ as c,c as l,d as u,f as d,g as f,h as p,l as m,m as h,o as g,p as _,s as v}from"./commands-service-CvncHv3b.js";import{b as y,d as b,u as x}from"./language-client-ChJHAJoK.js";import{A as S,m as C}from"./mathml-BfSNsi_N.js";import{Rt as w,Vt as T}from"./workspace-service-D0U9HrQk.js";import{a as E,n as D}from"./assistant-service-fWr-bBon.js";import{t as O}from"./document-store-B1JuWNpv.js";import{s as k}from"./editor-bridge-rxzWaN8k.js";import{t as A}from"./ui-store-KUBCkgnM.js";var j=new Set(`appendix frontmatter mainmatter backmatter bibliographystyle bibliography printbibliography`.split(` `)),M=e=>S(e).flatMap(({type:t,value:n,range:r})=>t===`command`&&(j.has(n)||n===`begin`&&e.startsWith(`{thebibliography}`,r.end))?[r.start]:[]);function N(e,{start:t,end:n}){if(e[n-1]!==`}`)return null;let r=0;for(let i=t;i<n;i++)if(e[i]===`\\`)i++;else if(e[i]===`[`&&!r){let t=e.indexOf(`]`,i);if(t<0)return null;i=t}else if(e[i]===`{`&&!r++)return{start:i+1,end:n-1};return null}var P=e=>e.replace(/\s+/g,` `).trim();function F(e){let t=g(e),n=u(e,[]),r=M(e),i=[];for(let[a,{node:o,heading:s}]of t.entries()){let c=t[a+1]?.node.start??e.length,l=r.find(e=>e>=s.end)??e.length,u=e.slice(o.start,Math.min(Math.max(o.end,s.end),c,l)),d=n[a].noteLines,f=N(e,s);i.push({start:o.start,end:Math.max(o.start+u.trimEnd().length,...d.map(e=>e.end)),heading:s,titleAt:f,title:f?P(e.slice(f.start,f.end)):o.title,level:o.level,note:n[a].note,noteLines:d,part:r.filter(e=>e<o.start).length,parent:i.findLastIndex(e=>e.level<o.level)})}return i}var I=/^(\s{0,3})(\\*#+(?:\s|$))/,L=/^(\s{0,3})\\(\\*#+(?:\s|$))/,R=e=>F(e).map(({level:e,title:t,note:n})=>{let r=n?n.split(`
`):[];return[`${`#`.repeat(e)} ${t}`,...r.map(e=>e.replace(I,`$1\\$2`))].map(e=>`${e}\n`).join(``)}).join(`
`);function z(e,t){let n=[];for(let r of e.split(/\r\n?|\n/)){let e=/^\s{0,3}(#+)(?:\s+(.*))?$/.exec(r);if(e){let r=P(e[2]??``);if(!r)return`A heading has no title yet.`;let i=h(r);if(i)return`“${r}”: ${i}`;if(e[1].length>t)return`“${r}” is too deep: headings go ${t} levels down here.`;n.push({title:r,level:e[1].length,lines:[]})}else if(n.length)n.at(-1).lines.push(r.replace(L,`$1$2`));else if(r.trim())return`Start with a heading, such as “# Introduction”: text goes under one.`}return n.map(({lines:e,...t})=>({...t,note:c(e.join(`
`)).join(`
`).trim()}))}function B(e,t){let n=t.map(()=>-1),r=new Set,i=(e,t)=>{n[e]=t,r.add(t)},a=(e,t)=>t.title===e.title||t.title===l(e.title);for(let[n,o]of t.entries()){let s=[...e.keys()].filter(t=>!r.has(t)&&a(o,e[t])),c=t.slice(0,n).findLast(e=>e.level<o.level),l=s.find(t=>{let n=e[e[t].parent];return n&&c?a(c,n):!n&&!c})??s[0];l!==void 0&&i(n,l)}for(let a=0;a<t.length;a++){if(n[a]>=0)continue;let o=a;for(;o<t.length&&n[o]<0;)o++;let s=t=>t>=0&&t<e.length&&!r.has(t),c=[];for(let e=a?n[a-1]+1:0;s(e);e++)c.push(e);if(!c.length&&o<t.length)for(let e=n[o]-1;s(e);e--)c.unshift(e);for(;a<o;a++){let n=c.findIndex(n=>e[n].level===t[a].level);n>=0&&i(a,c.splice(0,n+1)[n])}}return n}function V(e,t){let n=[],r=-1;for(let[i,a]of e.entries()){n[i]={sum:t(a),from:-1};for(let r=0;r<i;r++)e[r]<a&&n[r].sum+t(a)>n[i].sum&&(n[i]={sum:n[r].sum+t(a),from:r});(r<0||n[i].sum>n[r].sum)&&(r=i)}let i=new Set;for(let t=r;t>=0;t=n[t].from)i.add(e[t]);return i}var H=e=>`“${e}”`,U=e=>e===1?`the 1 word`:`the ${e.toLocaleString(`en`)} words`;function W(e,t,n){let r=F(e),i=m(e),a=z(t,i.length);if(typeof a==`string`)return{problem:a};let o=B(r,a),s=[];for(let[e,t]of o.entries()){let n=s.at(-1)??r[0]?.part??0,i=t<0?n:r[t].part;if(i<n)return{problem:`The plan can’t move ${H(a[e].title)} across \\appendix or the bibliography: move it in the text.`};s.push(i)}let u=e=>n.some(t=>t.start<=r[e].end&&t.end>=r[e].start),d=V(o.filter(e=>e>=0),t=>r[t].end-r[t].start+(u(t)?e.length+1:0)),h=o.find(e=>e>=0&&!d.has(e)&&u(e));if(h!==void 0)return{problem:`${H(r[h].title)} has tracked changes: accept or reject them before you move it.`};let g=[],_=new Map;for(let[t,{title:n,level:s,note:c}]of a.entries()){let u=r[o[t]];if(!u){g.push(`Add ${H(n)}`);continue}let f=[];if(_.set(o[t],f),d.has(o[t])||g.push(`Move ${H(u.title)} ${t?`after ${H(a[t-1].title)}`:`to the start`}`),s!==u.level){let t=u.heading.start+1,n=/^[a-zA-Z]+/.exec(e.slice(t))[0];f.push({start:t,end:t+n.length,text:i[s-1]}),g.push(`Make ${H(u.title)} a ${i[s-1]}`)}if(n!==u.title&&l(n)!==u.title){if(!u.titleAt)return{problem:`The heading ${H(u.title)} has no braces round it: change it in the text.`};f.push({...u.titleAt,text:l(n)}),g.push(`Rename ${H(u.title)} to ${H(n)}`)}c!==u.note&&(f.push(...p(e,u.heading,u.noteLines,c)),g.push(`Change the note on ${H(n)}`))}let S=[],w=e=>_.get(e).map(t=>({...t,start:t.start-r[e].start,end:t.end-r[e].start})),T=t=>{let{title:n,level:s,note:u}=a[t],d=o[t];return d<0?`\\${i[s-1]}{${l(n)}}${f(c(u))}`:y(e.slice(r[d].start,r[d].end),w(d))},E=[],D=-1,O=(e,t)=>{if(!E.length)return;let n={start:e,end:e,text:``,moved:[]};for(let e of E)t&&(n.text+=`

`),o[e]>=0&&n.moved.push({section:o[e],at:n.text.length}),n.text+=T(e),t||(n.text+=`

`);S.push(n),E=[]},k=t=>{if(!E.length)return;if(D>=0)return O(r[D].end,!0);let n=r.find(e=>e.part===t);if(n)return O(n.start,!1);let{at:i,before:a}=v(e);O(i,!a)};for(let[e,t]of o.entries())if(e&&s[e]!==s[e-1]&&(k(s[e-1]),D=-1),!d.has(t))E.push(e);else{D>=0?O(r[D].end,!0):O(r[t].start,!1);for(let e of _.get(t))S.push({...e,moved:[]});D=t}a.length&&k(s.at(-1));for(let[t,n]of r.entries()){if(d.has(t))continue;let r=/^\s*/.exec(e.slice(n.end))[0].length;if(S.push({start:n.start,end:n.end+r,text:``,moved:[]}),_.has(t))continue;let i=x(b(C(e.slice(n.heading.end,n.end)).root.children));g.push(`Remove ${H(n.title)}${i?` and ${U(i)} in it`:``}`)}S.sort((e,t)=>e.start-t.start||e.end-t.end);let A=[];for(let e of S){let t=A.at(-1);if(!t||t.end<e.start)A.push({...e});else{for(let n of e.moved)t.moved.push({...n,at:n.at+t.text.length});t.text+=e.text,t.end=Math.max(t.end,e.end)}}let j=[],M=0;for(let e of A){for(let{section:t,at:n}of e.moved)j.push({from:{start:r[t].start,end:r[t].end},edits:w(t),to:e.start+M+n});M+=e.text.length-(e.end-e.start)}let N=e=>JSON.stringify(e.map(({title:e,level:t,note:n})=>[l(e),t,n])),P=A.map(({start:e,end:t,text:n})=>({start:e,end:t,text:n}));return N(F(y(e,P)))===N(a)?{edits:P,steps:g,moved:j}:{problem:`The plan can’t make this change safely in this document: make it in the text.`}}var G=`The document can’t be edited now: its editor isn’t open, or this tab is read-only.`,K=e=>`Suggest a plan for this document${e.trim()?`. What I want: ${e.trim()}`:`, from what it says so far.`}

Read it, then suggest each new section with section_suggest, and what to change in a section that exists with comment_add on its heading. Lines that start with “% plan:” under a heading are what I want that section to cover: to change one, or add one, use propose_edit. Leave out what the comments show I have rejected. Then say in a sentence or two what the plan is.`,q=new class{deps;constructor(e){this.deps=e}waiting(){let{source:e,threads:t}=this.deps.comments.store.getState();return u(e,t).flatMap(e=>e.thread?[e.thread]:e.comments.filter(e=>i(e)&&!e.section))}async approve(e,t){let{comments:r,work:i}=this.deps,o=()=>r.store.getState(),s=o().threads.find(t=>t.id===e);if(!s)return!1;if(!a(s))return i.approve(e,t);let c=_(o().threads,s);if(c)return await this.approve(c.id,``)?this.approve(e,t):(i.say(e,G),!1);i.stop(e);let{source:l,threads:f}=o(),{at:p,text:m,heading:h}=d(l,f,s),g=u(l,f).filter(e=>e.thread),v=g.findIndex(t=>t.thread.id===e),y=new Set(g.slice(v+1).map(e=>e.thread.id));if(!this.deps.insert(p,m))return i.say(e,G),!1;i.say(e,``);let b=p+m.indexOf(h),x={start:b,end:b+h.length,quote:h},S=t=>a(t)&&(t.section.after===e||y.has(t.id)&&!t.section.after&&t.section.level===s.section.level&&t.anchor.start===s.anchor.start);return await r.revise(t=>{if(t.id===e){let{after:e,...n}=s.section;return{...t,anchor:x,section:{...n,added:!0}}}if(!S(t))return t;let{after:n,...r}=t.section;return{...t,anchor:x,section:r}}),await r.reply(e,`you`,n(`Approved`,t)),!0}async reject(e,t){let{comments:n,work:r}=this.deps,{threads:i}=n.store.getState(),o=i.find(t=>t.id===e);if(o&&a(o)){let t=i.filter(a).filter(t=>_(i,t)?.id===e);for(let e of t)await this.reject(e.id,``);await n.revise(t=>{if(!a(t)||t.section.after!==e)return t;let{after:n,...r}=t.section,{after:i}=o.section;return{...t,anchor:o.anchor,section:{...r,...i?{after:i}:{}}}})}await r.reject(e,t)}async approveAll(){for(let{id:e}of this.waiting())if(this.waiting().some(t=>t.id===e)&&!await this.approve(e,``))return}async rejectAll(){for(let[e]=this.waiting();e;[e]=this.waiting())await this.reject(e.id,``)}setNote(e,t){let{source:n}=this.deps.comments.store.getState(),r=u(n,[]).find(t=>t.id===e);if(!r)return`This section isn’t in the document any more.`;let i=p(n,r.heading,r.noteLines,t);return!i.length||this.deps.edit(i)?null:G}markdown(){return R(this.deps.comments.store.getState().source)}check(e){let{source:t}=this.deps.comments.store.getState();return W(t,e,this.deps.pending())}async save(e,t){if(this.markdown()!==e)return`The document’s headings or notes have changed since you started. Copy what you wrote, cancel, and edit the plan again.`;let n=this.check(t);if(`problem`in n)return n.problem;if(!n.edits.length)return null;let{comments:r}=this.deps,i=new Map(r.store.getState().threads.map(e=>[e.id,e.anchor]));if(!this.deps.edit(n.edits))return G;let{source:a}=r.store.getState();return await r.revise(e=>{let t=i.get(e.id),r=t&&t.end>t.start&&n.moved.find(e=>e.from.start<=t.start&&t.end<=e.from.end);if(!r)return e;let o={start:t.start-r.from.start,end:t.end-r.from.start};for(let e of[...r.edits].sort((e,t)=>t.start-e.start))o=s(o,{offset:e.start,removed:e.end-e.start,inserted:e.text.length});if(o.end<=o.start)return e;let c={start:r.to+o.start,end:r.to+o.end};return{...e,anchor:{...c,quote:a.slice(c.start,c.end)}}}),null}write(e,t){return this.deps.work.approve(e,t,`Write it`)}}({comments:o,work:r,insert:(e,t)=>!A.getState().readOnly&&w.record({by:null,via:`edit`},()=>T.suggest({start:e,end:e,text:t,author:`assistant`,role:`plan`,note:`Approved in the plan`})),edit:e=>!A.getState().readOnly&&k(e),pending:()=>T.store.getState().changes});function J(e){return D.commentProblem()||(D.store.getState().streaming?`The assistant is still answering in the chat: wait for it, or stop it there.`:(D.attach(null),E(`plan`,()=>D.send(K(e),O.getState().source)),null))}var Y=`<p class="thread-status" role="status"></p>
<div class="thread-buttons">
  <button type="button" class="thread-button thread-stop">Stop</button>
  <button type="button" class="thread-button thread-retry">Try again</button>
  <button
    type="button"
    class="thread-button thread-reject"
    title="Decline this suggestion and close the comment. A reason typed above is kept with it."
  >
    Reject
  </button>
  <button
    type="button"
    class="thread-button thread-approve"
  >
    Approve
  </button>
</div>
`,X=`/* Approve and Reject on a comment of the assistant's (ADR 0083). */
:host {
  display: block;
}

thread-actions[hidden],
:host [hidden],
:host .thread-status:empty {
  display: none;
}

:host .thread-status {
  margin: 0.25rem 0 0;
  color: var(--boba-text-muted);
  line-height: 1.4;
  overflow-wrap: anywhere;
}

:host .thread-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 0.25rem;
  margin-top: 0.25rem;
}

:host .thread-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.0625rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  white-space: nowrap;
  cursor: pointer;
}

:host .thread-button:hover {
  background: var(--boba-border);
}

:host .thread-approve {
  border-color: var(--boba-accent);
  background: var(--boba-accent);
  color: #fff;
}

:host .thread-approve:hover {
  background: var(--boba-accent-hover);
}

:host .thread-button:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,Z=e({ThreadActionsComponent:()=>$}),Q={waiting:`The assistant will get to this next…`,working:`The assistant is working on this…`},$=class extends t{static tagName=`thread-actions`;thread=null;constructor(){super(Y,X)}init(){this.hidden=!0;let e=(e,t)=>this.querySelector(e).addEventListener(`click`,()=>{this.thread&&t(this.thread.id)}),t=()=>{let e=this.closest(`form`).querySelector(`textarea`),{value:t}=e;return e.value=``,{value:t,putBack:()=>e.value=t}};e(`.thread-approve`,async e=>{let n=t();(this.thread.section?.added?q.write(e,n.value):await q.approve(e,n.value))||n.putBack()}),e(`.thread-reject`,e=>void q.reject(e,t().value)),e(`.thread-stop`,e=>r.stop(e)),e(`.thread-retry`,e=>r.retry(e))}show(e){this.thread=e;let t=e.status===`open`,n=r.status(e.id),a=t&&!n?r.problem(e.id):``,o=!n&&i(e),s=(e,t)=>this.querySelector(e).hidden=!t;s(`.thread-stop`,!!n),s(`.thread-retry`,!!a&&r.canRetry(e.id)),s(`.thread-approve`,o);let{section:c}=e;s(`.thread-reject`,o&&!c?.added);let l=this.querySelector(`.thread-approve`);l.textContent=c?.added?`Write it`:`Approve`,l.title=c?.added?`Have the assistant write this section, as a tracked change you accept or reject. What you type above goes with it.`:c?`Put this section’s heading in the document, as a tracked change. The assistant writes it when you ask.`:`Have the assistant make this change, as a tracked change you accept or reject. What you type above goes with it.`;let u=this.querySelector(`.thread-status`),d=n?Q[n]:a;u.textContent!==d&&(u.textContent=d),this.hidden=!n&&!a&&!o}};customElements.get($.tagName)||customElements.define($.tagName,$);export{q as n,J as r,Z as t};