import{t as e}from"./escape-D0ZlaCi7.js";import{i as t,m as n}from"./mathml-BfSNsi_N.js";import{nt as r,rt as i}from"./workspace-service-hWdE8W23.js";import{d as a}from"./submission-service-yW-fM1V2.js";var o=e=>`req:${e.replace(/[^A-Za-z0-9]+/g,`-`).replace(/^-|-$/g,``)}`,s=12;function c(t){let n=[];for(let r=0;r<t.length;r+=s)n.push(String.raw`\noindent
\begin{tabular}{p{0.08\textwidth}p{0.54\textwidth}p{0.11\textwidth}p{0.13\textwidth}}
\toprule
No. & Requirement & Kind & Answered in \\
\midrule
${t.slice(r,r+s).map(t=>String.raw`${l(e(t.id))} & ${e(t.text)} & ${t.kind===`must`?`Must`:`Should`} & \ref{${o(t.id)}} \\`).join(`
`)}
\bottomrule
\end{tabular}`);return n.join(`

`)}var l=e=>e.startsWith(`[`)?`{}${e}`:e,u=`\\section{Compliance matrix}`;function d(e,o){let{sections:s}=r(e),l=`${u}\n${c(o)}`,d=s.find(e=>a.test(e.title)),{root:f}=n(e),p=f.children.find(e=>e.kind===`environment`&&e.name===`document`),m=[];if(p&&t(f.children,`booktabs`)===null&&m.push({start:p.range.start,end:p.range.start,text:`\\usepackage{booktabs}
`}),d)return[...m,{start:d.range.start,end:i(d),text:l}];let h=p?p.range.end-14:e.length,g=e.slice(0,h),_=/\n\s*\n$|^$/.test(g)?``:`

`;return[...m,{start:h,end:h,text:`${_}${l}\n\n`}]}var f=e=>e.replace(/^[A-Z]{0,3}\d+(\.\d+)*[.):]?\s+/,``),p=String.raw`\documentclass[11pt,a4paper]{article}
\usepackage[margin=2cm]{geometry}
\usepackage{graphicx}
\usepackage{booktabs}
`,m=String.raw`\section{Team}
[Who will do the work, and what each person brings.]

\subsection{[Name, role]}
[Qualifications, years of experience, and two or three similar projects with
their dates and clients.]

\section{Pricing schedule}
% The editor checks that a column of numbers adds up to its Total row.
\begin{center}
\begin{tabular}{lrrr}
\toprule
Item & Quantity & Rate & Price \\
\midrule
{}[Item] & 0 & 0.00 & 0.00 \\
{}[Item] & 0 & 0.00 & 0.00 \\
\midrule
Total & & & 0.00 \\
\bottomrule
\end{tabular}
\end{center}

[The currency, whether tax is included, how long the prices hold, and what
they assume.]

\section{Declarations}
[Copy the buyer's own words where there are any.]

\begin{itemize}
\item{} [Conflicts of interest: none, or what they are and how they are managed.]
\item{} [Insurance: the cover held for each kind, and when it ends.]
\item{} [Accuracy: the information in this response is true and complete.]
\end{itemize}

\noindent Signed: [Name, position and date]
`;function h(t,n){let r=new Map;for(let e of n)r.set(e.heading,[...r.get(e.heading)??[],e]);let i=[...r].map(([t,n])=>`\\section{${e(f(t))||`Requirements`}}\n\n${n.map(g).join(`

`)}`).join(`

`);return`${p}
\\title{Response to ${e(t)}}
\\author{[Company name]}
\\date{\\today}

\\begin{document}
\\maketitle

\\section{Executive summary}
[What you offer, why it suits the buyer, and what it costs.]

${i}

${m}
${u}
${c(n)}

\\end{document}
`}var g=t=>`\\subsection{Response to ${e(t.id)}}
\\label{${o(t.id)}}
% ${t.text}${t.limit?`\n% limit: ${t.limit}`:``}
[Your answer.]`;export{h as i,p as n,d as r,m as t};