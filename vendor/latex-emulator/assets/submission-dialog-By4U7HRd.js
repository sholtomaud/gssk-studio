const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./revision-service-CIAEkZ3z.js","./assistant-service-DjNyPe-g.js","./main-CSlau-Uf.js","./main-CMiFeHrd.css","./measure-layout-Nl0VPiKT.js","./svg-to-png-CwQSIfI3.js","./mathml-BfSNsi_N.js","./names-CoosIzBO.js","./render-document-DvHrBeZ3.js","./typeset-text-BZbgWhzJ.js","./cite-index-C6eOBPvw.js","./cite-check-eXwoSKWi.js","./roles-DG7xP_YC.js","./analyze-UZ-3Pi80.js","./commands-service-DKnLdDMn.js","./bib-store-p5D0bmRn.js","./document-store-DQ-ZRPV_.js","./ui-store-qd6atJSf.js","./workspace-store-BRh5LMEC.js","./editor-bridge-2sVXTSWz.js","./zotero-plugin-service-C4m-W3aH.js","./language-client-B5YXszDQ.js","./diff-Dni6JPYY.js","./workspace-service-DA4U0M3w.js","./escape-D0ZlaCi7.js","./pieces-CEee6Jxe.js","./paper-B_Ed0esZ.js","./comments-service-CEY6blSu.js","./versions-BojlVCmy.js","./debounce-Cz3zduh_.js","./download-CxKOnGao.js","./cite-context-DUa_5iGY.js","./language-service-CPQ5BhSS.js","./style-store-C_n6H5SQ.js","./hosted-store-DNy1kNKR.js","./recall-service-B-SGHrLB.js","./find-DzcoXPpq.js","./diagnostics-merge-Cud8stoG.js","./shared-service-BRdsiEjT.js","./deleted-documents-Cu7QZNE_.js","./agents-service-BpJSLAkf.js","./extensions-service-CJnGKRLG.js","./style-service-DqM-O8fK.js","./packs-CNd8ONn5.js","./site-CmazYzfx.js","./symbols-9sWdu8T9.js","./lst-languages-BLyIyxjL.js","./tree-diff-DjRYhm4L.js","./rolldown-runtime-DK3Fl9T5.js"])))=>i.map(i=>d[i]);
import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{At as t,Dt as n,Et as r,St as i,Tt as a,dt as o,gt as s,jt as c,kt as l,u,vt as d,wt as f,yt as p}from"./workspace-service-DA4U0M3w.js";import{t as m}from"./base-component-C_QmhJ9v.js";import{t as h}from"./bib-store-p5D0bmRn.js";import{n as g}from"./dialog-requests-CsNLHSeA.js";import{t as _}from"./document-store-DQ-ZRPV_.js";import{t as v}from"./workspace-store-BRh5LMEC.js";import{n as y}from"./main-CSlau-Uf.js";var b=`<dialog class="sub" aria-labelledby="sub-title">
  <header class="sub-head">
    <h2 class="sub-title" id="sub-title"></h2>
    <button type="button" class="sub-close">Close</button>
  </header>
  <label class="sub-name-label"
    >Title <input type="text" class="sub-name" autocomplete="off"
  /></label>

  <section aria-labelledby="sub-history-title">
    <h3 class="sub-subtitle" id="sub-history-title">So far</h3>
    <p class="sub-none">Not sent anywhere yet.</p>
    <ol class="sub-history"></ol>
    <button type="button" class="sub-undo">Remove the last entry</button>
  </section>

  <section class="sub-points" aria-labelledby="sub-points-title" hidden>
    <h3 class="sub-subtitle" id="sub-points-title">Reviewers’ points</h3>
    <p class="sub-points-said"></p>
    <button type="button" class="sub-revision">
      Open the response to reviewers
    </button>
  </section>

  <form class="sub-form" aria-labelledby="sub-form-title">
    <h3 class="sub-subtitle" id="sub-form-title">What happened next</h3>
    <div class="sub-row">
      <label
        >It was
        <select class="sub-state"></select
      ></label>
      <label
        >On
        <input type="date" class="sub-on" required
      /></label>
    </div>
    <div class="sub-row">
      <label class="sub-venue-label"
        >Journal or conference
        <input
          type="text"
          class="sub-venue"
          list="sub-venues"
          autocomplete="off"
      /></label>
      <label class="sub-version-label"
        >Version sent
        <select class="sub-version"></select
      ></label>
    </div>
    <datalist id="sub-venues"></datalist>
    <button type="submit" class="primary">Add to the record</button>
  </form>

  <section aria-labelledby="sub-due-title">
    <h3 class="sub-subtitle" id="sub-due-title">Deadline</h3>
    <div class="sub-row">
      <label
        >What
        <input
          type="text"
          class="sub-due-for"
          autocomplete="off"
          placeholder="Revision due"
      /></label>
      <label>When <input type="date" class="sub-due" /></label>
    </div>
  </section>

  <section aria-labelledby="sub-next-title">
    <h3 class="sub-subtitle" id="sub-next-title">Where to send it next</h3>
    <label
      >Your list, best first, one to a line
      <textarea class="sub-next" rows="3"></textarea>
    </label>
    <div class="sub-ideas" hidden>
      <p class="sub-note">Journals this paper cites most. Click to add one:</p>
      <div class="sub-ideas-list"></div>
    </div>
  </section>

  <p class="sub-status" role="status"></p>
  <p class="sub-problem" role="alert"></p>
  <footer class="sub-actions">
    <button type="button" class="sub-document">Open the document</button>
    <button type="button" class="sub-remove">Remove this paper</button>
  </footer>
</dialog>
`,x=`/* One paper's way to publication (ADR 0062). */
:host .sub {
  width: min(34rem, calc(100vw - 2rem));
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

:host .sub::backdrop {
  background: rgb(0 0 0 / 0.4);
}

:host .sub-head,
:host .sub-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

:host .sub-title {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: 1.125rem;
  font-weight: 600;
}

:host .sub-subtitle {
  margin: 1rem 0 0.25rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--boba-border);
  font-size: 0.875rem;
  font-weight: 600;
}

:host .sub p {
  margin: 0.25rem 0 0.5rem;
}

:host .sub .sub-note {
  color: var(--boba-text-muted);
  font-size: 0.8125rem;
}

:host .sub label {
  display: block;
  margin-top: 0.5rem;
}

:host .sub :is(input, textarea, select) {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin-top: 0.125rem;
  padding: 0.375rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
}

:host .sub textarea {
  resize: vertical;
}

:host .sub-row {
  display: flex;
  gap: 0.75rem;
}

:host .sub-row label {
  flex: 1;
  min-width: 0;
}

:host .sub-history {
  display: grid;
  gap: 0.25rem;
  margin: 0.25rem 0 0.5rem;
  padding: 0;
  list-style: none;
}

:host .sub-history strong {
  font-weight: 600;
}

:host .sub button {
  padding: 0.375rem 0.875rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font: inherit;
  cursor: pointer;
}

:host .sub button.primary {
  margin-top: 0.75rem;
  border-color: var(--boba-primary);
  background: var(--boba-primary);
  color: var(--boba-bg);
  font-weight: 600;
}

:host .sub-ideas-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

:host .sub .sub-ideas-list button {
  padding: 0.125rem 0.5rem;
  font-size: 0.8125rem;
}

:host .sub :is(button, input, textarea, select):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}

:host .sub-actions {
  margin-top: 1rem;
}

:host .sub [hidden][hidden],
:host .sub :is(.sub-status, .sub-problem):empty {
  display: none;
}

:host .sub-problem {
  color: #b91c1c;
}
`,S=e({SubmissionDialogComponent:()=>C}),C=class extends m{static tagName=`submission-dialog`;dialog;paper=null;versions=[];constructor(){super(b,x)}$(e){return this.querySelector(e)}value=e=>this.$(e).value;init(){this.dialog=this.$(`dialog`),this.$(`.sub-close`).addEventListener(`click`,()=>this.dialog.close()),this.dialog.addEventListener(`close`,()=>this.paper=null),this.$(`.sub-form`).addEventListener(`submit`,e=>{e.preventDefault(),this.add()}),this.$(`.sub-state`).addEventListener(`change`,()=>this.showFields()),this.$(`.sub-undo`).addEventListener(`click`,()=>this.change(t,`Removed the last entry.`));let e=(e,t)=>this.$(e).addEventListener(`change`,()=>this.change(t,``));e(`.sub-name`,e=>({...e,title:this.value(`.sub-name`).trim()||e.title})),e(`.sub-due-for`,e=>({...e,dueFor:this.value(`.sub-due-for`).trim()})),e(`.sub-due`,e=>{let t=this.value(`.sub-due`);return{...e,due:i(t)?t:``}}),e(`.sub-next`,e=>({...e,next:this.value(`.sub-next`).split(`
`).map(e=>e.trim()).filter(Boolean)})),this.$(`.sub-document`).addEventListener(`click`,()=>{let e=this.paper.id;this.dialog.close(),u.open(e)}),this.$(`.sub-revision`).addEventListener(`click`,async()=>{let e=this.paper.id;this.dialog.close(),v.getState().activeId!==e&&await u.open(e),g(`revision`)}),this.$(`.sub-remove`).addEventListener(`click`,()=>{let e=this.paper.id;this.dialog.close(),o.remove(e)})}here=()=>v.getState().documents.some(e=>e.id===this.paper?.id);async open(e){this.dialog.open||(this.paper=e,this.versions=this.here()?await u.versionsOf(e.id):[],this.$(`.sub-on`).value=l(new Date),this.$(`.sub-venue`).value=d(e).state===`rejected`?e.next[0]??``:``,this.show(),this.dialog.showModal(),e.title||this.$(`.sub-name`).focus())}change(e,t){this.paper&&(this.paper=e(this.paper),this.paper.title&&o.save(this.paper),this.show(t))}async add(){let{paper:e}=this;if(!e)return;if(!e.title)return this.say(``,`Enter the paper’s title first.`);let t=this.value(`.sub-state`),r=this.value(`.sub-version`),i=a(e,{state:t,on:this.value(`.sub-on`),version:r},this.value(`.sub-venue`));if(!i.ok)return this.say(``,i.message);this.$(`.sub-venue`).value=``;let o=this.versions.find(e=>e.version===r),s=``;n(t)&&o&&!o.label&&v.getState().activeId===e.id&&(await u.setVersionLabel(o.id,`submitted`),s=` v${r} is now marked “submitted”.`),this.change(()=>i.paper,`Added.${s}`);let[c]=i.paper.next;t===`rejected`&&c&&(this.$(`.sub-venue`).value=c,this.say(`Next on your list: ${c}.`,``))}say(e,t){this.$(`.sub-status`).textContent=e,this.$(`.sub-problem`).textContent=t}show(e=``){let{paper:t}=this;if(!t)return;let n=this.here();this.say(e,``),this.$(`.sub-title`).textContent=t.title||`A paper from elsewhere`,this.$(`.sub-name-label`).hidden=n,this.$(`.sub-name`).value=t.title,this.$(`.sub-due`).value=t.due,this.$(`.sub-due-for`).value=t.dueFor,this.$(`.sub-next`).value=t.next.join(`
`),this.$(`.sub-document`).hidden=!n,this.$(`.sub-remove`).hidden=n,this.$(`.sub-none`).hidden=t.submissions.length>0,this.$(`.sub-undo`).hidden=!t.submissions.length,this.$(`.sub-history`).replaceChildren(...t.submissions.flatMap(e=>e.steps.map(t=>{let n=document.createElement(`li`),r=document.createElement(`strong`);return r.textContent=s[t.state],n.append(`${p(t.on)}: `,r,t.state===`submitted`?` to ${e.venue}`:` (${e.venue})`,t.version?`, v${t.version}`:``),n})));let r=e=>e.map(([e,t])=>new Option(t,e)),i=f(t);this.$(`.sub-form`).hidden=!i.length,this.$(`.sub-state`).replaceChildren(...r(i.map(e=>[e,s[e]]))),this.$(`.sub-version`).replaceChildren(...r([...this.versions.map(e=>[e.version,`v${e.version}${e.label?` (${e.label})`:``}`]),[``,`Not recorded`]])),this.showFields(),this.showIdeas(t),this.showPoints(t)}showFields(){let e=this.value(`.sub-state`);this.$(`.sub-venue-label`).hidden=e!==`submitted`,this.$(`.sub-version-label`).hidden=!n(e)||!this.versions.length}showIdeas(e){let t=v.getState().activeId===e.id,n=c(e,t?_.getState().source:``,h.getState().sources);this.$(`#sub-venues`).replaceChildren(...n.map(e=>new Option(e.venue)));let r=n.filter(t=>!e.next.includes(t.venue)).slice(0,6);this.$(`.sub-ideas`).hidden=!r.length,this.$(`.sub-ideas-list`).replaceChildren(...r.map(e=>{let t=document.createElement(`button`);return t.type=`button`,t.textContent=`${e.venue} (${e.cited})`,t.addEventListener(`click`,()=>this.change(t=>({...t,next:[...t.next,e.venue]}),``)),t}))}async showPoints(e){let t=this.$(`.sub-points`);if(t.hidden=!r(e)||!this.here(),t.hidden)return;let{revision:n}=await y(async()=>{let{revision:e}=await import(`./revision-service-CIAEkZ3z.js`);return{revision:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48]),import.meta.url),{points:i,left:a}=await n.count(e.id);this.$(`.sub-points-said`).textContent=i?a?`${a} of ${i} still to answer.`:`All ${i} answered.`:`Paste the decision letter there to answer it point by point.`}};customElements.get(C.tagName)||customElements.define(C.tagName,C);export{S as t};