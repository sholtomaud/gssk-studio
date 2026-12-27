//#region src/latex/lexer/lexer.ts
var e = /[A-Za-z@]/, t = /[ \t\r\n]/, n = /[\\{}$&#^_~% \t\r\n[\]]/, r = /* @__PURE__ */ new Set([
	"&",
	"#",
	"^",
	"_",
	"~"
]), i = [
	"verbatim*",
	"verbatim",
	"lstlisting"
];
function a(i) {
	let a = [], s = 0, u = (e, t, n, r = i.slice(t, n), o = {}) => {
		a.push({
			type: e,
			value: r,
			raw: i.slice(t, n),
			range: {
				start: t,
				end: n
			},
			...o
		}), s = n;
	};
	for (; s < i.length;) {
		let a = s, d = i[s];
		if (d === "\\") {
			if (l(i, a, u) || o(i, a, u) || c(i, a, u)) continue;
			let t = a + 1;
			if (t < i.length && e.test(i[t])) for (; t < i.length && e.test(i[t]);) t++;
			else t < i.length && t++;
			u("command", a, t, i.slice(a + 1, t));
		} else if (d === "{") u("begin-group", a, a + 1);
		else if (d === "}") u("end-group", a, a + 1);
		else if (d === "$") u("math-shift", a, a + 1);
		else if (r.has(d)) u("special", a, a + 1);
		else if (d === "%") {
			let e = i.indexOf("\n", a);
			if (e === -1) e = i.length;
			else for (e++; e < i.length && (i[e] === " " || i[e] === "	");) e++;
			u("comment", a, e);
		} else if (t.test(d)) {
			let e = a, n = 0;
			for (; e < i.length && t.test(i[e]);) i[e] === "\n" && n++, e++;
			let r = a === 0 || i[a - 1] === "\n";
			u(n >= 2 || n >= 1 && r ? "parbreak" : "space", a, e);
		} else if (d === "[" || d === "]") u("text", a, a + 1);
		else {
			let e = a + 1;
			for (; e < i.length && !n.test(i[e]);) e++;
			u("text", a, e);
		}
	}
	return a;
}
function o(t, n, r) {
	if (!t.startsWith("\\verb", n)) return !1;
	let i = n + 5;
	if (i < t.length && e.test(t[i])) return !1;
	let a = t[i] === "*";
	a && i++;
	let o = t[i];
	if (o === void 0 || o === "\n") return !1;
	let s = i + 1, c = s;
	for (; c < t.length && t[c] !== o && t[c] !== "\n";) c++;
	let l = t[c] === o;
	return r("verb", n, l ? c + 1 : c, t.slice(s, c), {
		star: a,
		name: "verb",
		unterminated: !l
	}), !0;
}
function s(e, t) {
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
function c(t, n, r) {
	if (!t.startsWith("\\lstinline", n)) return !1;
	let i = n + 10;
	if (i < t.length && e.test(t[i])) return !1;
	let a = s(t, i);
	a && (i = a.end);
	let o = t[i];
	if (o === void 0 || o === "\n") return !1;
	let c = o === "{" ? "}" : o, l = i + 1, u = l;
	for (; u < t.length && t[u] !== c && t[u] !== "\n";) u++;
	let d = t[u] === c;
	return r("verb", n, d ? u + 1 : u, t.slice(l, u), {
		name: "lstinline",
		...a ? { options: a.text } : {},
		unterminated: !d
	}), !0;
}
function l(e, t, n) {
	for (let r of i) {
		let i = `\\begin{${r}}`;
		if (!e.startsWith(i, t)) continue;
		let a = t + i.length, o = r === "lstlisting" ? s(e, a) : null;
		if (o && (a = o.end), r === "lstlisting") {
			let t = e.indexOf("\n", a), n = e.indexOf(`\\end{${r}}`, a);
			t !== -1 && (n === -1 || t < n) && (a = t);
		}
		let c = `\\end{${r}}`, l = e.indexOf(c, a), u = l !== -1, d = u ? l : e.length, f = e[a] === "\n" ? a + 1 : a;
		return n("verbatim", t, u ? l + c.length : e.length, e.slice(Math.min(f, d), d), {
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
function u(e) {
	return e.split(/\s+/).filter(Boolean);
}
var d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map();
function p(e, t, n, r = "command") {
	for (let i of Array.isArray(e) ? e : [e]) d.set(i, {
		args: u(t),
		kind: r,
		doc: n
	});
}
function m(e, t, n, { math: r = !1, alignment: i = !1 } = {}) {
	for (let a of Array.isArray(e) ? e : [e]) f.set(a, {
		args: u(t),
		math: r,
		alignment: i || r,
		doc: n
	});
}
p("documentclass", "o m", "Selects the document class and its options.", "preamble"), p("usepackage", "o m", "Loads a package.", "preamble"), p("title", "m", "Sets the document title used by \\maketitle.", "preamble"), p("author", "o m", "Sets the author(s); separate several with \\and. elsarticle: \\author[a,b]{Name} with affiliation labels.", "preamble"), p("date", "m", "Sets the date used by \\maketitle (default \\today).", "preamble"), p("and", "", "Separates authors in \\author."), p("thanks", "m", "Adds a footnote to the title or author."), p("maketitle", "", "Typesets the title block."), m("frontmatter", "", "elsarticle: title, authors, addresses, abstract and keywords; typeset at its end."), m("keyword", "", "elsarticle: keywords, separated by \\sep."), p("journal", "m", "elsarticle: the journal named in the \"Preprint submitted to\" footer.", "preamble"), p(["address", "affiliation"], "o m", "elsarticle: an author address, labelled for \\author[label]."), p("ead", "o m", "elsarticle: the previous author’s e-mail address (\\ead[url]{…} for a web page)."), p([
	"cortext",
	"fntext",
	"tnotetext"
], "o m", "elsarticle: a title-page note, labelled for \\corref/\\fnref/\\tnoteref."), p([
	"corref",
	"fnref",
	"tnoteref"
], "m", "elsarticle: marks an author or the title with a labelled note."), p("sep", "", "elsarticle: separates keywords."), p("section", "s o m", "Starts a numbered section (\\section* is unnumbered)."), p("subsection", "s o m", "Starts a numbered subsection."), p("subsubsection", "s o m", "Starts a numbered subsubsection."), p("paragraph", "s o m", "Starts a run-in paragraph heading."), p("subparagraph", "s o m", "Starts a run-in subparagraph heading."), p("emph", "m", "Emphasises text (italic, or upright inside italic)."), p("textbf", "m", "Bold text."), p("textit", "m", "Italic text."), p("textsl", "m", "Slanted text."), p("textsc", "m", "Small capitals."), p("texttt", "m", "Typewriter (monospaced) text."), p("textrm", "m", "Roman (serif) text."), p("textsf", "m", "Sans-serif text."), p("textup", "m", "Upright text."), p("textmd", "m", "Medium-weight text."), p("textnormal", "m", "Text in the document’s normal font."), p("underline", "m", "Underlined text."), p([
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
], "", "Font declaration: applies to the rest of the current group.", "declaration"), p([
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
], "", "Size declaration: applies to the rest of the current group.", "declaration"), p([
	"centering",
	"raggedright",
	"raggedleft"
], "", "Alignment declaration for the current group.", "declaration"), p("par", "", "Ends the current paragraph."), p("noindent", "", "Starts the next paragraph without indentation."), p("indent", "", "Indents the start of a paragraph."), p("newline", "", "Breaks the line."), p("\\", "s o", "Breaks the line."), p("newpage", "", "Ends the page."), p("clearpage", "", "Ends the page."), p("item", "o", "Starts a list item; the optional argument replaces the label."), p("footnote", "o m", "Adds a footnote."), p("label", "m", "Labels the current section or equation for \\ref."), p("sqrt", "o m", "Square root (math); \\sqrt[n]{x} is an nth root."), p("tableofcontents", "", "Table of contents, from the sections."), p(["nonumber", "notag"], "", "No number for this equation line (amsmath)."), p("tag", "s m", "Custom equation number (amsmath)."), p("cite", "s o o m", "Citation: Author [Year] with natbib, [n] without."), p(["citet", "Citet"], "s o o m", "Textual citation: Author [Year]."), p(["citep", "Citep"], "s o o m", "Parenthetical citation: [Author, Year]."), p(["citealt", "Citealt"], "s o o m", "Textual citation without brackets: Author Year."), p(["citealp", "Citealp"], "s o o m", "Parenthetical citation without brackets: Author, Year."), p(["citeauthor", "Citeauthor"], "s o o m", "The cited work’s authors."), p("citefullauthor", "o o m", "The cited work’s full author list."), p("citeyear", "s o o m", "The cited work’s year."), p("citeyearpar", "s o o m", "The cited work’s year in brackets."), p("citenum", "m", "The cited work’s number."), p("nocite", "m", "Add works to the bibliography without citing them; \\nocite{*} adds all."), p("bibliography", "m", "Typeset the bibliography from the reference library (BibTeX)."), p("bibliographystyle", "m", "BibTeX style for the bibliography, e.g. plainnat.", "preamble"), p("bibitem", "o m", "An entry in thebibliography: \\bibitem[label]{key}."), p("newblock", "", "Separates the blocks of a bibliography entry."), p("natexlab", "m", "natbib: the letter distinguishing works by the same authors and year."), p("url", "m", "A URL, typeset in typewriter type."), p("doi", "m", "A DOI, as \"doi: …\"."), p("ref", "m", "Number of a labelled item."), p("eqref", "m", "Equation number in parentheses."), p("pageref", "m", "Page of a labelled item."), p("today", "", "Today’s date.", "symbol"), p("LaTeX", "", "The LaTeX logo.", "symbol"), p("TeX", "", "The TeX logo.", "symbol"), p([
	"ldots",
	"dots",
	"textellipsis"
], "", "Ellipsis …", "symbol"), p("textbackslash", "", "Backslash \\", "symbol"), p("textasciicircum", "", "Circumflex ^ (^ alone starts a superscript).", "symbol"), p("textasciitilde", "", "Tilde ~ (~ alone is a tie).", "symbol"), p(/* @__PURE__ */ "textendash.textemdash.textbullet.textquoteleft.textquoteright.textquotedblleft.textquotedblright.S.P.dag.ddag.copyright.textregistered.texttrademark.pounds.ss.ae.AE.oe.OE.o.O.aa.AA.l.L.i.j".split("."), "", "Text symbol.", "symbol"), p([
	"%",
	"$",
	"&",
	"#",
	"_",
	"{",
	"}"
], "", "Escaped special character.", "symbol"), p(" ", "", "Interword space (control space).", "symbol"), p(",", "", "Thin space.", "symbol"), p([
	"-",
	"/",
	"@"
], "", "Spacing/hyphenation control.", "symbol"), p([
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
], "m", "Accent over or under the next character.", "accent"), m("document", "", "The document body."), m("itemize", "", "Bulleted list."), m("enumerate", "", "Numbered list."), m("description", "", "Description list: \\item[term] text."), m("center", "", "Centred lines."), m("flushleft", "", "Left-aligned lines."), m("flushright", "", "Right-aligned lines."), m("quote", "", "Short indented quotation."), m("quotation", "", "Indented quotation with paragraph indentation."), m("abstract", "", "The abstract."), m(["verbatim", "verbatim*"], "", "Text exactly as typed, in typewriter font."), m([
	"equation",
	"equation*",
	"displaymath",
	"math"
], "", "Displayed equation.", { math: !0 }), m([
	"align",
	"align*",
	"gather",
	"gather*",
	"multline",
	"multline*"
], "", "Displayed equations (amsmath).", { math: !0 }), m("tabular", "o m", "A table.", { alignment: !0 }), m(["table", "table*"], "o", "A table float (shown where it is written; \\caption numbers it)."), m(["figure", "figure*"], "o", "A figure float (shown where it is written; \\caption numbers it)."), p("caption", "o m", "Numbered caption of a figure or table."), m("lstlisting", "o", "Program code (listings): \\begin{lstlisting}[language=Python, caption=…] … \\end{lstlisting}."), p("lstinline", "o m", "Inline code (listings): \\lstinline|x = 1| or \\lstinline[language=C]{int x;}."), p("lstset", "m", "Sets listings options for the code that follows: \\lstset{language=Python, basicstyle=\\ttfamily}."), p("lstdefinestyle", "m m", "Names a set of listings options, used with style=name."), p("includegraphics", "o m", "An image from this document’s Images (graphicx): \\includegraphics[width=\\linewidth]{name}. PNG and JPEG are shown; PDF figures appear as a framed box."), p([
	"textwidth",
	"linewidth",
	"columnwidth",
	"hsize"
], "", "The width of the text, for a length: width=0.8\\linewidth."), p("graphicspath", "m", "Folders \\includegraphics also searches: \\graphicspath{{figs/}}.", "preamble"), p("hline", "", "A horizontal rule across the table."), p("cline", "m", "A rule under columns a–b: \\cline{a-b}."), p("multicolumn", "m m m", "A cell spanning columns: \\multicolumn{n}{spec}{text}."), p([
	"toprule",
	"midrule",
	"bottomrule"
], "o", "booktabs rule."), p("cmidrule", "", "booktabs rule under columns: \\cmidrule(lr){a-b}."), p("tabularnewline", "", "Ends a table row."), m("thebibliography", "m", "The bibliography: \\bibitem entries."), m("algorithm", "o", "An algorithm float, ruled (algorithm.sty; shown where it is written, \\caption numbers it)."), m("algorithmic", "o", "Pseudocode (algpseudocode): \\begin{algorithmic}[1] numbers every line, [n] every n-th."), p("State", "", "A statement: one line of the algorithm."), p("Statex", "", "An unnumbered line with no statement."), p("Require", "", "The algorithm’s input, after a bold “Require:”."), p("Ensure", "", "The algorithm’s output, after a bold “Ensure:”."), p("Return", "", "Prints a bold “return”."), p("Call", "m m", "A procedure call: \\Call{Name}{args} prints Name(args)."), p("Comment", "m", "A comment, flush right after ▷."), p(["If", "ElsIf"], "m", "if/else if … then: \\If{condition} … \\EndIf."), p("Else", "", "The else branch of an \\If."), p([
	"While",
	"For",
	"ForAll"
], "m", "A loop: \\While{condition} … \\EndWhile (\\EndFor for \\For)."), p("Repeat", "", "repeat … \\Until{condition}."), p("Until", "m", "Ends a \\Repeat loop: until condition."), p("Loop", "", "An endless loop, to \\EndLoop."), p(["Procedure", "Function"], "m m", "\\Procedure{Name}{args} … \\EndProcedure (\\EndFunction)."), p([
	"EndIf",
	"EndFor",
	"EndWhile",
	"EndLoop",
	"EndProcedure",
	"EndFunction"
], "", "Closes its block, printing “end …” (not with the noend option).");
var h = /* @__PURE__ */ new Set([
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
	...h,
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
]) d.get(e).raw = !0;
function g(e) {
	return d.get(e);
}
function _(e) {
	return f.get(e);
}
function v() {
	return [...d.keys()];
}
function y() {
	return [...f.keys()];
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
}, ee = {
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
}, S = {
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
}, C = /* @__PURE__ */ new Set([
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
]), w = {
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
}, T = {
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
}, te = {
	big: "1.2em",
	Big: "1.8em",
	bigg: "2.4em",
	Bigg: "3em"
}, E = {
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
}, ne = {
	pmatrix: ["(", ")"],
	bmatrix: ["[", "]"],
	Bmatrix: ["{", "}"],
	vmatrix: ["|", "|"],
	Vmatrix: ["‖", "‖"],
	cases: ["{", ""]
}, D = {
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
}, re = {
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
function ie(e, t) {
	let n = re[t]?.[e];
	if (n) return n;
	let [r, i, a] = D[t], o = e.charCodeAt(0);
	return e >= "A" && e <= "Z" ? String.fromCodePoint(r + o - 65) : e >= "a" && e <= "z" ? String.fromCodePoint(i + o - 97) : e >= "0" && e <= "9" && a !== null ? String.fromCodePoint(a + o - 48) : e;
}
var O = /* @__PURE__ */ new Set(/* @__PURE__ */ "bmod.frac.dfrac.tfrac.cfrac.binom.dbinom.tbinom.sqrt.left.middle.right.operatorname.mathrm.mathup.mathbf.mathit.mathbb.mathcal.mathscr.mathfrak.mathsf.mathtt.boldsymbol.bm.overset.stackrel.underset.overbrace.underbrace.not".split("."));
function ae(e) {
	return x[e] !== void 0 || b[`\\${e}`] !== void 0 || S[e] !== void 0 || C.has(e) || w[e] !== void 0 || E[e] !== void 0 || O.has(e);
}
function oe() {
	return [.../* @__PURE__ */ new Set([
		...O,
		...Object.keys(x),
		...Object.keys(b).filter((e) => e.startsWith("\\")).map((e) => e.slice(1)),
		...Object.keys(S),
		...C,
		...Object.keys(w),
		...Object.keys(E)
	])].filter((e) => /^[A-Za-z]+$/.test(e));
}
var se = /* @__PURE__ */ new Set([
	"bmod",
	"left",
	"middle",
	"right",
	"not"
]), k = /* @__PURE__ */ new Set([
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
function A(e) {
	return k.has(e) ? 2 : E[e] === void 0 ? O.has(e) && !se.has(e) ? 1 : 0 : 1;
}
//#endregion
//#region src/latex/suggest.ts
function j(e, t) {
	let n = e.length > 5 ? 2 : 1, r = null, i = n + 1;
	for (let a of [...t].sort()) {
		if (a === e || a[0] !== e[0] || Math.abs(a.length - e.length) > n) continue;
		let t = ce(e, a);
		t < i && (r = a, i = t);
	}
	return r;
}
function ce(e, t) {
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
var M = (e, t) => ({
	range: {
		start: e,
		end: e
	},
	text: t
}), le = (e) => ({
	range: e,
	text: ""
});
function N(e, t, n = 0) {
	for (; t > n && /[ \t\r\n]/.test(e[t - 1]);) t--;
	return t;
}
function P(e, t) {
	let n = e.indexOf("\n", t), r = n < 0 ? e.length : n;
	for (let n = t; n < r; n++) if (e[n] === "\\") n++;
	else if (e[n] === "%") {
		r = n;
		break;
	}
	return N(e, r, t);
}
var F = {
	"&": "it separates table columns",
	"#": "it marks macro parameters"
}, I = {
	"^": "superscript",
	_: "subscript"
}, L = (e) => e === "^" ? "\\textasciicircum{}" : `\\${e}`;
function R(e) {
	let t = L(e);
	return I[e] ? `“${e}” only works in maths, where it starts a ${I[e]}. Put the formula in $…$, or write ${t} to print it.` : F[e] ? `“${e}” is a special character in LaTeX (${F[e]}). Write ${t} to print it.` : `“${e}” has a special meaning here; write ${t} to print it.`;
}
var z = /[A-Za-z0-9_^{}\\']/;
function B(e, t) {
	let n = e.slice(t.start, t.end), r = [];
	if (I[n]) {
		let n = t.start, i = t.end;
		for (; n > 0 && z.test(e[n - 1]);) n--;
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
	let i = L(n);
	return r.push({
		title: `Write ${i} to print “${n}”`,
		edits: [{
			range: t,
			text: i
		}]
	}), r;
}
var V = (e, t) => ({
	title: e,
	edits: [le(t)]
});
function H(e, t) {
	return [{
		title: "Add } at the end of the line",
		edits: [M(P(e, t.end), "}")]
	}, V("Remove this {", t)];
}
function U(e, t, n, r) {
	let i = t === "\\(" ? "\\)" : t === "\\[" ? "\\]" : t, a = t === "$" || t === "\\(", o = P(e, n);
	if (a && o > n) return [{
		title: `Add the closing ${i} at the end of the line`,
		edits: [M(o, i)]
	}];
	let s = N(e, r, n);
	return [{
		title: `Add the closing ${i}`,
		edits: [M(s, a ? i : `\n${i}`)]
	}];
}
function W(e, t, n) {
	let r = n === 0 || e[n - 1] === "\n" ? "" : "\n", i = n < e.length ? "\n" : "";
	return {
		title: `Add \\end{${t}}`,
		edits: [M(n, `${r}\\end{${t}}${i}`)]
	};
}
function G(e, t) {
	return {
		start: e.indexOf("{", t.start) + 1,
		end: t.end - 1
	};
}
//#endregion
//#region src/latex/parser/parser.ts
var ue = /^[A-Za-z@]+$/;
function K(e) {
	return new de(e).parseDocument();
}
var de = class {
	tokens;
	i = 0;
	diagnostics = [];
	envStack = [];
	src;
	constructor(e) {
		this.src = e, this.tokens = a(e);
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
		return fe(n);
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
				this.i++, this.report(t.range, "syntax/unexpected-close-brace", "Unexpected }: no group is open.", "error", [V("Remove this }", t.range)]);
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
		n === "~" || n === "&" && t.alignment || (n === "^" || n === "_") && t.math || this.report(e.range, "syntax/misplaced-special", R(n), "error", B(this.src, e.range));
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
		}) : (this.report(t.range, "syntax/unclosed-group", "This { is never closed.", "error", H(this.src, t.range)), {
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
		}, "syntax/unclosed-math", `Math started with ${t} is never closed.`, "error", U(this.src, t, r, o)), {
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
			this.report(e, "syntax/unmatched-end", `${t} has no matching \\begin.`, "error", [V(`Remove ${t}`, e)]);
			return;
		}
		if ((n === "(" || n === "[") && !e.math) return this.i++, this.parseMathBody(t.range.start, n === "(" ? "\\(" : "\\[", e);
		if (n === ")" || n === "]") {
			this.i++, this.report(t.range, "syntax/unexpected-math-close", `\\${n} without a matching opening delimiter.`);
			return;
		}
		this.i++, ue.test(n) && this.skipSpaces({ comments: !1 });
		let r = g(n), i = !r && !e.math && ae(n), a = r || e.math || i ? null : j(n, v()), o = r || e.math ? null : this.report(t.range, "syntax/unknown-command", i ? `\\${n} only works in maths. Put it in $…$.` : a ? `\\${n} isn’t a command the emulator knows. Did you mean \\${a}?` : `\\${n} is not supported by the emulator; its arguments are shown as plain text.`, "warning", a ? [{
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
		let a = _(r), o = a ? null : j(r, y()), s = a ? null : this.report(i, "syntax/unknown-environment", o ? `The ${r} environment isn’t known. Did you mean ${o}?` : `The ${r} environment is not supported by the emulator; its content is shown as plain text.`, "warning", o ? [{
			title: `Change to ${o}`,
			edits: [{
				range: G(this.src, i),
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
				range: G(this.src, e),
				text: o
			});
		} else this.report(i, "syntax/unclosed-environment", `\\begin{${r}} is never closed.`, "error", [W(this.src, r, this.peek()?.range.start ?? this.src.length)]), c.range = {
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
function fe(e) {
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
var pe = ["article", "elsarticle"];
function q(e) {
	return e.map((e) => e.kind === "text" ? e.value : e.kind === "space" ? " " : e.kind === "group" ? q(e.children) : e.kind === "command" ? e.args.filter((e) => !e.optional).map((e) => q(e.children)).join("") : "").join("");
}
function J(e, t) {
	for (let n of e) {
		if (n.kind === "environment" && n.name === "document") break;
		if (n.kind !== "command" || n.name !== "usepackage" || !q(n.args.find((e) => !e.optional)?.children ?? []).split(",").map((e) => e.trim()).includes(t)) continue;
		let e = n.args.find((e) => e.optional);
		return e ? q(e.children).split(",").map((e) => e.trim()).filter(Boolean) : [];
	}
	return null;
}
function me(e) {
	let t = [], n = [], r = {}, i = [], a, o, s = e.children.find((e) => e.kind === "environment" && e.name === "document"), c = (e) => {
		let t = e.args.filter((e) => !e.optional), s = e.args.find((e) => e.optional);
		switch (e.name) {
			case "documentclass":
				o = e, a = {
					name: q(t[0]?.children ?? []).trim(),
					options: s ? q(s.children).split(",").map((e) => e.trim()).filter(Boolean) : []
				};
				break;
			case "usepackage":
				n.push(...q(t[0]?.children ?? []).split(",").map((e) => e.trim()).filter(Boolean));
				break;
			case "graphicspath":
				for (let e of t[0]?.children ?? []) e.kind === "group" && i.push(q(e.children).trim());
				break;
			case "title":
			case "author":
			case "date": r[e.name] = t[0]?.children ?? [];
		}
	}, l = (e) => {
		for (let t of e) t.kind === "command" ? c(t) : t.kind === "environment" && t.name === "document" && l(t.children);
	};
	l(e.children), a && !pe.includes(a.name) && t.push({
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
//#region src/latex/ast/to-latex.ts
var he = /^[A-Za-z@]+$/;
function Y(e) {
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
				t += `{${Y(n.children)}}`;
				break;
			case "math":
				t += n.delimiter === "\\(" ? `\\(${n.source}\\)` : n.delimiter === "\\[" ? `\\[${n.source}\\]` : `${n.delimiter}${n.source}${n.delimiter}`;
				break;
			case "environment":
				t += `\\begin{${n.name}}${X(n.args)}${Y(n.children)}\\end{${n.name}}`;
				break;
			case "command": {
				t += `\\${n.name}${n.star ? "*" : ""}${X(n.args)}`;
				let i = e[r + 1];
				n.args.length === 0 && he.test(n.name) && i?.kind === "text" && /^[A-Za-z@]/.test(i.value) && (t += " ");
			}
		}
	}), t;
}
function X(e) {
	return e.map((e) => e.optional ? `[${Y(e.children)}]` : `{${Y(e.children)}}`).join("");
}
function Z(e) {
	return e.map((e) => {
		switch (e.kind) {
			case "text": return e.value;
			case "special": return e.char;
			case "space":
			case "parbreak": return " ";
			case "group": return Z(e.children);
			case "command": return `\\${e.name}`;
			default: return "";
		}
	}).join("");
}
//#endregion
//#region src/latex/lint/walk.ts
function Q(e, t) {
	let n = (e) => {
		for (let r of e) {
			if (t(r), r.kind === "command" || r.kind === "environment") for (let e of r.args) n(e.children);
			"children" in r && n(r.children);
		}
	};
	n(e.children);
}
//#endregion
//#region src/latex/lint/rules/missing-package.ts
var ge = { elsarticle: ["natbib"] };
function _e(e) {
	let t = e.children, n = t.find((e) => e.kind === "command" && e.name === "documentclass");
	if (!n) return null;
	let r = q(n.args.find((e) => !e.optional)?.children ?? []).trim(), i = n;
	for (let e of t) {
		if (e.kind === "environment" && e.name === "document") break;
		e.kind === "command" && e.name === "usepackage" && (i = e);
	}
	return {
		at: i.range.end,
		loaded: (e) => J(t, e) !== null || (ge[r] ?? []).includes(e)
	};
}
var ve = (e, t) => ({
	range: {
		start: e,
		end: e
	},
	text: `\n\\usepackage{${t}}`
});
function ye(e, t) {
	let n = _e(e);
	return n && !n.loaded(t) ? ve(n.at, t) : null;
}
//#endregion
//#region src/convert/escape.ts
var be = {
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
}, xe = [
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
function Se(e) {
	let t = e.replace(/[\\{}&%$#_~^]/g, (e) => be[e]);
	for (let [e, n] of xe) t = t.replace(e, n);
	return t;
}
//#endregion
//#region src/embed/figures.ts
var Ce = /\.(svg|pdf|png|jpe?g)$/i, we = /^(?!\/)(?!.*(^|\/)\.{1,2}(\/|$))[^\\{}%#$&~^\n]+$/;
function $(e) {
	if (!we.test(e)) throw Error(`“${e}” can’t be a figure’s name in LaTeX.`);
	let t = e.replace(Ce, "");
	return /\.[^/]*$/.test(t) ? e.replace(/\.svg$/i, ".png") : t;
}
function Te(e, t = /* @__PURE__ */ new Set()) {
	let n = $(e.name), r = (e.caption ?? e.title ?? "").replace(/\s+/g, " ").trim(), i = e.label ?? `fig:${n.split("/").at(-1).replace(/[^\w.:-]+/g, "-")}`, a = i;
	for (let e = 2; t.has(a); e++) a = `${i}-${e}`;
	return [
		"\\begin{figure}[ht]",
		"  \\centering",
		`  \\includegraphics[width=${e.width ?? "\\linewidth"}]{${n}}`,
		...r ? [`  \\caption{${Se(r)}}`, `  \\label{${a}}`] : [],
		"\\end{figure}"
	].join("\n");
}
function Ee(e, t, n) {
	let { root: r } = K(e), i = r.children.find((e) => e.kind === "environment" && e.name === "document"), a = t, o = e.length, s = r.children;
	if (i?.kind === "environment") {
		s = i.children;
		let t = i.range.start + 16, n = e.lastIndexOf("\\end{document}", i.range.end);
		o = n > t ? n : i.range.end, (a < t || a > o) && (a = o);
	}
	for (;;) {
		let t = s.find((e) => e.kind !== "text" && e.kind !== "space" && e.kind !== "parbreak" && e.kind !== "comment" && e.range.start < a && a < e.range.end);
		if (t && (a = t.range.end), (a === o || a === 0 || e[a - 1] === "\n") && !e.slice(a, o).split("\n", 1)[0].trim()) break;
		let n = e.indexOf("\n", a), r = n === -1 || n > o ? o : n;
		if (r === a) break;
		a = r;
	}
	let c = /* @__PURE__ */ new Set();
	Q(r, (e) => {
		e.kind === "command" && e.name === "label" && c.add(Z(e.args[0]?.children ?? []).trim());
	});
	let l = (a === 0 || e[a - 1] === "\n" ? "" : "\n") + Te(n, c), u = a < e.length && e[a] !== "\n" ? "\n" : "", d = i ? ye(r, "graphicx") : null;
	return {
		edits: [...d ? [d] : [], {
			range: {
				start: a,
				end: a
			},
			text: l + u
		}],
		caret: a + (d?.text.length ?? 0) + l.length
	};
}
//#endregion
export { oe as C, g as D, y as E, _ as O, A as S, v as T, ne as _, Y as a, T as b, q as c, E as d, te as f, w as g, C as h, Z as i, K as l, ee as m, $ as n, me as o, S as p, Q as r, J as s, Ee as t, j as u, b as v, h as w, ie as x, x as y };
