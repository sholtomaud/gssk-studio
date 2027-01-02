import{t as e}from"./base-component-C_QmhJ9v.js";import{t}from"./document-store-B1JuWNpv.js";import{r as n,t as r}from"./language-service-BmCS1UB3.js";import{t as i}from"./diagnostics-merge-CSiroi23.js";import{n as a,s as o,t as s}from"./editor-bridge-rxzWaN8k.js";import{t as c}from"./positions-BHxJlRKu.js";import{n as l,r as u,s as d}from"./language-client-ChJHAJoK.js";import{t as f}from"./debounce-Cz3zduh_.js";var p=(e,t,n=`${t}s`)=>`${d(e)} ${e===1?t:n}`;function m({words:e,goal:t},n){let r=t?.kind===`limit`&&e>t.words;if(n!==null)return{text:`${d(n)} of ${p(e,`word`)} selected`,title:`Words in the selected text, and in the whole text`,over:r};if(!t)return{text:p(e,`word`),title:`Words in the text, counted as the submission report counts them: without the preamble, keys and comments. Click to set a goal.`,over:r};let i=t.words-e,a=`${p(i,`word`)} to go. Click to change the goal.`;return t.kind===`limit`?a=`${r?`${p(-i,`word`)} over`:`${p(i,`word`)} left of`} the limit the text states. Click to set a goal.`:i<=0&&(a=`The goal is reached. Click to change it.`),{text:`${d(e)} of ${p(t.words,`word`)}`,title:a,over:r}}function h(e){return[e.chapters>0&&{text:p(e.chapters,`chapter`),title:`Chapters`},{text:p(e.sections,`section`),title:`${p(e.sections,`section`)}, ${p(e.subsections,`subsection`)}`},e.figures>0&&{text:p(e.figures,`figure`),title:`Figures`},e.tables>0&&{text:p(e.tables,`table`),title:`Tables`},e.equations>0&&{text:p(e.equations,`equation`),title:`Equations on lines of their own`},e.citations>0&&{text:p(e.citations,`work cited`,`works cited`),title:`Different works cited in the text`}].filter(e=>e!==!1)}function g(e){return[`error`,`warning`].flatMap(t=>{let n=e.filter(e=>e.severity===t).length;return n?[{text:p(n,t),title:`${p(n,t)}, underlined in the text`}]:[]})}var _=`<div class="bar" role="group" aria-label="Document counts">
  <div class="items">
    <button
      type="button"
      class="words"
      aria-expanded="false"
      hidden
    ></button>
    <span class="counts"></span>
    <span class="problems"></span>
  </div>
  <span class="caret" title="The cursor’s line and column"></span>
</div>
<form class="goal" aria-label="Word goal" hidden>
  <label>
    Word goal
    <input
      type="number"
      name="words"
      min="1"
      max="9999999"
      step="1"
      required
      autocomplete="off"
    />
  </label>
  <button type="submit">Set</button>
  <button type="button" class="goal-remove">Remove</button>
  <p class="goal-note">
    Kept with the text, as a comment LaTeX ignores: <code>% goal: … words</code>
  </p>
  <p class="goal-said" role="status"></p>
</form>
`,v=`:host {
  display: block;
  position: relative;
}

:host .bar {
  display: flex;
  gap: 1rem;
  height: 1.5rem;
  padding: 0 0.75rem;
  border-top: 1px solid var(--boba-border);
  background: var(--boba-surface);
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: calc(1.5rem - 1px);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

/* One line: a count that doesn't fit wraps out of sight, whole. */
:host .items {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  column-gap: 1rem;
  overflow: hidden;
}

:host .counts,
:host .problems {
  display: contents;
}

/* Looks like the counts beside it until it is pointed at. */
:host .words {
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  font-variant-numeric: inherit;
  cursor: pointer;
}

:host .words[hidden] {
  display: none;
}

:host .words:hover,
:host .words[aria-expanded='true'] {
  color: var(--boba-text);
  text-decoration: underline;
}

:host .words.over {
  color: rgb(185 28 28);
  font-weight: 600;
}

:host .words:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: -2px;
}

:host .goal {
  position: absolute;
  bottom: calc(100% + 0.25rem);
  left: 0.5rem;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  width: min(21rem, calc(100% - 1rem));
  padding: 0.75rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font-size: 0.8125rem;
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.15);
}

:host .goal[hidden] {
  display: none;
}

:host .goal input {
  width: 6rem;
  margin-left: 0.25rem;
}

:host .goal input,
:host .goal button {
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: inherit;
  font: inherit;
}

:host .goal button {
  cursor: pointer;
}

:host .goal button[hidden] {
  display: none;
}

:host .goal :focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .goal p {
  flex-basis: 100%;
  margin: 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .goal code {
  white-space: nowrap;
}

:host .goal .goal-said {
  color: var(--boba-text);
}

:host .goal .goal-said:empty {
  display: none;
}

@media (prefers-color-scheme: dark) {
  :host .words.over {
    color: rgb(252 165 165);
  }
}
`,y=200,b=async e=>await r()?.count(e)??l(e),x=class extends e{static tagName=`editor-footer`;constructor(){super(_,v)}init(){let e=e=>this.querySelector(e),r=(e,t)=>e.replaceChildren(...t.map(({text:e,title:t})=>{let n=document.createElement(`span`);return n.textContent=e,n.title=t,n})),o=this.querySelector(`.words`),l=null,u=null,d=()=>{if(!l)return;let{text:t,title:n,over:i}=m(l,u);o.textContent=t,o.title=n,o.classList.toggle(`over`,i),o.hidden=!1,r(e(`.counts`),h(l))},p=f(async()=>{let{source:e}=t.getState(),n=await b(e);t.getState().source===e&&(l=n,d())},y),_=f(async()=>{let e=a.getState().selection?.text,t=e?(await b(e)).words:null;a.getState().selection?.text===e&&(u=t,d())},y);p(),t.addEventListener(`change`,p),a.addEventListener(`change`,_),this.connectGoal(o,()=>l);let v=()=>{let a=i(n.getState(),t.getState().source);a&&r(e(`.problems`),g(a))};v(),n.addEventListener(`change`,v);let x=()=>{let{lineNumber:n,column:r}=c(t.getState().source).toPosition(s.getState().offset);e(`.caret`).textContent=`Ln ${n}, Col ${r}`};x();for(let e of[s,t])e.addEventListener(`change`,x)}connectGoal(e,n){let r=this.querySelector(`.goal`),i=r.querySelector(`input`),a=r.querySelector(`.goal-remove`),s=r.querySelector(`.goal-said`),c=t=>{r.hidden=!t,e.setAttribute(`aria-expanded`,String(t))},l=()=>{c(!1),e.focus()},d=e=>{let n=u(t.getState().source,e);n&&!o([n])?s.textContent=`The document can’t be edited now.`:l()};e.addEventListener(`click`,()=>{if(!r.hidden)return l();let e=n()?.goal,t=e?.kind===`goal`;i.value=t?String(e.words):``,a.hidden=!t,s.textContent=``,c(!0),i.select()}),r.addEventListener(`submit`,e=>{e.preventDefault(),d(i.valueAsNumber)}),a.addEventListener(`click`,()=>d(null)),r.addEventListener(`keydown`,e=>{e.key===`Escape`&&(e.preventDefault(),l())}),r.addEventListener(`focusout`,t=>{let n=t.relatedTarget;n&&n!==e&&!r.contains(n)&&c(!1)})}};customElements.get(x.tagName)||customElements.define(x.tagName,x);export{x as EditorFooterComponent};