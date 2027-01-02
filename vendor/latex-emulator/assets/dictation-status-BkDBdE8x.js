import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{c as n,l as r,s as i}from"./extensions-service-B-rb7bZl.js";import{d as a}from"./palette-service-TwdzA0bF.js";var o=`<div class="dictation">
  <p class="dictation-line">
    <span class="dictation-says"></span>
    <span class="dictation-share"></span>
    <span class="dictation-partial"></span>
  </p>
  <progress
    class="dictation-progress"
    max="100"
    aria-label="Speech model download"
    hidden
  ></progress>
  <button type="button" class="dictation-act" hidden></button>
</div>
`,s=`/* How dictation is doing (ADR 0085): under the editor, and in Extensions. */
:host {
  display: block;
}

:host[hidden],
:host [hidden] {
  display: none;
}

:host .dictation {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
  margin: 0.25rem 0;
  font-size: 0.75rem;
  line-height: 1.4;
}

:host.dictation-strip .dictation {
  margin: 0;
  padding: 0.25rem 0.75rem;
  border-top: 1px solid var(--boba-border);
  background: var(--boba-surface);
}

:host .dictation-line {
  margin: 0;
  overflow-wrap: anywhere;
}

:host .dictation-says {
  font-weight: 600;
}

:host .dictation-share {
  font-variant-numeric: tabular-nums;
}

:host .dictation-partial {
  color: var(--boba-text-muted);
  font-style: italic;
}

:host .dictation-progress {
  flex: 1 1 6rem;
  max-width: 16rem;
  height: 0.5rem;
  appearance: none;
  border: none;
  border-radius: 0.25rem;
  overflow: hidden;
  background: var(--boba-border);
}

:host .dictation-progress::-webkit-progress-bar {
  background: var(--boba-border);
}

:host .dictation-progress::-webkit-progress-value {
  background: var(--boba-accent);
}

:host .dictation-progress::-moz-progress-bar {
  background: var(--boba-accent);
}

:host .dictation-act {
  font: inherit;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .dictation-act:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,c=e({DictationStatusComponent:()=>l}),l=class extends t{static tagName=`dictation-status`;listening=new AbortController;constructor(){super(o,s)}init(){let e=e=>this.querySelector(e),t=this.classList.contains(`dictation-strip`),o=e(`.dictation-says`);t&&o.setAttribute(`role`,`status`);let s=e(`.dictation-progress`),c=e(`.dictation-act`);c.addEventListener(`click`,()=>{let{phase:e}=i.store.getState();e===`downloading`?i.cancelDownload():i.toggle()});let l=i=>{let{phase:l,problem:u,done:d,total:f}=i,p=l===`downloading`,m=l===`ready`||l===`missing`;t&&(this.hidden=l===`off`||m&&!u);let h={off:``,missing:`Dictation needs its speech model (36 MB).`,downloading:`Downloading the speech model:`,ready:`Ready. ${a(`Press the microphone above`,`ext:dictation/toggle`)} and speak.`,starting:`Starting…`,listening:`Listening:`,finishing:`Writing the last of it…`}[l],g=m&&u||h;o.textContent!==g&&(o.textContent=g),e(`.dictation-share`).textContent=p?f?r(d,f):`0%`:``,e(`.dictation-partial`).textContent=i.partial,s.hidden=!p,s.value=n(d,f);let _=p?`Cancel`:l===`missing`?u?`Try again`:`Download`:l===`listening`?`Stop`:``;c.hidden=!_,c.textContent!==_&&(c.textContent=_)};l(i.store.getState()),i.store.addEventListener(`change`,(e=>l(e.detail)),{signal:this.listening.signal})}disconnectedCallback(){this.listening.abort()}};customElements.get(l.tagName)||customElements.define(l.tagName,l);export{c as t};