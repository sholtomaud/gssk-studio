import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{g as n,h as r,i,l as a,y as o}from"./workspace-service-hWdE8W23.js";import{m as s,p as c}from"./main-BKoWjywJ.js";import"./device-panel-BorzVFcY.js";var l=`<section class="storage" aria-label="Storage">
  <div class="explorer-header">
    <h2 class="explorer-title">Storage</h2>
  </div>
  <p class="storage-health">
    <span class="storage-where">Stored in this browser only.</span>
    <span class="storage-protection"></span>
    <span class="storage-usage"></span>
    <span class="storage-backup"></span>
  </p>
  <div class="storage-actions">
    <button
      type="button"
      class="storage-button backup-all"
      title="Download every document, version, .bib file and image as one .zip"
    >
      Back up all
    </button>
    <button
      type="button"
      class="storage-button restore"
      title="Merge a backup into this browser: the newer copy of each item is kept"
    >
      Restore…
    </button>
    <input
      class="restore-input"
      type="file"
      accept=".zip,application/zip,.encrypted"
      hidden
    />
  </div>
  <p class="storage-status" role="status"></p>
  <details class="sealed">
    <summary class="storage-subtitle">Encrypted backup</summary>
    <p class="sealed-note">
      The same backup, unreadable without its passphrase. Nobody can reset the
      passphrase: keep it safe. To restore one, type it here first.
    </p>
    <label class="sealed-field">
      Passphrase (12 characters or more)
      <input
        type="password"
        class="sealed-passphrase"
        autocomplete="off"
        spellcheck="false"
      />
    </label>
    <label class="sealed-field">
      Again, to back up
      <input
        type="password"
        class="sealed-again"
        autocomplete="off"
        spellcheck="false"
      />
    </label>
    <div class="storage-actions">
      <button type="button" class="storage-button backup-sealed">
        Back up encrypted
      </button>
    </div>
    <p class="sealed-status" role="status"></p>
  </details>
  <a
    class="link-button ram-only"
    target="_blank"
    rel="noopener"
    title="A tab that writes nothing to this device. It starts empty, and closing it loses what you haven’t backed up."
    >Open a RAM-only tab</a
  >
  <device-panel></device-panel>
  <div class="folder" aria-label="This document’s folder" role="group">
    <h3 class="storage-subtitle">This document’s folder</h3>
    <p class="folder-unsupported" hidden></p>
    <div class="folder-controls">
      <p class="folder-where"></p>
      <div class="storage-actions">
        <button
          type="button"
          class="storage-button folder-save"
          title="Save this document’s project folder (.tex, .bib files, images) on this computer. A folder synced by OneDrive or Google Drive puts it in the cloud too."
        >
          Save to folder…
        </button>
        <button
          type="button"
          class="storage-button folder-open"
          title="Open a LaTeX project folder as a new document"
        >
          Open folder…
        </button>
      </div>
      <div class="storage-actions folder-conflict" hidden>
        <button type="button" class="storage-button folder-overwrite">
          Overwrite
        </button>
        <button type="button" class="storage-button folder-cancel">
          Cancel
        </button>
      </div>
      <label class="folder-auto" hidden>
        <input type="checkbox" class="folder-auto-input" />
        Save there as I type
      </label>
      <button type="button" class="link-button folder-unlink" hidden>
        Stop saving to this folder
      </button>
      <p class="folder-status" role="status"></p>
    </div>
  </div>
</section>
`,u=`/* Storage: where documents live, and backup/restore (ADR 0019). */
:host {
  display: block;
  border-top: 1px solid var(--boba-border);
}

:host .storage-health,
:host .storage-status {
  margin: 0;
  padding: 0 0.75rem 0.5rem;
  font-size: 0.8rem;
  color: var(--boba-text-muted);
  overflow-wrap: anywhere;
}

:host .storage-health > span {
  display: block;
}

:host .storage-health > span:empty,
:host .storage-status:empty {
  display: none;
}

:host .storage.warn .storage-health {
  color: var(--boba-text);
}

:host .storage.warn .storage-backup {
  font-weight: 600;
}

:host .storage-actions {
  display: flex;
  gap: 0.375rem;
  padding: 0 0.5rem 0.5rem 0.75rem;
}

:host .storage-button {
  flex: 1;
  font: inherit;
  font-size: 0.8rem;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .storage-button.restore {
  flex: 0 0 auto;
}

:host .storage-button:hover:not(:disabled) {
  background: var(--boba-border);
}

:host .storage-button:disabled {
  cursor: progress;
  opacity: 0.6;
}

:host .storage-button:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: -2px;
}

:host .storage-subtitle {
  margin: 0.25rem 0 0;
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--boba-text-muted);
}

:host .folder-where,
:host .folder-status,
:host .folder-unsupported {
  margin: 0;
  padding: 0 0.75rem 0.5rem;
  font-size: 0.8rem;
  color: var(--boba-text-muted);
  overflow-wrap: anywhere;
}

:host .folder-status:empty,
:host .folder-where:empty {
  display: none;
}

:host .folder-conflict .folder-overwrite {
  font-weight: 600;
}

:host .folder-auto {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0 0.75rem 0.5rem;
  font-size: 0.8rem;
}

:host .folder-auto[hidden],
:host .folder-conflict[hidden],
:host .folder-unlink[hidden] {
  display: none;
}

:host .link-button {
  display: block;
  margin: 0 0.75rem 0.5rem;
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  font-size: 0.8rem;
  color: var(--boba-text-muted);
  text-decoration: underline;
  cursor: pointer;
}

:host .sealed-note,
:host .sealed-status {
  margin: 0;
  padding: 0 0.75rem 0.5rem;
  font-size: 0.8rem;
  color: var(--boba-text-muted);
}

:host .sealed-status:empty,
:host .ram-only[hidden] {
  display: none;
}

:host .sealed-field {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  padding: 0 0.75rem 0.5rem;
  font-size: 0.8rem;
}

:host .sealed-field input {
  font: inherit;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  min-width: 0;
}

:host summary.storage-subtitle {
  cursor: pointer;
}

:host .link-button:hover {
  color: var(--boba-text);
}

:host .folder .storage-button {
  padding: 0.25rem 0.375rem;
  white-space: nowrap;
}
`,d=e({StoragePanelComponent:()=>f,folderWhere:()=>p}),f=class extends t{static tagName=`storage-panel`;constructor(){super(l,u)}init(){let e=this.querySelector(`.restore-input`),t=this.querySelector(`.sealed-passphrase`),n=this.querySelector(`.sealed-again`);this.querySelector(`.backup-all`).addEventListener(`click`,()=>a.backup()),this.querySelector(`.restore`).addEventListener(`click`,()=>e.click()),e.addEventListener(`change`,async()=>{let n=e.files?.[0];e.value=``,n&&(await a.restore(n,t.value),t.value=``)}),this.querySelector(`.backup-sealed`).addEventListener(`click`,async()=>{let e=this.querySelector(`.sealed-status`);e.textContent=t.value.length<12?`Use at least 12 characters.`:t.value===n.value?``:`The two passphrases differ.`,e.textContent||(await a.backup(t.value),t.value=n.value=``)});let l=this.querySelector(`.ram-only`);l.href=`${window.BOBA_BASE_URL??`/`}?${s}`,l.hidden=c,c&&(this.querySelector(`.storage-where`).textContent=`Not stored on this device.`);let u=(e,t)=>this.querySelector(e).addEventListener(`click`,t);u(`.folder-save`,()=>void i.save()),u(`.folder-open`,()=>void i.open()),u(`.folder-overwrite`,()=>void i.save(!0)),u(`.folder-cancel`,()=>i.cancel()),u(`.folder-unlink`,()=>void i.unlink());let d=this.querySelector(`.folder-auto-input`);d.addEventListener(`change`,()=>void i.setAuto(d.checked)),this.renderFolder(r.getState()),r.addEventListener(`change`,(e=>this.renderFolder(e.detail))),this.render(o.getState()),o.addEventListener(`change`,(e=>this.render(e.detail)))}renderFolder(e){let t=e=>this.querySelector(e);t(`.folder-unsupported`).hidden=e.supported,t(`.folder-unsupported`).textContent=n({brave:`brave`in navigator}),t(`.folder-controls`).hidden=!e.supported,e.supported&&(t(`.folder-where`).textContent=p(e),t(`.folder-save`).textContent=e.link?`Save to folder`:`Save to folder…`,t(`.folder-conflict`).hidden=!e.conflicts.length,t(`.folder-auto`).hidden=!e.link,t(`.folder-auto-input`).checked=!!e.link?.auto,t(`.folder-unlink`).hidden=!e.link,t(`.folder-status`).textContent=e.status)}render({health:e,status:t,busy:n}){let r=(e,t)=>this.querySelector(e).textContent=t;r(`.storage-protection`,e?.protection??``),r(`.storage-usage`,e?.usage??``),r(`.storage-backup`,e?.backup??``),r(`.storage-status`,t),this.querySelector(`.storage`).classList.toggle(`warn`,e?.level===`warn`);for(let e of this.querySelectorAll(`.storage-button`))e.disabled=n}};function p(e){let t=e.link;return t?`Folder: ${`${t.folderName}/${t.parentName?` in “${t.parentName}”`:``}`}.${t.savedAt?` Last saved at ${new Date(t.savedAt).toLocaleTimeString([],{hour:`2-digit`,minute:`2-digit`})}.`:``}${e.permission===`granted`||e.permission===null?``:` The browser will ask again before saving there.`}`:`Not saved to a folder on this computer.`}customElements.get(f.tagName)||customElements.define(f.tagName,f);export{d as t};