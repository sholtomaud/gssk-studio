import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{U as t,_t as n,bt as r,d as i,vt as a,wt as o,yt as s}from"./workspace-service-hWdE8W23.js";import{n as c}from"./escape-D0ZlaCi7.js";import{t as l}from"./symbols-9sWdu8T9.js";import{n as u}from"./templates-XZAk3ah5.js";import{f as d,n as f,t as p}from"./names-CoosIzBO.js";import{s as m}from"./paper-B_Ed0esZ.js";import{a as h,i as g,r as _}from"./cite-index-C6eOBPvw.js";import{t as v}from"./base-component-C_QmhJ9v.js";import{t as y}from"./bib-store-COZoIg74.js";import{t as b}from"./document-store-B7Ain4wm.js";import{s as x}from"./editor-bridge-ZDzlYIvc.js";import{t as S}from"./workspace-store-BL8TxUtF.js";import{n as C}from"./submission-service-yW-fM1V2.js";var w=[`Journal articles`,`Books`,`Book chapters`,`Conference papers`,`Preprints`,`Theses`,`Other work`],T=e=>h(e).toLowerCase().replace(/[^a-z]/g,``);function E(e,t){return{last:T(p(e,t,`{vv}{ll}`)),initial:T(p(e,t,`{ff}`)).slice(0,1)}}function D(e,t,n){let r=E(t,n);return e.some(e=>e.last===r.last&&(!e.initial||!r.initial||e.initial===r.initial))}function O(e){let t=t=>_(e.fields.get(t)??``),n=`${t(`journal`)} ${t(`howpublished`)} ${t(`publisher`)} ${t(`note`)} ${t(`archiveprefix`)} ${t(`url`)}`,r=/arxiv|biorxiv|medrxiv|preprint|zenodo|osf\.io|ssrn/i.test(n);switch(e.type){case`article`:return r?`Preprints`:`Journal articles`;case`book`:return`Books`;case`inbook`:case`incollection`:return`Book chapters`;case`inproceedings`:case`conference`:return`Conference papers`;case`phdthesis`:case`mastersthesis`:return`Theses`;default:return r||t(`eprint`)?`Preprints`:`Other work`}}function k(e){let t=t=>_(e.fields.get(t)??``),n=g(t(`doi`)||t(`url`));return n.kind===`doi`?`https://doi.org/${n.doi}`:m(t(`url`))}var A=e=>/[.?!]$/.test(e)?e:`${e}.`;function j(e,t){let n=t=>(e.fields.get(t)??``).replace(/(?<!\\)&/g,`\\&`).replace(/\s+/g,` `).trim(),r=n(`author`)||n(`editor`),i=r?f(r):0,a=Array.from({length:i},(e,n)=>{if(/^others$/i.test(p(r,n+1,`{ll}`)))return`et al.`;let i=p(r,n+1,`{f.~}{vv~}{ll}{, jj}`);return D(t,r,n+1)?`\\textbf{${i}}`:i}),o=a.at(-1)??``,s=i<2||o===`et al.`?a.join(`, `):`${a.slice(0,-1).join(`, `)} and ${o}`,l=n(`journal`)||n(`booktitle`),u=n(`school`)||n(`howpublished`)||n(`publisher`),d=n(`title`),m=n(`number`)&&`(${n(`number`)})`,h=n(`pages`).replace(/\s*[-–]+\s*/,`--`),g=[l?`\\emph{${l}}`:u,n(`volume`)&&`${n(`volume`)}${m}`,h].filter(Boolean),_=k(e);return[s&&`${s}${n(`year`)?` (${n(`year`)})`:``}.`,d&&A(e.type===`book`?`\\emph{${d}}`:d),g.length&&A(g.join(`, `)),_&&`\\url{${c(_)}}`].filter(Boolean).join(` `)}function M(e,t){let n=[t.name,...t.otherNames.split(`
`)].map(e=>e.trim()).filter(Boolean).map(e=>E(e,1));if(!n.length)return[];let r=new Set,i=[];for(let t of Object.values(e))for(let e of d(t).entries){let t=e.fields.get(`author`)||e.fields.get(`editor`)||``;t&&!r.has(e.key.toLowerCase())&&Array.from({length:f(t)},(e,t)=>t+1).some(e=>D(n,t,e))&&(r.add(e.key.toLowerCase()),i.push({key:e.key,kind:O(e),year:/\d{4}/.exec(e.fields.get(`year`)??``)?.[0]??``,title:_(e.fields.get(`title`)??``),venue:_(e.fields.get(`journal`)||e.fields.get(`booktitle`)||e.fields.get(`publisher`)||``),link:k(e),latex:j(e,n)}))}return i.sort((e,t)=>t.year.localeCompare(e.year)||e.title.localeCompare(t.title))}var N=`% BEGIN PUBLICATIONS (from your references: the app rewrites what is between these lines)`,P=`% END PUBLICATIONS`,F=e=>e.toLowerCase().replace(/[^\p{L}\p{N}]/gu,``),I=({works:e,papers:t})=>{let n=new Set(e.map(e=>F(e.title)));return t.filter(e=>o(e).state===`accepted`&&!n.has(F(e.title)))},L=e=>`\\begin{enumerate}\n${e.map(e=>`\\item ${e}`).join(`
`)}\n\\end{enumerate}`;function R(e){let t=I(e);return[N,[...t.length?[`\\subsection*{In press}\n${L(t.map(e=>`${l(e.title)}. Accepted by \\emph{${l(o(e).venue)}}.`))}`]:[],...w.flatMap(t=>{let n=e.works.filter(e=>e.kind===t);return n.length?[`\\subsection*{${t}}\n${L(n.map(e=>e.latex))}`]:[]})].join(`

`)||`[None yet.]`,P].join(`
`)}function z(e,t){let n=e.search(/^[ \t]*% BEGIN PUBLICATIONS/m),r=e.indexOf(P,n);return n<0||r<0?null:{start:n,end:r+18,text:R(t)}}var B=(e,t)=>{let n=r(t);return n.length?`\\section*{${e}}\n\\begin{itemize}\n${n.map(({when:e,what:t})=>{let n=l(t);return`\\item ${e?`${l(e)}: ${n}`:n}`}).join(`
`)}\n\\end{itemize}\n`:``},V=e=>e.replace(/\\item \[/g,`\\item {}[`).replace(/\\\\\s*\[/g,`\\\\{}[`);function H(e){let t=e.profile,n=[[t.post,t.affiliation].filter(Boolean).map(l).join(`, `),t.email&&`\\texttt{${l(t.email)}}`,t.website&&`\\url{${c(t.website)}}`,t.orcid&&`ORCID: \\url{https://orcid.org/${t.orcid}}`].filter(Boolean);return V([String.raw`\documentclass[11pt,a4paper]{article}
\usepackage[margin=1in]{geometry}
\usepackage{url}

\begin{document}

\begin{center}`,[`{\\Large\\textbf{${l(t.name)}}}`,...n].join(`\\\\
`),`\\end{center}
`,t.interests&&`\\section*{Research interests}\n${l(U(t.interests))}\n`,B(`Positions`,t.positions),B(`Education`,t.education),`\\section*{Publications}\n${R(e)}\n`,B(`Funding`,t.funding),B(`Awards and honours`,t.awards),B(`Teaching and supervision`,t.teaching),B(`Service`,t.service),`\\end{document}
`].filter(Boolean).join(`
`))}var U=e=>`${e.charAt(0).toUpperCase()}${e.slice(1).replace(/[.\s]+$/,``)}.`,W=e=>e.length<2?e.join(``):`${e.slice(0,-1).join(`, `)} and ${e.at(-1)}`;function G({profile:e,works:t}){let n=e.interests.trim().replace(/[.\s]+$/,``),i=[/^[A-Z][a-z]+( [a-z]+)*$/.test(e.post.trim())?e.post.trim().toLowerCase():e.post,e.affiliation].map(e=>e.trim()).filter(Boolean),a=i.length?` is ${K(i[0])}${i.join(` at `)}`:``,o=n?`${a?`, working`:` works`} on ${n}`:``,s=`${e.name}${a}${o}.`,c=t.filter(e=>e.kind!==`Theses`).slice(0,2),[l]=r(e.education),[u]=r(e.awards),d=e.name.trim().split(/\s+/).at(-1)??``;return{line:s,paragraph:[s,c.length&&`${d}’s recent work includes ${W(c.map(e=>`“${e.title}”${e.venue?` (${e.venue})`:``}`))}.`,l&&`Education: ${l.what}.`,u&&`Awards include ${u.what}${u.when?` (${u.when})`:``}.`].filter(Boolean).join(` `)}}function K(e){return/^(an?|the)\s/i.test(e)?``:/^[aeiou]/i.test(e)?`an `:`a `}function q(e,t){let n=t.profile,i=(e,t)=>r(e).length?`\\begin{itemize}\n${r(e).map(({when:e,what:t})=>`\\item ${l([t,e].filter(Boolean).join(`, `))}`).join(`
`)}\n\\end{itemize}`:`[${t}]`,a=[`% Type or paste each part into SciENcv, which makes the PDF that is accepted.`,`\\section*{Identifying Information}
\\begin{itemize}
\\item Name: ${l(n.name)}
\\item ORCID iD: ${l(n.orcid||`[your iD]`)}
\\item Position title: ${l(n.post||`[your position]`)}
\\item Organization and location: ${l(n.affiliation||`[name, city, state, country]`)}
\\end{itemize}`,`\\section*{Professional Preparation}
% Newest first by start date: organization, location, degree, start and end, field.
${i(n.education,`Your degrees and training.`)}`,`\\section*{Appointments and Positions}
% Newest first. Include every outside appointment of the last three years.
${i(n.positions,`Your positions.`)}`,`\\section*{Products}
% Choose up to five most closely related to the project, and up to five others.
${t.works.length?L(t.works.map(e=>e.latex)):`[Your products.]`}`].join(`

`);if(e===`nsf`)return V(String.raw`\documentclass[11pt,letterpaper]{article}
\usepackage[margin=1in]{geometry}
\usepackage{url}

\begin{document}
${a}

\end{document}
`);let{source:o}=u.find(e=>e.id===`nih-biosketch`),s=i(n.awards,``);return V((r(n.awards).length?o.replace(/(\\section\*\{Honors\}\n)[\s\S]*?\\end\{itemize\}/,(e,t)=>`${t}% At most 15.\n${s}`):o).replace(`\\usepackage{amsmath}`,`\\usepackage{amsmath}
\\usepackage{url}`).replace(`\\section*{Personal Statement}`,()=>`${a}\n\n\\section*{Personal Statement}`))}var J=`<section class="cv-panel" aria-labelledby="cv-panel-title">
  <h2 class="cv-panel-title" id="cv-panel-title">CV</h2>
  <p class="cv-panel-note">
    Your CV, short bios and biosketch text, from your details and the
    publications in your references.
  </p>
  <button type="button" class="cv-open">CV and bios</button>
</section>
<dialog class="cv" aria-labelledby="cv-title">
  <header class="cv-head">
    <h2 class="cv-title" id="cv-title">CV and bios</h2>
    <button type="button" class="cv-close">Close</button>
  </header>
  <form class="cv-form" aria-label="Your details">
    <div class="cv-grid">
      <label
        >Name
        <input
          type="text"
          name="name"
          autocomplete="off"
          placeholder="As it is printed: Ann B. Lee"
      /></label>
      <label
        >Position
        <input
          type="text"
          name="post"
          autocomplete="off"
          placeholder="Senior lecturer"
      /></label>
      <label
        >Where
        <input
          type="text"
          name="affiliation"
          autocomplete="off"
          placeholder="Department, University, City"
      /></label>
      <label>Email <input type="text" name="email" autocomplete="off" /></label>
      <label
        >ORCID iD
        <input
          type="text"
          name="orcid"
          autocomplete="off"
          placeholder="0000-0002-1825-0097"
      /></label>
      <label
        >Website
        <input
          type="text"
          name="website"
          autocomplete="off"
          placeholder="https://"
      /></label>
      <label
        >You work on
        <input
          type="text"
          name="interests"
          autocomplete="off"
          placeholder="how wetlands store carbon"
      /></label>
    </div>
    <details class="cv-more">
      <summary>Career history</summary>
      <p class="cv-note">
        One to a line, newest first: years; what; where. They stay in this
        browser and its backups.
      </p>
      <label
        >Other names you published under
        <textarea
          name="otherNames"
          rows="2"
          placeholder="One to a line"
        ></textarea>
      </label>
      <label
        >Positions
        <textarea
          name="positions"
          rows="2"
          placeholder="2024–; Senior lecturer; University of X"
        ></textarea>
      </label>
      <label
        >Education
        <textarea
          name="education"
          rows="2"
          placeholder="2015–2019; PhD, Ecology; University of X"
        ></textarea>
      </label>
      <label
        >Funding
        <textarea name="funding" rows="2"></textarea>
      </label>
      <label
        >Awards and honours
        <textarea
          name="awards"
          rows="2"
          placeholder="2025; Green Prize; Society of X"
        ></textarea>
      </label>
      <label
        >Teaching and supervision
        <textarea name="teaching" rows="2"></textarea>
      </label>
      <label
        >Service
        <textarea name="service" rows="2"></textarea>
      </label>
    </details>
  </form>

  <section aria-labelledby="cv-works-title">
    <h3 class="cv-subtitle" id="cv-works-title">Your publications</h3>
    <p class="cv-found" role="status"></p>
    <ul class="cv-works" aria-label="Your publications"></ul>
  </section>

  <section aria-labelledby="cv-make-title">
    <h3 class="cv-subtitle" id="cv-make-title">Make</h3>
    <p class="cv-note">
      Each opens as a new document, to edit as you like. Later, “Update the
      publications” changes only that list in the CV that is open.
    </p>
    <div class="cv-actions">
      <button type="button" class="cv-academic primary">Academic CV</button>
      <button type="button" class="cv-update">Update the publications</button>
      <button type="button" class="cv-nih">NIH biosketch text</button>
      <button type="button" class="cv-nsf">NSF biosketch text</button>
    </div>
    <p class="cv-note">
      NIH and NSF take only biosketches made in SciENcv, so theirs is text to
      paste there.
    </p>
  </section>

  <section aria-labelledby="cv-bio-title">
    <h3 class="cv-subtitle" id="cv-bio-title">Short bio</h3>
    <label
      >One sentence <textarea class="cv-line" rows="2" readonly></textarea>
    </label>
    <label
      >A paragraph <textarea class="cv-paragraph" rows="5" readonly></textarea>
    </label>
    <div class="cv-actions">
      <button type="button" class="cv-copy-line">Copy the sentence</button>
      <button type="button" class="cv-copy-paragraph">
        Copy the paragraph
      </button>
    </div>
  </section>
  <p class="cv-status" role="alert"></p>
</dialog>
`,Y=`/* CVs, bios and biosketch text (ADR 0062). */
:host .cv {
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

:host .cv::backdrop {
  background: rgb(0 0 0 / 0.4);
}

:host .cv-head,
:host .cv-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

:host .cv-title {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: 1.125rem;
  font-weight: 600;
}

:host .cv-subtitle {
  margin: 1rem 0 0.25rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--boba-border);
  font-size: 0.875rem;
  font-weight: 600;
}

:host .cv p {
  margin: 0.25rem 0 0.5rem;
}

:host .cv .cv-note {
  color: var(--boba-text-muted);
  font-size: 0.8125rem;
}

:host .cv label {
  display: block;
  margin-top: 0.5rem;
}

:host .cv :is(input, textarea, select) {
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

:host .cv textarea {
  resize: vertical;
}

:host .cv-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 0 0.75rem;
}

:host .cv-more {
  margin-top: 0.75rem;
}

:host .cv-more > summary {
  font-weight: 600;
  cursor: pointer;
}

:host .cv-works {
  max-height: 14rem;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

:host .cv .cv-works label {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
  margin-top: 0.25rem;
}

:host .cv .cv-works input {
  width: auto;
}

:host .cv button {
  padding: 0.375rem 0.875rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font: inherit;
  cursor: pointer;
}

:host .cv button.primary {
  border-color: var(--boba-primary);
  background: var(--boba-primary);
  color: var(--boba-bg);
  font-weight: 600;
}

:host .cv :is(button, input, textarea, select):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}

:host .cv-actions {
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

:host .cv-status {
  font-weight: 600;
}

:host .cv-status:empty {
  display: none;
}

:host .cv-panel {
  padding: 0.75rem;
  font-size: 0.8rem;
}

:host .cv-panel-title {
  margin: 0;
  color: var(--boba-text-muted);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

:host .cv-panel-note {
  margin: 0.375rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .cv-open {
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  font-size: 0.75rem;
  cursor: pointer;
}

:host .cv-open:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,X=e({CvDialogComponent:()=>Z}),Z=class extends v{static tagName=`cv-dialog`;dialog;constructor(){super(J,Y)}$(e){return this.querySelector(e)}init(){this.dialog=this.$(`dialog`);let e=(e,t)=>this.$(e).addEventListener(`click`,()=>void t());e(`.cv-open`,()=>this.open()),e(`.cv-close`,()=>this.dialog.close());let t=this.$(`.cv-form`);t.addEventListener(`submit`,e=>e.preventDefault()),t.addEventListener(`change`,e=>this.save(e.target)),e(`.cv-academic`,()=>this.make(`CV`,H(this.input()))),e(`.cv-nih`,()=>this.make(`NIH biosketch text`,q(`nih`,this.input()),`nih-biosketch`)),e(`.cv-nsf`,()=>this.make(`NSF biosketch text`,q(`nsf`,this.input()))),e(`.cv-update`,()=>{let{source:e}=b.getState(),t=z(e,this.input());this.say(t?t.text===e.slice(t.start,t.end)?`The publications are up to date.`:x([t])?`Updated the publications in the open document.`:`The document can’t be edited now.`:`The open document has no publications list from here. Open your CV first.`)});let n=(t,n)=>e(t,async()=>{let e=this.$(n);try{await navigator.clipboard.writeText(e.value),this.say(`Copied.`)}catch{e.select(),this.say(`Press Ctrl/⌘+C to copy the selected text.`)}});n(`.cv-copy-line`,`.cv-line`),n(`.cv-copy-paragraph`,`.cv-paragraph`)}async open(){if(this.dialog.open)return;await Promise.all([n.load(),a.load()]);let{profile:e}=a.store.getState();for(let t of s)this.$(`[name="${t}"]`).value=e[t];this.say(``),this.show(),this.dialog.showModal()}save(e){let n=e.value.trim();if(e.name===`orcid`&&n&&!(n=t(n))||e.name===`website`&&n&&!(n=m(n)))return e.focus(),this.say(e.name===`orcid`?`That ORCID iD has a wrong digit.`:`Enter the whole web address, with https://.`);this.say(``),a.save({[e.name]:n}).then(()=>this.show())}say(e){this.$(`.cv-status`).textContent=e}found=()=>M(y.getState().sources,a.store.getState().profile);input(){let{profile:e}=a.store.getState(),{documents:t}=S.getState();return{profile:e,works:this.found().filter(t=>!e.leaveOut.includes(t.key)),papers:n.list(t)}}async make(e,t,n){if(!a.store.getState().profile.name)return this.$(`[name="name"]`).focus(),this.say(`Enter your name first.`);this.dialog.close(),await i.createFrom(e,t),n&&C(n)}show(){let{profile:e}=a.store.getState(),t=this.found();this.$(`.cv-found`).textContent=e.name?t.length?`Found by your last name and first initial. Untick any that aren’t yours.`:`None of the works in your references has you as an author.`:`Enter your name to find them in your references.`,this.$(`.cv-works`).replaceChildren(...t.map(t=>{let n=document.createElement(`li`),r=document.createElement(`label`),i=document.createElement(`input`);return i.type=`checkbox`,i.checked=!e.leaveOut.includes(t.key),i.addEventListener(`change`,()=>{let{leaveOut:e}=a.store.getState().profile,n=e.filter(e=>e!==t.key);a.save({leaveOut:i.checked?n:[...n,t.key]}).then(()=>this.showBios())}),r.append(i,[t.title,t.venue,t.year].filter(Boolean).join(`, `)),n.append(r),n})),this.showBios()}showBios(){let e=this.input(),{line:t,paragraph:n}=e.profile.name?G(e):{line:``,paragraph:``};this.$(`.cv-line`).value=t,this.$(`.cv-paragraph`).value=n}};customElements.get(Z.tagName)||customElements.define(Z.tagName,Z);export{X as t};