import{t as e}from"./base-component-C_QmhJ9v.js";import{_ as t,f as n,l as r,p as i}from"./main-BKoWjywJ.js";var a=`<details class="privacy">
  <summary class="privacy-summary">
    <span class="privacy-headline"></span>
    <span class="privacy-ram"></span>
    <span class="privacy-blocked" role="status"></span>
  </summary>
  <div class="privacy-more">
    <p class="privacy-hosts"></p>
    <p class="privacy-note">
      This is what the app itself sends. Links you open and files you download
      or share are up to you.
    </p>
    <p class="privacy-limits" hidden>
      Memory only means the app writes nothing to this device. It can’t stop the
      computer from swapping memory to disk, or keep a file you download from
      being saved. If every tab with your work closes, it is gone.
    </p>
    <p class="privacy-licence"></p>
    <p class="privacy-contact"></p>
  </div>
</details>
`,o=`/* The status bar of a private copy or a RAM-only tab (ADR 0065). */
body.with-privacy-bar {
  --privacy-bar: 1.75rem;
}

/* The app fills the window: make room below it. */
body.with-privacy-bar :is(app-shell, review-page) {
  height: calc(100vh - var(--privacy-bar));
  height: calc(100dvh - var(--privacy-bar));
}

:host {
  position: fixed;
  inset: auto 0 0;
  z-index: 50;
  font-size: 0.75rem;
  color: var(--boba-text);
  background: var(--boba-surface);
  border-top: 1px solid var(--boba-border);
}

@media print {
  :host {
    display: none;
  }
}

:host .privacy {
  display: flex;
  flex-direction: column;
}

:host .privacy-summary {
  display: flex;
  gap: 1rem;
  align-items: center;
  box-sizing: border-box;
  height: calc(var(--privacy-bar) - 1px);
  padding: 0 0.75rem;
  overflow: hidden;
  white-space: nowrap;
  cursor: pointer;
}

:host .privacy-summary span:empty,
:host .privacy-more p:empty {
  display: none;
}

:host .privacy-headline {
  font-weight: 600;
}

:host .privacy-ram,
:host .privacy-blocked {
  overflow: hidden;
  text-overflow: ellipsis;
}

:host .privacy-blocked {
  margin-left: auto;
  color: var(--boba-text-muted);
}

:host .privacy-more {
  max-width: 45rem;
  padding: 0.25rem 0.75rem 0.75rem;
  line-height: 1.5;
}

:host .privacy-more p {
  margin: 0.25rem 0;
}
`,s=class extends e{static tagName=`privacy-bar`;constructor(){super(a,o)}init(){let e=(e,t)=>this.querySelector(e).textContent=t,{headline:a,hosts:o,ram:s}=t(n,i);e(`.privacy-headline`,a&&`🔒 ${a}`),e(`.privacy-ram`,s),this.querySelector(`.privacy-limits`).hidden=!s,e(`.privacy-hosts`,o.length?`Allowed: ${o.join(`, `)}.`:``);let{licence:c,contact:l,organisation:u}=n??{};e(`.privacy-licence`,c?[`Licensed to ${c.holder||u}`,c.reference,c.expires&&`until ${c.expires}`].filter(Boolean).join(`, `)+`.`:``),e(`.privacy-contact`,n?`Set up by ${u||`your organisation`}${l?`. Questions: ${l}`:``}.`:``);let d=()=>{let{host:t}=r.getState();e(`.privacy-blocked`,t&&`Not allowed here: ${t}`)};d(),r.addEventListener(`change`,d)}};customElements.get(s.tagName)||customElements.define(s.tagName,s);function c(){document.body.classList.add(`with-privacy-bar`),document.body.append(new s)}export{s as PrivacyBarComponent,c as showPrivacyBar};