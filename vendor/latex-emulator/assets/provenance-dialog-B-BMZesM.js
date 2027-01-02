const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./deposit-service-Bv7TmeWq.js","./zotero-plugin-service-C4m-W3aH.js","./main-CSlau-Uf.js","./main-CMiFeHrd.css","./workspace-store-BRh5LMEC.js","./submission-service-CwNHuAPr.js","./rolldown-runtime-DK3Fl9T5.js","./render-document-DvHrBeZ3.js","./svg-to-png-CwQSIfI3.js","./mathml-BfSNsi_N.js","./names-CoosIzBO.js","./typeset-text-BZbgWhzJ.js","./image-urls-DOvb_o5i.js","./bib-store-p5D0bmRn.js","./document-store-DQ-ZRPV_.js","./editor-bridge-2sVXTSWz.js","./ui-store-qd6atJSf.js","./download-CxKOnGao.js","./workspace-service-DA4U0M3w.js","./language-client-B5YXszDQ.js","./diff-Dni6JPYY.js","./roles-DG7xP_YC.js","./analyze-UZ-3Pi80.js","./escape-D0ZlaCi7.js","./pieces-CEee6Jxe.js","./cite-index-C6eOBPvw.js","./paper-B_Ed0esZ.js","./comments-service-CEY6blSu.js","./versions-BojlVCmy.js","./debounce-Cz3zduh_.js","./cite-check-eXwoSKWi.js","./cite-context-DUa_5iGY.js","./language-service-CPQ5BhSS.js","./style-store-C_n6H5SQ.js","./hosted-store-DNy1kNKR.js","./preview-frame-Be76lBj-.js","./zoom-CJGAhYyb.js","./lst-languages-BLyIyxjL.js","./semantics-BL8Kd5nq.js","./packs-CNd8ONn5.js","./timestamp-DhCGlXnd.js"])))=>i.map(i=>d[i]);
import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{$ as t,B as n,D as r,M as i,N as a,O as o,R as s,et as c,j as l,k as u,nt as d,rt as f,st as p,tt as m,u as h,z as g}from"./workspace-service-DA4U0M3w.js";import{t as _}from"./base-component-C_QmhJ9v.js";import{i as v,n as y}from"./timestamp-DhCGlXnd.js";import{c as b,g as x}from"./zotero-plugin-service-C4m-W3aH.js";import{n as S}from"./main-CSlau-Uf.js";var C=`<dialog class="proof" aria-labelledby="proof-title">
  <header class="proof-head">
    <h2 class="proof-title" id="proof-title"></h2>
    <button type="button" class="proof-close">Close</button>
  </header>

  <section aria-labelledby="proof-time-title">
    <h3 class="proof-subtitle" id="proof-time-title">Trusted timestamp</h3>
    <p class="proof-time"></p>
    <div class="proof-actions">
      <button type="button" class="proof-stamp">Timestamp this version</button>
      <button type="button" class="proof-evidence">
        Download the evidence
      </button>
    </div>
    <label class="proof-check">
      <input type="checkbox" class="proof-every" />
      Timestamp every version I save
    </label>
    <p class="proof-note">
      The text’s SHA-256 goes to timestamp.sigstore.dev, which signs it with the
      time. The text itself is not sent.
    </p>
  </section>

  <section aria-labelledby="proof-zenodo-title">
    <h3 class="proof-subtitle" id="proof-zenodo-title">Zenodo and a DOI</h3>
    <p class="proof-deposit"></p>
    <form class="proof-details" aria-label="Zenodo deposit">
      <label
        >Title <input type="text" class="proof-name" autocomplete="off"
      /></label>
      <label
        >Authors
        <textarea
          class="proof-authors"
          rows="2"
          spellcheck="false"
          placeholder="Odum, Howard T.; ORCID iD; affiliation"
          aria-describedby="proof-authors-note"
        ></textarea>
      </label>
      <p class="proof-note" id="proof-authors-note">
        One to a line: name; ORCID iD; affiliation.
      </p>
      <label
        >Abstract
        <textarea class="proof-abstract" rows="4"></textarea>
      </label>
      <label
        >Keywords <input type="text" class="proof-keywords" autocomplete="off"
      /></label>
      <div class="proof-row">
        <label
          >Kind
          <select class="proof-kind"></select
        ></label>
        <label
          >Licence
          <select class="proof-licence"></select
        ></label>
      </div>
      <label
        >Communities
        <input
          type="text"
          class="proof-communities"
          autocomplete="off"
          spellcheck="false"
          placeholder="As in zenodo.org/communities/name"
      /></label>
      <label class="proof-keep"
        >DOI of the published article
        <input
          type="text"
          class="proof-article"
          autocomplete="off"
          spellcheck="false"
          placeholder="If there is one"
      /></label>
      <label class="proof-keep"
        >Zenodo token
        <input
          type="password"
          class="proof-token"
          autocomplete="off"
          aria-describedby="proof-token-note"
      /></label>
      <p class="proof-note proof-keep" id="proof-token-note">
        Make one at
        <a class="proof-token-link" target="_blank" rel="noopener noreferrer"
          >Zenodo, Applications</a
        >
        with the scopes deposit:write and deposit:actions.
      </p>
      <label class="proof-check proof-remember proof-keep">
        <input type="checkbox" />
        <span></span>
      </label>
      <label class="proof-check">
        <input type="checkbox" class="proof-sandbox" />
        Try it on Zenodo Sandbox, where DOIs aren’t real
      </label>
      <div class="proof-actions">
        <button type="submit" class="proof-draft primary"></button>
        <button type="button" class="proof-files">Download the files</button>
      </div>
    </form>
    <div class="proof-finish" hidden>
      <ol class="proof-steps">
        <li>
          <button type="button" class="proof-print">
            Save the PDF with its DOI
          </button>
        </li>
        <li>
          <label
            >Add that PDF to the draft
            <input type="file" class="proof-pdf" accept="application/pdf,.pdf"
          /></label>
        </li>
        <li>
          <label class="proof-check">
            <input type="checkbox" class="proof-sure" />
            I know that a published deposit can’t be deleted or its files
            changed
          </label>
          <button type="button" class="proof-publish primary" disabled>
            Publish on Zenodo
          </button>
        </li>
      </ol>
    </div>
    <div class="proof-actions proof-done" hidden>
      <button type="button" class="proof-cite">Add to my references</button>
      <button type="button" class="proof-link">
        Link the published article
      </button>
    </div>
  </section>

  <section aria-labelledby="proof-archive-title">
    <h3 class="proof-subtitle" id="proof-archive-title">Internet Archive</h3>
    <p class="proof-item"></p>
    <ol class="proof-steps">
      <li>
        <button type="button" class="proof-item-files">
          Download the version’s files
        </button>
        and unzip them. Save the PDF too, if you want it there.
      </li>
      <li>
        <a class="proof-upload" target="_blank" rel="noopener noreferrer"
          >Open archive.org’s upload page</a
        >, sign in, and add the files. The form fills itself in from the details
        above. What you upload is public at once, and can’t easily be taken
        back.
      </li>
      <li>
        <form class="proof-find" aria-label="Internet Archive item">
          <label
            >The item’s address
            <input
              type="text"
              class="proof-item-id"
              autocomplete="off"
              spellcheck="false"
          /></label>
          <button type="submit">Check that it’s there</button>
        </form>
      </li>
    </ol>
  </section>

  <p class="proof-status" role="status"></p>
  <p class="proof-problem" role="alert"></p>
</dialog>
`,w=`/* A version's timestamp and deposits (ADRs 0060, 0061). */
:host .proof {
  width: min(36rem, calc(100vw - 2rem));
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

:host .proof::backdrop {
  background: rgb(0 0 0 / 0.4);
}

:host .proof-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

:host .proof-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

:host .proof-subtitle {
  margin: 1rem 0 0.25rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--boba-border);
  font-size: 0.875rem;
  font-weight: 600;
}

:host .proof p {
  margin: 0.25rem 0 0.5rem;
  overflow-wrap: anywhere;
}

:host .proof .proof-note {
  color: var(--boba-text-muted);
  font-size: 0.8125rem;
}

:host .proof-details label:not(.proof-check) {
  display: block;
  margin-top: 0.5rem;
  font-weight: 600;
}

:host .proof :is(input:not([type='checkbox']), textarea, select) {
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
  font-weight: 400;
}

:host .proof textarea {
  resize: vertical;
}

:host .proof-row {
  display: flex;
  gap: 0.75rem;
}

:host .proof-row label {
  flex: 1;
  min-width: 0;
}

:host .proof-check {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
  margin: 0.5rem 0;
}

:host .proof-find button {
  margin-top: 0.5rem;
}

:host .proof-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

:host .proof [hidden][hidden] {
  display: none;
}

:host .proof-steps {
  display: grid;
  gap: 0.75rem;
  margin: 0.75rem 0;
  padding-left: 1.25rem;
  list-style: decimal;
}

:host .proof button {
  padding: 0.375rem 0.875rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font: inherit;
  cursor: pointer;
}

:host .proof button.primary {
  border-color: var(--boba-primary);
  background: var(--boba-primary);
  color: var(--boba-bg);
  font-weight: 600;
}

:host .proof button:disabled {
  opacity: 0.5;
  cursor: default;
}

:host .proof :is(button, input, textarea, select, a):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}

:host .proof a {
  color: inherit;
  text-decoration: underline;
}

/* In sight wherever the button that was pressed is. */
:host .proof :is(.proof-status, .proof-problem) {
  position: sticky;
  bottom: -1.25rem;
  margin: 0.75rem -1.25rem -1.25rem;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid var(--boba-border);
  background: var(--boba-surface);
  font-weight: 600;
}

:host .proof :is(.proof-status, .proof-problem):empty {
  display: none;
}

/* Published: only the article's DOI can still be added. */
:host .proof .proof-details > [data-off] {
  display: none;
}
`,T=e({ProvenanceDialogComponent:()=>E}),E=class extends _{static tagName=`provenance-dialog`;dialog;service=null;version=null;constructor(){super(C,w)}$(e){return this.querySelector(e)}init(){this.dialog=this.$(`dialog`);let e=(e,t)=>this.$(e).append(...t.map(([e,t])=>{let n=document.createElement(`option`);return n.value=e,n.textContent=t,n}));e(`.proof-kind`,l),e(`.proof-licence`,i),this.on(`.proof-close`,()=>this.dialog.close()),this.dialog.addEventListener(`close`,()=>{this.$(`.proof-token`).value=``,this.version=null}),this.on(`.proof-stamp`,(e,t)=>e.depositor.timestamp(t)),this.on(`.proof-evidence`,(e,t)=>e.downloadEvidence(t)),this.on(`.proof-files`,(e,t)=>e.downloadFiles(t)),this.on(`.proof-print`,(e,t)=>h.preprint(t.id)),this.on(`.proof-cite`,(e,t)=>e.addToLibrary(t)),this.on(`.proof-publish`,async(e,t)=>{await this.useToken(e,!!this.deposit()?.sandbox),await e.depositor.publish(t)}),this.on(`.proof-link`,async(e,t)=>{let n=g(this.$(`.proof-article`).value);n?(await this.useToken(e,!!this.deposit()?.sandbox),await e.depositor.linkArticle(t,n)):(e.depositor.store.setState({problem:`Enter the DOI of the published article.`}),this.$(`.proof-article`).focus())});let n=this.$(`.proof-every`);n.addEventListener(`change`,()=>o(n.checked)),this.$(`.proof-details`).addEventListener(`submit`,e=>{e.preventDefault(),this.draft()}),this.on(`.proof-item-files`,(e,t)=>e.downloadFiles(t));let a=this.$(`.proof-upload`),s=e=>{let n=this.readDetails();if(!n||!this.version)return e.preventDefault();let r=this.deposit();a.href=d(n,this.version,r?.sandbox?``:r?.doi??``);let i=this.$(`.proof-item-id`);i.value||=t(m(n.title,this.version))};a.addEventListener(`click`,s),a.addEventListener(`auxclick`,s),this.$(`.proof-find`).addEventListener(`submit`,e=>{e.preventDefault();let{service:t,version:n}=this,r=c(this.$(`.proof-item-id`).value);r?t&&n&&t.depositor.findItem(n,r):this.refuse(`Enter the item’s address on archive.org.`,`.proof-item-id`)}),this.$(`.proof-sandbox`).addEventListener(`change`,()=>void this.showToken()),this.$(`.proof-sure`).addEventListener(`change`,()=>this.show());let u=this.$(`.proof-pdf`);u.addEventListener(`change`,async()=>{let[e]=u.files??[],{service:t,version:n}=this;if(!e||!t||!n)return;let r=new Uint8Array(await e.arrayBuffer());u.value=``,await this.useToken(t,!!this.deposit()?.sandbox),await t.depositor.addFile(n,{path:e.name,bytes:r})}),r.store.addEventListener(`change`,()=>this.show())}on(e,t){this.$(e).addEventListener(`click`,()=>{this.service&&this.version&&t(this.service,this.version)})}async open(e){if(this.service||(this.service=await S(()=>import(`./deposit-service-Bv7TmeWq.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40]),import.meta.url),this.service.depositor.store.addEventListener(`change`,()=>this.show())),this.version=this.service.versionOf(e),!this.version||this.dialog.open)return;this.service.depositor.clear(),this.$(`.proof-every`).checked=u();let n=this.service.detailsOf(this.version),r=(e,t)=>this.$(e).value=t;r(`.proof-name`,n.title),r(`.proof-authors`,a(n.creators)),r(`.proof-abstract`,n.abstract),r(`.proof-keywords`,n.keywords.join(`, `)),r(`.proof-kind`,n.kind),r(`.proof-licence`,n.licence),r(`.proof-communities`,n.communities.join(`, `)),r(`.proof-article`,n.articleDoi);let i=this.proof().archive;r(`.proof-item-id`,i?t(i.id):``),this.$(`.proof-upload`).href=`${f}/upload/`,this.$(`.proof-sure`).checked=!1,this.$(`.proof-sandbox`).checked=this.deposit()?.sandbox??!1,this.show(),this.dialog.showModal(),await this.showToken()}proof(){let{record:e}=r.store.getState();return e?.versions[this.version?.id??``]??{}}deposit(){return this.proof().deposit}async showToken(){let e=this.$(`.proof-sandbox`).checked,t=e?`sandbox.zenodo.org`:`zenodo.org`;this.$(`.proof-token-link`).href=`https://${t}/account/settings/applications/`;let n=this.$(`.proof-remember`);n.hidden=!b.canRemember,n.querySelector(`span`).textContent=`Remember ${x(b.how)}`;let r=n.querySelector(`input`),i=this.$(`.proof-token`),a=b.cached(e?`zenodo-sandbox`:`zenodo`);r.checked=!!a,i.value=a??``,i.placeholder=a===void 0&&b.canRemember?`Empty: the remembered one, if any`:``}async useToken(e,t){let n=this.$(`.proof-token`).value.trim(),r=this.$(`.proof-remember input`).checked;n&&await e.setToken(t,n,r)}refuse(e,t){return this.service?.depositor.store.setState({problem:e,status:``}),this.$(t).focus(),null}readDetails(){let e=e=>this.$(e).value.trim(),t=s(e(`.proof-authors`));if(!t.ok)return this.refuse(t.message,`.proof-authors`);let r=g(e(`.proof-article`));return r===null?this.refuse(`That is not a DOI.`,`.proof-article`):{title:e(`.proof-name`),creators:t.creators,abstract:e(`.proof-abstract`),keywords:n(e(`.proof-keywords`)),licence:e(`.proof-licence`),kind:e(`.proof-kind`),communities:n(e(`.proof-communities`)),articleDoi:r}}async draft(){let{service:e,version:t}=this,n=this.readDetails();if(!e||!t||!n)return;let r=this.$(`.proof-sandbox`).checked;await this.useToken(e,r),await e.depositor.draft(t,n,r)}show(){let{service:e,version:n}=this;if(!e||!n)return;let{busy:r,status:i,problem:a}=e.depositor.store.getState(),{timestamp:o,deposit:s,archive:c}=this.proof();this.$(`.proof-title`).textContent=`Proof and DOI for v${n.version}`,this.$(`.proof-time`).textContent=o?y(o,n.sha256)?`${o.authority} signed that this text existed on ${v(o.at)}.`:`The timestamp kept here is not for this text. Make a new one.`:`A timestamp proves later that this exact text existed by now.`,this.$(`.proof-stamp`).hidden=!!o&&y(o,n.sha256),this.$(`.proof-evidence`).hidden=!o;let l=this.$(`.proof-item`);l.replaceChildren();let u=e=>l.append(e),d=(e,t)=>{let n=document.createElement(`a`);n.textContent=e,n.href=t,n.target=`_blank`,n.rel=`noopener noreferrer`,l.append(n)};c?(u(`Found on ${p(c.at)}: `),d(c.id,t(c.id)),u(`. It holds this exact text.`)):u(`An independent public copy, alongside Zenodo or instead of it. It gets a lasting address but no DOI.`),l=this.$(`.proof-deposit`),l.replaceChildren(),s?s.published?(u(`Published: `),d(`doi.org/${s.doi}`,`https://doi.org/${s.doi}`),u(s.sandbox?` (a trial, so the DOI isn’t real).`:`.`),s.conceptDoi&&u(` The paper as a whole, whatever the version: ${s.conceptDoi}.`)):(u(`A draft, with the DOI ${s.doi} reserved. `),s.url&&d(`See it on Zenodo`,s.url),s.files.length&&u(`. In it: ${s.files.join(`, `)}.`)):u(`Zenodo keeps this version for good and gives it a DOI, so that others can cite it.`);let f=!!s?.published,m=!!s&&!f;for(let e of this.querySelectorAll(`.proof-details > *:not(.proof-keep)`))e.toggleAttribute(`data-off`,f);this.$(`.proof-draft`).textContent=m?`Update the draft`:`Make a draft on Zenodo`,this.$(`.proof-finish`).hidden=!m,this.$(`.proof-done`).hidden=!f;for(let e of this.querySelectorAll(`button`))e.disabled=!!r;this.$(`.proof-close`).disabled=!1;let h=this.$(`.proof-sure`).checked;this.$(`.proof-publish`).disabled=!!r||!h,this.$(`.proof-status`).textContent=r||i,this.$(`.proof-problem`).textContent=a}};customElements.get(E.tagName)||customElements.define(E.tagName,E);export{T as t};