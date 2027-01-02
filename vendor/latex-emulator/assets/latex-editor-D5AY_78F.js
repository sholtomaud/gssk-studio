const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./monaco-V-lCRFhC.js","./main-CSlau-Uf.js","./main-CMiFeHrd.css","./positions-BHxJlRKu.js","./ui-commands-RNUQhqZM.js","./roles-DG7xP_YC.js","./mathml-BfSNsi_N.js","./analyze-UZ-3Pi80.js","./cite-context-DUa_5iGY.js","./figures-CYM0B6Mf.js","./escape-D0ZlaCi7.js","./monaco-Cinof4lG.css"])))=>i.map(i=>d[i]);
import{t as e}from"./base-component-C_QmhJ9v.js";import{t}from"./document-store-DQ-ZRPV_.js";import{p as n,t as r}from"./ui-store-qd6atJSf.js";import{r as i}from"./language-service-CPQ5BhSS.js";import{t as a}from"./diagnostics-merge-Cud8stoG.js";import{Bt as o,Lt as s,t as c}from"./workspace-service-DA4U0M3w.js";import{n as l,r as u,t as d}from"./editor-bridge-2sVXTSWz.js";import{i as f,n as p,t as m}from"./assistant-service-DjNyPe-g.js";import{n as h,t as g}from"./inline-service-Dh5L8yVF.js";import{n as _,r as v}from"./comments-service-CEY6blSu.js";import{t as y}from"./margin-view-CLCyiowv.js";import{a as b,i as x,o as S,r as C,t as w}from"./zettels-service-BRtu9614.js";import{n as T,r as E,t as D}from"./review-margin-CrQSM0Ck.js";import{n as O,t as k}from"./escape-D0ZlaCi7.js";import{r as A,t as j}from"./scroll-lock-service-BHB0jPwy.js";import{n as M}from"./main-CSlau-Uf.js";var N=[`section`,`subsection`,`subsubsection`,`paragraph`],P=[`h1`,`h2`,`h3`,`h4`,`h5`,`h6`],F=new Set([...P,`p`,`div`,`ul`,`ol`,`li`,`table`,`pre`,`blockquote`,`hr`,`section`,`article`,`header`,`footer`,`main`,`body`]),I=new Set([`script`,`style`,`head`,`title`,`meta`,`link`,`img`,`svg`,`video`,`audio`,`iframe`,`object`,`template`,`button`,`input`,`select`,`textarea`]),L=(e,t)=>RegExp(`(?:^|;)\\s*${t}\\s*:\\s*([^;]+)`,`i`).exec(e.attrs.style??``)?.[1].trim().toLowerCase(),R=(e,t)=>(e.attrs.class??``).split(/\s+/).includes(t);function z(e){return e.type===`element`?F.has(e.tag)||B(e)||V(e)?!0:e.children.some(z):!1}var B=e=>e.type===`element`&&e.tag===`p`&&((e.attrs.class??``).startsWith(`MsoListParagraph`)||/mso-list:\s*l\d/.test(e.attrs.style??``)),V=e=>e.type===`element`&&(R(e,`katex-display`)||e.tag===`math`&&e.attrs.display===`block`);function H(e){if(e.type!==`element`)return null;if(e.tag===`annotation`&&(e.attrs.encoding??``).toLowerCase()===`application/x-tex`)return U(e).trim();for(let t of e.children){let e=H(t);if(e!==null)return e}return null}function U(e){return e.type===`text`?e.value:e.children.map(U).join(``)}var W={bold:!1,italic:!1,underline:!1,mono:!1};function G(e,t){return e.map(e=>K(e,t)).join(``)}function K(e,t){if(e.type===`text`)return k(e.value.replace(/[ \t\r\n]+/g,` `));if(I.has(e.tag)||e.tag.includes(`:`)||L(e,`mso-list`)===`ignore`||R(e,`katex-html`)||e.attrs[`aria-hidden`]===`true`)return``;if(e.tag===`math`||R(e,`katex`)){let t=H(e);return t===null?k(U(e)):`$${t}$`}if(e.tag===`br`)return`\\\\
`;if(e.tag===`a`){let n=G(e.children,t).trim(),r=e.attrs.href??``;return/^(https?:|mailto:)/i.test(r)?n===k(r)||!n?`\\url{${O(r)}}`:`${n} (\\url{${O(r)}})`:n}let n=L(e,`font-weight`),r=n===void 0?e.tag===`b`||e.tag===`strong`||t.bold:n===`bold`||n===`bolder`||Number(n)>=600,i=L(e,`font-style`),a=i===void 0?e.tag===`i`||e.tag===`em`||e.tag===`cite`||t.italic:i===`italic`||i===`oblique`,o=t.underline||e.tag===`u`||/underline/.test(L(e,`text-decoration`)??``),s=t.mono||[`code`,`tt`,`kbd`,`samp`].includes(e.tag)||/mono|courier|consolas/.test(L(e,`font-family`)??``),c={bold:r,italic:a,underline:o,mono:s},l=G(e.children,c);return l.trim()&&(s&&!t.mono&&(l=`\\texttt{${l}}`),o&&!t.underline&&(l=`\\underline{${l}}`),a&&!t.italic&&(l=`\\emph{${l}}`),r&&!t.bold&&(l=`\\textbf{${l}}`)),l}var q=e=>e.replace(/(\\\\\n)+$/,``).replace(/^[ \t]+|[ \t]+$/gm,``).trim();function J(e,t,n=``){let r=[],i=[],a=()=>{let e=q(G(i,W));e&&r.push(e),i=[]};for(let o=0;o<e.length;o++){let s=e[o];if(!z(s)){if(s.type===`element`&&s.tag===`br`&&!i.length)continue;i.push(s);continue}a();let c=s;if(B(c)){let t=[];for(;o<e.length&&B(e[o]);)t.push(e[o++]);o--;let i=t.some(e=>e.children.some(e=>e.type===`element`&&L(e,`mso-list`)===`ignore`&&/^\s*[\dA-Za-z]+[.)]/.test(U(e))))?`enumerate`:`itemize`;r.push([`${n}\\begin{${i}}`,...t.map(e=>`${n}  \\item ${q(G(e.children,W))}`),`${n}\\end{${i}}`].join(`
`))}else r.push(...Y(c,t,n))}return a(),r}function Y(e,t,n){if(I.has(e.tag)||e.tag===`hr`)return[];if(V(e)){let t=H(e);return t===null?[]:[`\\[\n${t}\n\\]`]}let r=P.indexOf(e.tag);if(r>=0){let n=Math.min(Math.max(r-t.top,0),N.length-1),i=q(G(e.children,{...W,bold:!0}).replace(/\\\\\n/g,` `));return i?[`\\${N[n]}{${i}}`]:[]}if(e.tag===`ul`||e.tag===`ol`){let r=e.tag===`ol`?`enumerate`:`itemize`,i=[`${n}\\begin{${r}}`];for(let r of e.children){if(r.type!==`element`||r.tag!==`li`)continue;let e=J(r.children.filter(e=>e.type!==`element`||e.tag!==`ul`&&e.tag!==`ol`),t).join(` `).replace(/\n\n/g,` `);i.push(`${n}  \\item ${e}`);for(let e of r.children)e.type===`element`&&(e.tag===`ul`||e.tag===`ol`)&&i.push(...Y(e,t,`${n}  `))}return i.push(`${n}\\end{${r}}`),[i.join(`
`)]}return e.tag===`pre`?[`\\begin{verbatim}\n${U(e).replace(/\n$/,``)}\n\\end{verbatim}`]:e.tag===`blockquote`?[`\\begin{quote}\n${J(e.children,t).join(`

`)}\n\\end{quote}`]:e.tag===`table`?[X(e)]:J(e.children,t,n)}function X(e){let t=[],n=e=>{e.type===`element`&&(e.tag===`tr`?t.push(e):e.children.forEach(n))};e.children.forEach(n);let r=e=>e.children.filter(e=>e.type===`element`&&(e.tag===`td`||e.tag===`th`)),i=e=>Math.max(1,Number(e.attrs.colspan)||1),a=Math.max(1,...t.map(e=>r(e).reduce((e,t)=>e+i(t),0))),o=[`\\begin{tabular}{${`l`.repeat(a)}}`,`\\hline`];return t.forEach((e,t)=>{let n=r(e).map(e=>{let t=q(G(e.children,W)).replace(/\\\\\n/g,` `);return i(e)>1?`\\multicolumn{${i(e)}}{l}{${t}}`:t});o.push(`${n.join(` & `)} \\\\`),t===0&&r(e).every(e=>e.tag===`th`)&&o.push(`\\hline`)}),o.push(`\\hline`,`\\end{tabular}`),o.join(`
`)}function Z(e){if(e.type!==`element`)return P.length;let t=P.indexOf(e.tag);return Math.min(t>=0?t:P.length,...e.children.map(Z))}function ee(e){let t={top:Z(e)};return J([e],t).join(`

`)}function te(e){return/urn:schemas-microsoft-com:office|class="?Mso/i.test(e)?`Word`:/docs-internal-guid/.test(e)?`Google Docs`:`the copied page`}var ne=/\\(documentclass|usepackage|section|subsection|chapter|item\b|begin\{)/;function re(e){if(e.types.includes(`vscode-editor-data`))return null;if(b(e.text))return{latex:S(e.text),from:`Markdown`};if(!e.tree||!e.html||ne.test(e.text))return null;let t=ee(e.tree);return!t||t===e.text.trim()?null:{latex:t,from:te(e.html)}}function ie(e){return Q(new DOMParser().parseFromString(e,`text/html`).body)??{type:`text`,value:``}}function Q(e){if(e.nodeType===Node.TEXT_NODE)return{type:`text`,value:e.nodeValue??``};if(e.nodeType!==Node.ELEMENT_NODE)return null;let t=e,n={};for(let e of Array.from(t.attributes))n[e.name]=e.value;return{type:`element`,tag:t.nodeName.toLowerCase(),attrs:n,children:Array.from(t.childNodes).map(Q).filter(e=>e!==null)}}var ae=`<div class="host" data-loading="true"></div>
<review-margin data-place="editor" hidden></review-margin>
<p class="paste-notice" role="status" hidden></p>
`,oe=`:host {
  display: flex;
  min-height: 0;
  position: relative;
}

/* After a paste was converted to LaTeX (ADR 0030). */
:host .paste-notice {
  position: absolute;
  right: 1rem;
  bottom: 1rem;
  z-index: 10;
  max-width: 22rem;
  margin: 0;
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.8rem;
  color: var(--boba-text, #111);
  background: var(--boba-surface, #fff);
  border: 1px solid var(--boba-border, #d4d4d8);
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.15);
}

:host .host {
  flex: 1;
  min-width: 0;
  min-height: 0;
  /* Monaco measures its container; keep it a real box. */
  position: relative;
  overflow: hidden;
}

/* Tracked changes (ADR 0035): new text underlined, old text struck through,
   in a colour for each author. */
:host .latex-inserted,
:host .latex-deleted,
:host .latex-change-gutter {
  --change: 13 148 136;
}

:host .latex-change-assistant {
  --change: 124 58 237;
}

:host .latex-inserted {
  background: rgb(var(--change) / 0.12);
  border-bottom: 2px solid rgb(var(--change));
}

:host .latex-deleted {
  color: rgb(185 28 28);
  text-decoration: line-through;
  opacity: 0.8;
}

:host .latex-change-focused {
  background: rgb(var(--change) / 0.28);
}

:host .latex-change-gutter {
  margin-left: 6px;
  width: 3px !important;
  background: rgb(var(--change));
}

@media (prefers-color-scheme: dark) {
  :host .latex-deleted {
    color: rgb(252 165 165);
  }
}

/* Comment threads (ADR 0025): their own colour, apart from the error,
   warning and spelling squiggles. Monaco is in the light DOM, so these
   reach its decorations. */
:host .latex-comment {
  background: rgb(245 158 11 / 0.18);
  border-bottom: 2px solid rgb(217 119 6 / 0.8);
}

:host .latex-comment-focused {
  background: rgb(245 158 11 / 0.35);
}

:host .latex-comment-gutter {
  margin-left: 3px;
  width: 3px !important;
  background: rgb(217 119 6);
}
`,$=class extends e{static tagName=`latex-editor`;editor=null;constructor(){super(ae,oe)}get value(){return this.editor?.getValue()??t.getState().source}async init(){let e=this.querySelector(`.host`),b=T(`editor`),{createLatexEditor:x}=await M(async()=>{let{createLatexEditor:e}=await import(`./monaco-V-lCRFhC.js`);return{createLatexEditor:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11]),import.meta.url);this.editor=x(e,t.getState().source,e=>t.setState({source:e}),c,{figures:()=>n.getState().figures,onSelection:e=>l.setState({selection:e}),onAskAboutSelection:m,onEdits:(e,{replaced:t,...n})=>{let r=this.editor?.getValue()??``,i=e.map(e=>({offset:e.start,removed:e.end-e.start,inserted:e.text.length}));t?(_.sourceReplaced(r),o.sourceReplaced(r,n.version),s.sourceReplaced(r,n.version),queueMicrotask(()=>f.relocate())):(_.applyEdits(i,r),f.applyEdits(i),o.applyEdits(e,r,n),s.applyEdits(e,r,n,{suggested:g,offered:()=>p.offered()}))},onLayout:()=>{b.relayout(),A.changed()},onScroll:e=>{b.scrolledTo(e),A.scrolled(`editor`)},onAddComment:e=>{_.startComment(e),E()||r.setState({explorerOpen:!0,sideView:`comments`})},suggestInline:(e,t,n)=>h.suggest(e,t,n),onSuggestionDismissed:()=>h.dismiss(),convertPaste:e=>this.convertPaste(e),onCaret:e=>{d.setState({offset:e}),o.caretAt(e);let t=_.store.getState().threads.find(t=>y(t)&&t.anchor.start<=e&&e<=t.anchor.end);t&&t.id!==_.store.getState().focus&&_.focus(t.id)}});let S=({threads:e,focus:t})=>this.editor?.setComments(e.filter(y).map(e=>({start:e.anchor.start,end:e.anchor.end,focused:e.id===t,hover:e.messages.map(e=>`${v(e)}: ${e.text}`).join(`
`)})));S(_.store.getState()),_.store.addEventListener(`change`,(e=>S(e.detail))),o.sourceReplaced(this.editor.getValue(),this.editor.version()),s.sourceReplaced(this.editor.getValue(),this.editor.version()),D(`editor`,this.editor,this),j(this.editor,e);let C=e=>{this.editor?.getValue()===e.source&&this.editor.setChanges(e.changes.map(t=>({start:t.start,end:t.end,old:t.old,author:t.author,focused:t.group===e.focus,hover:`${v(t)} changed this.${t.note?`\n${t.note}`:``}${t.old?`\nIt was: ${t.old}`:``}`})))};C(o.store.getState()),o.store.addEventListener(`change`,(e=>C(e.detail))),u.addEventListener(`edits`,(e=>{this.editor?.edit(e.detail)&&e.preventDefault()})),u.addEventListener(`reveal`,(e=>this.editor?.reveal(e.detail))),u.addEventListener(`focus`,()=>this.editor?.focus()),u.addEventListener(`action`,(e=>this.editor?.run(e.detail))),u.addEventListener(`insert`,(e=>{let{editor:t}=this;if(!t||r.getState().readOnly)return;let{text:n,by:i}=e.detail;s.record({by:i,via:`insert`},()=>{o.store.getState().tracking?o.edit({...t.selection(),text:n,author:`assistant`,role:`chat`}):t.insert(n)})})),u.addEventListener(`edit`,(e=>{let{editor:t}=this;!r.getState().readOnly&&t&&s.record({by:e.detail.by,via:`edit`},()=>{o.store.getState().tracking?o.edit(e.detail)&&e.preventDefault():(t.replace(e.detail),e.preventDefault())})})),this.takeZettels(e),e.removeAttribute(`data-loading`);let w=({readOnly:e})=>this.editor?.setReadOnly(e);w(r.getState()),r.addEventListener(`change`,(e=>w(e.detail))),t.addEventListener(`change`,(e=>{let{source:t}=e.detail;this.editor&&this.editor.getValue()!==t&&this.editor.setValue(t)}));let O=e=>{if(!this.editor)return;let t=this.editor.getValue(),n=a(e,t);n&&this.editor.setDiagnostics(t,n)};O(i.getState()),i.addEventListener(`change`,(e=>O(e.detail)))}takeZettels(e){let t=e=>e.dataTransfer?.types.includes(w),n={capture:!0};e.addEventListener(`dragover`,e=>{t(e)&&(e.preventDefault(),e.stopPropagation(),e.dataTransfer.dropEffect=`copy`)},n),e.addEventListener(`drop`,e=>{if(!t(e))return;e.preventDefault(),e.stopPropagation();let n=e.dataTransfer.getData(w),r=x.store.getState().zettels.find(e=>e.key===n),i=this.editor?.offsetAt(e.clientX,e.clientY);r&&C(r,i??this.value.length).then(e=>e&&this.notice(e))},n)}noticeTimer=0;notice(e){let t=this.querySelector(`.paste-notice`);t.textContent=e,t.hidden=!1,clearTimeout(this.noticeTimer),this.noticeTimer=window.setTimeout(()=>t.hidden=!0,8e3)}convertPaste(e){let t=e.getData(`text/html`),n=re({types:Array.from(e.types),text:e.getData(`text/plain`),...t?{html:t,tree:ie(t)}:{}});return n?(this.notice(`Pasted from ${n.from} as LaTeX. Undo (Ctrl/⌘+Z) to get the plain text instead.`),n.latex):null}};customElements.get($.tagName)||customElements.define($.tagName,$);export{$ as LatexEditorComponent};