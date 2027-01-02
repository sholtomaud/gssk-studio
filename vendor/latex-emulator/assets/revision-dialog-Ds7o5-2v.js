const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./revision-service-CIAEkZ3z.js","./assistant-service-DjNyPe-g.js","./main-CSlau-Uf.js","./main-CMiFeHrd.css","./measure-layout-Nl0VPiKT.js","./svg-to-png-CwQSIfI3.js","./mathml-BfSNsi_N.js","./names-CoosIzBO.js","./render-document-DvHrBeZ3.js","./typeset-text-BZbgWhzJ.js","./cite-index-C6eOBPvw.js","./cite-check-eXwoSKWi.js","./roles-DG7xP_YC.js","./analyze-UZ-3Pi80.js","./commands-service-DKnLdDMn.js","./bib-store-p5D0bmRn.js","./document-store-DQ-ZRPV_.js","./ui-store-qd6atJSf.js","./workspace-store-BRh5LMEC.js","./editor-bridge-2sVXTSWz.js","./zotero-plugin-service-C4m-W3aH.js","./language-client-B5YXszDQ.js","./diff-Dni6JPYY.js","./workspace-service-DA4U0M3w.js","./escape-D0ZlaCi7.js","./pieces-CEee6Jxe.js","./paper-B_Ed0esZ.js","./comments-service-CEY6blSu.js","./versions-BojlVCmy.js","./debounce-Cz3zduh_.js","./download-CxKOnGao.js","./cite-context-DUa_5iGY.js","./language-service-CPQ5BhSS.js","./style-store-C_n6H5SQ.js","./hosted-store-DNy1kNKR.js","./recall-service-B-SGHrLB.js","./find-DzcoXPpq.js","./diagnostics-merge-Cud8stoG.js","./shared-service-BRdsiEjT.js","./deleted-documents-Cu7QZNE_.js","./agents-service-BpJSLAkf.js","./extensions-service-CJnGKRLG.js","./style-service-DqM-O8fK.js","./packs-CNd8ONn5.js","./site-CmazYzfx.js","./symbols-9sWdu8T9.js","./lst-languages-BLyIyxjL.js","./tree-diff-DjRYhm4L.js","./rolldown-runtime-DK3Fl9T5.js"])))=>i.map(i=>d[i]);
import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{t as n}from"./dialog-requests-CsNLHSeA.js";import{n as r}from"./main-CSlau-Uf.js";var i=`<dialog class="revision" aria-labelledby="revision-title">
  <header class="revision-head">
    <h2 class="revision-title" id="revision-title">Revision</h2>
    <button type="button" class="revision-close">Close</button>
  </header>

  <section aria-labelledby="revision-compare-title">
    <h3 class="revision-subtitle" id="revision-compare-title">Marked-up PDF</h3>
    <div class="revision-compare">
      <label
        >From
        <select class="revision-from"></select
      ></label>
      <label
        >To
        <select class="revision-to"></select
      ></label>
      <button type="button" class="revision-print primary">
        Download marked-up PDF
      </button>
    </div>
    <p class="revision-summary" role="status"></p>
  </section>

  <section aria-labelledby="revision-letter-title">
    <h3 class="revision-subtitle" id="revision-letter-title">
      Response to reviewers
    </h3>
    <div class="revision-rounds">
      <label
        >Review round
        <select class="revision-round"></select
      ></label>
      <button type="button" class="revision-next-round">
        Start the next round
      </button>
    </div>
    <form class="revision-add">
      <textarea
        class="revision-report"
        rows="4"
        aria-label="Reviewers’ report"
        placeholder="Paste the decision letter or a report. Each numbered comment becomes a point to answer."
      ></textarea>
      <div class="revision-actions">
        <button type="button" class="revision-threads" hidden>
          Add comments from shared links
        </button>
        <button type="submit">Add points</button>
      </div>
    </form>
    <p class="revision-problem" role="alert" hidden></p>
    <ol class="revision-points" aria-label="Reviewers’ points"></ol>
    <div class="revision-actions revision-letter" hidden>
      <span class="revision-left"></span>
      <button type="button" class="letter-tex">Letter (.tex)</button>
      <button type="button" class="letter-pdf primary">Letter PDF</button>
    </div>
  </section>

  <template class="point-template">
    <li class="revision-point">
      <div class="point-head">
        <span class="point-reviewer"></span>
        <label class="point-who-label"
          >Who answers
          <input type="text" class="point-who" autocomplete="off"
        /></label>
        <button type="button" class="point-remove">Remove</button>
      </div>
      <p class="point-text"></p>
      <textarea class="point-reply" rows="3"></textarea>
      <details class="point-changes">
        <summary class="point-summary"></summary>
        <ul class="point-list"></ul>
      </details>
      <div class="revision-actions">
        <button type="button" class="point-draft">Draft reply</button>
      </div>
    </li>
  </template>
  <template class="change-template">
    <li>
      <label class="point-change">
        <input type="checkbox" />
        <span class="change-where"></span>
        <span class="change-what"></span>
      </label>
    </li>
  </template>
</dialog>
`,a=`/* The revision pack (ADR 0044). */
:host .revision {
  box-sizing: border-box;
  width: min(48rem, calc(100vw - 2rem));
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

:host .revision::backdrop {
  background: rgb(0 0 0 / 0.4);
}

:host .revision-head,
:host .point-head,
:host .revision-rounds {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

:host .revision-rounds {
  justify-content: flex-start;
  margin-bottom: 0.5rem;
}

:host .point-who-label {
  margin-left: auto;
  color: var(--boba-text-muted);
  font-size: 0.8125rem;
}

:host .point-who {
  width: 8rem;
  padding: 0.125rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
}

:host .revision-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

:host .revision-subtitle {
  margin: 1rem 0 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
}

:host .revision-compare {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: center;
}

:host .revision-summary,
:host .revision-left {
  margin: 0.5rem 0 0;
  color: var(--boba-text-muted);
}

:host .revision-problem {
  margin: 0.5rem 0;
  color: rgb(185 28 28);
}

:host .revision [hidden] {
  display: none;
}

:host .revision textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  padding: 0.375rem 0.5rem;
  resize: vertical;
}

:host .revision textarea,
:host .revision select {
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
}

:host .revision select {
  max-width: 14rem;
  padding: 0.25rem;
}

:host .revision-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

:host .revision-left {
  margin: 0 auto 0 0;
}

:host .revision-points,
:host .point-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .revision-point {
  margin-top: 0.75rem;
  padding: 0.75rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
}

:host .point-reviewer {
  font-weight: 600;
}

:host .point-text {
  margin: 0.25rem 0 0.5rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

:host .point-changes {
  margin-top: 0.5rem;
}

:host .point-summary {
  cursor: pointer;
}

:host .point-list {
  max-height: 14rem;
  overflow-y: auto;
}

:host .point-change {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0 0.5rem;
  padding: 0.375rem 0;
  border-top: 1px solid var(--boba-border);
}

:host .change-where {
  color: var(--boba-text-muted);
}

:host .change-what {
  grid-column: 2;
  overflow-wrap: anywhere;
}

:host .revision button {
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font: inherit;
  cursor: pointer;
}

:host .revision button:disabled {
  opacity: 0.5;
  cursor: default;
}

:host .revision .primary {
  border-color: var(--boba-primary);
  background: var(--boba-primary);
  color: var(--boba-bg);
  font-weight: 600;
}

:host .revision :is(button, select, textarea, summary, input):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}
`,o=e({RevisionDialogComponent:()=>u}),s={added:`Added`,deleted:`Deleted`,changed:`Changed to`},c=e=>e.length>200?`${e.slice(0,199)}…`:e,l=(e,t)=>`${e} ${t}${e===1?``:`s`}`,u=class extends t{static tagName=`revision-dialog`;dialog;service=null;constructor(){super(i,a)}$(e){return this.querySelector(e)}init(){this.dialog=this.$(`dialog`),n(`revision`,()=>void this.open()),this.$(`.revision-close`).addEventListener(`click`,()=>this.dialog.close()),this.dialog.addEventListener(`close`,()=>this.service?.revision.stop())}async load(){if(this.service)return this.service;let e=await r(()=>import(`./revision-service-CIAEkZ3z.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48]),import.meta.url);if(this.service)return this.service;this.service=e;let{revision:t}=e,n=this.$(`.revision-from`),i=this.$(`.revision-to`),a=()=>void t.choose(n.value,i.value);n.addEventListener(`change`,a),i.addEventListener(`change`,a);let o=e=>()=>{this.dialog.close(),e()};this.$(`.revision-print`).addEventListener(`click`,o(e.printMarkedUp)),this.$(`.letter-pdf`).addEventListener(`click`,o(e.printLetter)),this.$(`.letter-tex`).addEventListener(`click`,e.downloadLetter);let s=this.$(`.revision-report`);this.$(`.revision-add`).addEventListener(`submit`,t=>{t.preventDefault(),e.addReport(s.value).then(()=>s.value=``)}),this.$(`.revision-threads`).addEventListener(`click`,()=>void t.add(e.reviewerPoints()));let c=this.$(`.revision-round`);return c.addEventListener(`change`,()=>t.showRound(Number(c.value))),this.$(`.revision-next-round`).addEventListener(`click`,()=>{t.showRound(t.store.getState().rounds+1),s.focus()}),t.store.addEventListener(`change`,()=>this.show()),e}async open(){let e=await this.load();if(this.dialog.open||!await e.openRevision())return;let t=e=>e.map(([e,t])=>new Option(t,e)),{from:n,to:r}=e.choices();this.$(`.revision-from`).replaceChildren(...t(n)),this.$(`.revision-to`).replaceChildren(...t(r)),this.$(`.revision-threads`).hidden=!e.reviewerPoints().length,this.show(),this.dialog.showModal()}show(){let e=this.service,{from:t,to:n,passages:r,points:i,problem:a}=e.revision.store.getState();this.$(`.revision-from`).value=t,this.$(`.revision-to`).value=n,this.$(`.revision-summary`).textContent=t?r.length?`${l(r.length,`passage`)} changed. Deletions are struck through in red, additions underlined in blue.`:`Nothing on the page changed between these two.`:`Save a version first (Versions, in the side bar): the PDF marks what changed since it.`,this.$(`.revision-print`).disabled=!r.length;let o=this.$(`.revision-problem`);o.textContent=a,o.hidden=!a;let{round:s,rounds:c}=e.revision.store.getState();this.$(`.revision-round`).replaceChildren(...Array.from({length:c},(e,t)=>new Option(String(t+1),String(t+1),!1,t+1===s))),this.$(`.revision-rounds`).hidden=c===1&&!i.length,this.$(`.revision-next-round`).disabled=s!==c||!i.length;let u=this.$(`.revision-points`),d=new Map([...u.children].map(e=>[e.dataset.point,e])),f=i.map(e=>{let t=d.get(e.id)??this.item(e);return this.fill(t,e,r),t});(f.length!==u.children.length||f.some((e,t)=>u.children[t]!==e))&&u.replaceChildren(...f),this.$(`.revision-letter`).hidden=!i.length;let p=i.filter(e=>!e.reply.trim()).length;this.$(`.revision-left`).textContent=p?`${p} of ${l(i.length,`point`)} still to answer`:`Every point has a reply`}clone(e){return this.$(e).content.firstElementChild.cloneNode(!0)}item(e){let{revision:t}=this.service,n=this.clone(`.point-template`);n.dataset.point=e.id,n.querySelector(`.point-reviewer`).textContent=e.reviewer,n.querySelector(`.point-text`).textContent=e.text;let r=n.querySelector(`.point-reply`);r.setAttribute(`aria-label`,`Reply to “${c(e.text)}”`),r.placeholder=`Your reply, or notes for a draft of it`,r.addEventListener(`input`,()=>void t.reply(e.id,r.value));let i=n.querySelector(`.point-who`);return i.setAttribute(`aria-label`,`Who answers “${c(e.text)}”`),i.addEventListener(`change`,()=>void t.assign(e.id,i.value)),n.querySelector(`.point-remove`).addEventListener(`click`,()=>void t.remove(e.id)),n.querySelector(`.point-draft`).addEventListener(`click`,()=>{t.store.getState().drafting===e.id?t.stop():t.draft(e.id)}),n}fill(e,t,n){let{revision:r}=this.service,{drafting:i}=r.store.getState(),a=e.querySelector(`.point-reply`);a.value!==t.reply&&(a.value=t.reply);let o=e.querySelector(`.point-who`);document.activeElement!==o&&(o.value=t.who??``);let u=e.querySelector(`.point-draft`);u.textContent=i===t.id?`Stop drafting`:`Draft reply`,u.disabled=i!==null&&i!==t.id;let d=new Set(r.linked(t)),f=Math.max(0,t.changes.length-d.size);e.querySelector(`.point-summary`).textContent=`${d.size?`${l(d.size,`change`)} linked`:`Link the changes that answer this`}${f?` (${f} no longer there)`:``}`;let p=e.querySelector(`.point-list`),m=[...p.querySelectorAll(`input`)];this.listed.get(p)===n?m.forEach((e,t)=>e.checked=d.has(n[t])):(this.listed.set(p,n),p.replaceChildren(...n.map(e=>{let n=this.clone(`.change-template`),i=n.querySelector(`input`);return i.checked=d.has(e),i.addEventListener(`change`,()=>void r.link(t.id,e,i.checked)),n.querySelector(`.change-where`).textContent=e.where||`Before the first section`,n.querySelector(`.change-what`).textContent=`${s[e.kind]}: ${c(e.shown)}`,n})))}listed=new WeakMap};customElements.get(u.tagName)||customElements.define(u.tagName,u);export{o as t};