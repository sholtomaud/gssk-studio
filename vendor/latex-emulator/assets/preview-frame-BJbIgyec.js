const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./tree-diff-CZ3-au_c.js","./rolldown-runtime-DK3Fl9T5.js","./diff-Dni6JPYY.js","./render-document-BWXAP7TL.js","./main-BKoWjywJ.js","./main-ByMC8xmN.css","./svg-to-png-CwQSIfI3.js","./mathml-BfSNsi_N.js","./names-CoosIzBO.js","./typeset-text-BZbgWhzJ.js"])))=>i.map(i=>d[i]);
import{b as e,l as t,o as n,s as r,t as i}from"./render-document-BWXAP7TL.js";import{d as a,p as o}from"./mathml-BfSNsi_N.js";import{n as s}from"./typeset-text-BZbgWhzJ.js";import{u as c}from"./versions-BojlVCmy.js";import{a as l,c as u,l as d,o as f,s as p}from"./zoom-Dtap6md7.js";import{n as m,t as h}from"./lst-languages-DdNdXWMs.js";import{i as g}from"./semantics-S7rYURwU.js";import{c as _}from"./main-BKoWjywJ.js";var v=.806,y=.194,b=.430555,x=[{file:`latinmodern-math`,family:`Latin Modern Math`,weight:400,style:`normal`},{file:`lmroman10-regular`,family:`LM Roman 10`,weight:400,style:`normal`,tie:333},{file:`lmroman10-italic`,family:`LM Roman 10`,weight:400,style:`italic`,tie:358},{file:`lmroman10-bold`,family:`LM Roman 10`,weight:700,style:`normal`,tie:383},{file:`lmroman10-bolditalic`,family:`LM Roman 10`,weight:700,style:`italic`,tie:414},{file:`lmroman9-regular`,family:`LM Roman 9`,weight:400,style:`normal`,tie:343},{file:`lmroman9-italic`,family:`LM Roman 9`,weight:400,style:`italic`,tie:367},{file:`lmroman9-bold`,family:`LM Roman 9`,weight:700,style:`normal`,tie:394},{file:`lmroman12-regular`,family:`LM Roman 12`,weight:400,style:`normal`,tie:326},{file:`lmroman12-italic`,family:`LM Roman 12`,weight:400,style:`italic`,tie:350},{file:`lmroman12-bold`,family:`LM Roman 12`,weight:700,style:`normal`,tie:375},{file:`lmroman17-regular`,family:`LM Roman 17`,weight:400,style:`normal`,tie:302},{file:`lmromancaps10-regular`,family:`LM Roman Caps 10`,weight:400,style:`normal`,tie:378},{file:`lmromanslant10-regular`,family:`LM Roman Slanted 10`,weight:400,style:`normal`,tie:333},{file:`lmmono10-regular`,family:`LM Mono 10`,weight:400,style:`normal`},{file:`lmmono10-italic`,family:`LM Mono 10`,weight:400,style:`italic`},{file:`lmsans10-regular`,family:`LM Sans 10`,weight:400,style:`normal`,tie:333},{file:`lmsans10-bold`,family:`LM Sans 10`,weight:700,style:`normal`,tie:367}],ee=[`regular`,`italic`,`bold`,`bolditalic`].map(e=>({file:`termes-${e}`,family:`Termes`,weight:e.startsWith(`bold`)?700:400,style:e.endsWith(`italic`)?`italic`:`normal`,tie:250}));x.push(...ee,{file:`termescaps-regular`,family:`Termes Caps`,weight:400,style:`normal`,tie:250}),x.push(...[`regular`,`italic`,`bold`,`bolditalic`].map(e=>({file:`libertine-${e}`,family:`Libertine`,weight:e.startsWith(`bold`)?700:400,style:e.endsWith(`italic`)?`italic`:`normal`})),...[`regular`,`italic`,`bold`].map(e=>({file:`biolinum-${e}`,family:`Biolinum`,weight:e===`bold`?700:400,style:e===`italic`?`italic`:`normal`})),{file:`inconsolata-regular`,family:`Inconsolata`,weight:400,style:`normal`},{file:`libertinus-math`,family:`Libertinus Math`,weight:400,style:`normal`});function te(e){let t=(e,t,n,r)=>`@font-face { font-family: '${e.family}'; font-weight: ${e.weight}; font-style: ${e.style}; font-display: block; ascent-override: ${S(v)}; descent-override: ${S(y)}; line-gap-override: 0%; ${t}src: url(${JSON.stringify(n)}) format('${r}'); }`;return x.filter(t=>e[t.file]).flatMap(n=>{let r=n.tie&&e[`tie-${n.tie}`];return r?[t(n,``,e[n.file],`woff2`),t(n,`unicode-range: U+00A0; `,r,`truetype`)]:[t(n,``,e[n.file],`woff2`)]}).join(`
`)}var S=e=>`${Math.round(e*1e3)/10}%`,C=e=>`${w(o(e))}pt`,w=e=>Math.round(e*1e4)/1e4,ne={10:10,11:11,12:12};function T(e){let t=E(e),n=b*t.fontSize,r=t.em,{list:i}=t,o=Object.keys(t.sizes).map(e=>`  --fs-${e}: ${C(t.sizes[e].fontSize)};\n  --lh-${e}: ${C(t.sizes[e].baselineskip)};`).join(`
`),s=t.paperWidth-t.textLeft-t.textWidth,c=t.paperHeight-t.textTop-t.textHeight,l=(t.baselineskip-t.fontSize)/2+v*t.fontSize,u=[`  --pt: ${C(1)};`,`  --paper-width: ${C(t.paperWidth)};`,`  --paper-height: ${C(t.paperHeight)};`,`  --text-left: ${C(t.textLeft)};`,`  --text-top: ${C(t.textTop)};`,`  --text-width: ${C(t.textWidth)};`,`  --text-height: ${C(t.textHeight)};`,...t.columnSep===void 0?[]:[`  --columnsep: ${C(t.columnSep)};`,`  --columnwidth: ${C(a(t))};`,`  --topskip: ${C(t.topskip)};`],`  --fs: ${C(t.fontSize)};`,`  --lh: ${C(t.baselineskip)};`,`  --parindent: ${C(t.parindent)};`,`  --first-line-offset: ${C(t.columnSep===void 0?t.topskip-t.baselineskip:0)};`,o,`  --rm-family: '${t.family??(t.options.size===12?`LM Roman 12`:`LM Roman 10`)}';`,`  --section-before: ${C(3.5*n)};`,`  --section-after: ${C(2.3*n)};`,`  --subsection-before: ${C(3.25*n)};`,`  --subsection-after: ${C(1.5*n)};`,`  --title-before: ${C(2*r+t.baselineskip)};`,`  --author-before: ${C(1.5*r)};`,`  --date-before: ${C(1*r)};`,`  --title-after: ${C(i.topsep+i.partopsep+1.5*r)};`,`  --topsep: ${C(i.topsep)};`,`  --partopsep: ${C(i.partopsep)};`,`  --parsep: ${C(i.parsep)};`,`  --itemsep: ${C(i.itemsep)};`,`  --labelsep: ${C(i.labelsep)};`,`  --leftmargin-1: ${C(i.leftmargini)};`,`  --leftmargin-2: ${C(2.2*r)};`,`  --leftmargin-3: ${C(1.87*r)};`,`  --leftmargin-4: ${C(1.7*r)};`,`  --displayskip: ${C(ne[t.options.size])};`,`  --intextsep: ${C(t.options.size===12?14:12)};`,`  --quad-bf: ${t.options.size===12?1.125:1.15};`,`  --quad-it: ${t.options.size===12?1:1.0222};`,`  --abovecaptionskip: ${C(10)};`,`  --smallskip: ${C(3)};`,`  --medskip: ${C(6)};`,`  --tabcolsep: ${C(6)};`,`  --arrayrulewidth: ${C(.4)};`,`  --ruled-top: ${C(.8)};`,`  --ruled-kern: ${C(2)};`,`  --hrule: ${C(.4)};`,`  --lineskip: ${C(1)};`,`  --doublerulesep: ${C(2)};`,`  --jot: ${C(3)};`,`  --footnotesep: ${C(t.footnotesep)};`,`  --em-normal: ${C(r)};`].join(`
`),d=t.folio===!1?``:`  @bottom-center {
    content: counter(page);
    vertical-align: top;
    padding-top: ${C(t.footskip-l)};
    font-family: var(--rm-family), serif;
    font-size: ${C(t.fontSize)};
    line-height: ${C(t.baselineskip)};
  }
`;return`:root {\n${u}\n}
@page {
  size: ${C(t.paperWidth)} ${C(t.paperHeight)};
  margin: ${C(t.textTop)} ${C(s)} ${C(c)} ${C(t.textLeft)};
${d}}`}function E(e){let t=e.baselineskip>=1.5*e.fontSize;if(e.columnSep===void 0&&!t)return e;let n=t?e.baselineskip-e.topskip:0,r=(e.baselineskip-e.fontSize)/2+y*e.fontSize+.3;return{...e,topskip:e.topskip+n,textTop:e.textTop-n,headsep:e.headsep-n,textHeight:e.textHeight+n+r,footskip:e.footskip-r}}var re=[`8pt 'LM Mono 10'`,`72pt 'LM Roman 17'`],D=e=>`"${e.replace(/\\/g,`\\\\`).replace(/"/g,`\\"`).replace(/\n/g,`\\A `)}"`;function O(e,t){let{fontSize:n,baselineskip:r}=t.sizes.footnotesize,i=(r-n)/2+v*n,a=(e,a)=>`
    content: ${D(e)};
    vertical-align: top;
    padding-top: ${C(t.footskip-i)};
    font-family: ${a};
    font-size: ${C(n)};
    line-height: ${C(r)};
    white-space: pre;`,l=e.doi?`\nhttps://doi.org/${e.doi}`:``,u=e.timestampedAt?`\nTimestamped ${new Date(e.timestampedAt).toISOString().slice(0,16).replace(`T`,` `)} UTC`:``,d=`${c(e.label)} · v${e.version} · ${s(new Date(e.date))}${l}`,f=`SHA-256 ${e.sha256.slice(0,16)}${u}`,p=c(e.label).toUpperCase(),m=o(t.textWidth)*Math.SQRT2,h=Math.min(72,.8*m/(.75*p.length));return`${c(e.label)===`Published`?``:`@media print {
  body::after {
    content: ${D(p)};
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transform: rotate(-45deg);
    font-family: 'LM Roman 17', var(--rm-family), serif;
    font-size: ${h.toFixed(2)}pt;
    line-height: 1;
    letter-spacing: 0.05em;
    white-space: nowrap;
    color: rgb(0 0 0 / 0.15);
    pointer-events: none;
    user-select: none;
  }
}
`}@page {
  @bottom-left {${a(d,`var(--rm-family), serif`)}
    text-align: left;
  }
  @bottom-right {${a(f,`'LM Mono 10', monospace`)}
    text-align: right;
  }
}`}function k(e,t){let{fontSize:n,baselineskip:r}=t.sizes.footnotesize,i=(r-n)/2+v*n,a=e=>`
    content: ${D(e)};
    vertical-align: top;
    padding-top: ${C(t.footskip-i)};
    font-family: 'LM Roman 10', serif; /* \footnotesize: the 10pt design */
    font-style: italic;
    font-size: ${C(n)};
    line-height: ${C(r)};
    white-space: nowrap;`;return`@page :first {
  @bottom-center {
    content: none;
  }
  @bottom-left {${a(e.left)}
    text-align: left;
  }
  @bottom-right {${a(e.right)}
    text-align: right;
  }
}`}var A=new Set(`article.header.section.div.p.span.em.u.sup.hr.br.h2.h3.h4.h5.ul.ol.li.blockquote.pre.code.table.tbody.tr.td.img`.split(`.`)),j=new Set([`class`,`data-env`,`colspan`,`alt`,`role`,`aria-level`,`aria-label`,`aria-hidden`,`data-label`,`data-name`]),M=/^(?:(width|height|margin-left|margin-right|margin-top|--lst-numbersep|--lst-framesep|--lst-framerule|--alg-h|--alg-d|--cap-h|--cap-d): -?\d+(\.\d+)?(pt|em)|--alg-depth: \d+)$/,N=e=>e.split(`; `).every(e=>M.test(e)),P=/^blob:/,F=`http://www.w3.org/1998/Math/MathML`,I=new Set([`math`,`mrow`,`mi`,`mn`,`mo`,`mtext`,`mspace`,`msup`,`msub`,`msubsup`,`munder`,`mover`,`munderover`,`mfrac`,`msqrt`,`mroot`,`mstyle`,`mtable`,`mtr`,`mtd`,`merror`]),L=new Set([`class`,`display`,`displaystyle`,`mathvariant`,`stretchy`,`form`,`fence`,`movablelimits`,`accent`,`accentunder`,`width`,`linethickness`,`minsize`,`maxsize`,`columnalign`,`data-label`]);function R(e,t,n){let r=z(e,t,n);return typeof e!=`string`&&(e.range||e.runs)&&n?.(e,r),r}function z(e,t,n){if(typeof e==`string`)return t.createTextNode(e);if(e.tag===`#text`)return t.createTextNode(e.children.join(``));if(I.has(e.tag)){let r=t.createElementNS(F,e.tag);for(let[t,n]of Object.entries(e.attrs))L.has(t)&&r.setAttribute(t,n);for(let i of e.children)r.appendChild(R(i,t,n));return r}if(!A.has(e.tag))return t.createTextNode(``);let r=t.createElement(e.tag);for(let[t,n]of Object.entries(e.attrs))(j.has(t)||t===`style`&&N(n)||t===`src`&&e.tag===`img`&&P.test(n))&&r.setAttribute(t,n);for(let i of e.children)r.appendChild(R(i,t,n));return r}var B=e=>`${Math.round(o(e)*1e4)/1e4}pt`;function V(e,t){let n=e=>{let{fontSize:n,baselineskip:r}=t.sizes[e.size],i=(r-n)/2+v*n,a=t.headsep-(r-i),o=e.rule?`vertical-align: bottom; padding-bottom: 1pt; border-bottom: 1pt solid; margin-bottom: ${B(a-2)};`:e.baseline===`head`?`vertical-align: bottom; padding-bottom: ${B(a)};`:`vertical-align: top; padding-top: ${B(t.footskip-i)};`,s=[...e.text?[D(e.text)]:[],...e.folio?[`counter(page)`]:[]];return`  @${e.slot} {
    content: ${s.join(` `)||`""`};
    ${o}
    font-family: ${e.sans?`'Biolinum', sans-serif`:`var(--rm-family), serif`};${e.italic?`
    font-style: italic;`:``}${e.bold?`
    font-weight: bold;`:``}
    font-size: ${B(n)};
    line-height: ${B(r)};
    white-space: nowrap;${e.width===void 0?``:`\n    width: ${B(e.width)};`}
    text-align: ${e.align??e.slot.replace(/^(top|bottom)-/,``)};
  }`},r=[];for(let t of[`all`,`left`,`right`,`first`]){let i=e.filter(e=>e.on===t).map(n);if(t===`first`)for(let t of new Set(e.filter(e=>e.on!==`first`).map(e=>e.slot)))e.some(e=>e.on===`first`&&e.slot===t)||i.push(`  @${t} {\n    content: none;\n  }`);i.length&&r.push(`@page${t===`all`?``:` :${t}`} {\n${i.join(`
`)}\n}`)}return r.join(`
`)}var H=`/*
 * Comments and tracked changes on the page (ADR 0043). For the screen only,
 * and nothing here takes up space, so the text breaks where the PDF's does.
 */
.page-carets {
  display: none;
}

@media screen {
  ::highlight(comment) {
    background-color: rgb(253 230 138 / 0.6);
  }

  ::highlight(comment-focused) {
    background-color: rgb(251 191 36 / 0.75);
  }

  ::highlight(inserted) {
    color: rgb(15 118 110);
    text-decoration: underline 1.5px;
  }

  ::highlight(inserted-focused) {
    color: rgb(15 118 110);
    background-color: rgb(153 246 228 / 0.7);
    text-decoration: underline 1.5px;
  }

  .latex-document [data-mark^='comment'] {
    background-color: rgb(253 230 138 / 0.6);
  }

  .latex-document [data-mark='comment-focused'] {
    background-color: rgb(251 191 36 / 0.75);
  }

  .latex-document [data-mark^='inserted'] {
    box-shadow: 0 1.5px 0 rgb(15 118 110);
    color: rgb(15 118 110);
  }

  .latex-document [data-mark='inserted-focused'] {
    background-color: rgb(153 246 228 / 0.7);
  }

  .page-carets {
    display: block;
  }

  /* A deletion (or a change to markup): a caret where it was. */
  .page-caret {
    position: absolute;
    width: 9px;
    margin-left: -4.5px;
    cursor: pointer;
  }

  .page-caret::before {
    content: '';
    position: absolute;
    inset: 0 auto 0 calc(50% - 0.75px);
    border-left: 1.5px solid rgb(185 28 28);
  }

  .page-caret::after {
    content: '';
    position: absolute;
    left: calc(50% - 4px);
    top: 100%;
    border: 4px solid transparent;
    border-top: 0;
    border-bottom: 5px solid rgb(185 28 28);
  }

  .page-caret[data-mark^='inserted']::before {
    border-color: rgb(15 118 110);
  }

  .page-caret[data-mark^='inserted']::after {
    border-bottom-color: rgb(15 118 110);
  }

  .page-caret[data-mark$='-focused'] {
    background: rgb(254 202 202 / 0.8);
  }
}
`,U=class{source=``;marks=[];rendered=``;pieces=[];style(e){let t=e.createElement(`style`);return t.textContent=H,t}set(e,t){this.source=e,this.marks=t}start(e){this.rendered=e,this.pieces=[]}drawn=(e,t)=>{let{runs:n,range:r}=e;r?this.pieces.push({...r,node:t}):n?.length&&this.pieces.push({start:Math.min(...n.map(e=>e.start)),end:Math.max(...n.map(e=>e.end)),node:t,runs:n})};show(e){let n=e.ownerDocument,r=n.defaultView;if(!r||this.marks.length&&this.source!==this.rendered)return;for(let t of e.querySelectorAll(`[data-mark]`))t.removeAttribute(`data-mark`);e.querySelector(`.page-carets`)?.remove();let i=r.CSS?.highlights;for(let e of[`comment`,`inserted`])for(let t of[``,`-focused`])i?.delete(`${e}${t}`);let a=new Map,o=[];for(let r of this.marks){let i=`${r.kind}${r.focused?`-focused`:``}`,s=!1;if(r.kind!==`deleted`){for(let e of this.pieces)if(!(e.start>=r.end||e.end<=r.start)){if(!e.runs)e.node.setAttribute(`data-mark`,i),s=!0;else for(let[o,c]of t(e.runs,r.start,r.end)){let t=n.createRange();t.setStart(e.node,o),t.setEnd(e.node,c),a.set(i,[...a.get(i)??[],t]),s=!0}}}if(!s&&r.kind!==`comment`){let t=this.caret(e,r,i);t&&o.push(t)}}if(i&&r.Highlight)for(let[e,t]of a)i.set(e,new r.Highlight(...t));if(o.length){let t=n.createElement(`div`);t.className=`page-carets`,t.append(...o),e.append(t)}}caret(e,t,n){let r=this.box(t.start);if(!r)return null;let i=e.getBoundingClientRect(),a=i.width/e.offsetWidth||1,o=e.ownerDocument.createElement(`span`);return o.className=`page-caret`,o.dataset.mark=n,o.dataset.source=String(t.start),t.title&&(o.title=t.title),o.style.left=`${(r.x-i.left)/a}px`,o.style.top=`${(r.top-i.top)/a}px`,o.style.height=`${(r.bottom-r.top)/a}px`,o}box(e){let n=r(this.pieces,e);if(n===null)return null;let{node:i,runs:a,start:o,end:s}=this.pieces[n];if(!a){let t=i.getBoundingClientRect();return{x:e<=o?t.left:t.right,top:t.top,bottom:t.bottom}}let c=i.ownerDocument.createRange(),l=i.textContent.length,u=e<s?t(a,Math.max(e,o),s)[0]:null,d=u?u[0]:Math.max(0,l-1);c.setStart(i,d),c.setEnd(i,Math.min(l,d+1));let f=c.getClientRects(),p=u?f[f.length-1]:f[0];return p?{x:u?p.left:p.right,top:p.top,bottom:p.bottom}:null}places(e){if(e!==this.rendered||!this.pieces.length)return null;let t=new Set,n=[];for(let{node:r,runs:i,start:a}of this.pieces){let o=e.lastIndexOf(`
`,a-1)+1;if(t.has(o))continue;let s;if(i){let e=r.ownerDocument.createRange();e.setStart(r,0),e.setEnd(r,Math.min(1,r.textContent.length)),s=e.getClientRects()[0]}else s=r.getBoundingClientRect();s?.height&&(t.add(o),n.push({offset:o,top:s.top}))}return n}sourceAt(e,t,r){let i=e.elementFromPoint(t,r),a=i?.closest(`.page-caret`);if(a)return Number(a.dataset.source);let o=this.pieces.find(e=>!e.runs&&e.node.contains(i));if(o)return o.start;let s=e.caretPositionFromPoint?.(t,r),c=s&&this.pieces.find(e=>e.node===s.offsetNode);return c?.runs?n(c.runs,s.offset):null}},W=new URL(`biolinum-bold-Bd37_XjV.woff2`,import.meta.url).href,G=new URL(`biolinum-italic-D1uAQCqC.woff2`,import.meta.url).href,K=new URL(`biolinum-regular-Ck2nDhTx.woff2`,import.meta.url).href,q=new URL(`inconsolata-regular-DhGVGbcB.woff2`,import.meta.url).href,J=new URL(`latinmodern-math-CNYpdEYX.woff2`,import.meta.url).href,Y=new URL(`libertine-bold-2nvm78Su.woff2`,import.meta.url).href,X=new URL(`libertine-bolditalic-Drg8EIQ0.woff2`,import.meta.url).href,ie=new URL(`libertine-italic-B-wwP72T.woff2`,import.meta.url).href,ae=new URL(`libertine-regular-gYghsF6h.woff2`,import.meta.url).href,oe=new URL(`libertinus-math-BCNwSj4n.woff2`,import.meta.url).href,se=new URL(`lmmono10-italic-ChbEzx_p.woff2`,import.meta.url).href,ce=new URL(`lmmono10-regular-B0zGTs99.woff2`,import.meta.url).href,le=new URL(`lmroman10-bold-BsE1xa3x.woff2`,import.meta.url).href,ue=new URL(`lmroman10-bolditalic-DNjz7KTV.woff2`,import.meta.url).href,de=new URL(`lmroman10-italic-DE7-HaUE.woff2`,import.meta.url).href,fe=new URL(`lmroman10-regular-Be5ikpAW.woff2`,import.meta.url).href,pe=new URL(`lmroman12-bold-BcWApy4p.woff2`,import.meta.url).href,me=new URL(`lmroman12-italic-CCGo4eGu.woff2`,import.meta.url).href,he=new URL(`lmroman12-regular-DGzBlnCo.woff2`,import.meta.url).href,ge=new URL(`lmroman17-regular-DZQsfF6o.woff2`,import.meta.url).href,_e=new URL(`lmroman9-bold-CknUkHzh.woff2`,import.meta.url).href,ve=new URL(`lmroman9-italic-C4tm34p9.woff2`,import.meta.url).href,ye=new URL(`lmroman9-regular-DLcltg1G.woff2`,import.meta.url).href,be=new URL(`lmromancaps10-regular-76jbQBbI.woff2`,import.meta.url).href,xe=new URL(`lmromanslant10-regular-BxyUjBGH.woff2`,import.meta.url).href,Se=new URL(`lmsans10-bold-BH7HOhDU.woff2`,import.meta.url).href,Ce=new URL(`lmsans10-regular-CH-3c5RH.woff2`,import.meta.url).href,we=new URL(`termes-bold-DRkfynDz.woff2`,import.meta.url).href,Te=new URL(`termes-bolditalic-B057M-Bt.woff2`,import.meta.url).href,Ee=new URL(`termes-italic-D2iJDB31.woff2`,import.meta.url).href,De=new URL(`termes-regular-BeH_yzST.woff2`,import.meta.url).href,Oe=new URL(`termescaps-regular-C1THvStt.woff2`,import.meta.url).href,ke=new URL(`tie-250-CsB2QjaP.ttf`,import.meta.url).href,Ae=new URL(`tie-302-BECaU-ji.ttf`,import.meta.url).href,je=new URL(`tie-326-BRkvVqlz.ttf`,import.meta.url).href,Me=new URL(`tie-333-BHMELXGZ.ttf`,import.meta.url).href,Ne=new URL(`tie-343-BNPH62Wo.ttf`,import.meta.url).href,Pe=new URL(`tie-350-DHwDAlBf.ttf`,import.meta.url).href,Fe=new URL(`tie-358-gZvGO2Pc.ttf`,import.meta.url).href,Ie=new URL(`tie-367-BXCtSGku.ttf`,import.meta.url).href,Z=new URL(`tie-375-CIcQifDw.ttf`,import.meta.url).href,Le=new URL(`tie-378-CakvyR1n.ttf`,import.meta.url).href,Re=new URL(`tie-383-CxfUedap.ttf`,import.meta.url).href,ze=new URL(`tie-394-BZ3h6SdJ.ttf`,import.meta.url).href,Be=new URL(`tie-414-DdoxoKwh.ttf`,import.meta.url).href,Ve=Object.fromEntries(Object.entries(Object.assign({"../assets/fonts/biolinum-bold.woff2":W,"../assets/fonts/biolinum-italic.woff2":G,"../assets/fonts/biolinum-regular.woff2":K,"../assets/fonts/inconsolata-regular.woff2":q,"../assets/fonts/latinmodern-math.woff2":J,"../assets/fonts/libertine-bold.woff2":Y,"../assets/fonts/libertine-bolditalic.woff2":X,"../assets/fonts/libertine-italic.woff2":ie,"../assets/fonts/libertine-regular.woff2":ae,"../assets/fonts/libertinus-math.woff2":oe,"../assets/fonts/lmmono10-italic.woff2":se,"../assets/fonts/lmmono10-regular.woff2":ce,"../assets/fonts/lmroman10-bold.woff2":le,"../assets/fonts/lmroman10-bolditalic.woff2":ue,"../assets/fonts/lmroman10-italic.woff2":de,"../assets/fonts/lmroman10-regular.woff2":fe,"../assets/fonts/lmroman12-bold.woff2":pe,"../assets/fonts/lmroman12-italic.woff2":me,"../assets/fonts/lmroman12-regular.woff2":he,"../assets/fonts/lmroman17-regular.woff2":ge,"../assets/fonts/lmroman9-bold.woff2":_e,"../assets/fonts/lmroman9-italic.woff2":ve,"../assets/fonts/lmroman9-regular.woff2":ye,"../assets/fonts/lmromancaps10-regular.woff2":be,"../assets/fonts/lmromanslant10-regular.woff2":xe,"../assets/fonts/lmsans10-bold.woff2":Se,"../assets/fonts/lmsans10-regular.woff2":Ce,"../assets/fonts/termes-bold.woff2":we,"../assets/fonts/termes-bolditalic.woff2":Te,"../assets/fonts/termes-italic.woff2":Ee,"../assets/fonts/termes-regular.woff2":De,"../assets/fonts/termescaps-regular.woff2":Oe,"../assets/fonts/tie-250.ttf":ke,"../assets/fonts/tie-302.ttf":Ae,"../assets/fonts/tie-326.ttf":je,"../assets/fonts/tie-333.ttf":Me,"../assets/fonts/tie-343.ttf":Ne,"../assets/fonts/tie-350.ttf":Pe,"../assets/fonts/tie-358.ttf":Fe,"../assets/fonts/tie-367.ttf":Ie,"../assets/fonts/tie-375.ttf":Z,"../assets/fonts/tie-378.ttf":Le,"../assets/fonts/tie-383.ttf":Re,"../assets/fonts/tie-394.ttf":ze,"../assets/fonts/tie-414.ttf":Be})).map(([e,t])=>[e.replace(/^.*\/(.*)\.(woff2|ttf)$/,`$1`),t])),Q=72/72.27;function He(e,t,n){let r=n*Q,i=t.nominal*Q,a=Math.round((e+i)/r)*r-e;return a<t.min*Q&&(a+=r),Math.round(a*1e3)/1e3}var Ue=`/*
 * The LaTeX look. Loaded ONLY inside the preview iframe (never app chrome).
 * Every length comes from custom properties generated from article.cls /
 * size1x.clo by src/render/document-css.ts; nothing here is a magic number
 * except TeX constants noted inline.
 *
 * Vertical spacing model (TeX's rule: the distance between consecutive
 * baselines is the next line's \\baselineskip plus any skip in between):
 *   - Text blocks get margin-top = skip + b and margin-bottom = −b, where b is
 *     the part of the line box below its baseline. When margins collapse
 *     (positive + negative = their sum) this yields baseline-to-baseline =
 *     \\baselineskip(next) + skip, exactly as in TeX.
 *   - Containers are flow-root, so a container ends at its last baseline.
 *   - --before is an element's own skip; --prev-after is set on the element
 *     that follows a heading/list/etc. Like \\addvspace, the larger one wins.
 */

/* ------------------------------------------------------------ page (screen) */

html {
  background: var(--desk, #e5e7eb);
  /* The page is laid out at full size and scaled down visually. */
  overflow-x: hidden;
}

/* A zoom the reader chose can be wider than the pane. */
@media screen {
  html[data-zoomed] {
    overflow-x: auto;
  }
}

body {
  margin: 0;
  padding: 24px 0;
}

.latex-page {
  box-sizing: border-box;
  width: var(--paper-width);
  min-height: var(--paper-height);
  /*
   * Zoom (fit to pane by default): PreviewFrame sets --preview-zoom and --page-height. The
   * page keeps its full-size layout (so line breaks match the PDF) and is
   * scaled with a transform; the margins centre it and give back the height.
   */
  transform: scale(var(--preview-zoom, 1));
  transform-origin: top left;
  margin: 0 0 calc((var(--preview-zoom, 1) - 1) * var(--page-height, 0px))
    max(0px, calc((100% - var(--paper-width) * var(--preview-zoom, 1)) / 2));
  padding: var(--text-top)
    calc(var(--paper-width) - var(--text-left) - var(--text-width))
    var(--text-top) var(--text-left);
  background: #fff;
  color: #000;
  box-shadow: 0 1px 4px rgb(0 0 0 / 0.2);
}

/* ------------------------------------------------------------ document */

.latex-document {
  display: flow-root;
  /*
   * Table rules, dot leaders and frames are drawn as backgrounds, which a
   * print dialog leaves out unless "Background graphics" is ticked.
   */
  print-color-adjust: exact;
  margin-top: var(--first-line-offset);
  font-family: var(--rm-family), 'LM Roman 10', serif;
  font-size: var(--fs);
  line-height: var(--lh);
  text-align: justify;
  hyphens: auto;
  /* English’s \\lefthyphenmin and \\righthyphenmin. */
  hyphenate-limit-chars: auto 2 3;
  /*
   * Not text-wrap: pretty: it avoids one-word last lines, which TeX happily
   * produces, and so moves line breaks away from pdflatex's.
   */
  text-wrap: wrap;
  font-kerning: normal;
  font-variant-ligatures: common-ligatures;
  font-synthesis: none;
  -webkit-font-smoothing: antialiased;
}

/* Reset the inherited spacing knobs on every element (lowest specificity). */
:where(.latex-document *) {
  --before: 0pt;
  --prev-after: 0pt;
}

/*
 * TeX discards glue at the top of a page: a document that starts with
 * \\section has no space above it (the first baseline is still \\topskip down).
 */
.latex-document > :first-child {
  --before: 0pt;
}

/*
 * The first box's baseline sits \\topskip below the top, whatever its size
 * (when its height fits in \\topskip, as a \\section's does): remove the
 * difference between the heading's line height and the body's. Where its
 * capitals would touch the top of the page's text (10pt and 12pt documents),
 * the browser's rounding puts them over it, and printing clips them there:
 * --clearance is the pixel that takes.
 */
.latex-document > :is(h2, h3, h4, h5) {
  --clearance: max(
    0px,
    0.694 * var(--bfs) + 1px - var(--first-line-offset) - var(--lh)
  );
}

.latex-document > :is(h2, h3, h4):first-child {
  margin-top: calc(var(--lh) - var(--blh) + var(--b) + var(--clearance));
}

/* Text blocks: one rule implements the baseline model. */
:where(
  .latex-document p,
  .latex-document h2,
  .latex-document h3,
  .latex-document h4,
  .latex-document pre,
  .latex-document .title,
  .latex-document .authors,
  .latex-document .date,
  .latex-document .math-display,
  .latex-document .abstract-title,
  .latex-document .caption,
  .latex-document .alg-line,
  .latex-document .els-title,
  .latex-document .els-authors,
  .latex-document .fm-line
) {
  --bfs: var(--fs);
  --blh: var(--lh);
  /* Below-baseline part of a line box with the 80.6/19.4 metric overrides. */
  --b: calc((var(--blh) + var(--bfs)) / 2 - 0.806 * var(--bfs));
  margin: calc(max(var(--before), var(--prev-after)) + var(--b)) 0
    calc(-1 * var(--b));
  font-size: var(--bfs);
  line-height: var(--blh);
}

/* Containers. */
:where(
  .latex-document header,
  .latex-document ul,
  .latex-document ol,
  .latex-document li,
  .latex-document blockquote,
  .latex-document .center,
  .latex-document .flushleft,
  .latex-document .flushright,
  .latex-document .abstract,
  .latex-document .abstract-body,
  .latex-document .unknown-environment,
  .latex-document .float,
  .latex-document .tabular,
  .latex-document .lstlisting,
  .latex-document .els-frontmatter,
  .latex-document .lst-code,
  .latex-document .algorithmic,
  .latex-document section
) {
  display: flow-root;
  margin: max(var(--before), var(--prev-after)) 0 0;
  padding: 0;
}

/* ------------------------------------------------------------ paragraphs */

.latex-document p {
  text-indent: var(--parindent);
  /*
   * TeX can shrink interword glue (cmr: 3.33pt minus 1.11pt at 10pt); CSS
   * justification can only stretch. Starting justified text from half of
   * TeX's shrink lets lines hold what TeX would fit. Exact Knuth–Plass line
   * breaking is a roadmap item.
   */
  word-spacing: -0.0555em;
  orphans: 2;
  widows: 2;
}

.latex-document p.noindent,
.latex-document p.runin {
  text-indent: 0;
}

.latex-document p.runin {
  --before: var(--subsection-before);
}

.latex-document .runin-heading {
  font-weight: bold;
  margin-right: 1em;
}

/* ------------------------------------------------------------ title */

.latex-document header.maketitle {
  text-align: center;
  hyphens: manual;
}

.latex-document .title {
  --bfs: var(--fs-LARGE);
  --blh: var(--lh-LARGE);
  --before: var(--title-before);
  font-family: 'LM Roman 17', 'LM Roman 12', serif;
}

.latex-document .authors {
  --bfs: var(--fs-large);
  --blh: var(--lh-large);
  --before: var(--author-before);
  font-family: 'LM Roman 12', serif;
}

/* \\begin{tabular}[t]{c} per author, \\hskip 1em between them. */
.latex-document .author {
  display: inline-table;
  padding: 0 6pt; /* \\tabcolsep */
}

.latex-document .author + .author {
  margin-left: 1em;
}

/*
 * {\\large \\@date} ends before \\par, so the line uses the normal
 * \\baselineskip; but \\lineskip (1pt) when it doesn't fit under the author's
 * tabular, whose strut is 0.3\\baselineskip deep (10pt and 12pt documents).
 */
.latex-document .date {
  --bfs: var(--fs-large);
  --blh: max(
    var(--lh),
    0.3 * var(--lh-large) + 0.694 * var(--fs-large) + var(--lineskip)
  );
  --before: var(--date-before);
  font-family: 'LM Roman 12', serif;
}

.latex-document header.maketitle + * {
  --prev-after: var(--title-after);
}

/* ------------------------------------------------------------ headings */

.latex-document h2,
.latex-document h3,
.latex-document h4 {
  font-weight: bold;
  text-align: left;
  hyphens: manual;
  break-after: avoid;
  break-inside: avoid;
}

.latex-document h2 {
  --bfs: var(--fs-Large);
  --blh: var(--lh-Large);
  --before: var(--section-before);
  font-family: 'LM Roman 12', serif;
}

.latex-document h3 {
  --bfs: var(--fs-large);
  --blh: var(--lh-large);
  --before: var(--subsection-before);
  font-family: 'LM Roman 12', serif;
}

.latex-document h4 {
  --before: var(--subsection-before);
}

/* \\@seccntformat: number then \\quad (cmbx quad = 1.125em at 12pt design). */
.latex-document .secnum {
  margin-right: 1.125em;
}

.latex-document h4 .secnum {
  margin-right: 1.15em;
}

.latex-document h2 + * {
  --prev-after: var(--section-after);
}

.latex-document :is(h3, h4) + * {
  --prev-after: var(--subsection-after);
}

/*
 * A heading right after another has no space of its own: \\@startsection
 * skips \\addvspace while \\if@nobreak. In every class, hence !important.
 */
.latex-document :is(h2, h3, h4) + :is(h2, h3, h4, p.runin) {
  --before: 0pt !important;
}

/* ------------------------------------------------------------ lists */

.latex-document :is(ul, ol) {
  --lm: var(--leftmargin-1);
  --before: var(--topsep);
  list-style: none;
  padding-left: var(--lm);
}

.latex-document
  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre).vmode {
  --before: calc(var(--topsep) + var(--partopsep));
}

.latex-document :is(ul, ol) :is(ul, ol) {
  --lm: var(--leftmargin-2);
}

.latex-document :is(ul, ol) :is(ul, ol) :is(ul, ol) {
  --lm: var(--leftmargin-3);
}

.latex-document :is(ul, ol) :is(ul, ol) :is(ul, ol) :is(ul, ol) {
  --lm: var(--leftmargin-4);
}

.latex-document li + li {
  --before: calc(var(--itemsep) + var(--parsep));
}

.latex-document li > p {
  text-indent: 0;
}

.latex-document li > p + p {
  --before: var(--parsep);
}

/* Label in a box of \\labelwidth, \\labelsep before the text, right-aligned. */
/*
 * The label is an \\hbox: latex.ltx's \\@item sets it in \\labelwidth when it
 * fits and at its own width when it doesn't, so a wide label (plainnat's
 * "[Brown and Ulgiati(2004)]" without natbib) never wraps and pushes the
 * text along instead of overlapping it.
 */
.latex-document .item-label {
  display: inline-block;
  box-sizing: border-box;
  min-width: calc(var(--lm) - var(--labelsep));
  white-space: nowrap;
  margin-left: calc(-1 * var(--lm));
  margin-right: var(--labelsep);
  text-align: right;
  text-indent: 0;
}

/* \\labelitemii is \\bfseries\\textendash. */
.latex-document ul.itemize ul.itemize > li > p > .item-label {
  font-weight: bold;
}

/* description: \\labelwidth 0, label in bold starting \\labelsep in. */
.latex-document ul.description > li > p > .item-label {
  min-width: 0;
  margin-left: calc(-1 * var(--lm) + var(--labelsep));
  text-align: left;
  font-weight: bold;
}

/* After a list-like environment: \\topsep (+\\partopsep), \\addvspace-style. */
.latex-document
  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre)
  + * {
  --prev-after: var(--topsep);
}

.latex-document
  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre).vmode
  + * {
  --prev-after: calc(var(--topsep) + var(--partopsep));
}

/* ------------------------------------------------------------ environments */

.latex-document :is(.center, .flushleft, .flushright) {
  --before: var(--topsep);
}

.latex-document :is(.center, .flushleft, .flushright) p {
  text-indent: 0;
}

/* Unjustified lines use natural interword spacing, as in TeX. */
.latex-document
  :is(.center, .flushleft, .flushright, .centering, .raggedright, .raggedleft)
  p {
  word-spacing: normal;
}

.latex-document .center,
.latex-document .centering {
  text-align: center;
}

.latex-document .flushleft,
.latex-document .raggedright {
  text-align: left;
}

.latex-document .flushright,
.latex-document .raggedleft {
  text-align: right;
}

.latex-document blockquote {
  --before: var(--topsep);
  margin-left: var(--leftmargin-1);
  margin-right: var(--leftmargin-1);
}

.latex-document blockquote.quote p {
  text-indent: 0;
}

.latex-document blockquote p + p {
  --before: var(--parsep);
}

/* quotation: \\listparindent 1.5em, \\parsep 0. */
.latex-document blockquote.quotation p {
  text-indent: 1.5em;
}

.latex-document blockquote.quotation p + p {
  --before: 0pt;
}

.latex-document .abstract {
  --fs: var(--fs-small);
  --lh: var(--lh-small);
  font-size: var(--fs);
}

.latex-document .abstract-title {
  font-weight: bold;
  text-align: center;
}

.latex-document .abstract-body {
  margin-left: var(--leftmargin-1);
  margin-right: var(--leftmargin-1);
}

.latex-document .abstract-body p {
  text-indent: 1.5em;
}

.latex-document pre.verbatim {
  --before: var(--topsep);
  font-family: 'LM Mono 10', monospace;
  white-space: pre;
  text-align: left;
}

.latex-document .pagebreak {
  break-after: page;
}

/* TeX drops the penalty at the top of a page: no blank page. */
.latex-document .pagebreak:first-child,
.latex-document .pagebreak + .pagebreak {
  break-after: auto;
}

/* Nor does it keep a heading's space there: see the first heading, above. */
@media print {
  .latex-document > .pagebreak + :is(h2, h3, h4) {
    margin-top: calc(
      var(--lh) - var(--blh) + var(--b) + var(--clearance) +
        var(--first-line-offset)
    );
  }
}

/* ------------------------------------------------------------ two columns */

/*
 * \\columnsep apart. Printed, the columns fill one after the other, page by
 * page. On screen a row of columns is as tall as a page's, and the next
 * page's row comes below it, so the text reads as it does on paper.
 */
.latex-document.twocolumn {
  columns: 2;
  column-gap: var(--columnsep);
  column-fill: auto;
}

@media screen {
  .latex-document.twocolumn {
    column-height: var(--text-height);
    column-wrap: wrap;
    row-gap: calc(2 * var(--lh));
  }

  /* Browsers without column-wrap: one column, as wide as each is on paper. */
  @supports not (column-wrap: wrap) {
    .latex-document.twocolumn {
      columns: auto;
    }

    .latex-document.twocolumn > :not(.maketitle, .wide) {
      max-width: var(--columnwidth);
    }
  }
}

.latex-document.twocolumn > :is(.maketitle, .titlepage, .wide) {
  column-span: all;
}

.latex-document .columnbreak {
  break-after: column;
}

/* \\twocolumn[\\@maketitle]: a box as wide as the page, then the columns. */
.latex-document.twocolumn > header.maketitle {
  --title-before: calc(2 * var(--fs));
  padding-bottom: var(--title-after);
}

/* The skip below what is as wide as the page is above both columns. */
.latex-document.twocolumn > .wide {
  padding-bottom: var(--intextsep);
}

/* A column starts as a page does: no skip, and a baseline at \\topskip. */
.latex-document.twocolumn
  > :is(
    :first-child:not(header),
    :is(header.maketitle, .wide, .columnbreak, .pagebreak) + *
  ) {
  --before: 0pt;
  --prev-after: 0pt;
  margin-top: calc(var(--topskip) - var(--lh));
}

.latex-document.twocolumn
  > :is(p, h2, h3, h4):is(
    :first-child,
    :is(header.maketitle, .wide, .columnbreak, .pagebreak) + *
  ) {
  --clearance: max(0px, 0.694 * var(--bfs) + 1px - var(--topskip));
  margin-top: calc(var(--topskip) - var(--blh) + var(--b) + var(--clearance));
}

/* ------------------------------------------------------------ fonts */

.latex-document em {
  font-style: italic;
}

.latex-document :is(em, .it, .sl) em {
  font-style: normal;
}

.latex-document .bf {
  font-weight: bold;
}

.latex-document .md {
  font-weight: normal;
}

.latex-document .it {
  font-style: italic;
}

.latex-document .up {
  font-style: normal;
}

.latex-document .sl {
  font-family: 'LM Roman Slanted 10', serif;
}

.latex-document .sc {
  font-family: 'LM Roman Caps 10', serif;
}

.latex-document .sf {
  font-family: 'LM Sans 10', sans-serif;
}

.latex-document .rm {
  font-family: var(--rm-family), serif;
}

.latex-document :is(.tt, code.verb) {
  font-family: 'LM Mono 10', monospace;
  hyphens: none;
}

.latex-document .normalfont {
  font-family: var(--rm-family), serif;
  font-weight: normal;
  font-style: normal;
}

.latex-document .size-tiny {
  --fs: var(--fs-tiny);
  --lh: var(--lh-tiny);
  font-size: var(--fs);
}
.latex-document .size-scriptsize {
  --fs: var(--fs-scriptsize);
  --lh: var(--lh-scriptsize);
  font-size: var(--fs);
}
.latex-document .size-footnotesize {
  --fs: var(--fs-footnotesize);
  --lh: var(--lh-footnotesize);
  font-size: var(--fs);
}
.latex-document .size-small {
  --fs: var(--fs-small);
  --lh: var(--lh-small);
  font-size: var(--fs);
}
.latex-document .size-normalsize {
  --fs: var(--fs-normalsize);
  --lh: var(--lh-normalsize);
  font-size: var(--fs);
}
.latex-document .size-large {
  --fs: var(--fs-large);
  --lh: var(--lh-large);
  font-size: var(--fs);
}
.latex-document .size-Large {
  --fs: var(--fs-Large);
  --lh: var(--lh-Large);
  font-size: var(--fs);
}
.latex-document .size-LARGE {
  --fs: var(--fs-LARGE);
  --lh: var(--lh-LARGE);
  font-size: var(--fs);
}
.latex-document .size-huge {
  --fs: var(--fs-huge);
  --lh: var(--lh-huge);
  font-size: var(--fs);
}
.latex-document .size-Huge {
  --fs: var(--fs-Huge);
  --lh: var(--lh-Huge);
  font-size: var(--fs);
}

/* ------------------------------------------------------------ logos & marks */

.latex-document :is(.logo-tex, .logo-latex) {
  white-space: nowrap;
}

/* L\\kern-.36em{\\sbox A}\\kern-.15em T\\kern-.1667em\\lower.5ex E\\kern-.125em X */
.latex-document :is(.logo-a, .logo-e) {
  /* Shifted visually without enlarging the line box (TeX boxes don't). */
  line-height: 0;
}

.latex-document .logo-a {
  font-size: 0.7em;
  vertical-align: 0.22em;
  margin-left: -0.36em;
  margin-right: -0.15em;
}

.latex-document .logo-e {
  vertical-align: -0.5ex;
  margin-left: -0.1667em;
  margin-right: -0.125em;
}

.latex-document .unresolved {
  font-weight: bold;
}

.latex-document .footnote-mark {
  font-size: 0.7em;
  vertical-align: 0.5em;
  line-height: 0;
}

/* ------------------------------------------------------------ footnotes */

/* Collected at the end of the document until on-screen pagination exists. */
.latex-document section.footnotes {
  --fs: var(--fs-footnotesize);
  --lh: var(--lh-footnotesize);
  --before: var(--footnotesep);
  font-size: var(--fs);
  /* \\footnotesize is under 12pt in every class size: TeX sets it in the
     10pt design (cmr10), even in a 12pt document. */
  font-family: 'LM Roman 10', serif;
}

/* \\footnoterule: a 0.4pt rule, 0.4\\columnwidth wide. */
.latex-document section.footnotes::before {
  content: '';
  display: block;
  width: 40%;
  border-top: 0.4pt solid currentColor;
  margin-bottom: 2.6pt;
}

.latex-document section.footnotes p {
  text-indent: 0;
}

/* \\@makefntext: mark right-aligned in a 1.8em box. */
.latex-document section.footnotes .footnote-mark {
  display: inline-block;
  width: 1.8em;
  text-align: right;
  vertical-align: baseline;
  position: relative;
  top: -0.5em;
}

/* ------------------------------------------------------------ math */

/* MathML Core with Latin Modern Math (its OpenType MATH table drives the
   layout); \\text{…} is set in the text font, as in LaTeX. */
.latex-document math {
  font-family: 'Latin Modern Math', math;
}

.latex-document mtext {
  font-family: var(--rm-family), 'LM Roman 10', serif;
}

/*
 * Displays (equation, align, gather, \\[ \\]): \\abovedisplayskip before,
 * \\belowdisplayskip after (size1x.clo). A grid: one column per & cell so
 * columns line up across rows, between two flexible columns that centre
 * the whole display; the number sits at the right margin on its row's
 * baseline (amsmath's \\@eqnnum).
 */
.latex-document .math-display {
  --before: var(--displayskip);
  display: grid;
  grid-template-columns: 1fr repeat(var(--cells), auto) 1fr;
  text-indent: 0;
  text-align: left;
}

.latex-document .math-display + * {
  --prev-after: var(--displayskip);
}

.latex-document .math-display.cols-1 {
  --cells: 1;
}
.latex-document .math-display.cols-2 {
  --cells: 2;
}
.latex-document .math-display.cols-3 {
  --cells: 3;
}
.latex-document .math-display.cols-4 {
  --cells: 4;
}
.latex-document .math-display.cols-5 {
  --cells: 5;
}
.latex-document .math-display.cols-6 {
  --cells: 6;
}
.latex-document .math-display.cols-7 {
  --cells: 7;
}
.latex-document .math-display.cols-8 {
  --cells: 8;
}

.latex-document .math-row {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: subgrid;
  align-items: baseline;
}

/* amsmath separates rows by \\jot (3pt, latex.ltx) on top of \\baselineskip. */
.latex-document .math-row + .math-row {
  margin-top: var(--jot);
}

.latex-document .math-cell.c1 {
  grid-column: 2;
}
.latex-document .math-cell.c2 {
  grid-column: 3;
}
.latex-document .math-cell.c3 {
  grid-column: 4;
}
.latex-document .math-cell.c4 {
  grid-column: 5;
}
.latex-document .math-cell.c5 {
  grid-column: 6;
}
.latex-document .math-cell.c6 {
  grid-column: 7;
}
.latex-document .math-cell.c7 {
  grid-column: 8;
}
.latex-document .math-cell.c8 {
  grid-column: 9;
}

/* align pairs: right-aligned before each &, left-aligned after it. */
.latex-document .math-cell:is(.c1, .c3, .c5, .c7) {
  justify-self: end;
}

.latex-document .math-cell:is(.c2, .c4, .c6, .c8) {
  justify-self: start;
}

/* One cell per row (equation, gather, \\[ \\]): centred. */
.latex-document .math-display.cols-1 .math-cell {
  justify-self: center;
}

/* multline: first line left, last line right, the rest centred. */
.latex-document .math-display.multline .math-cell.first {
  grid-column: 1 / -1;
  justify-self: start;
}

.latex-document .math-display.multline .math-cell.last {
  grid-column: 1 / -1;
  justify-self: end;
}

.latex-document .eqno {
  grid-column: -2;
  justify-self: end;
}

/*
 * TeX puts \\bigopspacing5 (ξ13 = 0.1em in cmex10) above an upper limit and
 * below a lower one (TeXbook, Appendix G, rule 13a); MathML Core has no such
 * constant. Only in displays: inline, limits become scripts.
 */
.latex-document .math-display :is(munderover, mover).limits {
  padding-top: 0.1em;
}

.latex-document .math-display :is(munderover, munder).limits {
  padding-bottom: 0.1em;
}

/* \\eqref and other upright text inside italic contexts. */
.latex-document .up {
  font-style: normal;
}

/* ------------------------------------------------------------ floats */

/*
 * figure and table are shown where they are written (no floating; ADR 0012),
 * with \\intextsep above and below, as for [h] placement. LaTeX adds the
 * float box in its output routine, where no interline glue goes before it:
 * its top is the previous line's depth (a descender, 0.194em in cmr) +
 * \\intextsep below that baseline (the line's own -b margin takes b back),
 * as pdflatex measures (31.7pt to a caption baseline at 11pt). After it,
 * \\intextsep, then \\baselineskip from the depth of the line *before* the
 * float: LaTeX places in-text floats in its output routine, which leaves
 * the main list's \\prevdepth unchanged (latex.ltx, \\@addtocurcol).
 */
.latex-document .float {
  --before: calc(var(--intextsep) + 0.194em);
}

.latex-document .float + * {
  --prev-after: calc(var(--intextsep) - 0.194em);
}

/*
 * A float ending in a caption ends, in CSS, at the caption's baseline (its
 * -b margin), but TeX's float box includes the caption's depth (a
 * descender, 0.194em; \\@endfloatbox ends with \\vskip\\z@skip), which cancels
 * the \\prevdepth term above: the gap is \\intextsep.
 */
.latex-document
  .float:not(.H):is(
    :has(> .caption:last-child),
    :has(> .centering:last-child > .caption:last-child)
  )
  + * {
  --prev-after: var(--intextsep);
}

/*
 * After it comes \\vskip-\\parskip (\\@addtocurcol), a skip of nothing, so
 * \\addvspace doesn't see \\intextsep: what goes before a heading or a theorem
 * is added to it.
 */
.latex-document .float:not(.H) + :is(h2, h3, h4, h5, p.runin, .theorem) {
  --prev-after: calc(var(--intextsep) - 0.194 * var(--fs) + var(--before));
}

.latex-document
  .float:not(.H):is(
    :has(> .caption:last-child),
    :has(> .centering:last-child > .caption:last-child)
  )
  + :is(h2, h3, h4, h5, p.runin, .theorem) {
  --prev-after: calc(var(--intextsep) + var(--before));
}

/*
 * float.sty's [H] puts the box in the main list where it is written
 * (\\float@endH: \\vskip\\intextsep \\box \\vskip\\intextsep). The box is
 * taller than \\baselineskip, so \\lineskip goes before it, after the
 * previous line's depth; after it \\prevdepth is 0 (the box ends with
 * \\vskip\\z@), so the next baseline is \\intextsep + \\baselineskip below.
 * Measured with \\showlists against fixtures/algorithm-basic (ADR 0016).
 */
.latex-document .float.H {
  --before: calc(var(--intextsep) + 0.194em + var(--lineskip));
}

.latex-document .float.H + * {
  --prev-after: var(--intextsep);
}

/* Float bodies are parboxes: \\@parboxrestore sets \\parindent to 0. */
.latex-document .float p {
  text-indent: 0;
}

/* ------------------------------------------------------------ figures */

/*
 * graphicx: an image is a box standing on the baseline, with no depth.
 * A float's vbox starts with its first line, without interline glue, so
 * an image that opens a float has its top at the float's top. (A line box
 * starts at its tallest content, the image, so margin 0 does that.)
 */
.latex-document img.graphic {
  vertical-align: baseline;
}

.latex-document
  :is(.float, .float > .centering)
  > p:first-child:has(> :is(img.graphic, .graphic-box, .placeholder)) {
  --before: calc(-1 * var(--b));
  --prev-after: calc(-1 * var(--b));
}

/* A quarter-turned image: the box is the turned size; TeX turns anticlockwise. */
.latex-document .graphic-box {
  display: inline-block;
  position: relative;
  vertical-align: baseline;
}

.latex-document .graphic-box > img {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
}

.latex-document .rot-90 > img {
  rotate: -90deg;
}

.latex-document .rot-180 > img {
  rotate: 180deg;
}

.latex-document .rot-270 > img {
  rotate: 90deg;
}

/*
 * A missing image, a PDF figure, or graphicx's draft mode: a 0.4pt frame
 * (\\fboxrule) of the image's size with its name, standing on the baseline
 * (overflow: hidden puts an inline-block's baseline at its bottom).
 */
.latex-document .graphic.placeholder {
  display: inline-block;
  box-sizing: border-box;
  overflow: hidden;
  vertical-align: baseline;
  border: 0.4pt solid currentColor;
  align-content: center;
  text-align: center;
  text-indent: 0;
  font-family: 'LM Mono 10', monospace;
  font-size: 0.8em;
  line-height: 1.2;
  word-break: break-all;
}

/*
 * \\@makecaption: \\abovecaptionskip, then "Table 1: text", centred if it fits
 * on one line, otherwise a justified paragraph. A shrink-to-fit box does
 * exactly that: one line shrinks to its text, more fill the text width.
 */
.latex-document .caption {
  --before: var(--abovecaptionskip);
  /* An hbox at natural spacing when it fits on one line. */
  word-spacing: normal;
  display: table;
  margin-left: auto;
  margin-right: auto;
  text-indent: 0;
  text-align: justify;
}

/*
 * The space after "Table 1:" comes after a colon, whose \\sfcode is 2000
 * (\\nonfrenchspacing), so TeX adds the font's extra space (fontdimen7,
 * 0.111em in Latin Modern) to the interword space.
 */
.latex-document .caption-label {
  margin-right: 0.111em;
}

/*
 * The first box of a float's vbox gets no interline glue: the caption's
 * baseline is \\abovecaptionskip + its line's height (an ascender, 0.694em
 * in cmr) below the float's top.
 */
.latex-document :is(.float, .float > .centering) > .caption:first-child {
  --before: calc(var(--abovecaptionskip) + 0.694em - var(--blh));
}

/* ------------------------------------------------------------ tabular */

/*
 * tabular is a box: no strut around it, centred by \\centering like text.
 * Cells: \\tabcolsep each side; every row holds \\@arstrut (0.7/0.3 of
 * \\baselineskip above/below the baseline), done with an inline-block strut
 * and zero line-height text, so row baselines land where TeX puts them.
 * Rules are rows or columns of exact thickness (CSS borders under 1px round
 * up to a device pixel).
 */
.latex-document .tabular {
  /*
   * A tall box after a line: the line's depth (a descender, 0.194em in cmr)
   * + \\lineskip (1pt) below its baseline; the line's -b margin takes b back.
   */
  --before: calc(1pt + 0.194em);
  line-height: 0;
  text-indent: 0;
}

.latex-document .tabular table {
  display: inline-table;
  vertical-align: top;
  border-collapse: collapse;
  border-spacing: 0;
}

.latex-document .tabular td {
  padding: 0 var(--tabcolsep);
  line-height: 0;
  vertical-align: baseline;
  white-space: nowrap;
}

.latex-document .tabular tr:not([class]) > td::before {
  content: '';
  display: inline-block;
  height: var(--lh);
  vertical-align: calc(-0.3 * var(--lh));
}

.latex-document .tabular td.l {
  text-align: left;
}

.latex-document .tabular td.c {
  text-align: center;
}

.latex-document .tabular td.r {
  text-align: right;
}

/* p{…}: a paragraph of the given width. */
.latex-document .tabular td.p {
  white-space: normal;
  text-align: justify;
  line-height: var(--lh);
  vertical-align: top;
}

.latex-document .tabular td.p::before {
  display: none;
}

.latex-document .tabular td.nopad-l {
  padding-left: 0;
}

.latex-document .tabular td.nopad-r {
  padding-right: 0;
}

.latex-document .tabular td.sep {
  padding: 0;
}

.latex-document .tabular td.vrule {
  width: var(--arrayrulewidth);
  min-width: var(--arrayrulewidth);
  padding: 0;
  background: currentColor;
}

.latex-document .tabular td.vgap {
  width: var(--doublerulesep);
  padding: 0;
}

.latex-document .tabular tr[class] > td {
  padding: 0;
}

.latex-document .tabular tr.hline > td,
.latex-document .tabular tr.cline > td {
  height: var(--arrayrulewidth);
}

.latex-document .tabular tr.hline > td,
.latex-document .tabular tr.cline > td.rule {
  background: currentColor;
}

.latex-document .tabular tr.hgap > td {
  height: var(--doublerulesep);
}

/* booktabs: \\abovetopsep (0), \\heavyrulewidth .08em, \\belowrulesep .65ex. */
.latex-document .tabular tr.toprule > td {
  height: calc(0.08em + 0.65ex);
  background: linear-gradient(currentColor, currentColor) left top / 100% 0.08em
    no-repeat;
}

/* \\aboverulesep .4ex, \\lightrulewidth .05em, \\belowrulesep .65ex. */
.latex-document .tabular tr.midrule > td {
  height: calc(0.4ex + 0.05em + 0.65ex);
  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%
    0.05em no-repeat;
}

/* \\aboverulesep .4ex, \\heavyrulewidth .08em, \\belowbottomsep 0. */
.latex-document .tabular tr.bottomrule > td {
  height: calc(0.4ex + 0.08em);
  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%
    0.08em no-repeat;
}

/* \\cmidrule: .4ex, \\cmidrulewidth .03em, .65ex; trims of \\cmidrulekern .5em. */
.latex-document .tabular tr.cmidrule > td {
  height: calc(0.4ex + 0.03em + 0.65ex);
}

.latex-document .tabular tr.cmidrule > td.rule {
  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%
    0.03em no-repeat;
}

.latex-document .tabular tr.cmidrule > td.rule.trim-l {
  background-position-x: 0.5em;
  background-size: calc(100% - 0.5em) 0.03em;
}

.latex-document .tabular tr.cmidrule > td.rule.trim-r {
  background-size: calc(100% - 0.5em) 0.03em;
}

.latex-document .tabular tr.cmidrule > td.rule.trim-l.trim-r {
  background-size: calc(100% - 1em) 0.03em;
}

/* ------------------------------------------------------------ contents */

/*
 * \\tableofcontents (article.cls): \\l@section is bold with a 1.5em number
 * box and \\addvspace{1em} before; \\l@subsection is \\@dottedtocline{2}
 * {1.5em}{2.3em}, \\l@subsubsection {3}{3.8em}{3.2em}. Page numbers sit
 * in a \\@pnumwidth (1.55em) box at the right.
 */
.latex-document .toc p {
  display: flex;
  align-items: baseline;
  text-indent: 0;
  text-align: left;
}

.latex-document .toc-section {
  --before: var(--em-normal);
  font-weight: bold;
}

.latex-document .toc-num {
  flex: none;
  width: 1.5em;
}

.latex-document .toc-subsection {
  padding-left: 1.5em;
}

.latex-document .toc-subsection .toc-num {
  width: 2.3em;
}

.latex-document .toc-subsubsection {
  padding-left: 3.8em;
}

.latex-document .toc-subsubsection .toc-num {
  width: 3.2em;
}

/*
 * \\@dottedtocline's leaders: boxes of a dot (0.278em, 0.106em of it ink)
 * with 4.5mu (0.25em) on each side, lined up from line to line.
 */
.latex-document .toc-leaders {
  flex: 1;
  align-self: baseline;
  height: 0.106em;
  margin-left: 0.3em;
  background: radial-gradient(circle, currentColor 0.05em, transparent 0.06em)
    right bottom / 0.778em 0.106em repeat-x;
}

.latex-document .toc-page {
  flex: none;
  width: 1.55em;
  margin-left: auto;
  text-align: right;
}

/* ------------------------------------------------------------ print */

@media print {
  html,
  body {
    background: none;
    padding: 0;
  }

  /* @page supplies the margins; the page box is exactly the text block. */
  .latex-page {
    width: var(--text-width);
    min-height: 0;
    margin: 0;
    padding: 0;
    box-shadow: none;
    transform: none;
  }
}

/* ------------------------------------------------------------ revisions */

/*
 * A marked-up copy (ADR 0044), printed as journals ask for it: latexdiff's
 * blue underlined additions and red struck deletions. Both differ without
 * colour too.
 */
.latex-document :is(.rev-ins, .rev-ins :is(td, .lst-u, .lst-f)) {
  color: rgb(0 0 200);
  text-decoration: underline 0.5pt;
}

.latex-document :is(.rev-del, .rev-del :is(td, .lst-u, .lst-f)) {
  color: rgb(190 0 0);
  text-decoration: line-through 0.5pt;
}

/* Decorations skip formulas and figures: draw theirs. */
.latex-document .rev-ins math,
.latex-document .rev-del math {
  print-color-adjust: exact;
  background: linear-gradient(currentcolor, currentcolor) no-repeat 0 100% /
    100% 0.5pt;
}

.latex-document .rev-del math {
  background-position: 0 50%;
}

.latex-document .rev-ins img,
.latex-document .rev-del img {
  outline: 1pt solid rgb(0 0 200);
}

.latex-document .rev-del img {
  outline-color: rgb(190 0 0);
  opacity: 0.5;
}

/* ------------------------------------------------------------ bibliography */

/*
 * thebibliography is a list after \\section*{\\refname}. natbib sets
 * \\itemsep = \\bibsep (= \\@listi's \\itemsep + \\parsep) and \\parsep = 0, so
 * the gap between entries is the ordinary li + li rule. Classic article
 * keeps \\@listi's values: the same sum.
 */
.latex-document ul.thebibliography > li > p {
  text-indent: 0;
}

/* Author–year (natbib): \\leftmargin = \\bibhang = 1em, \\itemindent = -1em. */
.latex-document ul.thebibliography.authoryear {
  --lm: 1em;
}

.latex-document ul.thebibliography.authoryear > li > p {
  text-indent: -1em;
}

/*
 * Numbered: \\labelwidth = width of \\@biblabel{#1} = "[#1]",
 * \\leftmargin = \\labelwidth + \\labelsep. In Latin Modern every digit is
 * 1ch wide and each bracket 0.556ch (LM Roman 10: 278/500; 12: 272/490).
 */
.latex-document ul.thebibliography[class*='labels-'] {
  --lm: calc(var(--label-chars) * 1ch + 1.111ch + var(--labelsep));
}
.latex-document ul.thebibliography.labels-1 {
  --label-chars: 1;
}
.latex-document ul.thebibliography.labels-2 {
  --label-chars: 2;
}
.latex-document ul.thebibliography.labels-3 {
  --label-chars: 3;
}
.latex-document ul.thebibliography.labels-4 {
  --label-chars: 4;
}
.latex-document ul.thebibliography.labels-5 {
  --label-chars: 5;
}
.latex-document ul.thebibliography.labels-6 {
  --label-chars: 6;
}

/* natbib's \\newblock: \\hskip .11em on top of the interword space. */
.latex-document .newblock {
  margin-left: 0.11em;
}

/* ------------------------------------------------------------ listings */

/*
 * listings (listings.sty, lstmisc.sty). \\lst@aboveskip and \\lst@belowskip
 * are \\medskipamount; a caption adds \\abovecaptionskip and
 * \\belowcaptionskip, both \\smallskipamount in listings. Lines follow each
 * other at \\baselineskip, like any paragraph.
 */
.latex-document .lstlisting > .lst-code:first-child > .lst-line:first-child {
  --before: var(--medskip);
}

.latex-document .lstlisting > .lst-caption:first-child {
  --before: calc(var(--medskip) + var(--smallskip));
}

.latex-document .lst-caption + .lst-code > .lst-line:first-child,
.latex-document .lst-code + .lst-caption {
  --before: var(--smallskip);
}

.latex-document .lstlisting + * {
  --prev-after: var(--medskip);
}

.latex-document .lstlisting:has(> .lst-caption.below) + * {
  --prev-after: calc(var(--medskip) + var(--smallskip));
}

/* Each line is an \\hbox: no indent, spaces as written, never broken. */
.latex-document .lst-line {
  position: relative;
  text-indent: 0;
  text-align: left;
  white-space: pre;
  word-spacing: normal;
  hyphens: none;
}

/*
 * Fixed columns: a unit of n characters is a box n × basewidth wide; the
 * renderer places each character inside it as \\lst@FillFixed's \\hss
 * would (inline widths and margins, from the CM metrics).
 */
.latex-document .lst-u {
  display: inline-block;
  font-kerning: none;
  font-variant-ligatures: none;
}

.latex-document .lst-sp {
  display: inline-block;
}

/*
 * A visible space (showstringspaces): pdfTeX prints \\char32. In cmtt that
 * is ␣ (drawn here: LM Mono's subset has no U+2423); in cmr it is the short
 * "suppress" stroke.
 */
.latex-document .lst-vs {
  display: inline-block;
  width: 0.2778em;
  height: 0.04em;
  vertical-align: 0.22em;
  background: currentColor;
  rotate: -20deg;
}

.latex-document .tt .lst-vs,
.latex-document .lst-vs:is(.tt *) {
  box-sizing: border-box;
  width: 0.4em;
  height: 0.22em;
  margin: 0 0.0625em;
  vertical-align: -0.1em;
  background: none;
  rotate: none;
  border: 0.045em solid currentColor;
  border-top: 0;
}

/*
 * Line numbers: \\llap{\\normalfont numberstyle{n}\\kern numbersep} at the
 * line's start (numbers=left), or after \\linewidth + numbersep (right).
 * A zero-width box whose content hangs out; line-height 0 so a smaller
 * numberstyle never grows the line.
 */
.latex-document .lst-num {
  display: inline-flex;
  width: 0;
  justify-content: flex-end;
  margin: 0 var(--lst-numbersep) 0 calc(-1 * var(--lst-numbersep));
  line-height: 0;
  vertical-align: baseline;
  font-family: var(--rm-family), serif;
  font-weight: normal;
  font-style: normal;
  white-space: nowrap;
}

.latex-document .lst-num.right {
  justify-content: flex-start;
  margin: 0;
  left: calc(100% + var(--lst-numbersep));
  position: relative;
}

/*
 * Framed listings, measured against pdflatex (fixtures/listings-basic):
 * the first baseline is \\lineskip + framerule + framesep + 0.7 \\baselineskip
 * below \\lst@aboveskip; after the frame, the next baseline is \\lst@belowskip
 * + its \\baselineskip below the last line's strut depth (0.3 \\baselineskip),
 * the frame's own rule and sep not counting.
 */
.latex-document
  .lstlisting
  > .lst-code[class*='frame-']:first-child
  > .lst-line:first-child {
  --before: calc(
    var(--medskip) + 1pt + var(--lst-framerule) + var(--lst-framesep) - 0.3 *
      var(--blh)
  );
}

.latex-document .lst-code[class*='frame-'] {
  padding-bottom: calc(0.3 * var(--lh));
}

/*
 * Frames: listings draws the side rules per line, each over the line's
 * strut box (0.7/0.3 \\baselineskip around the baseline), with framesep
 * and framerule outside \\linewidth; the top and bottom rules close the
 * box framesep beyond the first and last lines. Rules are gradients of
 * exact thickness (borders under 1px round up).
 */
.latex-document .lst-code[class*='frame-'] > .lst-line::before {
  --out: calc(var(--lst-framesep) + var(--lst-framerule));
  content: '';
  position: absolute;
  top: calc(0.3 * var(--blh) - var(--b));
  height: var(--blh);
  left: calc(-1 * var(--out));
  right: calc(-1 * var(--out));
  pointer-events: none;
}

.latex-document .lst-code.frame-single > .lst-line::before,
.latex-document .lst-code.frame-leftline > .lst-line::before {
  background: linear-gradient(currentColor, currentColor) left /
    var(--lst-framerule) 100% no-repeat;
}

.latex-document .lst-code.frame-single > .lst-line::before {
  background:
    linear-gradient(currentColor, currentColor) left / var(--lst-framerule) 100%
      no-repeat,
    linear-gradient(currentColor, currentColor) right / var(--lst-framerule)
      100% no-repeat;
}

.latex-document
  .lst-code:is(.frame-single, .frame-lines, .frame-topline)
  > .lst-line:first-child::before {
  top: calc(0.3 * var(--blh) - var(--b) - var(--out));
  height: calc(var(--blh) + var(--out));
  border-top: 0 solid;
  box-shadow: inset 0 var(--lst-framerule) currentColor;
}

.latex-document
  .lst-code:is(.frame-single, .frame-lines, .frame-bottomline)
  > .lst-line:last-child::before {
  height: calc(var(--blh) + var(--out));
  box-shadow: inset 0 calc(-1 * var(--lst-framerule)) currentColor;
}

.latex-document
  .lst-code:is(.frame-single, .frame-lines)
  > .lst-line:only-child::before {
  height: calc(var(--blh) + 2 * var(--out));
  box-shadow:
    inset 0 var(--lst-framerule) currentColor,
    inset 0 calc(-1 * var(--lst-framerule)) currentColor;
}

/* ------------------------------------------------------------ algorithms */

/*
 * algorithmic (algorithmicx.sty) is a list (ADR 0016): \\itemsep, \\parsep
 * and \\partopsep 0, \\topsep 0.2em, \\labelsep 0.5em, \\labelwidth 1.2em
 * when numbered ([n], n > 0) and 0.5em when not, \\leftmargin =
 * \\labelwidth + \\labelsep; \\algorithmicindent 1.5em per level. Each line
 * is an \\item: its label hangs in the margin; \\hskip\\ALG@tlm indents the
 * text by its depth (only the first line, should it wrap).
 */
.latex-document .algorithmic {
  --alg-labelwidth: 0.5em;
  --before: 0.2em;
}

.latex-document .algorithmic.numbered {
  --alg-labelwidth: 1.2em;
}

.latex-document .algorithmic + * {
  --prev-after: 0.2em;
}

.latex-document .alg-line {
  --alg-leftmargin: calc(var(--alg-labelwidth) + 0.5em);
  padding-left: var(--alg-leftmargin);
  text-indent: 0;
  /* Items set at natural spacing; ragged when it wraps (\\parfillskip). */
  word-spacing: normal;
  hyphens: manual;
}

.latex-document .alg-text {
  margin-left: calc(var(--alg-depth, 0) * 1.5em);
}

/*
 * \\alglinenumber: \\footnotesize n:, right-aligned in \\labelwidth, then
 * \\labelsep. A zero-net-width box (line-height 0, so the smaller size
 * never moves the line).
 */
.latex-document .alg-num {
  display: inline-flex;
  justify-content: flex-end;
  width: var(--alg-labelwidth);
  margin: 0 0.5em 0 calc(-1 * var(--alg-leftmargin));
  line-height: 0;
  vertical-align: baseline;
  white-space: nowrap;
}

/*
 * \\Require/\\Ensure: \\item[\\textbf{Require:}], wider than \\labelwidth, so
 * it starts at the line's start and the text follows after \\labelsep.
 */
.latex-document .alg-label {
  /* Its TeX width is set inline (src/render/extent.ts textWidth). */
  display: inline-block;
  white-space: nowrap;
  margin: 0 0.5em 0 calc(-1 * var(--alg-leftmargin));
}

/* \\algorithmiccomment: \\hfill\\(\\triangleright\\) text, flush right. */
.latex-document .alg-comment {
  float: right;
}

/*
 * cmmi10's \\triangleright is a small open triangle: 0.5em wide, from
 * 0.035em to 0.465em (tftopl). Latin Modern Math has none that small: its
 * U+25B7 spans −0.178em to 0.678em, 0.858em wide (U+25B9, unicode-math's
 * \\smalltriangleright, is not in the font). Half size, raised 0.124em and
 * widened to 0.5em matches cmmi's box.
 */
.latex-document .alg-comment > math:first-child {
  font-size: 50%;
  vertical-align: 0.248em;
  margin-right: 0.142em;
}

/*
 * The algorithm float (algorithm.sty, float.sty \\fs@ruled):
 *   \\hrule height.8pt \\kern2pt, the caption, \\kern2pt\\hrule\\kern2pt,
 *   the body, \\kern2pt\\hrule.
 * After a rule \\prevdepth is −1000pt, so no interline glue: the caption's
 * and the first line's baselines sit their own height below (--cap-h,
 * --alg-h, from the glyphs; src/render/extent.ts), and each rule sits its
 * line's depth (--cap-d, --alg-d) below. The body is a minipage
 * (\\@setminipage): no \\topsep above its list, \\topsep below it.
 */
.latex-document .float.algorithm {
  /* Rules of exact thickness: a border would be rounded to device pixels. */
  background: linear-gradient(currentColor, currentColor) top / 100%
    var(--ruled-top) no-repeat;
  padding-top: calc(var(--ruled-top) + var(--ruled-kern));
}

/*
 * The caption's baseline sits its height below the kern. Negative skips
 * must set --prev-after too: the margin takes the larger of the two.
 */
.latex-document .float.algorithm > .alg-caption:first-child {
  --before: calc(var(--cap-h) - var(--blh));
  --prev-after: var(--before);
  display: block;
  margin-left: 0;
  margin-right: 0;
}

/*
 * \\floatc@ruled: {\\bfseries Algorithm n} text: no colon, no extra space;
 * the label in a box of its TeX width.
 */
.latex-document .alg-caption .caption-label {
  display: inline-block;
  white-space: nowrap;
  margin-right: 0;
}

.latex-document .float.algorithm > .algorithmic {
  --before: 0pt;
  background: linear-gradient(currentColor, currentColor) bottom / 100%
    var(--hrule) no-repeat;
  padding-bottom: calc(var(--alg-d) + 0.2em + var(--ruled-kern) + var(--hrule));
}

/* \\@fs@mid after the caption: \\kern2pt \\hrule \\kern2pt. */
.latex-document .float.algorithm > .alg-caption + .algorithmic {
  --before: calc(var(--cap-d) + var(--ruled-kern));
}

/* [H] with no caption still has it (\\@floatcapt is \\vbox{}, not void). */
.latex-document .float.algorithm.H.nocaption > .algorithmic {
  --before: var(--ruled-kern);
}

.latex-document .float.algorithm > .alg-caption + .algorithmic,
.latex-document .float.algorithm.H.nocaption > .algorithmic {
  background:
    linear-gradient(currentColor, currentColor) top / 100% var(--hrule)
      no-repeat,
    linear-gradient(currentColor, currentColor) bottom / 100% var(--hrule)
      no-repeat;
  padding-top: calc(var(--hrule) + var(--ruled-kern));
}

.latex-document .float.algorithm > .algorithmic > .alg-line:first-child {
  --before: calc(var(--alg-h) - var(--blh));
  --prev-after: var(--before);
}

/* ------------------------------------------------------------ elsarticle */

/*
 * elsarticle.cls (ADR 0018), preprint mode. Every skip below is the class's
 * own, checked against fixtures/elsarticle-basic.
 *
 * Title block (\\pprintMaketitle, in a center environment): \\Large title,
 * \\vskip18pt, \\normalsize authors, \\vskip10pt, \\footnotesize\\itshape
 * addresses, \\vskip36pt, \\hrule, \\vskip12pt, the abstract and keyword boxes
 * each followed by \\vskip10pt, \\hrule, \\vskip12pt. A rule leaves no
 * interline glue, and the unboxed abstract and keywords bring none either,
 * so those skips run from the previous line's depth (a descender, 0.194em)
 * to the next line's height (an ascender, 0.694em).
 */
.latex-document .els-frontmatter {
  text-align: center;
  hyphens: manual;
}

.latex-document .els-title {
  --bfs: var(--fs-Large);
  --blh: var(--lh-Large);
  word-spacing: normal;
  font-family: 'LM Roman 17', 'LM Roman 12', serif;
}

.latex-document .els-authors {
  --before: 18pt;
  word-spacing: normal;
}

.latex-document .els-authors .author {
  display: inline;
  padding: 0;
}

.latex-document .els-authors .author + .author {
  margin-left: 0;
}

/*
 * \\textsuperscript: math's superscript, in \\sf@size (8pt for 12pt text,
 * 7pt for 10pt), raised by cmsy's sup1 (\\fontdimen13, 0.413 of the size).
 */
.latex-document .els-frontmatter sup {
  font-size: calc(var(--sf-ratio, 0.7) * var(--fs));
  vertical-align: calc(0.4129 * var(--fs));
  line-height: 0;
}

.latex-document .els-authors sup {
  --sf-ratio: calc(var(--fs-scriptsize) / var(--fs));
}

.latex-document .els-addresses {
  --fs: var(--fs-footnotesize);
  --lh: var(--lh-footnotesize);
  font-style: italic;
  /* cmti10: the 10pt design, whatever the document size. */
  font-family: 'LM Roman 10', serif;
  /*
   * Unhinted, unsnapped glyph advances: the CI browser otherwise rounds each
   * advance to a whole pixel, which moves these long centred lines by up to
   * 1.5pt (measured; with it the pinned image matches the host).
   */
  text-rendering: geometricPrecision;
}

.latex-document .els-addresses > p:first-child {
  --before: 10pt;
}

.latex-document .els-addresses > p {
  text-indent: 0;
  text-align: center;
  /* Centred lines keep their natural spaces (no justification shrink). */
  word-spacing: normal;
}

.latex-document .els-rule {
  box-sizing: border-box;
  height: 0.4pt;
  margin: calc(10pt + 0.194em) 0 0;
  border: 0;
  background: currentColor;
}

.latex-document .els-addresses + .els-rule {
  margin-top: calc(36pt + 0.194 * var(--fs-footnotesize));
}

.latex-document .els-rule + * > .els-abstract-title:first-child,
.latex-document .els-rule + .els-keywords {
  --before: calc(12pt + 0.694em - var(--blh));
}

.latex-document .els-abstract {
  display: flow-root;
  text-align: justify;
}

.latex-document .els-abstract-title {
  font-weight: bold;
  text-align: left;
  text-indent: 0;
}

/* "Abstract" \\par\\medskip, then the text. */
.latex-document .els-abstract-title + p {
  --before: var(--medskip);
}

.latex-document .els-abstract + .els-keywords {
  --before: calc(10pt + 0.194em + 0.694em - var(--blh));
}

/* Keywords are \\raggedright. */
.latex-document .els-keywords {
  text-align: left;
  text-indent: 0;
  word-spacing: normal;
}

/* The title opens the page: its baseline is \\topskip down, like a heading's. */
.latex-document > .els-frontmatter:first-child > .els-title:first-child {
  margin-top: calc(var(--lh) - var(--blh) + var(--b));
}

/* After the title block: \\hrule\\vskip12pt, then \\section's 18pt replaces
   the 12pt (\\addvspace), counted from the rule. */
.latex-document .els-frontmatter + * {
  --prev-after: 0pt;
}

.latex-document.elsarticle .els-frontmatter + h2 {
  --before: calc(18pt + 0.694em - var(--blh));
}

/*
 * Headings (elsarticle.cls \\section …): the normal size, bold sections and
 * italic subsections, the number followed by a dot and \\hskip 0.5em (in the
 * heading font's quad). Skips 18pt/9pt, 12pt/3pt, 12pt/1pt.
 */
.latex-document.elsarticle h2,
.latex-document.elsarticle h3,
.latex-document.elsarticle h4 {
  --bfs: var(--fs);
  --blh: var(--lh);
  font-family: var(--rm-family), serif;
}

.latex-document.elsarticle h2 {
  --before: 18pt;
}

.latex-document.elsarticle :is(h3, h4) {
  --before: 12pt;
  font-weight: normal;
  font-style: italic;
}

.latex-document.elsarticle h2 .secnum {
  margin-right: calc(0.5em * var(--quad-bf));
}

.latex-document.elsarticle :is(h3, h4) .secnum {
  margin-right: calc(0.5em * var(--quad-it));
}

.latex-document.elsarticle h2 + * {
  --prev-after: 9pt;
}

.latex-document.elsarticle h3 + * {
  --prev-after: 3pt;
}

.latex-document.elsarticle h4 + * {
  --prev-after: 1pt;
}

.latex-document .els-email {
  text-indent: 0;
}

/* ------------------------------------------------------------ theorems */

/*
 * latex.ltx \\@begintheorem: a \\trivlist whose label is the heading, with
 * \\labelsep before the text.
 */
.latex-document .theorem {
  --before: calc(var(--topsep) + var(--partopsep));
  display: flow-root;
  margin-top: max(var(--before), var(--prev-after));
}

.latex-document .theorem + * {
  --prev-after: calc(var(--topsep) + var(--partopsep));
}

.latex-document .theorem > p:first-child {
  text-indent: 0;
}

.latex-document .theorem-head {
  margin-right: var(--labelsep);
}

.latex-document .theorem-head.bf {
  font-weight: bold;
}

.latex-document .theorem-head.it {
  font-style: italic;
}

/*
 * amsthm.sty sets \\@topsep itself, to \\topsep without \\partopsep, or half
 * of it for remarks. A proof is a plain \\trivlist with a \\topsep of 6pt.
 */
.latex-document .plain-skip {
  --before: var(--topsep);
}

.latex-document .plain-skip + * {
  --prev-after: var(--topsep);
}

.latex-document .remark-skip {
  --before: calc(0.5 * var(--topsep));
}

.latex-document .remark-skip + * {
  --prev-after: calc(0.5 * var(--topsep));
}

.latex-document .proof-skip {
  --before: calc(6 * var(--pt) + var(--partopsep));
}

.latex-document .proof-skip + * {
  --prev-after: calc(6 * var(--pt) + var(--partopsep));
}

/* The note, and the number, are upright medium (\\thm@notefont, \\@upn). */
.latex-document .theorem-note.rm {
  font-weight: normal;
  font-style: normal;
}

/* \\qed: at the right margin, on a line of its own if it doesn't fit. */
.latex-document .qed {
  float: right;
  height: 0;
  font-family: 'Latin Modern Math', math;
  font-style: normal;
}

/*
 * report.cls: chapters, and pages of their own for the title and abstract
 * (ADR 0074). Its headings are article's, one level down.
 */

/* ------------------------------------------------------------ own pages */

/* titlepage: no page number (\\thispagestyle{empty}), and 1 on the next. */
.latex-document .titlepage {
  page: titlepage;
  /* A line short of the page, or rounding would start another. */
  height: calc(var(--text-height) - var(--lh));
  margin: 0;
}

/*
 * \\maketitle and the abstract: \\null\\vfil … \\vfil\\null, and \\newpage adds a
 * \\vfil too, so there is twice as much space below as above.
 */
.latex-document :is(.maketitle, .abstract).titlepage {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  /* The two \\null's: \\topskip, and a line less the one left off. */
  padding-top: calc(var(--first-line-offset) + var(--lh));
}

.latex-document .titlepage:first-child {
  /* The document starts --first-line-offset up. */
  margin-top: calc(-1 * var(--first-line-offset));
}

.latex-document :is(.maketitle, .abstract).titlepage::before {
  flex: 1;
  content: '';
}

.latex-document :is(.maketitle, .abstract).titlepage::after {
  flex: 2;
  content: '';
}

/* What \\end{center} leaves. */
.latex-document .titlepage .date {
  padding-bottom: calc(var(--topsep) + var(--partopsep));
}

/* \\vskip 60pt, which \\begin{center}'s \\addvspace doesn't add to. */
.latex-document .titlepage .title {
  --before: calc(60 * var(--pt));
}

.latex-document .titlepage + .pagebreak,
.latex-document .pagebreak:has(+ .titlepage) {
  page: titlepage;
}

/* Each titlepage is number 1, and so is the page after it. */
@page titlepage {
  counter-increment: page 0;

  @bottom-center {
    content: none;
  }
}

/* \\vskip 3em and 1.5em, between lines of \\baselineskip. */
.latex-document .titlepage .authors {
  --before: calc(3 * var(--em-normal));
}

.latex-document .titlepage .date {
  --before: calc(1.5 * var(--em-normal));
}

/* The abstract: a heading in a center environment, then ordinary text. */
.latex-document .titlepage .abstract-title {
  --before: calc(var(--topsep) + var(--partopsep));
}

.latex-document .titlepage .abstract-body > p:first-child {
  --prev-after: calc(var(--topsep) + var(--partopsep));
}

.latex-document .abstract.titlepage {
  --fs: var(--fs-normalsize);
  --lh: var(--lh-normalsize);
  font-size: var(--fs);
  line-height: var(--lh);
}

.latex-document .abstract.titlepage .abstract-body {
  margin-left: 0;
  margin-right: 0;
}

.latex-document .abstract.titlepage .abstract-body > p {
  text-indent: var(--parindent);
}

.latex-document .abstract.titlepage .abstract-body > p:first-child {
  text-indent: 0;
}

/* ------------------------------------------------------------ chapters */

/*
 * \\@makechapterhead: \\vspace*{50pt}, "Chapter 1" in \\huge, \\vskip 20pt, the
 * title in \\Huge, \\vskip 40pt. The first line is a \\baselineskip below the
 * space, which starts \\topskip down the page.
 */
.latex-document.report h2.chapter {
  --bfs: var(--fs-Huge);
  --blh: var(--lh-Huge);
  --less: 0pt;
  --chapter-before: calc(var(--lh) + 50 * var(--pt) - var(--less));
  --before: var(--chapter-before);
}

/* The line below the baseline is less for \\huge than for \\Huge (--b). */
.latex-document.report h2.chapter:has(.chapter-number) {
  --less: calc(
    (var(--lh-Huge) + var(--fs-Huge) - var(--lh-huge) - var(--fs-huge)) / 2 -
      0.806 * (var(--fs-Huge) - var(--fs-huge))
  );
}

.latex-document .chapter-number {
  display: block;
  margin-bottom: calc(20 * var(--pt) + var(--less));
  font-size: var(--fs-huge);
  line-height: var(--lh-huge);
}

.latex-document.report h2.chapter + * {
  --prev-after: calc(40 * var(--pt));
}

/* \\l@chapter's \\vskip 1em adds to that; \\listoffigures has only the 40pt. */
.latex-document.report h2.chapter + .toc > p {
  --prev-after: 0pt;
}

.latex-document.report h2.chapter + .toc > p:first-child {
  --prev-after: calc(40 * var(--pt));
}

.latex-document.report h2.chapter + .toc > .toc-section:first-child {
  --prev-after: calc(40 * var(--pt) + var(--em-normal));
}

/* \\@chapter puts \\addvspace{10pt} in the lists of figures and tables. */
.latex-document .toc-chapter-gap:not(:first-child) {
  --before: calc(10 * var(--pt));
}

/* \\vspace* stays at the top of a page, unlike a heading's own skip. */
.latex-document.report > h2.chapter:first-child {
  margin-top: calc(var(--chapter-before) + var(--b));
}

@media print {
  .latex-document.report > .pagebreak + h2.chapter {
    margin-top: calc(
      var(--chapter-before) + var(--b) + var(--first-line-offset)
    );
  }
}

/* ------------------------------------------------------------ headings */

.latex-document.report h3 {
  --bfs: var(--fs-Large);
  --blh: var(--lh-Large);
  --before: var(--section-before);
}

.latex-document.report h3 + * {
  --prev-after: var(--section-after);
}

.latex-document.report h4 {
  --bfs: var(--fs-large);
  --blh: var(--lh-large);
  font-family: 'LM Roman 12', serif;
}

.latex-document.report h4 .secnum {
  margin-right: 1.125em;
}

.latex-document.report h5 {
  --bfs: var(--fs);
  --blh: var(--lh);
  --before: var(--subsection-before);
  --b: calc((var(--blh) + var(--bfs)) / 2 - 0.806 * var(--bfs));
  margin: calc(max(var(--before), var(--prev-after)) + var(--b)) 0
    calc(-1 * var(--b));
  font-size: var(--bfs);
  line-height: var(--blh);
  text-align: left;
  break-after: avoid;
}

.latex-document.report h5 + * {
  --prev-after: var(--subsection-after);
}

/*
 * llncs.cls (Springer's Lecture Notes in Computer Science, ADR 0073).
 * Skips are llncs.cls 2.24's, in TeX points (--pt).
 */

/* ------------------------------------------------------------ title page */

/* \\begin{center}: \\topsep at the top of a page is discarded. */
.latex-document.llncs header.maketitle {
  text-align: center;
  word-spacing: normal;
  /* No glyph rounded to whole pixels: it adds up in long centred lines. */
  text-rendering: geometricPrecision;
}

/* {\\Large\\bfseries \\@title \\par}\\vskip .8cm */
.latex-document .llncs-title {
  --bfs: var(--fs-Large);
  --blh: var(--lh-Large);
  font-weight: bold;
  font-family: 'LM Roman 12', serif;
}

/* The page's first line: \\topskip down, whatever its size (base.css). */
.latex-document.llncs > header.maketitle:first-child > .llncs-title {
  margin-top: calc(var(--lh) - var(--blh) + var(--b));
}

/* \\vskip -.65cm {\\large\\bfseries \\@subtitle \\par}\\vskip .8cm */
.latex-document .llncs-subtitle {
  --bfs: var(--fs-large);
  --blh: var(--lh-large);
  --before: 0.15cm;
  font-weight: bold;
  font-family: 'LM Roman 12', serif;
}

.latex-document .llncs-authors {
  --before: 0.8cm;
}

.latex-document .llncs-authors .author {
  display: inline;
  padding: 0;
  margin: 0;
}

/* \\vskip.35cm, then {\\small\\institutename}. */
.latex-document .llncs-institutes {
  --fs: var(--fs-small);
  --lh: var(--lh-small);
  --before: 0.35cm;
  display: flow-root;
  margin-top: var(--before);
  font-size: var(--fs);
}

.latex-document .llncs-institutes p {
  text-indent: 0;
  word-spacing: normal;
}

/*
 * $^{1}$: cmr7 in the text and cmr6 in \\small, whose digits are 0.569em and
 * 0.611em wide (LM Roman 10's are 0.5em), then \\scriptspace (0.5pt).
 */
.latex-document.llncs sup:not(.footnote-mark) {
  margin-right: calc(0.5 * var(--pt));
  font-size: 0.7em;
  line-height: 0;
  letter-spacing: 0.069em;
  vertical-align: 0.519em;
}

/* \\enspace: half an em of \\small. */
.latex-document.llncs sup.inst-number {
  margin-right: calc(0.5 * var(--fs-small) + 0.5 * var(--pt));
  font-size: 0.6667em;
  letter-spacing: 0.111em;
  vertical-align: 0.62em;
}

/* ------------------------------------------------------------ small type */

/* \\small is 9pt here, and TeX sets it in cmr9. */
.latex-document.llncs
  :is(
    .llncs-institutes,
    .abstract,
    .credits,
    .float,
    .footnotes,
    ul.thebibliography
  ) {
  --rm-family: 'LM Roman 9';
  font-family: var(--rm-family), serif;
}

/* ------------------------------------------------------------ abstract */

/*
 * A list with \\leftmargin 1cm each side and \\topsep 0.35cm more than usual
 * (8pt, and \\partopsep 2pt), added to what \\end{center} left (10pt).
 */
.latex-document.llncs .abstract {
  --before: calc(20 * var(--pt) + 0.35cm);
  margin-left: 1cm;
  margin-right: 1cm;
}

.latex-document.llncs .abstract p {
  text-indent: 0;
}

.latex-document .abstract-label {
  margin-right: 0.5em;
}

.latex-document.llncs .abstract + * {
  --prev-after: calc(10 * var(--pt) + 0.35cm);
}

/* \\addvspace\\baselineskip \\noindent\\keywordname\\enspace */
.latex-document.llncs .keywords {
  --before: var(--lh);
}

.latex-document .keywords > .bf {
  margin-right: 0.5em;
}

/* ------------------------------------------------------------ headings */

/* \\section 18pt/12pt in \\large; \\subsection 18pt/8pt in \\normalsize. */
.latex-document.llncs h2 {
  --bfs: var(--fs-large);
  --blh: var(--lh-large);
  --before: calc(18 * var(--pt));
}

.latex-document.llncs h2 + * {
  --prev-after: calc(12 * var(--pt));
}

.latex-document.llncs h3 {
  --bfs: var(--fs);
  --blh: var(--lh);
  --before: calc(18 * var(--pt));
  font-family: var(--rm-family), serif;
}

.latex-document.llncs h3 + * {
  --prev-after: calc(8 * var(--pt));
}

.latex-document.llncs h3 .secnum {
  margin-right: 1.15em;
}

/* \\subsubsection 18pt, \\paragraph 12pt; both run in, 0.5em before the text. */
.latex-document.llncs p.runin:has(> .subsubsection) {
  --before: calc(18 * var(--pt));
}

.latex-document.llncs p.runin {
  --before: calc(12 * var(--pt));
}

.latex-document.llncs .runin-heading {
  margin-right: 0.5em;
}

.latex-document.llncs .runin-heading:is(.paragraph, .subparagraph) {
  font-weight: normal;
  font-style: italic;
}

/* credits: \\small, with \\subsubsection 12pt and \\paragraph 8pt before. */
.latex-document .credits {
  --fs: var(--fs-small);
  --lh: var(--lh-small);
  display: flow-root;
  font-size: var(--fs);
}

.latex-document.llncs .credits p.runin {
  --before: calc(8 * var(--pt));
}

.latex-document.llncs .credits p.runin:has(> .subsubsection) {
  --before: calc(12 * var(--pt));
}

/* ------------------------------------------------------------ lists */

/* \\leftmargini to \\leftmarginiv are 17pt; inner lists have no \\topsep. */
.latex-document.llncs :is(ul, ol) :is(ul, ol) {
  --lm: var(--leftmargin-1);
  --before: 0pt;
}

.latex-document.llncs ul.itemize > li > p > .item-label {
  font-weight: bold;
}

/* ------------------------------------------------------------ floats */

/* \\@floatboxreset: \\small. \\intextsep and \\textfloatsep are 8mm. */
.latex-document.llncs .float {
  --fs: var(--fs-small);
  --lh: var(--lh-small);
  --intextsep: 8mm;
  --tabcolsep: calc(1.4 * var(--pt));
  font-size: var(--fs);
}

.latex-document.llncs {
  --tabcolsep: calc(1.4 * var(--pt));
}

.latex-document.llncs .float + * {
  --intextsep: 8mm;
}

/* {\\bfseries Table 1.} text; \\frenchspacing, so no extra after the dot. */
.latex-document.llncs .caption-label {
  margin-right: 0;
  font-weight: bold;
}

/* table: \\abovecaptionskip 0, \\belowcaptionskip 10pt. */
.latex-document.llncs .float.table {
  --abovecaptionskip: 0pt;
}

/* Less than nothing: the caption's own height, from the float's top. */
.latex-document.llncs .float.table .caption:first-child {
  --before: calc(0.694em - var(--blh));
  --prev-after: var(--before);
}

.latex-document.llncs .float.table .caption + :not(.centering),
.latex-document.llncs .float.table .caption + .centering > :first-child {
  --prev-after: calc(10 * var(--pt));
}

/* A tabular's own space (base.css) comes after the skip. */
.latex-document.llncs .float.table .caption + .tabular,
.latex-document.llncs
  .float.table
  .caption
  + .centering
  > .tabular:first-child {
  --prev-after: calc(11 * var(--pt) + 0.194em);
}

/* ------------------------------------------------------------ theorems */

/* \\@spthm: \\topsep 7pt. */
.latex-document.llncs .theorem {
  --topsep: calc(7 * var(--pt));
}

/* ------------------------------------------------------------ references */

.latex-document.llncs ul.thebibliography {
  --fs: var(--fs-small);
  --lh: var(--lh-small);
  font-size: var(--fs);
}

/* \\labelwidth is the width of "9.", or "99.", and \\labelsep .5em. */
.latex-document.llncs ul.thebibliography[class*='labels-'] {
  --lm: calc(var(--label-chars) * 1ch + 0.278em + var(--labelsep));
}

/*
 * IEEEtran.cls (IEEE's journals and conferences, ADR 0076). Skips are
 * IEEEtran.cls 1.8b's; its 1ex is Times's, 0.45em.
 */

.latex-document.ieee {
  --ex: calc(0.45 * var(--fs));
  /* \\intextsep 0.85\\baselineskip */
  --intextsep: calc(0.85 * var(--lh-normalsize));
  --abovecaptionskip: calc(0.5 * var(--lh-normalsize));
  --displayskip: calc(1.5 * var(--ex));
  /* \\@IEEEinterspaceratioM: .35em between words, where Times has .25. */
  word-spacing: 0.1em;
  /* Glyphs at their own widths: Times's, rounded to pixels, add up wide. */
  text-rendering: geometricPrecision;
}

/*
 * It shrinks to .23em, and columns this narrow need most of that: Times's
 * own .25em is where justified lines start (0.01 to -0.015em all break the
 * fixtures' lines as pdflatex does).
 */
.latex-document.ieee p {
  word-spacing: normal;
}

.latex-document.ieee
  :is(.center, .flushleft, .flushright, .centering, .raggedright, .raggedleft)
  p {
  word-spacing: 0.1em;
}

/* Small capitals aren't in the class's list: their .25em stays. */
.latex-document.ieee :is(.sc, h2, .float.table .caption) {
  font-family: 'Termes Caps', serif;
  word-spacing: normal;
}

.latex-document .uppercase {
  text-transform: uppercase;
}

.latex-document .lowercase {
  text-transform: lowercase;
}

/* ------------------------------------------------------------ title page */

/*
 * The space under it is PreviewFrame's, measured (\\IEEEquantizevspace). The
 * title itself ends with the depth of its last line, \\sublargesize's .217em,
 * and half a line.
 */
.latex-document.ieee.twocolumn > header.maketitle {
  --title-after: calc(2.387 * var(--pt) + 0.5 * var(--lh));
  margin-bottom: var(--title-gap, var(--lh));
}

/*
 * \\IEEEtitletopspace (0.5\\baselineskip) and 0.2em over the letters of a
 * line in \\Huge, .683em tall: nothing here is \\topskip or a \\baselineskip.
 */
.latex-document .ieee-title {
  --bfs: var(--fs-Huge);
  --blh: var(--lh-Huge);
  margin-top: calc(
    0.5 * var(--lh) + 0.2 * var(--fs) + 0.683 * var(--bfs) - var(--blh) +
      var(--b)
  );
}

/* \\vskip1.0em\\par, then \\sublargesize. */
.latex-document .ieee-authors {
  --bfs: calc(11 * var(--pt));
  --blh: calc(13.4 * var(--pt));
  --before: var(--fs);
}

.latex-document.ieee .fm-line {
  word-spacing: 0.1em;
}

/*
 * Columns, with an \\hfill before, between and after them. Their lines are
 * rows with a strut 2.6ex (names) or 2.75ex tall, .3 of it depth, and each
 * column ends with an empty row.
 */
.latex-document.ieee.conference > header.maketitle {
  --title-after: calc(1.3 * 2.75 * var(--ex) + 0.5 * var(--lh));
}

.latex-document .ieee-columns {
  display: flex;
  justify-content: space-evenly;
  /* An empty line, \\@IEEEauthorblockconfadjspace (-.25em), and the line. */
  margin-top: calc(0.75 * var(--fs) + 2 * var(--lh) - 12.87 * var(--pt));
}

.latex-document .ieee-columns .author {
  display: block;
  margin: 0;
  padding: 0;
}

.latex-document .ieee-columns p {
  text-indent: 0;
  word-spacing: 0.1em;
}

.latex-document .ieee-name {
  --bfs: calc(11 * var(--pt));
  --blh: calc(2.6 * 0.45 * var(--bfs));
}

.latex-document .ieee-affiliation {
  --blh: calc(2.75 * var(--ex));
}

.latex-document .ieee-name + .ieee-affiliation {
  --before: calc(0.3 * (12.87 * var(--pt) - var(--blh)));
}

/* ------------------------------------------------------------ abstract */

/* \\small, bold, and run in: \\textit{Abstract}--- */
.latex-document.ieee .abstract {
  font-weight: bold;
}

.latex-document.ieee .abstract p {
  text-indent: var(--parindent);
}

.latex-document.ieee .abstract .abstract-label {
  margin-right: 0;
}

/* A skip after each, added to what comes next's. */
.latex-document.ieee .abstract {
  padding-bottom: calc(1.34 * var(--ex));
}

.latex-document.ieee.conference .abstract {
  padding-bottom: 0;
}

.latex-document.ieee .abstract.keywords {
  padding-bottom: calc(0.67 * var(--ex));
}

/*
 * \\IEEEPARstart: a bold letter from the top of this line's capitals (.662em)
 * to 1.1\\baselineskip under its baseline, and two lines indented past it.
 * Termes Bold's capitals are .676em tall.
 */
.latex-document .dropcap {
  --drop: calc((0.662 * var(--fs) + 1.1 * var(--lh)) / 0.676);
  float: left;
  font-size: var(--drop);
  line-height: calc(3.2 * var(--lh) + 0.612 * (var(--fs) - var(--drop)));
  height: calc(2 * var(--lh));
  margin-right: calc(0.15 * var(--fs));
  font-weight: bold;
}

.latex-document.ieee p:has(> .dropcap) {
  text-indent: 0;
}

/* ------------------------------------------------------------ headings */

/* \\section 3ex/0.7ex, in small capitals, centred. */
.latex-document.ieee h2 {
  --bfs: var(--fs);
  --blh: var(--lh);
  --before: calc(3 * var(--ex));
  font-weight: normal;
  text-align: center;
}

.latex-document.ieee h3 {
  --bfs: var(--fs);
  --blh: var(--lh);
  --before: calc(3.5 * var(--ex));
  font-family: var(--rm-family), serif;
  font-weight: normal;
  font-style: italic;
}

.latex-document.ieee.conference :is(h2, h3) {
  --before: calc(1.5 * var(--ex));
}

.latex-document.ieee :is(h2, h3) + * {
  --prev-after: calc(0.7 * var(--ex));
}

.latex-document.ieee .secnum {
  margin-right: 0.5em;
}

/* 1) Title: and a) Title:, in the line of the text. */
.latex-document.ieee p.runin {
  --before: 0pt;
  text-indent: 1em;
}

.latex-document.ieee p.runin:has(> :is(.paragraph, .subparagraph)) {
  text-indent: 2em;
}

.latex-document.ieee .runin-heading {
  margin-right: 0.5em;
  font-weight: normal;
  font-style: italic;
}

/* ------------------------------------------------------------ lists */

/* \\IEEElabelindent 1em, the label's own width, \\IEEElabelsep .6em. */
.latex-document.ieee :is(ul, ol):not(.thebibliography) {
  --lm: 2em;
}

/* ------------------------------------------------------------ floats */

.latex-document.ieee .caption {
  word-spacing: 0.1em;
  --bfs: var(--fs-footnotesize);
  --blh: var(--lh-footnotesize);
  text-align: left;
}

/* Fig. 1. and two spaces. */
.latex-document.ieee .caption-label {
  margin-right: 0.35em;
}

.latex-document.ieee.conference .caption {
  text-align: center;
}

/* TABLE I, then the title in small capitals on its own line. */
.latex-document.ieee .float.table .caption {
  text-align: center;
}

.latex-document.ieee .float.table .caption-label {
  display: block;
  font-family: var(--rm-family), serif;
  word-spacing: 0.1em;
  margin-right: 0;
}

.latex-document.ieee .float.table {
  --fs: var(--fs-footnotesize);
  --lh: var(--lh-footnotesize);
  font-size: var(--fs);
}

/* Times's descenders are .217em deep (base.css has Latin Modern's). */
.latex-document.ieee .float:not(.H) {
  --before: calc(var(--intextsep) + 0.217 * var(--fs-normalsize));
}

/* \\@IEEEtabletopskipstrut: the caption's first line is \\topskip tall. */
.latex-document.ieee
  :is(.float.table, .float.table > .centering)
  > .caption:first-child {
  --before: calc(var(--topskip) - var(--blh));
}

/*
 * After the caption, \\addvspace{0.5\\baselineskip} and \\abovecaptionskip;
 * the table is a box with no line's space above it.
 */
.latex-document.ieee .float.table .caption + .tabular,
.latex-document.ieee .float.table .caption + .centering > .tabular:first-child {
  --prev-after: calc(0.5 * var(--lh) + var(--abovecaptionskip));
}

/* ------------------------------------------------------------ theorems */

/* \\@begintheorem's list has no skips. */
.latex-document.ieee .theorem {
  --topsep: 0pt;
}

.latex-document.ieee .theorem + * {
  --prev-after: 0pt;
}

.latex-document.ieee .theorem > p:first-child {
  text-indent: 1em;
}

.latex-document.ieee .theorem:has(.qed) > p:first-child {
  text-indent: 2em;
}

/* ------------------------------------------------------------ back matter */

.latex-document.ieee ul.thebibliography {
  --fs: var(--fs-footnotesize);
  --lh: var(--lh-footnotesize);
  /* \\labelsep is article's here. */
  --labelsep: calc(5 * var(--pt));
  font-size: var(--fs);
}

/* \\section*{References}'s skip, and 0.3\\baselineskip. */
.latex-document.ieee h2 + ul.thebibliography {
  --prev-after: calc(0.7 * var(--ex) + 0.3 * var(--lh));
}

/* Digits are .5em wide in Times, and brackets .333em. */
.latex-document.ieee ul.thebibliography[class*='labels-'] {
  --lm: calc(var(--label-chars) * 0.5em + 0.666em + var(--labelsep));
}

.latex-document.ieee section.footnotes {
  font-family: var(--rm-family), serif;
}

/* \\let\\footnoterule\\relax */
.latex-document.ieee section.footnotes::before {
  border: 0;
}

.latex-document.ieee section.footnotes p.thanks {
  text-indent: 1em;
}

.latex-document .biography {
  --fs: var(--fs-footnotesize);
  --lh: var(--lh-footnotesize);
  --before: calc(2 * var(--lh));
  display: flow-root;
  margin-top: var(--before);
  font-size: var(--fs);
}

.latex-document .biography > p:first-child {
  text-indent: 0;
}

/*
 * acmart.cls (ACM's journals and conferences, ADR 0077). Skips are acmart.cls
 * 2.03's and amsart.cls's, in parts of \\baselineskip. Linux Libertine's
 * descenders are .236em deep, and its ascenders .694em tall, for the boxes
 * TeX sets one under the other without \\baselineskip.
 */

.latex-document.acm {
  /* \\medskipamount and \\bigskipamount */
  --medskip: calc(0.35 * var(--lh-normalsize));
  --bigskip: calc(0.7 * var(--lh-normalsize));
  --displayskip: var(--medskip);
  --jot: calc(0.25 * var(--lh-normalsize));
  --tabcolsep: calc(5 * var(--pt));
  --abovecaptionskip: calc(12 * var(--pt));
  --intextsep: calc(12 * var(--pt));
  /* Glyphs at their own widths, as in ieee.css. */
  text-rendering: geometricPrecision;
}

/*
 * A space of .25em shrinks to .167em, and microtype gives the letters 2%
 * more: the space lines are filled from.
 */
.latex-document.acm p {
  word-spacing: -0.06em;
}

.latex-document.acm .sc {
  font-family: inherit;
  font-variant-caps: small-caps;
}

.latex-document.acm .sf {
  font-family: 'Biolinum', sans-serif;
}

.latex-document.acm :is(.tt, code.verb, pre) {
  font-family: 'Inconsolata', monospace;
}

/* \\urlstyle{rm} */
.latex-document.acm .url {
  font-family: inherit;
}

.latex-document.acm math,
.latex-document.acm .qed {
  font-family: 'Libertinus Math', math;
}

.latex-document.acm a {
  color: inherit;
  text-decoration: none;
}

/* ------------------------------------------------------------ title page */

/* The title's box is as tall as its letters: \\topskip has no part in it. */
.latex-document .acm-title {
  --bfs: var(--fs-LARGE);
  --blh: var(--lh-LARGE);
  margin-top: calc(
    0.694 * var(--bfs) - var(--blh) + var(--b) - var(--first-line-offset)
  );
  font-family: 'Biolinum', sans-serif;
  font-weight: bold;
}

/* A manuscript's page starts higher (printedPage), its \\topskip being 10pt. */
.latex-document.acm.manuscript .acm-title {
  margin-top: calc(
    0.694 * var(--bfs) - var(--blh) + var(--b) + var(--lh) - 10 * var(--pt)
  );
}

.latex-document.acm.journal > header.maketitle {
  text-align: left;
}

.latex-document.acm header.maketitle {
  --title-font: var(--fs-LARGE);
}

.latex-document .acm-subtitle {
  font-family: 'Biolinum', sans-serif;
}

/* \\bigskip and \\medskip between two boxes, with no line between them. */
.latex-document .acm-authors {
  --above: calc(0.236 * var(--title-font) + var(--bigskip) + var(--medskip));
  display: flow-root;
}

.latex-document .acm-authors.level {
  --above: calc(var(--bigskip) + var(--medskip));
}

.latex-document .acm-author {
  --name: var(--fs-large);
  --bfs: var(--fs-small);
  --blh: var(--lh-large);
}

.latex-document .acm-author:first-child {
  --before: calc(var(--above) + 0.657 * var(--name) - var(--blh));
}

.latex-document .acm-author .acm-name {
  font-family: 'Biolinum', sans-serif;
  font-size: var(--name);
  line-height: 0;
}

/* A manuscript's are larger. */
.latex-document.acm.manuscript .acm-author {
  --name: var(--fs-Large);
  --bfs: var(--fs-normalsize);
  --blh: var(--lh-Large);
}

/* The skip after the authors, from the depth of their last line. */
.latex-document.acm.journal > header.maketitle + * {
  --prev-after: calc(var(--medskip) + 2.5 * var(--pt));
}

.latex-document.acm.manuscript > header.maketitle + * {
  --prev-after: calc(var(--medskip) + 3 * var(--pt));
}

.latex-document.acm.journal .abstract p:first-child {
  text-indent: 0;
}

.latex-document.acm.journal .abstract {
  margin-top: var(--prev-after);
}

.latex-document.acm :is(.acm-topmatter, .acm-reference, .acm-received) {
  --bfs: var(--fs-small);
  --blh: var(--lh-small);
  text-indent: 0;
}

.latex-document.acm .acm-topmatter {
  --before: var(--medskip);
}

/* The heading after it all has no skip of its own (\\@afterheading). */
.latex-document.acm .acm-last + * {
  --before: 0pt !important;
  --prev-after: var(--bigskip) !important;
}

.latex-document.acm .acm-received {
  --before: var(--bigskip);
}

.latex-document .acm-bullet {
  word-spacing: normal;
}

/* newtxmath's arrow is wider. */
.latex-document .acm-arrow {
  margin-right: 0.112em;
  font-family: 'Libertinus Math', math;
}

/* ------------------------------------------------------- a conference's */

.latex-document.acm.conference .acm-title {
  --bfs: var(--fs-Huge);
  --blh: var(--lh-Huge);
}

.latex-document.acm.conference header.maketitle {
  --title-font: var(--fs-Huge);
  text-align: center;
}

/* Its line is the title's. */
.latex-document.acm.conference .acm-subtitle {
  --bfs: var(--fs-LARGE);
  --blh: var(--lh-Huge);
}

.latex-document.acm.conference header.maketitle:has(.acm-subtitle) {
  --title-font: var(--fs-LARGE);
}

/* Boxes \\author@bx@wd wide, 1pc apart, in rows 1pc apart. */
.latex-document.acm.conference .acm-authors {
  --columns: 3;
  --gap: calc(12 * var(--pt));
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--gap);
  margin-top: var(--above);
  /* \\leavevmode's \\parindent and \\hspace*{-1em}. */
  margin-left: calc(var(--parindent) - var(--fs));
}

.latex-document.acm.conference .groups-1 {
  --columns: 1;
}

.latex-document.acm.conference :is(.groups-2, .groups-4) {
  --columns: 2;
}

.latex-document .acm-box {
  width: calc((var(--text-width) - var(--gap)) / var(--columns) - var(--gap));
}

.latex-document.acm.conference .acm-authors .acm-name {
  --bfs: var(--fs-LARGE);
  --blh: var(--lh-LARGE);
}

.latex-document.acm.conference .acm-authors .acm-name:first-child {
  --before: calc(0.694 * var(--bfs) - var(--blh));
  --prev-after: var(--before);
}

.latex-document .acm-affiliation {
  --bfs: var(--fs-large);
  --blh: var(--lh-large);
}

.latex-document.acm.twocolumn > header.maketitle {
  --title-after: calc(var(--bigskip) + 0.236 * var(--fs-large));
}

/* ------------------------------------------------------------ headings */

.latex-document.acm h2,
.latex-document.acm h3 {
  --bfs: var(--fs);
  --blh: var(--lh);
  --before: calc(0.75 * var(--lh-normalsize));
  font-family: 'Biolinum', sans-serif;
}

.latex-document.acm h2 {
  text-transform: uppercase;
}

.latex-document.acm.conference :is(h2, h3) {
  --bfs: var(--fs-Large);
  --blh: var(--lh-Large);
  font-family: var(--rm-family), serif;
}

.latex-document.acm :is(h2, h3) + * {
  --prev-after: calc(0.25 * var(--lh-normalsize));
}

.latex-document.acm .secnum {
  margin-right: 1em;
}

.latex-document.acm p.runin {
  --before: calc(0.5 * var(--lh-normalsize));
}

.latex-document.acm p.runin:has(> .paragraph) {
  text-indent: var(--parindent);
}

/* A space of 3.5pt after it. */
.latex-document.acm .runin-heading {
  margin-right: calc(3.5 * var(--pt));
  font-weight: normal;
  font-style: italic;
}

.latex-document.acm .runin-heading.subsubsection {
  font-family: 'Biolinum', sans-serif;
}

/* microtype lets a line's last ")" stick out by a fifth of its width. */
.latex-document.acm .eqno {
  margin-right: -0.0596em;
}

/* ------------------------------------------------------------ lists */

/* newtxmath's \\bullet is wider than Libertine's. */
.latex-document.acm ul.itemize > li > p > .item-label {
  letter-spacing: 0.144em;
}

/* .5\\labelsep and \\@ACM@labelwidth (6.5pt). */
.latex-document.acm :is(ul, ol) :is(ul, ol) {
  --lm: calc(8.5 * var(--pt));
}

/* ------------------------------------------------------------ floats */

.latex-document.acm.journal .caption {
  --bfs: var(--fs-small);
  --blh: var(--lh-small);
  font-family: 'Biolinum', sans-serif;
}

.latex-document.acm.conference .caption {
  font-weight: bold;
}

/* One line at its own width, not a justified paragraph's. */
.latex-document.acm .caption {
  word-spacing: normal;
}

.latex-document.acm .caption-label {
  margin-right: 0;
}

/* The space after its full stop is a sentence's (\\sfcode). */
.latex-document.acm.journal .caption-label {
  margin-right: 0.25em;
}

/*
 * caption.sty: a caption's lines have a strut, .7 and .3 of their height
 * over and under the baseline. A table's is over it (position=top), with
 * \\abovecaptionskip between them.
 */
.latex-document.acm :is(.float, .float > .centering) > .caption:first-child {
  --before: calc(-0.3 * var(--blh));
  --prev-after: var(--before);
}

.latex-document.acm .caption + .tabular,
.latex-document.acm .caption + .centering > .tabular:first-child {
  --caption-lh: var(--lh-normalsize);
  --before: calc(var(--abovecaptionskip) + 0.3 * var(--caption-lh));
}

.latex-document.acm.journal .caption + .tabular,
.latex-document.acm.journal .caption + .centering > .tabular:first-child {
  --caption-lh: var(--lh-small);
}

/* The class centres what is in a float (\\@floatboxreset). */
.latex-document.acm .float {
  --before: calc(var(--intextsep) + 0.236em);
  text-align: center;
}

.latex-document.acm .theorem + .float {
  --before: calc(var(--intextsep) + 0.236em + 0.5 * var(--lh));
}

.latex-document.acm .float + * {
  --prev-after: calc(var(--intextsep) - 0.236em);
}

/* setspace.sty: floats and footnotes are single-spaced. */
.latex-document.acm.manuscript .float {
  --lh-normalsize: calc(11 * var(--pt));
  --lh-small: calc(10 * var(--pt));
  --lh: var(--lh-normalsize);
}

.latex-document.acm.manuscript section.footnotes {
  --lh: calc(8 * var(--pt));
}

/* ------------------------------------------------------------ theorems */

.latex-document.acm .theorem:not(.proof-skip) {
  --before: calc(0.5 * var(--lh));
}

.latex-document.acm .theorem:not(.proof-skip) + * {
  --prev-after: calc(0.5 * var(--lh));
}

.latex-document.acm .theorem > p:first-child {
  text-indent: var(--parindent);
}

.latex-document.acm .theorem-head {
  margin-right: 0.5em;
}

/* ------------------------------------------------------------ back matter */

.latex-document.acm ul.thebibliography {
  --fs: var(--fs-footnotesize);
  --lh: var(--lh-footnotesize);
  font-size: var(--fs);
}

/* Digits are .465em wide, and brackets .298em. */
.latex-document.acm ul.thebibliography[class*='labels-'] {
  --lm: calc(var(--label-chars) * 0.465em + 0.596em + var(--labelsep));
}

.latex-document.acm section.footnotes {
  font-family: var(--rm-family), serif;
}

.latex-document.acm section.footnotes .thanks + p:not(.thanks) {
  --before: calc(0.6 * var(--lh));
}

/*
 * revtex4-2.cls (the American Physical Society's journals, ADR 0078). Skips
 * are REVTeX 4.2f's; for the ones TeX works out for itself, what pdflatex
 * prints is measured. 1cm is 28.45274pt.
 */

.latex-document.revtex {
  --cm: calc(28.45274 * var(--pt));
  --displayskip: calc(10 * var(--pt));
  --tabcolsep: calc(2 * var(--pt));
  /* \\small is cmr9 in a journal's 10pt, and cmr10 in a manuscript. */
  --small-family: 'LM Roman 9';
}

.latex-document.revtex.manuscript {
  --small-family: 'LM Roman 10';
}

.latex-document.revtex
  :is(
    .abstract,
    .revtex-affiliation,
    .revtex-dates,
    h2,
    h3,
    h4,
    .float.table,
    .caption,
    ul.thebibliography,
    section.footnotes
  ) {
  font-family: var(--small-family), serif;
}

/* ------------------------------------------------------------ title page */

/* Centred lines start where their own widths put them. */
.latex-document.revtex > header.maketitle .fm-line {
  position: relative;
  /* Those are drawn higher (see article.ts, risen). */
  top: calc(0.7 * var(--pt));
  text-rendering: geometricPrecision;
}

.latex-document.revtex.preprint > header.maketitle .revtex-authors {
  word-spacing: 0.1em;
}

.latex-document.revtex > header.maketitle {
  /* \\topskip to the next line, from the depth of the abstract's last. */
  --title-before: 0pt;
  --title-after: calc(19.5 * var(--pt) + 0.194 * var(--fs-small));
  /* From the first line's \\baselineskip to \\topskip. */
  --title-up: calc(-1 * var(--lh) - 0.9 * var(--pt));
}

.latex-document.revtex.twocolumn > header.maketitle {
  --title-up: calc(-10.2 * var(--pt));
}

.latex-document.revtex:not(.twocolumn) > header.maketitle + * {
  --prev-after: calc(17.4 * var(--pt));
}

.latex-document.revtex:not(.twocolumn) > header.maketitle + :is(h2, h3, h4) {
  --before: calc(22.1 * var(--pt));
}

.latex-document.revtex.twocolumn.letters > header.maketitle {
  --title-after: calc(20 * var(--pt) + 0.194 * var(--fs-small));
}

/* The first line of the page: its baseline is \\topskip down. */
.latex-document .revtex-title {
  --bfs: var(--fs-large);
  --blh: var(--lh-large);
  margin-top: calc(var(--b) - var(--blh) - var(--title-up));
  font-family: 'LM Roman 12', serif;
  font-weight: bold;
}

.latex-document.revtex header sup {
  line-height: 0;
}

/* \\frontmatter@authorformat: \\parskip 11.5pt, and \\baselineskip 1pt more. */
.latex-document .revtex-authors {
  --blh: calc(var(--lh) + 1 * var(--pt));
  --before: calc(11.5 * var(--pt));
  /* Lines are set to finite glue: spaces are wider the shorter the line. */
  word-spacing: 0.18em;
}

.latex-document .revtex-affiliation {
  --bfs: var(--fs-small);
  --blh: var(--lh-small);
  font-style: italic;
  word-spacing: 0.16em;
}

.latex-document .revtex-affiliation sup {
  font-style: normal;
}

/* superscriptaddress: \\addvspace{3.5pt} before the first. */
.latex-document .revtex-authors + .revtex-affiliation:has(> sup:first-child) {
  --before: calc(3.5 * var(--pt));
}

.latex-document .revtex-collaboration {
  --blh: var(--lh);
}

.latex-document .revtex-dates {
  --bfs: var(--fs-small);
  --blh: var(--lh-small);
}

.latex-document.revtex.preprint .revtex-affiliation {
  --bfs: var(--fs);
  --blh: calc(var(--lh) + 1 * var(--pt));
  word-spacing: 0.06em;
}

.latex-document.revtex.tight .revtex-affiliation {
  --before: calc(11.5 * var(--pt));
}

/* Straight after the authors. */
.latex-document.revtex .revtex-authors + .abstract {
  --before: calc(9.7 * var(--pt));
}

/* 400pt wide, in \\small. */
.latex-document.revtex .abstract {
  --fs: var(--fs-small);
  --before: calc(6.5 * var(--pt));
  --parindent: 1em;
  width: calc(400 * var(--pt));
  margin-left: auto;
  margin-right: auto;
  font-size: var(--fs);
  /* Lines this wide are filled without hyphens (\\pretolerance). */
  text-align: justify;
}

.latex-document.revtex .abstract > * {
  --lh: var(--lh-small);
}

.latex-document.revtex.letters:not(.manuscript) .abstract {
  --before: calc(7 * var(--pt));
}

.latex-document.revtex.preprint .abstract {
  --before: 0pt;
  width: auto;
}

.latex-document.revtex.preprint .abstract-title {
  --bfs: var(--fs-large);
  --blh: var(--lh);
  --before: calc(4.8 * var(--pt));
  font-weight: normal;
}

/* ------------------------------------------------------------ headings */

/* 0.8cm above and .5cm below, in \\small. */
.latex-document.revtex :is(h2, h3, h4) {
  --bfs: var(--fs-small);
  --blh: var(--lh-small);
  --before: calc(0.8 * var(--cm));
  text-align: center;
}

.latex-document.revtex.preprint :is(h2, h3, h4) {
  text-align: left;
}

.latex-document.revtex h2:not(.appendix) {
  text-transform: uppercase;
}

.latex-document.revtex h2 math {
  text-transform: none;
}

.latex-document.revtex h4 {
  font-weight: normal;
  font-style: italic;
}

.latex-document.revtex :is(h2, h3, h4) + * {
  --prev-after: calc(0.5 * var(--cm));
}

/* \\quad, in cmbx9 and cmti9. */
.latex-document.revtex .secnum {
  margin-right: 1.183em;
}

.latex-document.revtex :is(h4, p) .secnum {
  margin-right: 1.048em;
}

.latex-document.revtex p.runin {
  text-indent: var(--parindent);
}

.latex-document.revtex p.runin:not(:has(> .subparagraph)) {
  --before: 0pt;
}

.latex-document.revtex .runin-heading.paragraph {
  font-weight: normal;
  font-style: italic;
}

/* ------------------------------------------------------------ lists */

/* \\descriptionlabel puts a colon after each. */
.latex-document.revtex ul.description > li > p > .item-label::after {
  content: ':';
}

/* ------------------------------------------------------------ floats */

.latex-document.revtex .float.table {
  --fs: var(--fs-small);
  --lh: var(--lh-small);
  font-size: var(--fs);
}

.latex-document.revtex .caption {
  --bfs: var(--fs-small);
  --blh: var(--lh-small);
}

.latex-document.revtex .float:not(.H) {
  --before: calc(var(--intextsep) + 0.194em + 0.8 * var(--pt));
}

.latex-document.revtex .float.table:not(.H) + * {
  --prev-after: calc(var(--intextsep) - 2.9 * var(--pt));
}

.latex-document.revtex .float.table:not(.H) + :is(h2, h3, h4, p.runin) {
  --prev-after: calc(var(--intextsep) - 2.9 * var(--pt) + var(--before));
}

/* With an \\hline, rows are 2.35pt taller. */
.latex-document.revtex .tabular:has(tr.hline) {
  --lh: calc(var(--lh-small) + 2.35 * var(--pt));
}

.latex-document.revtex .float .caption + .tabular {
  --before: calc(3.2 * var(--pt) + 0.194em);
}

/* A box as wide as the column, between two double rules. */
.latex-document .ruled {
  display: flow-root;
}

.latex-document .ruled > .tabular {
  --before: calc(3.86 * var(--pt));
}

.latex-document .ruled > .tabular::before,
.latex-document .ruled > .tabular::after {
  content: '';
  display: block;
  height: var(--doublerulesep);
  border: solid currentColor;
  border-width: var(--arrayrulewidth) 0;
}

.latex-document .ruled > .tabular::before {
  margin-bottom: var(--doublerulesep);
}

.latex-document .ruled > .tabular::after {
  margin-top: var(--doublerulesep);
}

.latex-document .ruled > .tabular table {
  width: 100%;
}

/* ------------------------------------------------------------ back matter */

/* \\bib@device: a rule 245.5pt long, thicker towards its middle. */
.latex-document .bib-rule {
  --before: calc(26 * var(--pt));
  margin: var(--before) auto 0;
  width: calc(245.5 * var(--pt));
  max-width: 100%;
  height: calc(1 * var(--pt));
  background:
    linear-gradient(currentColor, currentColor) center / 50% calc(1 * var(--pt))
      no-repeat,
    linear-gradient(currentColor, currentColor) center / 100%
      calc(0.5 * var(--pt)) no-repeat;
}

/* \\onecolumngrid: under both columns, which end together. */
.latex-document.revtex.twocolumn:not(.letters) > .bib-rule {
  column-span: all;
}

.latex-document.revtex.letters .bib-rule {
  width: calc(72 * var(--pt));
}

.latex-document.revtex ul.thebibliography {
  --fs: var(--fs-small);
  --lh: var(--lh-small);
  --itemsep: 0pt;
  --parsep: 0pt;
  --prev-after: calc(19 * var(--pt));
  font-size: var(--fs);
}

.latex-document.revtex section.footnotes {
  --fs: var(--fs-small);
  --lh: var(--lh-small);
}

/*
 * apa7.cls, in its man and stu modes (ADR 0079): double-spaced, ragged on
 * the right, everything in \\normalsize.
 */

.latex-document.apa {
  /* \\b@level@one@skip and the others: 0.2 of 12pt's 14.5pt. */
  --head-skip: calc(0.2 / 1.655 * var(--lh-normalsize));
  hyphens: manual;
  text-align: left;
}

.latex-document.apa p {
  text-align: left;
  word-spacing: normal;
}

/* ------------------------------------------------------------ title page */

/* \\vspace*{4\\baselineskip} in a center environment, whose end is a line. */
.latex-document.apa > header.maketitle {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  /* Without what printedPage adds below. */
  height: calc(
    var(--text-height) - 0.5 * var(--lh) + 0.5 * var(--fs) - 0.194 * var(--fs) -
      0.3 * var(--pt)
  );
  margin: 0;
  padding-top: calc(5 * var(--lh));
}

.latex-document .apa-title,
.latex-document .apa-heading {
  font-weight: bold;
  text-align: center;
}

.latex-document .apa-title + .fm-line {
  --before: var(--lh);
}

.latex-document .apa-page sup {
  /* \\sf@size for 12pt. */
  font-size: 0.6667em;
  line-height: 0;
}

/* \\vfill */
.latex-document .apa-author-note {
  margin-top: auto;
  text-align: left;
}

.latex-document .apa-heading + p {
  --prev-after: var(--head-skip);
}

.latex-document.apa .abstract {
  --fs: var(--fs-normalsize);
  --lh: var(--lh-normalsize);
  font-size: var(--fs);
  margin: 0;
}

/* ------------------------------------------------------------ headings */

.latex-document.apa :is(h2, h3, h4) {
  --bfs: var(--fs);
  --blh: var(--lh);
  --before: var(--head-skip);
  font-family: inherit;
}

.latex-document.apa :is(h2, h3, h4) + * {
  --prev-after: var(--head-skip);
}

.latex-document.apa h2 {
  text-align: center;
}

.latex-document.apa h2.appendix + * {
  --prev-after: 0pt;
}

.latex-document.apa h4 {
  font-style: italic;
}

/* \\refname is \\mspart's: not bold. */
.latex-document.apa h2:has(+ ul.thebibliography) {
  font-weight: normal;
}

.latex-document.apa p.runin {
  --before: 0pt;
  text-indent: var(--parindent);
}

.latex-document.apa .runin-heading {
  margin-right: 0.5em;
}

/* Its title has a \\hspace{\\parindent} of its own. */
.latex-document.apa .runin-heading.subparagraph {
  margin-right: 2.35em;
  font-style: italic;
}

/* ------------------------------------------------------------ floats */

.latex-document.apa .caption {
  display: block;
  margin-left: 0;
  text-align: left;
  font-style: italic;
}

.latex-document.apa .caption-label {
  display: block;
  margin-right: 0;
  font-weight: bold;
  font-style: normal;
}

/* The float starts at the top of its first line. */
.latex-document.apa :is(.float, .float > .centering) > .caption:first-child {
  margin-top: calc(var(--b) + 0.694em - var(--blh));
}

/* A strut's depth, then the caption package's skip of 10pt. */
.latex-document.apa .caption + * {
  --before: 0pt;
  --prev-after: calc(0.3 * var(--lh-normalsize) + 10 * var(--pt));
}

.latex-document.apa
  .caption
  + p:has(> :is(img.graphic, .graphic-box, .placeholder)) {
  --prev-after: calc(0.3 * var(--lh) + 10 * var(--pt) - var(--b));
}

.latex-document.apa .float-note {
  --bfs: var(--fs-small);
  --blh: var(--lh-small);
  text-indent: 0;
}

/* ------------------------------------------------------------ references */

/* natbib's \\bibhang is 2.5em, and \\bibsep nothing. */
.latex-document.apa ul.thebibliography.authoryear {
  --lm: calc(2.5 * var(--em-normal));
  --before: 0pt;
}

.latex-document.apa ul.thebibliography > li {
  --before: 0pt;
  --prev-after: 0pt;
}

.latex-document.apa ul.thebibliography.authoryear > li > p {
  text-indent: calc(-2.5 * var(--em-normal));
}

/*
 * Conferences whose format is a style file for article (ADR 0080), from the
 * numbers they publish. Where a page gives none, a comment says so.
 */

.latex-document.venue {
  /* Glyphs at their own widths, as in ieee.css. */
  text-rendering: geometricPrecision;
}

.latex-document.venue p {
  word-spacing: normal;
}

.latex-document.venue
  :is(h2, h3, h4, .abstract-title, .venue-title, .venue-name) {
  font-family: var(--rm-family), serif;
  font-weight: bold;
}

/* ------------------------------------------------------------ ACL */

/* The text starts 7.5cm from the top of the first page: 5cm for the title. */
.latex-document.acl > header.maketitle {
  box-sizing: border-box;
  min-height: 5cm;
  padding-bottom: calc(1.5 * var(--lh));
}

/* 15pt, at the top; its leading isn't published. */
.latex-document.acl .venue-title {
  --bfs: calc(15 * var(--pt));
  --blh: calc(18 * var(--pt));
  margin-top: calc(var(--b) - 0.1 * var(--blh));
}

/* 12pt; the space over it isn't published. */
.latex-document.acl :is(.venue-name, .venue-line) {
  --bfs: calc(12 * var(--pt));
  --blh: calc(14 * var(--pt));
  text-align: center;
  text-indent: 0;
}

.latex-document.acl .venue-title + * {
  margin-top: calc(1.5 * var(--lh));
}

.latex-document .venue-row {
  display: flex;
  justify-content: space-evenly;
}

.latex-document .venue-row + .venue-row {
  margin-top: var(--lh);
}

/* The heading in 12pt, and 10pt text 0.6cm in from both sides. */
.latex-document.acl .abstract-title {
  --bfs: var(--fs-large);
  --blh: var(--lh-large);
}

.latex-document.acl .abstract-body {
  --prev-after: calc(0.5 * var(--lh));
  margin-inline: 0.6cm;
}

.latex-document.acl .abstract-body > p:first-child {
  text-indent: 0;
}

/* 12pt and 11pt; the skips are article's, made smaller: none is published. */
.latex-document.acl h2 {
  --bfs: var(--fs-large);
  --blh: var(--lh-large);
  --before: calc(0.6 * var(--section-before));
}

.latex-document.acl :is(h3, h4) {
  --bfs: var(--fs);
  --blh: var(--lh);
  --before: calc(0.55 * var(--subsection-before));
}

.latex-document.acl h2 + * {
  --prev-after: calc(0.65 * var(--section-after));
}

.latex-document.acl :is(h3, h4) + * {
  --prev-after: calc(0.55 * var(--subsection-after));
}

/* 10pt. */
.latex-document.acl :is(.caption, ul.thebibliography) {
  --fs: var(--fs-small);
  --lh: var(--lh-small);
  --bfs: var(--fs-small);
  --blh: var(--lh-small);
  font-size: var(--fs);
}

/* Links are dark blue, #000099. */
.latex-document.acl a {
  color: #009;
}

/* ----------------------------------------------------------- ICML */

/* "A blank line" between paragraphs, which aren't indented: about 6pt of it
   in the example paper. */
.latex-document.icml p + p {
  --before: calc(6 * var(--pt));
}

/* 14pt bold between two 1pt rules, the first of them 1in from the top of the
   page; the space inside them isn't published. */
.latex-document.icml .venue-title {
  --bfs: calc(14 * var(--pt));
  --blh: calc(17 * var(--pt));
  margin: 0;
  padding: calc(8 * var(--pt)) 0;
  border-block: 1pt solid;
}

/* 0.3in under the rule, in one row, never broken in a name. */
.latex-document.icml .icml-authors {
  margin: 0.3in 0 0;
  text-align: center;
}

.latex-document.icml .icml-authors .author {
  display: inline-block;
  margin: 0 1em;
  padding: 0;
  font-weight: bold;
  white-space: nowrap;
}

.latex-document .icml-mark {
  font-size: 0.7em;
  font-weight: normal;
  line-height: 0;
  vertical-align: 0.4em;
}

.latex-document .icml-notice {
  margin-top: calc(4 * var(--pt));
}

/* An 11pt heading, 10pt text 0.25in in, and 0.4in after it. */
.latex-document.icml .abstract {
  --fs: var(--fs-normalsize);
  --lh: var(--lh-normalsize);
  margin-bottom: 0.4in;
}

.latex-document.icml .abstract-title {
  --bfs: calc(11 * var(--pt));
  --blh: calc(13 * var(--pt));
}

.latex-document.icml .abstract-body {
  margin-inline: 0.25in;
}

.latex-document.icml .abstract-body p {
  text-indent: 0;
}

/* 11pt bold, 10pt bold and 10pt small capitals, each with its spaces. */
.latex-document.icml h2 {
  --bfs: calc(11 * var(--pt));
  --blh: calc(13 * var(--pt));
  --before: 0.25in;
}

.latex-document.icml :is(h3, h4) {
  --bfs: var(--fs);
  --blh: var(--lh);
  --before: 0.2in;
}

.latex-document.venue.icml h4 {
  --before: 0.18in;
  font-family: 'Termes Caps', serif;
  font-weight: normal;
}

.latex-document.icml h2 + * {
  --prev-after: 0.15in;
}

.latex-document.icml h3 + * {
  --prev-after: 0.13in;
}

.latex-document.icml h4 + * {
  --prev-after: 0.1in;
}

/* 9pt. The label is italic in the example paper. */
.latex-document.icml .caption {
  --bfs: var(--fs-small);
  --blh: var(--lh-small);
  font-size: var(--bfs);
}

.latex-document.icml .caption-label {
  font-style: italic;
}

/* 0.1in between a table and the caption above it. */
.latex-document.icml .float.table .caption + .tabular,
.latex-document.icml .float.table .caption + .centering > .tabular:first-child {
  margin-top: 0.1in;
}

.latex-document.icml section.footnotes {
  font-family: var(--rm-family), serif;
}

.latex-document.icml section.footnotes::before {
  width: 0.8in;
}
`,$=24,We=class extends EventTarget{frame;page=null;geometryStyle=null;preprintStyle=null;geometry=null;titleGap;title=`document`;zoom=`auto`;scale=1;readable=!1;desk=null;bstStyles=null;lstLanguages=null;onFigureOpen=null;marks=new U;marking=!1;locating=!1;inputs;onRendered;asked=0;life=new AbortController;constructor(e,t,n=()=>{}){super(),this.frame=e,this.inputs=t,this.onRendered=n}start(){this.stop();let{signal:e}=this.life=new AbortController;return new Promise(t=>{e.addEventListener(`abort`,()=>t(),{once:!0});let n=this.frame.ownerDocument.defaultView,r=(t,r)=>{let i=new n.ResizeObserver(()=>n.requestAnimationFrame(r));i.observe(t),e.addEventListener(`abort`,()=>i.disconnect())},i=()=>{this.setUpFrameDocument(),this.render(),r(this.frame,()=>this.fitToPane()),r(this.page,()=>this.trackPageHeight()),this.ensureStyles().then(()=>this.render()),t()},a=this.frame.contentDocument;a?.compatMode===`CSS1Compat`&&a.readyState===`complete`?i():this.frame.addEventListener(`load`,i,{once:!0,signal:e})})}stop(){this.life.abort(),this.page=null}setUpFrameDocument(){let e=this.frame.contentDocument;if(!e)return;e.documentElement.lang=`en`,this.setDesk(this.desk);let t=e.createElement(`meta`);t.setAttribute(`charset`,`utf-8`);let n=e.createElement(`style`);n.textContent=te(Ve),this.geometryStyle=e.createElement(`style`);let r=e.createElement(`style`);r.textContent=Ue,this.preprintStyle=e.createElement(`style`),this.preprintStyle.dataset.preprint=``,e.head.replaceChildren(t,n,this.geometryStyle,r,this.preprintStyle,this.marks.style(e)),this.page=e.createElement(`div`),this.page.className=`latex-page`,e.body.replaceChildren(this.page),this.page.addEventListener(`dblclick`,e=>{let t=e.target.closest(`img.graphic`)?.getAttribute(`data-name`);t&&this.onFigureOpen?.(t)});let i=t=>{for(let n of e.querySelectorAll(`[data-label]`))t?(n.setAttribute(`role`,`img`),n.setAttribute(`aria-label`,n.dataset.label)):(n.removeAttribute(`role`),n.removeAttribute(`aria-label`))};this.frame.contentWindow?.addEventListener(`beforeprint`,()=>i(!0)),this.frame.contentWindow?.addEventListener(`afterprint`,()=>i(!1)),this.frame.contentWindow?.addEventListener(`keydown`,e=>{Ge(e)&&(e.preventDefault(),this.print());let t=u(e);t&&(e.preventDefault(),t===`reset`?this.setZoom(`auto`):this.stepZoom(t===`in`?1:-1))}),this.frame.contentWindow?.addEventListener(`wheel`,e=>{e.ctrlKey&&(e.preventDefault(),this.setZoom(p(this.scale,e.deltaY),{x:e.clientX,y:e.clientY}))},{passive:!1})}setMarks(e,t){this.marks.set(e,t??[]);let n=this.marking;this.marking=t!==null,this.page&&(this.marking&&!n&&!this.locating?this.render():this.marks.show(this.page))}locate(e){let t=this.locating||this.marking;this.locating=e,e&&!t&&this.page&&this.render()}places(e){if(!(this.marking||this.locating))return null;let t=this.frame.contentWindow?.scrollY??0;return this.marks.places(e)?.map(({offset:e,top:n})=>({offset:e,top:n+t}))??null}stepZoom(e){this.setZoom(f(this.scale,e))}setZoom(e,t){if(e===this.zoom)return;this.zoom=e;let n=this.frame.contentWindow;if(!this.page||!n){this.dispatchEvent(new Event(`zoom`));return}let r=t?.x??this.frame.clientWidth/2,i=t?.y??(n.scrollY>0?this.frame.clientHeight/2:0),a=this.page.getBoundingClientRect(),o=this.scale;this.fitToPane();let s=this.page.getBoundingClientRect(),c=this.scale/o;n.scrollBy({left:e===`text`?0:s.left+(r-a.left)*c-r,top:s.top+(i-a.top)*c-i,behavior:`instant`}),this.dispatchEvent(new Event(`zoom`))}setDesk(e){this.desk=e;for(let t of[this.frame,this.frame.contentDocument?.documentElement])e?t?.style.setProperty(`--desk`,e):t?.style.removeProperty(`--desk`)}fitToPane(){if(!this.page)return;let e=this.page.ownerDocument.documentElement,t=getComputedStyle(this.page),n=parseFloat(t.paddingLeft),r=this.page.offsetWidth-n-parseFloat(t.paddingRight),i=[this.frame.clientWidth,this.page.offsetWidth,$,r],{zoom:a,scale:o}=this.readable&&this.zoom===`auto`?l(...i):{zoom:this.zoom,scale:d(this.zoom,...i)};if(e.style.setProperty(`--preview-zoom`,String(o)),e.toggleAttribute(`data-zoomed`,a===`text`||typeof a==`number`),a===`text`){let e=this.frame.contentWindow,{left:t}=this.page.getBoundingClientRect();e.scrollBy({left:t+n*o-$,behavior:`instant`})}o!==this.scale&&(this.scale=o,this.dispatchEvent(new Event(`zoom`)))}fitTitle(){let e=this.page?.querySelector(`header.maketitle`);if(!e||!this.titleGap||!this.geometry)return;let t=getComputedStyle(e),n=parseFloat(t.height)+parseFloat(t.paddingBottom);e.ownerDocument.documentElement.style.setProperty(`--title-gap`,`${He(n*72/96,this.titleGap,this.geometry.baselineskip)}pt`)}trackPageHeight(){this.page&&(this.fitTitle(),this.page.ownerDocument.documentElement.style.setProperty(`--page-height`,`${this.page.offsetHeight}px`),this.dispatchEvent(new Event(`layout`)))}async ensureStyles(){this.bstStyles??=await e()}async loadFor(e){await this.ensureStyles(),m(e)&&(this.lstLanguages??=await h())}render(e){let t=++this.asked;if(!this.page)return;let n=this.inputs(),r=e??n.source;if(!this.bstStyles&&/\\bibliography\b/.test(r))return;if(!this.lstLanguages&&m(r)){h().then(n=>{this.lstLanguages=n,t===this.asked&&this.render(e)});return}let i=this.document(r,this.marking||this.locating);this.geometry=i.geometry,this.titleGap=i.titleGap;let a=E(i.geometry),o=T(i.geometry)+(i.firstPageFooter?`\n${k(i.firstPageFooter,a)}`:``)+(i.pageText?`\n${V(i.pageText,a)}`:``);this.geometryStyle&&this.geometryStyle.textContent!==o&&(this.geometryStyle.textContent=o,queueMicrotask(()=>this.fitToPane())),this.title=i.title||`document`,this.marks.start(r),this.page.replaceChildren(R(g(i.tree),this.page.ownerDocument,this.marks.drawn)),this.marking&&this.marks.show(this.page),this.onRendered(r,i),this.dispatchEvent(new Event(`rendered`))}document(e,t){let{bibFiles:n,images:r}=this.inputs();return i(e,{bibFiles:n,bstStyles:this.bstStyles??{},images:r,lstLanguages:this.lstLanguages??{},sources:t})}async markUp(e,t){let{diffTrees:n}=await _(async()=>{let{diffTrees:e}=await import(`./tree-diff-CZ3-au_c.js`).then(e=>e.n);return{diffTrees:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9]),import.meta.url),r=e=>({source:e,tree:this.document(e,!0).tree});this.page?.replaceChildren(R(g(n(r(e),r(t))),this.page.ownerDocument))}async print(e={}){let t=this.frame.contentWindow,n=this.frame.contentDocument;if(!t||!n)return;await this.loadFor(e.source??this.inputs().source);let r=e.source!==void 0;r&&this.render(e.source),e.compare!==void 0&&(await this.loadFor(e.compare),await this.markUp(e.compare,e.source??this.inputs().source)),e.stamp&&this.geometry&&this.preprintStyle&&(this.preprintStyle.textContent=O(e.stamp,E(this.geometry))),n.title=e.title??this.title,e.stamp&&await Promise.all(re.map(e=>n.fonts.load(e).catch(()=>[]))),await n.fonts.ready,this.fitTitle(),await Promise.all([...n.images].map(e=>e.decode().catch(()=>void 0))),t.focus();try{t.print()}finally{this.preprintStyle&&(this.preprintStyle.textContent=``),(r||e.compare!==void 0)&&this.render()}}};function Ge(e){return(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()===`p`}export{T as n,We as t};