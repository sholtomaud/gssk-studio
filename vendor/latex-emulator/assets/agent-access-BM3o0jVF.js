import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./site-B-ynm1QB.js";import{t as n}from"./base-component-C_QmhJ9v.js";import{a as r,i,r as a,t as o}from"./agents-service-B2C8HkP1.js";import{n as s}from"./commands-service-CvncHv3b.js";import{l as c}from"./main-Dk7sOawh.js";import{c as l,l as u,u as d}from"./zotero-plugin-service-_Vw2DLI2.js";var f=23130,p=`/mcp`,m=(e,t=f)=>`http://127.0.0.1:${t}${e}`,h=e=>({name:e.name,title:e.title,description:e.description,inputSchema:e.input,annotations:{readOnlyHint:e.access===`read`,destructiveHint:e.access===`edit`,openWorldHint:e.on===`library`}}),g=class extends Error{status;constructor(e,t=``){super(t||`The bridge answered ${e}.`),this.status=e}},_=class{deps;token=``;running=null;active;constructor(e){this.deps=e,this.active=e.now()}async post(e,t=this.token,n){let{fetch:r}=this.deps,i=await r(this.deps.url??m(`/app`),{method:`POST`,headers:{"Content-Type":`application/json`,...t?{Authorization:`Bearer ${t}`}:{}},body:JSON.stringify(e),signal:n});if(!i.ok){let e=await i.json().catch(()=>null);throw new g(i.status,e?.error)}return await i.json()}async pair(e,t){try{let{token:n}=await this.post({do:`pair`,code:e,agents:t},``);return{ok:!0,token:n}}catch(e){let t=e instanceof g?e.status:0;return{ok:!1,why:t===0?`not-running`:t===403?`wrong-code`:t===429?`locked`:`refused`}}}get connectedWith(){return this.token}connect(e){this.running?.abort(),this.token=e,this.running=new AbortController,this.deps.status({state:`connecting`}),this.listen(this.running.signal)}disconnect(){this.running?.abort(),this.running=null,this.token=``,this.deps.status({state:`off`})}touch(){this.active=this.deps.now(),this.running&&this.post({do:`active`,tab:this.deps.tab,active:this.active}).catch(()=>{})}async addAgent(e){return this.post({do:`add-agent`,name:e}).catch(()=>null)}async keychainKey(e){if(!this.token)throw Error(`The bridge isn’t connected.`);return(await this.post({do:`keychain-key`,create:e})).key}async removeAgent(e){await this.post({do:`remove-agent`,id:e}).catch(()=>{})}async listen(e){let t=this.deps.retry??1e3,n=t,r=!0;for(;!e.aborted;)try{let{version:i,calls:a,keychain:o}=await this.post({do:`poll`,tab:this.deps.tab,active:this.active,...r?{tools:s.map(h),hello:!0}:{}},this.token,e);if(e.aborted)return;r&&this.deps.status({state:`connected`,version:i,keychain:!!o}),r=!1,n=t;for(let{id:e,agentId:t,name:n,args:r}of a)this.deps.call(t,n,r).catch(e=>({ok:!1,code:`failed`,message:e instanceof Error?e.message:String(e)})).then(t=>this.post({do:`result`,id:e,result:t})).catch(()=>{})}catch(i){if(e.aborted)return;if(i instanceof g&&i.status===401){this.running=null,this.deps.status({state:`forgotten`});return}r=!0,this.deps.status({state:`waiting`}),await new Promise(t=>{let r=setTimeout(t,n);e.addEventListener(`abort`,()=>{clearTimeout(r),t()})}),n=Math.min(n*2,t*30)}}},v=`bridge-token`,y=new c({status:{state:`off`},failure:null,remember:!1,how:l.how}),b=!1,x=async e=>{(e!==null||b)&&(l.how===`keychain`?await u.put(e):await l.put(v,e),b=e!==null)},S=new _({fetch:(...e)=>fetch(...e),tab:crypto.randomUUID(),call:(e,t,n)=>o.call(e,t,n),now:()=>Date.now(),status(e){y.setState({status:e}),e.state===`forgotten`&&x(null).catch(()=>{})}}),C=()=>[`off`,`forgotten`].includes(y.getState().status.state);function w(e){e&&(b=!0,y.setState({remember:!0}),C()&&S.connect(e))}window.addEventListener(`focus`,()=>S.touch()),d.key=e=>S.keychainKey(e);var T=()=>l.how===`keychain`?u.get():l.get(v);l.asks||T().then(w,()=>{}),l.addEventListener(`change`,()=>y.setState({how:l.how}));var E={async check(){C()&&w(await T().catch(()=>null))},async readyFor(e){let t=S.connectedWith;e===`keychain`&&t&&(await u.put(t),b=!0,y.setState({remember:!0}))},async leftKeychain(){let e=await u.get();e&&(await l.put(v,e),await u.put(null))},setRemember:e=>y.setState({remember:e}),async connect(e){y.setState({failure:null});let t=o.store.getState().agents.map(e=>e.id).filter(e=>e!==i),n=await S.pair(e,t);n.ok?(S.connect(n.token),await x(y.getState().remember?n.token:null).catch(()=>y.setState({remember:!1}))):y.setState({failure:n.why})},async disconnect(){S.disconnect(),await x(null).catch(()=>{}),y.setState({remember:!1})},async addAgent(e){let t=await S.addAgent(e);return t?(await o.add(e,t.id),{url:m(p),token:t.token}):null},async removeAgent(e){await o.remove(e),await S.removeAgent(e)}},D=`<section class="agents" aria-label="Agents">
  <h2 class="agents-title">Agents</h2>
  <p class="agents-intro">
    An AI agent outside this app can work on the open document, if you let it.
    Each agent has its own permission for each document.
  </p>
  <ul class="agents-list"></ul>
  <p class="agents-note"></p>
  <div class="bridge" role="group" aria-label="Agents on this computer">
    <h3 class="bridge-title">Agents on this computer</h3>
    <p class="bridge-status" role="status"></p>
    <form class="bridge-pair">
      <p class="agents-intro">
        Claude Code, Codex and other agents reach this app through a small
        program, the bridge. It needs Node 20 or later.
      </p>
      <ol class="bridge-steps">
        <li>
          <a class="bridge-get" download="latex-emulator-bridge.mjs" href=""
            >Get the bridge</a
          >
        </li>
        <li>
          In a terminal, in the folder you saved it to:
          <code>node latex-emulator-bridge.mjs</code>
        </li>
        <li>
          <label>
            Enter the code it shows
            <input
              class="bridge-code"
              required
              autocomplete="off"
              inputmode="numeric"
              pattern="\\s*[0-9]{3}\\s*[0-9]{3}\\s*"
              title="Six digits"
            />
          </label>
        </li>
      </ol>
      <label class="bridge-remember">
        <input type="checkbox" class="bridge-remember-input" />
        <span class="bridge-remember-text">Remember this connection</span>
      </label>
      <button type="submit" class="agents-button">Connect</button>
    </form>
    <form class="bridge-add">
      <label>
        Name of the new agent
        <input class="bridge-name" required maxlength="60" />
      </label>
      <button type="submit" class="agents-button">Add an agent</button>
    </form>
    <div class="bridge-new" hidden>
      <p class="agents-intro">
        For Claude Code, run this in a terminal. It is shown only once, and
        whoever has it can act as this agent.
      </p>
      <pre class="bridge-command" tabindex="0"></pre>
      <button type="button" class="agents-button bridge-copy">Copy</button>
      <p class="agents-intro">
        Other agents: add an MCP server over HTTP with the same address and
        Authorization header. Then choose what it may do, above.
      </p>
    </div>
    <button type="button" class="agents-button bridge-disconnect">
      Disconnect
    </button>
  </div>
  <details class="agents-log">
    <summary class="agents-log-title"></summary>
    <ol class="agents-calls"></ol>
    <button type="button" class="agents-button agents-clear">
      Clear the log
    </button>
  </details>
  <template class="agent-template">
    <li class="agent">
      <label class="agent-choice">
        <span class="agent-name"></span>
        <select class="agent-access">
          <option value="none">No access</option>
          <option value="read">Read</option>
          <option value="propose">Read, comment and propose edits</option>
          <option value="edit">Read and edit, also in Zotero</option>
        </select>
      </label>
      <button type="button" class="agents-button agent-remove">Remove</button>
    </li>
  </template>
  <template class="call-template">
    <li class="call">
      <p class="call-line">
        <span class="call-command"></span>
        <span class="call-who"></span>
      </p>
      <p class="call-intent"></p>
      <p class="call-args"></p>
      <p class="call-outcome"></p>
    </li>
  </template>
