//#region src/core/base-component.ts
var e = class extends HTMLElement {
	template;
	constructor(e, t) {
		super();
		let n = this.tagName.toLowerCase(), r = t.replace(/:host/g, n);
		this.template = document.createElement("template"), this.template.innerHTML = `<style>${r}</style>${e}`;
	}
	#e = !1;
	connectedCallback() {
		this.#e || (this.#e = !0, this.appendChild(this.template.content.cloneNode(!0)), this.init());
	}
	init() {}
}, t = /[A-Za-z@]/, n = /[ \t\r\n]/, r = /[\\{}$&#^_~% \t\r\n[\]]/, i = /* @__PURE__ */ new Set([
	"&",
	"#",
	"^",
	"_",
	"~"
]), a = [
	"verbatim*",
	"verbatim",
	"lstlisting"
];
function o(e) {
	let a = [], o = 0, c = (t, n, r, i = e.slice(n, r), s = {}) => {
		a.push({
			type: t,
			value: i,
			raw: e.slice(n, r),
			range: {
				start: n,
				end: r
			},
			...s
		}), o = r;
	};
	for (; o < e.length;) {
		let a = o, d = e[o];
		if (d === "\\") {
			if (u(e, a, c) || s(e, a, c) || l(e, a, c)) continue;
			let n = a + 1;
			if (n < e.length && t.test(e[n])) for (; n < e.length && t.test(e[n]);) n++;
			else n < e.length && n++;
			c("command", a, n, e.slice(a + 1, n));
		} else if (d === "{") c("begin-group", a, a + 1);
		else if (d === "}") c("end-group", a, a + 1);
		else if (d === "$") c("math-shift", a, a + 1);
		else if (i.has(d)) c("special", a, a + 1);
		else if (d === "%") {
			let t = e.indexOf("\n", a);
			if (t === -1) t = e.length;
			else for (t++; t < e.length && (e[t] === " " || e[t] === "	");) t++;
			c("comment", a, t);
		} else if (n.test(d)) {
			let t = a, r = 0;
			for (; t < e.length && n.test(e[t]);) e[t] === "\n" && r++, t++;
			let i = a === 0 || e[a - 1] === "\n";
			c(r >= 2 || r >= 1 && i ? "parbreak" : "space", a, t);
		} else if (d === "[" || d === "]") c("text", a, a + 1);
		else {
			let t = a + 1;
			for (; t < e.length && !r.test(e[t]);) t++;
			c("text", a, t);
		}
	}
	return a;
}
function s(e, n, r) {
	if (!e.startsWith("\\verb", n)) return !1;
	let i = n + 5;
	if (i < e.length && t.test(e[i])) return !1;
	let a = e[i] === "*";
	a && i++;
	let o = e[i];
	if (o === void 0 || o === "\n") return !1;
	let s = i + 1, c = s;
	for (; c < e.length && e[c] !== o && e[c] !== "\n";) c++;
	let l = e[c] === o;
	return r("verb", n, l ? c + 1 : c, e.slice(s, c), {
		star: a,
		name: "verb",
		unterminated: !l
	}), !0;
}
function c(e, t) {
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
function l(e, n, r) {
	if (!e.startsWith("\\lstinline", n)) return !1;
	let i = n + 10;
	if (i < e.length && t.test(e[i])) return !1;
	let a = c(e, i);
	a && (i = a.end);
	let o = e[i];
	if (o === void 0 || o === "\n") return !1;
	let s = o === "{" ? "}" : o, l = i + 1, u = l;
	for (; u < e.length && e[u] !== s && e[u] !== "\n";) u++;
	let d = e[u] === s;
	return r("verb", n, d ? u + 1 : u, e.slice(l, u), {
		name: "lstinline",
		...a ? { options: a.text } : {},
		unterminated: !d
	}), !0;
}
function u(e, t, n) {
	for (let r of a) {
		let i = `\\begin{${r}}`;
		if (!e.startsWith(i, t)) continue;
		let a = t + i.length, o = r === "lstlisting" ? c(e, a) : null;
		if (o && (a = o.end), r === "lstlisting") {
			let t = e.indexOf("\n", a), n = e.indexOf(`\\end{${r}}`, a);
			t !== -1 && (n === -1 || t < n) && (a = t);
		}
		let s = `\\end{${r}}`, l = e.indexOf(s, a), u = l !== -1, d = u ? l : e.length, f = e[a] === "\n" ? a + 1 : a;
		return n("verbatim", t, u ? l + s.length : e.length, e.slice(Math.min(f, d), d), {
			env: r,
			star: r.endsWith("*"),
			unterminated: !u,
			...o ? { options: o.text } : {}
		}), !0;
	}
	return !1;
}
//#endregion
//#region src/latex/commands/registry.ts
function d(e) {
	return e.split(/\s+/).filter(Boolean);
}
var f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map();
function m(e, t, n, r = "command") {
	for (let i of Array.isArray(e) ? e : [e]) f.set(i, {
		args: d(t),
		kind: r,
		doc: n
	});
}
function h(e, t, n, { math: r = !1, alignment: i = !1 } = {}) {
	for (let a of Array.isArray(e) ? e : [e]) p.set(a, {
		args: d(t),
		math: r,
		alignment: i || r,
		doc: n
	});
}
m("documentclass", "o m", "Selects the document class and its options.", "preamble"), m("usepackage", "o m", "Loads a package.", "preamble"), m("title", "m", "Sets the document title used by \\maketitle.", "preamble"), m("author", "o m", "Sets the author(s); separate several with \\and. elsarticle: \\author[a,b]{Name} with affiliation labels.", "preamble"), m("date", "m", "Sets the date used by \\maketitle (default \\today).", "preamble"), m("and", "", "Separates authors in \\author."), m("thanks", "m", "Adds a footnote to the title or author."), m("maketitle", "", "Typesets the title block."), h("frontmatter", "", "elsarticle: title, authors, addresses, abstract and keywords; typeset at its end."), h("keyword", "", "elsarticle: keywords, separated by \\sep."), m("journal", "m", "elsarticle: the journal named in the \"Preprint submitted to\" footer.", "preamble"), m(["address", "affiliation"], "o m", "elsarticle: an author address, labelled for \\author[label]."), m("ead", "o m", "elsarticle: the previous author’s e-mail address (\\ead[url]{…} for a web page)."), m([
	"cortext",
	"fntext",
	"tnotetext"
], "o m", "elsarticle: a title-page note, labelled for \\corref/\\fnref/\\tnoteref."), m([
	"corref",
	"fnref",
	"tnoteref"
], "m", "elsarticle: marks an author or the title with a labelled note."), m("sep", "", "elsarticle: separates keywords."), m("section", "s o m", "Starts a numbered section (\\section* is unnumbered)."), m("subsection", "s o m", "Starts a numbered subsection."), m("subsubsection", "s o m", "Starts a numbered subsubsection."), m("paragraph", "s o m", "Starts a run-in paragraph heading."), m("subparagraph", "s o m", "Starts a run-in subparagraph heading."), m("emph", "m", "Emphasises text (italic, or upright inside italic)."), m("textbf", "m", "Bold text."), m("textit", "m", "Italic text."), m("textsl", "m", "Slanted text."), m("textsc", "m", "Small capitals."), m("texttt", "m", "Typewriter (monospaced) text."), m("textrm", "m", "Roman (serif) text."), m("textsf", "m", "Sans-serif text."), m("textup", "m", "Upright text."), m("textmd", "m", "Medium-weight text."), m("textnormal", "m", "Text in the document’s normal font."), m("underline", "m", "Underlined text."), m([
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
], "", "Font declaration: applies to the rest of the current group.", "declaration"), m([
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
], "", "Size declaration: applies to the rest of the current group.", "declaration"), m([
	"centering",
	"raggedright",
	"raggedleft"
], "", "Alignment declaration for the current group.", "declaration"), m("par", "", "Ends the current paragraph."), m("noindent", "", "Starts the next paragraph without indentation."), m("indent", "", "Indents the start of a paragraph."), m("newline", "", "Breaks the line."), m("\\", "s o", "Breaks the line."), m("newpage", "", "Ends the page."), m("clearpage", "", "Ends the page."), m("item", "o", "Starts a list item; the optional argument replaces the label."), m("footnote", "o m", "Adds a footnote."), m("label", "m", "Labels the current section or equation for \\ref."), m("sqrt", "o m", "Square root (math); \\sqrt[n]{x} is an nth root."), m("tableofcontents", "", "Table of contents, from the sections."), m(["nonumber", "notag"], "", "No number for this equation line (amsmath)."), m("tag", "s m", "Custom equation number (amsmath)."), m("cite", "s o o m", "Citation: Author [Year] with natbib, [n] without."), m(["citet", "Citet"], "s o o m", "Textual citation: Author [Year]."), m(["citep", "Citep"], "s o o m", "Parenthetical citation: [Author, Year]."), m(["citealt", "Citealt"], "s o o m", "Textual citation without brackets: Author Year."), m(["citealp", "Citealp"], "s o o m", "Parenthetical citation without brackets: Author, Year."), m(["citeauthor", "Citeauthor"], "s o o m", "The cited work’s authors."), m("citefullauthor", "o o m", "The cited work’s full author list."), m("citeyear", "s o o m", "The cited work’s year."), m("citeyearpar", "s o o m", "The cited work’s year in brackets."), m("citenum", "m", "The cited work’s number."), m("nocite", "m", "Add works to the bibliography without citing them; \\nocite{*} adds all."), m("bibliography", "m", "Typeset the bibliography from the reference library (BibTeX)."), m("bibliographystyle", "m", "BibTeX style for the bibliography, e.g. plainnat.", "preamble"), m("bibitem", "o m", "An entry in thebibliography: \\bibitem[label]{key}."), m("newblock", "", "Separates the blocks of a bibliography entry."), m("natexlab", "m", "natbib: the letter distinguishing works by the same authors and year."), m("url", "m", "A URL, typeset in typewriter type."), m("doi", "m", "A DOI, as \"doi: …\"."), m("ref", "m", "Number of a labelled item."), m("eqref", "m", "Equation number in parentheses."), m("pageref", "m", "Page of a labelled item."), m("today", "", "Today’s date.", "symbol"), m("LaTeX", "", "The LaTeX logo.", "symbol"), m("TeX", "", "The TeX logo.", "symbol"), m([
	"ldots",
	"dots",
	"textellipsis"
], "", "Ellipsis …", "symbol"), m("textbackslash", "", "Backslash \\", "symbol"), m("textasciicircum", "", "Circumflex ^ (^ alone starts a superscript).", "symbol"), m("textasciitilde", "", "Tilde ~ (~ alone is a tie).", "symbol"), m(/* @__PURE__ */ "textendash.textemdash.textbullet.textquoteleft.textquoteright.textquotedblleft.textquotedblright.S.P.dag.ddag.copyright.textregistered.texttrademark.pounds.ss.ae.AE.oe.OE.o.O.aa.AA.l.L.i.j".split("."), "", "Text symbol.", "symbol"), m([
	"%",
	"$",
	"&",
	"#",
	"_",
	"{",
	"}"
], "", "Escaped special character.", "symbol"), m(" ", "", "Interword space (control space).", "symbol"), m(",", "", "Thin space.", "symbol"), m([
	"-",
	"/",
	"@"
], "", "Spacing/hyphenation control.", "symbol"), m([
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
], "m", "Accent over or under the next character.", "accent"), h("document", "", "The document body."), h("itemize", "", "Bulleted list."), h("enumerate", "", "Numbered list."), h("description", "", "Description list: \\item[term] text."), h("center", "", "Centred lines."), h("flushleft", "", "Left-aligned lines."), h("flushright", "", "Right-aligned lines."), h("quote", "", "Short indented quotation."), h("quotation", "", "Indented quotation with paragraph indentation."), h("abstract", "", "The abstract."), h(["verbatim", "verbatim*"], "", "Text exactly as typed, in typewriter font."), h([
	"equation",
	"equation*",
	"displaymath",
	"math"
], "", "Displayed equation.", { math: !0 }), h([
	"align",
	"align*",
	"gather",
	"gather*",
	"multline",
	"multline*"
], "", "Displayed equations (amsmath).", { math: !0 }), h("tabular", "o m", "A table.", { alignment: !0 }), h(["table", "table*"], "o", "A table float (shown where it is written; \\caption numbers it)."), h(["figure", "figure*"], "o", "A figure float (shown where it is written; \\caption numbers it)."), m("caption", "o m", "Numbered caption of a figure or table."), h("lstlisting", "o", "Program code (listings): \\begin{lstlisting}[language=Python, caption=…] … \\end{lstlisting}."), m("lstinline", "o m", "Inline code (listings): \\lstinline|x = 1| or \\lstinline[language=C]{int x;}."), m("lstset", "m", "Sets listings options for the code that follows: \\lstset{language=Python, basicstyle=\\ttfamily}."), m("lstdefinestyle", "m m", "Names a set of listings options, used with style=name."), m("includegraphics", "o m", "An image from this document’s Images (graphicx): \\includegraphics[width=\\linewidth]{name}. PNG and JPEG are shown; PDF figures appear as a framed box."), m("graphicspath", "m", "Folders \\includegraphics also searches: \\graphicspath{{figs/}}.", "preamble"), m("hline", "", "A horizontal rule across the table."), m("cline", "m", "A rule under columns a–b: \\cline{a-b}."), m("multicolumn", "m m m", "A cell spanning columns: \\multicolumn{n}{spec}{text}."), m([
	"toprule",
	"midrule",
	"bottomrule"
], "o", "booktabs rule."), m("cmidrule", "", "booktabs rule under columns: \\cmidrule(lr){a-b}."), m("tabularnewline", "", "Ends a table row."), h("thebibliography", "m", "The bibliography: \\bibitem entries."), h("algorithm", "o", "An algorithm float, ruled (algorithm.sty; shown where it is written, \\caption numbers it)."), h("algorithmic", "o", "Pseudocode (algpseudocode): \\begin{algorithmic}[1] numbers every line, [n] every n-th."), m("State", "", "A statement: one line of the algorithm."), m("Statex", "", "An unnumbered line with no statement."), m("Require", "", "The algorithm’s input, after a bold “Require:”."), m("Ensure", "", "The algorithm’s output, after a bold “Ensure:”."), m("Return", "", "Prints a bold “return”."), m("Call", "m m", "A procedure call: \\Call{Name}{args} prints Name(args)."), m("Comment", "m", "A comment, flush right after ▷."), m(["If", "ElsIf"], "m", "if/else if … then: \\If{condition} … \\EndIf."), m("Else", "", "The else branch of an \\If."), m([
	"While",
	"For",
	"ForAll"
], "m", "A loop: \\While{condition} … \\EndWhile (\\EndFor for \\For)."), m("Repeat", "", "repeat … \\Until{condition}."), m("Until", "m", "Ends a \\Repeat loop: until condition."), m("Loop", "", "An endless loop, to \\EndLoop."), m(["Procedure", "Function"], "m m", "\\Procedure{Name}{args} … \\EndProcedure (\\EndFunction)."), m([
	"EndIf",
	"EndFor",
	"EndWhile",
	"EndLoop",
	"EndProcedure",
	"EndFunction"
], "", "Closes its block, printing “end …” (not with the noend option).");
var g = /* @__PURE__ */ new Set([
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
	"citenum"
]);
for (let e of [
	...g,
	"nocite",
	"bibliography",
	"bibliographystyle",
	"bibitem",
	"label",
	"ref",
	"eqref",
	"pageref",
	"url",
	"doi"
]) f.get(e).raw = !0;
function _(e) {
	return f.get(e);
}
function v(e) {
	return p.get(e);
}
function ee() {
	return [...f.keys()];
}
function y() {
	return [...p.keys()];
}
//#endregion
//#region src/latex/math/symbols.ts
var b = {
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
}, x = {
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
}, te = {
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
}, ne = {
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
}, re = /* @__PURE__ */ new Set([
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
]), S = {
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
}, C = {
	big: "1.2em",
	Big: "1.8em",
	bigg: "2.4em",
	Bigg: "3em"
}, w = {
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
}, ae = {
	pmatrix: ["(", ")"],
	bmatrix: ["[", "]"],
	Bmatrix: ["{", "}"],
	vmatrix: ["|", "|"],
	Vmatrix: ["‖", "‖"],
	cases: ["{", ""]
}, oe = {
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
}, se = {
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
function ce(e, t) {
	let n = se[t]?.[e];
	if (n) return n;
	let [r, i, a] = oe[t], o = e.charCodeAt(0);
	return e >= "A" && e <= "Z" ? String.fromCodePoint(r + o - 65) : e >= "a" && e <= "z" ? String.fromCodePoint(i + o - 97) : e >= "0" && e <= "9" && a !== null ? String.fromCodePoint(a + o - 48) : e;
}
var le = /* @__PURE__ */ new Set(/* @__PURE__ */ "bmod.frac.dfrac.tfrac.cfrac.binom.dbinom.tbinom.sqrt.left.middle.right.operatorname.mathrm.mathup.mathbf.mathit.mathbb.mathcal.mathscr.mathfrak.mathsf.mathtt.boldsymbol.bm.overset.stackrel.underset.overbrace.underbrace.not".split("."));
function ue(e) {
	return x[e] !== void 0 || b[`\\${e}`] !== void 0 || ne[e] !== void 0 || re.has(e) || S[e] !== void 0 || w[e] !== void 0 || le.has(e);
}
//#endregion
//#region src/latex/suggest.ts
function de(e, t) {
	let n = e.length > 5 ? 2 : 1, r = null, i = n + 1;
	for (let a of [...t].sort()) {
		if (a === e || a[0] !== e[0] || Math.abs(a.length - e.length) > n) continue;
		let t = fe(e, a);
		t < i && (r = a, i = t);
	}
	return r;
}
function fe(e, t) {
	let n = Array.from({ length: e.length + 1 }, (e, n) => [n, ...Array(t.length).fill(0)]);
	for (let e = 1; e <= t.length; e++) n[0][e] = e;
	for (let r = 1; r <= e.length; r++) for (let i = 1; i <= t.length; i++) {
		let a = e[r - 1] === t[i - 1] ? 0 : 1;
		n[r][i] = Math.min(n[r - 1][i] + 1, n[r][i - 1] + 1, n[r - 1][i - 1] + a), r > 1 && i > 1 && e[r - 1] === t[i - 2] && e[r - 2] === t[i - 1] && (n[r][i] = Math.min(n[r][i], n[r - 2][i - 2] + 1));
	}
	return n[e.length][t.length];
}
//#endregion
//#region src/latex/parser/fixes.ts
var pe = (e, t) => ({
	range: {
		start: e,
		end: e
	},
	text: t
}), me = (e) => ({
	range: e,
	text: ""
});
function he(e, t, n = 0) {
	for (; t > n && /[ \t\r\n]/.test(e[t - 1]);) t--;
	return t;
}
function ge(e, t) {
	let n = e.indexOf("\n", t), r = n < 0 ? e.length : n;
	for (let n = t; n < r; n++) if (e[n] === "\\") n++;
	else if (e[n] === "%") {
		r = n;
		break;
	}
	return he(e, r, t);
}
var _e = {
	"&": "it separates table columns",
	"#": "it marks macro parameters"
}, ve = {
	"^": "superscript",
	_: "subscript"
}, ye = (e) => e === "^" ? "\\textasciicircum{}" : `\\${e}`;
function be(e) {
	let t = ye(e);
	return ve[e] ? `“${e}” only works in maths, where it starts a ${ve[e]}. Put the formula in $…$, or write ${t} to print it.` : _e[e] ? `“${e}” is a special character in LaTeX (${_e[e]}). Write ${t} to print it.` : `“${e}” has a special meaning here; write ${t} to print it.`;
}
var xe = /[A-Za-z0-9_^{}\\']/;
function Se(e, t) {
	let n = e.slice(t.start, t.end), r = [];
	if (ve[n]) {
		let n = t.start, i = t.end;
		for (; n > 0 && xe.test(e[n - 1]);) n--;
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
	let i = ye(n);
	return r.push({
		title: `Write ${i} to print “${n}”`,
		edits: [{
			range: t,
			text: i
		}]
	}), r;
}
var Ce = (e, t) => ({
	title: e,
	edits: [me(t)]
});
function we(e, t) {
	return [{
		title: "Add } at the end of the line",
		edits: [pe(ge(e, t.end), "}")]
	}, Ce("Remove this {", t)];
}
function Te(e, t, n, r) {
	let i = t === "\\(" ? "\\)" : t === "\\[" ? "\\]" : t, a = t === "$" || t === "\\(", o = ge(e, n);
	if (a && o > n) return [{
		title: `Add the closing ${i} at the end of the line`,
		edits: [pe(o, i)]
	}];
	let s = he(e, r, n);
	return [{
		title: `Add the closing ${i}`,
		edits: [pe(s, a ? i : `\n${i}`)]
	}];
}
function Ee(e, t, n) {
	let r = n === 0 || e[n - 1] === "\n" ? "" : "\n", i = n < e.length ? "\n" : "";
	return {
		title: `Add \\end{${t}}`,
		edits: [pe(n, `${r}\\end{${t}}${i}`)]
	};
}
function De(e, t) {
	return {
		start: e.indexOf("{", t.start) + 1,
		end: t.end - 1
	};
}
//#endregion
//#region src/latex/parser/parser.ts
var Oe = /^[A-Za-z@]+$/;
function T(e) {
	return new ke(e).parseDocument();
}
var ke = class {
	tokens;
	i = 0;
	diagnostics = [];
	envStack = [];
	src;
	constructor(e) {
		this.src = e, this.tokens = o(e);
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
		return Ae(n);
	}
	parseNode(e) {
		let t = this.tokens[this.i];
		switch (t.type) {
			case "text": return this.i++, {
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
				this.i++, this.report(t.range, "syntax/unexpected-close-brace", "Unexpected }: no group is open.", "error", [Ce("Remove this }", t.range)]);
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
		n === "~" || n === "&" && t.alignment || (n === "^" || n === "_") && t.math || this.report(e.range, "syntax/misplaced-special", be(n), "error", Se(this.src, e.range));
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
		}) : (this.report(t.range, "syntax/unclosed-group", "This { is never closed.", "error", we(this.src, t.range)), {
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
		}, "syntax/unclosed-math", `Math started with ${t} is never closed.`, "error", Te(this.src, t, r, o)), {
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
			this.report(e, "syntax/unmatched-end", `${t} has no matching \\begin.`, "error", [Ce(`Remove ${t}`, e)]);
			return;
		}
		if ((n === "(" || n === "[") && !e.math) return this.i++, this.parseMathBody(t.range.start, n === "(" ? "\\(" : "\\[", e);
		if (n === ")" || n === "]") {
			this.i++, this.report(t.range, "syntax/unexpected-math-close", `\\${n} without a matching opening delimiter.`);
			return;
		}
		this.i++, Oe.test(n) && this.skipSpaces({ comments: !1 });
		let r = _(n), i = !r && !e.math && ue(n), a = r || e.math || i ? null : de(n, ee()), o = r || e.math ? null : this.report(t.range, "syntax/unknown-command", i ? `\\${n} only works in maths. Put it in $…$.` : a ? `\\${n} isn’t a command the emulator knows. Did you mean \\${a}?` : `\\${n} is not supported by the emulator; its arguments are shown as plain text.`, "warning", a ? [{
			title: `Change to \\${a}`,
			edits: [{
				range: t.range,
				text: `\\${a}`
			}]
		}] : void 0), s = {
			kind: "command",
			name: n,
			star: !1,
			args: [],
			nameRange: t.range,
			range: t.range
		};
		if (r ? this.parseArgs(s, r.args, e, r.raw) : this.parseAdjacentArgs(s, e), o && i) {
			let e = this.src.slice(s.range.start, s.range.end);
			o.fixes = [{
				title: `Put it in maths: $${e}$`,
				edits: [{
					range: s.range,
					text: `$${e}$`
				}]
			}];
		}
		return s;
	}
	parseArgs(e, t, n, r = !1) {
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
		for (;;) {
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
		let a = v(r), o = a ? null : de(r, y()), s = a ? null : this.report(i, "syntax/unknown-environment", o ? `The ${r} environment isn’t known. Did you mean ${o}?` : `The ${r} environment is not supported by the emulator; its content is shown as plain text.`, "warning", o ? [{
			title: `Change to ${o}`,
			edits: [{
				range: De(this.src, i),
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
				range: De(this.src, e),
				text: o
			});
		} else this.report(i, "syntax/unclosed-environment", `\\begin{${r}} is never closed.`, "error", [Ee(this.src, r, this.peek()?.range.start ?? this.src.length)]), c.range = {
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
function Ae(e) {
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
//#endregion
//#region src/latex/document/structure.ts
var je = ["article", "elsarticle"];
function E(e) {
	return e.map((e) => e.kind === "text" ? e.value : e.kind === "space" ? " " : e.kind === "group" ? E(e.children) : e.kind === "command" ? e.args.filter((e) => !e.optional).map((e) => E(e.children)).join("") : "").join("");
}
function Me(e, t) {
	for (let n of e) {
		if (n.kind === "environment" && n.name === "document") break;
		if (n.kind !== "command" || n.name !== "usepackage" || !E(n.args.find((e) => !e.optional)?.children ?? []).split(",").map((e) => e.trim()).includes(t)) continue;
		let e = n.args.find((e) => e.optional);
		return e ? E(e.children).split(",").map((e) => e.trim()).filter(Boolean) : [];
	}
	return null;
}
function Ne(e) {
	let t = [], n = [], r = {}, i = [], a, o, s = e.children.find((e) => e.kind === "environment" && e.name === "document"), c = (e) => {
		let t = e.args.filter((e) => !e.optional), s = e.args.find((e) => e.optional);
		switch (e.name) {
			case "documentclass":
				o = e, a = {
					name: E(t[0]?.children ?? []).trim(),
					options: s ? E(s.children).split(",").map((e) => e.trim()).filter(Boolean) : []
				};
				break;
			case "usepackage":
				n.push(...E(t[0]?.children ?? []).split(",").map((e) => e.trim()).filter(Boolean));
				break;
			case "graphicspath":
				for (let e of t[0]?.children ?? []) e.kind === "group" && i.push(E(e.children).trim());
				break;
			case "title":
			case "author":
			case "date": r[e.name] = t[0]?.children ?? [];
		}
	}, l = (e) => {
		for (let t of e) t.kind === "command" ? c(t) : t.kind === "environment" && t.name === "document" && l(t.children);
	};
	l(e.children), a && !je.includes(a.name) && t.push({
		range: o.range,
		severity: "warning",
		code: "syntax/unsupported-class",
		message: `The ${a.name} class is not supported yet; the article layout is used instead.`,
		source: "syntax"
	});
	let u;
	if (s) u = s.children;
	else if (a) {
		t.push({
			range: o.range,
			severity: "error",
			code: "syntax/missing-document",
			message: "There is no \\begin{document} … \\end{document}; the text after the preamble is shown anyway.",
			source: "syntax"
		});
		let n = e.children.indexOf(o) + 1;
		u = e.children.slice(n).filter((e) => !(e.kind === "command" && [
			"usepackage",
			"title",
			"author",
			"date",
			"graphicspath"
		].includes(e.name)));
	} else u = e.children;
	return {
		documentClass: a,
		packages: n,
		metadata: r,
		graphicsPath: i,
		hasDocumentEnvironment: !!s,
		body: u,
		diagnostics: t
	};
}
//#endregion
//#region src/latex/classes/article.ts
var D = 72.27, O = D / 25.4;
function Pe(e) {
	return e * 72 / 72.27;
}
var Fe = {
	letterpaper: [8.5 * D, 11 * D],
	legalpaper: [8.5 * D, 14 * D],
	executivepaper: [7.25 * D, 10.5 * D],
	a4paper: [210 * O, 297 * O],
	a5paper: [148 * O, 210 * O],
	b5paper: [176 * O, 250 * O]
}, k = {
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
}, A = (e, t) => ({
	fontSize: e,
	baselineskip: t
}), Ie = {
	10: {
		tiny: A(k.v, 6),
		scriptsize: A(k.vii, 8),
		footnotesize: A(k.viii, 9.5),
		small: A(k.ix, 11),
		normalsize: A(k.x, 12),
		large: A(k.xii, 14),
		Large: A(k.xiv, 18),
		LARGE: A(k.xvii, 22),
		huge: A(k.xx, 25),
		Huge: A(k.xxv, 30)
	},
	11: {
		tiny: A(k.vi, 7),
		scriptsize: A(k.viii, 9.5),
		footnotesize: A(k.ix, 11),
		small: A(k.x, 12),
		normalsize: A(k.xi, 13.6),
		large: A(k.xii, 14),
		Large: A(k.xiv, 18),
		LARGE: A(k.xvii, 22),
		huge: A(k.xx, 25),
		Huge: A(k.xxv, 30)
	},
	12: {
		tiny: A(k.vi, 7),
		scriptsize: A(k.viii, 9.5),
		footnotesize: A(k.x, 12),
		small: A(k.xi, 13.6),
		normalsize: A(k.xii, 14.5),
		large: A(k.xiv, 18),
		Large: A(k.xvii, 22),
		LARGE: A(k.xx, 25),
		huge: A(k.xxv, 30),
		Huge: A(k.xxv, 30)
	}
}, Le = {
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
}, Re = 12, ze = 25, Be = 30, Ve = (e) => Math.trunc(e), j = (e) => Math.round(e * 1e6) / 1e6;
function He(e) {
	let t = 10, n = "letterpaper";
	for (let r of e) r === "10pt" ? t = 10 : r === "11pt" ? t = 11 : r === "12pt" ? t = 12 : r in Fe && (n = r);
	return {
		size: t,
		paper: n
	};
}
function Ue(e) {
	let t = Le[e.size], n = Ie[e.size], [r, i] = Fe[e.paper], { fontSize: a, baselineskip: o } = n.normalsize, s = a, c = Ve(Math.min(t.maxTextWidth, r - 2 * D)), l = j(Math.floor((i - 2 * D - 1.5 * D) / o) * o + t.topskip), u = Ve(.5 * (r - c) - D), d = i - 2 * D - Re - ze - l - Be, f = Ve(d - .5 * d), p = typeof t.parindent == "number" ? t.parindent : t.parindent.em * s;
	return {
		options: e,
		paperWidth: r,
		paperHeight: i,
		textWidth: c,
		textHeight: l,
		textLeft: j(D + u),
		textTop: j(D + f + Re + ze),
		topskip: t.topskip,
		footskip: Be,
		fontSize: a,
		baselineskip: o,
		parindent: j(p),
		em: s,
		sizes: n,
		list: {
			...t.listi,
			partopsep: t.partopsep,
			labelsep: j(.5 * s),
			leftmargini: j(2.5 * s)
		},
		footnotesep: t.footnotesep
	};
}
//#endregion
//#region src/render/hnode.ts
function M(e, t = {}, n = []) {
	return {
		tag: e,
		attrs: t,
		children: n
	};
}
//#endregion
//#region src/render/typeset-text.ts
var We = [
	[/---/g, "—"],
	[/--/g, "–"],
	[/``/g, "“"],
	[/''/g, "”"],
	[/`/g, "‘"],
	[/'/g, "’"]
], Ge = [[/\?‘/g, "¿"], [/!‘/g, "¡"]];
function Ke(e, t = {}) {
	if (t.typewriter) return e;
	let n = e;
	for (let [e, t] of We) n = n.replace(e, t);
	for (let [e, t] of Ge) n = n.replace(e, t);
	return n;
}
var qe = {
	"'": "́",
	"`": "̀",
	"^": "̂",
	"\"": "̈",
	"~": "̃",
	"=": "̄",
	".": "̇",
	u: "̆",
	v: "̌",
	H: "̋",
	c: "̧",
	r: "̊",
	d: "̣",
	b: "̱",
	k: "̨",
	t: "͡"
}, Je = {
	"'": "´",
	"`": "`",
	"^": "^",
	"\"": "¨",
	"~": "~",
	"=": "¯"
};
function Ye(e, t) {
	let n = qe[e];
	if (!n) return t;
	if (!t) return Je[e] ?? n;
	let r = t.replace(/^ı/, "i").replace(/^ȷ/, "j"), [i, ...a] = Array.from(r);
	return (i + n).normalize("NFC") + a.join("");
}
var Xe = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
function Ze(e) {
	return `${Xe[e.getMonth()]} ${e.getDate()}, ${e.getFullYear()}`;
}
//#endregion
//#region src/latex/bibtex/bib-parser.ts
var Qe = /\s/, $e = /[\s"#%'(),={}]/;
function et(e, t = /* @__PURE__ */ new Map()) {
	let n = new Map(t), r = [], i = /* @__PURE__ */ new Set(), a = [], o = "", s = 0, c = (t) => e.slice(0, t).split("\n").length, l = () => {
		for (; s < e.length && Qe.test(e[s]);) s++;
	}, u = () => {
		let t = s;
		for (; s < e.length && !$e.test(e[s]);) s++;
		return e.slice(t, s);
	};
	class d extends Error {}
	let f = (e) => {
		throw new d(`${e} (line ${c(s)})`);
	}, p = () => {
		l();
		let t = e[s];
		if (t === "{") {
			let t = 0, n = s + 1;
			for (; s < e.length; s++) if (e[s] === "{") t++;
			else if (e[s] === "}" && --t === 0) break;
			return s >= e.length && f("Unbalanced braces"), e.slice(n, s++);
		}
		if (t === "\"") {
			let t = 0, n = ++s;
			for (; s < e.length; s++) if (e[s] === "{") t++;
			else if (e[s] === "}") t--;
			else if (e[s] === "\"" && t === 0) break;
			return s >= e.length && f("Unterminated string"), e.slice(n, s++);
		}
		if (t !== void 0 && /\d/.test(t)) {
			let t = s;
			for (; s < e.length && /\d/.test(e[s]);) s++;
			return e.slice(t, s);
		}
		let r = u().toLowerCase();
		return r || f("Expected a field value"), n.has(r) ? n.get(r) : (a.push(`Warning--string name "${r}" is undefined`), "");
	}, m = () => {
		let t = p();
		for (l(); e[s] === "#";) s++, t += p(), l();
		return t.replace(/\s+/g, " ").trim();
	};
	for (; s < e.length;) {
		let t = e.indexOf("@", s);
		if (t === -1) break;
		s = t + 1, l();
		let p = u().toLowerCase();
		if (p === "comment") continue;
		l();
		let h = e[s];
		if (h !== "{" && h !== "(") continue;
		let g = h === "{" ? "}" : ")";
		s++;
		let _ = t;
		try {
			if (p === "preamble") {
				o += m(), l(), e[s] !== g && f("Expected end of @preamble"), s++;
				continue;
			}
			if (p === "string") {
				l();
				let t = u().toLowerCase();
				l(), e[s] !== "=" && f("Expected = in @string"), s++, n.set(t, m()), l(), e[s] !== g && f("Expected end of @string"), s++;
				continue;
			}
			l();
			let t = s;
			for (; s < e.length && e[s] !== "," && !Qe.test(e[s]) && e[s] !== g;) s++;
			let d = e.slice(t, s), h = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map();
			for (;;) {
				if (l(), e[s] === g || (e[s] !== "," && f(`Expected , or ${g} in entry ${d}`), s++, l(), e[s] === g)) {
					s++;
					break;
				}
				let t = u().toLowerCase();
				t || f(`Expected a field name in entry ${d}`), l(), e[s] !== "=" && f(`Expected = after ${t} in entry ${d}`), s++, l();
				let n = s, r = m();
				h.has(t) || (h.set(t, r), v.set(t, e.slice(n, s).trimEnd()));
			}
			if (i.has(d.toLowerCase())) {
				a.push(`Repeated entry---line ${c(_)}: ${d}`);
				continue;
			}
			i.add(d.toLowerCase()), r.push({
				type: p,
				key: d,
				fields: h,
				raw: v,
				span: {
					start: _,
					end: s
				}
			});
		} catch (e) {
			if (!(e instanceof d)) throw e;
			a.push(e.message), s = Math.max(s, _ + 1);
		}
	}
	return {
		entries: r,
		macros: n,
		preamble: o,
		warnings: a
	};
}
//#endregion
//#region src/latex/bibtex/bib-cache.ts
var tt = 16e6, N = /* @__PURE__ */ new Map(), nt = 0, rt = 0;
function it(e) {
	let t = N.get(e);
	if (t) return N.delete(e), N.set(e, t), t;
	t = { parsed: /* @__PURE__ */ new Map() }, N.set(e, t), nt += e.length;
	for (let t of N.keys()) {
		if (nt <= tt || t === e) break;
		N.delete(t), nt -= t.length;
	}
	return t;
}
var at = (e) => e ? [...e].map(([e, t]) => `${e}\u0001${t}`).join("") : "";
function ot(e, t) {
	let { parsed: n } = it(e), r = at(t), i = n.get(r);
	return i || (rt++, i = et(e, t), n.set(r, i)), i;
}
var st = /@\s*\w+\s*[{(]\s*/g;
function ct(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.matchAll(st)) {
		let r = n.index + n[0].length, i = e.indexOf(",", r);
		if (i < 0) break;
		let a = e.slice(r, i).trimEnd().toLowerCase();
		a && !t.has(a) && t.set(a, n.index);
	}
	return t;
}
function lt(e) {
	let t = it(e);
	return t.index ??= {
		readable: new Set(ot(e).entries.map((e) => e.key.toLowerCase())),
		written: ct(e)
	}, t.index;
}
//#endregion
//#region src/latex/bibtex/text.ts
var P = (e) => /[A-Za-z]/.test(e), ut = (e) => /[0-9]/.test(e), F = (e) => e === " " || e === "	" || e === "\n", dt = /* @__PURE__ */ new Set([
	"i",
	"j",
	"oe",
	"ae",
	"aa",
	"o",
	"l",
	"ss"
]), ft = /* @__PURE__ */ new Set([
	"OE",
	"AE",
	"AA",
	"O",
	"L"
]);
function pt(e, t) {
	let n = 0;
	for (let r = t; r < e.length; r++) if (e[r] === "{") n++;
	else if (e[r] === "}" && --n === 0) return r + 1;
	return e.length;
}
var mt = (e, t, n) => e[t] === "{" && n === 0 && e[t + 1] === "\\";
function ht(e) {
	let t = 0, n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		i === "{" ? mt(e, r, n) ? (r = pt(e, r) - 1, t++) : n++ : i === "}" ? n > 0 && n-- : t++;
	}
	return t;
}
function gt(e, t) {
	let n = 0, r = 0, i = 0;
	for (; i < e.length && n < t;) {
		let t = e[i];
		if (t === "{") {
			if (mt(e, i, r)) {
				i = pt(e, i), n++;
				continue;
			}
			r++;
		} else t === "}" ? r > 0 && r-- : n++;
		i++;
	}
	return e.slice(0, i) + "}".repeat(r);
}
function _t(e) {
	let t = "", n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (F(i) || i === "-" || i === "~") t += " ";
		else if (P(i) || ut(i)) t += i;
		else if (i === "{") {
			if (mt(e, r, n)) {
				let n = pt(e, r), i = r + 1, a = 1;
				for (; i < n - 1;) if (e[i] === "\\") {
					i++;
					let r = i;
					for (; i < n && P(e[i]);) i++;
					let a = e.slice(r, i);
					a === "aa" || a === "AA" ? t += a[0] : (dt.has(a) || ft.has(a)) && (t += a);
				} else e[i] === "{" ? a++ : e[i] === "}" ? a-- : (P(e[i]) || ut(e[i])) && (t += e[i]), i++;
				r = n - 1;
			} else n++;
		} else i === "}" && n > 0 && n--;
	}
	return t;
}
function vt(e, t) {
	let n = t.toLowerCase();
	if (n !== "t" && n !== "l" && n !== "u") return e;
	let r = n !== "u", i = (e) => r ? e.toLowerCase() : e.toUpperCase(), a = "", o = 0, s = !1;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (r === "{") {
			if (o === 0 && e[t + 1] === "\\") {
				let r = pt(e, t);
				n === "t" && (t === 0 || s && F(e[t - 1] ?? "")) ? a += e.slice(t, r) : a += yt(e.slice(t, r), n), t = r - 1, s = !1;
				continue;
			}
			if (o === 0) {
				let n = t, r = 0;
				for (; n < e.length; n++) if (e[n] === "{") r++;
				else if (e[n] === "}" && --r === 0) break;
				a += e.slice(t, n + 1), t = n, s = !1;
				continue;
			}
			o++, a += r;
		} else if (r === "}") o > 0 && o--, a += r, s = !1;
		else if (o > 0) a += r;
		else if (n === "t") {
			let n = t === 0 || s && F(e[t - 1]);
			a += n ? r : i(r), r === ":" ? s = !0 : F(r) || (s = !1);
		} else a += i(r);
	}
	return a;
}
function yt(e, t) {
	let n = "", r = 0;
	for (; r < e.length;) {
		let i = e[r];
		if (i === "\\") {
			let i = r + 1;
			for (; i < e.length && P(e[i]);) i++;
			let a = e.slice(r + 1, i), o = a;
			t === "u" ? dt.has(a) && (o = a.toUpperCase()) : ft.has(a) && (o = a.toLowerCase()), n += t === "u" && (a === "i" || a === "j" || a === "ss") ? o : "\\" + o, r = i;
		} else P(i) ? n += t === "u" ? i.toUpperCase() : i.toLowerCase() : n += i, r++;
	}
	return n;
}
function bt(e) {
	let t = e.length - 1;
	for (; t >= 0 && e[t] === "}";) t--;
	return t < 0 || ".?!".includes(e[t]) ? e : e + ".";
}
function xt(e, t, n) {
	let r = e.length;
	if (n <= 0 || t === 0 || Math.abs(t) > r) return "";
	if (t > 0) return e.slice(t - 1, t - 1 + n);
	let i = r + t + 1;
	return e.slice(Math.max(0, i - n), i);
}
//#endregion
//#region src/latex/bibtex/names.ts
var I = (e) => /[A-Za-z]/.test(e);
function St(e) {
	let t = [], n = 0, r = 0;
	for (let i = 0; i < e.length; i++) {
		let a = e[i];
		a === "{" ? n++ : a === "}" ? n-- : n === 0 && F(a) && /^and$/i.test(e.slice(i + 1, i + 4)) && F(e[i + 4] ?? "") && (t.push(e.slice(r, i)), i += 4, r = i + 1);
	}
	return t.push(e.slice(r)), t.map((e) => e.trim());
}
function Ct(e) {
	return St(e).length;
}
function wt(e) {
	let t = [], n = [], r = 0, i = "", a = " ", o = !1, s = () => {
		o && t.push({
			text: i,
			sep: a
		}), i = "", o = !1;
	};
	for (; r < e.length && (F(e[r]) || e[r] === "-" || e[r] === "~");) r++;
	for (; r < e.length;) {
		let c = e[r];
		if (c === ",") s(), n.length < 2 && n.push(t.length), a = " ", r++;
		else if (c === "{") {
			let t = 0, n = r;
			for (; r < e.length; r++) if (e[r] === "{") t++;
			else if (e[r] === "}" && --t === 0) break;
			r++, i += e.slice(n, r), o = !0;
		} else F(c) || c === "-" || c === "~" ? (o && (s(), a = F(c) ? " " : c), r++) : (o ||= !0, i += c, r++);
	}
	return s(), {
		tokens: t,
		commas: n
	};
}
function Tt(e) {
	let t = 0;
	for (; t < e.length;) {
		let n = e[t];
		if (I(n)) return n === n.toLowerCase();
		if (n === "{") {
			if (e[t + 1] === "\\") {
				let n = t + 2, r = n;
				for (; n < e.length && I(e[n]);) n++;
				let i = e.slice(r, n);
				if ([
					"oe",
					"ae",
					"aa",
					"o",
					"l",
					"i",
					"j",
					"ss"
				].includes(i)) return !0;
				if ([
					"OE",
					"AE",
					"AA",
					"O",
					"L"
				].includes(i)) return !1;
				let a = 1;
				for (; n < e.length && a > 0; n++) {
					let t = e[n];
					if (I(t)) return t === t.toLowerCase();
					t === "{" ? a++ : t === "}" && a--;
				}
				return !1;
			}
			let n = 0;
			for (; t < e.length; t++) if (e[t] === "{") n++;
			else if (e[t] === "}" && --n === 0) break;
		}
		t++;
	}
	return !1;
}
function Et(e) {
	let { tokens: t, commas: n } = wt(e), r = t.length, i = (e, n) => t.slice(e, n), a = (e, n) => {
		let r = n - 1;
		for (; r > e && !Tt(t[r - 1].text);) r--;
		return r;
	};
	if (n.length === 0) {
		let e = r, n = 0;
		for (; n < e - 1 && !Tt(t[n].text);) n++;
		let o;
		return n < e - 1 ? o = a(n, e) : (n = Math.max(e - 1, 0), o = n), {
			first: i(0, n),
			von: i(n, o),
			last: i(o, e),
			jr: []
		};
	}
	let o = n[0], s = n.length === 2 ? n[1] : o, c = s, l = a(0, o);
	return {
		first: i(c, r),
		von: i(0, l),
		last: i(l, o),
		jr: i(o, s)
	};
}
function Dt(e) {
	let t = 0, n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (i === "{") {
			if (n === 0 && e[r + 1] === "\\") {
				let n = 0;
				for (; r < e.length; r++) if (e[r] === "{") n++;
				else if (e[r] === "}" && --n === 0) break;
				t++;
				continue;
			}
			n++;
		} else i === "}" ? n-- : t++;
	}
	return t;
}
function Ot(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (I(n)) return n;
		if (n === "{" && e[t + 1] === "\\") {
			let n = 0, r = t;
			for (; r < e.length; r++) if (e[r] === "{") n++;
			else if (e[r] === "}" && --n === 0) break;
			return e.slice(t, r + 1);
		}
	}
	return "";
}
function kt(e, t, n) {
	let r = St(e)[t - 1];
	if (r === void 0) return "";
	let i = Et(r), a = {
		f: i.first,
		v: i.von,
		l: i.last,
		j: i.jr
	}, o = "", s = 0;
	for (; s < n.length;) {
		let e = n[s];
		if (e !== "{") {
			o += e, s++;
			continue;
		}
		let t = 0, r = s;
		for (; r < n.length; r++) if (n[r] === "{") t++;
		else if (n[r] === "}" && --t === 0) break;
		let i = n.slice(s + 1, r);
		s = r + 1;
		let c = 0, l = 0, u = -1;
		for (; c < i.length; c++) if (i[c] === "{") l++;
		else if (i[c] === "}") l--;
		else if (l === 0 && I(i[c])) {
			u = c;
			break;
		}
		if (u === -1) {
			o += i;
			continue;
		}
		let d = i[u].toLowerCase(), f = a[d] ?? [];
		if (f.length === 0) continue;
		let p = i[u + 1]?.toLowerCase() === d, m = u + (p ? 2 : 1);
		for (; m < i.length && I(i[m]);) m++;
		let h = null;
		if (i[m] === "{") {
			let e = 0, t = m;
			for (; t < i.length; t++) if (i[t] === "{") e++;
			else if (i[t] === "}" && --e === 0) break;
			h = i.slice(m + 1, t), m = t + 1;
		}
		let g = i.slice(0, u), _ = i.slice(m), v = o.length;
		o += g, f.forEach((e, t) => {
			if (o += p ? e.text : Ot(e.text), t === f.length - 1) return;
			if (h !== null) {
				o += h;
				return;
			}
			p || (o += ".");
			let n = f[t + 1];
			n.sep === "-" || n.sep === "~" ? o += n.sep : t === f.length - 2 || Dt(o.slice(v)) < 3 ? o += "~" : o += " ";
		}), _.endsWith("~") && !_.endsWith("~~") ? (_ = _.slice(0, -1), o += _, o += Dt(o.slice(v)) < 3 ? "~" : " ") : o += _;
	}
	return o;
}
//#endregion
//#region src/latex/bibtex/bibtex.ts
var At = class {
	src;
	pos = 0;
	constructor(e) {
		this.src = e;
	}
	skip() {
		for (;;) {
			for (; this.pos < this.src.length && /\s/.test(this.src[this.pos]);) this.pos++;
			if (this.src[this.pos] === "%") for (; this.pos < this.src.length && this.src[this.pos] !== "\n";) this.pos++;
			else return;
		}
	}
	word() {
		this.skip();
		let e = this.pos;
		for (; this.pos < this.src.length && !/[\s{}%]/.test(this.src[this.pos]);) this.pos++;
		return this.src.slice(e, this.pos);
	}
	group() {
		if (this.skip(), this.src[this.pos] !== "{") throw Error(`Expected { at ${this.pos}`);
		let e = 0, t = this.pos + 1;
		for (; this.pos < this.src.length; this.pos++) if (this.src[this.pos] === "{") e++;
		else if (this.src[this.pos] === "}" && --e === 0) break;
		return this.src.slice(t, this.pos++);
	}
	names() {
		return this.group().split(/\s+/).filter(Boolean).map((e) => e.toLowerCase());
	}
	body() {
		if (this.skip(), this.src[this.pos] !== "{") throw Error(`Expected { at ${this.pos}`);
		this.pos++;
		let e = [];
		for (;;) {
			this.skip();
			let t = this.src[this.pos];
			if (t === void 0) throw Error("Unterminated function body");
			if (t === "}") return this.pos++, e;
			if (t === "{") e.push({
				kind: "block",
				body: this.body()
			});
			else if (t === "\"") {
				let t = this.src.indexOf("\"", this.pos + 1);
				e.push({
					kind: "str",
					value: this.src.slice(this.pos + 1, t)
				}), this.pos = t + 1;
			} else if (t === "#") {
				this.pos++;
				let t = this.word();
				e.push({
					kind: "int",
					value: parseInt(t, 10)
				});
			} else t === "'" ? (this.pos++, e.push({
				kind: "quote",
				name: this.word().toLowerCase()
			})) : e.push({
				kind: "call",
				name: this.word().toLowerCase()
			});
		}
	}
	commands() {
		let e = [];
		for (;;) {
			if (this.skip(), this.pos >= this.src.length) return e;
			let t = this.word().toLowerCase();
			switch (t) {
				case "entry":
					e.push({
						cmd: "entry",
						fields: this.names(),
						ints: this.names(),
						strs: this.names()
					});
					break;
				case "integers":
				case "strings":
					e.push({
						cmd: t,
						names: this.names()
					});
					break;
				case "macro": {
					let t = this.group().trim().toLowerCase(), n = this.group().trim().replace(/^"|"$/g, "");
					e.push({
						cmd: "macro",
						name: t,
						value: n
					});
					break;
				}
				case "function": {
					let t = this.group().trim().toLowerCase();
					e.push({
						cmd: "function",
						name: t,
						body: this.body()
					});
					break;
				}
				case "execute":
				case "iterate":
				case "reverse":
					e.push({
						cmd: t,
						name: this.group().trim().toLowerCase()
					});
					break;
				case "read":
				case "sort":
					e.push({ cmd: t });
					break;
				default: throw Error(`Unknown .bst command "${t}"`);
			}
		}
	}
}, jt = Symbol("missing"), Mt = 79, Nt = 3, Pt = 250, Ft = 2e4, It = {
	" ": 278,
	"!": 278,
	"\"": 500,
	"#": 833,
	$: 500,
	"%": 833,
	"&": 778,
	"'": 278,
	"(": 389,
	")": 389,
	"*": 500,
	"+": 778,
	",": 278,
	"-": 333,
	".": 278,
	"/": 500,
	":": 278,
	";": 278,
	"<": 278,
	"=": 778,
	">": 472,
	"?": 472,
	"@": 778,
	A: 750,
	B: 708,
	C: 722,
	D: 764,
	E: 681,
	F: 653,
	G: 785,
	H: 750,
	I: 361,
	J: 514,
	K: 778,
	L: 625,
	M: 917,
	N: 750,
	O: 778,
	P: 681,
	Q: 778,
	R: 736,
	S: 556,
	T: 722,
	U: 750,
	V: 750,
	W: 1028,
	X: 750,
	Y: 750,
	Z: 611,
	"[": 278,
	"\\": 500,
	"]": 278,
	"^": 500,
	_: 278,
	"`": 278,
	a: 500,
	b: 556,
	c: 444,
	d: 556,
	e: 444,
	f: 306,
	g: 500,
	h: 556,
	i: 278,
	j: 306,
	k: 528,
	l: 278,
	m: 833,
	n: 556,
	o: 500,
	p: 556,
	q: 528,
	r: 392,
	s: 394,
	t: 389,
	u: 556,
	v: 528,
	w: 722,
	x: 528,
	y: 528,
	z: 444,
	"{": 500,
	"|": 1e3,
	"}": 500,
	"~": 500
};
function Lt({ bst: e, bib: t, citations: n }) {
	let r = [], i = new At(e).commands(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = ["crossref"], c = [], l = ["sort.key$"], u = /* @__PURE__ */ new Map([["entry.max$", Pt], ["global.max$", Ft]]), d = /* @__PURE__ */ new Map(), f = [], p = "", m = null, h = [], g = [], _ = "", v = () => {
		let e = _.replace(/[ \t]+$/, "");
		_.length !== 0 && e.length === 0 ? _ = "" : (g.push(e), _ = "", e = "");
	}, ee = (e) => {
		for (_ += e; _.length > Mt;) {
			let e = _.length, t = Mt;
			for (; t >= Nt && !F(_[t]);) t--;
			if (t === 2) {
				for (t = 80; t < e && !F(_[t]);) t++;
				if (t === e) return;
				for (; t + 1 < e && F(_[t + 1]);) t++;
			}
			let n = _.slice(t + 1);
			_ = _.slice(0, t), v(), _ = "  " + n;
		}
	}, y = () => h.length === 0 ? (r.push("You attempted to pop an empty stack"), 0) : h.pop(), b = () => {
		let e = y();
		return typeof e == "number" ? e : 0;
	}, x = () => {
		let e = y();
		return typeof e == "string" ? e : "";
	}, te = (e) => typeof e == "number" && e > 0, ne = (e) => {
		if (m) {
			if (s.includes(e)) return m.fields.has(e) ? m.fields.get(e) : jt;
			if (m.ints.has(e)) return m.ints.get(e);
			if (m.strs.has(e)) return m.strs.get(e);
		}
		if (u.has(e)) return u.get(e);
		if (d.has(e)) return d.get(e);
	}, re = (e, t) => {
		if (m && c.includes(e)) m.ints.set(e, t);
		else if (m && l.includes(e)) {
			let n = String(t);
			m.strs.set(e, n.length > Pt ? n.slice(0, Pt) : n);
		} else if (u.has(e)) u.set(e, t);
		else if (d.has(e)) {
			let n = String(t);
			d.set(e, n.length > Ft ? n.slice(0, Ft) : n);
		} else r.push(`Can't assign to ${e}`);
	}, S = (e) => {
		typeof e == "string" ? C(e) : w(e);
	}, ie = {
		">": () => {
			let e = b();
			h.push(+(b() > e));
		},
		"<": () => {
			let e = b();
			h.push(+(b() < e));
		},
		"=": () => {
			let e = y(), t = y();
			h.push(+(t === e));
		},
		"+": () => {
			let e = b();
			h.push(b() + e);
		},
		"-": () => {
			let e = b();
			h.push(b() - e);
		},
		"*": () => {
			let e = x();
			h.push(x() + e);
		},
		":=": () => {
			let e = y(), t = y();
			typeof e == "object" && e && typeof e.fn == "string" && re(e.fn, t);
		},
		"add.period$": () => h.push(bt(x())),
		"call.type$": () => {
			m && C(a.has(m.type) ? m.type : "default.type");
		},
		"change.case$": () => {
			let e = x();
			h.push(vt(x(), e));
		},
		"chr.to.int$": () => h.push(x().charCodeAt(0) || 0),
		cite$: () => h.push(m ? m.key : ""),
		duplicate$: () => {
			let e = y();
			h.push(e, e);
		},
		empty$: () => {
			let e = y();
			h.push(+(e === jt || typeof e == "string" && e.trim() === ""));
		},
		"format.name$": () => {
			let e = x(), t = b();
			h.push(kt(x(), t, e));
		},
		if$: () => {
			let e = y(), t = y();
			S(te(y()) ? t.fn : e.fn);
		},
		"int.to.chr$": () => h.push(String.fromCharCode(b())),
		"int.to.str$": () => h.push(String(b())),
		missing$: () => h.push(+(y() === jt)),
		newline$: () => v(),
		"num.names$": () => h.push(Ct(x())),
		pop$: () => void y(),
		preamble$: () => h.push(p),
		purify$: () => h.push(_t(x())),
		quote$: () => h.push("\""),
		skip$: () => {},
		stack$: () => {
			h.length = 0;
		},
		substring$: () => {
			let e = b(), t = b();
			h.push(xt(x(), t, e));
		},
		swap$: () => {
			let e = y(), t = y();
			h.push(e, t);
		},
		"text.length$": () => h.push(ht(x())),
		"text.prefix$": () => {
			let e = b();
			h.push(gt(x(), e));
		},
		top$: () => void y(),
		type$: () => h.push(m && a.has(m.type) ? m.type : ""),
		warning$: () => r.push(`Warning--${x()}`),
		while$: () => {
			let e = y(), t = y();
			for (; S(t.fn), te(y());) S(e.fn);
		},
		width$: () => {
			let e = 0;
			for (let t of x()) e += It[t] ?? 500;
			h.push(e);
		},
		write$: () => ee(x())
	};
	function C(e) {
		let t = ie[e];
		if (t) return t();
		let n = a.get(e);
		if (n) return w(n);
		let i = ne(e);
		i === void 0 ? r.push(`Unknown function or variable "${e}"`) : h.push(i);
	}
	function w(e) {
		for (let t of e) switch (t.kind) {
			case "int":
			case "str":
				h.push(t.value);
				break;
			case "quote":
				h.push({ fn: t.name });
				break;
			case "block":
				h.push({ fn: t.body });
				break;
			case "call": C(t.name);
		}
	}
	let ae = () => {
		let e = ot(t, o);
		r.push(...e.warnings), p = e.preamble;
		let i = new Map(e.entries.map((e) => [e.key.toLowerCase(), e])), a = [], u = /* @__PURE__ */ new Set(), d = (e) => {
			let t = e.key.toLowerCase();
			u.has(t) || (u.add(t), a.push(e));
		};
		for (let e of n) {
			if (e === "*") continue;
			let t = i.get(e.toLowerCase());
			t ? d(t) : r.push(`Warning--I didn't find a database entry for "${e}"`);
		}
		n.includes("*") && e.entries.forEach(d);
		let m = /* @__PURE__ */ new Map();
		for (let e of a) {
			let t = e.fields.get("crossref")?.toLowerCase();
			t && i.has(t) && m.set(t, (m.get(t) ?? 0) + 1);
		}
		for (let [e, t] of m) t >= 2 && d(i.get(e));
		f = a.map((e) => {
			let t = /* @__PURE__ */ new Map();
			for (let n of s) e.fields.has(n) && t.set(n, e.fields.get(n));
			let n = e.fields.get("crossref")?.toLowerCase(), a = n ? i.get(n) : void 0;
			if (a) {
				for (let e of s) !t.has(e) && a.fields.has(e) && t.set(e, a.fields.get(e));
				u.has(n) || t.delete("crossref");
			} else n && (r.push(`Warning--crossref "${n}" not found`), t.delete("crossref"));
			return {
				key: e.key,
				type: e.type,
				fields: t,
				ints: new Map(c.map((e) => [e, 0])),
				strs: new Map(l.map((e) => [e, ""]))
			};
		});
	};
	for (let e of i) switch (e.cmd) {
		case "entry":
			s = [...e.fields, "crossref"], c = e.ints, l = [...e.strs, "sort.key$"];
			break;
		case "integers":
			for (let t of e.names) u.set(t, 0);
			break;
		case "strings":
			for (let t of e.names) d.set(t, "");
			break;
		case "macro":
			o.set(e.name, e.value);
			break;
		case "function":
			a.set(e.name, e.body);
			break;
		case "read":
			ae();
			break;
		case "execute":
			m = null, C(e.name);
			break;
		case "iterate":
			for (let t of f) m = t, C(e.name);
			m = null;
			break;
		case "reverse":
			for (let t of [...f].reverse()) m = t, C(e.name);
			m = null;
			break;
		case "sort": f = f.map((e, t) => ({
			e,
			i: t
		})).sort((e, t) => {
			let n = e.e.strs.get("sort.key$") ?? "", r = t.e.strs.get("sort.key$") ?? "";
			return n < r ? -1 : n > r ? 1 : e.i - t.i;
		}).map(({ e }) => e);
	}
	return _.length && v(), {
		bbl: g.map((e) => e + "\n").join(""),
		warnings: r
	};
}
//#endregion
//#region src/latex/ast/to-latex.ts
var Rt = /^[A-Za-z@]+$/;
function L(e) {
	let t = "";
	return e.forEach((n, r) => {
		switch (n.kind) {
			case "text":
				t += n.value;
				break;
			case "space":
				t += " ";
				break;
			case "parbreak":
				t += "\n\n";
				break;
			case "comment": break;
			case "special":
				t += n.char;
				break;
			case "verb":
				t += `\\verb${n.star ? "*" : ""}|${n.value}|`;
				break;
			case "verbatim":
				t += `\\begin{${n.env}}${n.value}\\end{${n.env}}`;
				break;
			case "group":
				t += `{${L(n.children)}}`;
				break;
			case "math":
				t += n.delimiter === "\\(" ? `\\(${n.source}\\)` : n.delimiter === "\\[" ? `\\[${n.source}\\]` : `${n.delimiter}${n.source}${n.delimiter}`;
				break;
			case "environment":
				t += `\\begin{${n.name}}${zt(n.args)}${L(n.children)}\\end{${n.name}}`;
				break;
			case "command": {
				t += `\\${n.name}${n.star ? "*" : ""}${zt(n.args)}`;
				let i = e[r + 1];
				n.args.length === 0 && Rt.test(n.name) && i?.kind === "text" && /^[A-Za-z@]/.test(i.value) && (t += " ");
			}
		}
	}), t;
}
function zt(e) {
	return e.map((e) => e.optional ? `[${L(e.children)}]` : `{${L(e.children)}}`).join("");
}
function R(e) {
	return e.map((e) => {
		switch (e.kind) {
			case "text": return e.value;
			case "special": return e.char;
			case "space":
			case "parbreak": return " ";
			case "group": return R(e.children);
			case "command": return `\\${e.name}`;
			default: return "";
		}
	}).join("");
}
//#endregion
//#region src/render/natbib.ts
var Bt = {
	chicago: [
		"(",
		")",
		";",
		"a",
		",",
		","
	],
	named: [
		"[",
		"]",
		";",
		"a",
		",",
		","
	],
	agu: [
		"[",
		"]",
		";",
		"a",
		",",
		",~"
	],
	copernicus: [
		"(",
		")",
		";",
		"a",
		",",
		","
	],
	egu: [
		"(",
		")",
		";",
		"a",
		",",
		","
	],
	egs: [
		"(",
		")",
		";",
		"a",
		",",
		","
	],
	agsm: [
		"(",
		")",
		",",
		"a",
		"",
		","
	],
	kluwer: [
		"(",
		")",
		",",
		"a",
		"",
		","
	],
	dcu: [
		"(",
		")",
		";",
		"a",
		";",
		","
	],
	aa: [
		"(",
		")",
		";",
		"a",
		"",
		","
	],
	pass: [
		"(",
		")",
		";",
		"a",
		",",
		","
	],
	anngeo: [
		"(",
		")",
		";",
		"a",
		",",
		","
	],
	nlinproc: [
		"(",
		")",
		";",
		"a",
		",",
		","
	],
	plain: [
		"[",
		"]",
		",",
		"n",
		"",
		","
	],
	alpha: [
		"[",
		"]",
		",",
		"n",
		"",
		","
	],
	abbrv: [
		"[",
		"]",
		",",
		"n",
		"",
		","
	],
	unsrt: [
		"[",
		"]",
		",",
		"n",
		"",
		","
	],
	plainnat: [
		"[",
		"]",
		",",
		"a",
		",",
		","
	],
	abbrvnat: [
		"[",
		"]",
		",",
		"a",
		",",
		","
	],
	unsrtnat: [
		"[",
		"]",
		",",
		"a",
		",",
		","
	]
};
function Vt(e, t) {
	let n = {
		open: "(",
		close: ")",
		sep: ";",
		numbers: !1,
		aysep: ",",
		yrsep: ","
	}, r = !0, i = new Set(e), a = {
		numbers: () => {
			n.numbers = !0, a.square(), a.comma();
		},
		authoryear: () => {
			n.numbers = !1, a.round(), a.semicolon(), r = !0;
		},
		round: () => {
			[n.open, n.close] = ["(", ")"], r = !1;
		},
		square: () => {
			[n.open, n.close] = ["[", "]"], r = !1;
		},
		angle: () => {
			[n.open, n.close] = ["$<$", "$>$"], r = !1;
		},
		curly: () => {
			[n.open, n.close] = ["\\{", "\\}"], r = !1;
		},
		comma: () => {
			n.sep = ",", r = !1;
		},
		semicolon: () => {
			n.sep = ";", r = !1;
		},
		colon: () => a.semicolon()
	};
	for (let e of Object.keys(a)) i.has(e) && a[e]();
	let o = t !== void 0 && r ? Bt[t] : void 0;
	return o && ([n.open, n.close, n.sep] = o, n.numbers = o[3] === "n", [n.aysep, n.yrsep] = [o[4], o[5]]), n;
}
function Ht(e, t, n) {
	let r = () => ({
		key: t,
		number: n,
		short: e ?? String(n),
		year: "",
		long: e ?? String(n),
		numeric: !0,
		text: e ?? String(n)
	});
	if (e === void 0) return r();
	let i = 0, a = -1, o = -1;
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (n === "{") i++;
		else if (n === "}") i--;
		else if (i === 0 && n === "(" && a === -1) a = t;
		else if (i === 0 && n === ")" && a !== -1) {
			o = t;
			break;
		}
	}
	if (a === -1 || o === -1) return r();
	let s = e.slice(0, a), c = e.slice(o + 1);
	return {
		key: t,
		number: n,
		short: s,
		year: e.slice(a + 1, o),
		long: c || s,
		numeric: !1,
		text: e
	};
}
var Ut = "\\textbf{?}", Wt = "\\textbf{(author?)}", Gt = "\\textbf{(year?)}";
function Kt(e) {
	let t = /^(.*)\{\\natexlab\{([^{}]*)\}\}$/.exec(e);
	return t ? {
		base: t[1],
		suffix: t[2]
	} : {
		base: e,
		suffix: null
	};
}
function qt(e) {
	return e.replace(/[A-Za-z]/, (e) => e.toUpperCase());
}
function Jt(e, t, n, r) {
	let i = [], a = e.keys.map((e) => {
		let n = t.get(e.toLowerCase());
		return n || i.push(e), n;
	}), [o, s] = e.notes.length >= 2 ? [e.notes[0], e.notes[1]] : ["", e.notes[0] ?? ""], c = (e) => `${o ? `${o} ` : ""}${e}${s ? `, ${s}` : ""}`, l = (e) => ({
		latex: e,
		undefinedKeys: i
	});
	if (n === "classic") return l(`[${c(a.map((e) => e ? e.text : Ut).join(", "))}]`);
	let u = `${r.sep} `, d = e.command.toLowerCase(), f = e.command.startsWith("C"), p = (t, n) => {
		if (t.numeric) return Wt;
		let r = e.star || d === "citefullauthor" ? t.long : t.short;
		return f && n ? qt(r) : r;
	}, m = (e) => e.numeric ? Gt : e.year, { open: h, close: g } = r;
	if (r.numbers) {
		let e = (e) => e.numeric ? e.short : String(e.number), t = a.map((t) => t ? e(t) : Ut).join(u);
		switch (d) {
			case "citenum": return l(t);
			case "citealp": return l(c(t));
			case "citet":
			case "citealt": return l(a.map((t, n) => {
				if (!t) return Ut;
				let r = n === a.length - 1 && s ? `${e(t)}, ${s}` : e(t);
				return d === "citet" ? `${p(t, n === 0)} ${h}${r}${g}` : `${p(t, n === 0)} ${r}`;
			}).join(u));
		}
		if (d === "citep" || d === "cite") return l(`${h}${c(t)}${g}`);
	}
	let _ = [];
	for (let e of a) {
		let t = _.at(-1);
		if (!e || !t || e.numeric || t.label.short !== e.short) {
			_.push(e ? {
				label: e,
				years: m(e)
			} : null);
			continue;
		}
		let n = Kt(t.label.year), i = Kt(e.year);
		t.years += n.base === i.base && n.suffix !== null && i.suffix !== null ? `,${i.suffix}` : `${r.yrsep} ${e.year}`, t.label = {
			...t.label,
			year: e.year
		};
	}
	let v = (e) => _.map((t, n) => t ? e(t, n) : Ut).join(u), ee = (e, t) => `${p(e.label, t === 0)}${r.aysep} ${e.years}`;
	switch (d) {
		case "citeauthor":
		case "citefullauthor": return l(v((e, t) => p(e.label, t === 0)));
		case "citeyear": return l(v((e) => e.years));
		case "citeyearpar": return l(`${h}${c(v((e) => e.years))}${g}`);
		case "citep": return l(`${h}${c(v(ee))}${g}`);
		case "citealp": return l(c(v(ee)));
		case "citealt": return l(c(v((e, t) => `${p(e.label, t === 0)} ${e.years}`)));
		default: {
			let e = _.length - 1;
			return l(v((t, n) => {
				let r = t.years;
				return n === 0 && o && (r = `${o} ${r}`), n === e && s && (r = `${r}, ${s}`), `${p(t.label, n === 0)} ${h}${r}${g}`;
			}));
		}
	}
}
//#endregion
//#region src/render/bibliography.ts
function Yt(e) {
	return R(e.args.filter((e) => !e.optional).at(-1)?.children ?? []).split(",").map((e) => e.trim()).filter(Boolean);
}
function Xt(e, t) {
	for (let n of e) if (t(n), n.kind === "command") for (let e of n.args) Xt(e.children, t);
	else if (n.kind === "group" || n.kind === "environment") {
		if (n.kind === "environment") for (let e of n.args) Xt(e.children, t);
		Xt(n.children, t);
	}
}
function Zt(e) {
	return e.style ? E(e.style.args.find((e) => !e.optional)?.children ?? []).trim() : void 0;
}
function Qt(e) {
	let t = {
		keys: [],
		environments: []
	}, n = /* @__PURE__ */ new Set();
	return Xt(e, (e) => {
		if (e.kind === "environment" && e.name === "thebibliography" && t.environments.push(e), e.kind === "command") {
			if (g.has(e.name) || e.name === "nocite") for (let r of Yt(e)) n.has(r.toLowerCase()) || (n.add(r.toLowerCase()), t.keys.push(r));
			else e.name === "bibliographystyle" ? t.style ??= e : e.name === "bibliography" && (t.bibliography ??= e);
		}
	}), t;
}
function $t(e) {
	return Me(e, "natbib");
}
function en(e) {
	let t = e.search(/\\begin\{thebibliography\}\{[^}]*\}/);
	if (t === -1) return "";
	let n = /^\\begin\{thebibliography\}\{[^}]*\}/.exec(e.slice(t))[0], r = e.slice(t + n.length), i = r.search(/\\bibitem\b/), a = i === -1 ? r.replace(/^[\s\S]*?(?=\\end\{thebibliography\})/, "") : r.slice(i);
	return (n + "\n" + a).replace(/\\penalty0 ?/g, "");
}
function tn(e, t) {
	let n = 0;
	for (let r of e.children) {
		if (r.kind !== "command" || r.name !== "bibitem") continue;
		n++;
		let e = r.args.find((e) => e.optional), i = R(r.args.find((e) => !e.optional)?.children ?? []).trim(), a = e ? L(e.children) : void 0;
		t.has(i.toLowerCase()) || t.set(i.toLowerCase(), Ht(a, i, n));
	}
}
function nn(e) {
	return e.bibliography ? E(e.bibliography.args.find((e) => !e.optional)?.children ?? []).split(",").map((e) => e.trim().replace(/\.bib$/, "")).filter(Boolean) : [];
}
function rn(e, t, n, r) {
	let i = e.toLowerCase(), a = nn(t);
	for (let [o, s] of Object.entries(n)) {
		let n = lt(s), c = n.readable.has(i), l = n.written.get(i);
		if (c || l !== void 0) {
			if (!t.bibliography) return {
				message: `Citation "${e}" is in ${o}.bib, but the document has no \\bibliography. Add \\bibliographystyle{plainnat} and \\bibliography{${o}} where the references should appear.`,
				fixes: r === void 0 ? void 0 : [{
					title: `Add \\bibliography{${o}}`,
					edits: [{
						range: {
							start: r,
							end: r
						},
						text: `${t.style ? "" : "\\bibliographystyle{plainnat}\n"}\\bibliography{${o}}\n`
					}]
				}]
			};
			if (!a.includes(o)) {
				let n = t.bibliography.args.find((e) => !e.optional);
				return {
					message: `Citation "${e}" is in ${o}.bib, which \\bibliography{${a.join(",")}} doesn’t list. Use \\bibliography{${[...a, o].join(",")}}.`,
					fixes: [{
						title: `Add ${o} to \\bibliography`,
						edits: [{
							range: {
								start: n.range.start + 1,
								end: n.range.end - 1
							},
							text: [...a, o].join(",")
						}]
					}]
				};
			}
			if (!c) {
				let { warnings: t } = ot(s), n = s.slice(0, l).split("\n").length, r = t.find((e) => {
					let t = /\(line (\d+)\)/.exec(e);
					return t && Number(t[1]) >= n;
				}) ?? t[0];
				return { message: `Citation "${e}" is in ${o}.bib, but BibTeX could not read that entry${r ? `: ${r}` : ""}.` };
			}
		}
	}
	return { message: `Citation "${e}" is undefined: it is not in any .bib file in the references library.` };
}
var an = "plainnat";
function on(e, t) {
	let n = /* @__PURE__ */ new Map(), r = [], i = (e, t, n, i = "warning") => r.push({
		range: e.range,
		code: t,
		message: n,
		severity: i,
		source: "ref"
	}), a, o = e.bibliography;
	if (o) {
		let r = t.bstStyles ?? {}, s = Zt(e) ?? "";
		e.style ? r[s] || i(e.style, "ref/unknown-bibliography-style", `The bibliography style "${s}" is not available; ${an} is used. Available: ${Object.keys(r).join(", ") || "none"}.`) : i(o, "ref/missing-bibliography-style", `\\bibliography needs a \\bibliographystyle; ${an} is used.`), r[s] || (s = an);
		let c = E(o.args.find((e) => !e.optional)?.children ?? []).split(",").map((e) => e.trim().replace(/\.bib$/, "")).filter(Boolean), l = t.bibFiles ?? {}, u = [];
		for (let e of c) l[e] === void 0 ? i(o, "ref/missing-bib-file", `${e}.bib is not in the references library: import it, or fix the name.`) : u.push(l[e]);
		let d = u.join("\n");
		if (r[s]) {
			let { bbl: t, warnings: c } = Lt({
				bst: r[s],
				bib: d,
				citations: e.keys
			});
			for (let e of c) /didn't find a database entry/.test(e) || i(o, "ref/bibtex", `BibTeX: ${e}`, "info");
			let l = T(en(t)).root.children.find((e) => e.kind === "environment" && e.name === "thebibliography");
			l && (a = l, tn(l, n));
		}
	}
	for (let t of e.environments) tn(t, n);
	return {
		environment: a,
		labels: n,
		diagnostics: r,
		explain: (n) => rn(n, e, t.bibFiles ?? {}, t.endOfDocument)
	};
}
//#endregion
//#region src/latex/math/mathml.ts
var z = (e, t = {}, n = []) => ({
	tag: e,
	attrs: t,
	children: n
}), B = (e, t = {}) => z("mi", t, [e]), V = (e, t = {}) => z("mo", t, [e]), sn = /* @__PURE__ */ new Set([
	"(",
	"[",
	"{",
	"⟨",
	"⌊",
	"⌈"
]), cn = /* @__PURE__ */ new Set([
	")",
	"]",
	"}",
	"⟩",
	"⌋",
	"⌉"
]);
function ln(e) {
	return sn.has(e) ? V(e, {
		form: "prefix",
		stretchy: "false"
	}) : cn.has(e) ? V(e, {
		form: "postfix",
		stretchy: "false"
	}) : V(e);
}
var un = "⁡";
function dn(e) {
	let t = [];
	for (let n of e) n.kind !== "space" && n.kind !== "comment" && n.kind !== "parbreak" && (n.kind === "text" ? [...n.value].forEach((e, r) => t.push({
		kind: "char",
		c: e,
		range: {
			start: n.range.start + r,
			end: n.range.start + r + 1
		}
	})) : t.push({
		kind: "node",
		node: n
	}));
	return t;
}
function H(e) {
	return e.map((e) => {
		switch (e.kind) {
			case "text": return e.value;
			case "space": return " ";
			case "special": return e.char === "~" ? "\xA0" : e.char;
			case "group": return H(e.children);
			case "command": return e.args.length ? e.args.filter((e) => !e.optional).map((e) => H(e.children)).join("") : fn[e.name] ?? "";
			case "math": return e.source;
			default: return "";
		}
	}).join("");
}
var fn = {
	"%": "%",
	$: "$",
	"&": "&",
	"#": "#",
	_: "_",
	"{": "{",
	"}": "}",
	" ": " "
}, pn = class {
	diagnostics = [];
	labels = [];
	nonumber = !1;
	tag;
	warn(e, t) {
		this.diagnostics.push({
			range: e,
			severity: "warning",
			code: "math/unsupported-command",
			message: t,
			source: "syntax"
		});
	}
	list(e) {
		return this.tokens(dn(e));
	}
	tokens(e) {
		let t = {
			toks: e,
			i: 0
		};
		return this.sequence(t, !1);
	}
	sequence(e, t) {
		let n = [];
		for (; e.i < e.toks.length;) {
			let r = e.toks[e.i];
			if (r.kind === "node" && r.node.kind === "command") {
				let i = r.node.name;
				if (i === "right" && t) return n;
				if (i === "displaystyle" || i === "textstyle") return e.i++, n.push(z("mstyle", { displaystyle: String(i === "displaystyle") }, this.sequence(e, t))), n;
			}
			let i = r.kind === "node" && r.node.kind === "special" && (r.node.char === "^" || r.node.char === "_") ? { el: z("mrow") } : this.atom(e);
			i && n.push(...this.scripts(e, i));
		}
		return n;
	}
	scripts(e, t) {
		let n, r, i = 0;
		for (;;) {
			let a = e.toks[e.i];
			if (a?.kind === "char" && a.c === "'") i++, e.i++;
			else if (a?.kind === "node" && a.node.kind === "special" && (a.node.char === "^" || a.node.char === "_")) {
				e.i++;
				let t = this.argument(e);
				a.node.char === "^" ? r = t : n = t;
			} else if (a?.kind === "node" && a.node.kind === "command" && (a.node.name === "limits" || a.node.name === "nolimits")) e.i++, t.el.attrs.movablelimits = "false", t.limits = a.node.name === "limits";
			else break;
		}
		if (i) {
			let e = V([
				"′",
				"″",
				"‴",
				"⁗"
			][Math.min(i, 4) - 1]);
			r = r ? z("mrow", {}, [e, r]) : e;
		}
		let a = t.el;
		if (n || r) {
			let [e, i, o, s] = t.limits ? [
				"munder",
				"munderover",
				"munder",
				"mover"
			] : [
				"msub",
				"msubsup",
				"msub",
				"msup"
			], c = t.limits ? { class: "limits" } : {};
			a = n && r ? z(i, c, [
				a,
				n,
				r
			]) : n ? z(t.limits ? o : e, c, [a, n]) : z(s, c, [a, r]);
		}
		return t.apply ? [a, V(un)] : [a];
	}
	argument(e) {
		let t = this.argumentNodes(e);
		return U(this.list(t));
	}
	argumentNodes(e) {
		let t = e.toks[e.i++];
		return t ? t.kind === "char" ? [{
			kind: "text",
			value: t.c,
			range: t.range
		}] : t.node.kind === "group" ? t.node.children : [t.node] : [];
	}
	arg(e, t, n) {
		return t.args.filter((e) => !e.optional)[n]?.children ?? this.argumentNodes(e);
	}
	atom(e) {
		let t = e.toks[e.i++];
		if (t.kind === "char") return this.char(e, t);
		let n = t.node;
		switch (n.kind) {
			case "group": return { el: yn(this.list(n.children)) };
			case "special": return n.char === "~" ? { el: z("mspace", { width: "0.3333em" }) } : null;
			case "command": return this.command(e, n);
			case "environment": return { el: this.environment(n) };
			case "math": return { el: yn(this.list(n.children)) };
			default: return null;
		}
	}
	char(e, t) {
		let n = t.c;
		if (/\d/.test(n)) {
			let t = n;
			for (;;) {
				let n = e.toks[e.i], r = e.toks[e.i + 1];
				if (n?.kind === "char" && /\d/.test(n.c)) t += n.c;
				else if (n?.kind === "char" && n.c === "." && r?.kind === "char" && /\d/.test(r.c)) t += ".";
				else break;
				e.i++;
			}
			return { el: z("mn", {}, [t]) };
		}
		return b[n] === void 0 ? { el: B(n) } : { el: ln(b[n]) };
	}
	command(e, t) {
		let n = t.name, r = t.nameRange ?? t.range, i = t.args.filter((e) => !e.optional), a = mn[n] ?? +!!w[n];
		if (i.length > a) {
			let n = i.slice(a).map((e) => ({
				kind: "node",
				node: {
					kind: "group",
					children: e.children,
					range: e.range
				}
			}));
			e.toks.splice(e.i, 0, ...n), t = {
				...t,
				args: t.args.filter((e) => e.optional || !i.slice(a).includes(e))
			};
		}
		switch (n) {
			case "label": return this.labels.push({
				key: H(this.arg(e, t, 0)).trim(),
				range: t.range
			}), null;
			case "nonumber":
			case "notag": return this.nonumber = !0, null;
			case "tag":
			case "tag*": return this.tag = H(this.arg(e, t, 0)).trim(), null;
		}
		if (x[n] !== void 0) {
			let [e, t] = x[n];
			return { el: B(e, t ? { mathvariant: "normal" } : {}) };
		}
		if (te[n] !== void 0) return { el: ln(te[n]) };
		if (b[`\\${n}`] !== void 0) return { el: ln(b[`\\${n}`]) };
		if (ne[n] !== void 0) {
			let [e, t] = ne[n];
			return {
				el: V(e),
				limits: t
			};
		}
		if (re.has(n)) return {
			el: B(n),
			apply: !0
		};
		if (S[n] !== void 0) return {
			el: B(S[n]),
			limits: !0
		};
		if (ie[n] !== void 0) return { el: z("mspace", { width: ie[n] }) };
		if (C[n.replace(/[lrm]$/, "")] !== void 0) {
			let t = C[n.replace(/[lrm]$/, "")];
			return { el: V(this.delimiter(e), {
				minsize: t,
				maxsize: t
			}) };
		}
		if (w[n] !== void 0) {
			let [r, i, a] = w[n], o = U(this.list(this.arg(e, t, 0))), s = V(r, i ? { stretchy: "true" } : {});
			return a ? { el: z("munder", { accentunder: "true" }, [o, s]) } : { el: z("mover", { accent: "true" }, [o, s]) };
		}
		switch (n) {
			case "bmod": return { el: V("mod", {
				lspace: "0.2778em",
				rspace: "0.2778em"
			}) };
			case "frac":
			case "dfrac":
			case "tfrac":
			case "cfrac": {
				let r = z("mfrac", {}, [U(this.list(this.arg(e, t, 0))), U(this.list(this.arg(e, t, 1)))]);
				return { el: n === "dfrac" || n === "cfrac" ? z("mstyle", { displaystyle: "true" }, [r]) : n === "tfrac" ? z("mstyle", { displaystyle: "false" }, [r]) : r };
			}
			case "binom":
			case "dbinom":
			case "tbinom": return { el: z("mrow", {}, [
				V("("),
				z("mfrac", { linethickness: "0" }, [U(this.list(this.arg(e, t, 0))), U(this.list(this.arg(e, t, 1)))]),
				V(")")
			]) };
			case "sqrt": {
				let n = t.args.find((e) => e.optional), r = U(this.list(this.arg(e, t, 0)));
				return { el: n ? z("mroot", {}, [r, U(this.list(n.children))]) : z("msqrt", {}, r.tag === "mrow" ? r.children : [r]) };
			}
			case "left": return { el: this.fenced(e) };
			case "middle": return { el: V(this.delimiter(e), { stretchy: "true" }) };
			case "right": return { el: V(this.delimiter(e)) };
			case "text":
			case "textrm":
			case "textnormal":
			case "textit":
			case "textbf":
			case "textsf":
			case "texttt":
			case "mbox":
			case "hbox": return { el: z("mtext", {}, [H(this.arg(e, t, 0)).replace(/ /g, "\xA0")]) };
			case "operatorname": return {
				el: B(H(this.arg(e, t, 0)).trim()),
				apply: !0
			};
			case "mathrm":
			case "mathup": return { el: yn(this.upright(this.arg(e, t, 0))) };
			case "mathbf":
			case "mathit":
			case "mathbb":
			case "mathcal":
			case "mathscr":
			case "mathfrak":
			case "mathsf":
			case "mathtt":
			case "boldsymbol":
			case "bm": return { el: yn(this.list(this.arg(e, t, 0)).map((e) => vn(e, gn[n]))) };
			case "overset":
			case "stackrel":
			case "underset": {
				let r = U(this.list(this.arg(e, t, 0))), i = U(this.list(this.arg(e, t, 1)));
				return { el: z(n === "underset" ? "munder" : "mover", {}, [i, r]) };
			}
			case "overbrace":
			case "underbrace": return {
				el: z(n === "overbrace" ? "mover" : "munder", {}, [U(this.list(this.arg(e, t, 0))), V(n === "overbrace" ? "⏞" : "⏟", { stretchy: "true" })]),
				limits: !0
			};
			case "not": {
				let t = this.atom(e)?.el.children[0];
				return typeof t == "string" ? { el: V(hn[t] ?? `${t}̸`) } : { el: V("/") };
			}
		}
		return this.warn(r, `\\${n} is not supported in math by the emulator.`), { el: z("merror", {}, [z("mtext", {}, [`\\${n}`])]) };
	}
	delimiter(e) {
		let t = e.toks[e.i++];
		return t ? t.kind === "char" ? t.c === "." ? "" : b[t.c] ?? t.c : t.node.kind === "command" ? te[t.node.name] ?? fn[t.node.name] ?? "" : "" : "";
	}
	fenced(e) {
		let t = this.delimiter(e), n = this.sequence(e, !0), r = "", i = e.toks[e.i];
		i?.kind === "node" && i.node.kind === "command" && i.node.name === "right" && (e.i++, r = this.delimiter(e));
		let a = (e) => V(e, {
			fence: "true",
			stretchy: "true"
		});
		return z("mrow", {}, [
			...t ? [a(t)] : [],
			...n,
			...r ? [a(r)] : []
		]);
	}
	upright(e) {
		let t = [];
		for (let n of this.list(e)) {
			let e = t.at(-1);
			_n(n) && e && typeof e != "string" && e.tag === "mi" && e.attrs.joinable ? e.children[0] += n.children[0] : _n(n) ? t.push(B(n.children[0], { joinable: "yes" })) : t.push(n);
		}
		for (let e of t) typeof e != "string" && e.attrs.joinable && (delete e.attrs.joinable, e.children[0].length === 1 && (e.attrs.mathvariant = "normal"));
		return t;
	}
	environment(e) {
		let t = e.children, n = e.args.find((e) => !e.optional)?.children;
		if (e.name === "array" && !n) {
			let e = t.findIndex((e) => e.kind !== "space" && e.kind !== "comment");
			t[e]?.kind === "group" && (n = t[e].children, t = t.slice(e + 1));
		}
		let r = xn(t);
		for (let e of r) this.labels.push(...e.labels), e.tag !== void 0 && (this.tag = e.tag);
		let i = e.name === "cases" ? ["left", "left"] : e.name === "array" && n ? [...H(n)].filter((e) => "lcr".includes(e)).map((e) => ({
			l: "left",
			c: "center",
			r: "right"
		})[e]) : [
			"aligned",
			"split",
			"alignedat"
		].includes(e.name) ? ["right", "left"] : null, a = {};
		if (i) {
			let e = Math.max(...r.map((e) => e.cells.length), 1);
			a.columnalign = Array.from({ length: e }, (e, t) => i[t % i.length]).join(" ");
		}
		[
			"aligned",
			"split",
			"alignedat",
			"gathered"
		].includes(e.name) && (a.displaystyle = "true");
		let o = z("mtable", a, r.map((e) => z("mtr", {}, e.cells.map((e) => z("mtd", {}, this.list(e)))))), s = ae[e.name];
		if (!s) return [
			"matrix",
			"smallmatrix",
			"array",
			"aligned",
			"split",
			"alignedat",
			"gathered"
		].includes(e.name) || this.warn(e.range, `The ${e.name} environment is not supported in math by the emulator.`), o;
		let [c, l] = s;
		return z("mrow", {}, [
			...c ? [V(c)] : [],
			o,
			...l ? [V(l)] : []
		]);
	}
}, mn = {
	frac: 2,
	dfrac: 2,
	tfrac: 2,
	cfrac: 2,
	binom: 2,
	dbinom: 2,
	tbinom: 2,
	sqrt: 1,
	overset: 2,
	underset: 2,
	stackrel: 2,
	overbrace: 1,
	underbrace: 1,
	text: 1,
	textrm: 1,
	textnormal: 1,
	textit: 1,
	textbf: 1,
	textsf: 1,
	texttt: 1,
	mbox: 1,
	hbox: 1,
	operatorname: 1,
	mathrm: 1,
	mathup: 1,
	mathbf: 1,
	mathit: 1,
	mathbb: 1,
	mathcal: 1,
	mathscr: 1,
	mathfrak: 1,
	mathsf: 1,
	mathtt: 1,
	boldsymbol: 1,
	bm: 1,
	label: 1,
	tag: 1,
	"tag*": 1
}, hn = {
	"=": "≠",
	"∈": "∉",
	"≤": "≰",
	"≥": "≱",
	"⊂": "⊄",
	"⊆": "⊈",
	"≡": "≢",
	"∼": "≁",
	"≈": "≉"
}, gn = {
	mathbf: "bold",
	mathit: "italic",
	mathbb: "double-struck",
	mathcal: "script",
	mathscr: "script",
	mathfrak: "fraktur",
	mathsf: "sans-serif",
	mathtt: "monospace",
	boldsymbol: "bold-italic",
	bm: "bold-italic"
};
function _n(e) {
	return typeof e != "string" && e.tag === "mi" && typeof e.children[0] == "string" && /^[A-Za-z]$/.test(e.children[0]);
}
function vn(e, t) {
	if (typeof e == "string") return e;
	if ((e.tag === "mi" || e.tag === "mn") && typeof e.children[0] == "string") {
		let n = [...e.children[0]].map((e) => ce(e, t)).join(""), r = { ...e.attrs };
		return delete r.mathvariant, z(e.tag, r, [n]);
	}
	return z(e.tag, e.attrs, e.children.map((e) => vn(e, t)));
}
function U(e) {
	return e.length === 1 && typeof e[0] != "string" ? e[0] : z("mrow", {}, e);
}
var yn = U;
function bn(e, { display: t }) {
	let n = new pn(), r = n.list(e), [i] = r;
	return r.length === 1 && typeof i != "string" && i.tag === "mo" && Object.keys(i.attrs).length === 0 && (r[0] = {
		...i,
		attrs: {
			lspace: "0",
			rspace: "0"
		}
	}), {
		math: z("math", t ? { displaystyle: "true" } : {}, r),
		diagnostics: n.diagnostics,
		labels: n.labels,
		nonumber: n.nonumber,
		tag: n.tag
	};
}
function xn(e) {
	let t = [], n = {
		cells: [[]],
		labels: [],
		numbered: !0
	}, r = (e) => e.cells.every((e) => e.every((e) => e.kind === "space" || e.kind === "comment" || e.kind === "parbreak"));
	for (let r of e) if (r.kind === "special" && r.char === "&") n.cells.push([]);
	else {
		if (r.kind === "command") {
			if (r.name === "\\" || r.name === "cr") {
				t.push(n), n = {
					cells: [[]],
					labels: [],
					numbered: !0
				};
				continue;
			}
			if (r.name === "label") {
				n.labels.push({
					key: H(r.args.find((e) => !e.optional)?.children ?? []).trim(),
					range: r.range
				});
				continue;
			}
			if (r.name === "nonumber" || r.name === "notag") {
				n.numbered = !1;
				continue;
			}
			if (r.name === "tag" || r.name === "tag*") {
				n.numbered = !1, n.tag = H(r.args.find((e) => !e.optional)?.children ?? []).trim();
				continue;
			}
		}
		n.cells.at(-1).push(r);
	}
	return (!r(n) || t.length === 0) && t.push(n), t;
}
//#endregion
//#region src/render/lengths.ts
var Sn = {
	pt: 72 / 72.27,
	bp: 1,
	in: 72,
	cm: 72 / 2.54,
	mm: 72 / 25.4,
	pc: 864 / 72.27,
	dd: 1238 / 1157 * 72 / 72.27,
	cc: 12.792133216944668,
	sp: 72 / 72.27 / 65536
}, Cn = /* @__PURE__ */ new Set([
	"textwidth",
	"linewidth",
	"columnwidth",
	"hsize"
]);
function wn(e, t) {
	let n = /^\s*([-+]?(?:\d+\.?\d*|\.\d+)?)\s*(?:([a-z]{2})|\\([a-z]+))\s*$/i.exec(e);
	if (!n) return null;
	let r = n[1] === "" || n[1] === "+" ? 1 : n[1] === "-" ? -1 : Number(n[1]);
	if (n[3] !== void 0) return Cn.has(n[3]) ? r * t.textwidth : null;
	if (n[1] === "") return null;
	let i = n[2].toLowerCase();
	return i === "em" ? r * t.em : i === "ex" ? r * t.ex : Sn[i] === void 0 ? null : r * Sn[i];
}
//#endregion
//#region src/render/tabular.ts
function Tn(e) {
	let t = [];
	for (let n of e) {
		if (n.kind === "text") for (let e of n.value) /\s/.test(e) || t.push({
			kind: "char",
			c: e
		});
		n.kind === "special" && t.push({
			kind: "char",
			c: n.char
		}), n.kind === "group" && t.push({
			kind: "group",
			nodes: n.children
		}), n.kind === "command" && t.push({
			kind: "char",
			c: `\\${n.name}`
		});
	}
	return t;
}
function En(e, t) {
	let n = [], r = [], i = Tn(e), a = () => {
		let e = n.at(-1);
		return e?.kind === "cell" ? e : null;
	}, o = !1, s = (e) => {
		let t = [];
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = e[n + 1], a = e[n + 2];
			if (r.kind === "char" && r.c === "*" && i?.kind === "group" && a?.kind === "group") {
				let e = Number(R(i.nodes).trim()) || 0;
				for (let n = 0; n < e; n++) t.push(...s(Tn(a.nodes)));
				n += 2;
			} else t.push(r);
		}
		return t;
	}, c = s(i);
	for (let e = 0; e < c.length; e++) {
		let i = c[e];
		if (i.kind === "group") continue;
		let s = i.c;
		if (s === "l" || s === "c" || s === "r") n.push({
			kind: "cell",
			align: s,
			padLeft: !o,
			padRight: !0
		}), o = !1;
		else if (s === "p" || s === "m" || s === "b") {
			let r = c[e + 1]?.kind === "group" ? c[e + 1].nodes : null, i = r ? wn(L(r), t) : null;
			r && e++, n.push({
				kind: "cell",
				align: "p",
				...i === null ? {} : { width: i },
				padLeft: !o,
				padRight: !0
			}), o = !1;
		} else if (s === "|") n.at(-1)?.kind === "rule" && n.push({ kind: "gap" }), n.push({ kind: "rule" });
		else if (s === "@" || s === "!") {
			let t = c[e + 1]?.kind === "group" ? c[e + 1].nodes : [];
			if (c[e + 1]?.kind === "group" && e++, s === "@") {
				let e = a();
				e && (e.padRight = !1), o = !0;
			}
			R(t).trim() && n.push({
				kind: "sep",
				nodes: t
			});
		} else s === ">" || s === "<" ? (r.push(`${s}{…}`), c[e + 1]?.kind === "group" && e++) : r.push(s);
	}
	return {
		columns: n,
		problems: r
	};
}
var Dn = /* @__PURE__ */ new Set([
	"hline",
	"toprule",
	"midrule",
	"bottomrule"
]), On = (e) => e.every((e) => e.kind === "space" || e.kind === "comment" || e.kind === "parbreak");
function kn(e) {
	let t = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(e);
	return t ? [Number(t[1]), Number(t[2] ?? t[1])] : null;
}
function An(e, t = {
	textwidth: 0,
	em: 0,
	ex: 0
}) {
	let n = [], r = [{
		nodes: [],
		span: 1
	}], i = () => r.length > 1 || !On(r[0].nodes), a = () => {
		i() && n.push({
			kind: "cells",
			cells: r
		}), r = [{
			nodes: [],
			span: 1
		}];
	};
	for (let o = 0; o < e.length; o++) {
		let s = e[o];
		if (s.kind === "special" && s.char === "&") r.push({
			nodes: [],
			span: 1
		});
		else {
			if (s.kind === "command") {
				if (s.name === "\\" || s.name === "tabularnewline" || s.name === "cr") {
					a();
					continue;
				}
				if (!i() && Dn.has(s.name)) {
					n.push({
						kind: "rule",
						rule: s.name
					});
					continue;
				}
				if (!i() && (s.name === "cline" || s.name === "cmidrule")) {
					let t = "", r = R(jn(s));
					if (s.name === "cmidrule") {
						let n = o + 1;
						for (; e[n]?.kind === "space";) n++;
						let i = e[n];
						if (i?.kind === "text" && /^\([lr{}0-9a-z.]*\)$/.test(i.value.trim())) for (t = i.value, n++; e[n]?.kind === "space";) n++;
						let a = e[n];
						!r && a?.kind === "group" && (r = R(a.children), o = n);
					}
					let i = kn(r);
					i && n.push({
						kind: "partial",
						rule: s.name,
						from: i[0],
						to: i[1],
						trimLeft: /l/.test(t),
						trimRight: /r/.test(t)
					});
					continue;
				}
				if (s.name === "multicolumn" && On(r.at(-1).nodes)) {
					let e = s.args.filter((e) => !e.optional), n = r.at(-1);
					n.span = Math.max(1, Number(R(e[0]?.children ?? []).trim()) || 1), n.columns = En(e[1]?.children ?? [], t).columns, n.nodes = e[2]?.children ?? [];
					continue;
				}
			}
			r.at(-1).nodes.push(s);
		}
	}
	return a(), n;
}
function jn(e) {
	return e.args.filter((e) => !e.optional).at(-1)?.children ?? [];
}
//#endregion
//#region src/latex/keyval.ts
function Mn(e) {
	let t = [], n = 0, r = "";
	for (let i of e) i === "{" && n++, i === "}" && n--, i === "," && n === 0 ? (t.push(r), r = "") : r += i;
	return t.push(r), t.map((e) => e.trim()).filter((e) => e !== "").map((e) => {
		let t = e.indexOf("=");
		if (t < 0) return [e, null];
		let n = e.slice(t + 1).trim();
		return [e.slice(0, t).trim(), /^\{.*\}$/.test(n) ? n.slice(1, -1) : n];
	});
}
//#endregion
//#region src/render/graphics.ts
var Nn = {
	width: 72,
	height: 54
}, Pn = /* @__PURE__ */ new Set([
	"trim",
	"clip",
	"viewport",
	"page",
	"bb",
	"bbllx",
	"bblly",
	"bburx",
	"bbury",
	"hiresbb",
	"origin",
	"pagebox",
	"interpolate"
]);
function Fn(e, t, n) {
	let r = [], i = !1, a = e.some(([e]) => e === "keepaspectratio"), o = { ...t };
	for (let [t, i] of e) {
		if (t !== "natwidth" && t !== "natheight") continue;
		let e = i === null ? null : wn(i, n);
		e === null ? r.push(`${t}=${i ?? ""}`) : o[t === "natwidth" ? "width" : "height"] = e;
	}
	let s = o.width !== void 0 && o.height !== void 0, c = s ? {
		width: o.width,
		height: o.height
	} : { ...Nn }, l = 0, u = {}, d = () => {
		let { width: e, height: t, scale: n } = u;
		if (n !== void 0 && (c = {
			width: c.width * n,
			height: c.height * n
		}), e !== void 0 && t !== void 0) {
			if (a && s) {
				let n = Math.min(e / c.width, t / c.height);
				c = {
					width: c.width * n,
					height: c.height * n
				};
			} else c = {
				width: e,
				height: t
			};
		} else e === void 0 ? t !== void 0 && (c = {
			width: c.width * t / c.height,
			height: t
		}) : c = {
			width: e,
			height: c.height * e / c.width
		};
		u = {};
	};
	for (let [t, a] of e) {
		let e = a === null ? t : `${t}=${a}`;
		if (t === "width" || t === "height" || t === "totalheight") {
			let i = a === null ? null : wn(a, n);
			i === null ? r.push(e) : u[t === "width" ? "width" : "height"] = i;
		} else if (t === "scale") {
			let t = Number(a);
			a === null || !Number.isFinite(t) ? r.push(e) : u.scale = t;
		} else if (t === "angle") {
			let t = Number(a), n = (t % 360 + 360) % 360;
			if (a === null || !Number.isFinite(t) || n % 90 != 0) {
				r.push(e);
				continue;
			}
			d(), l = (l + n) % 360, n % 180 != 0 && (c = {
				width: c.height,
				height: c.width
			});
		} else t === "draft" ? i = a !== "false" : t === "final" ? i = !1 : t !== "keepaspectratio" && t !== "natwidth" && t !== "natheight" && r.push(Pn.has(t) ? t : e);
	}
	return d(), {
		width: c.width,
		height: c.height,
		rotate: l,
		draft: i,
		problems: r
	};
}
//#endregion
//#region src/images/resolve.ts
var In = [
	".pdf",
	".png",
	".jpg",
	".mps",
	".jpeg",
	".jbig2",
	".jb2",
	".PDF",
	".PNG",
	".JPG",
	".JPEG",
	".JBIG2",
	".JB2"
];
function Ln(e, t, n = []) {
	let r = new Set(t), i = e.trim().replace(/^(\.\/)+/, ""), a = ["", ...n.map((e) => e.replace(/^(\.\/)+/, "").replace(/([^/])$/, "$1/"))], o = In.some((e) => i.endsWith(e)) ? [""] : In;
	for (let e of o) for (let t of a) {
		let n = t + i + e;
		if (r.has(n)) return n;
	}
	return null;
}
//#endregion
//#region src/images/header.ts
var Rn = [
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
];
function zn(e) {
	return Rn.every((t, n) => e[n] === t) ? Un(e) : e[0] === 255 && e[1] === 216 ? Wn(e) : Hn(e, 0, 5) === "%PDF-" ? Gn(e) : null;
}
function Bn(e) {
	return e.type === "pdf" ? e.widthBp !== void 0 && e.heightBp !== void 0 ? {
		width: e.widthBp,
		height: e.heightBp
	} : null : {
		width: e.widthPx * 72 / (e.dpiX ?? 72),
		height: e.heightPx * 72 / (e.dpiY ?? 72)
	};
}
var Vn = (e) => new DataView(e.buffer, e.byteOffset, e.byteLength);
function Hn(e, t, n) {
	return String.fromCharCode(...e.subarray(t, n));
}
function Un(e) {
	if (e.length < 33 || Hn(e, 12, 16) !== "IHDR") return null;
	let t = Vn(e), n = {
		type: "png",
		widthPx: t.getUint32(16),
		heightPx: t.getUint32(20)
	};
	for (let r = 8; r + 8 <= e.length;) {
		let i = t.getUint32(r), a = Hn(e, r + 4, r + 8);
		if (a === "IDAT" || a === "IEND") break;
		a === "pHYs" && r + 17 <= e.length && e[r + 16] === 1 && (n.dpiX = Math.round(t.getUint32(r + 8) * .0254), n.dpiY = Math.round(t.getUint32(r + 12) * .0254)), r += 12 + i;
	}
	return n;
}
function Wn(e) {
	let t = Vn(e), n, r;
	for (let i = 2; i + 4 <= e.length;) {
		if (e[i] !== 255) return null;
		let a = e[i + 1], o = t.getUint16(i + 2);
		if (a === 224 && Hn(e, i + 4, i + 9) === "JFIF\0") {
			let a = e[i + 11], o = a === 1 ? 1 : a === 2 ? 2.54 : 0;
			o && (n = Math.round(t.getUint16(i + 12) * o), r = Math.round(t.getUint16(i + 14) * o));
		}
		if (a >= 192 && a <= 207 && a !== 196 && a !== 200 && a !== 204) return i + 9 > e.length ? null : {
			type: "jpeg",
			widthPx: t.getUint16(i + 7),
			heightPx: t.getUint16(i + 5),
			...n === void 0 ? {} : {
				dpiX: n,
				dpiY: r
			}
		};
		i += 2 + o;
	}
	return null;
}
function Gn(e) {
	let t = Hn(e, 0, Math.min(e.length, 1 << 20)), n = (e) => {
		let n = RegExp(`/${e}\\s*\\[\\s*(-?[\\d.]+)\\s+(-?[\\d.]+)\\s+(-?[\\d.]+)\\s+(-?[\\d.]+)\\s*\\]`).exec(t);
		if (!n) return null;
		let [r, i, a, o] = n.slice(1).map(Number);
		return {
			widthBp: Math.abs(a - r),
			heightBp: Math.abs(o - i)
		};
	};
	return {
		type: "pdf",
		...n("CropBox") ?? n("MediaBox")
	};
}
//#endregion
//#region src/latex/listings/language-types.ts
var Kn = {
	c: "ansi",
	"c++": "iso",
	tex: "plain",
	fortran: "95"
}, qn = {
	ttfamily: "tt",
	rmfamily: "rm",
	sffamily: "sf"
}, Jn = {
	bfseries: "bf",
	mdseries: "md"
}, Yn = {
	itshape: "it",
	slshape: "sl",
	scshape: "sc",
	upshape: "up"
}, Xn = /* @__PURE__ */ new Set([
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
]);
function Zn(e) {
	let t = { unsupported: [] };
	for (let n of e.matchAll(/\\([A-Za-z]+)/g)) {
		let e = n[1];
		e in qn ? t.family = qn[e] : e in Jn ? t.series = Jn[e] : e in Yn ? t.shape = Yn[e] : Xn.has(e) ? t.size = e : e !== "normalfont" && t.unsupported.push(`\\${e}`);
	}
	return t;
}
function Qn(e) {
	let t = e.trim().replace(/^\{(.*)\}$/, "$1").trim(), n = /^(?:\[([^\]]*)\])?\s*(.+)$/.exec(t), r = n[2].trim().toLowerCase(), i = (n[1]?.trim() || Kn[r] || "").toLowerCase();
	return i ? `[${i}]${r}` : r;
}
var $n = {
	language: null,
	basicstyle: { unsupported: [] },
	keywordstyle: [{
		series: "bf",
		unsupported: []
	}],
	commentstyle: {
		shape: "it",
		unsupported: []
	},
	stringstyle: { unsupported: [] },
	identifierstyle: { unsupported: [] },
	directivestyle: null,
	numberstyle: { unsupported: [] },
	numbers: "none",
	numbersep: "10pt",
	stepnumber: 1,
	firstnumber: "auto",
	frame: "none",
	framesep: "3pt",
	framerule: ".4pt",
	columns: "fixed",
	align: "c",
	basewidth: .6,
	basewidthFlexible: .45,
	showstringspaces: !0,
	tabsize: 8,
	captionpos: "t",
	xleftmargin: "0pt",
	xrightmargin: "0pt",
	problems: []
}, W = (e) => e.trim().replace(/^\{([\s\S]*)\}$/, "$1"), er = /* @__PURE__ */ new Set([
	"none",
	"single",
	"lines",
	"topline",
	"bottomline",
	"leftline"
]), tr = /* @__PURE__ */ new Set([
	"fixed",
	"flexible",
	"fullflexible",
	"spaceflexible"
]);
function nr(e, t, n, r = 0) {
	let i = {
		...e,
		keywordstyle: [...e.keywordstyle],
		problems: r === 0 ? [] : e.problems
	}, a = (e) => i.problems.push(e), o = (e, t) => {
		let n = Zn(t);
		return n.unsupported.length && a(`${e}: ${n.unsupported.join(", ")}`), n;
	};
	for (let [e, s] of Mn(t)) {
		let t = s ?? "", c = () => a(`${e}=${t}`);
		switch (e) {
			case "language":
				i.language = Qn(t), i.languageName = W(t).trim();
				break;
			case "style": {
				let e = n.get(t.trim());
				e === void 0 || r > 8 ? c() : i = nr(i, e, n, r + 1);
				break;
			}
			case "basicstyle":
			case "commentstyle":
			case "stringstyle":
			case "identifierstyle":
			case "numberstyle":
				i[e] = o(e, t);
				break;
			case "directivestyle":
				i.directivestyle = o(e, t);
				break;
			case "keywordstyle": {
				let n = /^\s*\[(\d+)\]([\s\S]*)$/.exec(t), r = n ? Number(n[1]) : 1;
				i.keywordstyle[r - 1] = o(e, n ? n[2] : t);
				break;
			}
			case "numbers":
				t === "none" || t === "left" || t === "right" ? i.numbers = t : c();
				break;
			case "numbersep":
			case "framesep":
			case "framerule":
			case "xleftmargin":
			case "xrightmargin":
				i[e] = W(t);
				break;
			case "stepnumber":
			case "tabsize": {
				let n = Number(t);
				Number.isInteger(n) && n > 0 ? i[e] = n : c();
				break;
			}
			case "firstnumber": {
				let e = Number(t);
				t === "auto" ? i.firstnumber = "auto" : Number.isInteger(e) ? i.firstnumber = e : c();
				break;
			}
			case "frame":
				er.has(t) ? i.frame = t : c();
				break;
			case "columns": {
				let e = /^(?:\[([clr])\])?(\w+)$/.exec(t.trim());
				e && tr.has(e[2]) ? (i.columns = e[2], e[1] && (i.align = e[1])) : c();
				break;
			}
			case "flexiblecolumns":
				i.columns = t === "false" ? "fixed" : "flexible";
				break;
			case "basewidth": {
				let e = W(t).split(",").map((e) => /^\s*([\d.]+)em\s*$/.exec(e)?.[1]);
				e[0] === void 0 ? c() : (i.basewidth = Number(e[0]), i.basewidthFlexible = Number(e[1] ?? e[0]));
				break;
			}
			case "showstringspaces":
				i.showstringspaces = t !== "false";
				break;
			case "caption": {
				let e = t.trim(), n = /^\[[^\]]*\]\s*\{([\s\S]*)\}$/.exec(e);
				i.caption = n ? n[1] : W(e), i.title = void 0;
				break;
			}
			case "title":
				i.title = W(t), i.caption = void 0;
				break;
			case "label":
				i.label = W(t).trim();
				break;
			case "captionpos":
				t === "t" || t === "b" ? i.captionpos = t : c();
				break;
			case "float":
			case "floatplacement":
			case "name":
			case "extendedchars":
			case "inputencoding": break;
			default: a(e);
		}
	}
	return i;
}
var rr = /[A-Za-z@$_]/, ir = /[0-9]/, ar = /* @__PURE__ */ new Set([
	"b",
	"d",
	"bd",
	"m"
]);
function or(e, t) {
	let n = "";
	for (let r of e) n += r === "	" ? " ".repeat(t - n.length % t) : r;
	return n;
}
function sr(e, t, n) {
	let r = e.replace(/\r\n?/g, "\n"), i = r.split("\n");
	r.endsWith("\n") && i.pop();
	let a = (e) => t?.sensitive ? e : e.toLowerCase(), o = /* @__PURE__ */ new Map();
	t?.keywords.forEach((e, t) => e.forEach((e) => o.has(a(e)) || o.set(a(e), t + 1)));
	let s = /* @__PURE__ */ new Map();
	t?.texcs.forEach((e, t) => e.forEach((e) => s.has(e) || s.set(e, t + 1)));
	let c = new Set(t?.directives.map(a)), l = [...(t?.comments ?? []).map((e) => ({
		type: "comment",
		d: e
	})), ...(t?.strings ?? []).map((e) => ({
		type: "string",
		d: e
	}))].sort((e, t) => t.d.open.length - e.d.open.length), u = null;
	return i.map((e) => {
		let r = or(e, n.tabsize);
		u && (u.d.kind === "l" || u.type === "string" && ar.has(u.d.kind)) && (u = null);
		let i = [], d = (e, t) => {
			let r = i.at(-1);
			if (e === " ") {
				if (t === "string" && n.showstringspaces) {
					d("␣", t);
					return;
				}
				r?.kind === "space" ? r.text += e : i.push({
					kind: "space",
					text: e,
					style: "plain"
				});
				return;
			}
			let a = rr.test(e) || ir.test(e) && r?.kind === "letter" && r.style === t ? "letter" : "other";
			r && r.kind === a && r.style === t ? r.text += e : i.push({
				kind: a,
				text: e,
				style: t
			});
		}, f = (e, t) => {
			for (let n of e) d(n, t);
		}, p = (e) => {
			let t = e - 1;
			for (; t >= 0 && r[t] === " ";) t--;
			return t < 0 ? "" : r[t];
		}, m = 0;
		for (; m < r.length;) {
			let e = r[m];
			if (u) {
				let { d: t } = u, n = u.type;
				if (u.type === "string") {
					if ((t.kind === "b" || t.kind === "bd") && e === "\\") {
						f(r.slice(m, m + 2), n), m += 2;
						continue;
					}
					if (r.startsWith(t.close, m)) {
						let e = (t.kind === "d" || t.kind === "bd" || t.kind === "m") && r.startsWith(t.close, m + t.close.length), i = t.close.length * (e ? 2 : 1);
						f(r.slice(m, m + i), n), m += i, e || (u = null);
						continue;
					}
				} else if (t.kind !== "l") {
					if (t.kind === "n" && r.startsWith(t.open, m)) {
						u.depth++, f(t.open, n), m += t.open.length;
						continue;
					}
					if (r.startsWith(t.close, m)) {
						f(t.close, n), m += t.close.length, --u.depth === 0 && (u = null);
						continue;
					}
				}
				d(e, n), m++;
				continue;
			}
			if (t?.directiveChar === e && r.slice(0, m).trim() === "") {
				let t = /^[A-Za-z]+/.exec(r.slice(m + 1));
				if (t && c.has(a(t[0]))) {
					d(e, "directive"), f(t[0], "directive"), m += 1 + t[0].length;
					continue;
				}
			}
			let n = l.find(({ d: e }) => r.startsWith(e.open, m) && !(e.kind === "m" && /[A-Za-z0-9_)\].'"]/.test(p(m))));
			if (n) u = {
				type: n.type,
				d: n.d,
				depth: 1
			}, f(n.d.open, n.type), m += n.d.open.length;
			else if (e === "\\" && t?.texcs.length && /[A-Za-z@]/.test(r[m + 1] ?? "")) {
				let e = /^[A-Za-z@]+/.exec(r.slice(m + 1))[0], t = s.get(e);
				i.push({
					kind: "letter",
					text: `\\${e}`,
					style: t ? "texcs" : "identifier",
					...t ? { keywordClass: t } : {}
				}), m += 1 + e.length;
			} else d(e, rr.test(e) || ir.test(e) && i.at(-1)?.kind === "letter" ? "identifier" : "plain"), m++;
		}
		for (let e of i) if (e.kind === "letter" && e.style === "identifier" && !e.text.startsWith("\\")) {
			let t = o.get(a(e.text));
			t && (e.style = "keyword", e.keywordClass = t);
		}
		return i;
	});
}
//#endregion
//#region src/latex/listings/cm-metrics.ts
var G = {
	rm: {
		quad: 1,
		space: .3333,
		widths: [
			.2778,
			.2778,
			.5,
			.8333,
			.5,
			.8333,
			.7778,
			.2778,
			.3889,
			.3889,
			.5,
			.7778,
			.2778,
			.3333,
			.2778,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.2778,
			.2778,
			.2778,
			.7778,
			.4722,
			.4722,
			.7778,
			.75,
			.7083,
			.7222,
			.7639,
			.6806,
			.6528,
			.7847,
			.75,
			.3611,
			.5139,
			.7778,
			.625,
			.9167,
			.75,
			.7778,
			.6806,
			.7778,
			.7361,
			.5556,
			.7222,
			.75,
			.75,
			1.0278,
			.75,
			.75,
			.6111,
			.2778,
			.5,
			.2778,
			.5,
			.2778,
			.2778,
			.5,
			.5556,
			.4444,
			.5556,
			.4444,
			.3056,
			.5,
			.5556,
			.2778,
			.3056,
			.5278,
			.2778,
			.8333,
			.5556,
			.5,
			.5556,
			.5278,
			.3917,
			.3944,
			.3889,
			.5556,
			.5278,
			.7222,
			.5278,
			.5278,
			.4444,
			.5,
			1,
			.5,
			.5
		],
		heights: [
			.4306,
			.6944,
			.6944,
			.6944,
			.75,
			.75,
			.6944,
			.6944,
			.75,
			.75,
			.75,
			.5833,
			.1056,
			.4306,
			.1056,
			.75,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.4306,
			.4306,
			.5,
			.3669,
			.5,
			.6944,
			.6944,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.75,
			.6944,
			.75,
			.6944,
			.6679,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.6679,
			.6679,
			.6944,
			.6944,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.6151,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.6944,
			.6679
		],
		depths: [
			0,
			0,
			0,
			.1944,
			.0556,
			.0556,
			0,
			0,
			.25,
			.25,
			0,
			.0833,
			.1944,
			0,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			-.1331,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.25,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0
		]
	},
	bf: {
		quad: 1.15,
		space: .3833,
		widths: [
			.3194,
			.35,
			.6028,
			.9583,
			.575,
			.9583,
			.8944,
			.3194,
			.4472,
			.4472,
			.575,
			.8944,
			.3194,
			.3833,
			.3194,
			.575,
			.575,
			.575,
			.575,
			.575,
			.575,
			.575,
			.575,
			.575,
			.575,
			.575,
			.3194,
			.3194,
			.35,
			.8944,
			.5431,
			.5431,
			.8944,
			.8694,
			.8181,
			.8306,
			.8819,
			.7556,
			.7236,
			.9042,
			.9,
			.4361,
			.5944,
			.9014,
			.6917,
			1.0917,
			.9,
			.8639,
			.7861,
			.8639,
			.8625,
			.6389,
			.8,
			.8847,
			.8694,
			1.1889,
			.8694,
			.8694,
			.7028,
			.3194,
			.6028,
			.3194,
			.575,
			.3194,
			.3194,
			.559,
			.6389,
			.5111,
			.6389,
			.5271,
			.3514,
			.575,
			.6389,
			.3194,
			.3514,
			.6069,
			.3194,
			.9583,
			.6389,
			.575,
			.6389,
			.6069,
			.4736,
			.4536,
			.4472,
			.6389,
			.6069,
			.8306,
			.6069,
			.6069,
			.5111,
			.575,
			1.15,
			.575,
			.575
		],
		heights: [
			.4444,
			.6944,
			.6944,
			.6944,
			.75,
			.75,
			.6944,
			.6944,
			.75,
			.75,
			.75,
			.6333,
			.1556,
			.4444,
			.1556,
			.75,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.4444,
			.4444,
			.5,
			.3911,
			.5,
			.6944,
			.6944,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.75,
			.6944,
			.75,
			.6944,
			.6944,
			.6944,
			.4444,
			.6944,
			.4444,
			.6944,
			.4444,
			.6944,
			.4444,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.6349,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.6944,
			.6944
		],
		depths: [
			0,
			0,
			0,
			.1944,
			.0556,
			.0556,
			0,
			0,
			.25,
			.25,
			0,
			.1333,
			.1944,
			0,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			-.1089,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.25,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0
		]
	},
	it: {
		quad: 1.0222,
		space: .3578,
		widths: [
			.2556,
			.3067,
			.5144,
			.8178,
			.7691,
			.8178,
			.7667,
			.3067,
			.4089,
			.4089,
			.5111,
			.7667,
			.3067,
			.3578,
			.3067,
			.5111,
			.5111,
			.5111,
			.5111,
			.5111,
			.5111,
			.5111,
			.5111,
			.5111,
			.5111,
			.5111,
			.3067,
			.3067,
			.3067,
			.7667,
			.5111,
			.5111,
			.7667,
			.7433,
			.7039,
			.7156,
			.755,
			.6783,
			.6528,
			.7736,
			.7433,
			.3856,
			.525,
			.7689,
			.6272,
			.8967,
			.7433,
			.7667,
			.6783,
			.7667,
			.7294,
			.5622,
			.7156,
			.7433,
			.7433,
			.9989,
			.7433,
			.7433,
			.6133,
			.3067,
			.5144,
			.3067,
			.5111,
			.3067,
			.3067,
			.5111,
			.46,
			.46,
			.5111,
			.46,
			.3067,
			.46,
			.5111,
			.3067,
			.3067,
			.46,
			.2556,
			.8178,
			.5622,
			.5111,
			.5111,
			.46,
			.4217,
			.4089,
			.3322,
			.5367,
			.46,
			.6644,
			.4639,
			.4856,
			.4089,
			.5111,
			1.0222,
			.5111,
			.5111
		],
		heights: [
			.4306,
			.6944,
			.6944,
			.6944,
			.6944,
			.75,
			.6944,
			.6944,
			.75,
			.75,
			.75,
			.5617,
			.1056,
			.4306,
			.1056,
			.75,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.4306,
			.4306,
			.5,
			.3669,
			.5,
			.6944,
			.6944,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.75,
			.6944,
			.75,
			.6944,
			.6679,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.6554,
			.6554,
			.6944,
			.6944,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.6151,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.6944,
			.6679
		],
		depths: [
			0,
			0,
			0,
			.1944,
			0,
			.0556,
			0,
			0,
			.25,
			.25,
			0,
			.0567,
			.1944,
			0,
			0,
			.25,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			.1944,
			0,
			0,
			0,
			.1944,
			.1944,
			-.1331,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.25,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0
		]
	},
	sl: {
		quad: 1,
		space: .3333,
		widths: [
			.2778,
			.2778,
			.5,
			.8333,
			.5,
			.8333,
			.7778,
			.2778,
			.3889,
			.3889,
			.5,
			.7778,
			.2778,
			.3333,
			.2778,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.2778,
			.2778,
			.2778,
			.7778,
			.4722,
			.4722,
			.7778,
			.75,
			.7083,
			.7222,
			.7639,
			.6806,
			.6528,
			.7847,
			.75,
			.3611,
			.5139,
			.7778,
			.625,
			.9167,
			.75,
			.7778,
			.6806,
			.7778,
			.7361,
			.5556,
			.7222,
			.75,
			.75,
			1.0278,
			.75,
			.75,
			.6111,
			.2778,
			.5,
			.2778,
			.5,
			.2778,
			.2778,
			.5,
			.5556,
			.4444,
			.5556,
			.4444,
			.3056,
			.5,
			.5556,
			.2778,
			.3056,
			.5278,
			.2778,
			.8333,
			.5556,
			.5,
			.5556,
			.5278,
			.3917,
			.3944,
			.3889,
			.5556,
			.5278,
			.7222,
			.5278,
			.5278,
			.4444,
			.5,
			1,
			.5,
			.5
		],
		heights: [
			.4306,
			.6944,
			.6944,
			.6944,
			.75,
			.75,
			.6944,
			.6944,
			.75,
			.75,
			.75,
			.5833,
			.1056,
			.4306,
			.1056,
			.75,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.4306,
			.4306,
			.5,
			.3669,
			.5,
			.6944,
			.6944,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.75,
			.6944,
			.75,
			.6944,
			.6679,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.6679,
			.6679,
			.6944,
			.6944,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.6151,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.6944,
			.6679
		],
		depths: [
			0,
			0,
			0,
			.1944,
			.0556,
			.0556,
			0,
			0,
			.25,
			.25,
			0,
			.0833,
			.1944,
			0,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			-.1331,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.25,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0
		]
	},
	bfit: {
		quad: 1.1822,
		space: .4144,
		widths: [
			.2967,
			.3861,
			.6206,
			.9444,
			.8685,
			.9444,
			.8855,
			.3556,
			.4733,
			.4733,
			.5911,
			.8855,
			.3556,
			.4144,
			.3556,
			.5911,
			.5911,
			.5911,
			.5911,
			.5911,
			.5911,
			.5911,
			.5911,
			.5911,
			.5911,
			.5911,
			.3556,
			.3556,
			.3861,
			.8855,
			.5911,
			.5911,
			.8855,
			.8655,
			.8167,
			.8267,
			.8755,
			.7567,
			.7272,
			.8953,
			.8961,
			.4717,
			.6106,
			.895,
			.6978,
			1.0728,
			.8961,
			.855,
			.7872,
			.855,
			.8594,
			.65,
			.7961,
			.8808,
			.8655,
			1.16,
			.8655,
			.8655,
			.7089,
			.3561,
			.6206,
			.3561,
			.5911,
			.3556,
			.3556,
			.5911,
			.5322,
			.5322,
			.5911,
			.5322,
			.4,
			.5322,
			.5911,
			.3556,
			.3556,
			.5322,
			.2967,
			.9444,
			.65,
			.5911,
			.5911,
			.5322,
			.5017,
			.4869,
			.385,
			.6206,
			.5322,
			.7678,
			.5606,
			.5617,
			.4906,
			.5911,
			1.1822,
			.5911,
			.5911
		],
		heights: [
			.4444,
			.6944,
			.6944,
			.6944,
			.6944,
			.75,
			.6944,
			.6944,
			.75,
			.75,
			.75,
			.6033,
			.1472,
			.4444,
			.1472,
			.75,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.4444,
			.4444,
			.5,
			.3911,
			.5,
			.6944,
			.6944,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.6861,
			.75,
			.6944,
			.75,
			.6944,
			.6944,
			.6944,
			.4444,
			.6944,
			.4444,
			.6944,
			.4444,
			.6944,
			.4444,
			.6944,
			.6933,
			.6933,
			.6944,
			.6944,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.6349,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.6944,
			.6944
		],
		depths: [
			0,
			0,
			0,
			.1944,
			0,
			.0556,
			0,
			0,
			.25,
			.25,
			0,
			.1033,
			.1944,
			0,
			0,
			.25,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			.1944,
			0,
			0,
			0,
			.1944,
			.1944,
			-.1089,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.25,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0
		]
	},
	sf: {
		quad: 1,
		space: .3333,
		widths: [
			.2389,
			.3194,
			.5,
			.8333,
			.5,
			.8333,
			.7583,
			.2778,
			.3889,
			.3889,
			.5,
			.7778,
			.2778,
			.3333,
			.2778,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.2778,
			.2778,
			.3194,
			.7778,
			.4722,
			.4722,
			.6667,
			.6667,
			.6667,
			.6389,
			.7222,
			.5972,
			.5694,
			.6667,
			.7083,
			.2778,
			.4722,
			.6944,
			.5417,
			.875,
			.7083,
			.7361,
			.6389,
			.7361,
			.6458,
			.5556,
			.6806,
			.6875,
			.6667,
			.9444,
			.6667,
			.6667,
			.6111,
			.2889,
			.5,
			.2889,
			.5,
			.2778,
			.2778,
			.4806,
			.5167,
			.4444,
			.5167,
			.4444,
			.3056,
			.5,
			.5167,
			.2389,
			.2667,
			.4889,
			.2389,
			.7944,
			.5167,
			.5,
			.5167,
			.5167,
			.3417,
			.3833,
			.3611,
			.5167,
			.4611,
			.6833,
			.4611,
			.4611,
			.4347,
			.5,
			1,
			.5,
			.5
		],
		heights: [
			.4444,
			.6944,
			.6944,
			.6944,
			.75,
			.75,
			.6944,
			.6944,
			.75,
			.75,
			.75,
			.5833,
			.0833,
			.4444,
			.0833,
			.75,
			.6556,
			.6556,
			.6556,
			.6556,
			.6556,
			.6556,
			.6556,
			.6556,
			.6556,
			.6556,
			.4444,
			.4444,
			.5,
			.37,
			.5,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.6944,
			.75,
			.6944,
			.75,
			.6944,
			.6794,
			.6944,
			.4444,
			.6944,
			.4444,
			.6944,
			.4444,
			.6944,
			.4444,
			.6944,
			.6794,
			.6794,
			.6944,
			.6944,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.5714,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.4444,
			.6944,
			.6766
		],
		depths: [
			0,
			0,
			0,
			.1944,
			.0556,
			.0556,
			0,
			0,
			.25,
			.25,
			0,
			.0833,
			.125,
			0,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.125,
			.1944,
			-.13,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.125,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.25,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0
		]
	},
	tt: {
		quad: 1.05,
		space: .525,
		widths: [
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525,
			.525
		],
		heights: [
			.2194,
			.6111,
			.6111,
			.6111,
			.6944,
			.6944,
			.6111,
			.6111,
			.6944,
			.6944,
			.5208,
			.5306,
			.125,
			.5306,
			.125,
			.6944,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.4306,
			.4306,
			.5556,
			.4156,
			.5556,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.6944,
			.6944,
			.6944,
			.6111,
			0,
			.6111,
			.4306,
			.6111,
			.4306,
			.6111,
			.4306,
			.6111,
			.4306,
			.6111,
			.6111,
			.6111,
			.6111,
			.6111,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.5536,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.6944,
			.6944,
			.6944,
			.6111
		],
		depths: [
			.1111,
			0,
			0,
			0,
			.0833,
			.0833,
			0,
			0,
			.0833,
			.0833,
			0,
			-.0806,
			.1389,
			-.0806,
			0,
			.0833,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1389,
			-.0556,
			-.1955,
			-.0556,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1389,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.0833,
			.0833,
			.0833,
			0,
			.0951,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.2222,
			0,
			0,
			.2222,
			0,
			0,
			0,
			0,
			0,
			.2222,
			.2222,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.2222,
			0,
			.0833,
			.0833,
			.0833,
			0
		]
	},
	sc: {
		quad: 1.1055,
		space: .3778,
		widths: [
			.3194,
			.3194,
			.5528,
			.9028,
			.5528,
			.9028,
			.8444,
			.3194,
			.4361,
			.4361,
			.5528,
			.8444,
			.3194,
			.3778,
			.3194,
			.5528,
			.5528,
			.5528,
			.5528,
			.5528,
			.5528,
			.5528,
			.5528,
			.5528,
			.5528,
			.5528,
			.3194,
			.3194,
			.8444,
			.8444,
			.8444,
			.5236,
			.8444,
			.8139,
			.7708,
			.7861,
			.8292,
			.7417,
			.7125,
			.8514,
			.8139,
			.4056,
			.5667,
			.843,
			.6833,
			.9889,
			.8139,
			.8444,
			.7417,
			.8444,
			.8,
			.6111,
			.7861,
			.8139,
			.8139,
			1.1055,
			.8139,
			.8139,
			.6694,
			.3194,
			.5528,
			.3194,
			.5528,
			.3194,
			.3194,
			.6133,
			.58,
			.5911,
			.6244,
			.5578,
			.5356,
			.6411,
			.6133,
			.3022,
			.4244,
			.6356,
			.5133,
			.7467,
			.6133,
			.6356,
			.5578,
			.6356,
			.6022,
			.4578,
			.5911,
			.6133,
			.6133,
			.8356,
			.6133,
			.6133,
			.5022,
			.5528,
			1.1055,
			.5528,
			.5528
		],
		heights: [
			.4306,
			.6944,
			.6944,
			.6944,
			.75,
			.75,
			.6944,
			.6944,
			.75,
			.75,
			.75,
			.6,
			.1056,
			.4306,
			.1056,
			.75,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.6444,
			.4306,
			.4306,
			.5391,
			.3669,
			.5391,
			.6944,
			.6944,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.75,
			.6944,
			.75,
			.6944,
			.6679,
			.6944,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.5139,
			.4306,
			.4306,
			.6944,
			.6679
		],
		depths: [
			0,
			0,
			0,
			.1944,
			.0556,
			.0556,
			0,
			0,
			.25,
			.25,
			0,
			.1,
			.1944,
			0,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.0391,
			-.1331,
			.0391,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.25,
			0,
			.25,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1444,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0
		]
	},
	mi: {
		quad: 1,
		space: 0,
		widths: [
			.6514,
			.6225,
			.4663,
			.5914,
			.8281,
			.517,
			.3628,
			.6542,
			1,
			1,
			1,
			1,
			.2778,
			.2778,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.5,
			.2778,
			.2778,
			.7778,
			.5,
			.7778,
			.5,
			.5309,
			.75,
			.7585,
			.7147,
			.8279,
			.7382,
			.6431,
			.7862,
			.8313,
			.4396,
			.5545,
			.8493,
			.6806,
			.9701,
			.8035,
			.7628,
			.642,
			.7906,
			.7593,
			.6132,
			.5844,
			.6828,
			.5833,
			.9444,
			.8285,
			.5806,
			.6826,
			.3889,
			.3889,
			.3889,
			1,
			1,
			.4167,
			.5286,
			.4292,
			.4328,
			.5205,
			.4656,
			.4896,
			.477,
			.5762,
			.3445,
			.4118,
			.5206,
			.2984,
			.878,
			.6002,
			.4847,
			.5031,
			.4464,
			.4512,
			.4688,
			.3611,
			.5725,
			.4847,
			.7159,
			.5715,
			.4903,
			.4651,
			.3225,
			.384,
			.6365,
			.5
		],
		heights: [
			.6944,
			.4306,
			.4306,
			.6944,
			.4306,
			.4306,
			.4306,
			.4306,
			.3669,
			.3669,
			.3669,
			.3669,
			.4637,
			.4637,
			.4653,
			.4653,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.6444,
			.4306,
			.6444,
			.4306,
			.1056,
			.1056,
			.5391,
			.75,
			.5391,
			.4653,
			.6944,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.6833,
			.75,
			.6944,
			.6944,
			.3576,
			.3576,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.4306,
			.6944,
			.6595,
			.6595,
			.6944,
			.6944,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.6151,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.4306,
			.7144
		],
		depths: [
			.1944,
			0,
			0,
			0,
			0,
			.1944,
			.0972,
			.1944,
			-.1331,
			-.1331,
			-.1331,
			-.1331,
			-.0363,
			-.0363,
			-.0347,
			-.0347,
			0,
			0,
			0,
			.1944,
			.1944,
			.1944,
			0,
			.1944,
			0,
			.1944,
			0,
			.1944,
			.0391,
			.25,
			.0391,
			-.0347,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			-.1424,
			-.1424,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			0,
			0,
			.1944,
			0,
			0,
			0,
			0,
			0,
			.1944,
			.1944,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			.1944,
			0,
			0,
			.1944,
			.1944,
			0
		]
	}
};
//#endregion
//#region src/render/listings.ts
function cr(e, t) {
	let n = e.family ?? t?.family ?? "rm";
	if (n === "tt") return G.tt;
	if (n === "sf") return G.sf;
	let r = (e.series ?? t?.series) === "bf", i = e.shape ?? t?.shape;
	return r ? G[i === "it" || i === "sl" ? "bfit" : "bf"] : G[i === "it" ? "it" : i === "sl" ? "sl" : "rm"];
}
var lr = {
	"-": .7778,
	"*": .5,
	"<": .7778,
	">": .7778,
	"\\": .5,
	"{": .5,
	"}": .5,
	"|": .2778
};
function ur(e, t) {
	let n = 0;
	for (let r of e) {
		let e = r === "␣" ? 32 : r.charCodeAt(0);
		n += t !== G.tt && lr[r] !== void 0 ? lr[r] : e >= 32 && e <= 126 ? t.widths[e - 32] : .5;
	}
	return n;
}
var dr = {
	"\"": "”",
	"'": "’",
	"`": "‘",
	"-": "−",
	"*": "∗",
	"^": "ˆ",
	"~": "˜"
};
function fr(e) {
	return e.replace(/["'`\-*^~]/g, (e) => dr[e]);
}
var pr = {
	"'": "’",
	"`": "‘"
};
function mr(e, t) {
	let n = e.family ?? t?.family, r = [];
	return e.family && e.family !== t?.family && r.push(e.family), e.series === "bf" && n !== "tt" && r.push("bf"), e.shape && e.shape !== "up" && r.push(e.shape), e.size && r.push(`size-${e.size}`), r;
}
var hr = (e) => `${Number(e.toFixed(4)) || 0}em`;
function gr(e, t) {
	switch (e.style) {
		case "keyword":
		case "texcs": return t.keywordstyle[(e.keywordClass ?? 1) - 1] ?? t.keywordstyle[0];
		case "directive": return t.directivestyle ?? t.keywordstyle[0];
		case "comment": return t.commentstyle;
		case "string": return t.stringstyle;
		case "identifier": return t.identifierstyle;
		default: return { unsupported: [] };
	}
}
function _r(e, t) {
	return e === "␣" ? M("span", { class: "lst-vs" }) : t ? pr[e] ?? e : fr(e);
}
function vr(e, t, n, r) {
	let i = sr(e, n, {
		tabsize: t.tabsize,
		showstringspaces: t.showstringspaces
	});
	return {
		lines: i.map((e, n) => {
			let i = r + n, a = [];
			return t.numbers !== "none" && i % t.stepnumber === 0 && a.push(M("span", { class: [
				"lst-num",
				...t.numbers === "right" ? ["right"] : [],
				...mr(t.numberstyle)
			].join(" ") }, [String(i)])), a.push(...br(e, t)), M("p", { class: "lst-line" }, a);
		}),
		next: r + i.length
	};
}
function yr(e, t, n) {
	let [r = []] = sr(e.replace(/\n/g, " "), n, {
		tabsize: t.tabsize,
		showstringspaces: t.showstringspaces
	}), i = t.columns === "fixed" ? {
		...t,
		columns: "flexible"
	} : t;
	return M("span", { class: ["lstinline", ...mr(t.basicstyle)].join(" ") }, br(r, i));
}
function br(e, t) {
	let n = [], r = cr(t.basicstyle);
	if (t.columns === "fixed") {
		let i = t.basewidth * r.quad;
		for (let r of e) {
			let e = hr(r.text.length * i);
			if (r.kind === "space") {
				n.push(M("span", {
					class: "lst-sp",
					style: `width: ${e}`
				}));
				continue;
			}
			let a = gr(r, t), o = [...r.text], s = (a.family ?? t.basicstyle.family) === "tt", c = o.length, l = (c * i - ur(r.text, cr(a, t.basicstyle))) / (t.align === "c" ? c + 1 : c);
			n.push(M("span", {
				class: ["lst-u", ...mr(a, t.basicstyle)].join(" "),
				style: `width: ${e}`
			}, o.map((e, n) => {
				let r = n === 0 && t.align === "l" ? 0 : l;
				return M("span", Math.abs(r) < 5e-5 ? {} : { style: `margin-left: ${hr(r)}` }, [_r(e, s)]);
			})));
		}
		return n;
	}
	let i = t.basewidthFlexible * r.quad, a = 0, o = !0, s = !1, c = () => {
		a > 1e-9 && (t.columns !== "fullflexible" || o) && (n.push(M("span", {
			class: "lst-sp",
			style: `width: ${hr(a)}`
		})), a = 0);
	};
	for (let l of e) {
		if (l.kind === "space") {
			for (let e = 0; e < l.text.length; e++) !o && !s ? (c(), n.push(" "), a += i - r.space, s = !0) : a += i;
			continue;
		}
		c(), o = !1, s = !1;
		let e = gr(l, t), u = (e.family ?? t.basicstyle.family) === "tt", d = [...l.text];
		n.push(M("span", { class: ["lst-f", ...mr(e, t.basicstyle)].join(" ") }, d.some((e) => e === "␣") ? d.map((e) => _r(e, u)) : [d.map((e) => _r(e, u)).join("")])), a += d.length * i - ur(l.text, cr(e, t.basicstyle));
	}
	return n;
}
//#endregion
//#region src/latex/classes/elsarticle.ts
function xr(e) {
	let t = {
		mode: "preprint",
		size: 10,
		paper: "letterpaper",
		natbib: ["numbers"]
	};
	for (let n of e) n === "10pt" || n === "11pt" || n === "12pt" ? t.size = Number(n.slice(0, 2)) : n === "a4paper" || n === "letterpaper" || n === "a5paper" || n === "b5paper" || n === "legalpaper" || n === "executivepaper" ? t.paper = n : n === "authoryear" ? t.natbib = ["round", "authoryear"] : n === "number" || n === "numbers" ? t.natbib = ["numbers"] : n === "nonatbib" ? t.natbib = null : (n === "preprint" || n === "review" || n === "final" || n === "1p" || n === "3p" || n === "5p") && (t.mode = n);
	return t;
}
var Sr = ["∗", "∗∗"], Cr = ["⋆", "⋆⋆"], wr = (e) => {
	let t = "";
	for (let n = e; n > 0; n = Math.floor((n - 1) / 26)) t = String.fromCharCode(97 + (n - 1) % 26) + t;
	return t;
}, Tr = {
	organization: "org",
	or: "org",
	o: "org",
	addressline: "org",
	ad: "org",
	a: "org",
	city: "org",
	ci: "org",
	c: "org",
	postcode: "org",
	po: "org",
	p: "org",
	state: "org",
	st: "org",
	s: "org",
	country: "country",
	cy: "country"
};
function Er(e) {
	let t = [];
	for (let [n, r] of Mn(L(e))) {
		let e = Tr[n];
		e && r !== null && t.push(e === "country" ? r : `${r},`);
	}
	return T(t.join(" ")).root.children;
}
var Dr = (e) => e.args.find((e) => e.optional), Or = (e) => e.args.filter((e) => !e.optional), kr = (e) => R(e ?? []).split(",").map((e) => e.trim()).filter(Boolean);
function Ar(e) {
	let t = {
		title: [],
		authors: [],
		addresses: [],
		notes: [],
		emails: [],
		urls: []
	}, n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
	for (let t of e.children) {
		if (t.kind !== "command") continue;
		let e = kr(Dr(t)?.children)[0];
		(t.name === "address" || t.name === "affiliation") && e ? n.set(e, wr(n.size + 1)) : t.name === "cortext" && e ? r.set(e, r.size + 1) : t.name === "fntext" && e ? i.set(e, i.size + 1) : t.name === "tnotetext" && e && a.set(e, a.size + 1);
	}
	let o = (e) => {
		let t = [], n = null, o = [];
		for (let s of e) if (s.kind === "command" && s.name === "corref") {
			let e = r.get(R(Or(s)[0]?.children ?? []).trim());
			n = e ? Sr[e - 1] ?? "" : "";
		} else if (s.kind === "command" && s.name === "fnref") for (let e of kr(Or(s)[0]?.children)) t.push(String(i.get(e) ?? 1));
		else if (s.kind === "command" && s.name === "tnoteref") for (let e of kr(Or(s)[0]?.children)) {
			let n = a.get(e);
			n && t.push(Cr[n - 1] ?? "");
		}
		else o.push(s);
		return {
			kept: o,
			fn: t,
			cor: n
		};
	}, s = [], c = [];
	for (let l of e.children) {
		if (l.kind === "environment") {
			if (l.name === "abstract") t.abstract = l.children;
			else if (l.name === "keyword") {
				let e = [[]];
				for (let t of l.children) t.kind === "command" && t.name === "sep" ? e.push([]) : e.at(-1).push(t);
				t.keywords = e;
			}
			continue;
		}
		if (l.kind !== "command") continue;
		let e = Or(l)[0]?.children ?? [], u = kr(Dr(l)?.children)[0];
		switch (l.name) {
			case "title": {
				let { kept: n, fn: r } = o(e);
				t.title = r.length ? [...n, ...T(`\\textsuperscript{${r.join(",")}}`).root.children] : n;
				break;
			}
			case "author": {
				let { kept: r, fn: i, cor: a } = o(e), c = kr(Dr(l)?.children).map((e) => n.get(e) ?? "1");
				t.authors.push({
					name: r,
					marks: [
						...c,
						...i,
						...a ? [a] : []
					]
				}), s = r;
				break;
			}
			case "address":
				t.addresses.push({
					mark: u ? n.get(u) : null,
					text: e
				});
				break;
			case "affiliation":
				t.addresses.push({
					mark: u ? n.get(u) : null,
					text: Er(e)
				});
				break;
			case "ead": {
				let t = R(Dr(l)?.children ?? []).trim();
				c.push({
					tag: t === "url" ? "url" : "email",
					address: R(e).trim(),
					author: s
				});
				break;
			}
			case "cortext":
				u && t.notes.push({
					kind: "cortext",
					mark: Sr[r.get(u) - 1] ?? "",
					text: e
				});
				break;
			case "fntext":
				u && t.notes.push({
					kind: "fntext",
					mark: String(i.get(u)),
					text: e
				});
				break;
			case "tnotetext": u && t.notes.push({
				kind: "tnote",
				mark: Cr[a.get(u) - 1] ?? "",
				text: e
			});
		}
	}
	t.emails = c.filter((e) => e.tag === "email").map(({ address: e, author: t }) => ({
		address: e,
		author: t
	})), t.urls = c.filter((e) => e.tag === "url").map(({ address: e, author: t }) => ({
		address: e,
		author: t
	}));
	let l = {
		tnote: 0,
		cortext: 1,
		fntext: 2
	};
	return t.notes.sort((e, t) => l[e.kind] - l[t.kind]), t;
}
//#endregion
//#region src/latex/algorithmic/lines.ts
var jr = {
	If: ["if", "EndIf"],
	For: ["for", "EndFor"],
	ForAll: ["for", "EndFor"],
	While: ["while", "EndWhile"],
	Repeat: ["repeat", "Until"],
	Loop: ["loop", "EndLoop"],
	Procedure: ["procedure", "EndProcedure"],
	Function: ["function", "EndFunction"]
}, Mr = {
	EndIf: [["if", "else"], "If"],
	EndFor: [["for"], "For"],
	EndWhile: [["while"], "While"],
	Until: [["repeat"], "Repeat"],
	EndLoop: [["loop"], "Loop"],
	EndProcedure: [["procedure"], "Procedure"],
	EndFunction: [["function"], "Function"]
}, Nr = /* @__PURE__ */ new Set([
	"State",
	"Statex",
	"Require",
	"Ensure",
	"ElsIf",
	"Else",
	...Object.keys(jr),
	...Object.keys(Mr)
]), K = (e) => ({
	kind: "keyword",
	text: e
}), q = {
	kind: "text",
	text: " "
}, J = (e, t) => e.args.filter((e) => !e.optional)[t]?.children ?? [], Y = (e) => ({
	kind: "nodes",
	nodes: e
});
function Pr(e) {
	let t = e.length;
	for (; t > 0 && e[t - 1].kind === "space";) t--;
	return e.slice(0, t);
}
var Fr = (e) => e.every((e) => e.kind === "space" || e.kind === "comment" || e.kind === "parbreak");
function Ir(e, t) {
	let n = J(e, 1);
	return [
		K(t),
		q,
		{
			kind: "proc",
			nodes: J(e, 0)
		},
		...Fr(n) ? [] : [
			{
				kind: "text",
				text: "("
			},
			Y(n),
			{
				kind: "text",
				text: ")"
			}
		]
	];
}
function Lr(e) {
	switch (e.name) {
		case "While": return [
			K("while"),
			q,
			Y(J(e, 0)),
			q,
			K("do")
		];
		case "For": return [
			K("for"),
			q,
			Y(J(e, 0)),
			q,
			K("do")
		];
		case "ForAll": return [
			K("for all"),
			q,
			Y(J(e, 0)),
			q,
			K("do")
		];
		case "Loop": return [K("loop")];
		case "Repeat": return [K("repeat")];
		case "Until": return [
			K("until"),
			q,
			Y(J(e, 0))
		];
		case "If": return [
			K("if"),
			q,
			Y(J(e, 0)),
			q,
			K("then")
		];
		case "ElsIf": return [
			K("else"),
			q,
			K("if"),
			q,
			Y(J(e, 0)),
			q,
			K("then")
		];
		case "Else": return [K("else")];
		case "Procedure": return Ir(e, "procedure");
		case "Function": return Ir(e, "function");
		default: return e.name.startsWith("End") ? [
			K("end"),
			q,
			K(e.name.slice(3).toLowerCase())
		] : [];
	}
}
function Rr(e, { noend: t = !1 } = {}) {
	let n = e.args.find((e) => e.optional), r = Math.max(0, Number.parseInt(R(n?.children ?? []), 10) || 0), i = [], a = [], o = [], s = 0, c = 0, l = null, u = [], d = () => {
		if (!l) {
			if (Fr(u)) {
				u = [];
				return;
			}
			{
				let e = u.find((e) => e.kind !== "space" && e.kind !== "comment");
				a.push({
					range: e.range,
					message: "Text before the first \\State: start each line with \\State."
				}), l = {
					label: "none",
					number: null,
					line: s,
					depth: o.length,
					parts: [],
					comment: null,
					range: e.range
				}, i.push(l);
			}
		}
		let e = u.filter((e) => e.kind !== "comment" && e.kind !== "parbreak");
		u = [], !Fr(e) && (l.comment ? l.comment.push(...e) : l.parts.push(Y(Pr(e))));
	}, f = (e, t, n, a = "none") => {
		let o = null;
		n && (s++, c++, c === r && (c = 0, o = s)), l = {
			label: a,
			number: o,
			line: s,
			depth: t,
			parts: Lr(e),
			comment: null,
			range: e.range
		}, i.push(l);
	}, p = (e) => {
		let t = o.findLastIndex((t) => e.includes(t.block));
		if (t < 0) return !1;
		for (let e of o.splice(t + 1).reverse()) a.push(zr(e.opener));
		return o.pop(), !0;
	};
	for (let n of e.children) {
		if (n.kind !== "command" || !Nr.has(n.name) && n.name !== "Comment") {
			u.push(n);
			continue;
		}
		if (n.name === "Comment") {
			d();
			let e = l;
			e && (e.comment = [...e.comment ?? [], ...J(n, 0)]);
			continue;
		}
		d();
		let e = n.name;
		if (e === "State") f(n, o.length, !0);
		else if (e === "Statex") f(n, o.length, !1);
		else if (e === "Require" || e === "Ensure") f(n, o.length, !1, e === "Require" ? "require" : "ensure");
		else if (jr[e]) f(n, o.length, !0), o.push({
			block: jr[e][0],
			opener: n
		});
		else if (e === "ElsIf" || e === "Else") {
			let t = o.at(-1);
			t?.block === "if" ? (f(n, o.length - 1, !0), e === "Else" && (t.block = "else")) : (a.push({
				range: n.range,
				message: `\\${e} has no \\If to belong to${t?.block === "else" ? " (it follows \\Else)" : ""}.`
			}), f(n, o.length, !0));
		} else {
			let [r, i] = Mr[e];
			p(r) || a.push({
				range: n.range,
				message: `\\${e} has no \\${i} to close.`
			}), t && e !== "Until" ? l = null : f(n, o.length, !0);
		}
	}
	d();
	for (let e of o) a.push(zr(e.opener));
	return {
		lines: i,
		problems: a
	};
}
function zr(e) {
	let t = jr[e.name][1];
	return {
		range: e.range,
		message: `\\${e.name} is not closed: add \\${t}.`
	};
}
//#endregion
//#region src/render/extent.ts
var Br = {
	bf: "bf",
	it: "it",
	em: "it",
	sl: "sl",
	sc: "sc",
	tt: "tt",
	sf: "sf",
	rm: "rm",
	normalfont: "rm"
}, Vr = {
	"’": [.6944, 0],
	"‘": [.6944, 0],
	"“": [.6944, 0],
	"”": [.6944, 0],
	"–": [.4306, 0],
	"—": [.4306, 0],
	"←": [.3669, 0],
	"→": [.3669, 0],
	"≥": [.636, .136],
	"≤": [.636, .136],
	"≠": [.6944, .1944],
	"×": [.5833, .0833],
	"±": [.5833, .0833],
	"⋅": [.4444, 0],
	"∈": [.5391, .0391],
	"∞": [.4306, 0],
	"▷": [.4653, 0],
	"◁": [.4653, 0],
	"−": [.5833, .0833]
}, Hr = [.4306, 0], Ur = .15, Wr = .3629, Gr = .7, Kr = .4306;
function qr(e, t) {
	let n = e.charCodeAt(0), r = G[t] ?? G.rm;
	return n >= 33 && n <= 126 ? [r.heights[n - 32], r.depths[n - 32]] : /\s/.test(e) ? [0, 0] : Vr[e] ?? Hr;
}
function Jr(e, t, n) {
	for (let r of e) {
		let [e, i] = qr(r, t);
		n.height = Math.max(n.height, e), n.depth = Math.max(n.depth, i);
	}
}
function X(e, t, n, r) {
	for (let i of e) {
		if (typeof i == "string") {
			Jr(i, t, r);
			continue;
		}
		if (i.tag === "math") {
			X(i.children, "rm", !0, r);
			continue;
		}
		if (n) {
			if (i.tag === "mi") {
				let e = i.children.join("");
				Jr(e, [...e].length === 1 && i.attrs.mathvariant !== "normal" ? "mi" : "rm", r);
				continue;
			}
			if (i.tag === "msub" || i.tag === "msup" || i.tag === "msubsup") {
				let [e, ...n] = i.children;
				X([e], t, !0, r);
				let a = (e) => {
					let n = {
						height: 0,
						depth: 0
					};
					return X([e], t, !0, n), {
						height: n.height * Gr,
						depth: n.depth * Gr
					};
				}, o = i.tag === "msup" ? null : a(n[0]), s = i.tag === "msub" ? null : a(n.at(-1));
				if (o) {
					let e = Math.max(Ur, o.height - .8 * Kr);
					r.depth = Math.max(r.depth, o.depth + e), r.height = Math.max(r.height, o.height - e);
				}
				if (s) {
					let e = Math.max(Wr, s.depth + .25 * Kr);
					r.height = Math.max(r.height, s.height + e), r.depth = Math.max(r.depth, s.depth - e);
				}
				continue;
			}
			X(i.children, "rm", !0, r);
			continue;
		}
		let e = (i.attrs.class ?? "").split(" ").find((e) => e in Br);
		X(i.children, e ? Br[e] : t, !1, r);
	}
}
function Yr(e, t = "rm") {
	let n = {
		height: 0,
		depth: 0
	};
	return X(e, t, !1, n), n;
}
function Xr(e, t = "rm") {
	let n = G[t] ?? G.rm, r = 0;
	for (let t of e) {
		let e = t.charCodeAt(0);
		r += t === "\xA0" || t === " " ? n.space : e >= 33 && e <= 126 ? n.widths[e - 32] : .5;
	}
	return r;
}
//#endregion
//#region src/render/render-document.ts
var Zr = (e) => /H/.test(R(e.args.find((e) => e.optional)?.children ?? [])) ? " H" : "", Qr = (e) => `${Number(e.toFixed(4))}em`, $r = (e, t) => M("span", {
	class: t,
	style: `width: ${Qr(Xr(e, "bf"))}`
}, [e]), ei = {
	textbf: "bf",
	textit: "it",
	textsl: "sl",
	textsc: "sc",
	texttt: "tt",
	textrm: "rm",
	textsf: "sf",
	textup: "up",
	textmd: "md",
	textnormal: "normalfont"
}, ti = /* @__PURE__ */ new Set([
	"centering",
	"raggedright",
	"raggedleft"
]), ni = {
	bfseries: "bf",
	mdseries: "md",
	itshape: "it",
	slshape: "sl",
	upshape: "up",
	scshape: "sc",
	ttfamily: "tt",
	rmfamily: "rm",
	sffamily: "sf",
	normalfont: "normalfont",
	em: "em",
	centering: "centering",
	raggedright: "raggedright",
	raggedleft: "raggedleft",
	tiny: "size-tiny",
	scriptsize: "size-scriptsize",
	footnotesize: "size-footnotesize",
	small: "size-small",
	normalsize: "size-normalsize",
	large: "size-large",
	Large: "size-Large",
	LARGE: "size-LARGE",
	huge: "size-huge",
	Huge: "size-Huge"
}, ri = {
	"%": "%",
	$: "$",
	"&": "&",
	"#": "#",
	_: "_",
	"{": "{",
	"}": "}",
	" ": " ",
	",": " ",
	"-": "­",
	"/": "",
	"@": "",
	ldots: "…",
	dots: "…",
	textellipsis: "…",
	textbackslash: "\\",
	textasciicircum: "^",
	textasciitilde: "~",
	textendash: "–",
	textemdash: "—",
	textbullet: "•",
	textquoteleft: "‘",
	textquoteright: "’",
	textquotedblleft: "“",
	textquotedblright: "”",
	S: "§",
	P: "¶",
	dag: "†",
	ddag: "‡",
	copyright: "©",
	textregistered: "®",
	texttrademark: "™",
	pounds: "£",
	ss: "ß",
	ae: "æ",
	AE: "Æ",
	oe: "œ",
	OE: "Œ",
	o: "ø",
	O: "Ø",
	aa: "å",
	AA: "Å",
	l: "ł",
	L: "Ł",
	i: "ı",
	j: "ȷ"
}, ii = {
	section: {
		level: 1,
		tag: "h2"
	},
	subsection: {
		level: 2,
		tag: "h3"
	},
	subsubsection: {
		level: 3,
		tag: "h4"
	}
}, ai = /* @__PURE__ */ new Set(["paragraph", "subparagraph"]), oi = /* @__PURE__ */ new Set([
	...Object.keys(ii),
	...ai,
	"maketitle",
	"caption",
	"tableofcontents",
	"bibliography",
	"par",
	"newpage",
	"clearpage",
	"noindent"
]), si = /* @__PURE__ */ new Set([
	"documentclass",
	"usepackage",
	"title",
	"author",
	"date",
	"indent",
	"item",
	"thanks",
	"and",
	"bibliographystyle",
	"nocite",
	"bibitem"
]), ci = [
	"•",
	"–",
	"∗",
	"·"
], li = {
	itemize: "ul",
	enumerate: "ol",
	description: "ul"
}, ui = /* @__PURE__ */ new Set([
	"equation",
	"equation*",
	"displaymath",
	"math",
	"align",
	"align*",
	"gather",
	"gather*",
	"multline",
	"multline*"
]), di = 8;
function fi(e, t = {}) {
	let n = T(e), r = Ne(n.root), i = r.documentClass?.name === "elsarticle" ? xr(r.documentClass.options) : null, a = Ue(i ? {
		size: i.size,
		paper: i.paper
	} : He(r.documentClass?.options ?? [])), o = pi(i, n.root.children), s = Qt(r.body), c = n.root.children.find((e) => e.kind === "environment" && e.name === "document"), l = on(s, {
		...t,
		endOfDocument: c ? c.range.end - 14 : void 0
	}), u = Zt(s) ?? "";
	!o && s.style && /nat$|^elsarticle-(harv|num-names)$/.test(u) && c && l.diagnostics.push({
		range: s.style.range,
		severity: "info",
		code: "ref/natbib-style-without-natbib",
		message: `${u} is a natbib style: without \\usepackage{natbib}, citations and the bibliography show its full [Author(Year)] labels.`,
		source: "ref",
		fixes: [{
			title: "Add \\usepackage{natbib}",
			edits: [{
				range: {
					start: c.range.start,
					end: c.range.start
				},
				text: "\\usepackage{natbib}\n"
			}]
		}]
	});
	let d = Vt(o ?? [], Zt(s));
	[...l.labels.values()].some((e) => e.numeric) && (d.numbers = !0);
	let f = {
		bibliography: l,
		mode: o ? "natbib" : "classic",
		natbib: d
	}, p = t.today ?? /* @__PURE__ */ new Date(), m = {
		textwidth: Pe(a.textWidth),
		em: Pe(a.em),
		ex: Pe(a.em) * .430554
	}, h = new hi(r, p, f, {
		labels: /* @__PURE__ */ new Map(),
		toc: []
	});
	h.lengths = m, h.images = t.images ?? {}, h.lstLanguages = t.lstLanguages ?? {}, h.listingsPreamble(n.root.children);
	let g = Me(n.root.children, "algpseudocode")?.includes("noend") ?? !1;
	h.algNoend = g, h.elsarticle = i, h.renderBlocks(r.body, h.rootContext());
	let _ = new hi(r, p, f, {
		labels: h.labelsOut,
		toc: h.tocOut
	});
	_.lengths = m, _.images = t.images ?? {}, _.lstLanguages = t.lstLanguages ?? {}, _.listingsPreamble(n.root.children), _.algNoend = g, _.elsarticle = i;
	let v = _.renderBlocks(r.body, _.rootContext());
	return _.footnotes.length && v.push(M("section", { class: "footnotes" }, _.footnotes)), {
		tree: M("article", { class: i ? "latex-document elsarticle" : "latex-document" }, v),
		...i && (i.mode === "preprint" || i.mode === "review") ? { firstPageFooter: {
			left: `Preprint submitted to ${mi(n.root.children, "journal") || "Elsevier"}`,
			right: r.metadata.date ? E(r.metadata.date).replace(/\s+/g, " ").trim() : Ze(p)
		} } : {},
		structure: r,
		geometry: a,
		diagnostics: [
			...n.diagnostics,
			...r.diagnostics,
			...l.diagnostics,
			..._.diagnostics
		],
		renderDiagnostics: [...l.diagnostics, ..._.diagnostics],
		title: E(r.metadata.title ?? []).trim()
	};
}
function pi(e, t) {
	let n = $t(t);
	if (!e?.natbib) return n;
	let r = mi(t, "biboptions").split(",").map((e) => e.trim()).filter(Boolean);
	return [
		...e.natbib,
		...n ?? [],
		...r
	];
}
function mi(e, t) {
	for (let n of e) {
		if (n.kind === "environment" && n.name === "document") break;
		if (n.kind === "command" && n.name === t) return E(Z(n)?.children ?? []).replace(/\s+/g, " ").trim();
	}
	return "";
}
var hi = class {
	structure;
	today;
	citations;
	diagnostics = [];
	footnotes = [];
	aux;
	labelsOut = /* @__PURE__ */ new Map();
	tocOut = [];
	currentRef = "";
	counters = {
		section: 0,
		subsection: 0,
		subsubsection: 0,
		footnote: 0,
		equation: 0,
		table: 0,
		figure: 0,
		lstlisting: 0,
		algorithm: 0
	};
	float = null;
	algNoend = !1;
	lengths = {
		textwidth: 345,
		em: 10,
		ex: 4.3
	};
	images = {};
	elsarticle = null;
	lstLanguages = {};
	lst = $n;
	lstStyles = /* @__PURE__ */ new Map();
	lstNextLine = 1;
	constructor(e, t, n, r) {
		this.structure = e, this.today = t, this.citations = n, this.aux = r;
	}
	defineLabel(e, t) {
		this.labelsOut.has(e) ? this.warn(t, "ref/duplicate-label", `Label "${e}" is defined more than once; references use the first.`, "warning", "ref") : this.labelsOut.set(e, this.currentRef);
	}
	rootContext() {
		return {
			typewriter: !1,
			listDepth: {
				itemize: 0,
				enumerate: 0,
				total: 0
			}
		};
	}
	warn(e, t, n, r = "warning", i = "syntax", a) {
		let o = {
			range: e,
			code: t,
			message: n,
			severity: r,
			source: i
		};
		a && (o.fixes = a), this.diagnostics.push(o);
	}
	isBlock(e) {
		switch (e.kind) {
			case "parbreak":
			case "environment":
			case "verbatim": return !0;
			case "math": return e.display;
			case "command": return oi.has(e.name);
			case "group": return e.children.some((e) => this.isBlock(e));
			default: return !1;
		}
	}
	renderBlocks(e, t, n = "start") {
		let r = [], i = [], a = !1, o, s = () => {
			let e = Q(i);
			if (i = [], !e.length && !o) return;
			let t = o ? [o, ...e] : e, s = a || n === "heading" && !this.elsarticle || n === "block", c = o ? "runin" : s ? "noindent" : "";
			r.push(M("p", c ? { class: c } : {}, t)), a = !1, o = void 0, n = "par";
		};
		for (let c = 0; c < e.length; c++) {
			let l = e[c];
			if (l.kind === "command" && ni[l.name] !== void 0) {
				let a = ni[l.name], o = e.slice(c + 1);
				if (ti.has(l.name) && !Q(i).length) {
					i = [];
					let e = this.renderBlocks(o, t, n);
					e.length && r.push(M("div", { class: a }, e));
					break;
				}
				let u = o.findIndex((e) => this.isBlock(e)), d = u === -1 ? o : o.slice(0, u), f = u === -1 ? [] : o.slice(u), p = Q(this.renderInline(d, t));
				if (p.length && i.push(vi(a, p)), f.length) {
					let e = Q(i).length > 0;
					s();
					let o = this.renderBlocks(f, t, e ? "par" : n);
					r.push(M("div", { class: a === "em" ? "em" : a }, o));
				}
				break;
			}
			if (!this.isBlock(l)) {
				i.push(...this.renderInline([l], t));
				continue;
			}
			switch (l.kind) {
				case "parbreak":
					s(), n !== "heading" && (n = "par");
					continue;
				case "group":
					s(), r.push(...this.renderBlocks(l.children, t, n)), n = "block";
					continue;
				case "verbatim":
					s(), r.push(l.env === "lstlisting" ? this.renderListing(l, t) : M("pre", { class: "verbatim" }, [l.value])), n = "block";
					continue;
				case "math":
					s(), r.push(this.renderDisplay("displaymath", [{
						cells: [l.children],
						labels: [],
						numbered: !1
					}])), n = "block";
					continue;
				case "environment": {
					let e = Q(i).length === 0;
					s(), r.push(...this.renderEnvironment(l, t, e)), n = "block";
					continue;
				}
				case "command": break;
				default: continue;
			}
			let u = l;
			switch (u.name) {
				case "par":
					s();
					break;
				case "noindent":
					s(), a = !0;
					break;
				case "newpage":
				case "clearpage":
					s(), r.push(M("div", { class: "pagebreak" })), n = "par";
					break;
				case "maketitle":
					s(), r.push(this.renderTitle(u, t)), n = "par";
					break;
				case "caption":
					s(), r.push(this.renderCaption(u, t)), n = "block";
					break;
				case "tableofcontents":
					s(), r.push(...this.renderToc(u)), n = "block";
					break;
				case "bibliography": {
					s();
					let e = this.citations.bibliography.environment;
					if (e) {
						let n = this.diagnostics.length;
						r.push(...this.renderBibliography(e, t)), this.diagnostics.length = n;
					}
					n = "block";
					break;
				}
				default: if (ai.has(u.name)) for (s(), o = M("span", { class: "runin-heading" }, Q(this.renderArg(Z(u), t))); e[c + 1]?.kind === "space";) c++;
				else s(), r.push(this.renderSection(u, t)), n = "heading";
			}
		}
		return s(), r;
	}
	renderSection(e, t) {
		let { level: n, tag: r } = ii[e.name], i = Q(this.renderArg(Z(e), t));
		if (e.star) return M(r, { class: e.name }, i);
		n === 1 ? (this.counters.section++, this.counters.subsection = 0, this.counters.subsubsection = 0) : n === 2 ? (this.counters.subsection++, this.counters.subsubsection = 0) : this.counters.subsubsection++;
		let { section: a, subsection: o, subsubsection: s } = this.counters, c = [
			a,
			o,
			s
		].slice(0, n).join(".");
		return this.currentRef = c, this.tocOut.push({
			level: n,
			number: c,
			title: i
		}), M(r, { class: e.name }, [M("span", { class: "secnum" }, [this.elsarticle ? `${c}.` : c]), ...i]);
	}
	renderTitle(e, t) {
		let { title: n, author: r, date: i } = this.structure.metadata;
		n || this.warn(e.range, "syntax/no-title", "\\maketitle needs a \\title first.", "error");
		let a = [[]];
		for (let e of r ?? []) e.kind === "command" && e.name === "and" ? a.push([]) : a.at(-1).push(...this.renderInline([e], t));
		let o = i ? this.renderInline(i, t) : [Ze(this.today)];
		return M("header", { class: "maketitle" }, [
			M("div", { class: "title" }, Q(this.renderInline(n ?? [], t))),
			M("div", { class: "authors" }, a.map((e) => M("span", { class: "author" }, Q(e)))),
			M("div", { class: "date" }, Q(o))
		]);
	}
	renderEnvironment(e, t, n = !1) {
		let r = n ? `${e.name} vmode` : e.name;
		if (li[e.name]) return [this.renderList(e, t, r)];
		if (ui.has(e.name)) return [this.renderMathEnvironment(e)];
		let i = () => this.renderBlocks(e.children, t);
		switch (e.name) {
			case "document": return i();
			case "center":
			case "flushleft":
			case "flushright": return [M("div", { class: r }, i())];
			case "quote":
			case "quotation": return [M("blockquote", { class: r }, i())];
			case "thebibliography": return this.renderBibliography(e, t);
			case "tabular": return [this.renderTabular(e, t)];
			case "table":
			case "table*":
			case "figure":
			case "figure*": {
				let n = this.float;
				this.float = e.name.startsWith("table") ? "table" : "figure";
				let r = this.renderBlocks(e.children, t);
				return this.float = n, [M("div", { class: `float ${e.name.replace("*", "")}${Zr(e)}` }, r)];
			}
			case "algorithm": {
				let n = this.float;
				this.float = "algorithm";
				let r = this.renderBlocks(e.children, t);
				this.float = n;
				let i = (e) => e.attrs.class?.split(" ").includes("caption") ?? !1, a = r.filter(i), o = a[0]?.attrs.style;
				return o && delete a[0].attrs.style, [M("div", {
					class: `float algorithm${Zr(e)}${a.length ? "" : " nocaption"}`,
					...o ? { style: o } : {}
				}, [...a, ...r.filter((e) => !i(e))])];
			}
			case "algorithmic": return [this.renderAlgorithmic(e, t)];
			case "frontmatter": return this.elsarticle ? [this.renderFrontmatter(e, t)] : i();
			case "abstract": return [M("div", { class: "abstract" }, [M("div", { class: "abstract-title" }, ["Abstract"]), M("div", { class: "abstract-body" }, i())])];
			default: return [M("div", {
				class: "unknown-environment",
				"data-env": e.name
			}, i())];
		}
	}
	renderBibliography(e, t) {
		let { mode: n, natbib: r, bibliography: i } = this.citations, a = [];
		for (let t of e.children) t.kind === "command" && t.name === "bibitem" ? a.push({
			item: t,
			body: []
		}) : a.length && a.at(-1).body.push(t);
		let o = 0, s = a.map(({ item: e, body: a }) => {
			o++;
			let s = Yt(e)[0] ?? "", c = i.labels.get(s.toLowerCase()), l = n === "classic" ? c?.text ?? String(o) : r.numbers ? c?.numeric ? c.short : String(o) : null, u = this.renderBlocks(a, t, "block").map((e) => e.tag === "p" ? M("p", {}, e.children) : e);
			if (l !== null) {
				let e = M("span", { class: "item-label" }, [`[${l}]`]);
				u[0]?.tag === "p" ? u[0] = M("p", {}, [e, ...u[0].children]) : u.unshift(M("p", {}, [e]));
			}
			return M("li", {}, u);
		}), c = R(e.args.find((e) => !e.optional)?.children ?? []), l = n === "natbib" && !r.numbers ? "thebibliography vmode authoryear" : `thebibliography vmode labels-${Math.min(Math.max(c.trim().length, 1), 6)}`;
		return [M("h2", { class: "section" }, ["References"]), M("ul", { class: l }, s)];
	}
	renderCitation(e, t) {
		let { mode: n, natbib: r, bibliography: i } = this.citations, a = Jt({
			command: e.name,
			star: e.star,
			notes: e.args.filter((e) => e.optional).map((e) => L(e.children)),
			keys: Yt(e)
		}, i.labels, n, r);
		for (let t of a.undefinedKeys) {
			let { message: n, fixes: r } = i.explain(t);
			this.warn(e.range, "ref/undefined-citation", n, "warning", "ref"), r && (this.diagnostics[this.diagnostics.length - 1].fixes = r);
		}
		return this.renderInline(T(a.latex).root.children, t);
	}
	renderCaption(e, t) {
		let n = Q(this.renderArg(Z(e), t));
		if (!this.float) return this.warn(e.range, "syntax/caption-outside-float", "\\caption belongs inside a figure or table environment.", "error"), M("p", { class: "caption" }, n);
		let r = ++this.counters[this.float];
		if (this.currentRef = String(r), this.float === "algorithm") {
			let e = [
				$r(`Algorithm\u00a0${r}`, "caption-label bf"),
				" ",
				...n
			], { height: t, depth: i } = Yr(e);
			return M("p", {
				class: "caption alg-caption",
				style: `--cap-h: ${Qr(t)}; --cap-d: ${Qr(i)}`
			}, e);
		}
		return M("p", { class: "caption" }, [M("span", { class: "caption-label" }, [`${this.float === "table" ? "Table" : "Figure"}\u00a0${r}: `]), ...n]);
	}
	renderGraphic(e) {
		let t = Z(e), n = R(t?.children ?? []).trim(), r = e.args.find((e) => e.optional), i = Mn(r ? L(r.children) : ""), a = Ln(n, Object.keys(this.images), this.structure.graphicsPath), o = a === null ? void 0 : this.images[a], s = Fn(i, o ? Bn(o.info) : null, this.lengths), c = t?.range ?? e.range;
		s.problems.length && this.warn(e.range, "syntax/unsupported-graphics-option", `The emulator ignores these \\includegraphics options: ${s.problems.join(", ")}.`);
		let l = (e) => `${Number(e.toFixed(3))}pt`, u = (e, t) => `width: ${l(e)}; height: ${l(t)}`, d = (e) => M("span", {
			class: "graphic placeholder",
			style: u(s.width, s.height)
		}, [e]);
		if (!o || a === null) return this.warn(c, "ref/missing-image", `Image “${n}” is not in this document’s Images. Add it in the explorer (Images), or check the name.`, "error", "ref"), d(n);
		if (o.info.type === "pdf") return this.warn(c, "render/pdf-image", `Browsers can’t draw PDF figures, so “${a}” is shown as a box of its size. pdflatex includes it; for the preview, add a PNG of it.`, "info"), d(a);
		if (s.draft) return d(a);
		let f = s.rotate % 180 != 0, p = M("img", {
			class: "graphic",
			src: o.url,
			alt: a,
			style: f ? u(s.height, s.width) : u(s.width, s.height)
		});
		return s.rotate ? M("span", {
			class: `graphic-box rot-${s.rotate}`,
			style: u(s.width, s.height)
		}, [p]) : p;
	}
	renderFrontmatter(e, t) {
		let n = Ar(e), r = (e) => Q(this.renderInline(e, t)), i = (e) => e.length ? [M("sup", {}, [e.join(",")])] : [], a = [];
		n.authors.forEach((e, t) => {
			t && a.push(", "), a.push(M("span", { class: "author" }, [...r(e.name), ...i(e.marks)]));
		});
		let o = [M("div", { class: "els-title" }, r(n.title)), M("div", { class: "els-authors" }, a)];
		if (n.addresses.length && o.push(M("div", { class: "els-addresses" }, n.addresses.map((e) => M("p", {}, [...e.mark ? [M("sup", {}, [e.mark])] : [], ...r(e.text)])))), o.push(M("hr", { class: "els-rule" })), n.abstract && o.push(M("div", { class: "els-abstract" }, [M("p", { class: "els-abstract-title" }, ["Abstract"]), ...this.renderBlocks(n.abstract, t, "block")])), n.keywords) {
			let e = [];
			n.keywords.forEach((t, n) => {
				n && e.push(", "), e.push(...r(t));
			}), o.push(M("p", { class: "els-keywords" }, [
				M("span", { class: "it" }, ["Keywords:\xA0"]),
				" ",
				...e
			]));
		}
		o.push(M("hr", { class: "els-rule" }));
		let s = (e, t) => M("p", {}, [M("sup", { class: "footnote-mark" }, [e]), ...t]), c = (e, t) => {
			let n = [M("span", { class: "it" }, [e])];
			return t.forEach((e, t) => {
				t && n.push(", "), n.push(M("span", { class: "tt" }, [e.address]), " (", ...r(e.author), ")");
			}), M("p", { class: "els-email" }, n);
		}, l = [];
		for (let e of n.notes) e.kind !== "fntext" && l.push(s(e.mark, r(e.text)));
		n.emails.length && l.push(c(n.emails.length === 1 ? "Email address: " : "Email addresses: ", n.emails)), n.urls.length && l.push(c("URL: ", n.urls));
		for (let e of n.notes) e.kind === "fntext" && l.push(s(e.mark, r(e.text)));
		return this.footnotes.push(...l), this.counters.footnote = n.notes.filter((e) => e.kind === "fntext").length, M("header", { class: "els-frontmatter" }, o);
	}
	listingsPreamble(e) {
		for (let t of e) {
			if (t.kind === "environment" && t.name === "document") break;
			t.kind === "command" && this.listingsCommand(t);
		}
	}
	listingsCommand(e) {
		let t = e.args.filter((e) => !e.optional);
		e.name === "lstset" ? (this.lst = this.lstApply(this.lst, L(t[0]?.children ?? []), e.range), this.lst = {
			...this.lst,
			problems: []
		}) : e.name === "lstdefinestyle" && this.lstStyles.set(R(t[0]?.children ?? []).trim(), L(t[1]?.children ?? []));
	}
	lstApply(e, t, n) {
		let r = nr(e, t, this.lstStyles);
		return r.problems.length && this.warn(n, "syntax/unsupported-listings-option", `The emulator ignores these listings options: ${r.problems.join(", ")}.`), r;
	}
	lstLanguage(e, t) {
		if (e.language === null) return null;
		let n = this.lstLanguages[e.language];
		return !n && Object.keys(this.lstLanguages).length && this.warn(t, "syntax/unknown-listings-language", `The emulator has no listings definition for language=${e.languageName ?? e.language}; the code is shown without highlighting.`), n ?? null;
	}
	renderListing(e, t) {
		let n = {
			start: e.range.start,
			end: e.range.start + 18 + (e.options === void 0 ? 0 : e.options.length + 2)
		}, r = e.options ? this.lstApply(this.lst, e.options, n) : this.lst, i = this.lstLanguage(r, n), a = r.firstnumber === "auto" ? 1 : r.firstnumber, { lines: o, next: s } = vr(e.value, r, i, a);
		this.lstNextLine = s;
		let c = null;
		if (r.caption !== void 0 || r.title !== void 0) {
			let n = Q(this.renderInline(T(r.caption ?? r.title ?? "").root.children, t)), i = `caption lst-caption${r.captionpos === "b" ? " below" : ""}`;
			if (r.caption !== void 0) {
				let t = ++this.counters.lstlisting, a = this.currentRef;
				this.currentRef = String(t), r.label && this.defineLabel(r.label, e.range), this.currentRef = a, c = M("p", { class: i }, [M("span", { class: "caption-label" }, [`Listing\u00a0${t}: `]), ...n]);
			} else c = M("p", { class: i }, n);
		}
		let l = M("div", { class: [
			"lst-code",
			...mr(r.basicstyle),
			...r.frame === "none" ? [] : [`frame-${r.frame}`]
		].join(" ") }, o), u = (e) => {
			let t = wn(e, this.lengths);
			return t === null ? null : `${Number(t.toFixed(4))}pt`;
		}, d = [["margin-left", u(r.xleftmargin)], ["margin-right", u(r.xrightmargin)]];
		r.numbers !== "none" && d.push(["--lst-numbersep", u(r.numbersep)]), r.frame !== "none" && d.push(["--lst-framesep", u(r.framesep)], ["--lst-framerule", u(r.framerule)]);
		let f = d.filter(([e, t]) => t !== null && !(t === "0pt" && e.startsWith("margin"))).map(([e, t]) => `${e}: ${t}`).join("; ");
		return M("div", {
			class: "lstlisting",
			...f ? { style: f } : {}
		}, c === null ? [l] : r.captionpos === "b" ? [l, c] : [c, l]);
	}
	renderLstinline(e) {
		let t = e.options ? this.lstApply(this.lst, e.options, e.range) : this.lst;
		return yr(e.value, t, this.lstLanguage(t, e.range));
	}
	renderAlgorithmic(e, t) {
		let { lines: n, problems: r } = Rr(e, { noend: this.algNoend });
		for (let e of r) this.warn(e.range, "syntax/unbalanced-algorithmic", e.message, "error");
		let i = n.some((e) => e.number !== null), a = this.currentRef, o = (e) => {
			switch (e.kind) {
				case "keyword": return [M("span", { class: "bf" }, [e.text])];
				case "text": return [e.text];
				case "proc": return [M("span", { class: "sc" }, this.renderInline(e.nodes, _i(t, "sc")))];
				case "nodes": return this.renderInline(e.nodes, t);
			}
		}, s = {
			height: 0,
			depth: 0
		}, c = n.map((e, r) => {
			this.currentRef = String(e.line);
			let i = [];
			return e.label === "none" ? e.number !== null && i.push(M("span", { class: "alg-num" }, [M("span", { class: "size-footnotesize" }, [`${e.number}:`])])) : i.push($r(e.label === "require" ? "Require:" : "Ensure:", "alg-label bf")), i.push(M("span", { class: "alg-text" }, Q(e.parts.flatMap(o)))), e.comment && i.push(M("span", { class: "alg-comment" }, [
				...this.renderInline(T("\\(\\triangleright\\)").root.children, t),
				" ",
				...Q(this.renderInline(e.comment, t))
			])), r === 0 && (s.height = Yr(i).height), r === n.length - 1 && (s.depth = Yr(i).depth), M("div", {
				class: "alg-line",
				...e.depth ? { style: `--alg-depth: ${e.depth}` } : {}
			}, i);
		});
		return this.currentRef = a, M("div", {
			class: i ? "algorithmic numbered" : "algorithmic",
			...c.length ? { style: `--alg-h: ${Qr(s.height)}; --alg-d: ${Qr(s.depth)}` } : {}
		}, c);
	}
	renderTabular(e, t) {
		let n = En(gi(e), this.lengths);
		for (let t of n.problems) this.warn(e.range, "syntax/unsupported-column", `Column type ${t} is not supported by the emulator.`);
		let r = n.columns, i = [];
		r.forEach((e, t) => e.kind === "cell" && i.push(t));
		let a = r.length, o = (e) => {
			let t = [e.align];
			e.padLeft || t.push("nopad-l"), e.padRight || t.push("nopad-r");
			let n = { class: t.join(" ") };
			return e.width !== void 0 && (n.style = `width: ${Math.round(e.width * 1e4) / 1e4}pt`), n;
		}, s = [], c = !1;
		for (let n of An(e.children, this.lengths)) {
			if (n.kind === "rule") {
				c && n.rule === "hline" && s.push(M("tr", { class: "hgap" }, [M("td", { colspan: String(a) })])), s.push(M("tr", { class: n.rule }, [M("td", { colspan: String(a) })])), c = n.rule === "hline";
				continue;
			}
			if (c = !1, n.kind === "partial") {
				let e = i[n.from - 1] ?? 0, t = i[Math.min(n.to, i.length) - 1] ?? a - 1, r = ["rule"];
				n.trimLeft && r.push("trim-l"), n.trimRight && r.push("trim-r");
				let o = [];
				e > 0 && o.push(M("td", e > 1 ? { colspan: String(e) } : {}));
				let c = t - e + 1;
				o.push(M("td", c > 1 ? {
					class: r.join(" "),
					colspan: String(c)
				} : { class: r.join(" ") }));
				let l = a - t - 1;
				l > 0 && o.push(M("td", l > 1 ? { colspan: String(l) } : {})), s.push(M("tr", { class: n.rule }, o));
				continue;
			}
			let e = [], l = 0, u = 0, d = 0, f = n.cells;
			for (; d < a;) {
				let n = r[d];
				if (n.kind === "rule") {
					e.push(M("td", { class: "vrule" })), d++;
					continue;
				}
				if (n.kind === "gap") {
					e.push(M("td", { class: "vgap" })), d++;
					continue;
				}
				if (n.kind === "sep") {
					e.push(M("td", { class: "sep" }, Q(this.renderInline(n.nodes, t)))), d++;
					continue;
				}
				let a = f[u++], s = Math.max(1, a?.span ?? 1), c = a?.columns?.find((e) => e.kind === "cell"), p = i[Math.min(l + s, i.length) - 1] ?? d, m = o(c && c.kind === "cell" ? c : n), h = p - d + 1;
				h > 1 && (m.colspan = String(h)), e.push(M("td", m, a ? Q(this.renderInline(a.nodes, t)) : [])), l += s, d = p + 1;
			}
			s.push(M("tr", {}, e));
		}
		return M("div", { class: "tabular" }, [M("table", {}, [M("tbody", {}, s)])]);
	}
	renderList(e, t, n) {
		let r = e.name, i = {
			...t.listDepth,
			total: t.listDepth.total + 1
		};
		r === "itemize" && i.itemize++, r === "enumerate" && i.enumerate++;
		let a = {
			...t,
			listDepth: i
		}, o = [];
		for (let t of e.children) t.kind === "command" && t.name === "item" ? o.push({
			item: t,
			body: []
		}) : o.length ? o.at(-1).body.push(t) : t.kind !== "space" && t.kind !== "comment" && t.kind !== "parbreak" && this.warn(t.range, "syntax/missing-item", `Text in ${e.name} before the first \\item is not shown.`);
		let s = 0, c = o.map(({ item: e, body: t }) => {
			let n = e.args.find((e) => e.optional), o;
			n ? o = Q(this.renderInline(n.children, a)) : r === "itemize" ? o = [ci[Math.min(i.itemize, 4) - 1]] : r === "enumerate" ? (o = [yi(i.enumerate, ++s)], this.currentRef = i.enumerate === 1 ? String(s) : `${this.currentRef.replace(/[a-z]+$/, "")}${String.fromCharCode(96 + s)}`) : o = [];
			let c = M("span", { class: "item-label" }, o), l = this.renderBlocks(t, a, "block");
			if (l[0]?.tag === "p") {
				l[0] = M("p", {}, [c, ...l[0].children]);
				for (let e = 1; e < l.length; e++) l[e].tag === "p" && (l[e] = M("p", {}, l[e].children));
			} else l.unshift(M("p", {}, [c]));
			return M("li", {}, l);
		});
		return M(li[r], { class: n }, c);
	}
	renderInline(e, t) {
		let n = [];
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			switch (i.kind) {
				case "text":
					n.push(Ke(i.value, { typewriter: t.typewriter }));
					break;
				case "space":
				case "parbreak":
					n.push(" ");
					break;
				case "comment": break;
				case "special":
					n.push(i.char === "~" ? "\xA0" : i.char);
					break;
				case "verb":
					n.push(i.name === "lstinline" ? this.renderLstinline(i) : M("code", { class: "verb" }, [i.value]));
					break;
				case "verbatim":
					n.push(M("code", { class: "verb" }, [i.value]));
					break;
				case "math":
					n.push(this.inlineMath(i));
					break;
				case "group":
					n.push(...this.renderInline(i.children, t));
					break;
				case "environment":
					n.push(...this.renderInline(i.children, t));
					break;
				case "command": {
					let a = ni[i.name];
					if (a !== void 0) {
						let i = this.renderInline(e.slice(r + 1), _i(t, a));
						return n.push(vi(a, Q(i, {
							trimStart: !0,
							trimEnd: !1
						}))), n;
					}
					n.push(...this.renderCommand(i, t));
				}
			}
		}
		return n;
	}
	renderArg(e, t) {
		return e ? this.renderInline(e.children, t) : [];
	}
	renderCommand(e, t) {
		let n = () => this.renderArg(Z(e), t);
		if (e.name in ri) return [ri[e.name]];
		if (e.name in ei) {
			let n = ei[e.name];
			return [M("span", { class: n }, this.renderArg(Z(e), _i(t, n)))];
		}
		if (g.has(e.name)) return this.renderCitation(e, t);
		if (_(e.name)?.kind === "accent") return [Ye(e.name, E(Z(e)?.children ?? []).replace(/\\/g, "")) || ""];
		switch (e.name) {
			case "Return": return [M("span", { class: "bf" }, ["return"]), " "];
			case "Call": {
				let n = e.args.filter((e) => !e.optional), r = n[1]?.children ?? [];
				return [M("span", { class: "sc" }, this.renderInline(n[0]?.children ?? [], _i(t, "sc"))), ...Q(this.renderInline(r, t)).length ? [
					"(",
					...this.renderInline(r, t),
					")"
				] : []];
			}
			case "emph": return [M("em", {}, n())];
			case "underline": return [M("u", {}, n())];
			case "\\":
			case "newline": return [M("br")];
			case "today": return [Ze(this.today)];
			case "newblock": return [M("span", { class: "newblock" })];
			case "url": return [M("span", { class: "tt" }, [R(Z(e)?.children ?? [])])];
			case "doi": return ["doi: ", ...n()];
			case "TeX": return [M("span", { class: "logo-tex" }, [
				"T",
				M("span", { class: "logo-e" }, ["E"]),
				"X"
			])];
			case "LaTeX": return [M("span", { class: "logo-latex" }, [
				"L",
				M("span", { class: "logo-a" }, ["A"]),
				"T",
				M("span", { class: "logo-e" }, ["E"]),
				"X"
			])];
			case "includegraphics": return [this.renderGraphic(e)];
			case "lstset":
			case "lstdefinestyle": return this.listingsCommand(e), [];
			case "footnote": {
				let t = e.args.find((e) => e.optional), r = t ? E(t.children).trim() : String(++this.counters.footnote), i = this.currentRef;
				return this.currentRef = r, this.footnotes.push(M("p", {}, [M("sup", { class: "footnote-mark" }, [r]), ...Q(n())])), this.currentRef = i, [M("sup", { class: "footnote-mark" }, [r])];
			}
			case "label": return this.defineLabel(R(Z(e)?.children ?? []).trim(), e.range), [];
			case "ref":
			case "eqref": {
				let t = Z(e), n = R(t?.children ?? []).trim(), r = this.aux.labels.get(n);
				if (r === void 0) {
					let r = t ? de(n, [...this.aux.labels.keys()]) : null;
					return this.warn(e.range, "ref/undefined-reference", `Reference "${n}" is undefined: no \\label{${n}} in this document.${r ? ` Did you mean ${r}?` : ""}`, "warning", "ref", r && t ? [{
						title: `Change to ${r}`,
						edits: [{
							range: {
								start: t.range.start + 1,
								end: t.range.end - 1
							},
							text: r
						}]
					}] : void 0), [M("span", { class: "unresolved" }, ["??"])];
				}
				return e.name === "eqref" ? [M("span", { class: "up" }, [`(${r})`])] : [r];
			}
			case "pageref": return this.warn(e.range, "ref/pageref", "Page numbers are only known in the printed PDF: \\pageref shows ??.", "info", "ref"), [M("span", { class: "unresolved" }, ["??"])];
		}
		return si.has(e.name) || oi.has(e.name) ? [] : e.args.filter((e) => !e.optional).flatMap((e) => this.renderInline(e.children, t));
	}
	inlineMath(e) {
		let t = bn(e.children, { display: !1 });
		this.diagnostics.push(...t.diagnostics);
		for (let e of t.labels) this.defineLabel(e.key, e.range);
		return t.math;
	}
	renderMathEnvironment(e) {
		let t = e.name.replace(/\*$/, ""), n = e.name.endsWith("*") || t === "displaymath" || t === "math";
		if (t === "equation" || t === "displaymath" || t === "math") return this.renderDisplay(t, [{
			cells: [e.children],
			labels: [],
			numbered: !n
		}]);
		let r = xn(e.children).map((e) => ({
			...e,
			numbered: e.numbered && !n
		}));
		if (t === "align") return this.renderDisplay(t, r);
		let i = r.map((e) => ({
			...e,
			cells: [e.cells.flat()]
		}));
		return t === "multline" && i.forEach((e, t) => e.numbered = e.numbered && t === i.length - 1 && !n), this.renderDisplay(t, i);
	}
	renderDisplay(e, t) {
		let n = Math.min(Math.max(...t.map((e) => e.cells.length), 1), di), r = t.map((n, r) => {
			let i = [...n.labels], a = !1, o = n.tag, s = [...n.cells.slice(0, di).map((n, s) => {
				let c = bn(n, { display: !0 });
				this.diagnostics.push(...c.diagnostics), i.push(...c.labels), a ||= c.nonumber, o ??= c.tag;
				let l = e === "multline" && t.length > 1 ? r === 0 ? " first" : r === t.length - 1 ? " last" : "" : "";
				return M("div", { class: `math-cell c${s + 1}${l}` }, [c.math]);
			})];
			o === void 0 ? n.numbered && !a && (this.currentRef = String(++this.counters.equation), s.push(M("span", { class: "eqno" }, [`(${this.currentRef})`]))) : (this.currentRef = o, s.push(M("span", { class: "eqno" }, [`(${o})`])));
			for (let e of i) this.defineLabel(e.key, e.range);
			return M("div", { class: "math-row" }, s);
		}), i = ["math-display", `cols-${n}`];
		return (e === "gather" || e === "multline") && i.push(e), M("div", { class: i.join(" ") }, r);
	}
	renderToc(e) {
		this.warn(e.range, "ref/toc-pages", "Page numbers are only known in the printed PDF: the contents show ??.", "info", "ref");
		let t = [
			"",
			"section",
			"subsection",
			"subsubsection"
		];
		return [M("h2", { class: "section" }, ["Contents"]), M("div", { class: "toc" }, this.aux.toc.map((e) => M("p", { class: `toc-${t[e.level]}` }, [
			M("span", { class: "toc-num" }, [e.number]),
			...e.title,
			...e.level > 1 ? [M("span", { class: "toc-leaders" })] : [],
			M("span", { class: "toc-page" }, ["??"])
		])))];
	}
};
function gi(e) {
	return e.args.filter((e) => !e.optional).at(-1)?.children ?? [];
}
function Z(e) {
	return e.args.filter((e) => !e.optional).at(-1);
}
function _i(e, t) {
	return t === "tt" ? {
		...e,
		typewriter: !0
	} : t === "rm" || t === "sf" || t === "normalfont" ? {
		...e,
		typewriter: !1
	} : e;
}
function vi(e, t) {
	return e === "em" ? M("em", {}, t) : M("span", { class: e }, t);
}
function yi(e, t) {
	switch (e) {
		case 1: return `${t}.`;
		case 2: return `(${String.fromCharCode(96 + t)})`;
		case 3: return `${bi(t)}.`;
		default: return `${String.fromCharCode(64 + t)}.`;
	}
}
function bi(e) {
	let t = [
		[1e3, "m"],
		[900, "cm"],
		[500, "d"],
		[400, "cd"],
		[100, "c"],
		[90, "xc"],
		[50, "l"],
		[40, "xl"],
		[10, "x"],
		[9, "ix"],
		[5, "v"],
		[4, "iv"],
		[1, "i"]
	], n = "";
	for (let [r, i] of t) for (; e >= r;) n += i, e -= r;
	return n;
}
function Q(e, { trimStart: t = !0, trimEnd: n = !0 } = {}) {
	let r = [];
	for (let t of e) {
		let e = r.at(-1);
		typeof t == "string" && typeof e == "string" ? r[r.length - 1] = e + t : t !== "" && r.push(t);
	}
	let i = r.map((e) => typeof e == "string" ? e.replace(/[ \t\r\n]+/g, " ") : e);
	t && typeof i[0] == "string" && (i[0] = i[0].replace(/^ +/, "")), n && typeof i.at(-1) == "string" && (i[i.length - 1] = i.at(-1).replace(/ +$/, ""));
	for (let e = 0; e < i.length - 1; e++) {
		let t = i[e + 1];
		typeof i[e] == "string" && typeof t != "string" && t.tag === "br" && (i[e] = i[e].replace(/ +$/, "")), typeof t == "string" && typeof i[e] != "string" && i[e].tag === "br" && (i[e + 1] = t.replace(/^ +/, ""));
	}
	return i.filter((e) => e !== "");
}
//#endregion
//#region src/render/to-dom.ts
var xi = /* @__PURE__ */ new Set([
	"article",
	"header",
	"section",
	"div",
	"p",
	"span",
	"em",
	"u",
	"sup",
	"hr",
	"br",
	"h2",
	"h3",
	"h4",
	"ul",
	"ol",
	"li",
	"blockquote",
	"pre",
	"code",
	"table",
	"tbody",
	"tr",
	"td",
	"img"
]), Si = /* @__PURE__ */ new Set([
	"class",
	"data-env",
	"colspan",
	"alt"
]), Ci = /^(?:(width|height|margin-left|margin-right|--lst-numbersep|--lst-framesep|--lst-framerule|--alg-h|--alg-d|--cap-h|--cap-d): -?\d+(\.\d+)?(pt|em)|--alg-depth: \d+)$/, wi = (e) => e.split("; ").every((e) => Ci.test(e)), Ti = /^blob:/, Ei = "http://www.w3.org/1998/Math/MathML", Di = /* @__PURE__ */ new Set([
	"math",
	"mrow",
	"mi",
	"mn",
	"mo",
	"mtext",
	"mspace",
	"msup",
	"msub",
	"msubsup",
	"munder",
	"mover",
	"munderover",
	"mfrac",
	"msqrt",
	"mroot",
	"mstyle",
	"mtable",
	"mtr",
	"mtd",
	"merror"
]), Oi = /* @__PURE__ */ new Set([
	"class",
	"display",
	"displaystyle",
	"mathvariant",
	"stretchy",
	"form",
	"fence",
	"movablelimits",
	"accent",
	"accentunder",
	"width",
	"linethickness",
	"minsize",
	"maxsize",
	"columnalign"
]);
function ki(e, t) {
	if (typeof e == "string") return t.createTextNode(e);
	if (Di.has(e.tag)) {
		let n = t.createElementNS(Ei, e.tag);
		for (let [t, r] of Object.entries(e.attrs)) Oi.has(t) && n.setAttribute(t, r);
		for (let r of e.children) n.appendChild(ki(r, t));
		return n;
	}
	if (!xi.has(e.tag)) return t.createTextNode("");
	let n = t.createElement(e.tag);
	for (let [t, r] of Object.entries(e.attrs)) (Si.has(t) || t === "style" && wi(r) || t === "src" && e.tag === "img" && Ti.test(r)) && n.setAttribute(t, r);
	for (let r of e.children) n.appendChild(ki(r, t));
	return n;
}
//#endregion
//#region src/workspace/versions.ts
function Ai(e) {
	return e.trim().replace(/\s+/g, " ").slice(0, 40).trim() || null;
}
function ji(e) {
	let t = e ? Ai(e) : null;
	return t ? t[0].toUpperCase() + t.slice(1) : "Preprint";
}
//#endregion
//#region src/render/document-css.ts
var Mi = .806, Ni = .194, Pi = .430555, Fi = [
	{
		file: "latinmodern-math",
		family: "Latin Modern Math",
		weight: 400,
		style: "normal"
	},
	{
		file: "lmroman10-regular",
		family: "LM Roman 10",
		weight: 400,
		style: "normal",
		tie: 333
	},
	{
		file: "lmroman10-italic",
		family: "LM Roman 10",
		weight: 400,
		style: "italic",
		tie: 358
	},
	{
		file: "lmroman10-bold",
		family: "LM Roman 10",
		weight: 700,
		style: "normal",
		tie: 383
	},
	{
		file: "lmroman10-bolditalic",
		family: "LM Roman 10",
		weight: 700,
		style: "italic",
		tie: 414
	},
	{
		file: "lmroman12-regular",
		family: "LM Roman 12",
		weight: 400,
		style: "normal",
		tie: 326
	},
	{
		file: "lmroman12-italic",
		family: "LM Roman 12",
		weight: 400,
		style: "italic",
		tie: 350
	},
	{
		file: "lmroman12-bold",
		family: "LM Roman 12",
		weight: 700,
		style: "normal",
		tie: 375
	},
	{
		file: "lmroman17-regular",
		family: "LM Roman 17",
		weight: 400,
		style: "normal",
		tie: 302
	},
	{
		file: "lmromancaps10-regular",
		family: "LM Roman Caps 10",
		weight: 400,
		style: "normal",
		tie: 378
	},
	{
		file: "lmromanslant10-regular",
		family: "LM Roman Slanted 10",
		weight: 400,
		style: "normal",
		tie: 333
	},
	{
		file: "lmmono10-regular",
		family: "LM Mono 10",
		weight: 400,
		style: "normal"
	},
	{
		file: "lmmono10-italic",
		family: "LM Mono 10",
		weight: 400,
		style: "italic"
	},
	{
		file: "lmsans10-regular",
		family: "LM Sans 10",
		weight: 400,
		style: "normal",
		tie: 333
	},
	{
		file: "lmsans10-bold",
		family: "LM Sans 10",
		weight: 700,
		style: "normal",
		tie: 367
	}
];
function Ii(e) {
	let t = (e, t, n, r) => `@font-face { font-family: '${e.family}'; font-weight: ${e.weight}; font-style: ${e.style}; font-display: block; ascent-override: ${Li(Mi)}; descent-override: ${Li(Ni)}; line-gap-override: 0%; ${t}src: url(${JSON.stringify(n)}) format('${r}'); }`;
	return Fi.filter((t) => e[t.file]).flatMap((n) => {
		let r = n.tie && e[`tie-${n.tie}`];
		return r ? [t(n, "", e[n.file], "woff2"), t(n, "unicode-range: U+00A0; ", r, "truetype")] : [t(n, "", e[n.file], "woff2")];
	}).join("\n");
}
var Li = (e) => `${Math.round(e * 1e3) / 10}%`, $ = (e) => `${Ri(Pe(e))}pt`, Ri = (e) => Math.round(e * 1e4) / 1e4, zi = {
	10: 10,
	11: 11,
	12: 12
};
function Bi(e) {
	let t = Pi * e.fontSize, n = e.em, { list: r } = e, i = Object.keys(e.sizes).map((t) => `  --fs-${t}: ${$(e.sizes[t].fontSize)};\n  --lh-${t}: ${$(e.sizes[t].baselineskip)};`).join("\n"), a = e.paperWidth - e.textLeft - e.textWidth, o = e.paperHeight - e.textTop - e.textHeight, s = (e.baselineskip - e.fontSize) / 2 + Mi * e.fontSize;
	return `:root {\n${[
		`  --paper-width: ${$(e.paperWidth)};`,
		`  --paper-height: ${$(e.paperHeight)};`,
		`  --text-left: ${$(e.textLeft)};`,
		`  --text-top: ${$(e.textTop)};`,
		`  --text-width: ${$(e.textWidth)};`,
		`  --text-height: ${$(e.textHeight)};`,
		`  --fs: ${$(e.fontSize)};`,
		`  --lh: ${$(e.baselineskip)};`,
		`  --parindent: ${$(e.parindent)};`,
		`  --first-line-offset: ${$(e.topskip - e.baselineskip)};`,
		i,
		`  --rm-family: '${e.options.size === 12 ? "LM Roman 12" : "LM Roman 10"}';`,
		`  --section-before: ${$(3.5 * t)};`,
		`  --section-after: ${$(2.3 * t)};`,
		`  --subsection-before: ${$(3.25 * t)};`,
		`  --subsection-after: ${$(1.5 * t)};`,
		`  --title-before: ${$(2 * n + e.baselineskip)};`,
		`  --author-before: ${$(1.5 * n)};`,
		`  --date-before: ${$(1 * n)};`,
		`  --title-after: ${$(r.topsep + r.partopsep + 1.5 * n)};`,
		`  --topsep: ${$(r.topsep)};`,
		`  --partopsep: ${$(r.partopsep)};`,
		`  --parsep: ${$(r.parsep)};`,
		`  --itemsep: ${$(r.itemsep)};`,
		`  --labelsep: ${$(r.labelsep)};`,
		`  --leftmargin-1: ${$(r.leftmargini)};`,
		`  --leftmargin-2: ${$(2.2 * n)};`,
		`  --leftmargin-3: ${$(1.87 * n)};`,
		`  --leftmargin-4: ${$(1.7 * n)};`,
		`  --displayskip: ${$(zi[e.options.size])};`,
		`  --intextsep: ${$(e.options.size === 12 ? 14 : 12)};`,
		`  --quad-bf: ${e.options.size === 12 ? 1.125 : 1.15};`,
		`  --quad-it: ${e.options.size === 12 ? 1 : 1.0222};`,
		`  --abovecaptionskip: ${$(10)};`,
		`  --smallskip: ${$(3)};`,
		`  --medskip: ${$(6)};`,
		`  --tabcolsep: ${$(6)};`,
		`  --arrayrulewidth: ${$(.4)};`,
		`  --ruled-top: ${$(.8)};`,
		`  --ruled-kern: ${$(2)};`,
		`  --hrule: ${$(.4)};`,
		`  --lineskip: ${$(1)};`,
		`  --doublerulesep: ${$(2)};`,
		`  --jot: ${$(3)};`,
		`  --footnotesep: ${$(e.footnotesep)};`,
		`  --em-normal: ${$(n)};`
	].join("\n")}\n}
@page {
  size: ${$(e.paperWidth)} ${$(e.paperHeight)};
  margin: ${$(e.textTop)} ${$(a)} ${$(o)} ${$(e.textLeft)};
  @bottom-center {
    content: counter(page);
    vertical-align: top;
    padding-top: ${$(e.footskip - s)};
    font-family: var(--rm-family), serif;
    font-size: ${$(e.fontSize)};
    line-height: ${$(e.baselineskip)};
  }
}`;
}
var Vi = ["8pt 'LM Mono 10'", "72pt 'LM Roman 17'"], Hi = (e) => `"${e.replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\n/g, "\\A ")}"`;
function Ui(e, t) {
	let { fontSize: n, baselineskip: r } = t.sizes.footnotesize, i = (r - n) / 2 + Mi * n, a = (e, a) => `
    content: ${Hi(e)};
    vertical-align: top;
    padding-top: ${$(t.footskip - i)};
    font-family: ${a};
    font-size: ${$(n)};
    line-height: ${$(r)};
    white-space: nowrap;`, o = `${ji(e.label)} · v${e.version} · ${Ze(new Date(e.date))}`, s = `SHA-256 ${e.sha256.slice(0, 16)}`, c = ji(e.label).toUpperCase(), l = Pe(t.textWidth) * Math.SQRT2, u = Math.min(72, .8 * l / (.75 * c.length));
	return `${ji(e.label) === "Published" ? "" : `@media print {
  body::after {
    content: ${Hi(c)};
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transform: rotate(-45deg);
    font-family: 'LM Roman 17', var(--rm-family), serif;
    font-size: ${u.toFixed(2)}pt;
    line-height: 1;
    letter-spacing: 0.05em;
    white-space: nowrap;
    color: rgb(0 0 0 / 0.15);
    pointer-events: none;
    user-select: none;
  }
}
`}@page {
  @bottom-left {${a(o, "var(--rm-family), serif")}
    text-align: left;
  }
  @bottom-right {${a(s, "'LM Mono 10', monospace")}
    text-align: right;
  }
}`;
}
function Wi(e, t) {
	let { fontSize: n, baselineskip: r } = t.sizes.footnotesize, i = (r - n) / 2 + Mi * n, a = (e) => `
    content: ${Hi(e)};
    vertical-align: top;
    padding-top: ${$(t.footskip - i)};
    font-family: 'LM Roman 10', serif; /* \footnotesize: the 10pt design */
    font-style: italic;
    font-size: ${$(n)};
    line-height: ${$(r)};
    white-space: nowrap;`;
	return `@page :first {
  @bottom-center {
    content: none;
  }
  @bottom-left {${a(e.left)}
    text-align: left;
  }
  @bottom-right {${a(e.right)}
    text-align: right;
  }
}`;
}
//#endregion
//#region src/assets/fonts/latinmodern-math.woff2?url&no-inline
var Gi = new URL("latinmodern-math.woff2", import.meta.url).href, Ki = new URL("lmmono10-italic.woff2", import.meta.url).href, qi = new URL("lmmono10-regular.woff2", import.meta.url).href, Ji = new URL("lmroman10-bold.woff2", import.meta.url).href, Yi = new URL("lmroman10-bolditalic.woff2", import.meta.url).href, Xi = new URL("lmroman10-italic.woff2", import.meta.url).href, Zi = new URL("lmroman10-regular.woff2", import.meta.url).href, Qi = new URL("lmroman12-bold.woff2", import.meta.url).href, $i = new URL("lmroman12-italic.woff2", import.meta.url).href, ea = new URL("lmroman12-regular.woff2", import.meta.url).href, ta = new URL("lmroman17-regular.woff2", import.meta.url).href, na = new URL("lmromancaps10-regular.woff2", import.meta.url).href, ra = new URL("lmromanslant10-regular.woff2", import.meta.url).href, ia = new URL("lmsans10-bold.woff2", import.meta.url).href, aa = new URL("lmsans10-regular.woff2", import.meta.url).href, oa = new URL("tie-302.ttf", import.meta.url).href, sa = new URL("tie-326.ttf", import.meta.url).href, ca = new URL("tie-333.ttf", import.meta.url).href, la = new URL("tie-350.ttf", import.meta.url).href, ua = new URL("tie-358.ttf", import.meta.url).href, da = new URL("tie-367.ttf", import.meta.url).href, fa = new URL("tie-375.ttf", import.meta.url).href, pa = new URL("tie-378.ttf", import.meta.url).href, ma = new URL("tie-383.ttf", import.meta.url).href, ha = new URL("tie-414.ttf", import.meta.url).href, ga = Object.fromEntries(Object.entries(/* @__PURE__ */ Object.assign({
	"../assets/fonts/latinmodern-math.woff2": Gi,
	"../assets/fonts/lmmono10-italic.woff2": Ki,
	"../assets/fonts/lmmono10-regular.woff2": qi,
	"../assets/fonts/lmroman10-bold.woff2": Ji,
	"../assets/fonts/lmroman10-bolditalic.woff2": Yi,
	"../assets/fonts/lmroman10-italic.woff2": Xi,
	"../assets/fonts/lmroman10-regular.woff2": Zi,
	"../assets/fonts/lmroman12-bold.woff2": Qi,
	"../assets/fonts/lmroman12-italic.woff2": $i,
	"../assets/fonts/lmroman12-regular.woff2": ea,
	"../assets/fonts/lmroman17-regular.woff2": ta,
	"../assets/fonts/lmromancaps10-regular.woff2": na,
	"../assets/fonts/lmromanslant10-regular.woff2": ra,
	"../assets/fonts/lmsans10-bold.woff2": ia,
	"../assets/fonts/lmsans10-regular.woff2": aa,
	"../assets/fonts/tie-302.ttf": oa,
	"../assets/fonts/tie-326.ttf": sa,
	"../assets/fonts/tie-333.ttf": ca,
	"../assets/fonts/tie-350.ttf": la,
	"../assets/fonts/tie-358.ttf": ua,
	"../assets/fonts/tie-367.ttf": da,
	"../assets/fonts/tie-375.ttf": fa,
	"../assets/fonts/tie-378.ttf": pa,
	"../assets/fonts/tie-383.ttf": ma,
	"../assets/fonts/tie-414.ttf": ha
})).map(([e, t]) => [e.replace(/^.*\/(.*)\.(woff2|ttf)$/, "$1"), t])), _a = .25;
function va(e, t, n) {
	if (e <= 0 || t <= 0) return 1;
	let r = e - 2 * n;
	return Math.min(1, Math.max(_a, r / t));
}
//#endregion
//#region src/render/bst-styles.ts
var ya = /* #__PURE__ */ Object.assign({
	"../assets/bst/abbrv.bst": () => import("./abbrv-D9XXZfgG.js").then((e) => e.default),
	"../assets/bst/abbrvnat.bst": () => import("./abbrvnat-Dn7ydzuN.js").then((e) => e.default),
	"../assets/bst/alpha.bst": () => import("./alpha-D3bcq1zs.js").then((e) => e.default),
	"../assets/bst/elsarticle-harv.bst": () => import("./elsarticle-harv-zShukIne.js").then((e) => e.default),
	"../assets/bst/elsarticle-num-names.bst": () => import("./elsarticle-num-names-B5lEloUk.js").then((e) => e.default),
	"../assets/bst/elsarticle-num.bst": () => import("./elsarticle-num-DQu5zIIo.js").then((e) => e.default),
	"../assets/bst/plain.bst": () => import("./plain-B8IvD_EN.js").then((e) => e.default),
	"../assets/bst/plainnat.bst": () => import("./plainnat-D41-Q_1m.js").then((e) => e.default),
	"../assets/bst/unsrt.bst": () => import("./unsrt-6xTMditu.js").then((e) => e.default),
	"../assets/bst/unsrtnat.bst": () => import("./unsrtnat-BUl5rpyj.js").then((e) => e.default)
}), ba = null;
function xa() {
	return ba ??= Promise.all(Object.entries(ya).map(async ([e, t]) => [e.replace(/^.*\/|\.bst$/g, ""), await t()])).then(Object.fromEntries), ba;
}
//#endregion
//#region src/render/lst-languages.ts
var Sa = null;
function Ca() {
	return Sa ??= import("./languages-BEVMfBf4.js").then((e) => e.LANGUAGES), Sa;
}
function wa(e) {
	return /\\(?:begin\{lstlisting\}|lstinline|lstset)/.test(e);
}
//#endregion
//#region src/styles/document/base.css?raw
var Ta = "/*\n * The LaTeX look. Loaded ONLY inside the preview iframe (never app chrome).\n * Every length comes from custom properties generated from article.cls /\n * size1x.clo by src/render/document-css.ts; nothing here is a magic number\n * except TeX constants noted inline.\n *\n * Vertical spacing model (TeX's rule: the distance between consecutive\n * baselines is the next line's \\baselineskip plus any skip in between):\n *   - Text blocks get margin-top = skip + b and margin-bottom = −b, where b is\n *     the part of the line box below its baseline. When margins collapse\n *     (positive + negative = their sum) this yields baseline-to-baseline =\n *     \\baselineskip(next) + skip, exactly as in TeX.\n *   - Containers are flow-root, so a container ends at its last baseline.\n *   - --before is an element's own skip; --prev-after is set on the element\n *     that follows a heading/list/etc. Like \\addvspace, the larger one wins.\n */\n\n/* ------------------------------------------------------------ page (screen) */\n\nhtml {\n  background: #e5e7eb;\n  /* The page is laid out at full size and scaled down visually. */\n  overflow-x: hidden;\n}\n\nbody {\n  margin: 0;\n  padding: 24px 0;\n}\n\n.latex-page {\n  box-sizing: border-box;\n  width: var(--paper-width);\n  min-height: var(--paper-height);\n  /*\n   * Fit-to-pane: <latex-preview> sets --preview-zoom and --page-height. The\n   * page keeps its full-size layout (so line breaks match the PDF) and is\n   * scaled with a transform; the margins centre it and give back the height.\n   */\n  transform: scale(var(--preview-zoom, 1));\n  transform-origin: top left;\n  margin: 0 0 calc((var(--preview-zoom, 1) - 1) * var(--page-height, 0px))\n    max(0px, calc((100% - var(--paper-width) * var(--preview-zoom, 1)) / 2));\n  padding: var(--text-top)\n    calc(var(--paper-width) - var(--text-left) - var(--text-width))\n    var(--text-top) var(--text-left);\n  background: #fff;\n  color: #000;\n  box-shadow: 0 1px 4px rgb(0 0 0 / 0.2);\n}\n\n/* ------------------------------------------------------------ document */\n\n.latex-document {\n  display: flow-root;\n  margin-top: var(--first-line-offset);\n  font-family: var(--rm-family), 'LM Roman 10', serif;\n  font-size: var(--fs);\n  line-height: var(--lh);\n  text-align: justify;\n  hyphens: auto;\n  /*\n   * Not text-wrap: pretty: it avoids one-word last lines, which TeX happily\n   * produces, and so moves line breaks away from pdflatex's.\n   */\n  text-wrap: wrap;\n  font-kerning: normal;\n  font-variant-ligatures: common-ligatures;\n  font-synthesis: none;\n  -webkit-font-smoothing: antialiased;\n}\n\n/* Reset the inherited spacing knobs on every element (lowest specificity). */\n:where(.latex-document *) {\n  --before: 0pt;\n  --prev-after: 0pt;\n}\n\n/*\n * TeX discards glue at the top of a page: a document that starts with\n * \\section has no space above it (the first baseline is still \\topskip down).\n */\n.latex-document > :first-child {\n  --before: 0pt;\n}\n\n/*\n * The first box's baseline sits \\topskip below the top, whatever its size\n * (when its height fits in \\topskip, as a \\section's does): remove the\n * difference between the heading's line height and the body's.\n */\n.latex-document > :is(h2, h3, h4):first-child {\n  margin-top: calc(var(--lh) - var(--blh) + var(--b));\n}\n\n/* Text blocks: one rule implements the baseline model. */\n:where(\n  .latex-document p,\n  .latex-document h2,\n  .latex-document h3,\n  .latex-document h4,\n  .latex-document pre,\n  .latex-document .title,\n  .latex-document .authors,\n  .latex-document .date,\n  .latex-document .math-display,\n  .latex-document .abstract-title,\n  .latex-document .caption,\n  .latex-document .alg-line,\n  .latex-document .els-title,\n  .latex-document .els-authors\n) {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  /* Below-baseline part of a line box with the 80.6/19.4 metric overrides. */\n  --b: calc((var(--blh) + var(--bfs)) / 2 - 0.806 * var(--bfs));\n  margin: calc(max(var(--before), var(--prev-after)) + var(--b)) 0\n    calc(-1 * var(--b));\n  font-size: var(--bfs);\n  line-height: var(--blh);\n}\n\n/* Containers. */\n:where(\n  .latex-document header,\n  .latex-document ul,\n  .latex-document ol,\n  .latex-document li,\n  .latex-document blockquote,\n  .latex-document .center,\n  .latex-document .flushleft,\n  .latex-document .flushright,\n  .latex-document .abstract,\n  .latex-document .abstract-body,\n  .latex-document .unknown-environment,\n  .latex-document .float,\n  .latex-document .tabular,\n  .latex-document .lstlisting,\n  .latex-document .els-frontmatter,\n  .latex-document .lst-code,\n  .latex-document .algorithmic,\n  .latex-document section\n) {\n  display: flow-root;\n  margin: max(var(--before), var(--prev-after)) 0 0;\n  padding: 0;\n}\n\n/* ------------------------------------------------------------ paragraphs */\n\n.latex-document p {\n  text-indent: var(--parindent);\n  /*\n   * TeX can shrink interword glue (cmr: 3.33pt minus 1.11pt at 10pt); CSS\n   * justification can only stretch. Starting justified text from half of\n   * TeX's shrink lets lines hold what TeX would fit. Exact Knuth–Plass line\n   * breaking is a roadmap item.\n   */\n  word-spacing: -0.0555em;\n  orphans: 2;\n  widows: 2;\n}\n\n.latex-document p.noindent,\n.latex-document p.runin {\n  text-indent: 0;\n}\n\n.latex-document p.runin {\n  --before: var(--subsection-before);\n}\n\n.latex-document .runin-heading {\n  font-weight: bold;\n  margin-right: 1em;\n}\n\n/* ------------------------------------------------------------ title */\n\n.latex-document header.maketitle {\n  text-align: center;\n  hyphens: manual;\n}\n\n.latex-document .title {\n  --bfs: var(--fs-LARGE);\n  --blh: var(--lh-LARGE);\n  --before: var(--title-before);\n  font-family: 'LM Roman 17', 'LM Roman 12', serif;\n}\n\n.latex-document .authors {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n  --before: var(--author-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n/* \\begin{tabular}[t]{c} per author, \\hskip 1em between them. */\n.latex-document .author {\n  display: inline-table;\n  padding: 0 6pt; /* \\tabcolsep */\n}\n\n.latex-document .author + .author {\n  margin-left: 1em;\n}\n\n/* {\\large \\@date} ends before \\par, so the line uses the normal \\baselineskip. */\n.latex-document .date {\n  --bfs: var(--fs-large);\n  --before: var(--date-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n.latex-document header.maketitle + * {\n  --prev-after: var(--title-after);\n}\n\n/* ------------------------------------------------------------ headings */\n\n.latex-document h2,\n.latex-document h3,\n.latex-document h4 {\n  font-weight: bold;\n  text-align: left;\n  hyphens: manual;\n  break-after: avoid;\n  break-inside: avoid;\n}\n\n.latex-document h2 {\n  --bfs: var(--fs-Large);\n  --blh: var(--lh-Large);\n  --before: var(--section-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n.latex-document h3 {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n  --before: var(--subsection-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n.latex-document h4 {\n  --before: var(--subsection-before);\n}\n\n/* \\@seccntformat: number then \\quad (cmbx quad = 1.125em at 12pt design). */\n.latex-document .secnum {\n  margin-right: 1.125em;\n}\n\n.latex-document h4 .secnum {\n  margin-right: 1.15em;\n}\n\n.latex-document h2 + * {\n  --prev-after: var(--section-after);\n}\n\n.latex-document :is(h3, h4) + * {\n  --prev-after: var(--subsection-after);\n}\n\n/* ------------------------------------------------------------ lists */\n\n.latex-document :is(ul, ol) {\n  --lm: var(--leftmargin-1);\n  --before: var(--topsep);\n  list-style: none;\n  padding-left: var(--lm);\n}\n\n.latex-document\n  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre).vmode {\n  --before: calc(var(--topsep) + var(--partopsep));\n}\n\n.latex-document :is(ul, ol) :is(ul, ol) {\n  --lm: var(--leftmargin-2);\n}\n\n.latex-document :is(ul, ol) :is(ul, ol) :is(ul, ol) {\n  --lm: var(--leftmargin-3);\n}\n\n.latex-document :is(ul, ol) :is(ul, ol) :is(ul, ol) :is(ul, ol) {\n  --lm: var(--leftmargin-4);\n}\n\n.latex-document li + li {\n  --before: calc(var(--itemsep) + var(--parsep));\n}\n\n.latex-document li > p {\n  text-indent: 0;\n}\n\n.latex-document li > p + p {\n  --before: var(--parsep);\n}\n\n/* Label in a box of \\labelwidth, \\labelsep before the text, right-aligned. */\n/*\n * The label is an \\hbox: latex.ltx's \\@item sets it in \\labelwidth when it\n * fits and at its own width when it doesn't, so a wide label (plainnat's\n * \"[Brown and Ulgiati(2004)]\" without natbib) never wraps and pushes the\n * text along instead of overlapping it.\n */\n.latex-document .item-label {\n  display: inline-block;\n  box-sizing: border-box;\n  min-width: calc(var(--lm) - var(--labelsep));\n  white-space: nowrap;\n  margin-left: calc(-1 * var(--lm));\n  margin-right: var(--labelsep);\n  text-align: right;\n  text-indent: 0;\n}\n\n/* \\labelitemii is \\bfseries\\textendash. */\n.latex-document ul.itemize ul.itemize > li > p > .item-label {\n  font-weight: bold;\n}\n\n/* description: \\labelwidth 0, label in bold starting \\labelsep in. */\n.latex-document ul.description > li > p > .item-label {\n  min-width: 0;\n  margin-left: calc(-1 * var(--lm) + var(--labelsep));\n  text-align: left;\n  font-weight: bold;\n}\n\n/* After a list-like environment: \\topsep (+\\partopsep), \\addvspace-style. */\n.latex-document\n  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre)\n  + * {\n  --prev-after: var(--topsep);\n}\n\n.latex-document\n  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre).vmode\n  + * {\n  --prev-after: calc(var(--topsep) + var(--partopsep));\n}\n\n/* ------------------------------------------------------------ environments */\n\n.latex-document :is(.center, .flushleft, .flushright) {\n  --before: var(--topsep);\n}\n\n.latex-document :is(.center, .flushleft, .flushright) p {\n  text-indent: 0;\n}\n\n/* Unjustified lines use natural interword spacing, as in TeX. */\n.latex-document\n  :is(.center, .flushleft, .flushright, .centering, .raggedright, .raggedleft)\n  p {\n  word-spacing: normal;\n}\n\n.latex-document .center,\n.latex-document .centering {\n  text-align: center;\n}\n\n.latex-document .flushleft,\n.latex-document .raggedright {\n  text-align: left;\n}\n\n.latex-document .flushright,\n.latex-document .raggedleft {\n  text-align: right;\n}\n\n.latex-document blockquote {\n  --before: var(--topsep);\n  margin-left: var(--leftmargin-1);\n  margin-right: var(--leftmargin-1);\n}\n\n.latex-document blockquote.quote p {\n  text-indent: 0;\n}\n\n.latex-document blockquote p + p {\n  --before: var(--parsep);\n}\n\n/* quotation: \\listparindent 1.5em, \\parsep 0. */\n.latex-document blockquote.quotation p {\n  text-indent: 1.5em;\n}\n\n.latex-document blockquote.quotation p + p {\n  --before: 0pt;\n}\n\n.latex-document .abstract {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  font-size: var(--fs);\n}\n\n.latex-document .abstract-title {\n  font-weight: bold;\n  text-align: center;\n}\n\n.latex-document .abstract-body {\n  margin-left: var(--leftmargin-1);\n  margin-right: var(--leftmargin-1);\n}\n\n.latex-document .abstract-body p {\n  text-indent: 1.5em;\n}\n\n.latex-document pre.verbatim {\n  --before: var(--topsep);\n  font-family: 'LM Mono 10', monospace;\n  white-space: pre;\n  text-align: left;\n}\n\n.latex-document .pagebreak {\n  break-after: page;\n}\n\n/* ------------------------------------------------------------ fonts */\n\n.latex-document em {\n  font-style: italic;\n}\n\n.latex-document :is(em, .it, .sl) em {\n  font-style: normal;\n}\n\n.latex-document .bf {\n  font-weight: bold;\n}\n\n.latex-document .md {\n  font-weight: normal;\n}\n\n.latex-document .it {\n  font-style: italic;\n}\n\n.latex-document .up {\n  font-style: normal;\n}\n\n.latex-document .sl {\n  font-family: 'LM Roman Slanted 10', serif;\n}\n\n.latex-document .sc {\n  font-family: 'LM Roman Caps 10', serif;\n}\n\n.latex-document .sf {\n  font-family: 'LM Sans 10', sans-serif;\n}\n\n.latex-document .rm {\n  font-family: var(--rm-family), serif;\n}\n\n.latex-document :is(.tt, code.verb) {\n  font-family: 'LM Mono 10', monospace;\n  hyphens: none;\n}\n\n.latex-document .normalfont {\n  font-family: var(--rm-family), serif;\n  font-weight: normal;\n  font-style: normal;\n}\n\n.latex-document .size-tiny {\n  --fs: var(--fs-tiny);\n  --lh: var(--lh-tiny);\n  font-size: var(--fs);\n}\n.latex-document .size-scriptsize {\n  --fs: var(--fs-scriptsize);\n  --lh: var(--lh-scriptsize);\n  font-size: var(--fs);\n}\n.latex-document .size-footnotesize {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  font-size: var(--fs);\n}\n.latex-document .size-small {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  font-size: var(--fs);\n}\n.latex-document .size-normalsize {\n  --fs: var(--fs-normalsize);\n  --lh: var(--lh-normalsize);\n  font-size: var(--fs);\n}\n.latex-document .size-large {\n  --fs: var(--fs-large);\n  --lh: var(--lh-large);\n  font-size: var(--fs);\n}\n.latex-document .size-Large {\n  --fs: var(--fs-Large);\n  --lh: var(--lh-Large);\n  font-size: var(--fs);\n}\n.latex-document .size-LARGE {\n  --fs: var(--fs-LARGE);\n  --lh: var(--lh-LARGE);\n  font-size: var(--fs);\n}\n.latex-document .size-huge {\n  --fs: var(--fs-huge);\n  --lh: var(--lh-huge);\n  font-size: var(--fs);\n}\n.latex-document .size-Huge {\n  --fs: var(--fs-Huge);\n  --lh: var(--lh-Huge);\n  font-size: var(--fs);\n}\n\n/* ------------------------------------------------------------ logos & marks */\n\n.latex-document :is(.logo-tex, .logo-latex) {\n  white-space: nowrap;\n}\n\n/* L\\kern-.36em{\\sbox A}\\kern-.15em T\\kern-.1667em\\lower.5ex E\\kern-.125em X */\n.latex-document :is(.logo-a, .logo-e) {\n  /* Shifted visually without enlarging the line box (TeX boxes don't). */\n  line-height: 0;\n}\n\n.latex-document .logo-a {\n  font-size: 0.7em;\n  vertical-align: 0.22em;\n  margin-left: -0.36em;\n  margin-right: -0.15em;\n}\n\n.latex-document .logo-e {\n  vertical-align: -0.5ex;\n  margin-left: -0.1667em;\n  margin-right: -0.125em;\n}\n\n.latex-document .unresolved {\n  font-weight: bold;\n}\n\n.latex-document .footnote-mark {\n  font-size: 0.7em;\n  vertical-align: 0.5em;\n  line-height: 0;\n}\n\n/* ------------------------------------------------------------ footnotes */\n\n/* Collected at the end of the document until on-screen pagination exists. */\n.latex-document section.footnotes {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  --before: var(--footnotesep);\n  font-size: var(--fs);\n  /* \\footnotesize is under 12pt in every class size: TeX sets it in the\n     10pt design (cmr10), even in a 12pt document. */\n  font-family: 'LM Roman 10', serif;\n}\n\n/* \\footnoterule: a 0.4pt rule, 0.4\\columnwidth wide. */\n.latex-document section.footnotes::before {\n  content: '';\n  display: block;\n  width: 40%;\n  border-top: 0.4pt solid currentColor;\n  margin-bottom: 2.6pt;\n}\n\n.latex-document section.footnotes p {\n  text-indent: 0;\n}\n\n/* \\@makefntext: mark right-aligned in a 1.8em box. */\n.latex-document section.footnotes .footnote-mark {\n  display: inline-block;\n  width: 1.8em;\n  text-align: right;\n  vertical-align: baseline;\n  position: relative;\n  top: -0.5em;\n}\n\n/* ------------------------------------------------------------ math */\n\n/* MathML Core with Latin Modern Math (its OpenType MATH table drives the\n   layout); \\text{…} is set in the text font, as in LaTeX. */\n.latex-document math {\n  font-family: 'Latin Modern Math', math;\n}\n\n.latex-document mtext {\n  font-family: var(--rm-family), 'LM Roman 10', serif;\n}\n\n/*\n * Displays (equation, align, gather, \\[ \\]): \\abovedisplayskip before,\n * \\belowdisplayskip after (size1x.clo). A grid: one column per & cell so\n * columns line up across rows, between two flexible columns that centre\n * the whole display; the number sits at the right margin on its row's\n * baseline (amsmath's \\@eqnnum).\n */\n.latex-document .math-display {\n  --before: var(--displayskip);\n  display: grid;\n  grid-template-columns: 1fr repeat(var(--cells), auto) 1fr;\n  text-indent: 0;\n  text-align: left;\n}\n\n.latex-document .math-display + * {\n  --prev-after: var(--displayskip);\n}\n\n.latex-document .math-display.cols-1 {\n  --cells: 1;\n}\n.latex-document .math-display.cols-2 {\n  --cells: 2;\n}\n.latex-document .math-display.cols-3 {\n  --cells: 3;\n}\n.latex-document .math-display.cols-4 {\n  --cells: 4;\n}\n.latex-document .math-display.cols-5 {\n  --cells: 5;\n}\n.latex-document .math-display.cols-6 {\n  --cells: 6;\n}\n.latex-document .math-display.cols-7 {\n  --cells: 7;\n}\n.latex-document .math-display.cols-8 {\n  --cells: 8;\n}\n\n.latex-document .math-row {\n  grid-column: 1 / -1;\n  display: grid;\n  grid-template-columns: subgrid;\n  align-items: baseline;\n}\n\n/* amsmath separates rows by \\jot (3pt, latex.ltx) on top of \\baselineskip. */\n.latex-document .math-row + .math-row {\n  margin-top: var(--jot);\n}\n\n.latex-document .math-cell.c1 {\n  grid-column: 2;\n}\n.latex-document .math-cell.c2 {\n  grid-column: 3;\n}\n.latex-document .math-cell.c3 {\n  grid-column: 4;\n}\n.latex-document .math-cell.c4 {\n  grid-column: 5;\n}\n.latex-document .math-cell.c5 {\n  grid-column: 6;\n}\n.latex-document .math-cell.c6 {\n  grid-column: 7;\n}\n.latex-document .math-cell.c7 {\n  grid-column: 8;\n}\n.latex-document .math-cell.c8 {\n  grid-column: 9;\n}\n\n/* align pairs: right-aligned before each &, left-aligned after it. */\n.latex-document .math-cell:is(.c1, .c3, .c5, .c7) {\n  justify-self: end;\n}\n\n.latex-document .math-cell:is(.c2, .c4, .c6, .c8) {\n  justify-self: start;\n}\n\n/* One cell per row (equation, gather, \\[ \\]): centred. */\n.latex-document .math-display.cols-1 .math-cell {\n  justify-self: center;\n}\n\n/* multline: first line left, last line right, the rest centred. */\n.latex-document .math-display.multline .math-cell.first {\n  grid-column: 1 / -1;\n  justify-self: start;\n}\n\n.latex-document .math-display.multline .math-cell.last {\n  grid-column: 1 / -1;\n  justify-self: end;\n}\n\n.latex-document .eqno {\n  grid-column: -2;\n  justify-self: end;\n}\n\n/*\n * TeX puts \\bigopspacing5 (ξ13 = 0.1em in cmex10) above an upper limit and\n * below a lower one (TeXbook, Appendix G, rule 13a); MathML Core has no such\n * constant. Only in displays: inline, limits become scripts.\n */\n.latex-document .math-display :is(munderover, mover).limits {\n  padding-top: 0.1em;\n}\n\n.latex-document .math-display :is(munderover, munder).limits {\n  padding-bottom: 0.1em;\n}\n\n/* \\eqref and other upright text inside italic contexts. */\n.latex-document .up {\n  font-style: normal;\n}\n\n/* ------------------------------------------------------------ floats */\n\n/*\n * figure and table are shown where they are written (no floating; ADR 0012),\n * with \\intextsep above and below, as for [h] placement. LaTeX adds the\n * float box in its output routine, where no interline glue goes before it:\n * its top is the previous line's depth (a descender, 0.194em in cmr) +\n * \\intextsep below that baseline (the line's own -b margin takes b back),\n * as pdflatex measures (31.7pt to a caption baseline at 11pt). After it,\n * \\intextsep, then \\baselineskip from the depth of the line *before* the\n * float: LaTeX places in-text floats in its output routine, which leaves\n * the main list's \\prevdepth unchanged (latex.ltx, \\@addtocurcol).\n */\n.latex-document .float {\n  --before: calc(var(--intextsep) + 0.194em);\n}\n\n.latex-document .float + * {\n  --prev-after: calc(var(--intextsep) - 0.194em);\n}\n\n/*\n * A float ending in a caption ends, in CSS, at the caption's baseline (its\n * -b margin), but TeX's float box includes the caption's depth (a\n * descender, 0.194em; \\@endfloatbox ends with \\vskip\\z@skip), which cancels\n * the \\prevdepth term above: the gap is \\intextsep.\n */\n.latex-document\n  .float:not(.H):is(\n    :has(> .caption:last-child),\n    :has(> .centering:last-child > .caption:last-child)\n  )\n  + * {\n  --prev-after: var(--intextsep);\n}\n\n/*\n * float.sty's [H] puts the box in the main list where it is written\n * (\\float@endH: \\vskip\\intextsep \\box \\vskip\\intextsep). The box is\n * taller than \\baselineskip, so \\lineskip goes before it, after the\n * previous line's depth; after it \\prevdepth is 0 (the box ends with\n * \\vskip\\z@), so the next baseline is \\intextsep + \\baselineskip below.\n * Measured with \\showlists against fixtures/algorithm-basic (ADR 0016).\n */\n.latex-document .float.H {\n  --before: calc(var(--intextsep) + 0.194em + var(--lineskip));\n}\n\n.latex-document .float.H + * {\n  --prev-after: var(--intextsep);\n}\n\n/* Float bodies are parboxes: \\@parboxrestore sets \\parindent to 0. */\n.latex-document .float p {\n  text-indent: 0;\n}\n\n/* ------------------------------------------------------------ figures */\n\n/*\n * graphicx: an image is a box standing on the baseline, with no depth.\n * A float's vbox starts with its first line, without interline glue, so\n * an image that opens a float has its top at the float's top. (A line box\n * starts at its tallest content, the image, so margin 0 does that.)\n */\n.latex-document img.graphic {\n  vertical-align: baseline;\n}\n\n.latex-document\n  :is(.float, .float > .centering)\n  > p:first-child:has(> :is(img.graphic, .graphic-box, .placeholder)) {\n  --before: calc(-1 * var(--b));\n  --prev-after: calc(-1 * var(--b));\n}\n\n/* A quarter-turned image: the box is the turned size; TeX turns anticlockwise. */\n.latex-document .graphic-box {\n  display: inline-block;\n  position: relative;\n  vertical-align: baseline;\n}\n\n.latex-document .graphic-box > img {\n  position: absolute;\n  left: 50%;\n  top: 50%;\n  translate: -50% -50%;\n}\n\n.latex-document .rot-90 > img {\n  rotate: -90deg;\n}\n\n.latex-document .rot-180 > img {\n  rotate: 180deg;\n}\n\n.latex-document .rot-270 > img {\n  rotate: 90deg;\n}\n\n/*\n * A missing image, a PDF figure, or graphicx's draft mode: a 0.4pt frame\n * (\\fboxrule) of the image's size with its name, standing on the baseline\n * (overflow: hidden puts an inline-block's baseline at its bottom).\n */\n.latex-document .graphic.placeholder {\n  display: inline-block;\n  box-sizing: border-box;\n  overflow: hidden;\n  vertical-align: baseline;\n  border: 0.4pt solid currentColor;\n  align-content: center;\n  text-align: center;\n  text-indent: 0;\n  font-family: 'LM Mono 10', monospace;\n  font-size: 0.8em;\n  line-height: 1.2;\n  word-break: break-all;\n}\n\n/*\n * \\@makecaption: \\abovecaptionskip, then \"Table 1: text\", centred if it fits\n * on one line, otherwise a justified paragraph. A shrink-to-fit box does\n * exactly that: one line shrinks to its text, more fill the text width.\n */\n.latex-document .caption {\n  --before: var(--abovecaptionskip);\n  /* An hbox at natural spacing when it fits on one line. */\n  word-spacing: normal;\n  display: table;\n  margin-left: auto;\n  margin-right: auto;\n  text-indent: 0;\n  text-align: justify;\n}\n\n/*\n * The space after \"Table 1:\" comes after a colon, whose \\sfcode is 2000\n * (\\nonfrenchspacing), so TeX adds the font's extra space (fontdimen7,\n * 0.111em in Latin Modern) to the interword space.\n */\n.latex-document .caption-label {\n  margin-right: 0.111em;\n}\n\n/*\n * The first box of a float's vbox gets no interline glue: the caption's\n * baseline is \\abovecaptionskip + its line's height (an ascender, 0.694em\n * in cmr) below the float's top.\n */\n.latex-document :is(.float, .float > .centering) > .caption:first-child {\n  --before: calc(var(--abovecaptionskip) + 0.694em - var(--blh));\n}\n\n/* ------------------------------------------------------------ tabular */\n\n/*\n * tabular is a box: no strut around it, centred by \\centering like text.\n * Cells: \\tabcolsep each side; every row holds \\@arstrut (0.7/0.3 of\n * \\baselineskip above/below the baseline), done with an inline-block strut\n * and zero line-height text, so row baselines land where TeX puts them.\n * Rules are rows or columns of exact thickness (CSS borders under 1px round\n * up to a device pixel).\n */\n.latex-document .tabular {\n  /*\n   * A tall box after a line: the line's depth (a descender, 0.194em in cmr)\n   * + \\lineskip (1pt) below its baseline; the line's -b margin takes b back.\n   */\n  --before: calc(1pt + 0.194em);\n  line-height: 0;\n  text-indent: 0;\n}\n\n.latex-document .tabular table {\n  display: inline-table;\n  vertical-align: top;\n  border-collapse: collapse;\n  border-spacing: 0;\n}\n\n.latex-document .tabular td {\n  padding: 0 var(--tabcolsep);\n  line-height: 0;\n  vertical-align: baseline;\n  white-space: nowrap;\n}\n\n.latex-document .tabular tr:not([class]) > td::before {\n  content: '';\n  display: inline-block;\n  height: var(--lh);\n  vertical-align: calc(-0.3 * var(--lh));\n}\n\n.latex-document .tabular td.l {\n  text-align: left;\n}\n\n.latex-document .tabular td.c {\n  text-align: center;\n}\n\n.latex-document .tabular td.r {\n  text-align: right;\n}\n\n/* p{…}: a paragraph of the given width. */\n.latex-document .tabular td.p {\n  white-space: normal;\n  text-align: justify;\n  line-height: var(--lh);\n  vertical-align: top;\n}\n\n.latex-document .tabular td.p::before {\n  display: none;\n}\n\n.latex-document .tabular td.nopad-l {\n  padding-left: 0;\n}\n\n.latex-document .tabular td.nopad-r {\n  padding-right: 0;\n}\n\n.latex-document .tabular td.sep {\n  padding: 0;\n}\n\n.latex-document .tabular td.vrule {\n  width: var(--arrayrulewidth);\n  min-width: var(--arrayrulewidth);\n  padding: 0;\n  background: currentColor;\n}\n\n.latex-document .tabular td.vgap {\n  width: var(--doublerulesep);\n  padding: 0;\n}\n\n.latex-document .tabular tr[class] > td {\n  padding: 0;\n}\n\n.latex-document .tabular tr.hline > td,\n.latex-document .tabular tr.cline > td {\n  height: var(--arrayrulewidth);\n}\n\n.latex-document .tabular tr.hline > td,\n.latex-document .tabular tr.cline > td.rule {\n  background: currentColor;\n}\n\n.latex-document .tabular tr.hgap > td {\n  height: var(--doublerulesep);\n}\n\n/* booktabs: \\abovetopsep (0), \\heavyrulewidth .08em, \\belowrulesep .65ex. */\n.latex-document .tabular tr.toprule > td {\n  height: calc(0.08em + 0.65ex);\n  background: linear-gradient(currentColor, currentColor) left top / 100% 0.08em\n    no-repeat;\n}\n\n/* \\aboverulesep .4ex, \\lightrulewidth .05em, \\belowrulesep .65ex. */\n.latex-document .tabular tr.midrule > td {\n  height: calc(0.4ex + 0.05em + 0.65ex);\n  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%\n    0.05em no-repeat;\n}\n\n/* \\aboverulesep .4ex, \\heavyrulewidth .08em, \\belowbottomsep 0. */\n.latex-document .tabular tr.bottomrule > td {\n  height: calc(0.4ex + 0.08em);\n  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%\n    0.08em no-repeat;\n}\n\n/* \\cmidrule: .4ex, \\cmidrulewidth .03em, .65ex; trims of \\cmidrulekern .5em. */\n.latex-document .tabular tr.cmidrule > td {\n  height: calc(0.4ex + 0.03em + 0.65ex);\n}\n\n.latex-document .tabular tr.cmidrule > td.rule {\n  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%\n    0.03em no-repeat;\n}\n\n.latex-document .tabular tr.cmidrule > td.rule.trim-l {\n  background-position-x: 0.5em;\n  background-size: calc(100% - 0.5em) 0.03em;\n}\n\n.latex-document .tabular tr.cmidrule > td.rule.trim-r {\n  background-size: calc(100% - 0.5em) 0.03em;\n}\n\n.latex-document .tabular tr.cmidrule > td.rule.trim-l.trim-r {\n  background-size: calc(100% - 1em) 0.03em;\n}\n\n/* ------------------------------------------------------------ contents */\n\n/*\n * \\tableofcontents (article.cls): \\l@section is bold with a 1.5em number\n * box and \\addvspace{1em} before; \\l@subsection is \\@dottedtocline{2}\n * {1.5em}{2.3em}, \\l@subsubsection {3}{3.8em}{3.2em}. Page numbers sit\n * in a \\@pnumwidth (1.55em) box at the right.\n */\n.latex-document .toc p {\n  display: flex;\n  align-items: baseline;\n  text-indent: 0;\n  text-align: left;\n}\n\n.latex-document .toc-section {\n  --before: var(--em-normal);\n  font-weight: bold;\n}\n\n.latex-document .toc-num {\n  flex: none;\n  width: 1.5em;\n}\n\n.latex-document .toc-subsection {\n  padding-left: 1.5em;\n}\n\n.latex-document .toc-subsection .toc-num {\n  width: 2.3em;\n}\n\n.latex-document .toc-subsubsection {\n  padding-left: 3.8em;\n}\n\n.latex-document .toc-subsubsection .toc-num {\n  width: 3.2em;\n}\n\n/* \\@dottedtocline's leaders: a dot every 4.5mu (0.25em). */\n.latex-document .toc-leaders {\n  flex: 1;\n  align-self: baseline;\n  height: 0.2em;\n  margin: 0 0.5em;\n  background: radial-gradient(circle, currentColor 0.04em, transparent 0.05em)\n    left bottom / 0.25em 0.2em repeat-x;\n}\n\n.latex-document .toc-page {\n  flex: none;\n  min-width: 1.55em;\n  margin-left: auto;\n  text-align: right;\n}\n\n/* ------------------------------------------------------------ print */\n\n@media print {\n  html,\n  body {\n    background: none;\n    padding: 0;\n  }\n\n  /* @page supplies the margins; the page box is exactly the text block. */\n  .latex-page {\n    width: var(--text-width);\n    min-height: 0;\n    margin: 0;\n    padding: 0;\n    box-shadow: none;\n    transform: none;\n  }\n}\n\n/* ------------------------------------------------------------ bibliography */\n\n/*\n * thebibliography is a list after \\section*{\\refname}. natbib sets\n * \\itemsep = \\bibsep (= \\@listi's \\itemsep + \\parsep) and \\parsep = 0, so\n * the gap between entries is the ordinary li + li rule. Classic article\n * keeps \\@listi's values: the same sum.\n */\n.latex-document ul.thebibliography > li > p {\n  text-indent: 0;\n}\n\n/* Author–year (natbib): \\leftmargin = \\bibhang = 1em, \\itemindent = -1em. */\n.latex-document ul.thebibliography.authoryear {\n  --lm: 1em;\n}\n\n.latex-document ul.thebibliography.authoryear > li > p {\n  text-indent: -1em;\n}\n\n/*\n * Numbered: \\labelwidth = width of \\@biblabel{#1} = \"[#1]\",\n * \\leftmargin = \\labelwidth + \\labelsep. In Latin Modern every digit is\n * 1ch wide and each bracket 0.556ch (LM Roman 10: 278/500; 12: 272/490).\n */\n.latex-document ul.thebibliography[class*='labels-'] {\n  --lm: calc(var(--label-chars) * 1ch + 1.111ch + var(--labelsep));\n}\n.latex-document ul.thebibliography.labels-1 {\n  --label-chars: 1;\n}\n.latex-document ul.thebibliography.labels-2 {\n  --label-chars: 2;\n}\n.latex-document ul.thebibliography.labels-3 {\n  --label-chars: 3;\n}\n.latex-document ul.thebibliography.labels-4 {\n  --label-chars: 4;\n}\n.latex-document ul.thebibliography.labels-5 {\n  --label-chars: 5;\n}\n.latex-document ul.thebibliography.labels-6 {\n  --label-chars: 6;\n}\n\n/* natbib's \\newblock: \\hskip .11em on top of the interword space. */\n.latex-document .newblock {\n  margin-left: 0.11em;\n}\n\n/* ------------------------------------------------------------ listings */\n\n/*\n * listings (listings.sty, lstmisc.sty). \\lst@aboveskip and \\lst@belowskip\n * are \\medskipamount; a caption adds \\abovecaptionskip and\n * \\belowcaptionskip, both \\smallskipamount in listings. Lines follow each\n * other at \\baselineskip, like any paragraph.\n */\n.latex-document .lstlisting > .lst-code:first-child > .lst-line:first-child {\n  --before: var(--medskip);\n}\n\n.latex-document .lstlisting > .lst-caption:first-child {\n  --before: calc(var(--medskip) + var(--smallskip));\n}\n\n.latex-document .lst-caption + .lst-code > .lst-line:first-child,\n.latex-document .lst-code + .lst-caption {\n  --before: var(--smallskip);\n}\n\n.latex-document .lstlisting + * {\n  --prev-after: var(--medskip);\n}\n\n.latex-document .lstlisting:has(> .lst-caption.below) + * {\n  --prev-after: calc(var(--medskip) + var(--smallskip));\n}\n\n/* Each line is an \\hbox: no indent, spaces as written, never broken. */\n.latex-document .lst-line {\n  position: relative;\n  text-indent: 0;\n  text-align: left;\n  white-space: pre;\n  word-spacing: normal;\n  hyphens: none;\n}\n\n/*\n * Fixed columns: a unit of n characters is a box n × basewidth wide; the\n * renderer places each character inside it as \\lst@FillFixed's \\hss\n * would (inline widths and margins, from the CM metrics).\n */\n.latex-document .lst-u {\n  display: inline-block;\n  font-kerning: none;\n  font-variant-ligatures: none;\n}\n\n.latex-document .lst-sp {\n  display: inline-block;\n}\n\n/*\n * A visible space (showstringspaces): pdfTeX prints \\char32. In cmtt that\n * is ␣ (drawn here: LM Mono's subset has no U+2423); in cmr it is the short\n * \"suppress\" stroke.\n */\n.latex-document .lst-vs {\n  display: inline-block;\n  width: 0.2778em;\n  height: 0.04em;\n  vertical-align: 0.22em;\n  background: currentColor;\n  rotate: -20deg;\n}\n\n.latex-document .tt .lst-vs,\n.latex-document .lst-vs:is(.tt *) {\n  box-sizing: border-box;\n  width: 0.4em;\n  height: 0.22em;\n  margin: 0 0.0625em;\n  vertical-align: -0.1em;\n  background: none;\n  rotate: none;\n  border: 0.045em solid currentColor;\n  border-top: 0;\n}\n\n/*\n * Line numbers: \\llap{\\normalfont numberstyle{n}\\kern numbersep} at the\n * line's start (numbers=left), or after \\linewidth + numbersep (right).\n * A zero-width box whose content hangs out; line-height 0 so a smaller\n * numberstyle never grows the line.\n */\n.latex-document .lst-num {\n  display: inline-flex;\n  width: 0;\n  justify-content: flex-end;\n  margin: 0 var(--lst-numbersep) 0 calc(-1 * var(--lst-numbersep));\n  line-height: 0;\n  vertical-align: baseline;\n  font-family: var(--rm-family), serif;\n  font-weight: normal;\n  font-style: normal;\n  white-space: nowrap;\n}\n\n.latex-document .lst-num.right {\n  justify-content: flex-start;\n  margin: 0;\n  left: calc(100% + var(--lst-numbersep));\n  position: relative;\n}\n\n/*\n * Framed listings, measured against pdflatex (fixtures/listings-basic):\n * the first baseline is \\lineskip + framerule + framesep + 0.7 \\baselineskip\n * below \\lst@aboveskip; after the frame, the next baseline is \\lst@belowskip\n * + its \\baselineskip below the last line's strut depth (0.3 \\baselineskip),\n * the frame's own rule and sep not counting.\n */\n.latex-document\n  .lstlisting\n  > .lst-code[class*='frame-']:first-child\n  > .lst-line:first-child {\n  --before: calc(\n    var(--medskip) + 1pt + var(--lst-framerule) + var(--lst-framesep) - 0.3 *\n      var(--blh)\n  );\n}\n\n.latex-document .lst-code[class*='frame-'] {\n  padding-bottom: calc(0.3 * var(--lh));\n}\n\n/*\n * Frames: listings draws the side rules per line, each over the line's\n * strut box (0.7/0.3 \\baselineskip around the baseline), with framesep\n * and framerule outside \\linewidth; the top and bottom rules close the\n * box framesep beyond the first and last lines. Rules are gradients of\n * exact thickness (borders under 1px round up).\n */\n.latex-document .lst-code[class*='frame-'] > .lst-line::before {\n  --out: calc(var(--lst-framesep) + var(--lst-framerule));\n  content: '';\n  position: absolute;\n  top: calc(0.3 * var(--blh) - var(--b));\n  height: var(--blh);\n  left: calc(-1 * var(--out));\n  right: calc(-1 * var(--out));\n  pointer-events: none;\n}\n\n.latex-document .lst-code.frame-single > .lst-line::before,\n.latex-document .lst-code.frame-leftline > .lst-line::before {\n  background: linear-gradient(currentColor, currentColor) left /\n    var(--lst-framerule) 100% no-repeat;\n}\n\n.latex-document .lst-code.frame-single > .lst-line::before {\n  background:\n    linear-gradient(currentColor, currentColor) left / var(--lst-framerule) 100%\n      no-repeat,\n    linear-gradient(currentColor, currentColor) right / var(--lst-framerule)\n      100% no-repeat;\n}\n\n.latex-document\n  .lst-code:is(.frame-single, .frame-lines, .frame-topline)\n  > .lst-line:first-child::before {\n  top: calc(0.3 * var(--blh) - var(--b) - var(--out));\n  height: calc(var(--blh) + var(--out));\n  border-top: 0 solid;\n  box-shadow: inset 0 var(--lst-framerule) currentColor;\n}\n\n.latex-document\n  .lst-code:is(.frame-single, .frame-lines, .frame-bottomline)\n  > .lst-line:last-child::before {\n  height: calc(var(--blh) + var(--out));\n  box-shadow: inset 0 calc(-1 * var(--lst-framerule)) currentColor;\n}\n\n.latex-document\n  .lst-code:is(.frame-single, .frame-lines)\n  > .lst-line:only-child::before {\n  height: calc(var(--blh) + 2 * var(--out));\n  box-shadow:\n    inset 0 var(--lst-framerule) currentColor,\n    inset 0 calc(-1 * var(--lst-framerule)) currentColor;\n}\n\n/* ------------------------------------------------------------ algorithms */\n\n/*\n * algorithmic (algorithmicx.sty) is a list (ADR 0016): \\itemsep, \\parsep\n * and \\partopsep 0, \\topsep 0.2em, \\labelsep 0.5em, \\labelwidth 1.2em\n * when numbered ([n], n > 0) and 0.5em when not, \\leftmargin =\n * \\labelwidth + \\labelsep; \\algorithmicindent 1.5em per level. Each line\n * is an \\item: its label hangs in the margin; \\hskip\\ALG@tlm indents the\n * text by its depth (only the first line, should it wrap).\n */\n.latex-document .algorithmic {\n  --alg-labelwidth: 0.5em;\n  --before: 0.2em;\n}\n\n.latex-document .algorithmic.numbered {\n  --alg-labelwidth: 1.2em;\n}\n\n.latex-document .algorithmic + * {\n  --prev-after: 0.2em;\n}\n\n.latex-document .alg-line {\n  --alg-leftmargin: calc(var(--alg-labelwidth) + 0.5em);\n  padding-left: var(--alg-leftmargin);\n  text-indent: 0;\n  /* Items set at natural spacing; ragged when it wraps (\\parfillskip). */\n  word-spacing: normal;\n  hyphens: manual;\n}\n\n.latex-document .alg-text {\n  margin-left: calc(var(--alg-depth, 0) * 1.5em);\n}\n\n/*\n * \\alglinenumber: \\footnotesize n:, right-aligned in \\labelwidth, then\n * \\labelsep. A zero-net-width box (line-height 0, so the smaller size\n * never moves the line).\n */\n.latex-document .alg-num {\n  display: inline-flex;\n  justify-content: flex-end;\n  width: var(--alg-labelwidth);\n  margin: 0 0.5em 0 calc(-1 * var(--alg-leftmargin));\n  line-height: 0;\n  vertical-align: baseline;\n  white-space: nowrap;\n}\n\n/*\n * \\Require/\\Ensure: \\item[\\textbf{Require:}], wider than \\labelwidth, so\n * it starts at the line's start and the text follows after \\labelsep.\n */\n.latex-document .alg-label {\n  /* Its TeX width is set inline (src/render/extent.ts textWidth). */\n  display: inline-block;\n  white-space: nowrap;\n  margin: 0 0.5em 0 calc(-1 * var(--alg-leftmargin));\n}\n\n/* \\algorithmiccomment: \\hfill\\(\\triangleright\\) text, flush right. */\n.latex-document .alg-comment {\n  float: right;\n}\n\n/*\n * cmmi10's \\triangleright is a small open triangle: 0.5em wide, from\n * 0.035em to 0.465em (tftopl). Latin Modern Math has none that small: its\n * U+25B7 spans −0.178em to 0.678em, 0.858em wide (U+25B9, unicode-math's\n * \\smalltriangleright, is not in the font). Half size, raised 0.124em and\n * widened to 0.5em matches cmmi's box.\n */\n.latex-document .alg-comment > math:first-child {\n  font-size: 50%;\n  vertical-align: 0.248em;\n  margin-right: 0.142em;\n}\n\n/*\n * The algorithm float (algorithm.sty, float.sty \\fs@ruled):\n *   \\hrule height.8pt \\kern2pt, the caption, \\kern2pt\\hrule\\kern2pt,\n *   the body, \\kern2pt\\hrule.\n * After a rule \\prevdepth is −1000pt, so no interline glue: the caption's\n * and the first line's baselines sit their own height below (--cap-h,\n * --alg-h, from the glyphs; src/render/extent.ts), and each rule sits its\n * line's depth (--cap-d, --alg-d) below. The body is a minipage\n * (\\@setminipage): no \\topsep above its list, \\topsep below it.\n */\n.latex-document .float.algorithm {\n  /* Rules of exact thickness: a border would be rounded to device pixels. */\n  background: linear-gradient(currentColor, currentColor) top / 100%\n    var(--ruled-top) no-repeat;\n  padding-top: calc(var(--ruled-top) + var(--ruled-kern));\n}\n\n/*\n * The caption's baseline sits its height below the kern. Negative skips\n * must set --prev-after too: the margin takes the larger of the two.\n */\n.latex-document .float.algorithm > .alg-caption:first-child {\n  --before: calc(var(--cap-h) - var(--blh));\n  --prev-after: var(--before);\n  display: block;\n  margin-left: 0;\n  margin-right: 0;\n}\n\n/*\n * \\floatc@ruled: {\\bfseries Algorithm n} text: no colon, no extra space;\n * the label in a box of its TeX width.\n */\n.latex-document .alg-caption .caption-label {\n  display: inline-block;\n  white-space: nowrap;\n  margin-right: 0;\n}\n\n.latex-document .float.algorithm > .algorithmic {\n  --before: 0pt;\n  background: linear-gradient(currentColor, currentColor) bottom / 100%\n    var(--hrule) no-repeat;\n  padding-bottom: calc(var(--alg-d) + 0.2em + var(--ruled-kern) + var(--hrule));\n}\n\n/* \\@fs@mid after the caption: \\kern2pt \\hrule \\kern2pt. */\n.latex-document .float.algorithm > .alg-caption + .algorithmic {\n  --before: calc(var(--cap-d) + var(--ruled-kern));\n}\n\n/* [H] with no caption still has it (\\@floatcapt is \\vbox{}, not void). */\n.latex-document .float.algorithm.H.nocaption > .algorithmic {\n  --before: var(--ruled-kern);\n}\n\n.latex-document .float.algorithm > .alg-caption + .algorithmic,\n.latex-document .float.algorithm.H.nocaption > .algorithmic {\n  background:\n    linear-gradient(currentColor, currentColor) top / 100% var(--hrule)\n      no-repeat,\n    linear-gradient(currentColor, currentColor) bottom / 100% var(--hrule)\n      no-repeat;\n  padding-top: calc(var(--hrule) + var(--ruled-kern));\n}\n\n.latex-document .float.algorithm > .algorithmic > .alg-line:first-child {\n  --before: calc(var(--alg-h) - var(--blh));\n  --prev-after: var(--before);\n}\n\n/* ------------------------------------------------------------ elsarticle */\n\n/*\n * elsarticle.cls (ADR 0018), preprint mode. Every skip below is the class's\n * own, checked against fixtures/elsarticle-basic.\n *\n * Title block (\\pprintMaketitle, in a center environment): \\Large title,\n * \\vskip18pt, \\normalsize authors, \\vskip10pt, \\footnotesize\\itshape\n * addresses, \\vskip36pt, \\hrule, \\vskip12pt, the abstract and keyword boxes\n * each followed by \\vskip10pt, \\hrule, \\vskip12pt. A rule leaves no\n * interline glue, and the unboxed abstract and keywords bring none either,\n * so those skips run from the previous line's depth (a descender, 0.194em)\n * to the next line's height (an ascender, 0.694em).\n */\n.latex-document .els-frontmatter {\n  text-align: center;\n  hyphens: manual;\n}\n\n.latex-document .els-title {\n  --bfs: var(--fs-Large);\n  --blh: var(--lh-Large);\n  word-spacing: normal;\n  font-family: 'LM Roman 17', 'LM Roman 12', serif;\n}\n\n.latex-document .els-authors {\n  --before: 18pt;\n  word-spacing: normal;\n}\n\n.latex-document .els-authors .author {\n  display: inline;\n  padding: 0;\n}\n\n.latex-document .els-authors .author + .author {\n  margin-left: 0;\n}\n\n/*\n * \\textsuperscript: math's superscript, in \\sf@size (8pt for 12pt text,\n * 7pt for 10pt), raised by cmsy's sup1 (\\fontdimen13, 0.413 of the size).\n */\n.latex-document .els-frontmatter sup {\n  font-size: calc(var(--sf-ratio, 0.7) * var(--fs));\n  vertical-align: calc(0.4129 * var(--fs));\n  line-height: 0;\n}\n\n.latex-document .els-authors sup {\n  --sf-ratio: calc(var(--fs-scriptsize) / var(--fs));\n}\n\n.latex-document .els-addresses {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  font-style: italic;\n  /* cmti10: the 10pt design, whatever the document size. */\n  font-family: 'LM Roman 10', serif;\n  /*\n   * Unhinted, unsnapped glyph advances: the CI browser otherwise rounds each\n   * advance to a whole pixel, which moves these long centred lines by up to\n   * 1.5pt (measured; with it the pinned image matches the host).\n   */\n  text-rendering: geometricPrecision;\n}\n\n.latex-document .els-addresses > p:first-child {\n  --before: 10pt;\n}\n\n.latex-document .els-addresses > p {\n  text-indent: 0;\n  text-align: center;\n  /* Centred lines keep their natural spaces (no justification shrink). */\n  word-spacing: normal;\n}\n\n.latex-document .els-rule {\n  box-sizing: border-box;\n  height: 0.4pt;\n  margin: calc(10pt + 0.194em) 0 0;\n  border: 0;\n  background: currentColor;\n}\n\n.latex-document .els-addresses + .els-rule {\n  margin-top: calc(36pt + 0.194 * var(--fs-footnotesize));\n}\n\n.latex-document .els-rule + * > .els-abstract-title:first-child,\n.latex-document .els-rule + .els-keywords {\n  --before: calc(12pt + 0.694em - var(--blh));\n}\n\n.latex-document .els-abstract {\n  display: flow-root;\n  text-align: justify;\n}\n\n.latex-document .els-abstract-title {\n  font-weight: bold;\n  text-align: left;\n  text-indent: 0;\n}\n\n/* \"Abstract\" \\par\\medskip, then the text. */\n.latex-document .els-abstract-title + p {\n  --before: var(--medskip);\n}\n\n.latex-document .els-abstract + .els-keywords {\n  --before: calc(10pt + 0.194em + 0.694em - var(--blh));\n}\n\n/* Keywords are \\raggedright. */\n.latex-document .els-keywords {\n  text-align: left;\n  text-indent: 0;\n  word-spacing: normal;\n}\n\n/* The title opens the page: its baseline is \\topskip down, like a heading's. */\n.latex-document > .els-frontmatter:first-child > .els-title:first-child {\n  margin-top: calc(var(--lh) - var(--blh) + var(--b));\n}\n\n/* After the title block: \\hrule\\vskip12pt, then \\section's 18pt replaces\n   the 12pt (\\addvspace), counted from the rule. */\n.latex-document .els-frontmatter + * {\n  --prev-after: 0pt;\n}\n\n.latex-document.elsarticle .els-frontmatter + h2 {\n  --before: calc(18pt + 0.694em - var(--blh));\n}\n\n/*\n * Headings (elsarticle.cls \\section …): the normal size, bold sections and\n * italic subsections, the number followed by a dot and \\hskip 0.5em (in the\n * heading font's quad). Skips 18pt/9pt, 12pt/3pt, 12pt/1pt.\n */\n.latex-document.elsarticle h2,\n.latex-document.elsarticle h3,\n.latex-document.elsarticle h4 {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  font-family: var(--rm-family), serif;\n}\n\n.latex-document.elsarticle h2 {\n  --before: 18pt;\n}\n\n.latex-document.elsarticle :is(h3, h4) {\n  --before: 12pt;\n  font-weight: normal;\n  font-style: italic;\n}\n\n.latex-document.elsarticle h2 .secnum {\n  margin-right: calc(0.5em * var(--quad-bf));\n}\n\n.latex-document.elsarticle :is(h3, h4) .secnum {\n  margin-right: calc(0.5em * var(--quad-it));\n}\n\n.latex-document.elsarticle h2 + * {\n  --prev-after: 9pt;\n}\n\n.latex-document.elsarticle h3 + * {\n  --prev-after: 3pt;\n}\n\n.latex-document.elsarticle h4 + * {\n  --prev-after: 1pt;\n}\n\n.latex-document .els-email {\n  text-indent: 0;\n}\n", Ea = 24, Da = class {
	frame;
	page = null;
	geometryStyle = null;
	preprintStyle = null;
	geometry = null;
	title = "document";
	bstStyles = null;
	lstLanguages = null;
	inputs;
	onRendered;
	constructor(e, t, n = () => {}) {
		this.frame = e, this.inputs = t, this.onRendered = n;
	}
	start() {
		return new Promise((e) => {
			let t = () => {
				this.setUpFrameDocument(), this.render(), new ResizeObserver(() => requestAnimationFrame(() => this.fitToPane())).observe(this.frame), new ResizeObserver(() => requestAnimationFrame(() => this.trackPageHeight())).observe(this.page), this.ensureStyles().then(() => this.render()), e();
			}, n = this.frame.contentDocument;
			n?.compatMode === "CSS1Compat" && n.readyState === "complete" ? t() : this.frame.addEventListener("load", t, { once: !0 });
		});
	}
	setUpFrameDocument() {
		let e = this.frame.contentDocument;
		if (!e) return;
		e.documentElement.lang = "en";
		let t = e.createElement("meta");
		t.setAttribute("charset", "utf-8");
		let n = e.createElement("style");
		n.textContent = Ii(ga), this.geometryStyle = e.createElement("style");
		let r = e.createElement("style");
		r.textContent = Ta, this.preprintStyle = e.createElement("style"), this.preprintStyle.dataset.preprint = "", e.head.replaceChildren(t, n, this.geometryStyle, r, this.preprintStyle), this.page = e.createElement("div"), this.page.className = "latex-page", e.body.replaceChildren(this.page), this.frame.contentWindow?.addEventListener("keydown", (e) => {
			Oa(e) && (e.preventDefault(), this.print());
		});
	}
	fitToPane() {
		if (!this.page) return;
		let e = this.page.ownerDocument.documentElement, t = va(this.frame.clientWidth, this.page.offsetWidth, Ea);
		e.style.setProperty("--preview-zoom", String(t));
	}
	trackPageHeight() {
		this.page && this.page.ownerDocument.documentElement.style.setProperty("--page-height", `${this.page.offsetHeight}px`);
	}
	async ensureStyles() {
		this.bstStyles ??= await xa();
	}
	render(e) {
		if (!this.page) return;
		let t = this.inputs(), n = e ?? t.source;
		if (!this.bstStyles && /\\bibliography\b/.test(n)) return;
		if (!this.lstLanguages && wa(n)) {
			Ca().then((t) => {
				this.lstLanguages = t, this.render(e);
			});
			return;
		}
		let r = fi(n, {
			bibFiles: t.bibFiles,
			bstStyles: this.bstStyles ?? {},
			images: t.images,
			lstLanguages: this.lstLanguages ?? {}
		});
		this.geometry = r.geometry;
		let i = Bi(r.geometry) + (r.firstPageFooter ? `\n${Wi(r.firstPageFooter, r.geometry)}` : "");
		this.geometryStyle && this.geometryStyle.textContent !== i && (this.geometryStyle.textContent = i, queueMicrotask(() => this.fitToPane())), this.title = r.title || "document", this.page.replaceChildren(ki(r.tree, this.page.ownerDocument)), this.onRendered(n, r);
	}
	async print(e = {}) {
		let t = this.frame.contentWindow, n = this.frame.contentDocument;
		if (!t || !n) return;
		await this.ensureStyles(), wa(e.source ?? this.inputs().source) && (this.lstLanguages ??= await Ca());
		let r = e.source !== void 0;
		r && this.render(e.source), e.stamp && this.geometry && this.preprintStyle && (this.preprintStyle.textContent = Ui(e.stamp, this.geometry)), n.title = e.title ?? this.title, e.stamp && await Promise.all(Vi.map((e) => n.fonts.load(e).catch(() => []))), await n.fonts.ready, await Promise.all([...n.images].map((e) => e.decode().catch(() => void 0))), t.focus();
		try {
			t.print();
		} finally {
			this.preprintStyle && (this.preprintStyle.textContent = ""), r && this.render();
		}
	}
};
function Oa(e) {
	return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "p";
}
//#endregion
//#region src/embed/embed-images.ts
var ka = class {
	seen = /* @__PURE__ */ new Map();
	create;
	revoke;
	constructor(e = (e) => URL.createObjectURL(e), t = (e) => URL.revokeObjectURL(e)) {
		this.create = e, this.revoke = t;
	}
	async update(e) {
		let t = {}, n = /* @__PURE__ */ new Set();
		for (let [r, i] of Object.entries(e)) {
			n.add(i);
			let e = this.seen.get(i);
			if (!e) {
				let t = zn(new Uint8Array(await i.arrayBuffer()));
				e = {
					url: t ? this.create(i) : "",
					info: t
				}, this.seen.set(i, e);
			}
			e.info && (t[r] = {
				url: e.url,
				info: e.info
			});
		}
		for (let [e, t] of this.seen) n.has(e) || (t.url && this.revoke(t.url), this.seen.delete(e));
		return t;
	}
};
//#endregion
//#region src/util/debounce.ts
function Aa(e, t) {
	let n;
	return (...r) => {
		n !== void 0 && clearTimeout(n), n = setTimeout(() => {
			n = void 0, e(...r);
		}, t);
	};
}
//#endregion
//#region src/embed/upgrade-properties.ts
function ja(e, t) {
	let n = e;
	for (let r of t) {
		if (!Object.prototype.hasOwnProperty.call(e, r)) continue;
		let t = n[r];
		delete n[r], n[r] = t;
	}
}
//#endregion
//#region src/components/latex-document/latex-document.html?raw
var Ma = "<!--\n  srcdoc gives the preview a doctype, so it (and the printed PDF) is laid out\n  in standards mode; a bare about:blank iframe is in quirks mode.\n-->\n<iframe\n  class=\"frame\"\n  title=\"Document preview\"\n  srcdoc=\"<!doctype html><html lang='en'><head></head><body></body></html>\"\n></iframe>\n", Na = ":host {\n  display: flex;\n}\n\n:host .frame {\n  flex: 1;\n  width: 100%;\n  border: none;\n  background: #e5e7eb;\n}\n", Pa = 150, Fa = class extends e {
	static tagName = "latex-document";
	preview = null;
	#e = "";
	#t = {};
	#n = {};
	#r = {};
	#i = new ka();
	#a = null;
	#o = Aa(() => this.preview?.render(), Pa);
	constructor() {
		super(Ma, Na);
	}
	get source() {
		return this.#e;
	}
	set source(e) {
		e !== this.#e && (this.#e = e, this.#o());
	}
	get bibFiles() {
		return this.#t;
	}
	set bibFiles(e) {
		this.#t = e, this.#o();
	}
	get images() {
		return this.#n;
	}
	set images(e) {
		this.#n = e, this.#i.update(e).then((t) => {
			this.#n === e && (this.#r = t, this.#o());
		});
	}
	init() {
		ja(this, [
			"source",
			"bibFiles",
			"images"
		]), this.preview = new Da(this.querySelector("iframe"), () => ({
			source: this.#e,
			bibFiles: this.#t,
			images: this.#r
		}), (e, t) => this.dispatchEvent(new CustomEvent("latex-rendered", {
			bubbles: !0,
			detail: {
				source: e,
				diagnostics: t.diagnostics,
				renderDiagnostics: t.renderDiagnostics,
				title: t.title || "document"
			}
		}))), this.#a = this.preview.start();
	}
	async ready() {
		await this.#a, this.preview?.render();
	}
	async print(e = {}) {
		await this.ready(), await this.preview?.print(e);
	}
};
customElements.get(Fa.tagName) || customElements.define(Fa.tagName, Fa);
//#endregion
//#region src/store/diagnostics-merge.ts
function Ia(e, t) {
	let n = e.language ? [e, e.language] : [e];
	if (n.some((e) => e.source !== t)) return null;
	let r = /* @__PURE__ */ new Set();
	return n.flatMap((e) => e.diagnostics).filter((e) => {
		let t = `${e.code} ${e.range.start} ${e.range.end} ${e.message}`;
		return !r.has(t) && (r.add(t), !0);
	}).sort((e, t) => e.range.start - t.range.start || e.range.end - t.range.end || e.code.localeCompare(t.code));
}
new Intl.Segmenter("en", { granularity: "word" });
//#endregion
//#region src/workers/language-protocol.ts
var La = (e) => typeof e == "object" && !!e;
function Ra(e) {
	return La(e) && e.type === "diagnostics" && typeof e.version == "number" && Array.isArray(e.diagnostics);
}
function za(e) {
	return La(e) && e.type === "library" && typeof e.version == "number" && Array.isArray(e.entries);
}
//#endregion
//#region src/workers/language-client.ts
var Ba = class {
	worker;
	onResult;
	version = 0;
	source = null;
	library = null;
	libraryVersion = 0;
	index = null;
	constructor(e, t) {
		this.worker = e, this.onResult = t, e.addEventListener("message", (e) => this.receive(e.data));
	}
	analyze(e) {
		if (!this.worker || e === this.source) return;
		this.source = e;
		let t = {
			type: "analyze",
			version: ++this.version,
			source: e
		};
		this.worker.postMessage(t);
	}
	setLibrary(e) {
		if (!this.worker || e === this.library) return;
		this.library = e, this.index = null;
		let t = {
			type: "library",
			version: ++this.libraryVersion,
			sources: e
		};
		this.worker.postMessage(t);
	}
	entries() {
		return this.index;
	}
	dispose() {
		this.worker?.terminate(), this.worker = null;
	}
	receive(e) {
		za(e) ? e.version === this.libraryVersion && (this.index = e.entries) : Ra(e) && e.version === this.version && this.source !== null && this.onResult(this.source, e.diagnostics);
	}
}, Va = "<div class=\"host\" data-loading=\"true\"></div>\n", Ha = ":host {\n  display: flex;\n  min-height: 0;\n  position: relative;\n}\n\n:host .host {\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  /* Monaco measures its container; keep it a real box. */\n  position: relative;\n  overflow: hidden;\n}\n", Ua = 100, Wa = class extends e {
	static tagName = "latex-source-editor";
	editor = null;
	#e = "";
	#t = !1;
	#n = null;
	#r = null;
	#i = null;
	#a = Aa(() => this.#i?.analyze(this.value), Ua);
	#o = null;
	constructor() {
		super(Va, Ha);
	}
	get value() {
		return this.editor?.getValue() ?? this.#e;
	}
	set value(e) {
		this.#e = e, this.editor && this.editor.getValue() !== e && this.editor.setValue(e), this.#a();
	}
	get readOnly() {
		return this.#t;
	}
	set readOnly(e) {
		this.#t = e, this.editor?.setReadOnly(e);
	}
	set renderDiagnostics(e) {
		this.#n = e, this.#l();
	}
	init() {
		ja(this, [
			"value",
			"readOnly",
			"renderDiagnostics"
		]), this.#c(), this.#o = this.#s();
	}
	whenLoaded() {
		return this.#o ?? Promise.resolve();
	}
	insert(e) {
		this.editor?.insert(e);
	}
	focus() {
		this.editor?.focus();
	}
	async #s() {
		let e = this.querySelector(".host"), { createLatexEditor: t } = await import("./monaco-D6dpat0b.js");
		this.editor = t(e, this.#e, (e) => {
			this.#e = e, this.#a(), this.dispatchEvent(new CustomEvent("latex-change", {
				bubbles: !0,
				detail: e
			}));
		}), this.editor.setReadOnly(this.#t), e.removeAttribute("data-loading"), this.#l();
	}
	#c() {
		if (typeof Worker < "u") try {
			let e = new Worker(new URL(
				/* @vite-ignore */
				new URL("assets/language.worker-BZnzH8Do.js", import.meta.url).href,
				"" + import.meta.url
			), {
				type: "module",
				name: "language"
			}), t = new Ba(e, (e, t) => {
				this.#r = {
					source: e,
					diagnostics: t
				}, this.#l();
			});
			e.addEventListener("error", () => {
				t.dispose(), this.#i = null, this.#r = null;
			}), this.#i = t, this.#a();
		} catch {}
	}
	#l() {
		if (!this.editor) return;
		let e = this.editor.getValue(), t = this.#n ?? this.#r;
		if (!t) return;
		let n = Ia({
			...t,
			language: this.#n ? this.#r : null
		}, e);
		n && this.editor.setDiagnostics(e, n);
	}
};
customElements.get(Wa.tagName) || customElements.define(Wa.tagName, Wa);
//#endregion
export { Fa as LatexDocumentComponent, Wa as LatexSourceEditorComponent };
