import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{r as n,t as r}from"./analyze-UZ-3Pi80.js";import{f as i,p as a}from"./main-CSlau-Uf.js";import{a as o,i as s,n as c,r as l,t as u}from"./style-service-DqM-O8fK.js";import{n as d}from"./download-CxKOnGao.js";var f=`<details class="style">
  <summary>House style: <span class="style-name"></span></summary>
  <label class="style-field">
    Style profile
    <select class="style-choice"></select>
  </label>
  <div class="style-actions">
    <button type="button" class="style-button style-import">Import…</button>
    <button type="button" class="style-button style-edit"></button>
    <button type="button" class="style-button style-export">Export</button>
    <button type="button" class="style-button style-delete">Delete</button>
    <input
      class="style-file"
      type="file"
      accept=".json,application/json"
      aria-label="Style profile file"
      hidden
    />
  </div>
  <p class="style-status" role="status"></p>
  <form class="style-form" aria-label="Style profile" hidden>
    <label class="style-field">
      Name
      <input name="name" type="text" maxlength="200" required />
    </label>
    <label class="style-field">
      Words to avoid, one a line (very, or: in order to =&gt; to)
      <textarea name="banned" rows="4"></textarea>
    </label>
    <label class="style-field">
      Required sections, one a line (Methods / Methodology takes either)
      <textarea name="sections" rows="3"></textarea>
    </label>
    <label class="style-field">
      Longest sentence, in words
      <input name="sentenceWords" type="number" min="1" />
    </label>
    <label class="style-field">
      Em dashes per 1,000 words, at most
      <input name="emDashes" type="number" min="0" step="any" />
    </label>
    <label class="style-field">
      Reference styles, separated by commas (apalike)
      <input name="bibliographyStyles" type="text" />
    </label>
    <label class="style-field">
      Document class
      <input name="documentClass" type="text" />
    </label>
    <label class="style-field">
      Class options, separated by commas (12pt, a4paper)
      <input name="classOptions" type="text" />
    </label>
    <label class="style-field">
      Guidance for the assistant, used by Check the writing
      <textarea name="guidance" rows="4" maxlength="4000"></textarea>
    </label>
    <p class="style-note">
      The checks switched off below are saved with the profile.
    </p>
    <div class="style-actions">
      <button type="submit" class="style-button">Save style</button>
      <button type="button" class="style-button style-cancel">Cancel</button>
    </div>
  </form>
  <fieldset class="style-rules">
    <legend>Checks for this document</legend>
  </fieldset>
  <template class="rule-template">
    <label class="style-rule">
      <input type="checkbox" />
      <span></span>
    </label>
  </template>
</details>
`,p=`/* The document's style profile and its checks (ADR 0071). */
:host {
  display: block;
  margin-bottom: 0.75rem;
}

:host .style summary {
  padding: 0.25rem 0;
  font-weight: 600;
  cursor: pointer;
}

:host .style-name {
  font-weight: 400;
}

:host .style-field {
  display: block;
  margin: 0.375rem 0;
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .style-field select,
:host .style-field input,
:host .style-field textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin-top: 0.125rem;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  resize: vertical;
}

:host .style-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin: 0.375rem 0;
}

:host .style-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .style-status,
:host .style-note {
  margin: 0.25rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .style-status:empty,
:host .style-button[hidden],
:host .style-form[hidden] {
  display: none;
}

:host .style-rules {
  margin: 0.5rem 0 0;
  padding: 0;
  border: none;
}

:host .style-rules legend {
  padding: 0;
  font-size: 0.75rem;
  font-weight: 600;
}

:host .style-rule {
  display: flex;
  align-items: start;
  gap: 0.375rem;
  margin: 0.25rem 0;
  font-size: 0.75rem;
  line-height: 1.4;
}

:host summary:focus-visible,
:host .style-button:focus-visible,
:host .style-field :is(select, input, textarea):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,m=e({StylePanelComponent:()=>g}),h=[{code:r,description:`Check spelling (US and British English).`},...n.map(e=>e.meta)],g=class extends t{static tagName=`style-panel`;constructor(){super(f,p)}init(){let e=e=>this.querySelector(e),t=e(`.style-choice`),n=e(`.style-form`),r=e(`.style-file`),f=e(`.style-edit`),p=e=>n.elements.namedItem(e),m=e(`.rule-template`),g=h.map(({code:t,description:n})=>{let r=m.content.firstElementChild.cloneNode(!0),i=r.querySelector(`input`);return r.querySelector(`span`).textContent=n,r.title=t,i.addEventListener(`change`,()=>void u.switch(t,i.checked)),e(`.style-rules`).append(r),{code:t,box:i}});t.addEventListener(`change`,()=>void u.choose(t.value||null)),e(`.style-import`).addEventListener(`click`,()=>r.click()),r.addEventListener(`change`,()=>{let[e]=r.files??[];r.value=``,e&&e.text().then(e=>u.import(e))}),e(`.style-export`).addEventListener(`click`,()=>{let e=u.export();e&&d(e.name,e.contents,`application/json`)}),e(`.style-delete`).addEventListener(`click`,()=>void u.remove()),f.addEventListener(`click`,()=>{let e=u.store.getState().profile??i;p(`name`).value=e.name,p(`banned`).value=c(e.banned),p(`sections`).value=e.sections.join(`
`),p(`sentenceWords`).value=`${e.sentenceWords??``}`,p(`emDashes`).value=`${e.emDashes??``}`,p(`bibliographyStyles`).value=e.bibliographyStyles.join(`, `),p(`documentClass`).value=e.documentClass,p(`classOptions`).value=e.classOptions.join(`, `),p(`guidance`).value=e.guidance,n.hidden=!1,p(`name`).focus()}),e(`.style-cancel`).addEventListener(`click`,()=>n.hidden=!0),n.addEventListener(`submit`,e=>{e.preventDefault();let t=e=>p(e).value.trim()?Number(p(e).value):null,r={name:p(`name`).value,rules:u.store.getState().profile?.rules??{},banned:l(p(`banned`).value),sections:s(p(`sections`).value),sentenceWords:t(`sentenceWords`),emDashes:t(`emDashes`),bibliographyStyles:o(p(`bibliographyStyles`).value),documentClass:p(`documentClass`).value,classOptions:o(p(`classOptions`).value),guidance:p(`guidance`).value};u.save(r).then(()=>n.hidden=!0)});let _=null,v=r=>{r.documentId!==_&&(n.hidden=!0),_=r.documentId,e(`.style-name`).textContent=r.profile?.name??`none`,e(`.style-status`).textContent=r.status,t.replaceChildren(new Option(`None`,``),...r.profiles.map(e=>new Option(e.name,e.name))),t.value=r.profile?.name??``,f.textContent=r.profile?`Edit`:`New style`,e(`.style-export`).hidden=!r.profile,e(`.style-delete`).hidden=!r.profile;let o=u.style()??i;for(let{code:e,box:t}of g)t.checked=a(o,e)!==`off`};v(u.store.getState()),u.store.addEventListener(`change`,(e=>v(e.detail)))}};customElements.get(g.tagName)||customElements.define(g.tagName,g);export{m as t};