</section>
`,O=`/* What outside agents may do, and what they did (ADR 0054). */
:host {
  display: block;
}

:host .agents {
  padding: 0 0.75rem 0.75rem;
  font-size: 0.8rem;
}

:host .bridge-title {
  margin: 0.75rem 0 0.25rem;
  font-weight: 600;
}

:host .bridge-status {
  margin: 0 0 0.375rem;
}

:host .bridge-status:empty,
:host .bridge [hidden],
:host .agent [hidden] {
  display: none;
}

:host .bridge form,
:host .bridge form label:not(.bridge-remember) {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.25rem;
}

:host .bridge form,
:host .bridge-new {
  margin-bottom: 0.5rem;
}

:host .bridge-steps {
  margin: 0;
  padding-left: 1.25rem;
  list-style: decimal;
  line-height: 1.5;
}

:host .bridge-get {
  color: var(--boba-accent);
  text-decoration: underline;
}

:host .bridge-command {
  margin: 0 0 0.375rem;
  padding: 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  font-family: ui-monospace, monospace;
  font-size: 0.7rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: all;
}

:host .bridge-steps code {
  font-family: ui-monospace, monospace;
}

:host .bridge-copy {
  margin-bottom: 0.375rem;
}

:host .agent-remove {
  margin-top: 0.25rem;
}

