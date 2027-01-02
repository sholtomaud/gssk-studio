import{t as e}from"./base-component-C_QmhJ9v.js";import{a as t,f as n,i as r,n as i,r as a,s as o}from"./palette-service-TwdzA0bF.js";import{a as s}from"./ui-commands-CFgsFN1d.js";import{t as c}from"./menu-keys-CCoQnhWr.js";import{t as l}from"./command-list-D_mE_-1s.js";var u=`<dialog class="commands" aria-label="Commands">
  <input
    class="commands-query"
    type="text"
    role="combobox"
    aria-label="Find a command"
    aria-autocomplete="list"
    aria-expanded="true"
    aria-controls="commands-list"
    placeholder="Find a command, a panel or a setting…"
    autocomplete="off"
    spellcheck="false"
  />
  <ul
    class="commands-list"
    id="commands-list"
    role="listbox"
    aria-label="Commands"
  ></ul>
  <p class="commands-none" role="status"></p>
</dialog>
<p class="commands-said" role="status"></p>
<template class="commands-recent-template">
  <li class="commands-recent" role="group" aria-label="Recently used">
    <span class="commands-heading" aria-hidden="true">Recently used</span>
    <ul role="presentation"></ul>
  </li>
</template>
<template class="command-template">
  <li class="command" role="option" aria-selected="false">
    <span class="command-title"></span>
    <span class="command-group"></span>
    <kbd class="command-keys"></kbd>
  </li>
</template>
`,d=class extends e{static tagName=`command-list`;commands=[];shown=[];chosen=0;constructor(){super(u,l)}init(){let e=this.querySelector(`dialog`),t=this.querySelector(`.commands-query`),n=this.querySelector(`.commands-list`),a=this.querySelector(`.commands-said`),s=0;r.addEventListener(`change`,()=>{let n=r.getState();n.open&&!e.open?(this.commands=i(),t.value=``,this.draw(``),e.showModal(),t.focus()):!n.open&&e.open&&e.close(),a.textContent!==n.said&&(a.textContent=n.said,clearTimeout(s),n.said&&(s=window.setTimeout(()=>r.setState({said:``}),n.saidFor)))}),e.addEventListener(`close`,()=>r.setState({open:!1})),e.addEventListener(`pointerdown`,t=>{t.target===e&&e.close()});let l=t=>{t&&(e.close(),r.setState({open:!1}),o(t.id))};t.addEventListener(`input`,()=>this.draw(t.value)),t.addEventListener(`keydown`,e=>{if(e.key===`Enter`&&!e.isComposing){e.preventDefault(),l(this.shown[this.chosen]);return}if(e.key!==`ArrowDown`&&e.key!==`ArrowUp`)return;let t=c(this.chosen,this.shown.length,e.key);e.preventDefault(),this.shown.length&&this.choose(t)}),n.addEventListener(`pointerdown`,e=>e.preventDefault()),n.addEventListener(`click`,e=>{let t=e.target.closest(`.command`);t&&l(this.shown[this.rows().indexOf(t)])})}rows=()=>[...this.querySelectorAll(`.command`)];draw(e){let r=e=>this.querySelector(e).content.firstElementChild.cloneNode(!0),{recent:i,rest:o}=n(s(this.commands,e),e.trim()?[]:t());this.shown=[...i,...o];let c=this.shown.map((e,t)=>{let n=r(`.command-template`);return n.id=`command-${t}`,n.querySelector(`.command-title`).textContent=e.title,n.querySelector(`.command-group`).textContent=e.group,n.querySelector(`.command-keys`).textContent=a(e.keys),n}),l=this.querySelector(`.commands-list`);if(l.replaceChildren(...c.slice(i.length)),i.length){let e=r(`.commands-recent-template`);e.querySelector(`ul`).append(...c.slice(0,i.length)),l.prepend(e)}this.querySelector(`.commands-none`).textContent=this.shown.length?``:`No command has all these words.`,this.choose(0)}choose(e){this.chosen=e;let t=this.rows();for(let[n,r]of t.entries())r.setAttribute(`aria-selected`,String(n===e));let n=this.querySelector(`.commands-query`);t[e]?(n.setAttribute(`aria-activedescendant`,t[e].id),e?t[e].scrollIntoView({block:`nearest`}):this.querySelector(`.commands-list`).scrollTop=0):n.removeAttribute(`aria-activedescendant`)}};customElements.get(d.tagName)||customElements.define(d.tagName,d);export{d as CommandListComponent};