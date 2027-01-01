// src/latex/ast/to-latex.ts
var e = /^[A-Za-z@]+$/;
function t(r) {
	let i = "";
	return r.forEach((a, o) => {
		switch (a.kind) {
			case "text":
				i += a.value;
				break;
			case "space":
				i += " ";
				break;
			case "parbreak":
				i += "\n\n";
				break;
			case "comment": break;
			case "special":
				i += a.char;
				break;
			case "verb":
				i += `\\verb${a.star ? "*" : ""}|${a.value}|`;
				break;
			case "verbatim":
				i += `\\begin{${a.env}}${a.value}\\end{${a.env}}`;
				break;
			case "group":
				i += `{${t(a.children)}}`;
				break;
			case "math":
				i += a.delimiter === "\\(" ? `\\(${a.source}\\)` : a.delimiter === "\\[" ? `\\[${a.source}\\]` : `${a.delimiter}${a.source}${a.delimiter}`;
				break;
			case "environment":
				i += `\\begin{${a.name}}${n(a.args)}${t(a.children)}\\end{${a.name}}`;
				break;
			case "command": {
				i += `\\${a.name}${a.star ? "*" : ""}${n(a.args)}`;
				let t = r[o + 1];
				a.args.length === 0 && e.test(a.name) && t?.kind === "text" && /^[A-Za-z@]/.test(t.value) && (i += " ");
			}
		}
	}), i;
}
function n(e) {
	return e.map((e) => e.optional ? `[${t(e.children)}]` : `{${t(e.children)}}`).join("");
}
function r(e) {
	return e.map((e) => {
		switch (e.kind) {
			case "text": return e.value;
			case "special": return e.char;
			case "space":
			case "parbreak": return " ";
			case "group": return r(e.children);
			case "command": return `\\${e.name}`;
			default: return "";
		}
	}).join("");
}
// src/latex/lexer/lexer.ts
var i = /[A-Za-z@]/, a = /[ \t\r\n]/, o = /[\\{}$&#^_~% \t\r\n[\]]/, s = /* @__PURE__ */ new Set([
	"&",
	"#",
	"^",
	"_",
	"~"
]), c = /* @__PURE__ */ new Set([
	"url",
	"nolinkurl",
	"href"
]), l = [
	"verbatim*",
	"verbatim",
	"lstlisting",
	"CCSXML"
];
function u(e) {
	let t = [], n = 0, r = 0, l = (r, i, a, o = e.slice(i, a), s = {}) => {
		t.push({
			type: r,
			value: o,
			raw: e.slice(i, a),
			range: {
				start: i,
				end: a
			},
			...s
		}), n = a;
	};
	for (; n < e.length;) {
		let t = n, u = e[n];
		if (u === "\\") {
			if (te(e, t, l) || f(e, t, l) || ee(e, t, l)) continue;
			let n = t + 1;
			if (n < e.length && i.test(e[n])) for (; n < e.length && i.test(e[n]);) n++;
			else n < e.length && n++;
			l("command", t, n, e.slice(t + 1, n)), c.has(e.slice(t + 1, n)) && (r = d(e, n));
		} else if (u === "{") l("begin-group", t, t + 1);
		else if (u === "}") l("end-group", t, t + 1);
		else if (u === "$") l("math-shift", t, t + 1);
		else if (s.has(u)) l("special", t, t + 1);
		else if (u === "%" && t < r) l("text", t, t + 1);
		else if (u === "%") {
			let n = e.indexOf("\n", t);
			if (n === -1) n = e.length;
			else for (n++; n < e.length && (e[n] === " " || e[n] === "	");) n++;
			l("comment", t, n);
		} else if (a.test(u)) {
			let n = t, r = 0;
			for (; n < e.length && a.test(e[n]);) e[n] === "\n" && r++, n++;
			let i = t === 0 || e[t - 1] === "\n";
			l(r >= 2 || r >= 1 && i ? "parbreak" : "space", t, n);
		} else if (u === "[" || u === "]") l("text", t, t + 1);
		else {
			let n = t + 1;
			for (; n < e.length && !o.test(e[n]);) n++;
			l("text", t, n);
		}
	}
	return t;
}
function d(e, t) {
	let n = t;
	for (; /[ \t]/.test(e[n] ?? "");) n++;
	if (e[n] !== "{") return 0;
	for (let t = 0; n < e.length; n++) {
		let r = e[n];
		if (r === "\\") n++;
		else if (r === "{") t++;
		else if (r === "}" && --t === 0) return n;
		else if (r === "\n" && e[n + 1] === "\n") return 0;
	}
	return 0;
}
function f(e, t, n) {
	if (!e.startsWith("\\verb", t)) return !1;
	let r = t + 5;
	if (r < e.length && i.test(e[r])) return !1;
	let a = e[r] === "*";
	a && r++;
	let o = e[r];
	if (o === void 0 || o === "\n") return !1;
	let s = r + 1, c = s;
	for (; c < e.length && e[c] !== o && e[c] !== "\n";) c++;
	let l = e[c] === o;
	return n("verb", t, l ? c + 1 : c, e.slice(s, c), {
		star: a,
		name: "verb",
		unterminated: !l
	}), !0;
}
function p(e, t) {
	if (e[t] !== "[") return null;
	let n = 0;
	for (let r = t + 1; r < e.length; r++) {
		let i = e[r];
		if (i === "{") n++;
		else if (i === "}") n--;
		else if (i === "]" && n <= 0) return {
			text: e.slice(t + 1, r),
			end: r + 1
		};
		else if (i === "\n" && e[r + 1] === "\n") return null;
	}
	return null;
}
function ee(e, t, n) {
	if (!e.startsWith("\\lstinline", t)) return !1;
	let r = t + 10;
	if (r < e.length && i.test(e[r])) return !1;
	let a = p(e, r);
	a && (r = a.end);
	let o = e[r];
	if (o === void 0 || o === "\n") return !1;
	let s = o === "{" ? "}" : o, c = r + 1, l = c;
	for (; l < e.length && e[l] !== s && e[l] !== "\n";) l++;
	let u = e[l] === s;
	return n("verb", t, u ? l + 1 : l, e.slice(c, l), {
		name: "lstinline",
		...a ? { options: a.text } : {},
		unterminated: !u
	}), !0;
}
function te(e, t, n) {
	for (let r of l) {
		let i = `\\begin{${r}}`;
		if (!e.startsWith(i, t)) continue;
		let a = t + i.length, o = r === "lstlisting" ? p(e, a) : null;
		if (o && (a = o.end), r === "lstlisting") {
			let t = e.indexOf("\n", a), n = e.indexOf(`\\end{${r}}`, a);
			t !== -1 && (n === -1 || t < n) && (a = t);
		}
		let s = `\\end{${r}}`, c = e.indexOf(s, a), l = c !== -1, u = l ? c : e.length, d = e[a] === "\n" ? a + 1 : a;
		return n("verbatim", t, l ? c + s.length : e.length, e.slice(Math.min(d, u), u), {
			env: r,
			star: r.endsWith("*"),
			unterminated: !l,
			...o ? { options: o.text } : {}
		}), !0;
	}
	return !1;
}
// src/latex/commands/registry.ts
function m(e) {
	return e.split(/\s+/).filter(Boolean);
}
var h = [
	"theorem",
	"lemma",
	"corollary",
	"proposition",
	"definition",
	"conjecture",
	"example",
	"exercise",
	"remark",
	"note",
	"case",
	"claim",
	"problem",
	"property",
	"question",
	"solution",
	"proof"
], g = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map();
function v(e, t, n, r = "command") {
	for (let i of Array.isArray(e) ? e : [e]) g.set(i, {
		args: m(t),
		kind: r,
		doc: n
	});
}
function y(e, t, n, { math: r = !1, alignment: i = !1 } = {}) {
	for (let a of Array.isArray(e) ? e : [e]) _.set(a, {
		args: m(t),
		math: r,
		alignment: i || r,
		doc: n
	});
}
v("documentclass", "o m", "Selects the document class and its options.", "preamble"), v("usepackage", "o m", "Loads a package.", "preamble"), v("geometry", "m", "Sets the page margins (geometry package).", "preamble"), v("pagestyle", "m", "What heads and foots each page: plain (the page number) or empty.", "preamble"), v("protect", "", "Keeps the next command whole in a caption or a \\thanks."), v(["raggedbottom", "flushbottom"], "", "Whether pages end where their text does, or stretch to one height. The preview’s always do the first.", "preamble"), v("title", "o m", "Sets the document title used by \\maketitle. acmart: \\title[Running head]{Title}.", "preamble"), v("author", "o m", "Sets the author(s); separate several with \\and. elsarticle: \\author[a,b]{Name} with affiliation labels.", "preamble"), v("date", "m", "Sets the date used by \\maketitle (default \\today).", "preamble"), v("and", "", "Separates authors in \\author."), v(["And", "AND"], "", "Conference styles: separates authors in \\author, \\AND on a new line."), v("twocolumn", "o", "Starts a page in two columns, under text across both: \\twocolumn[…]."), v("vskip", "", "TeX: a vertical space, \\vskip 6pt."), v("thanks", "m", "Adds a footnote to the title or author."), v("maketitle", "", "Typesets the title block."), y("frontmatter", "", "elsarticle: title, authors, addresses, abstract and keywords; typeset at its end."), y("keyword", "", "elsarticle: keywords, separated by \\sep."), y("highlights", "", "elsarticle: 3 to 5 findings, an \\item each, on a page of their own for the journal; the preview leaves them out."), y("graphicalabstract", "", "elsarticle: a picture that sums the paper up, on a page of its own; the preview leaves it out."), v("journal", "m", "elsarticle: the journal named in the \"Preprint submitted to\" footer.", "preamble"), v(["address", "affiliation"], "o m", "elsarticle: an author address, labelled for \\author[label]."), v("ead", "o m", "elsarticle: the previous author’s e-mail address (\\ead[url]{…} for a web page)."), v([
	"cortext",
	"fntext",
	"tnotetext"
], "o m", "elsarticle: a title-page note, labelled for \\corref/\\fnref/\\tnoteref."), v([
	"corref",
	"fnref",
	"tnoteref"
], "m", "elsarticle: marks an author or the title with a labelled note."), v("sep", "", "elsarticle: separates keywords."), v("subtitle", "m", "llncs: a line under the title.", "preamble"), v("institute", "m", "llncs: the authors’ addresses, separated by \\and and numbered for \\inst.", "preamble"), v("inst", "m", "llncs: the number of an author’s \\institute."), v("orcidID", "m", "llncs: an author’s ORCID iD."), v(["titlerunning", "authorrunning"], "m", "llncs: the short form for the head of each page (class option runningheads).", "preamble"), v(["toctitle", "tocauthor"], "m", "llncs: the form for the volume’s contents.", "preamble"), v("keywords", "m", "Keywords: llncs separates them by \\and, in the abstract; acmart and apa7 by commas, before \\maketitle."), v("ackname", "", "llncs: the heading “Acknowledgments.”"), v("discintname", "", "llncs: the heading “Disclosure of Interests.”"), y("credits", "", "llncs: acknowledgements and declarations, in small type."), v("markboth", "m m", "IEEEtran: the running heads, \\markboth{Journal, volume, date}{Author: Title}.", "preamble"), v("IEEEauthorblockN", "m", "IEEEtran: authors’ names, in a conference paper."), v("IEEEauthorblockA", "m", "IEEEtran: their affiliation, in a conference paper."), v("IEEEmembership", "m", "IEEEtran: an author’s grade of membership."), v("IEEEauthorrefmark", "m", "IEEEtran: a mark joining an author to an affiliation."), v("IEEEcompsocitemizethanks", "m", "IEEEtran: affiliations, an \\IEEEcompsocthanksitem each."), v("IEEEcompsocthanksitem", "o", "IEEEtran: one affiliation."), v("IEEEPARstart", "m m", "IEEEtran: the first word, \\IEEEPARstart{T}{his}, with a first letter two lines tall."), v(["IEEEoverridecommandlockouts", "IEEEpeerreviewmaketitle"], "", "IEEEtran: for the class; nothing to see here.", "preamble"), y("IEEEkeywords", "", "IEEEtran: the index terms, after the abstract."), y("IEEEproof", "o", "IEEEtran: a proof, which ends with a filled box."), y(["IEEEbiography", "IEEEbiographynophoto"], "o m", "IEEEtran: an author’s biography, at the end of a journal paper."), v("icmltitle", "m", "ICML: the title, in \\twocolumn[…]."), v("icmltitlerunning", "m", "ICML: a short title for the running heads."), y("icmlauthorlist", "", "ICML: the authors, an \\icmlauthor for each."), v("icmlauthor", "m m", "ICML: \\icmlauthor{Name}{keys}: an author, and the keys of their affiliations and symbols."), v("icmlsetsymbol", "m m", "ICML: \\icmlsetsymbol{equal}{*}: a mark that authors can have."), v("icmlaffiliation", "m m", "ICML: the affiliation with this key."), v("icmlcorrespondingauthor", "m m", "ICML: whom to write to, and their e-mail address."), v("icmlkeywords", "m", "ICML: keywords, which are not printed."), v("printAffiliationsAndNotice", "m", "ICML: the affiliations and the notice, at the foot of the first column."), v("icmlEqualContribution", "", "ICML: “Equal contribution”, in \\printAffiliationsAndNotice."), v("shortauthors", "", "acmart: the authors in the running heads: \\renewcommand{\\shortauthors}{…}.", "preamble"), v("email", "o m", "llncs: an e-mail address in \\institute. acmart and revtex: the last author’s."), v("affiliation", "o m", "Where the authors before it work. acmart: \\institution, \\city, \\country…"), v("additionalaffiliation", "m", "acmart: another affiliation, as a note."), v(["institution", "position"], "m", "acmart: in an \\affiliation."), v("department", "o m", "acmart: in an \\affiliation."), v([
	"streetaddress",
	"city",
	"state",
	"postcode",
	"country"
], "m", "acmart: in an \\affiliation. Every one needs a \\country."), v("orcid", "m", "acmart: the last author’s ORCID, which the PDF links the name to."), v("authornote", "m", "acmart: a note about the last author. apa7: the note at the foot of the title page."), v("authornotemark", "o", "acmart: the mark of an \\authornote again."), v(["titlenote", "subtitlenote"], "m", "acmart: a note about the title."), v("authorsaddresses", "m", "acmart: the authors’ addresses, in other words."), v("ccsdesc", "o m", "acmart: a concept from dl.acm.org/ccs, \\ccsdesc[500]{General~Specific}. 500 is bold and 300 italic.", "preamble"), v("received", "o m", "acmart and revtex: when the paper was received.", "preamble"), v("acmConference", "o m m m", "acmart: \\acmConference[Short]{Name}{Date}{Place}.", "preamble"), v("acmJournal", "m", "acmart: the journal, by its code: TOCHI.", "preamble"), v([
	"acmVolume",
	"acmNumber",
	"acmArticle",
	"acmYear",
	"acmMonth"
], "m", "acmart: where the paper appears.", "preamble"), v([
	"acmBooktitle",
	"acmISBN",
	"acmSubmissionID",
	"acmArticleSeq"
], "m", "acmart: where the paper appears.", "preamble"), v("setcopyright", "m", "acmart: whose the copyright is: acmlicensed, acmcopyright, rightsretained, cc or none.", "preamble"), v("acmDOI", "m", "acmart: the paper’s DOI, without https://doi.org/.", "preamble"), v("setcctype", "o m", "acmart: which Creative Commons licence.", "preamble"), v("copyrightyear", "m", "acmart: the year of the copyright.", "preamble"), v("settopmatter", "m", "acmart: what the title page prints: printacmref, printccs, printfolios.", "preamble"), v("citestyle", "m", "acmart: acmnumeric or acmauthoryear.", "preamble"), v("setcitestyle", "m", "natbib: how citations look: numbers, authoryear, square, round.", "preamble"), v("Description", "o m", "acmart: what a figure shows, for who can’t see it."), v("grantsponsor", "m m m", "acmart: who paid for the work."), v("grantnum", "o m m", "acmart: a grant’s number."), y("CCSXML", "", "acmart: the concepts, for ACM’s computers."), y("acks", "", "acmart: the acknowledgments, left out of an anonymous copy."), y("teaserfigure", "", "acmart: a figure across the page, under the authors."), y([
	"anonsuppress",
	"printonly",
	"screenonly"
], "", "acmart: text for some copies of the paper."), v("noaffiliation", "", "revtex: the authors before it have no affiliation."), v("collaboration", "m", "revtex: the collaboration the authors before it belong to."), v("altaffiliation", "o m", "revtex: another affiliation, as a note: \\altaffiliation[Also at ]{…}."), v("homepage", "o m", "revtex: the last author’s web page, as a note."), v(["firstname", "surname"], "m", "revtex: which part of an author’s name this is."), v("preprint", "m", "revtex: a preprint number, at the top of the first page."), v("pacs", "m", "revtex: PACS numbers, printed with the option showpacs."), v([
	"revised",
	"accepted",
	"published"
], "o m", "revtex: when that happened, printed with the \\date."), v("squeezetable", "", "revtex: the table after it is in \\scriptsize."), v("onlinecite", "o o m", "revtex: the citation’s numbers without brackets."), v("textcite", "o o m", "revtex: a citation in the text, as \\citet."), v([
	"bibnamefont",
	"bibfnamefont",
	"citenamefont",
	"enquote",
	"translation"
], "m", "APS’s bibliographies: a part of an entry."), v("BibitemShut", "m", "APS’s bibliographies: how an entry ends."), v("BibitemOpen", "", "APS’s bibliographies: an entry starts."), v("selectlanguage", "m", "babel: the language of the text after it."), y(["acknowledgments", "acknowledgements"], "", "revtex: the acknowledgments, under a heading (none in a Letter)."), y("ruledtabular", "", "revtex: a tabular as wide as the column, with rules."), y("widetext", "", "revtex: text as wide as the page, for long equations."), v("shorttitle", "m", "apa7: the running head, printed in capitals.", "preamble"), v("authorsnames", "o m", "apa7: the authors, between commas, with the numbers of their affiliations: \\authorsnames[1,{1,2}]{A, B}.", "preamble"), v("authorsaffiliations", "m", "apa7: the affiliations, between commas; braces around one that has a comma.", "preamble"), v("abstract", "m", "apa7: the abstract, before \\maketitle, which prints it on its own page.", "preamble"), v([
	"course",
	"professor",
	"duedate"
], "m", "apa7: on a student paper’s title page (the option stu).", "preamble"), v("note", "m", "apa7: a line under the affiliations.", "preamble"), v("addORCIDlink", "m m", "apa7: a name and its ORCID, in the \\authornote."), v(["figurenote", "tablenote"], "m", "apa7: a note under a figure or a table."), v("newtheorem", "s m o m o", "Defines a theorem-like environment: \\newtheorem{name}[counter]{Title}[within].", "preamble"), v("theoremstyle", "m", "amsthm: how the \\newtheorem’s after it look: plain, definition or remark.", "preamble"), v("qed", "", "Ends a proof with a box at the right margin."), y(h, "o", "A theorem-like environment: llncs defines it, and in other classes \\newtheorem does."), v("chapter", "s o m", "report: starts a numbered chapter on a new page."), v("appendix", "s o", "Letters the chapters or sections after it: Appendix A, B… IEEEtran: the paper’s only appendix, \\appendix[Title]. revtex: \\appendix* when there is only one."), v("appendices", "", "IEEEtran: each \\section after it is an appendix."), v("section", "s o m", "Starts a numbered section (\\section* is unnumbered)."), v("subsection", "s o m", "Starts a numbered subsection."), v("subsubsection", "s o m", "Starts a numbered subsubsection."), v("paragraph", "s o m", "Starts a run-in paragraph heading."), v("subparagraph", "s o m", "Starts a run-in subparagraph heading."), v("emph", "m", "Emphasises text (italic, or upright inside italic)."), v("textbf", "m", "Bold text."), v("textit", "m", "Italic text."), v("textsl", "m", "Slanted text."), v("textsc", "m", "Small capitals."), v("texttt", "m", "Typewriter (monospaced) text."), v("textrm", "m", "Roman (serif) text."), v("textsf", "m", "Sans-serif text."), v("textup", "m", "Upright text."), v("textmd", "m", "Medium-weight text."), v("MakeUppercase", "m", "Text in capitals."), v("MakeLowercase", "m", "Text without capitals."), v("textnormal", "m", "Text in the document’s normal font."), v("underline", "m", "Underlined text."), v([
	"bfseries",
	"mdseries",
	"itshape",
	"slshape",
	"upshape",
	"scshape",
	"ttfamily",
	"rmfamily",
	"sffamily",
	"normalfont",
	"em"
], "", "Font declaration: applies to the rest of the current group.", "declaration"), v([
	"tiny",
	"scriptsize",
	"footnotesize",
	"small",
	"normalsize",
	"large",
	"Large",
	"LARGE",
	"huge",
	"Huge"
], "", "Size declaration: applies to the rest of the current group.", "declaration"), v([
	"centering",
	"raggedright",
	"raggedleft"
], "", "Alignment declaration for the current group.", "declaration"), v("par", "", "Ends the current paragraph."), v("noindent", "", "Starts the next paragraph without indentation."), v("indent", "", "Indents the start of a paragraph."), v("newline", "", "Breaks the line."), v("\\", "s o", "Breaks the line."), v("newpage", "", "Ends the page."), v("clearpage", "", "Ends the page."), v("item", "o", "Starts a list item; the optional argument replaces the label."), v("footnote", "o m", "Adds a footnote."), v("label", "m", "Labels the current section or equation for \\ref."), v("sqrt", "o m", "Square root (math); \\sqrt[n]{x} is an nth root."), v("tableofcontents", "", "Table of contents, from the sections."), v("listoffigures", "", "A list of the figures’ captions."), v("listoftables", "", "A list of the tables’ captions."), v("numberwithin", "m m", "amsmath: numbers a counter within another: \\numberwithin{equation}{section}.", "preamble"), v(["nonumber", "notag"], "", "No number for this equation line (amsmath)."), v("tag", "s m", "Custom equation number (amsmath)."), v("cite", "s o o m", "Citation: Author [Year] with natbib, [n] without."), v(["citet", "Citet"], "s o o m", "Textual citation: Author [Year]."), v(["citep", "Citep"], "s o o m", "Parenthetical citation: [Author, Year]."), v(["citealt", "Citealt"], "s o o m", "Textual citation without brackets: Author Year."), v(["citealp", "Citealp"], "s o o m", "Parenthetical citation without brackets: Author, Year."), v(["citeauthor", "Citeauthor"], "s o o m", "The cited work’s authors."), v("citefullauthor", "o o m", "The cited work’s full author list."), v("citeyear", "s o o m", "The cited work’s year."), v("citeyearpar", "s o o m", "The cited work’s year in brackets."), v("citenum", "m", "The cited work’s number."), v("nocite", "m", "Add works to the bibliography without citing them; \\nocite{*} adds all."), v("bibliography", "m", "Typeset the bibliography from the reference library (BibTeX)."), v("bibliographystyle", "m", "BibTeX style for the bibliography, e.g. plainnat.", "preamble"), v("bibitem", "o m", "An entry in thebibliography: \\bibitem[label]{key}."), v("newblock", "", "Separates the blocks of a bibliography entry."), v("natexlab", "m", "natbib: the letter distinguishing works by the same authors and year."), v(["bibinfo", "bibfield"], "m m", "ACM’s bibliographies: what a part of an entry is, and its text."), v([
	"showarticletitle",
	"shownote",
	"showDOI",
	"showURL"
], "m", "ACM’s bibliographies: a part of an entry."), v([
	"showISBNx",
	"showISBNxiii",
	"showISSN",
	"showLCCN",
	"showCODEN"
], "m", "ACM’s bibliographies: a number that isn’t printed."), v("showeprint", "o m", "ACM’s bibliographies: where the preprint is."), v("url", "m", "A URL, typeset in typewriter type."), v("doi", "m", "A DOI, as \"doi: …\"."), v("ref", "m", "Number of a labelled item."), v("eqref", "m", "Equation number in parentheses."), v("pageref", "m", "Page of a labelled item."), v("today", "", "Today’s date.", "symbol"), v("LaTeX", "", "The LaTeX logo.", "symbol"), v("TeX", "", "The TeX logo.", "symbol"), v([
	"ldots",
	"dots",
	"textellipsis"
], "", "Ellipsis …", "symbol"), v("textbackslash", "", "Backslash \\", "symbol"), v("textasciicircum", "", "Circumflex ^ (^ alone starts a superscript).", "symbol"), v("textasciitilde", "", "Tilde ~ (~ alone is a tie).", "symbol"), v(/* @__PURE__ */ "textendash.textemdash.textbullet.textquoteleft.textquoteright.textquotedblleft.textquotedblright.S.P.dag.ddag.copyright.textregistered.texttrademark.pounds.ss.ae.AE.oe.OE.o.O.aa.AA.l.L.i.j".split("."), "", "Text symbol.", "symbol"), v([
	"%",
	"$",
	"&",
	"#",
	"_",
	"{",
	"}"
], "", "Escaped special character.", "symbol"), v(" ", "", "Interword space (control space).", "symbol"), v(",", "", "Thin space.", "symbol"), v([
	"-",
	"/",
	"@"
], "", "Spacing/hyphenation control.", "symbol"), v([
	"'",
	"`",
	"^",
	"\"",
	"~",
	"=",
	".",
	"u",
	"v",
	"H",
	"c",
	"r",
	"d",
	"b",
	"k",
	"t"
], "m", "Accent over or under the next character.", "accent"), y("document", "", "The document body."), y("itemize", "", "Bulleted list."), y("enumerate", "", "Numbered list."), y("description", "", "Description list: \\item[term] text."), y("center", "", "Centred lines."), y("flushleft", "", "Left-aligned lines."), y("flushright", "", "Right-aligned lines."), y("quote", "", "Short indented quotation."), y("quotation", "", "Indented quotation with paragraph indentation."), y("abstract", "", "The abstract."), y("titlepage", "", "A page of your own design, with no number."), y(["verbatim", "verbatim*"], "", "Text exactly as typed, in typewriter font."), y([
	"equation",
	"equation*",
	"displaymath",
	"math"
], "", "Displayed equation.", { math: !0 }), y([
	"align",
	"align*",
	"gather",
	"gather*",
	"multline",
	"multline*"
], "", "Displayed equations (amsmath).", { math: !0 }), y("tabular", "o m", "A table.", { alignment: !0 }), y(["table", "table*"], "o", "A table float (shown where it is written; \\caption numbers it)."), y(["figure", "figure*"], "o", "A figure float (shown where it is written; \\caption numbers it)."), v("caption", "o m", "Numbered caption of a figure or table."), y("lstlisting", "o", "Program code (listings): \\begin{lstlisting}[language=Python, caption=…] … \\end{lstlisting}."), v("lstinline", "o m", "Inline code (listings): \\lstinline|x = 1| or \\lstinline[language=C]{int x;}."), v("lstset", "m", "Sets listings options for the code that follows: \\lstset{language=Python, basicstyle=\\ttfamily}."), v("lstdefinestyle", "m m", "Names a set of listings options, used with style=name."), v("includegraphics", "o m", "An image from this document’s Images (graphicx): \\includegraphics[width=\\linewidth]{name}. PNG and JPEG are shown; PDF figures appear as a framed box."), v([
	"textwidth",
	"linewidth",
	"columnwidth",
	"hsize"
], "", "The width of the text, for a length: width=0.8\\linewidth."), v("graphicspath", "m", "Folders \\includegraphics also searches: \\graphicspath{{figs/}}.", "preamble"), v("hline", "", "A horizontal rule across the table."), v("cline", "m", "A rule under columns a–b: \\cline{a-b}."), v("multicolumn", "m m m", "A cell spanning columns: \\multicolumn{n}{spec}{text}."), v([
	"toprule",
	"midrule",
	"bottomrule"
], "o", "booktabs rule."), v("cmidrule", "", "booktabs rule under columns: \\cmidrule(lr){a-b}."), v("tabularnewline", "", "Ends a table row."), y("thebibliography", "m", "The bibliography: \\bibitem entries."), y("algorithm", "o", "An algorithm float, ruled (algorithm.sty; shown where it is written, \\caption numbers it)."), y("algorithmic", "o", "Pseudocode (algpseudocode): \\begin{algorithmic}[1] numbers every line, [n] every n-th."), v("State", "", "A statement: one line of the algorithm."), v("Statex", "", "An unnumbered line with no statement."), v("Require", "", "The algorithm’s input, after a bold “Require:”."), v("Ensure", "", "The algorithm’s output, after a bold “Ensure:”."), v("Return", "", "Prints a bold “return”."), v("Call", "m m", "A procedure call: \\Call{Name}{args} prints Name(args)."), v("Comment", "m", "A comment, flush right after ▷."), v(["If", "ElsIf"], "m", "if/else if … then: \\If{condition} … \\EndIf."), v("Else", "", "The else branch of an \\If."), v([
	"While",
	"For",
	"ForAll"
], "m", "A loop: \\While{condition} … \\EndWhile (\\EndFor for \\For)."), v("Repeat", "", "repeat … \\Until{condition}."), v("Until", "m", "Ends a \\Repeat loop: until condition."), v("Loop", "", "An endless loop, to \\EndLoop."), v(["Procedure", "Function"], "m m", "\\Procedure{Name}{args} … \\EndProcedure (\\EndFunction)."), v([
	"EndIf",
	"EndFor",
	"EndWhile",
	"EndLoop",
	"EndProcedure",
	"EndFunction"
], "", "Closes its block, printing “end …” (not with the noend option).");
var b = /* @__PURE__ */ new Set([
	"cite",
	"citet",
	"Citet",
	"citep",
	"Citep",
	"citealt",
	"Citealt",
	"citealp",
	"Citealp",
	"citeauthor",
	"Citeauthor",
	"citefullauthor",
	"citeyear",
	"citeyearpar",
	"citenum",
	"onlinecite",
	"textcite"
]);
for (let e of [
	...b,
	"nocite",
	"bibliography",
	"bibliographystyle",
	"bibitem",
	"label",
	"ref",
	"eqref",
	"pageref",
	"url",
	"doi",
	"acmDOI",
	"orcid",
	"documentclass",
	"usepackage",
	"includegraphics",
	"graphicspath"
]) g.get(e).raw = !0;
function x(e) {
	return g.get(e);
}
function S(e) {
	return _.get(e);
}
function ne() {
	return [...g.keys()];
}
function C() {
	return [..._.keys()];
}
// src/latex/math/symbols.ts
var w = {
	"+": "+",
	"-": "−",
	"=": "=",
	"<": "<",
	">": ">",
	"(": "(",
	")": ")",
	"[": "[",
	"]": "]",
	"/": "/",
	"|": "|",
	",": ",",
	";": ";",
	":": ":",
	"!": "!",
	"?": "?",
	".": ".",
	"*": "∗",
	"\\pm": "±",
	"\\mp": "∓",
	"\\times": "×",
	"\\div": "÷",
	"\\cdot": "⋅",
	"\\ast": "∗",
	"\\star": "⋆",
	"\\circ": "∘",
	"\\bullet": "∙",
	"\\oplus": "⊕",
	"\\ominus": "⊖",
	"\\otimes": "⊗",
	"\\oslash": "⊘",
	"\\triangleright": "▷",
	"\\triangleleft": "◁",
	"\\odot": "⊙",
	"\\cup": "∪",
	"\\cap": "∩",
	"\\sqcup": "⊔",
	"\\sqcap": "⊓",
	"\\uplus": "⊎",
	"\\vee": "∨",
	"\\lor": "∨",
	"\\wedge": "∧",
	"\\land": "∧",
	"\\setminus": "∖",
	"\\wr": "≀",
	"\\dagger": "†",
	"\\ddagger": "‡",
	"\\amalg": "⨿",
	"\\leq": "≤",
	"\\le": "≤",
	"\\geq": "≥",
	"\\ge": "≥",
	"\\neq": "≠",
	"\\ne": "≠",
	"\\equiv": "≡",
	"\\approx": "≈",
	"\\cong": "≅",
	"\\sim": "∼",
	"\\simeq": "≃",
	"\\propto": "∝",
	"\\ll": "≪",
	"\\gg": "≫",
	"\\subset": "⊂",
	"\\supset": "⊃",
	"\\subseteq": "⊆",
	"\\supseteq": "⊇",
	"\\in": "∈",
	"\\notin": "∉",
	"\\ni": "∋",
	"\\mid": "∣",
	"\\parallel": "∥",
	"\\perp": "⟂",
	"\\models": "⊨",
	"\\vdash": "⊢",
	"\\dashv": "⊣",
	"\\prec": "≺",
	"\\succ": "≻",
	"\\preceq": "⪯",
	"\\succeq": "⪰",
	"\\doteq": "≐",
	"\\asymp": "≍",
	"\\coloneqq": "≔",
	"\\to": "→",
	"\\rightarrow": "→",
	"\\leftarrow": "←",
	"\\gets": "←",
	"\\leftrightarrow": "↔",
	"\\Rightarrow": "⇒",
	"\\Leftarrow": "⇐",
	"\\Leftrightarrow": "⇔",
	"\\iff": "⟺",
	"\\implies": "⟹",
	"\\impliedby": "⟸",
	"\\mapsto": "↦",
	"\\longrightarrow": "⟶",
	"\\longleftarrow": "⟵",
	"\\longleftrightarrow": "⟷",
	"\\Longrightarrow": "⟹",
	"\\Longleftarrow": "⟸",
	"\\longmapsto": "⟼",
	"\\uparrow": "↑",
	"\\downarrow": "↓",
	"\\Uparrow": "⇑",
	"\\Downarrow": "⇓",
	"\\hookrightarrow": "↪",
	"\\hookleftarrow": "↩",
	"\\nearrow": "↗",
	"\\searrow": "↘",
	"\\nwarrow": "↖",
	"\\swarrow": "↙",
	"\\forall": "∀",
	"\\exists": "∃",
	"\\nexists": "∄",
	"\\neg": "¬",
	"\\lnot": "¬",
	"\\ldots": "…",
	"\\dots": "…",
	"\\dotsc": "…",
	"\\dotsb": "⋯",
	"\\cdots": "⋯",
	"\\vdots": "⋮",
	"\\ddots": "⋱",
	"\\colon": ":",
	"\\{": "{",
	"\\}": "}",
	"\\|": "‖"
}, T = {
	alpha: ["α", !1],
	beta: ["β", !1],
	gamma: ["γ", !1],
	delta: ["δ", !1],
	epsilon: ["ϵ", !1],
	varepsilon: ["ε", !1],
	zeta: ["ζ", !1],
	eta: ["η", !1],
	theta: ["θ", !1],
	vartheta: ["ϑ", !1],
	iota: ["ι", !1],
	kappa: ["κ", !1],
	lambda: ["λ", !1],
	mu: ["μ", !1],
	nu: ["ν", !1],
	xi: ["ξ", !1],
	pi: ["π", !1],
	varpi: ["ϖ", !1],
	rho: ["ρ", !1],
	varrho: ["ϱ", !1],
	sigma: ["σ", !1],
	varsigma: ["ς", !1],
	tau: ["τ", !1],
	upsilon: ["υ", !1],
	phi: ["ϕ", !1],
	varphi: ["φ", !1],
	chi: ["χ", !1],
	psi: ["ψ", !1],
	omega: ["ω", !1],
	Gamma: ["Γ", !0],
	Delta: ["Δ", !0],
	Theta: ["Θ", !0],
	Lambda: ["Λ", !0],
	Xi: ["Ξ", !0],
	Pi: ["Π", !0],
	Sigma: ["Σ", !0],
	Upsilon: ["Υ", !0],
	Phi: ["Φ", !0],
	Psi: ["Ψ", !0],
	Omega: ["Ω", !0],
	infty: ["∞", !0],
	partial: ["∂", !1],
	nabla: ["∇", !0],
	emptyset: ["∅", !0],
	varnothing: ["⌀", !0],
	hbar: ["ℏ", !1],
	ell: ["ℓ", !1],
	Re: ["ℜ", !0],
	Im: ["ℑ", !0],
	aleph: ["ℵ", !0],
	wp: ["℘", !0],
	prime: ["′", !0],
	angle: ["∠", !0],
	triangle: ["△", !0],
	top: ["⊤", !0],
	bot: ["⊥", !0],
	imath: ["ı", !1],
	jmath: ["ȷ", !1],
	"%": ["%", !0],
	$: ["$", !0],
	"#": ["#", !0],
	"&": ["&", !0],
	_: ["_", !0]
}, re = {
	langle: "⟨",
	rangle: "⟩",
	lbrace: "{",
	rbrace: "}",
	lbrack: "[",
	rbrack: "]",
	vert: "|",
	Vert: "‖",
	lvert: "|",
	rvert: "|",
	lVert: "‖",
	rVert: "‖",
	lfloor: "⌊",
	rfloor: "⌋",
	lceil: "⌈",
	rceil: "⌉",
	backslash: "\\",
	"{": "{",
	"}": "}",
	"|": "‖"
}, E = {
	sum: ["∑", !0],
	prod: ["∏", !0],
	coprod: ["∐", !0],
	bigcup: ["⋃", !0],
	bigcap: ["⋂", !0],
	bigoplus: ["⨁", !0],
	bigotimes: ["⨂", !0],
	bigodot: ["⨀", !0],
	biguplus: ["⨄", !0],
	bigvee: ["⋁", !0],
	bigwedge: ["⋀", !0],
	bigsqcup: ["⨆", !0],
	int: ["∫", !1],
	iint: ["∬", !1],
	iiint: ["∭", !1],
	oint: ["∮", !1]
}, D = /* @__PURE__ */ new Set([
	"sin",
	"cos",
	"tan",
	"cot",
	"sec",
	"csc",
	"arcsin",
	"arccos",
	"arctan",
	"sinh",
	"cosh",
	"tanh",
	"coth",
	"log",
	"ln",
	"lg",
	"exp",
	"deg",
	"arg",
	"dim",
	"hom",
	"ker"
]), O = {
	lim: "lim",
	limsup: "lim sup",
	liminf: "lim inf",
	max: "max",
	min: "min",
	sup: "sup",
	inf: "inf",
	det: "det",
	gcd: "gcd",
	Pr: "Pr"
}, ie = {
	",": "0.1667em",
	thinspace: "0.1667em",
	":": "0.2222em",
	">": "0.2222em",
	medspace: "0.2222em",
	";": "0.2778em",
	thickspace: "0.2778em",
	"!": "-0.1667em",
	negthinspace: "-0.1667em",
	" ": "0.3333em",
	enspace: "0.5em",
	quad: "1em",
	qquad: "2em"
}, ae = {
	big: "1.2em",
	Big: "1.8em",
	bigg: "2.4em",
	Bigg: "3em"
}, k = {
	hat: [
		"^",
		!1,
		!1
	],
	widehat: [
		"^",
		!0,
		!1
	],
	check: [
		"ˇ",
		!1,
		!1
	],
	tilde: [
		"~",
		!1,
		!1
	],
	widetilde: [
		"~",
		!0,
		!1
	],
	acute: [
		"´",
		!1,
		!1
	],
	grave: [
		"`",
		!1,
		!1
	],
	dot: [
		"˙",
		!1,
		!1
	],
	ddot: [
		"¨",
		!1,
		!1
	],
	breve: [
		"˘",
		!1,
		!1
	],
	bar: [
		"¯",
		!1,
		!1
	],
	vec: [
		"→",
		!1,
		!1
	],
	overline: [
		"‾",
		!0,
		!1
	],
	overrightarrow: [
		"→",
		!0,
		!1
	],
	overleftarrow: [
		"←",
		!0,
		!1
	],
	underline: [
		"_",
		!0,
		!0
	]
}, oe = {
	pmatrix: ["(", ")"],
	bmatrix: ["[", "]"],
	Bmatrix: ["{", "}"],
	vmatrix: ["|", "|"],
	Vmatrix: ["‖", "‖"],
	cases: ["{", ""]
}, se = {
	bold: [
		119808,
		119834,
		120782
	],
	italic: [
		119860,
		119886,
		null
	],
	"bold-italic": [
		119912,
		119938,
		null
	],
	"double-struck": [
		120120,
		120146,
		120792
	],
	script: [
		119964,
		119990,
		null
	],
	fraktur: [
		120068,
		120094,
		null
	],
	"sans-serif": [
		120224,
		120250,
		120802
	],
	monospace: [
		120432,
		120458,
		120822
	]
}, ce = {
	italic: { h: "ℎ" },
	"double-struck": {
		C: "ℂ",
		H: "ℍ",
		N: "ℕ",
		P: "ℙ",
		Q: "ℚ",
		R: "ℝ",
		Z: "ℤ"
	},
	script: {
		B: "ℬ",
		E: "ℰ",
		F: "ℱ",
		H: "ℋ",
		I: "ℐ",
		L: "ℒ",
		M: "ℳ",
		R: "ℛ",
		e: "ℯ",
		g: "ℊ",
		o: "ℴ"
	},
	fraktur: {
		C: "ℭ",
		H: "ℌ",
		I: "ℑ",
		R: "ℜ",
		Z: "ℨ"
	}
};
function le(e, t) {
	let n = ce[t]?.[e];
	if (n) return n;
	let [r, i, a] = se[t], o = e.charCodeAt(0);
	return e >= "A" && e <= "Z" ? String.fromCodePoint(r + o - 65) : e >= "a" && e <= "z" ? String.fromCodePoint(i + o - 97) : e >= "0" && e <= "9" && a !== null ? String.fromCodePoint(a + o - 48) : e;
}
var A = /* @__PURE__ */ new Set(/* @__PURE__ */ "bmod.frac.dfrac.tfrac.cfrac.binom.dbinom.tbinom.sqrt.left.middle.right.operatorname.mathrm.mathup.mathbf.mathit.mathbb.mathcal.mathscr.mathfrak.mathsf.mathtt.boldsymbol.bm.overset.stackrel.underset.overbrace.underbrace.not".split("."));
function ue(e) {
	return T[e] !== void 0 || w[`\\${e}`] !== void 0 || E[e] !== void 0 || D.has(e) || O[e] !== void 0 || k[e] !== void 0 || A.has(e);
}
function de() {
	return [.../* @__PURE__ */ new Set([
		...A,
		...Object.keys(T),
		...Object.keys(w).filter((e) => e.startsWith("\\")).map((e) => e.slice(1)),
		...Object.keys(E),
		...D,
		...Object.keys(O),
		...Object.keys(k)
	])].filter((e) => /^[A-Za-z]+$/.test(e));
}
var fe = /* @__PURE__ */ new Set([
	"bmod",
	"left",
	"middle",
	"right",
	"not"
]), pe = /* @__PURE__ */ new Set([
	"frac",
	"dfrac",
	"tfrac",
	"cfrac",
	"binom",
	"dbinom",
	"tbinom",
	"overset",
	"stackrel",
	"underset"
]);
function me(e) {
	return pe.has(e) ? 2 : k[e] === void 0 ? A.has(e) && !fe.has(e) ? 1 : 0 : 1;
}
// src/latex/suggest.ts
function j(e, t) {
	let n = e.length > 5 ? 2 : 1, r = null, i = n + 1;
	for (let a of [...t].sort()) {
		if (a === e || a[0] !== e[0] || Math.abs(a.length - e.length) > n) continue;
		let t = he(e, a);
		t < i && (r = a, i = t);
	}
	return r;
}
function he(e, t) {
	let n = Array.from({ length: e.length + 1 }, (e, n) => [n, ...Array(t.length).fill(0)]);
	for (let e = 1; e <= t.length; e++) n[0][e] = e;
	for (let r = 1; r <= e.length; r++) for (let i = 1; i <= t.length; i++) {
		let a = e[r - 1] === t[i - 1] ? 0 : 1;
		n[r][i] = Math.min(n[r - 1][i] + 1, n[r][i - 1] + 1, n[r - 1][i - 1] + a), r > 1 && i > 1 && e[r - 1] === t[i - 2] && e[r - 2] === t[i - 1] && (n[r][i] = Math.min(n[r][i], n[r - 2][i - 2] + 1));
	}
	return n[e.length][t.length];
}
// src/latex/parser/fixes.ts
var M = (e, t) => ({
	range: {
		start: e,
		end: e
	},
	text: t
}), ge = (e) => ({
	range: e,
	text: ""
});
function _e(e, t, n = 0) {
	for (; t > n && /[ \t\r\n]/.test(e[t - 1]);) t--;
	return t;
}
function N(e, t) {
	let n = e.indexOf("\n", t), r = n < 0 ? e.length : n;
	for (let n = t; n < r; n++) if (e[n] === "\\") n++;
	else if (e[n] === "%") {
		r = n;
		break;
	}
	return _e(e, r, t);
}
var P = {
	"&": "it separates table columns",
	"#": "it marks macro parameters"
}, F = {
	"^": "superscript",
	_: "subscript"
}, ve = (e) => e === "^" ? "\\textasciicircum{}" : `\\${e}`;
function ye(e) {
	let t = ve(e);
	return F[e] ? `“${e}” only works in maths, where it starts a ${F[e]}. Put the formula in $…$, or write ${t} to print it.` : P[e] ? `“${e}” is a special character in LaTeX (${P[e]}). Write ${t} to print it.` : `“${e}” has a special meaning here; write ${t} to print it.`;
}
var be = /[A-Za-z0-9_^{}\\']/;
function xe(e, t) {
	let n = e.slice(t.start, t.end), r = [];
	if (F[n]) {
		let n = t.start, i = t.end;
		for (; n > 0 && be.test(e[n - 1]);) n--;
		for (; i < e.length && /[A-Za-z0-9_^{}]/.test(e[i]);) i++;
		let a = e.slice(n, i), o = [...a].reduce((e, t) => e + (t === "{" ? 1 : t === "}" ? -1 : 0), 0);
		a.length > 1 && o === 0 && r.push({
			title: `Put “${a}” in maths: $${a}$`,
			edits: [{
				range: {
					start: n,
					end: i
				},
				text: `$${a}$`
			}]
		});
	}
	let i = ve(n);
	return r.push({
		title: `Write ${i} to print “${n}”`,
		edits: [{
			range: t,
			text: i
		}]
	}), r;
}
var I = (e, t) => ({
	title: e,
	edits: [ge(t)]
});
function Se(e, t) {
	return [{
		title: "Add } at the end of the line",
		edits: [M(N(e, t.end), "}")]
	}, I("Remove this {", t)];
}
function Ce(e, t, n, r) {
	let i = t === "\\(" ? "\\)" : t === "\\[" ? "\\]" : t, a = t === "$" || t === "\\(", o = N(e, n);
	if (a && o > n) return [{
		title: `Add the closing ${i} at the end of the line`,
		edits: [M(o, i)]
	}];
	let s = _e(e, r, n);
	return [{
		title: `Add the closing ${i}`,
		edits: [M(s, a ? i : `\n${i}`)]
	}];
}
function we(e, t, n) {
	let r = n === 0 || e[n - 1] === "\n" ? "" : "\n", i = n < e.length ? "\n" : "";
	return {
		title: `Add \\end{${t}}`,
		edits: [M(n, `${r}\\end{${t}}${i}`)]
	};
}
function Te(e, t) {
	return {
		start: e.indexOf("{", t.start) + 1,
		end: t.end - 1
	};
}
// src/latex/parser/parser.ts
var Ee = (e, t) => e.kind === "command" && c.has(e.name) ? t : {
	...t,
	argument: !0
}, De = { args: ["m", "m"] }, Oe = /^(usepackage|documentclass|PassOptionsToPackage|biboptions|setcitestyle)$/, ke = /^[-+]?(?:\d+\.?\d*|\.\d+)\s*(?:[a-z]{2}|\\[A-Za-z]+)(?:\s+(?:plus|minus)\s*[\d.]+\s*[a-z]{2,4})*/, Ae = /^[A-Za-z@]+$/;
function je(e) {
	return new Me(e).parseDocument();
}
var Me = class {
	tokens;
	i = 0;
	diagnostics = [];
	envStack = [];
	theorems = /* @__PURE__ */ new Set();
	src;
	constructor(e) {
		this.src = e, this.tokens = u(e);
	}
	parseDocument() {
		return {
			root: {
				kind: "root",
				children: this.parseNodes({ kind: "eof" }, {
					math: !1,
					alignment: !1
				}),
				range: {
					start: 0,
					end: this.src.length
				}
			},
			diagnostics: this.diagnostics
		};
	}
	peek(e = 0) {
		return this.tokens[this.i + e];
	}
	report(e, t, n, r = "error", i) {
		let a = {
			range: e,
			code: t,
			message: n,
			severity: r,
			source: "syntax"
		};
		return i && (a.fixes = i), this.diagnostics.push(a), a;
	}
	endName(e = this.i) {
		let t = this.tokens[e];
		if (t?.type !== "command" || t.value !== "end") return;
		let n = e + 1;
		for (; this.tokens[n]?.type === "space";) n++;
		if (this.tokens[n]?.type !== "begin-group") return "";
		let r = "";
		for (n++; n < this.tokens.length && this.tokens[n].type !== "end-group"; n++) r += this.tokens[n].raw;
		return r.trim();
	}
	consumeEnvTag() {
		let e = this.tokens[this.i].range.start;
		if (this.i++, this.skipSpaces(), this.peek()?.type !== "begin-group") return {
			start: e,
			end: this.tokens[this.i - 1].range.end
		};
		for (; this.i < this.tokens.length && this.peek().type !== "end-group";) this.i++;
		let t = this.peek();
		return t && this.i++, {
			start: e,
			end: (t ?? this.tokens[this.i - 1]).range.end
		};
	}
	skipSpaces({ comments: e = !0 } = {}) {
		for (; this.peek()?.type === "space" || e && this.peek()?.type === "comment";) this.i++;
	}
	splitText(e, t) {
		let n = this.tokens[e];
		if (n.raw.length <= t) return;
		let r = n.range.start + t, i = {
			...n,
			value: n.raw.slice(0, t),
			raw: n.raw.slice(0, t),
			range: {
				start: n.range.start,
				end: r
			}
		}, a = {
			...n,
			value: n.raw.slice(t),
			raw: n.raw.slice(t),
			range: {
				start: r,
				end: n.range.end
			}
		};
		this.tokens.splice(e, 1, i, a);
	}
	isStop(e) {
		let t = this.peek();
		if (!t) return !0;
		switch (e.kind) {
			case "eof": return !1;
			case "group": return t.type === "end-group";
			case "optional": return t.type === "text" && t.raw === "]";
			case "env": return this.endName() !== void 0 && this.envStack.includes(this.endName());
			case "math": return t.type === "parbreak" ? !0 : e.close === "$" ? t.type === "math-shift" : e.close === "$$" ? t.type === "math-shift" && this.peek(1)?.type === "math-shift" : t.type === "command" && t.value === e.close;
		}
	}
	parseNodes(e, t) {
		let n = [];
		for (; this.i < this.tokens.length && !this.isStop(e);) {
			let r = this.endName();
			if (r !== void 0 && e.kind !== "env" && this.envStack.includes(r)) break;
			let i = this.parseNode(t);
			i && n.push(i);
		}
		return Ne(n);
	}
	parseNode(e) {
		let t = this.tokens[this.i];
		switch (t.type) {
			case "text": return this.i++, t.raw === "%" && e.argument && this.report(t.range, "syntax/percent-in-url", "Inside another command’s argument, % starts a comment even in a web address, and pdflatex stops here. Write \\% to print it, with \\usepackage{hyperref}.", "error", [{
				title: "Write \\% in the address (with hyperref)",
				edits: [{
					range: t.range,
					text: "\\%"
				}]
			}]), {
				kind: "text",
				value: t.raw,
				range: t.range
			};
			case "space": return this.i++, {
				kind: "space",
				range: t.range
			};
			case "parbreak": return this.i++, {
				kind: "parbreak",
				range: t.range
			};
			case "comment": return this.i++, {
				kind: "comment",
				value: t.raw,
				range: t.range
			};
			case "verb": return this.i++, t.unterminated && this.report(t.range, "syntax/unterminated-verb", `\\${t.name ?? "verb"} is missing its closing delimiter.`), {
				kind: "verb",
				name: t.name ?? "verb",
				value: t.value,
				star: !!t.star,
				...t.options === void 0 ? {} : { options: t.options },
				range: t.range
			};
			case "verbatim": return this.i++, t.unterminated && this.report({
				start: t.range.start,
				end: t.range.start + `\\begin{${t.env}}`.length
			}, "syntax/unclosed-environment", `\\begin{${t.env}} is never closed.`), {
				kind: "verbatim",
				value: t.value,
				env: t.env,
				...t.options === void 0 ? {} : { options: t.options },
				range: t.range
			};
			case "begin-group": return this.parseGroup(e);
			case "end-group":
				this.i++, this.report(t.range, "syntax/unexpected-close-brace", "Unexpected }: no group is open.", "error", [I("Remove this }", t.range)]);
				return;
			case "math-shift": return this.parseDollarMath(e);
			case "special": return this.i++, this.checkSpecial(t, e), {
				kind: "special",
				char: t.raw,
				range: t.range
			};
			case "command": return this.parseCommand(e);
		}
	}
	checkSpecial(e, t) {
		if (t.raw) return;
		let n = e.raw;
		n === "~" || n === "&" && t.alignment || (n === "^" || n === "_") && t.math || this.report(e.range, "syntax/misplaced-special", ye(n), "error", xe(this.src, e.range));
	}
	parseGroup(e) {
		let t = this.tokens[this.i++], n = this.parseNodes({ kind: "group" }, e), r = this.peek();
		return r?.type === "end-group" ? (this.i++, {
			kind: "group",
			children: n,
			range: {
				start: t.range.start,
				end: r.range.end
			}
		}) : (this.report(t.range, "syntax/unclosed-group", "This { is never closed.", "error", Se(this.src, t.range)), {
			kind: "group",
			children: n,
			range: {
				start: t.range.start,
				end: this.lastEnd()
			}
		});
	}
	lastEnd() {
		return this.tokens[this.i - 1]?.range.end ?? 0;
	}
	parseDollarMath(e) {
		let t = this.tokens[this.i];
		if (e.math) {
			this.i++, this.report(t.range, "syntax/unexpected-math-shift", "Unexpected $ inside math.");
			return;
		}
		let n = this.peek(1)?.type === "math-shift" && this.peek(1).range.start === t.range.end;
		return this.i += n ? 2 : 1, this.parseMathBody(t.range.start, n ? "$$" : "$", e);
	}
	parseMathBody(e, t, n) {
		let r = this.lastEnd(), i = t === "\\(" ? ")" : t === "\\[" ? "]" : t, a = this.parseNodes({
			kind: "math",
			close: i
		}, {
			math: !0,
			alignment: n.alignment
		}), o = this.peek()?.range.start ?? this.src.length, s = this.peek(), c = s !== void 0 && s.type !== "parbreak" && this.isStop({
			kind: "math",
			close: i
		});
		return c ? this.i += i === "$$" ? 2 : 1 : this.report({
			start: e,
			end: r
		}, "syntax/unclosed-math", `Math started with ${t} is never closed.`, "error", Ce(this.src, t, r, o)), {
			kind: "math",
			display: t === "$$" || t === "\\[",
			delimiter: t,
			children: a,
			source: this.src.slice(r, o),
			range: {
				start: e,
				end: c ? this.lastEnd() : o
			}
		};
	}
	parseCommand(e) {
		let t = this.tokens[this.i], n = t.value;
		if (n === "begin") return this.parseEnvironment(e);
		if (n === "end") {
			let e = this.consumeEnvTag(), t = this.src.slice(e.start, e.end);
			this.report(e, "syntax/unmatched-end", `${t} has no matching \\begin.`, "error", [I(`Remove ${t}`, e)]);
			return;
		}
		if ((n === "(" || n === "[") && !e.math) return this.i++, this.parseMathBody(t.range.start, n === "(" ? "\\(" : "\\[", e);
		if (n === ")" || n === "]") {
			this.i++, this.report(t.range, "syntax/unexpected-math-close", `\\${n} without a matching opening delimiter.`);
			return;
		}
		this.i++, Ae.test(n) && this.skipSpaces({ comments: !1 });
		let i = n === "renewcommand" && /^\s*\{?\\shortauthors\b/.test(this.src.slice(t.range.end)) ? De : x(n), a = !i && !e.math && ue(n), o = i || e.math || a ? null : j(n, ne()), s = i || e.math ? null : this.report(t.range, "syntax/unknown-command", a ? `\\${n} only works in maths. Put it in $…$.` : o ? `\\${n} isn’t a command the emulator knows. Did you mean \\${o}?` : `\\${n} is not supported by the emulator; its arguments are shown as plain text.`, "warning", o ? [{
			title: `Change to \\${o}`,
			edits: [{
				range: t.range,
				text: `\\${o}`
			}]
		}] : void 0), c = {
			kind: "command",
			name: n,
			star: !1,
			args: [],
			nameRange: t.range,
			range: t.range
		};
		if (n === "vskip") return this.takeGlue(c), c;
		if (i ? this.parseArgs(c, i.args, Oe.test(n) ? {
			...e,
			raw: !0
		} : e, i.raw) : this.parseAdjacentArgs(c, e), n === "newtheorem" && this.theorems.add(r(c.args.find((e) => !e.optional)?.children ?? []).trim()), s && a) {
			let e = this.src.slice(c.range.start, c.range.end);
			s.fixes = [{
				title: `Put it in maths: $${e}$`,
				edits: [{
					range: c.range,
					text: `$${e}$`
				}]
			}];
		}
		return c;
	}
	takeGlue(e) {
		let t = this.peek()?.range.start ?? this.src.length, n = ke.exec(this.src.slice(t));
		if (!n) return;
		let r = t + n[0].length;
		for (let e = this.peek(); e && e.range.start < r; e = this.peek()) e.range.end > r && this.splitText(this.i, r - e.range.start), this.i++;
		e.range = {
			start: e.range.start,
			end: r
		};
	}
	parseArgs(e, t, n, r = !1) {
		n = Ee(e, n);
		for (let i of t) if (i === "s") {
			let t = this.i;
			this.skipSpaces();
			let n = this.peek();
			n?.type === "text" && n.raw.startsWith("*") && e.kind === "command" ? (this.splitText(this.i, 1), e.star = !0, e.nameRange = {
				start: e.nameRange.start,
				end: this.tokens[this.i].range.end
			}, this.i++) : this.i = t;
		} else if (i === "o") {
			let t = this.i;
			this.skipSpaces(), this.peek()?.type === "text" && this.peek().raw === "[" ? e.args.push(this.parseOptionalArg(n)) : this.i = t;
		} else e.args.push(this.parseMandatoryArg(e, r ? {
			...n,
			raw: !0
		} : n));
		e.kind === "command" && e.args.length ? e.range = {
			start: e.range.start,
			end: e.args.at(-1).range.end
		} : e.kind === "command" && (e.range = {
			start: e.range.start,
			end: e.nameRange.end
		});
	}
	parseAdjacentArgs(e, t) {
		for (t = Ee(e, t);;) {
			let n = this.peek();
			if (n?.type === "text" && n.raw === "[" && this.isAdjacent() && !t.math) e.args.push(this.parseOptionalArg(t));
			else if (n?.type === "begin-group" && this.isAdjacent()) {
				let n = this.parseGroup(t);
				e.args.push({
					kind: "arg",
					optional: !1,
					children: n.children,
					range: n.range
				});
			} else break;
		}
		e.args.length && (e.range = {
			start: e.range.start,
			end: e.args.at(-1).range.end
		});
	}
	isAdjacent() {
		let e = this.tokens[this.i - 1], t = this.tokens[this.i];
		return !!e && !!t && e.range.end === t.range.start;
	}
	parseOptionalArg(e) {
		let t = this.tokens[this.i++], n = this.parseNodes({ kind: "optional" }, e), r = this.peek();
		return r?.type === "text" && r.raw === "]" ? (this.i++, {
			kind: "arg",
			optional: !0,
			children: n,
			range: {
				start: t.range.start,
				end: r.range.end
			}
		}) : (this.report(t.range, "syntax/unclosed-optional-argument", "This [ is never closed."), {
			kind: "arg",
			optional: !0,
			children: n,
			range: {
				start: t.range.start,
				end: this.lastEnd()
			}
		});
	}
	parseMandatoryArg(e, t) {
		this.skipSpaces();
		let n = this.peek(), r = () => {
			let t = this.lastEnd(), n = e.kind === "command" ? `\\${e.name}` : `\\begin{${e.name}}`;
			return this.report(e.kind === "command" ? e.nameRange : e.range, "syntax/missing-argument", `${n} is missing a required argument.`), {
				kind: "arg",
				optional: !1,
				children: [],
				range: {
					start: t,
					end: t
				}
			};
		};
		if (!n) return r();
		switch (n.type) {
			case "begin-group": {
				let e = this.parseGroup(t);
				return {
					kind: "arg",
					optional: !1,
					children: e.children,
					range: e.range
				};
			}
			case "text": {
				let e = n.raw.codePointAt(0) > 65535 ? 2 : 1;
				this.splitText(this.i, e);
				let t = this.tokens[this.i++];
				return {
					kind: "arg",
					optional: !1,
					children: [{
						kind: "text",
						value: t.raw,
						range: t.range
					}],
					range: t.range
				};
			}
			case "command":
			case "special":
			case "verb": {
				if (this.endName() !== void 0) return r();
				let e = this.parseNode(t);
				return {
					kind: "arg",
					optional: !1,
					children: e ? [e] : [],
					range: e?.range ?? n.range
				};
			}
			default: return r();
		}
	}
	parseEnvironment(e) {
		let t = this.tokens[this.i], n = this.i;
		if (this.i++, this.skipSpaces(), this.peek()?.type !== "begin-group") {
			this.report(t.range, "syntax/missing-environment-name", "\\begin needs an environment name in braces.");
			return;
		}
		this.i = n;
		let r = this.beginName(), i = this.consumeEnvTag();
		if (!r) {
			this.report(i, "syntax/missing-environment-name", "\\begin needs an environment name in braces.");
			return;
		}
		let a = S(this.theorems.has(r) ? "theorem" : r), o = a ? null : j(r, C()), s = a ? null : this.report(i, "syntax/unknown-environment", o ? `The ${r} environment isn’t known. Did you mean ${o}?` : `The ${r} environment is not supported by the emulator; its content is shown as plain text.`, "warning", o ? [{
			title: `Change to ${o}`,
			edits: [{
				range: Te(this.src, i),
				text: o
			}]
		}] : void 0), c = {
			kind: "environment",
			name: r,
			args: [],
			children: [],
			mathMode: !!a?.math,
			range: i
		}, l = {
			math: e.math || !!a?.math,
			alignment: !!a?.alignment
		};
		if (a && this.parseArgs(c, a.args, e), this.envStack.push(r), c.children = this.parseNodes({
			kind: "env",
			name: r
		}, l), this.envStack.pop(), this.endName() === r) {
			let e = this.consumeEnvTag();
			c.range = {
				start: i.start,
				end: e.end
			}, o && s?.fixes?.[0].edits.push({
				range: Te(this.src, e),
				text: o
			});
		} else this.report(i, "syntax/unclosed-environment", `\\begin{${r}} is never closed.`, "error", [we(this.src, r, this.peek()?.range.start ?? this.src.length)]), c.range = {
			start: i.start,
			end: this.lastEnd()
		};
		return c;
	}
	beginName() {
		let e = this.i + 1;
		for (; this.tokens[e]?.type === "space";) e++;
		let t = "";
		for (e++; e < this.tokens.length && this.tokens[e].type !== "end-group"; e++) t += this.tokens[e].raw;
		return t.trim();
	}
};
function Ne(e) {
	let t = [];
	for (let n of e) {
		let e = t.at(-1);
		n.kind === "text" && e?.kind === "text" && e.range.end === n.range.start ? t[t.length - 1] = {
			kind: "text",
			value: e.value + n.value,
			range: {
				start: e.range.start,
				end: n.range.end
			}
		} : t.push(n);
	}
	return t;
}
// src/latex/classes/article.ts
var L = 72.27, R = L / 25.4;
function Pe(e) {
	return e * 72 / 72.27;
}
var z = {
	letterpaper: [8.5 * L, 11 * L],
	legalpaper: [8.5 * L, 14 * L],
	executivepaper: [7.25 * L, 10.5 * L],
	a4paper: [210 * R, 297 * R],
	a5paper: [148 * R, 210 * R],
	b5paper: [176 * R, 250 * R]
}, B = {
	v: 5,
	vi: 6,
	vii: 7,
	viii: 8,
	ix: 9,
	x: 10,
	xi: 10.95,
	xii: 12,
	xiv: 14.4,
	xvii: 17.28,
	xx: 20.74,
	xxv: 24.88
}, V = (e, t) => ({
	fontSize: e,
	baselineskip: t
}), Fe = {
	10: {
		tiny: V(B.v, 6),
		scriptsize: V(B.vii, 8),
		footnotesize: V(B.viii, 9.5),
		small: V(B.ix, 11),
		normalsize: V(B.x, 12),
		large: V(B.xii, 14),
		Large: V(B.xiv, 18),
		LARGE: V(B.xvii, 22),
		huge: V(B.xx, 25),
		Huge: V(B.xxv, 30)
	},
	11: {
		tiny: V(B.vi, 7),
		scriptsize: V(B.viii, 9.5),
		footnotesize: V(B.ix, 11),
		small: V(B.x, 12),
		normalsize: V(B.xi, 13.6),
		large: V(B.xii, 14),
		Large: V(B.xiv, 18),
		LARGE: V(B.xvii, 22),
		huge: V(B.xx, 25),
		Huge: V(B.xxv, 30)
	},
	12: {
		tiny: V(B.vi, 7),
		scriptsize: V(B.viii, 9.5),
		footnotesize: V(B.x, 12),
		small: V(B.xi, 13.6),
		normalsize: V(B.xii, 14.5),
		large: V(B.xiv, 18),
		Large: V(B.xvii, 22),
		LARGE: V(B.xx, 25),
		huge: V(B.xxv, 30),
		Huge: V(B.xxv, 30)
	}
}, Ie = {
	10: {
		maxTextWidth: 345,
		topskip: 10,
		parindent: 15,
		listi: {
			topsep: 8,
			parsep: 4,
			itemsep: 4
		},
		partopsep: 2,
		footnotesep: 6.65
	},
	11: {
		maxTextWidth: 360,
		topskip: 11,
		parindent: 17,
		listi: {
			topsep: 9,
			parsep: 4.5,
			itemsep: 4.5
		},
		partopsep: 3,
		footnotesep: 7.7
	},
	12: {
		maxTextWidth: 390,
		topskip: 12,
		parindent: { em: 1.5 },
		listi: {
			topsep: 10,
			parsep: 5,
			itemsep: 5
		},
		partopsep: 3,
		footnotesep: 8.4
	}
}, H = 12, U = 25, W = 30, G = (e) => Math.trunc(e), K = (e) => Math.round(e * 1e6) / 1e6, Le = (e) => e.columnSep === void 0 ? e.textWidth : (e.textWidth - e.columnSep) / 2;
function Re(e) {
	let t = 10, n = "letterpaper", r = !1;
	for (let i of e) i === "10pt" ? t = 10 : i === "11pt" ? t = 11 : i === "12pt" ? t = 12 : i in z ? n = i : i === "twocolumn" ? r = !0 : i === "onecolumn" && (r = !1);
	return {
		size: t,
		paper: n,
		...r ? { twocolumn: r } : {}
	};
}
function q(e) {
	let t = Ie[e.size], n = Fe[e.size], [r, i] = z[e.paper], { fontSize: a, baselineskip: o } = n.normalsize, s = e.size === 12 ? .97916 * a : a, { twocolumn: c } = e, l = G(Math.min((c ? 2 : 1) * t.maxTextWidth, r - 2 * L)), u = K(Math.floor((i - 2 * L - 1.5 * L) / o) * o + t.topskip), d = G(.5 * (r - l) - L), f = i - 2 * L - H - U - u - W, p = G(f - .5 * f), ee = c ? s : typeof t.parindent == "number" ? t.parindent : t.parindent.em * s;
	return {
		options: e,
		paperWidth: r,
		paperHeight: i,
		textWidth: l,
		...c ? { columnSep: 10 } : {},
		textHeight: u,
		textLeft: K(L + d),
		textTop: K(L + p + H + U),
		topskip: t.topskip,
		headsep: U,
		footskip: W,
		fontSize: a,
		baselineskip: o,
		parindent: K(ee),
		em: s,
		sizes: n,
		list: {
			...t.listi,
			partopsep: t.partopsep,
			labelsep: K(.5 * s),
			leftmargini: K((c ? 2 : 2.5) * s)
		},
		footnotesep: t.footnotesep
	};
}
function ze(e, t) {
	let n = 96 / 72.27, [r, i] = [e * n, t * n], [a, o] = [.806 * r, .194 * r], s = +(Math.round(o) < o), c = Math.round(a) - s, l = Math.round(o) + s, u = Math.floor((i - c - l) / 2) + c;
	return ((i - r) / 2 + a - u) / n;
}
// src/latex/classes/venues.ts
var Be = /^(acl|icml20\d\d)$/, J = (e) => !!e?.package.startsWith("icml"), Y = 72.27, X = Y / 2.54, Ve = (e) => J(e) ? !e.options.includes("accepted") : e.options.includes("review"), He = (e) => J(e) ? We() : Ue(e);
function Ue({ options: e }) {
	let t = q({
		size: 11,
		paper: "a4paper"
	}), n = e.includes("review") || e.includes("preprint");
	return {
		css: "venue acl",
		geometry: {
			...t,
			textWidth: 16 * X,
			columnSep: .6 * X,
			textHeight: 24.7 * X,
			textLeft: 2.5 * X,
			textTop: 2.5 * X,
			parindent: .4 * X,
			family: "Termes",
			...n ? {} : { folio: !1 }
		},
		natbib: ["authoryear"],
		bibliographyStyle: "acl_natbib"
	};
}
function We() {
	let e = q({
		size: 10,
		paper: "letterpaper"
	}), t = {
		fontSize: 9,
		baselineskip: 10
	};
	return {
		css: "venue icml",
		geometry: {
			...e,
			textWidth: 6.75 * Y,
			columnSep: .25 * Y,
			textHeight: 9 * Y,
			textLeft: .75 * Y,
			textTop: Y,
			headsep: 14,
			parindent: 0,
			baselineskip: 11,
			sizes: {
				...e.sizes,
				normalsize: {
					fontSize: 10,
					baselineskip: 11
				},
				small: t,
				footnotesize: t
			},
			family: "Termes"
		},
		natbib: ["authoryear"],
		headingNumber: (e) => `${e.join(".")}.`,
		captions: {
			figure: "Figure\xA0",
			table: "Table\xA0",
			end: ". "
		}
	};
}
// src/latex/document/structure.ts
var Ge = [
	"article",
	"report",
	"elsarticle",
	"llncs",
	"IEEEtran",
	"acmart",
	"revtex4-2",
	"apa7"
];
function Z(e) {
	return e.map((e) => e.kind === "text" ? e.value : e.kind === "space" ? " " : e.kind === "group" ? Z(e.children) : e.kind === "command" ? e.args.filter((e) => !e.optional).map((e) => Z(e.children)).join("") : "").join("");
}
function Q(e, t) {
	for (let n of e) {
		if (n.kind === "environment" && n.name === "document") break;
		if (n.kind !== "command" || n.name !== "usepackage" || !Z(n.args.find((e) => !e.optional)?.children ?? []).split(",").map((e) => e.trim()).includes(t)) continue;
		let e = n.args.find((e) => e.optional);
		return e ? Z(e.children).split(",").map((e) => e.trim()).filter(Boolean) : [];
	}
	return null;
}
function Ke(e) {
	let t = [], n = [], r = {}, i = [], a, o, s = e.children.find((e) => e.kind === "environment" && e.name === "document"), c = (e) => {
		let t = e.args.filter((e) => !e.optional), s = e.args.find((e) => e.optional);
		switch (e.name) {
			case "documentclass":
				o = e, a = {
					name: Z(t[0]?.children ?? []).trim(),
					options: s ? Z(s.children).split(",").map((e) => e.trim()).filter(Boolean) : []
				};
				break;
			case "usepackage":
				n.push(...Z(t[0]?.children ?? []).split(",").map((e) => e.trim()).filter(Boolean));
				break;
			case "graphicspath":
				for (let e of t[0]?.children ?? []) e.kind === "group" && i.push(Z(e.children).trim());
				break;
			case "twocolumn":
				l(s?.children ?? []);
				break;
			case "icmltitle":
				r.title = t[0]?.children ?? [];
				break;
			case "title":
			case "author":
			case "date": r[e.name] = t[0]?.children ?? [];
		}
	}, l = (e) => {
		for (let t of e) t.kind === "command" ? c(t) : t.kind === "environment" && t.name === "document" && l(t.children);
	};
	l(e.children);
	let u = n.find((e) => Be.test(e));
	a?.name === "article" && u && (a.style = {
		package: u,
		options: Q(e.children, u) ?? []
	}), a && !Ge.includes(a.name) && t.push({
		range: o.range,
		severity: "warning",
		code: "syntax/unsupported-class",
		message: `The ${a.name} class is not supported yet; the article layout is used instead.`,
		source: "syntax"
	});
	let d;
	if (s) d = s.children;
	else if (a) {
		t.push({
			range: o.range,
			severity: "error",
			code: "syntax/missing-document",
			message: "There is no \\begin{document} … \\end{document}; the text after the preamble is shown anyway.",
			source: "syntax"
		});
		let n = e.children.indexOf(o) + 1;
		d = e.children.slice(n).filter((e) => !(e.kind === "command" && [
			"usepackage",
			"title",
			"author",
			"date",
			"graphicspath"
		].includes(e.name)));
	} else d = e.children;
	return {
		documentClass: a,
		packages: n,
		metadata: r,
		graphicsPath: i,
		hasDocumentEnvironment: !!s,
		body: d,
		diagnostics: t
	};
}
// src/assistant/roles.ts
var qe = {
	chat: "Chat",
	plan: "Plan",
	review: "Review"
}, Je = (e) => typeof e == "string" && Object.hasOwn(qe, e), Ye = /* @__PURE__ */ new WeakMap();
function Xe(e) {
	let t = Ye.get(e);
	if (t) return t;
	let n = [], r = (e) => {
		for (let t of e) {
			if (n.push(t), t.kind === "command" || t.kind === "environment") for (let e of t.args) r(e.children);
			"children" in t && r(t.children);
		}
	};
	return r(e.children), Ye.set(e, n), n;
}
function $(e, t) {
	for (let n of Xe(e)) t(n);
}
function Ze(e, t) {
	t(e.children), $(e, (e) => {
		if (e.kind === "command" || e.kind === "environment") for (let n of e.args) t(n.children);
		"children" in e && t(e.children);
	});
}
// src/latex/lint/rules/missing-package.ts
var Qe = {
	includegraphics: ["graphicx", "graphics"],
	toprule: ["booktabs"],
	midrule: ["booktabs"],
	bottomrule: ["booktabs"],
	cmidrule: ["booktabs"],
	addlinespace: ["booktabs"],
	lstlisting: ["listings"],
	lstinline: ["listings"],
	lstset: ["listings"],
	lstdefinestyle: ["listings"],
	align: ["amsmath"],
	"align*": ["amsmath"],
	gather: ["amsmath"],
	"gather*": ["amsmath"],
	multline: ["amsmath"],
	"multline*": ["amsmath"],
	"equation*": ["amsmath"],
	aligned: ["amsmath"],
	cases: ["amsmath"],
	pmatrix: ["amsmath"],
	bmatrix: ["amsmath"],
	Bmatrix: ["amsmath"],
	vmatrix: ["amsmath"],
	Vmatrix: ["amsmath"],
	eqref: ["amsmath"],
	text: ["amsmath"],
	dfrac: ["amsmath"],
	tfrac: ["amsmath"],
	binom: ["amsmath"],
	operatorname: ["amsmath"],
	numberwithin: ["amsmath"],
	mathbb: ["amssymb", "amsfonts"],
	mathfrak: ["amssymb", "amsfonts"],
	algorithmic: ["algpseudocode"],
	algorithm: ["algorithm"],
	theoremstyle: ["amsthm"],
	citep: ["natbib"],
	citet: ["natbib"],
	citealt: ["natbib"],
	citealp: ["natbib"],
	citeauthor: ["natbib"],
	citeyear: ["natbib"],
	citeyearpar: ["natbib"],
	Citep: ["natbib"],
	Citet: ["natbib"],
	href: ["hyperref"],
	url: ["url", "hyperref"]
}, $e = { elsarticle: ["natbib"] };
function et(e) {
	let t = e.children, n = t.find((e) => e.kind === "command" && e.name === "documentclass");
	if (!n) return null;
	let r = Z(n.args.find((e) => !e.optional)?.children ?? []).trim(), i = n;
	for (let e of t) {
		if (e.kind === "environment" && e.name === "document") break;
		e.kind === "command" && e.name === "usepackage" && (i = e);
	}
	return {
		at: i.range.end,
		loaded: (e) => Q(t, e) !== null || ($e[r] ?? []).includes(e)
	};
}
var tt = (e, t) => ({
	range: {
		start: e,
		end: e
	},
	text: `\n\\usepackage{${t}}`
});
function nt(e, t) {
	let n = et(e);
	return n && !n.loaded(t) ? tt(n.at, t) : null;
}
var rt = {
	meta: {
		code: "lint/missing-package",
		severity: "warning",
		description: "A command or environment from a package the preamble doesn’t load."
	},
	check(e) {
		let t = et(e);
		if (!t) return [];
		let { at: n, loaded: r } = t, i = [], a = /* @__PURE__ */ new Set();
		return $(e, (e) => {
			let t = e.kind === "command" || e.kind === "environment" ? e.name : e.kind === "verbatim" ? e.env : null;
			if (t === null) return;
			let o = Qe[t];
			if (!o || o.some(r) || a.has(o[0])) return;
			let s = o[0];
			a.add(s);
			let c = e.kind === "command" ? `\\${t}` : t;
			i.push({
				range: e.kind === "command" ? e.nameRange : e.range,
				severity: this.meta.severity,
				code: this.meta.code,
				message: `${c} needs the ${s} package. Add \\usepackage{${s}} to the preamble, or pdflatex stops with “Undefined control sequence”.`,
				source: "lint",
				fixes: [{
					title: `Add \\usepackage{${s}}`,
					edits: [tt(n, s)]
				}]
			});
		}), i;
	}
}, it = {
	"\\": "\\textbackslash{}",
	"{": "\\{",
	"}": "\\}",
	"&": "\\&",
	"%": "\\%",
	$: "\\$",
	"#": "\\#",
	_: "\\_",
	"~": "\\textasciitilde{}",
	"^": "\\textasciicircum{}"
}, at = [
	[/“/g, "``"],
	[/”/g, "''"],
	[/‘/g, "`"],
	[/’/g, "'"],
	[/"([^"\n]*)"/g, "``$1''"],
	[/—/g, "---"],
	[/–/g, "--"],
	[/…|\.\.\./g, "\\ldots{}"],
	[/ /g, "~"]
];
function ot(e) {
	let t = e.replace(/[\\{}&%$#_~^]/g, (e) => it[e]);
	for (let [e, n] of at) t = t.replace(e, n);
	return t;
}
// src/embed/figures.ts
var st = /\.(svg|pdf|png|jpe?g)$/i, ct = /^(?!\/)(?!.*(^|\/)\.{1,2}(\/|$))[^\\{}%#$&~^\n]+$/;
function lt(e) {
	if (!ct.test(e)) throw Error(`“${e}” can’t be a figure’s name in LaTeX.`);
	let t = e.replace(st, "");
	return /\.[^/]*$/.test(t) ? e.replace(/\.svg$/i, ".png") : t;
}
function ut(e, t = /* @__PURE__ */ new Set()) {
	let n = lt(e.name), r = (e.caption ?? e.title ?? "").replace(/\s+/g, " ").trim(), i = e.label ?? `fig:${n.split("/").at(-1).replace(/[^\w.:-]+/g, "-")}`, a = i;
	for (let e = 2; t.has(a); e++) a = `${i}-${e}`;
	return [
		"\\begin{figure}[ht]",
		"  \\centering",
		`  \\includegraphics[width=${e.width ?? "\\linewidth"}]{${n}}`,
		...r ? [`  \\caption{${ot(r)}}`, `  \\label{${a}}`] : [],
		"\\end{figure}"
	].join("\n");
}
function dt(e, t, n) {
	let { root: i } = je(e), a = i.children.find((e) => e.kind === "environment" && e.name === "document"), o = t, s = e.length, c = i.children;
	if (a?.kind === "environment") {
		c = a.children;
		let t = a.range.start + 16, n = e.lastIndexOf("\\end{document}", a.range.end);
		s = n > t ? n : a.range.end, (o < t || o > s) && (o = s);
	}
	for (;;) {
		let t = c.find((e) => e.kind !== "text" && e.kind !== "space" && e.kind !== "parbreak" && e.kind !== "comment" && e.range.start < o && o < e.range.end);
		if (t && (o = t.range.end), (o === s || o === 0 || e[o - 1] === "\n") && !e.slice(o, s).split("\n", 1)[0].trim()) break;
		let n = e.indexOf("\n", o), r = n === -1 || n > s ? s : n;
		if (r === o) break;
		o = r;
	}
	let l = /* @__PURE__ */ new Set();
	$(i, (e) => {
		e.kind === "command" && e.name === "label" && l.add(r(e.args[0]?.children ?? []).trim());
	});
	let u = (o === 0 || e[o - 1] === "\n" ? "" : "\n") + ut(n, l), d = o < e.length && e[o] !== "\n" ? "\n" : "", f = a ? nt(i, "graphicx") : null;
	return {
		edits: [...f ? [f] : [], {
			range: {
				start: o,
				end: o
			},
			text: u + d
		}],
		caret: o + (f?.text.length ?? 0) + u.length
	};
}
export { ie as A, r as B, E as C, oe as D, O as E, h as F, ne as I, C as L, me as M, de as N, w as O, b as P, x as R, ae as S, D as T, t as V, ze as _, Ze as a, j as b, Ke as c, Ve as d, J as f, Le as g, Re as h, $ as i, le as j, T as k, Q as l, q as m, lt as n, qe as o, He as p, rt as r, Je as s, dt as t, Z as u, Pe as v, re as w, k as x, je as y, S as z };