:host .agents-title {
  margin: 0.5rem 0 0.25rem;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--boba-text-muted);
}

:host .agents-intro,
:host .agents-note {
  margin: 0 0 0.5rem;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .agents-list,
:host .agents-calls {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .agent {
  margin: 0 0 0.5rem;
}

:host .agent-choice {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

:host .agent-name {
  font-weight: 600;
  overflow-wrap: anywhere;
}

:host .agent-access,
:host .agents-button,
:host .bridge-code,
:host .bridge-name {
  font: inherit;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  min-width: 0;
}

:host .agents-button {
  font-size: 0.75rem;
  cursor: pointer;
}

:host .agent-access:focus-visible,
:host .agents-button:focus-visible,
:host .bridge :is(input, a, pre):focus-visible,
:host .agents-log-title:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .agents-log-title {
  margin-bottom: 0.375rem;
  cursor: pointer;
}

:host .agents-calls {
  max-height: 20rem;
  margin-bottom: 0.5rem;
  overflow-y: auto;
}

:host .call {
  padding: 0.375rem 0;
  border-top: 1px solid var(--boba-border);
}

:host .call p {
  margin: 0;
  overflow-wrap: anywhere;
  line-height: 1.4;
}

:host .call p:empty {
  display: none;
}

:host .call-command {
  font-weight: 600;
}

:host .call-who,
:host .call-args {
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

agent-access[hidden],
:host .agents-log[hidden] {
  display: none;
}
`,k=e({AgentAccessComponent:()=>N}),A={"not-running":`The bridge didn’t answer. Start it, and allow this site to reach devices on your computer if the browser asks.`,"wrong-code":`That isn’t the code. Check the terminal and try again.`,locked:`Too many wrong codes. Restart the bridge for a new one.`,refused:`The bridge doesn’t accept this site.`};function j({status:e,failure:t}){switch(e.state){case`connected`:return`Connected to the bridge (${e.version}).`;case`connecting`:return`Connecting…`;case`waiting`:return`The bridge isn’t running. Start it again and the app connects by itself.`;default:return t?A[t]:e.state===`forgotten`?`The bridge no longer knows this app. Connect again.`:``}}var M=100,N=class extends n{static tagName=`agent-access`;constructor(){super(D,O)}init(){this.querySelector(`.agents-note`).textContent=a?`This browser lets its agents find these tools on this page (WebMCP).`:`This browser has no agents that can use a page’s tools (WebMCP).`,this.querySelector(`.agents-clear`).addEventListener(`click`,()=>void o.clearLog()),this.wireBridge(),this.render(o.store.getState()),o.store.addEventListener(`change`,(e=>this.render(e.detail)))}wireBridge(){let e=e=>this.querySelector(`.${e}`);e(`bridge-get`).href=t(`bridge/latex-emulator-bridge.mjs`);let n=e(`bridge-code`);e(`bridge-pair`).addEventListener(`submit`,async e=>{e.preventDefault(),await E.connect(n.value),n.value=``});let r=e(`bridge-remember-input`);r.addEventListener(`change`,()=>E.setRemember(r.checked)),e(`bridge-disconnect`).addEventListener(`click`,()=>void E.disconnect());let i=e(`bridge-new`),a=e(`bridge-name`);e(`bridge-add`).addEventListener(`submit`,async t=>{t.preventDefault();let n=await E.addAgent(a.value);n&&(a.value=``,e(`bridge-command`).textContent=`claude mcp add --transport http latex-emulator ${n.url} --header "Authorization: Bearer ${n.token}"`,i.hidden=!1)}),e(`bridge-copy`).addEventListener(`click`,async()=>{await navigator.clipboard.writeText(e(`bridge-command`).textContent??``),e(`bridge-copy`).textContent=`Copied`,setTimeout(()=>e(`bridge-copy`).textContent=`Copy`,2e3)});let o=t=>{let{state:n}=t.status,a=n!==`off`&&n!==`forgotten`;e(`bridge-status`).textContent=j(t),e(`bridge-pair`).hidden=a,e(`bridge-disconnect`).hidden=!a,e(`bridge-add`).hidden=n!==`connected`,a||(i.hidden=!0,e(`bridge-command`).textContent=``),e(`bridge-remember`).hidden=t.how===null,e(`bridge-remember-text`).textContent=t.how===`password-manager`?`Remember this connection in the browser’s password manager`:`Remember this connection on this device (encrypted)`,r.checked=t.remember};o(y.getState()),y.addEventListener(`change`,(e=>o(e.detail)))}render({agents:e,calls:t,documentId:n}){let i=this.querySelector(`.agent-template`),a=this.querySelector(`.agents-list`),s=new Map([...a.children].map(e=>[e.dataset.agent,e]));a.replaceChildren(...e.map(e=>{let t=s.get(e.id);if(!t){t=i.content.firstElementChild.cloneNode(!0),t.dataset.agent=e.id;let n=t.querySelector(`select`);n.addEventListener(`change`,()=>void o.allow(e.id,n.value)),t.querySelector(`.agent-remove`).addEventListener(`click`,()=>void E.removeAgent(e.id))}let r=t.querySelector(`.agent-remove`);e.id===`browser`&&r?.remove(),r?.setAttribute(`aria-label`,`Remove ${e.name}`),t.querySelector(`.agent-name`).textContent=e.name;let a=t.querySelector(`select`);return a.value=n&&e.access[n]||`none`,a.disabled=!n,t}));let c=this.querySelector(`.agents-log`);c.hidden=!t.length,c.querySelector(`.agents-log-title`).textContent=`${t.length} ${t.length===1?`call`:`calls`} on this document`;let l=this.querySelector(`.call-template`);c.querySelector(`.agents-calls`).replaceChildren(...t.slice(0,M).map(e=>{let t=l.content.firstElementChild.cloneNode(!0),n=(e,n)=>t.querySelector(`.${e}`).textContent=n;return n(`call-command`,e.command),n(`call-who`,`${e.agent}, ${new Date(e.at).toLocaleString()}`),n(`call-intent`,e.intent),n(`call-args`,r(e)),n(`call-outcome`,e.outcome===`ok`?`Done.`:e.message),t}))}};customElements.get(N.tagName)||customElements.define(N.tagName,N);export{E as n,y as r,k as t};