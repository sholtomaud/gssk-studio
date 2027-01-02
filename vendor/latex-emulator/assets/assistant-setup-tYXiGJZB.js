import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{l as n,n as r,r as i}from"./assistant-service-DBFV_rAO.js";import{E as a,T as o,d as s,f as c}from"./main-BKoWjywJ.js";import{n as l,r as u}from"./agent-access-DxJh_dF9.js";import{c as d,d as f,f as p,g as m,h,m as g,p as _}from"./zotero-plugin-service-DHhMHKyR.js";import{n as v}from"./agents-service-D7mbfAyn.js";var y=`<section class="setup" aria-label="Assistant setup">
  <h2 class="setup-title">Assistant setup</h2>
  <p class="setup-intro">
    The chat sends your messages to the provider you choose (and the document,
    only where you allow it). Open the chat with Ctrl/⌘ Alt B.
  </p>
  <div class="setup-providers"></div>
  <p class="setup-keys-note"></p>
  <button type="button" class="setup-button setup-unlock" hidden>
    Use saved keys
  </button>
  <label class="field setup-vault" hidden>
    <span>Keep remembered keys</span>
    <select class="vault-kind"></select>
  </label>
  <p class="vault-note"></p>
  <p class="vault-status" role="status"></p>
  <button type="button" class="setup-button vault-over" hidden>
    Forget the locked keys
  </button>
  <template class="provider-template">
    <fieldset class="provider">
      <legend class="provider-legend">
        <label class="provider-choice">
          <input type="radio" name="assistant-provider" class="provider-use" />
          <span class="provider-name"></span>
        </label>
      </legend>
      <label class="field field-url">
        <span>Server address</span>
        <input type="url" class="provider-url" spellcheck="false" />
      </label>
      <label class="field">
        <span class="key-label">API key</span>
        <input
          type="password"
          class="provider-key"
          autocomplete="off"
          spellcheck="false"
        />
      </label>
      <label class="field-check provider-remember-label">
        <input type="checkbox" class="provider-remember" />
        <span class="provider-remember-text"
          >Remember in this browser’s password manager</span
        >
      </label>
      <p class="provider-help"></p>
      <label class="field">
        <span>Model</span>
        <input type="text" class="provider-model" spellcheck="false" />
      </label>
      <datalist class="provider-models"></datalist>
      <label class="field">
        <span>Model for “Suggest as I type”</span>
        <input type="text" class="provider-suggest-model" spellcheck="false" />
      </label>
      <label class="field-check">
        <input type="checkbox" class="provider-tools" />
        <span>Let this model use tools (the document, comments, Zotero)</span>
      </label>
      <div class="provider-actions">
        <button type="button" class="setup-button provider-load">
          Load models
        </button>
        <button type="button" class="setup-button provider-test">
          Test connection
        </button>
      </div>
      <p class="provider-status" role="status"></p>
    </fieldset>
  </template>
</section>
<agent-access></agent-access>
`,b=`/* Assistant setup (ADR 0023): providers, keys and models. */
:host {
  display: block;
}

:host .setup {
  padding: 0 0.75rem 0.75rem;
  font-size: 0.8rem;
}

:host .setup-title {
  margin: 0.5rem 0 0.25rem;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--boba-text-muted);
}

:host .setup-intro,
:host .setup-keys-note,
:host .vault-note,
:host .vault-status,
:host .provider-help {
  margin: 0 0 0.5rem;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .provider {
  /* A fieldset won't get narrower than its contents by itself. */
  min-width: 0;
  margin: 0 0 0.5rem;
  padding: 0.375rem 0.5rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
}

:host .provider.chosen {
  border-color: var(--boba-accent);
}

:host .provider-legend {
  padding: 0 0.25rem;
  font-weight: 600;
}

:host .provider-choice,
:host .field-check {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

:host .field {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  margin: 0.375rem 0;
}

:host .field[hidden],
:host .field-check[hidden] {
  display: none;
}

:host .vault-kind,
:host .field input {
  font: inherit;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  min-width: 0;
}

:host .provider-actions {
  display: flex;
  gap: 0.375rem;
}

:host .setup-button {
  flex: 1;
  font: inherit;
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .setup-button:hover:not(:disabled) {
  background: var(--boba-border);
}

:host .setup-button[hidden] {
  display: none;
}

:host .setup-button:focus-visible,
:host .vault-kind:focus-visible,
:host .field input:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .provider-status {
  margin: 0.375rem 0 0;
  font-size: 0.75rem;
  overflow-wrap: anywhere;
}

:host .provider-status:empty {
  display: none;
}
`,x=e({AssistantSetupComponent:()=>C}),S={"password-manager":``,encrypted:``,passkey:`Opening them takes your fingerprint, face or PIN once a session. Without the passkey they can’t be read, so keep the originals.`,keychain:`A copy of this browser’s files can’t be read without this computer’s keychain. Programs you run can still ask the keychain.`},C=class extends t{static tagName=`assistant-setup`;constructor(){super(y,b)}init(){let e=this.querySelector(`.setup-providers`),t=this.querySelector(`.provider-template`),u=this.querySelector(`.setup-keys-note`),f=this.querySelector(`.setup-unlock`),p=()=>{let e=d.how;u.textContent=e===`password-manager`?`Keys are kept for this session. Tick “Remember” to save them with this browser’s passwords; the browser may ask first.`:e===`passkey`?`Keys are kept for this session. Tick “Remember” to keep them on this device, encrypted and locked with your passkey.`:e===`keychain`?`Keys are kept for this session. Tick “Remember” to keep them on this device, encrypted and locked by its keychain. They open while the bridge runs.`:e===`encrypted`?`Keys are kept for this session. Tick “Remember” to keep them on this device, encrypted: this browser has no password manager the app can use.`:s?`Keys are kept in this tab’s memory only.`:`This browser can’t store keys safely, so they are kept for this session only and asked for again after a reload.`,f.hidden=!d.asks};p(),d.how===`encrypted`&&i.unlock(),this.wireVault(p,f),f.addEventListener(`click`,async()=>{f.disabled=!0;let e=await this.openVault();f.disabled=!1,e!==null&&(l.check(),f.hidden=e,e||(u.textContent=`No saved keys were found.`))}),this.querySelector(`agent-access`).hidden=!v;let h=c?.assistant;h&&!h.providers.length&&(this.querySelector(`.setup-intro`).textContent=n,u.hidden=f.hidden=!0);let g=new Map;for(let n of h?.providers??a){let a=o[n],s=t.content.firstElementChild.cloneNode(!0);s.dataset.provider=n,s.setAttribute(`aria-label`,a.name);let l=e=>s.querySelector(e),u=l(`.provider-use`),f=l(`.provider-url`),p=l(`.provider-key`),_=l(`.provider-remember`),v=l(`.provider-model`),y=l(`.provider-suggest-model`),b=l(`.provider-models`),x=l(`.provider-status`),S=(n===`local`?h?.localServers:n===`azure`?h?.azureResources:null)??[];l(`.provider-name`).textContent=a.name,l(`.provider-help`).textContent=S.length?`Provided by ${c.organisation}: ${S.join(`, `)}`:a.keyHelp,l(`.key-label`).textContent=a.needsKey?`API key`:`API key (optional)`,u.setAttribute(`aria-label`,`Use ${a.name}`),f.setAttribute(`aria-label`,`${a.name} server address`),p.setAttribute(`aria-label`,`${a.name} API key`),_.setAttribute(`aria-label`,`Remember the ${a.name} key`),v.setAttribute(`aria-label`,`${a.name} model`),l(`.provider-load`).setAttribute(`aria-label`,`Load ${a.name} models`),l(`.provider-test`).setAttribute(`aria-label`,`Test ${a.name} connection`),b.id=`assistant-models-${n}`,v.setAttribute(`list`,b.id),y.setAttribute(`aria-label`,`${a.name} suggestions model`),y.setAttribute(`list`,b.id),y.placeholder=a.suggestModel??`the same model`,y.addEventListener(`change`,()=>r.setSuggestModel(n,y.value)),v.placeholder=a.defaultModel||(n===`local`?`the server’s model`:n===`azure`?`the deployment’s name`:`Load models, or type one`),l(`.field-url`).hidden=n!==`local`&&n!==`azure`,n===`azure`&&(f.placeholder=`https://my-resource.openai.azure.com`,l(`.provider-load`).hidden=!0),l(`.provider-remember-label`).hidden=!i.canRemember;let C=l(`.provider-tools`);C.setAttribute(`aria-label`,`Let ${a.name} use tools`),C.title=n===`local`?`llama.cpp needs --jinja and a model that calls tools (Qwen3, Llama 3.1+…)`:`Read the document (where allowed), work with comments, make zettels in Zotero`,C.addEventListener(`change`,()=>r.setToolsEnabled(n,C.checked)),u.addEventListener(`change`,()=>u.checked&&r.setProvider(n)),f.addEventListener(`change`,()=>{let e=n===`azure`?r.setAzureBaseUrl(f.value):r.setLocalBaseUrl(f.value);x.textContent=e??``,f.setAttribute(`aria-invalid`,String(!!e))});let w=async()=>{try{await i.set(n,p.value.trim(),_.checked),x.textContent=``}catch{x.textContent=`The browser didn’t save the key; it is kept for this session.`}};p.addEventListener(`change`,()=>void w()),_.addEventListener(`change`,()=>void w()),v.addEventListener(`change`,()=>r.setModel(n,v.value)),l(`.provider-load`).addEventListener(`click`,async()=>{x.textContent=`Loading models…`;try{let e=await r.loadModels(n);b.replaceChildren(...e.map(e=>Object.assign(document.createElement(`option`),{value:e}))),x.textContent=e.length?`${e.length} models: choose one in Model.`:`The server listed no models.`}catch(e){x.textContent=e instanceof Error?e.message:String(e)}}),l(`.provider-test`).addEventListener(`click`,async()=>{x.textContent=`Testing…`,x.textContent=await r.testConnection(n)}),g.set(n,()=>{let e=r.store.getState();u.checked=e.settings.provider===n,s.classList.toggle(`chosen`,u.checked),document.activeElement!==f&&(f.value=n===`azure`?e.settings.azureBaseUrl:e.settings.localBaseUrl),document.activeElement!==v&&(v.value=e.settings.models[n]??``),document.activeElement!==y&&(y.value=e.settings.suggestModels[n]??``),document.activeElement!==p&&(p.value=i.get(n)),_.checked=i.remembered(n),l(`.provider-remember-text`).textContent=`Remember ${m(d.how)}`,C.checked=r.toolsEnabled(n)}),e.append(s)}let _=()=>g.forEach(e=>e());_(),r.store.addEventListener(`change`,(e=>_())),i.addEventListener(`change`,_),d.addEventListener(`change`,_)}async openVault(){let e=this.querySelector(`.vault-status`),t=this.querySelector(`.vault-over`);try{await d.read()}catch(n){return n instanceof h&&(e.textContent=n.message,t.hidden=!1,null)}return e.textContent=``,t.hidden=!0,i.unlock()}wireVault(e,t){let n=this.querySelector(`.setup-vault`),r=this.querySelector(`.vault-kind`),a=this.querySelector(`.vault-note`),o=this.querySelector(`.vault-status`),s=this.querySelector(`.vault-over`),c=!1,h=!1,v=()=>{let{how:e}=d,t=u.getState().status,i=t.state===`connected`&&t.keychain,o=[`passkey`,`keychain`].filter(t=>t===e||(t===`passkey`?c:i));n.hidden=!_||!o.length,r.replaceChildren(...[_,...o].map(e=>Object.assign(document.createElement(`option`),{value:e,textContent:m(e)}))),r.value=e??``,a.textContent=n.hidden?``:S[e],i&&!h&&e===`keychain`&&this.openVault(),h=i};v(),g().then(e=>{c=e,v()}),u.addEventListener(`change`,v),d.addEventListener(`change`,()=>{e(),v()}),r.addEventListener(`change`,async()=>{let e=r.value,n=d.how;r.disabled=!0,o.textContent=`Moving your saved keys…`;try{await l.readyFor(e),await f(e),n===`keychain`&&await l.leftKeychain(),await i.unlock(),t.hidden=!0,o.textContent=n===`password-manager`?`Done. Delete “LaTeX Emulator keys” from this browser’s saved passwords too.`:`Done.`}catch(e){o.textContent=`Nothing was changed. ${e instanceof Error?e.message:``}`}r.disabled=!1,v()}),s.addEventListener(`click`,async()=>{await p(),i.startedOver(),s.hidden=!0,o.textContent=`Forgotten. Enter your keys again.`})}};customElements.get(C.tagName)||customElements.define(C.tagName,C);export{x as t};