import{M as e}from"./workspace-service-hWdE8W23.js";import{i as t,n,t as r}from"./matrix-DC0ablB2.js";var i=(e,t,n=``)=>String.raw`\documentclass[${e}]{article}
\usepackage[${t}]{geometry}
\usepackage{amsmath}
\usepackage{graphicx}
\usepackage{booktabs}
${n}
\begin{document}
`,a=String.raw`% To cite, add references in the References view, then uncomment these:
% \bibliographystyle{plain}
% \bibliography{references}
`,o=a.replace(`% \\bibliographystyle`,()=>`% \\clearpage
% \\bibliographystyle`),s=(e,t)=>String.raw`% One row for each cost. The submission report checks that the text explains
% every row that isn't 0.
\begin{center}
\begin{tabular}{lr}
\toprule
Item & Cost (${t}) \\
\midrule
${e.map(([e])=>String.raw`${e} & 0 \\`).join(`
`)}
\midrule
Total & 0 \\
\bottomrule
\end{tabular}
\end{center}

${e.map(([e,t])=>String.raw`\paragraph{${e}} [${t}]`).join(`

`)}
`,c=e=>String.raw`${i(`11pt,letterpaper`,`margin=0.5in`,`% NIH adds page numbers itself.
\\pagestyle{empty}
`)}
\section*{Project Summary}
[At most 30 lines: the aims, the methods, and why the work matters to health.]

\clearpage
\section*{Project Narrative}
[At most three sentences on why the work matters to public health.]

\clearpage
\section*{Specific Aims}
[At most one page. What is the problem, and what is not known?]

\paragraph{Aim 1.} [What will be done, and what is expected.]

\paragraph{Aim 2.} [What will be done, and what is expected.]

\clearpage
\section*{Research Strategy}
[At most ${e} pages.]

\subsection*{Significance}
[Why does the problem matter, and what will change if the aims are met?]

\subsection*{Innovation}
[What is new in the ideas, the methods or the tools?]

\subsection*{Approach}
[For each aim: the methods, the analysis, what could go wrong, and what will
be done then.]

${o}
\clearpage
\section*{Budget Justification}
${s([[`Personnel`,`Each person’s role, and how much of their time.`],[`Consultants`,`Who they are, for how long, and at what rate.`],[`Equipment`,`What it is for, and why what there is won’t do.`],[`Supplies`,`What will be used, by category.`],[`Travel`,`Where to, who goes, and why.`],[`Consortium costs`,`What each partner does, and its costs.`]],`US\\$`)}
\end{document}
`,l=String.raw`${i(`11pt,letterpaper`,`margin=0.5in`)}
\section*{Personal Statement}
% limit: 3500 characters
[Why you are suited to your role in this project. You can cite up to four
publications.]

\section*{Honors}
\begin{itemize}
\item{} [Year: honor. List at most 15.]
\end{itemize}

\section*{Contributions to Science}
% At most five. Copy a heading and its limit for each.

\subsection*{[First contribution]}
% limit: 2000 characters
[The problem, what was found, how it changed the field, and what your part in
it was.]

\subsection*{[Second contribution]}
% limit: 2000 characters
[The problem, what was found, how it changed the field, and what your part in
it was.]

\end{document}
`,u=String.raw`${i(`11pt,letterpaper`,`margin=1in`)}
\section*{Project Summary}
% At most one page, in the third person. It is not an abstract.

\subsection*{Overview}
[What will be done, the objectives, and the methods.]

\subsection*{Intellectual Merit}
[How the work could advance knowledge.]

\subsection*{Broader Impacts}
[How the work could benefit society.]

\clearpage
\section*{Project Description}
% At most 15 pages, without web addresses.
[What will be done, and why.]

\subsection*{Objectives and Significance}
[What are the goals, and how do they relate to what is known?]

\subsection*{Plan of Work}
[What will be done, how, and how will success be judged?]

\subsection*{Broader Impacts}
[Who benefits from the work, and how.]

\subsection*{Results from Prior NSF Support}
[For support that ended in the last five years, or that you have now: the
award number, amount and dates; the title; and what came of it, under
Intellectual Merit and Broader Impacts. At most five pages.]

${o}
\clearpage
\section*{Budget Justification}
${s([[`Senior personnel`,`Each person’s role and months.`],[`Other personnel`,`Postdocs, students and technicians: how many, and for how long.`],[`Fringe benefits`,`The rate, and what it is a share of.`],[`Equipment`,`What it is for, and how the price was found.`],[`Travel`,`Where to, who goes, and why.`],[`Participant support`,`For whom, and at what rate.`],[`Other direct costs`,`Materials, publication, consultants and subawards.`],[`Indirect costs`,`The rate, and what it is a share of.`]],`US\\$`)}
\clearpage
\section*{Facilities, Equipment and Other Resources}
[What the project can use, and how. Leave out sums of money.]

\clearpage
\section*{Data Management and Sharing Plan}
[At most two pages: what data there will be, the standards they follow, how
they are kept, and who can use them.]

\clearpage
\section*{Mentoring Plan}
[At most one page, if the budget pays postdocs or graduate students. If it
doesn't, delete this part.]

\end{document}
`,d=e=>String.raw`% The ERC wants this header on every page. This app can't print it, so
% uncomment these lines when you compile with pdflatex.
% \usepackage{fancyhdr}
% \pagestyle{fancy}
% \fancyhf{}
% \fancyhead[L]{[Last name]}
% \fancyhead[C]{Part ${e}}
% \fancyhead[R]{[ACRONYM]}
% \fancyfoot[C]{\thepage}
`,f=`left=2cm,right=2cm,top=2cm,bottom=1.5cm,footskip=20pt`,p=String.raw`${i(`11pt,a4paper`,f,d(`B1`))}
\begin{center}
{\Large\textbf{[Title of the project]}}

[ACRONYM]
\end{center}

\noindent Principal Investigator: [Name]

\noindent Host institution: [Name]

\subsection*{Abstract}
[The abstract, word for word as in the submission form: about half a
page.]

\clearpage
\section*{Part I: Scientific Proposal}
[At most five pages, without the references. This is all the panel reads in
step 1.]

\subsection*{State of the art}
[What is known, and what is the gap?]

\subsection*{Question and objectives}
[What will you ask, and what would the answer change?]

\subsection*{Approach}
[How will you go about it, and why can it work?]

${a}
\clearpage
\section*{Curriculum Vitae and Track Record}
[At most four pages.]

\subsection*{Education and positions}
[Degrees and positions, with dates, and any career breaks.]

\subsection*{Achievements}
[What you have contributed to your field.]

\subsection*{Research outputs}
[Up to ten, each with a sentence on why it matters.]

\end{document}
`,m=String.raw`${i(`11pt,a4paper`,f,d(`B2`))}
\section*{Part II: Scientific Proposal}
[At most seven pages, without the references. Don't repeat Part I.]

\subsection*{Methodology}
[For each objective: the methods, and the first results if there are any.]

\subsection*{Work plan}
[What is done when, and by whom.]

\subsection*{Risks}
[What could fail, and what will you do then?]

${a}
\clearpage
\section*{Funding ID}
[Your current grants, and those you have applied for.]

\begin{center}
\begin{tabular}{llrll}
\toprule
Project & Funder & Amount & Period & Your role \\
\midrule
{}[Title] & [Funder] & [Amount] & [Dates] & [Role] \\
\bottomrule
\end{tabular}
\end{center}

\end{document}
`,h=String.raw`${i(`11pt,a4paper`,`margin=2cm`)}
% The opportunity's page gives a word limit for each section. Write it in
% place of [n], and the submission report will count the words.

\section*{Summary}
% limit: [n] words
[What the work is, in plain English.]

\section*{Vision}
% limit: [n] words
[What you hope to achieve, why it matters, and why now.]

\section*{Approach}
% limit: [n] words
[How you will deliver it, why this way, and what could go wrong.]

\section*{Applicant and team capability to deliver}
% limit: [n] words
[One narrative CV for the whole team, in the four modules of the R\'esum\'e for
Research and Innovation.]

\subsection*{Contributions to the generation of new ideas, tools, methodologies or knowledge}
[Say who did what, and why it matters here.]

\subsection*{Contributions to the development of others and maintenance of effective working relationships}
[Say who did what, and why it matters here.]

\subsection*{Contributions to the wider research and innovation community}
[Say who did what, and why it matters here.]

\subsection*{Contributions to broader research or innovation users and audiences and towards wider societal benefit}
[Say who did what, and why it matters here.]

\section*{Resources and cost justification}
% limit: [n] words
${s([[`Staff`,`Who is needed, for how long, and at what level.`],[`Travel`,`Where to, who goes, and why.`],[`Equipment`,`What it is for, and why what there is won’t do.`],[`Facilities`,`Which, and for how long.`],[`Other costs`,`What for.`]],`\\pounds`)}
\section*{Ethics and responsible research and innovation}
% limit: [n] words
[What the ethical questions are, and how you will handle them.]

\section*{Data management and sharing}
% limit: [n] words
[How the data are kept and shared.]

\end{document}
`,g=String.raw`${i(`12pt,a4paper`,`margin=1.5cm`,`% RMS adds page numbers itself.
\\pagestyle{empty}
`)}
\section*{Project Description}
% C1: at most seven A4 pages, the references included.

\subsection*{Project Title}
[Title]

\subsection*{Project Quality and Innovation}
[The gap or problem, what is new, the questions, the methods, and who works
together.]

\subsection*{Benefit}
[The new knowledge, and its benefit for Australia and elsewhere.]

\subsection*{Communication of Results}
[Who will hear of the results, and how.]

${a}
\clearpage
\section*{Budget Justification}
% D2: at most three A4 pages, with the headings of the budget table.
${s([[`Personnel`,`Each role, the expertise it needs, and for how long.`],[`Teaching relief`,`For whom, and why the project needs it.`],[`Travel`,`Where to, who goes, and why.`],[`Field research`,`Where, and what it takes.`],[`Equipment`,`What it is for, and why what there is won’t do.`],[`Maintenance`,`Consumables and running costs.`],[`Other`,`What for.`]],`A\\$`)}
\clearpage
\section*{Non-ARC Contributions}
[D3, at most two A4 pages: the time each participant gives, and what their
organisation contributes.]

\end{document}
`,_=[{id:`nih-r01`,name:`NIH R01`,group:`Grants`,description:`Aims, a 12-page strategy, and the budget justification.`,source:c(12),pack:`nih-r01`},{id:`nih-r21`,name:`NIH R21 or R03`,group:`Grants`,description:`The same parts, with a 6-page strategy.`,source:c(6),pack:`nih-r21`},{id:`nih-biosketch`,name:`NIH biosketch text`,group:`Grants`,description:`What to type into SciENcv, with its character limits.`,source:l,pack:`nih-biosketch`},{id:`nsf`,name:`NSF research proposal`,group:`Grants`,description:`Summary, a 15-page description, budget, and plans.`,source:u,pack:`nsf`},{id:`erc-2027-b1`,name:`ERC 2027 Part B1`,group:`Grants`,description:`Starting or Consolidator: 5 pages, then 4 of CV.`,source:p,pack:`erc-2027-b1`},{id:`erc-2027-b2`,name:`ERC 2027 Part B2`,group:`Grants`,description:`Starting or Consolidator: 7 pages, and the funding ID.`,source:m,pack:`erc-2027-b2`},{id:`ukri`,name:`UKRI research grant`,group:`Grants`,description:`The Funding Service’s sections, and a narrative CV.`,source:h,pack:`ukri`},{id:`arc-dp27`,name:`ARC Discovery Projects 2027`,group:`Grants`,description:`Seven pages, and the budget justification.`,source:g,pack:`arc-dp27`}],v=t(`[Tender title and number]`,[{id:`1.1`,text:`[The buyer’s requirement, word for word.]`,kind:`must`,heading:`Technical response`},{id:`1.2`,text:`[Another requirement.]`,kind:`should`,heading:`Technical response`}]),y=String.raw`${n}
\title{Quotation for [work]}
\author{[Company name]}
\date{\today}

\begin{document}
% If the buyer limits the length, write it here, as in "limit: 6 pages".
\maketitle

\section{Summary}
[What you offer, and what it costs.]

\section{Approach}
[What you will do, in what order, and what the buyer receives.]

\section{Timetable}
[When each part is done.]

${r}
\end{document}
`,b=[{id:`tender`,name:`Tender response`,group:`Tenders`,description:`Answers, team, prices, declarations and a compliance matrix.`,source:v,pack:`tender`},{id:`quotation`,name:`Quotation`,group:`Tenders`,description:`A short offer: approach, timetable, team and prices.`,source:y,pack:`tender`}],x=[{id:`article`,name:`Article (LaTeX’s own)`},{id:`elsarticle`,name:`Elsevier (elsarticle)`,pack:`elsevier`},{id:`llncs`,name:`Springer LNCS (llncs)`,pack:`lncs`},{id:`IEEEtran`,name:`IEEE journal (IEEEtran)`,pack:`ieee`},{id:`acmart`,name:`ACM journal (acmart)`,pack:`acm`},{id:`revtex4-2`,name:`Physical Review (revtex4-2)`,pack:`aps`},{id:`apa7`,name:`APA Style manuscript (apa7)`,pack:`apa`},{id:`acl`,name:`ACL (ACL Rolling Review)`,pack:`acl`},{id:`icml2027`,name:`ICML 2027`,pack:`icml-2027`},{id:`iclr2027_conference`,name:`ICLR 2027`,pack:`iclr-2027`},{id:`neurips_2026`,name:`NeurIPS 2026`,pack:`neurips-2026`},{id:`tmlr`,name:`TMLR`,pack:`tmlr`}],S=String.raw`\section{Introduction}
[What is the question, and why does it matter?]

\section{Methods}
[What did you do?]

\section{Results}
[What did you find?]

\section{Discussion}
[What does it mean, and what are its limits?]
`,C=String.raw`\documentclass[11pt,a4paper]{article}
\usepackage{amsmath}
\usepackage{graphicx}
\usepackage{booktabs}
\usepackage{natbib}

\title{[Title]}
\author{[Name]\\{} [Department, University, City, Country]\\ \texttt{[e-mail]}}
\date{\today}

\begin{document}
\maketitle

\begin{abstract}
[What you asked, what you did, what you found, and what it means.]
\end{abstract}

\noindent\textbf{Keywords:} [first], [second], [third]

${S}
\section*{Acknowledgements}
[Who helped, and who paid.]

% To cite, add references in the References view, then uncomment these:
% \bibliographystyle{plainnat}
% \bibliography{references}

\end{document}
`,w=String.raw`\documentclass[12pt,a4paper]{report}
\usepackage{amsmath}
\usepackage{graphicx}
\usepackage{booktabs}
\usepackage{natbib}
% Many universities ask for a wider margin where the thesis is bound:
\usepackage[left=4cm,right=2.5cm,top=3cm,bottom=3cm]{geometry}

\title{[Title]}
\author{[Name]\\{} [Department, University]}
\date{A thesis submitted for the degree of [Doctor of Philosophy]\\{} [Month Year]}

\begin{document}
\maketitle

\begin{abstract}
[What you asked, what you did, what you found, and what it means.]
\end{abstract}

\chapter*{Declaration}
[The words your university asks for, usually that the work is your own.]

\chapter*{Acknowledgements}
[Who helped, and who paid.]

\tableofcontents
\listoffigures
\listoftables

\chapter{Introduction}\label{ch:introduction}
[What is the question, and why does it matter?]

\section{Aims}
[What the thesis sets out to do, and which chapter does each part.]

\chapter{Literature review}
[What is known, and what is missing.]

\chapter{Methods}
[What did you do?]

\chapter{Results}
[What did you find?]

\chapter{Discussion}
[What does it mean, and what are its limits?]

\chapter{Conclusion}
[The answer to the question in Chapter~\ref{ch:introduction}.]

\appendix
\chapter{Supplementary material}
[Data, instruments or proofs too long for the text.]

% To cite, add references in the References view, then uncomment these:
% \bibliographystyle{plainnat}
% \bibliography{references}

\end{document}
`,T=String.raw`\documentclass[preprint,12pt]{elsarticle}
\usepackage{amsmath}
\usepackage{graphicx}
\usepackage{booktabs}

\journal{[Journal]}

\begin{document}

\begin{frontmatter}

\title{[Title]}

\author[a]{[Name]\corref{cor1}}
\ead{[e-mail]}
\author[b]{[Name]}
\cortext[cor1]{Corresponding author}
\address[a]{[Department, University, City, Country]}
\address[b]{[Department, University, City, Country]}

\begin{abstract}
[What you asked, what you did, what you found, and what it means.]
\end{abstract}

\begin{highlights}
\item{} [A finding, in at most 85 characters]
\item{} [A second finding]
\item{} [A third finding]
\end{highlights}

\begin{keyword}
[first] \sep [second] \sep [third]
\end{keyword}

\end{frontmatter}

${S}
\section*{CRediT authorship contribution statement}
[Name]: Conceptualization, Methodology, Writing -- original draft.
[Name]: Supervision, Writing -- review \& editing.

\section*{Declaration of competing interest}
[The authors declare that they have no known competing financial interests or
personal relationships that could have appeared to influence the work reported
in this paper.]

\section*{Funding}
[Who paid, with grant numbers, or that nobody did.]

\section*{Data availability}
[Where the data can be found, or why they cannot be shared.]

% To cite, add references in the References view, then uncomment these:
% \bibliographystyle{elsarticle-num}
% \bibliography{references}

\end{document}
`,E=String.raw`\documentclass[runningheads]{llncs}
\usepackage{amsmath}
\usepackage{graphicx}
\usepackage{booktabs}

\begin{document}

\title{[Title]}
\author{[Name]\inst{1}\orcidID{[0000-0000-0000-0000]} \and
[Name]\inst{2}}
\authorrunning{[F. Author and S. Author]}
\institute{[Department, University, City, Country]\\
\email{[e-mail]} \and
[Department, University, City, Country]}
\maketitle

\begin{abstract}
[What you asked, what you did, what you found, and what it means, in 150 to
250 words.]
\keywords{[First] \and [Second] \and [Third]}
\end{abstract}

${S}
\begin{credits}
\subsubsection{\ackname} [Who helped, and who paid.]

\subsubsection{\discintname} [The authors have no competing interests to
declare that are relevant to the content of this article.]
\end{credits}

% To cite, add references in the References view, then uncomment these:
% \bibliographystyle{splncs04}
% \bibliography{references}

\end{document}
`,D=(e,t,n)=>String.raw`\documentclass[${e}]{IEEEtran}
\usepackage{cite}
\usepackage{amsmath}
\usepackage{graphicx}
\usepackage{booktabs}

\begin{document}

\title{[Title]}
${t}
\maketitle

\begin{abstract}
[What you asked, what you did, what you found, and what it means, in one
paragraph of up to 250 words, with no abbreviations, equations or citations.]
\end{abstract}

\begin{IEEEkeywords}
[First], [second], [third].
\end{IEEEkeywords}

\section{Introduction}
${n}

${S.slice(S.indexOf(`\\section{Methods}`))}
\section*{Acknowledgment}
[Who helped, and who paid.]

% To cite, add references in the References view, then uncomment these:
% \bibliographystyle{IEEEtran}
% \bibliography{references}

\end{document}
`,O=(e,t)=>String.raw`\documentclass[${e}]{acmart}

% ACM sends you the right lines for these when the paper is accepted.
\setcopyright{acmlicensed}
${t}

\begin{document}

\title{[Title]}

\author{[Name]}
\orcid{0000-0000-0000-0000}
\email{[e-mail]}
\affiliation{%
  \institution{[University]}
  \city{[City]}
  \country{[Country]}}

\begin{abstract}
[What you asked, what you did, what you found, and what it means.]
\end{abstract}

% Choose the concepts at https://dl.acm.org/ccs, which writes these lines.
\ccsdesc[500]{[General concept]~[Specific concept]}
\keywords{[first], [second], [third]}

\maketitle

${S}
\begin{acks}
[Who helped, and who paid.]
\end{acks}

% To cite, add references in the References view, then uncomment these:
% \bibliographystyle{ACM-Reference-Format}
% \bibliography{references}

\end{document}
`,k=(e,t)=>String.raw`\documentclass[aps,${e},reprint,superscriptaddress]{revtex4-2}

\usepackage{graphicx}
\usepackage{amsmath}

\begin{document}

\title{[Title]}

\author{[Name]}
\email[Contact author: ]{[e-mail]}
\affiliation{[Department, University, City, Country]}

\date{\today}

\begin{abstract}
[What you asked, what you did, what you found, and what it means.]
\end{abstract}

\maketitle

${t}
\begin{acknowledgments}
[Who helped, and who paid.]
\end{acknowledgments}

% To cite, add references in the References view, then uncomment this:
% \bibliography{references}

\end{document}
`,A=(e,t)=>String.raw`\documentclass[${e},natbib]{apa7}

\usepackage{graphicx}
\usepackage{amsmath}
\usepackage{booktabs}

\title{[Title]}
${t}
\abstract{[The problem, the participants, the method, the findings and what
they mean, in 250 words at most.]}
\keywords{[first], [second], [third]}

\begin{document}
\maketitle

[What is the problem, and why does it matter? The introduction has no heading
of its own.]

\section{Method}

\subsection{Participants}
[Who took part, how they were chosen, and how many.]

\subsection{Measures}
[What you measured, and how.]

\subsection{Transparency and Openness}
[How the sample size was decided, what was left out, and where the data, code
and materials are.]

\section{Results}
[What did you find?]

\section{Discussion}
[What does it mean, and what are its limits?]

% To cite, add references in the References view, then uncomment this:
% \bibliography{references}

\end{document}
`,j=(e,t,{size:n=``,review:r=``,natbib:i=!0}={})=>String.raw`\documentclass${n}{article}
\usepackage{amsmath}
\usepackage{graphicx}
\usepackage{booktabs}
${i?`\\usepackage{natbib}
`:``}% From the venue's page: put ${e}.sty beside this file to compile it.
\usepackage${r}{${e}}

\title{[Title]}
% The style prints no names while the paper is under review.
\author{[Name]\\{} [Department, University]\\ \texttt{[e-mail]}}

\begin{document}
\maketitle

\begin{abstract}
[What you asked, what you did, what you found, and what it means.]
\end{abstract}

${S}
${t}
% To cite, add references in the References view, then uncomment ${i?`these:
% \\bibliographystyle{plainnat}`:`this:`}
% \bibliography{references}

\end{document}
`,M=String.raw`\documentclass{article}
\usepackage{amsmath}
\usepackage{graphicx}
\usepackage{booktabs}
% From ICML's page: put icml2027.sty beside this file to compile it. It loads
% natbib, and prints no names until the paper is [accepted].
\usepackage{icml2027}

\icmltitlerunning{[Short title]}

\begin{document}
\twocolumn[
\icmltitle{[Title]}
\icmlsetsymbol{equal}{*}
\begin{icmlauthorlist}
\icmlauthor{[Name]}{equal,uni}
\icmlauthor{[Name]}{equal,lab}
\end{icmlauthorlist}
\icmlaffiliation{uni}{[Department, University, City, Country]}
\icmlaffiliation{lab}{[Company, City, Country]}
\icmlcorrespondingauthor{[Name]}{[e-mail]}
\icmlkeywords{[Machine learning], [keyword]}
\vskip 0.3in
]

% Leave the braces empty if nobody contributed equally.
\printAffiliationsAndNotice{\icmlEqualContribution}

\begin{abstract}
[What you asked, what you did, what you found, and what it means.]
\end{abstract}

${S}
\section*{AI Disclosure Statement}
[Which AI tools were used and for what, or that none were. Every paper must
have this.]

\section*{Impact Statement}
[What the work could lead to, good and bad.]

% To cite, add references in the References view, then uncomment these:
% \bibliographystyle{icml2027}
% \bibliography{references}

\end{document}
`,N=[{id:`blank`,name:`Blank article`,group:`Papers`,description:`A title and one empty section.`,source:e},{id:`research`,name:`Research article`,group:`Papers`,description:`Abstract, keywords, and the usual four sections.`,source:C},{id:`thesis`,name:`Thesis`,group:`Papers`,description:`report, with chapters, a title page, an abstract, contents and an appendix.`,source:w},{id:`elsevier`,name:`Elsevier article`,group:`Conferences and journals`,description:`elsarticle, with highlights and the declarations it asks for.`,source:T,pack:`elsevier`},{id:`acl`,name:`ACL paper`,group:`Conferences and journals`,description:`For ACL Rolling Review (ACL, EMNLP, NAACL…): 8 pages in two columns, reviewed without names.`,source:j(`acl`,String.raw`\section*{Limitations}
[What the work can’t show, and what it assumes. Every paper must have this.]
`,{size:`[11pt]`,review:`[review]`,natbib:!1}),pack:`acl`,styleFile:`acl.sty`},{id:`icml-2027`,name:`ICML 2027`,group:`Conferences and journals`,description:`8 pages in two columns, reviewed without names.`,source:M,pack:`icml-2027`,styleFile:`icml2027.sty`},{id:`iclr-2027`,name:`ICLR 2027`,group:`Conferences and journals`,description:`9 pages, reviewed without names.`,source:j(`iclr2027_conference`,String.raw`\section*{Reproducibility statement}
[What someone would need to repeat the work, and where it is.]

\section*{AI use statement}
[Which AI tools were used and for what, or that none were.]
`),pack:`iclr-2027`,styleFile:`iclr2027_conference.sty`},{id:`neurips-2026`,name:`NeurIPS 2026`,group:`Conferences and journals`,description:`9 pages, reviewed without names, with a checklist.`,source:j(`neurips_2026`,String.raw`\section*{NeurIPS Paper Checklist}
[Copy the questions from the NeurIPS template, and answer each. Move this
after the references.]
`),pack:`neurips-2026`,styleFile:`neurips_2026.sty`},{id:`tmlr`,name:`TMLR`,group:`Conferences and journals`,description:`Any length, reviewed without names.`,source:j(`tmlr`,``),pack:`tmlr`,styleFile:`tmlr.sty`},{id:`lncs`,name:`Springer LNCS`,group:`Conferences and journals`,description:`llncs, the class of the Lecture Notes in Computer Science proceedings.`,source:E,pack:`lncs`},{id:`ieee-journal`,name:`IEEE journal`,group:`Conferences and journals`,description:`IEEEtran, the class of IEEE’s Transactions, in two columns.`,source:D(`journal`,String.raw`\author{[Name] and [Name]%
\thanks{[Name] is with [Department, University, City, Country]
(e-mail: [e-mail]).}%
\thanks{Manuscript received [date].}}
\markboth{[Journal], Vol.~[1], No.~[1], [Month Year]}%
{[Author]: [Short title]}`,String.raw`\IEEEPARstart{W}{hat} [is the question, and why does it matter?]`),pack:`ieee`},{id:`ieee-conference`,name:`IEEE conference`,group:`Conferences and journals`,description:`IEEEtran’s conference layout, with the authors in columns.`,source:D(`conference`,String.raw`\author{\IEEEauthorblockN{[Name]}
\IEEEauthorblockA{[Department]\\
{}[University, City, Country]\\
{}[e-mail]}
\and
\IEEEauthorblockN{[Name]}
\IEEEauthorblockA{[Department]\\
{}[University, City, Country]\\
{}[e-mail]}}`,`[What is the question, and why does it matter?]`),pack:`ieee`},{id:`acm-journal`,name:`ACM journal`,group:`Conferences and journals`,description:`acmart, as ACM’s Transactions set it.`,source:O(`acmsmall`,String.raw`\acmJournal{TOCHI}
\acmVolume{1}
\acmNumber{1}
\acmArticle{1}
\acmYear{2027}
\acmMonth{1}
\acmDOI{10.1145/0000000.0000000}`),pack:`acm`},{id:`acm-conference`,name:`ACM conference`,group:`Conferences and journals`,description:`acmart’s sigconf, the proceedings’ two columns.`,source:O(`sigconf`,String.raw`\acmConference[{[Short name]}]{[Conference]}{[Dates]}{[City, Country]}
\acmYear{2027}
\acmISBN{}
\acmDOI{10.1145/0000000.0000000}`),pack:`acm`},{id:`aps-article`,name:`Physical Review article`,group:`Conferences and journals`,description:`revtex4-2, as Physical Review B sets it.`,source:k(`prb`,S),pack:`aps`},{id:`aps-letter`,name:`Physical Review Letters`,group:`Conferences and journals`,description:`revtex4-2 for a Letter: no section headings, 3750 words.`,source:k(`prl`,String.raw`[Say what the problem is, and why it matters to physicists in other fields.]

\emph{[Methods.]}---[What you did.]

\emph{[Results.]}---[What you found.]

\emph{[Conclusions.]}---[What it means.]
`),pack:`aps`},{id:`apa-manuscript`,name:`APA manuscript`,group:`Conferences and journals`,description:`apa7: APA Style, 7th edition, double-spaced for a journal. Tables and figures go at the end.`,source:A(`man`,String.raw`\shorttitle{[Short title, 50 characters at most]}
\authorsnames[1,2]{[First Author], [Second Author]}
\authorsaffiliations{{[Department, University]}, {[Department, University]}}
\authornote{[Who paid, and any conflicts of interest.]

Correspondence concerning this article should be addressed to [First Author],
[address]. Email: [e-mail]}`),pack:`apa`},{id:`apa-student`,name:`APA student paper`,group:`Papers`,description:`apa7’s stu option: the course and the date it is due on the title page, tables and figures in the text.`,source:A(`stu,floatsintext`,String.raw`\authorsnames{[Your name]}
\authorsaffiliations{{[Department, University]}}
\course{[Course number: Course name]}
\professor{[Instructor]}
\duedate{[Date]}`)},..._,...b];export{N as n,x as t};