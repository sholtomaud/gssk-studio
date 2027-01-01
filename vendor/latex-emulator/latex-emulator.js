import { A as e, B as t, C as n, D as r, E as i, F as a, O as o, P as s, R as c, S as l, T as u, V as d, _ as f, a as p, b as m, c as h, d as g, f as _, g as v, h as y, i as b, j as x, k as S, l as ee, m as C, p as w, r as te, s as ne, t as T, u as E, v as re, w as D, x as ie, y as O } from "./figures-BzmL0enZ.js";
import { _ as ae, a as oe, c as se, d as ce, f as k, g as le, h as ue, l as de, m as fe, n as pe, p as me, s as he, u as ge } from "./diff-Cd0s5aiv.js";
import { a as _e, i as ve, n as ye, o as be, r as xe, s as Se, t as Ce } from "./client-CvGdBOgE.js";
// src/core/base-component.ts
var we = class extends HTMLElement {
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
}, Te = {
	ACMJCSS: ["ACM J. Comput. Sustain. Soc.", "2834-5533"],
	CIE: ["ACM Comput. Entertain.", "1544-3574"],
	CSUR: ["ACM Comput. Surv.", "0360-0300"],
	DGOV: ["Digit. Gov. Res. Pract.", "2639-0175"],
	DLT: ["Distrib. Ledger Technol.", "2769-6472"],
	DTRAP: ["Digit. Threat. Res. Pract.", "2576-5337"],
	FAC: ["Form. Asp. Comput.", "0934-5043"],
	GAMES: ["ACM Games", "2832-5516"],
	HEALTH: ["ACM Trans. Comput. Healthcare", "2637-8051"],
	IMWUT: ["Proc. ACM Interact. Mob. Wearable Ubiquitous Technol.", "2474-9567"],
	JACM: ["J. ACM", "0004-5411"],
	JATS: ["ACM J. Auton. Transport. Syst.", "2833-0528"],
	JDIQ: ["ACM J. Data Inform. Quality", "1936-1955"],
	JDS: ["ACM/IMS J. Data Sci.", "2831-3194"],
	JEA: ["ACM J. Exp. Algor.", "1084-6654"],
	JERIC: ["ACM J. Edu. Resources in Comput.", "1073-0516"],
	JETC: ["ACM J. Emerg. Technol. Comput. Syst.", "1550-4832"],
	JOCCH: ["ACM J. Comput. Cult. Herit.", "1556-4673"],
	JRC: ["ACM J. Responsib. Comput.", "2832-0565"],
	PACMCGIT: ["Proc. ACM Comput. Graph. Interact. Tech.", "2577-6193"],
	PACMHCI: ["Proc. ACM Hum.-Comput. Interact.", "2573-0142"],
	PACMMOD: ["Proc. ACM Manag. Data", "2836-6573"],
	PACMNET: ["Proc. ACM Netw.", "2834-5509"],
	PACMPL: ["Proc. ACM Program. Lang.", "2475-1421"],
	PACMSE: ["Proc. ACM Softw. Eng.", "2994-970X"],
	POMACS: ["Proc. ACM Meas. Anal. Comput. Syst.", "2476-1249"],
	TAAS: ["ACM Trans. Autonom. Adapt. Syst.", "1556-4665"],
	TACCESS: ["ACM Trans. Access. Comput.", "1936-7228"],
	TACO: ["ACM Trans. Arch. Code Optim.", "1544-3566"],
	TALG: ["ACM Trans. Algor.", "1549-6325"],
	TALLIP: ["ACM Trans. Asian Low-Resour. Lang. Inf. Process.", "2375-4699"],
	TAP: ["ACM Trans. Appl. Percept.", "1544-3558"],
	TCPS: ["ACM Trans. Cyber-Phys. Syst.", "2378-962X"],
	TDS: ["ACM/IMS Trans. Data Sci.", "2577-3224"],
	TEAC: ["ACM Trans. Econ. Comput.", "2167-8375"],
	TECS: ["ACM Trans. Embedd. Comput. Syst.", "1539-9087"],
	TELO: ["ACM Trans. Evol. Learn.", "2688-3007"],
	THRI: ["ACM Trans. Hum.-Robot Interact.", "2573-9522"],
	TIIS: ["ACM Trans. Interact. Intell. Syst.", "2160-6455"],
	TIOT: ["ACM Trans. Internet Things", "2577-6207"],
	TISSEC: ["ACM Trans. Info. Syst. Sec.", "1094-9224"],
	TIST: ["ACM Trans. Intell. Syst. Technol.", "2157-6904"],
	TKDD: ["ACM Trans. Knowl. Discov. Data.", "1556-4681"],
	TMIS: ["ACM Trans. Manag. Inform. Syst.", "2158-656X"],
	TOCE: ["ACM Trans. Comput. Educ.", "1946-6226"],
	TOCHI: ["ACM Trans. Comput.-Hum. Interact.", "1073-0516"],
	TOCL: ["ACM Trans. Comput. Logic", "1529-3785"],
	TOCS: ["ACM Trans. Comput. Syst.", "0734-2071"],
	TOCT: ["ACM Trans. Comput. Theory", "1942-3454"],
	TODAES: ["ACM Trans. Des. Autom. Electron. Syst.", "1084-4309"],
	TODS: ["ACM Trans. Datab. Syst.", "0362-5915"],
	TOG: ["ACM Trans. Graph.", "0730-0301"],
	TOIS: ["ACM Trans. Inf. Syst.", "1046-8188"],
	TOIT: ["ACM Trans. Internet Technol.", "1533-5399"],
	TOMACS: ["ACM Trans. Model. Comput. Simul.", "1049-3301"],
	TOMM: ["ACM Trans. Multimedia Comput. Commun. Appl.", "1551-6857"],
	TOMPECS: ["ACM Trans. Model. Perform. Eval. Comput. Syst.", "2376-3639"],
	TOMS: ["ACM Trans. Math. Softw.", "0098-3500"],
	TOPC: ["ACM Trans. Parallel Comput.", "2329-4949"],
	TOPS: ["ACM Trans. Priv. Sec.", "2471-2566"],
	TOPLAS: ["ACM Trans. Program. Lang. Syst.", "0164-0925"],
	TOPML: ["ACM Trans. Probab. Mach. Learn.", "2836-8924"],
	TORS: ["ACM Trans. Recomm. Syst.", "2770-6699"],
	TOS: ["ACM Trans. Storage", "1553-3077"],
	TOSEM: ["ACM Trans. Softw. Eng. Methodol.", "1049-331X"],
	TOSN: ["ACM Trans. Sensor Netw.", "1550-4859"],
	TQC: ["ACM Trans. Quantum Comput.", "2643-6817"],
	TRETS: ["ACM Trans. Reconfig. Technol. Syst.", "1936-7406"],
	TSAS: ["ACM Trans. Spatial Algorithms Syst.", "2374-0353"],
	TSC: ["ACM Trans. Soc. Comput.", "2469-7818"],
	TSLP: ["ACM Trans. Speech Lang. Process.", "1550-4875"],
	TWEB: ["ACM Trans. Web", "1559-1131"],
	FACMP: ["ACM Accepted", "XXXX-XXXX"]
}, Ee = {
	manuscript: "manuscript",
	acmsmall: "acmsmall",
	acmlarge: "acmsmall",
	acmcp: "acmsmall",
	sigconf: "sigconf",
	acmtog: "sigconf",
	siggraph: "sigconf",
	sigplan: "sigconf",
	sigchi: "sigconf",
	"sigchi-a": "sigconf",
	acmengage: "sigconf"
}, De = ["siggraph", "sigchi"], Oe = {
	8: [
		[5, 6],
		[5, 6],
		[6, 7],
		[7, 8],
		[8, 10],
		[9, 11],
		[10, 12],
		[10.95, 13],
		[12, 14],
		[14.4, 17]
	],
	9: [
		[5, 6],
		[6, 7],
		[7, 8],
		[8, 10],
		[9, 11],
		[10, 12],
		[10.95, 13],
		[12, 14],
		[14.4, 17],
		[17.28, 20]
	],
	10: [
		[6, 7],
		[7, 8],
		[8, 10],
		[9, 11],
		[10, 12],
		[10.95, 13],
		[12, 14],
		[14.4, 17],
		[17.28, 20],
		[20.74, 24]
	],
	11: [
		[7, 8],
		[8, 10],
		[9, 11],
		[10, 12],
		[10.95, 13],
		[12, 14],
		[14.4, 17],
		[17.28, 20],
		[20.74, 24],
		[24.88, 30]
	],
	12: [
		[8, 10],
		[9, 11],
		[10, 12],
		[10.95, 13],
		[12, 14],
		[14.4, 17],
		[17.28, 20],
		[20.74, 24],
		[24.88, 30],
		[24.88, 30]
	]
}, ke = {
	manuscript: {
		paper: [614.295, 794.97],
		text: [430.00462, 560],
		left: 73.71614,
		top: 95.39738,
		footskip: 12,
		size: 9
	},
	acmsmall: {
		paper: [487.8225, 722.7],
		text: [395.8225, 574],
		left: 46,
		top: 85,
		footskip: 24,
		size: 10
	},
	sigconf: {
		paper: [614.295, 794.97],
		text: [506.295, 626],
		left: 54,
		top: 84,
		footskip: 12,
		size: 9
	}
}, Ae = [
	"review",
	"screen",
	"anonymous",
	"nonacm",
	"authorversion",
	"authordraft",
	"timestamp"
];
function je(e) {
	let t = "manuscript", n, r = /* @__PURE__ */ new Set();
	for (let i of e) {
		let [e, a = "true"] = i.split("=").map((e) => e.trim());
		e === "format" && a in Ee ? t = a : e in Ee ? t = e : /^(8|9|10|11|12)pt$/.test(e) && (n = Number.parseInt(e));
		let o = Ae.find((t) => t === e);
		o && a === "true" ? r.add(o) : o && r.delete(o);
	}
	let i = Ee[t];
	return {
		format: i,
		size: n ?? ke[i].size,
		flags: r,
		other: [...i === t || De.includes(t) ? [] : [t], ...[
			"review",
			"screen",
			"authordraft",
			"timestamp"
		].filter((e) => r.has(e))]
	};
}
var Me = (e, t = !1) => ({
	title: e,
	counter: "theorem",
	within: "section",
	head: t ? "it" : "sc",
	body: t ? "rm" : "it",
	end: "."
}), Ne = {
	theorem: Me("Theorem"),
	conjecture: Me("Conjecture"),
	proposition: Me("Proposition"),
	lemma: Me("Lemma"),
	corollary: Me("Corollary"),
	example: Me("Example", !0),
	definition: Me("Definition", !0)
}, Pe = {
	title: "Proof",
	counter: null,
	head: "sc",
	body: "rm",
	end: ".",
	noteIsTitle: !0,
	skip: "proof",
	qed: !0
};
function Fe(e) {
	let { format: t, size: n, other: r } = je(e), i = ke[t], a = t === "manuscript" ? n === 11 ? 1.213 : n === 12 ? 1.241 : 1.25 : 1, o = Oe[n].map(([e, t]) => ({
		fontSize: e,
		baselineskip: t * a
	})), s = {
		tiny: o[0],
		scriptsize: o[1],
		footnotesize: o[2],
		small: o[3],
		normalsize: o[4],
		large: o[5],
		Large: o[6],
		LARGE: o[7],
		huge: o[8],
		Huge: o[9]
	}, { fontSize: c, baselineskip: l } = s.normalsize, u = t === "sigconf", d = .175 * l;
	return {
		css: `acm ${u ? "conference" : "journal"}${t === "manuscript" ? " manuscript" : ""}`,
		geometry: {
			...C({
				size: 10,
				paper: "letterpaper"
			}),
			paperWidth: i.paper[0],
			paperHeight: i.paper[1],
			textWidth: i.text[0],
			textHeight: i.text[1],
			textLeft: i.left,
			textTop: i.top + f(c, l),
			...u ? { columnSep: 24 } : {},
			topskip: 10,
			headsep: 14 + .3 * s[t === "manuscript" ? "normalsize" : "footnotesize"].baselineskip,
			footskip: i.footskip,
			folio: !1,
			fontSize: c,
			baselineskip: l,
			parindent: 10,
			em: c,
			sizes: s,
			list: {
				topsep: d,
				partopsep: 0,
				parsep: 0,
				itemsep: 0,
				labelsep: 4,
				leftmargini: 24.5
			},
			footnotesep: .6 * s.footnotesize.baselineskip,
			family: "Libertine"
		},
		natbib: ["numbers", "sort&compress"],
		numberedLevels: 3,
		runIn: /* @__PURE__ */ new Set([
			"subsubsection",
			"paragraph",
			"subparagraph"
		]),
		runInEnd: ".",
		captions: {
			figure: u ? "Figure\xA0" : "Fig.\xA0",
			table: "Table\xA0",
			end: u ? ": " : ". "
		},
		itemizeLabels: [
			"•",
			"–",
			"∗",
			"·"
		],
		enumerateLabel: (e, t) => `(${[
			String(t),
			Ie(t),
			Le(t),
			Ie(t).toUpperCase()
		][e - 1]})`,
		theorems: {
			...Ne,
			proof: Pe
		},
		theoremStyle: {
			head: "sc",
			body: "it",
			end: "."
		},
		...r.length ? { otherOptions: r } : {}
	};
}
var Ie = (e) => String.fromCharCode(96 + e), Le = (e) => [
	"i",
	"ii",
	"iii",
	"iv",
	"v",
	"vi",
	"vii",
	"viii",
	"ix",
	"x"
][e - 1] ?? String(e), Re = (e) => e.args.filter((e) => !e.optional).map((e) => e.children), A = (e) => Re(e)[0] ?? [], ze = (e) => e.args.find((e) => e.optional)?.children ?? null, Be = (e) => e.every((e) => e.kind === "space" || e.kind === "comment"), j = (e) => e.map((e) => e.kind === "special" && e.char === "~" ? " " : E([e])).join("").replace(/\s+/g, " ").trim(), Ve = [
	"acmVolume",
	"acmNumber",
	"acmArticle",
	"acmYear",
	"acmMonth",
	"acmDOI",
	"acmISBN",
	"acmBooktitle",
	"acmJournal",
	"acmSubmissionID",
	"setcopyright",
	"copyrightyear"
];
function He(e) {
	let t = {
		position: [],
		department: [],
		institution: [],
		city: [],
		state: [],
		country: []
	};
	for (let n of e) n.kind === "command" && n.name in t && (t[n.name] = A(n));
	return t;
}
function Ue(e, t) {
	let n = [];
	return {
		rest: e.filter((e) => e.kind !== "command" || !t.includes(e.name) || (n.push(A(e)), !1)),
		notes: n
	};
}
function We(e) {
	let n = {
		title: [],
		shortTitle: [],
		subtitle: null,
		titleNotes: [],
		authors: [],
		shortAuthors: null,
		addresses: null,
		thanks: [],
		abstract: null,
		teasers: [],
		concepts: [],
		keywords: [],
		received: [],
		values: {},
		conference: null,
		topmatter: {}
	}, r = (e) => {
		let r = n.authors.at(-1);
		switch (e.name) {
			case "title": {
				let { rest: t, notes: r } = Ue(A(e), ["titlenote", "thanks"]);
				n.title = t, n.shortTitle = ze(e) ?? t, n.titleNotes.push(...r);
				break;
			}
			case "subtitle": {
				let { rest: t, notes: r } = Ue(A(e), ["subtitlenote"]);
				n.subtitle = Be(t) ? null : t, n.titleNotes.push(...r);
				break;
			}
			case "titlenote":
			case "subtitlenote":
				n.titleNotes.push(A(e));
				break;
			case "author":
				n.authors.push({
					name: A(e),
					short: ze(e),
					after: [],
					notes: []
				});
				break;
			case "email":
				r?.after.push({
					kind: "email",
					children: A(e)
				});
				break;
			case "affiliation":
				r?.after.push({
					kind: "affiliation",
					of: He(A(e))
				});
				break;
			case "authornote":
				r?.notes.push(A(e));
				break;
			case "authornotemark":
				r?.notes.push(Number(E(ze(e) ?? [])) || 1);
				break;
			case "authorsaddresses":
				n.addresses = A(e);
				break;
			case "renewcommand":
				e.args.some((e) => e.children.some((e) => e.kind === "command" && e.name === "shortauthors")) && (n.shortAuthors = Re(e).at(-1));
				break;
			case "thanks":
				n.thanks.push(A(e));
				break;
			case "ccsdesc": {
				let [t, r] = Ge(A(e)), i = n.concepts.find((e) => e.general === t);
				i || n.concepts.push(i = {
					general: t,
					specific: []
				}), r && i.specific.push({
					name: r,
					weight: Number(E(ze(e) ?? [])) || 100
				});
				break;
			}
			case "keywords":
				n.keywords = A(e);
				break;
			case "received":
				n.received.push({
					what: E(ze(e) ?? []) || (n.received.length ? "revised" : "Received"),
					when: A(e)
				});
				break;
			case "acmConference": {
				let [t, r, i] = Re(e).map(j), a = j(ze(e) ?? []) || t;
				n.conference = {
					short: a,
					name: t,
					date: r,
					venue: i
				};
				break;
			}
			case "settopmatter":
				for (let t of E(A(e)).split(",")) {
					let [e, r = "true"] = t.split("=").map((e) => e.trim());
					e && (n.topmatter[e] = r);
				}
				break;
			default: Ve.includes(e.name) && (n.values[e.name] = (e.name === "acmDOI" ? t(A(e)) : j(A(e))).trim());
		}
	}, i = (e) => {
		for (let t of e) t.kind === "command" ? r(t) : t.kind === "environment" && (t.name === "document" ? i(t.children) : t.name === "abstract" && !Be(t.children) ? n.abstract = t.children : t.name === "teaserfigure" && n.teasers.push(t.children));
	};
	return i(e), n;
}
function Ge(e) {
	let t = e.findIndex((e) => e.kind === "special" && e.char === "~");
	return t === -1 ? [j(e), ""] : [j(e.slice(0, t)), j(e.slice(t + 1))];
}
function Ke(e) {
	let t = [], n = !1;
	for (let r of e) n ? t.at(-1).push(r) : t.push([r]), n = !r.after.some((e) => e.kind === "affiliation");
	return t;
}
var qe = (e, t) => e === 0 ? "" : e < t - 1 ? ", " : t === 2 ? " and " : ", and ", Je = [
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
function Ye(e, t, n) {
	let r = e.values, i = Number(r.acmMonth) || n.getMonth() + 1, a = r.acmYear ?? String(n.getFullYear()), [o, s] = Te[r.acmJournal] ?? ["", "XXXX-XXXX"], c = e.conference ?? (t === "sigconf" ? {
		short: "Conference’17",
		name: "ACM Conference",
		date: "July 2017",
		venue: "Washington, DC, USA"
	} : null);
	return {
		journal: o,
		issn: s,
		year: a,
		month: i,
		date: `${Je[i - 1]} ${a}`,
		volume: r.acmVolume ?? "1",
		number: r.acmNumber ?? "1",
		article: r.acmArticle ?? "",
		doi: r.acmDOI ?? "10.1145/nnnnnnn.nnnnnnn",
		isbn: r.acmISBN ?? "978-x-xxxx-xxxx-x/YY/MM",
		conference: c,
		booktitle: r.acmBooktitle || (c ? `Proceedings of ${c.name}${c.short === c.name ? "" : ` (${c.short})`}` : ""),
		copyright: r.setcopyright ?? "acmlicensed",
		copyrightYear: r.copyrightyear ?? a
	};
}
function Xe(e) {
	let t = (e) => `Permission to make digital or hard copies of ${e} of this work for personal or classroom use is granted without fee provided that copies are not made or distributed for profit or commercial advantage and that copies bear this notice and the full citation on the first page.`, n = (e) => `${t("all or part")} Copyrights for components of this work owned by others than ${e} must be honored. Abstracting with credit is permitted. To copy otherwise, or republish, to post on servers or to redistribute to lists, requires prior specific permission and/or a fee. Request permissions from permissions@acm.org.`;
	switch (e) {
		case "acmcopyright": return n("ACM");
		case "acmlicensed": return n("the author(s)");
		case "rightsretained": return `${t("part or all")} Copyrights for third-party components of this work must be honored. For all other uses, contact the owner/author(s).`;
		case "cc": return "This work is licensed under a Creative Commons Attribution 4.0 International License.";
		default: return "";
	}
}
function Ze(e) {
	if (e === "none" || e === "usgov") return "";
	if (e === "acmcopyright") return "ACM.";
	if (e === "cagov") return "Copyright Crown in Right of Canada.";
	let t = "Copyright held by the owner/author(s).";
	return /^(acmlicensed|licensedusgovmixed|licensedcagovmixed|licensedothergov)$/.test(e) ? `${t} Publication rights licensed to ACM.` : t;
}
// src/latex/classes/apa7.ts
var Qe = 72.27, $e = 1.655;
function et(e) {
	let t = (t) => e.includes(t), n = t("man") || t("stu");
	return {
		student: t("stu"),
		mask: t("mask"),
		floatsintext: t("floatsintext"),
		repeatTitle: !t("donotrepeattitle"),
		natbib: t("natbib"),
		other: [...n ? [] : [t("doc") ? "doc" : "jou"], ...e.filter((e) => [
			"apacite",
			"biblatex",
			"tt",
			"helv"
		].includes(e))]
	};
}
function tt(e) {
	let { other: t, natbib: n, floatsintext: r } = et(e), i = e.findLast((e) => /^1[012]pt$/.test(e)) ?? "12pt", a = e.includes("a4paper") ? "a4paper" : "letterpaper", o = C(y([i, a])), s = Object.fromEntries(Object.entries(o.sizes).map(([e, t]) => [e, {
		...t,
		baselineskip: t.baselineskip * $e
	}]));
	return {
		css: "apa",
		geometry: {
			...o,
			textWidth: o.paperWidth - 2 * Qe,
			textHeight: o.paperHeight - 2 * Qe,
			textLeft: Qe,
			textTop: 75.47,
			headsep: o.headsep + .3 * o.baselineskip,
			folio: !1,
			baselineskip: s.normalsize.baselineskip,
			parindent: .5 * Qe,
			sizes: s,
			footnotesep: 16
		},
		natbib: n ? [
			"authoryear",
			"longnamesfirst",
			"sort"
		] : null,
		...n ? { bibliographyStyle: "apacite" } : {},
		sectionNumber: ([e], t) => t ? String.fromCharCode(64 + e) : "",
		numberedLevels: 0,
		runInEnd: ".",
		indentAfterHeading: !0,
		appendixEquations: !0,
		appendixFloats: !0,
		floatsAtEnd: !r,
		captions: {
			figure: "Figure\xA0",
			table: "Table\xA0",
			end: ""
		},
		names: { refname: "References" },
		otherOptions: t
	};
}
var nt = (e) => e.args.findLast((e) => !e.optional)?.children ?? [];
function rt(e) {
	let t = [[]];
	for (let n of e) {
		if (n.kind !== "text" || !n.value.includes(",")) {
			t.at(-1).push(n);
			continue;
		}
		let e = 0;
		n.value.split(",").forEach((r, i) => {
			i && t.push([]), r && t.at(-1).push({
				...n,
				value: r,
				range: {
					start: n.range.start + e,
					end: n.range.start + e + r.length
				}
			}), e += r.length + 1;
		});
	}
	let n = (e) => e?.kind === "space" || e?.kind === "comment" || e?.kind === "parbreak";
	return t.map((e) => {
		let [t, r] = [0, e.length];
		for (; t < r && n(e[t]);) t++;
		for (; r > t && n(e[r - 1]);) r--;
		let [i, ...a] = e.slice(t, r);
		return i?.kind === "group" && !a.length ? i.children : e.slice(t, r);
	}).filter((e) => e.length);
}
function it(e) {
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		for (let r of e) r.kind === "command" ? t.set(r.name, r) : r.kind === "environment" && r.name === "document" && n(r.children);
	};
	n(e);
	let r = (...e) => {
		let n = e.map((e) => t.get(e)).find((e) => e !== void 0);
		return n ? nt(n) : null;
	}, i = t.get("authorsnames") ?? t.get("author"), a = rt(i?.args.find((e) => e.optional)?.children ?? []);
	return {
		title: r("title") ?? [],
		shortTitle: r("shorttitle"),
		authors: rt(i ? nt(i) : []).map((e, t) => ({
			name: e,
			marks: a[t] ?? null
		})),
		affiliations: rt(r("authorsaffiliations", "affiliation") ?? []),
		course: [
			"course",
			"professor",
			"duedate"
		].flatMap((e) => {
			let t = r(e);
			return t ? [t] : [];
		}),
		note: r("note"),
		authorNote: r("authornote"),
		abstract: r("abstract"),
		keywords: r("keywords")
	};
}
var at = (e) => t(e).replace(/[{}\s]/g, "");
// src/latex/keyval.ts
function ot(e) {
	let t = [], n = 0, r = "";
	for (let i of e) i === "{" && n++, i === "}" && n--, i === "," && n === 0 ? (t.push(r), r = "") : r += i;
	return t.push(r), t.map((e) => e.trim()).filter((e) => e !== "").map((e) => {
		let t = e.indexOf("=");
		if (t < 0) return [e, null];
		let n = e.slice(t + 1).trim();
		return [e.slice(0, t).trim(), /^\{.*\}$/.test(n) ? n.slice(1, -1) : n];
	});
}
// src/latex/classes/elsarticle.ts
function st(e) {
	let t = {
		mode: "preprint",
		size: 10,
		paper: "letterpaper",
		natbib: ["numbers"]
	};
	for (let n of e) n === "10pt" || n === "11pt" || n === "12pt" ? t.size = Number(n.slice(0, 2)) : n === "a4paper" || n === "letterpaper" || n === "a5paper" || n === "b5paper" || n === "legalpaper" || n === "executivepaper" ? t.paper = n : n === "authoryear" ? t.natbib = ["round", "authoryear"] : n === "number" || n === "numbers" ? t.natbib = ["numbers"] : n === "nonatbib" ? t.natbib = null : (n === "preprint" || n === "review" || n === "final" || n === "1p" || n === "3p" || n === "5p") && (t.mode = n);
	return t;
}
var ct = ["∗", "∗∗"], lt = ["⋆", "⋆⋆"], ut = (e) => {
	let t = "";
	for (let n = e; n > 0; n = Math.floor((n - 1) / 26)) t = String.fromCharCode(97 + (n - 1) % 26) + t;
	return t;
}, dt = {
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
function ft(e) {
	let t = [];
	for (let [n, r] of ot(d(e))) {
		let e = dt[n];
		e && r !== null && t.push(e === "country" ? r : `${r},`);
	}
	return O(t.join(" ")).root.children;
}
var pt = (e) => e.args.find((e) => e.optional), mt = (e) => e.args.filter((e) => !e.optional), ht = (e) => t(e ?? []).split(",").map((e) => e.trim()).filter(Boolean);
function gt(e) {
	let n = {
		title: [],
		authors: [],
		addresses: [],
		notes: [],
		emails: [],
		urls: []
	}, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
	for (let t of e.children) {
		if (t.kind !== "command") continue;
		let e = ht(pt(t)?.children)[0];
		(t.name === "address" || t.name === "affiliation") && e ? r.set(e, ut(r.size + 1)) : t.name === "cortext" && e ? i.set(e, i.size + 1) : t.name === "fntext" && e ? a.set(e, a.size + 1) : t.name === "tnotetext" && e && o.set(e, o.size + 1);
	}
	let s = (e) => {
		let n = [], r = null, s = [];
		for (let c of e) if (c.kind === "command" && c.name === "corref") {
			let e = i.get(t(mt(c)[0]?.children ?? []).trim());
			r = e ? ct[e - 1] ?? "" : "";
		} else if (c.kind === "command" && c.name === "fnref") for (let e of ht(mt(c)[0]?.children)) n.push(String(a.get(e) ?? 1));
		else if (c.kind === "command" && c.name === "tnoteref") for (let e of ht(mt(c)[0]?.children)) {
			let t = o.get(e);
			t && n.push(lt[t - 1] ?? "");
		}
		else s.push(c);
		return {
			kept: s,
			fn: n,
			cor: r
		};
	}, c = [], l = [];
	for (let u of e.children) {
		if (u.kind === "environment") {
			if (u.name === "abstract") n.abstract = u.children;
			else if (u.name === "keyword") {
				let e = [[]];
				for (let t of u.children) t.kind === "command" && t.name === "sep" ? e.push([]) : e.at(-1).push(t);
				n.keywords = e;
			}
			continue;
		}
		if (u.kind !== "command") continue;
		let e = mt(u)[0]?.children ?? [], d = ht(pt(u)?.children)[0];
		switch (u.name) {
			case "title": {
				let { kept: t, fn: r } = s(e);
				n.title = r.length ? [...t, ...O(`\\textsuperscript{${r.join(",")}}`).root.children] : t;
				break;
			}
			case "author": {
				let { kept: t, fn: i, cor: a } = s(e), o = ht(pt(u)?.children).map((e) => r.get(e) ?? "1");
				n.authors.push({
					name: t,
					marks: [
						...o,
						...i,
						...a ? [a] : []
					]
				}), c = t;
				break;
			}
			case "address":
				n.addresses.push({
					mark: d ? r.get(d) : null,
					text: e
				});
				break;
			case "affiliation":
				n.addresses.push({
					mark: d ? r.get(d) : null,
					text: ft(e)
				});
				break;
			case "ead": {
				let n = t(pt(u)?.children ?? []).trim();
				l.push({
					tag: n === "url" ? "url" : "email",
					address: t(e).trim(),
					author: c
				});
				break;
			}
			case "cortext":
				d && n.notes.push({
					kind: "cortext",
					mark: ct[i.get(d) - 1] ?? "",
					text: e
				});
				break;
			case "fntext":
				d && n.notes.push({
					kind: "fntext",
					mark: String(a.get(d)),
					text: e
				});
				break;
			case "tnotetext": d && n.notes.push({
				kind: "tnote",
				mark: lt[o.get(d) - 1] ?? "",
				text: e
			});
		}
	}
	n.emails = l.filter((e) => e.tag === "email").map(({ address: e, author: t }) => ({
		address: e,
		author: t
	})), n.urls = l.filter((e) => e.tag === "url").map(({ address: e, author: t }) => ({
		address: e,
		author: t
	}));
	let u = {
		tnote: 0,
		cortext: 1,
		fntext: 2
	};
	return n.notes.sort((e, t) => u[e.kind] - u[t.kind]), n;
}
// src/latex/classes/llncs.ts
var _t = 72.27 / 2.54, vt = (e, t, n, r = e.toLowerCase()) => ({
	title: e,
	head: t,
	body: n,
	counter: r,
	end: "."
}), yt = [
	"Theorem",
	"Corollary",
	"Definition",
	"Lemma",
	"Proposition"
], bt = [
	"Case",
	"Conjecture",
	"Example",
	"Exercise",
	"Note",
	"Problem",
	"Property",
	"Question",
	"Solution",
	"Remark"
];
function xt(e) {
	let t = [...yt.map((e) => vt(e, "bf", "it")), ...bt.map((e) => vt(e, "it", "rm"))].map((t) => ({
		...t,
		...e.includes("envcountsame") ? { counter: "theorem" } : {},
		...e.includes("envcountsect") ? { within: "section" } : {}
	}));
	return {
		...Object.fromEntries(t.map((e) => [String(e.title).toLowerCase(), e])),
		claim: vt("Claim", "it", "rm", null),
		proof: vt("Proof", "it", "rm", null)
	};
}
var St = 1.166 * _t;
function Ct(e) {
	let t = C(y(e)), n = {
		...t.sizes,
		footnotesize: t.sizes.small
	};
	return {
		css: "llncs",
		geometry: {
			...t,
			textWidth: 12.2 * _t,
			textHeight: 19.3 * _t,
			textLeft: 72.27 + 63,
			textTop: t.textTop - t.headsep + 16,
			headsep: 16,
			folio: !1,
			sizes: n,
			list: {
				...t.list,
				topsep: 8,
				parsep: 0,
				itemsep: 0,
				leftmargini: 17
			},
			footnotesep: 7.7
		},
		numberedLevels: 2,
		runIn: /* @__PURE__ */ new Set([
			"subsubsection",
			"paragraph",
			"subparagraph"
		]),
		indentAfterHeading: !1,
		captions: {
			figure: "Fig. ",
			table: "Table\xA0",
			end: ". "
		},
		bibLabel: (e) => `${e}.`,
		citeNumbers: {
			between: ",\\,",
			dash: "--",
			ranges: !0
		},
		itemizeLabels: [
			"–",
			"•",
			"∗",
			"·"
		],
		theorems: xt(e),
		names: {
			refname: "References",
			ackname: "Acknowledgments.",
			discintname: "Disclosure of Interests.",
			keywordname: "Keywords:"
		}
	};
}
var wt = (e) => e?.args.findLast((e) => !e.optional)?.children;
function Tt(e) {
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		for (let r of e) r.kind === "command" ? t.set(r.name, r) : r.kind === "environment" && r.name === "document" && n(r.children);
	};
	n(e);
	let r = (e) => wt(t.get(e)), i = (e) => Et(r(e) ?? [], "and"), a = r("title") ?? [];
	return {
		title: a,
		subtitle: r("subtitle") ?? null,
		authors: i("author"),
		institutes: i("institute"),
		runningTitle: r("titlerunning") ?? a,
		runningAuthors: r("authorrunning") ?? null
	};
}
function Et(e, t) {
	if (!e.length) return [];
	let n = [[]];
	for (let r of e) r.kind === "command" && r.name === t ? n.push([]) : n.at(-1).push(r);
	return n;
}
var Dt = (e, t) => e < t - 1 ? ", " : t === 2 ? " and " : ", and ", Ot = [
	[1e3, "M"],
	[900, "CM"],
	[500, "D"],
	[400, "CD"],
	[100, "C"],
	[90, "XC"],
	[50, "L"],
	[40, "XL"],
	[10, "X"],
	[9, "IX"],
	[5, "V"],
	[4, "IV"],
	[1, "I"]
];
function kt(e) {
	let t = "";
	for (let [n, r] of Ot) for (; e >= n;) t += r, e -= n;
	return t;
}
var M = (e) => e ? String.fromCharCode(64 + e) : "", At = (e) => M(e).toLowerCase(), N = (e, t) => ({
	fontSize: e,
	baselineskip: t
}), jt = {
	10: {
		tiny: N(5, 6),
		scriptsize: N(7, 8),
		footnotesize: N(8, 9),
		small: N(9, 10),
		normalsize: N(10, 12),
		large: N(12, 14),
		Large: N(14, 17),
		LARGE: N(17, 20),
		huge: N(20, 24),
		Huge: N(24, 28)
	},
	11: {
		tiny: N(6, 7),
		scriptsize: N(8, 9),
		footnotesize: N(9, 10.5),
		small: N(10, 12),
		normalsize: N(11, 13.3846),
		large: N(12, 14),
		Large: N(14, 17),
		LARGE: N(17, 20),
		huge: N(20, 24),
		Huge: N(24, 28)
	},
	12: {
		tiny: N(6, 7),
		scriptsize: N(8, 9),
		footnotesize: N(9, 10.5),
		small: N(10, 12),
		normalsize: N(12, 13.92),
		large: N(14, 17),
		Large: N(17, 20),
		LARGE: N(20, 24),
		huge: N(22, 26),
		Huge: N(24, 28)
	}
}, Mt = {
	journal: {
		10: [
			58,
			-52.93199,
			21.342
		],
		11: [
			52,
			-52.59776,
			20.29163
		],
		12: [
			50,
			-52.59796,
			20.42401
		]
	},
	conference: {
		10: [
			56,
			-55.70636,
			18.56761
		],
		11: [
			50,
			-54.67984,
			18.20955
		],
		12: [
			48,
			-54.41234,
			18.60963
		]
	}
}, Nt = [
	"9pt",
	"onecolumn",
	"draft",
	"draftcls",
	"draftclsnofoot",
	"peerreview",
	"peerreviewca",
	"technote",
	"compsoc",
	"transmag",
	"cspaper"
], Pt = {
	title: "Proof",
	counter: null,
	head: "it",
	body: "rm",
	end: ":",
	noteIsTitle: !0,
	qed: "filled"
};
function Ft(e) {
	let t = e.includes("conference"), n = C(y(e)), { size: r } = n.options, [i, a, o] = Mt[t ? "conference" : "journal"][r], s = jt[r], { fontSize: c, baselineskip: l } = s.normalsize;
	return {
		css: t ? "ieee conference" : "ieee",
		geometry: {
			...n,
			textWidth: 516,
			columnSep: 12,
			textHeight: i * l,
			textLeft: (n.paperWidth - 516) / 2,
			textTop: 72.27 + a + 12 + o + f(c, l),
			topskip: l,
			headsep: o,
			folio: !1,
			fontSize: c,
			baselineskip: l,
			parindent: c,
			em: c,
			sizes: s,
			list: {
				topsep: 2,
				partopsep: 0,
				parsep: 0,
				itemsep: 0,
				labelsep: .6 * c,
				leftmargini: 2 * c
			},
			footnotesep: .7 * s.footnotesize.baselineskip,
			family: "Termes"
		},
		sectionNumber: ([e, t, n, r], i) => [
			i ? M(e) : kt(e),
			t ? `-${M(t)}` : "",
			n ? String(n) : "",
			r ? At(r) : ""
		].join(""),
		headingNumber: (e) => {
			let t = e.at(-1);
			return [
				`${kt(t)}.`,
				`${M(t)}.`,
				`${t})`,
				`${At(t)})`
			][e.length - 1];
		},
		numberedLevels: 4,
		runIn: /* @__PURE__ */ new Set([
			"subsubsection",
			"paragraph",
			"subparagraph"
		]),
		runInEnd: ":",
		indentAfterHeading: !0,
		captions: {
			figure: "Fig.\xA0",
			table: "TABLE\xA0",
			end: ".",
			tableEnd: ""
		},
		floatNumber: (e, t) => e === "table" ? kt(t) : String(t),
		citeNumbers: {
			between: "], [",
			dash: "]--["
		},
		itemizeLabels: [
			"•",
			"–",
			"∗",
			"·"
		],
		enumerateLabel: (e, t) => `${[
			String(t),
			At(t),
			kt(t).toLowerCase(),
			M(t)
		][e - 1]})`,
		theorems: { IEEEproof: Pt },
		theoremStyle: {
			head: "it",
			body: "rm",
			end: ":"
		},
		theoremSection: ([e], t) => t ? M(e) : String(e),
		titleGap: t ? {
			nominal: l,
			min: .75 * l
		} : {
			nominal: 2.5 * l,
			min: 2 * l
		},
		otherOptions: e.filter((e) => Nt.includes(e))
	};
}
var It = (e, t = 0) => e.args.filter((e) => !e.optional)[t]?.children ?? [];
function Lt(e) {
	return Et(e, "and").map((e) => e.flatMap((e) => e.kind === "command" && /^IEEEauthorblock[NA]$/.test(e.name) ? [{
		kind: e.name.endsWith("N") ? "name" : "affiliation",
		children: It(e)
	}] : []));
}
function Rt(e) {
	let t = [];
	return {
		rest: e.flatMap((e) => {
			if (e.kind === "group") {
				let n = Rt(e.children);
				return t.push(...n.notes), [{
					...e,
					children: n.rest
				}];
			}
			if (e.kind !== "command") return [e];
			if (e.name === "thanks") return t.push(It(e)), [];
			if (e.name === "IEEEcompsocitemizethanks") return t.push(...Et(It(e), "IEEEcompsocthanksitem").filter((e) => e.some((e) => e.kind !== "space"))), [];
			if (!e.args.length) return [e];
			let n = e.args.map((e) => {
				let n = Rt(e.children);
				return t.push(...n.notes), {
					...e,
					children: n.rest
				};
			});
			return [{
				...e,
				args: n
			}];
		}),
		notes: t
	};
}
var zt = (e) => e.map((e) => {
	if (e.kind === "text") return e.value.toUpperCase();
	if (e.kind === "special") return e.char === "~" ? " " : e.char;
	if (e.kind === "group") return zt(e.children);
	if (e.kind !== "command") return e.kind === "space" ? " " : "";
	let t = e.args.filter((e) => !e.optional).map((e) => e.children);
	return e.name === "MakeLowercase" ? E(t.flat()).toLowerCase() : t.length ? t.map(zt).join("") : /^((La)?TeX|[&%$#_])$/.test(e.name) ? e.name : " ";
}).join("");
function Bt(e) {
	let t, n = (e) => {
		for (let r of e) r.kind === "command" && r.name === "markboth" ? t = r : r.kind === "environment" && r.name === "document" && n(r.children);
	};
	n(e);
	let r = (e) => t ? zt(It(t, e)).replace(/\s+/g, " ").trim() : "";
	return {
		left: r(0),
		right: r(1)
	};
}
// src/latex/classes/revtex.ts
var P = (e, t) => ({
	fontSize: e,
	baselineskip: t
}), Vt = {
	10: {
		tiny: P(5, 6),
		scriptsize: P(7, 8),
		footnotesize: P(8, 9.5),
		small: P(9, 10.5),
		normalsize: P(10, 11.5),
		large: P(12, 14),
		Large: P(14.4, 18),
		LARGE: P(17.28, 22),
		huge: P(20.74, 25),
		Huge: P(24.88, 30)
	},
	11: {
		tiny: P(6, 7),
		scriptsize: P(8, 9.5),
		footnotesize: P(9, 11),
		small: P(10, 12),
		normalsize: P(10.95, 13.6),
		large: P(12, 14),
		Large: P(14.4, 18),
		LARGE: P(17.28, 22),
		huge: P(20.74, 25),
		Huge: P(24.88, 30)
	},
	12: {
		tiny: P(6, 7),
		scriptsize: P(8, 9.5),
		footnotesize: P(10, 14.5),
		small: P(10.95, 14.5),
		normalsize: P(12, 14),
		large: P(14.4, 18),
		Large: P(17.28, 22),
		LARGE: P(20.74, 25),
		huge: P(24.88, 30),
		Huge: P(24.88, 30)
	}
}, Ht = [
	"aip",
	"aapm",
	"sor",
	"osa",
	"rmp",
	"galley",
	"endfloats",
	"endfloats*",
	"eqsecnum",
	"superbib",
	"citeautoscript",
	"author-year",
	"linenumbers"
];
function Ut(e) {
	let t = (t, n = []) => t.includes(e.findLast((e) => t.includes(e) || n.includes(e))), n = t(["preprint", "manuscript"], ["reprint"]), r = e.findLast((e) => /^1[012]pt$/.test(e));
	return {
		size: r ? Number.parseInt(r) : n ? 12 : 10,
		preprint: n,
		twocolumn: t(["twocolumn", "reprint"], ["onecolumn", "preprint"]),
		tightenlines: e.includes("tightenlines"),
		letters: e.includes("prl"),
		superscript: t(["superscriptaddress"], [
			"groupedaddress",
			"unsortedaddress",
			"runinaddress"
		]),
		runin: t(["runinaddress"], [
			"superscriptaddress",
			"groupedaddress",
			"unsortedaddress"
		]),
		preprintNumbers: t(["preprintnumbers", "preprint"], ["nopreprintnumbers", "reprint"]),
		pacs: t(["showpacs"], ["noshowpacs"]),
		keywords: t(["showkeys"], ["noshowkeys"]),
		footinbib: !t(["nofootinbib"], ["footinbib"]),
		titles: !t(["nolongbibliography"], ["longbibliography"]),
		other: e.filter((e) => Ht.includes(e))
	};
}
function Wt(e) {
	let { size: t, preprint: n, twocolumn: r, tightenlines: i, letters: a, other: o } = Ut(e), s = t !== 10, c = s && !i ? 1.5 : 1, l = Object.fromEntries(Object.entries(Vt[t]).map(([e, t]) => [e, P(t.fontSize, t.baselineskip * c)]));
	a && !s && (l.normalsize = P(10, 12));
	let { fontSize: u, baselineskip: d } = l.normalsize, f = C(y(e));
	return {
		css: [
			"revtex",
			...s ? ["manuscript"] : [],
			...n ? ["preprint"] : [],
			...s && i ? ["tight"] : [],
			...a ? ["letters"] : []
		].join(" "),
		geometry: {
			...f,
			textWidth: s ? 468 : 510,
			textHeight: s ? 665.5 : 672,
			textLeft: 72.27 - (s ? 0 : 18.06749),
			textTop: 72.27 + (s ? 0 : -20),
			topskip: 10,
			headsep: s ? 25 : 16,
			footskip: 30,
			...n ? {} : { folio: !1 },
			fontSize: u,
			baselineskip: d,
			parindent: s ? 15 : 10,
			em: u,
			sizes: l,
			list: s ? {
				topsep: 10,
				partopsep: 3,
				parsep: 5,
				itemsep: 5,
				labelsep: 6,
				leftmargini: 30
			} : {
				topsep: 8,
				partopsep: 2,
				parsep: 4,
				itemsep: 4,
				labelsep: 4,
				leftmargini: 25
			},
			footnotesep: 1,
			...r ? { columnSep: s ? 10 : 18 } : { columnSep: void 0 }
		},
		natbib: ["numbers", "sort&compress"],
		bibliographyStyle: "apsrev4-2",
		sectionNumber: ([e, t, n, r], i) => (i ? [
			M(e),
			t && String(t),
			n && At(n),
			r && String(r)
		] : [
			kt(e),
			t && M(t),
			n && String(n),
			r && At(r)
		]).filter(Boolean).join(" "),
		headingNumber: (e, t) => {
			let n = e.at(-1);
			return `${(t ? [
				M,
				String,
				At,
				String
			] : [
				kt,
				M,
				String,
				At
			])[e.length - 1](n)}.`;
		},
		numberedLevels: a ? 0 : 4,
		runIn: /* @__PURE__ */ new Set(["paragraph", "subparagraph"]),
		indentAfterHeading: !0,
		appendixEquations: !a,
		captions: {
			figure: "FIG.\xA0",
			table: "TABLE\xA0",
			end: ". "
		},
		floatNumber: (e, t) => e === "table" ? kt(t) : String(t),
		itemizeLabels: [
			"•",
			"–",
			"∗",
			"·"
		],
		names: { refname: "" },
		otherOptions: o
	};
}
function Gt(e) {
	return "∗†‡§¶"[(e - 1) % 5].repeat(Math.floor((e - 1) / 5) + 1);
}
var Kt = (e) => e.args.findLast((e) => !e.optional)?.children ?? [], qt = (e) => e.args.find((e) => e.optional)?.children, Jt = /* @__PURE__ */ new Set([
	"email",
	"homepage",
	"thanks",
	"altaffiliation"
]), Yt = {
	date: "Dated:\xA0",
	received: "Received ",
	revised: "Revised ",
	accepted: "Accepted ",
	published: "Published "
};
function Xt(e) {
	let t = {
		title: [],
		groups: [],
		dates: [],
		abstract: null,
		keywords: null,
		pacs: null,
		preprints: []
	}, n = /* @__PURE__ */ new Map(), r = null, i = !0, a = () => ((i || !t.groups.length) && t.groups.push({
		authors: [],
		affiliations: [],
		collaborations: []
	}), i = !1, t.groups.at(-1)), o = (e) => {
		for (let s of e) {
			if (s.kind === "environment") {
				s.name === "document" ? o(s.children) : s.name === "abstract" && (t.abstract = s.children);
				continue;
			}
			if (s.kind !== "command") continue;
			let { name: e } = s, c = Kt(s);
			e === "title" ? t.title = c : e === "author" ? (t.groups.at(-1)?.affiliations.length && (i = !0), a().authors.push(r = {
				text: c,
				notes: []
			})) : e === "affiliation" ? (i && t.groups.at(-1) || a()).affiliations.push(r = {
				text: c,
				notes: []
			}) : e === "noaffiliation" ? i = !0 : e === "collaboration" ? ((t.groups.at(-1) ?? a()).collaborations.push(r = {
				text: c,
				notes: []
			}), i = !0) : Jt.has(e) ? r?.notes.push({
				name: e,
				before: qt(s) ?? [],
				text: c
			}) : Object.hasOwn(Yt, e) ? n.set(e, {
				word: qt(s) ?? Yt[e],
				text: c
			}) : e === "keywords" ? t.keywords = c : e === "pacs" ? t.pacs = c : e === "preprint" && t.preprints.push(c);
		}
	};
	return o(e), t.dates = Object.keys(Yt).flatMap((e) => n.get(e) ?? []), t;
}
function Zt(e, t) {
	return {
		keys: ["REVTEX42Control", "apsrev42Control"],
		bib: [
			...t.map((e, t) => `@FOOTNOTE{Note${t + 1},key="Note${t + 1}",note={${e}}}`),
			"@CONTROL{REVTEX42Control}",
			`@CONTROL{apsrev42Control,author="08",editor="1",pages="0",title="${Ut(e).titles ? "0" : ""}",year="1"}`
		].join("\n")
	};
}
// src/latex/classes/layout.ts
var Qt = {
	css: null,
	natbib: null,
	chapters: !1,
	titlepage: !1,
	sectionNumber: ([e, ...t], n) => [n ? M(e) : e, ...t].join("."),
	numberedLevels: 3,
	runIn: /* @__PURE__ */ new Set(["paragraph", "subparagraph"]),
	indentAfterHeading: !1,
	captions: {
		figure: "Figure\xA0",
		table: "Table\xA0",
		end: ": "
	},
	bibLabel: (e) => `[${e}]`,
	itemizeLabels: [
		"•",
		"–",
		"∗",
		"·"
	],
	theorems: {},
	names: { refname: "References" }
};
function $t(e) {
	let t = e?.options ?? [];
	switch (e?.name) {
		case "elsarticle": {
			let { size: e, paper: n, natbib: r } = st(t);
			return {
				...Qt,
				css: "elsarticle",
				geometry: C({
					size: e,
					paper: n
				}),
				natbib: r,
				headingNumber: (e) => `${e.join(".")}.`,
				indentAfterHeading: !0
			};
		}
		case "llncs": return {
			...Qt,
			...Ct(t)
		};
		case "IEEEtran": return {
			...Qt,
			...Ft(t)
		};
		case "acmart": return {
			...Qt,
			...Fe(t)
		};
		case "revtex4-2": return {
			...Qt,
			...Wt(t)
		};
		case "apa7": return {
			...Qt,
			...tt(t)
		};
		case "report": return {
			...Qt,
			css: "report",
			geometry: C(y(t)),
			chapters: !0,
			titlepage: !t.includes("notitlepage"),
			numberedLevels: 3,
			names: { refname: "Bibliography" }
		};
		default: return e?.style ? {
			...Qt,
			...w(e.style)
		} : {
			...Qt,
			geometry: C(y(t)),
			titlepage: t.includes("titlepage")
		};
	}
}
// src/latex/classes/geometry-package.ts
var en = 72.27, tn = 12, nn = 25, rn = {
	pt: 1,
	bp: en / 72,
	in: en,
	cm: en / 2.54,
	mm: en / 25.4,
	pc: 12,
	dd: 1238 / 1157,
	cc: 14856 / 1157,
	sp: 1 / 65536
}, an = (e, t) => [e * rn.mm, t * rn.mm], on = (e, t) => [e * en, t * en], sn = {
	a3paper: an(297, 420),
	a4paper: an(210, 297),
	a5paper: an(148, 210),
	a6paper: an(105, 148),
	b4paper: an(250, 353),
	b5paper: an(176, 250),
	b6paper: an(125, 176),
	letterpaper: on(8.5, 11),
	ansiapaper: on(8.5, 11),
	legalpaper: on(8.5, 14),
	executivepaper: on(7.25, 10.5)
}, cn = {
	left: "lmargin",
	inner: "lmargin",
	innermargin: "lmargin",
	right: "rmargin",
	outer: "rmargin",
	outermargin: "rmargin",
	top: "tmargin",
	bottom: "bmargin",
	totalwidth: "width",
	totalheight: "height",
	body: "text",
	hratio: "hmarginratio",
	vratio: "vmarginratio",
	ratio: "marginratio",
	head: "headheight",
	foot: "footskip",
	papername: "paper"
}, ln = {
	scale: ["hscale", "vscale"],
	total: ["width", "height"],
	text: ["textwidth", "textheight"],
	hmargin: ["lmargin", "rmargin"],
	vmargin: ["tmargin", "bmargin"],
	marginratio: ["hmarginratio", "vmarginratio"],
	papersize: ["paperwidth", "paperheight"],
	offset: ["hoffset", "voffset"]
}, un = {
	hdivide: [
		"lmargin",
		"width",
		"rmargin"
	],
	vdivide: [
		"tmargin",
		"height",
		"bmargin"
	]
}, dn = [
	"lmargin",
	"rmargin",
	"tmargin",
	"bmargin",
	"width",
	"height",
	"textwidth",
	"textheight",
	"paperwidth",
	"paperheight",
	"headheight",
	"headsep",
	"footskip",
	"bindingoffset",
	"columnsep",
	"hoffset",
	"voffset"
], fn = (e) => dn.includes(e), pn = /^(driver|dvips|dvipdfmx?|xdvipdfmx|pdftex|luatex|xetex|vtex|verbose|onecolumn|portrait|ignore(all|head|foot|headfoot|mp)|resetpaper|truedimen|marginpar(width|sep)?|nomarginpar|reversemp|reversemarginpar)$/;
function mn(e, t, n) {
	let { geometry: r, diagnostics: i } = hn(e, t, n), a = t.find((e) => e.kind === "environment" && e.name === "document"), o = [...t, ...a?.kind === "environment" ? a.children : []].findLast((e) => e.kind === "command" && e.name === "pagestyle");
	if (o?.kind !== "command") return {
		geometry: r,
		diagnostics: i
	};
	let s = E(o.args[0]?.children ?? []).trim();
	return s === "empty" ? {
		geometry: {
			...r,
			folio: !1
		},
		diagnostics: i
	} : (s !== "plain" && i.push({
		range: o.range,
		severity: "warning",
		code: "syntax/page-style",
		message: `The page style “${s}” isn’t supported by the emulator: each page has its number at the foot, as with plain. empty leaves the number out.`,
		source: "syntax"
	}), {
		geometry: r,
		diagnostics: i
	});
}
function hn(e, t, n) {
	let r = gn(t);
	if (!r) return {
		geometry: e,
		diagnostics: []
	};
	let i = [], a = {
		lengths: {},
		scale: {},
		ratio: {},
		flags: /* @__PURE__ */ new Set()
	};
	n.includes("landscape") && a.flags.add("landscape");
	for (let { text: t, range: n } of r) for (let [r, o] of ot(t)) _n(a, r, o, e) || i.push({
		range: n,
		severity: "warning",
		code: "syntax/geometry-option",
		message: `The geometry option “${o === null ? r : `${r}=${o}`}” isn’t applied: the emulator doesn’t support it, or its value can’t be read. The PDF’s margins may differ from pdflatex’s.`,
		source: "syntax"
	});
	if (a.flags.has("pass")) return {
		geometry: e,
		diagnostics: i
	};
	let o = bn(a, e);
	return o.textWidth <= 0 || o.textHeight <= 0 ? (i.push({
		range: r.at(-1).range,
		severity: "error",
		code: "syntax/geometry-page",
		message: "These margins leave no room for text on the page, so they are ignored. Make them smaller.",
		source: "syntax"
	}), {
		geometry: e,
		diagnostics: i
	}) : {
		geometry: o,
		diagnostics: i
	};
}
function gn(e) {
	let t = [], n = !1;
	for (let r of e) {
		if (r.kind === "environment" && r.name === "document") break;
		if (r.kind !== "command") continue;
		let e = r.args.find((e) => !e.optional);
		if (r.name === "usepackage") {
			if (!E(e?.children ?? []).split(",").some((e) => e.trim() === "geometry")) continue;
			n = !0;
			let i = r.args.find((e) => e.optional);
			i && t.push({
				text: d(i.children),
				range: r.range
			});
		} else r.name === "geometry" && e && t.push({
			text: d(e.children),
			range: r.range
		});
	}
	return n ? t : null;
}
function _n(e, t, n, r) {
	let i = cn[t] ?? t, a = (n ?? "").split(",").map((e) => e.trim());
	if (i === "margin") {
		let [t, n = t] = a;
		return _n(e, "hmargin", t, r) && _n(e, "vmargin", n, r);
	}
	if (ln[i]) {
		let [t, n = t] = a, [o, s] = ln[i];
		return _n(e, o, t, r) && _n(e, s, n, r);
	}
	if (i === "divide") return _n(e, "hdivide", n, r) && _n(e, "vdivide", n, r);
	if (un[i]) return un[i].every((t, n) => !a[n] || a[n] === "*" || _n(e, t, a[n], r));
	if (fn(i)) {
		let t = yn(n ?? "", r);
		return t !== null && (e.lengths[i] = t, !0);
	}
	if (i === "hscale" || i === "vscale" || i === "lines") {
		let t = Number(n ?? NaN);
		return t > 0 && (i === "lines" ? e.lines = t : e.scale[i === "hscale" ? "h" : "v"] = Cn(t), !0);
	}
	if (i === "hmarginratio" || i === "vmarginratio") {
		let t = /^(\d+)\s*:\s*(\d+)$/.exec(n ?? "");
		return !t || !Number(t[2]) ? !1 : (e.ratio[i === "hmarginratio" ? "h" : "v"] = [Number(t[1]), Number(t[2])], !0);
	}
	let o = n === null || n === "" || n.toLowerCase() === "true";
	if (!o && n.toLowerCase() !== "false" && i !== "paper") return pn.test(i);
	if (i === "hcentering" || i === "vcentering" || i === "centering") return o && i !== "vcentering" && (e.ratio.h = [1, 1]), o && i !== "hcentering" && (e.ratio.v = [1, 1]), !0;
	let s = i === "paper" ? n : i;
	if (sn[s]) return e.paper = sn[s], !0;
	if (i === "nohead" || i === "nofoot" || i === "noheadfoot") return o && i !== "nofoot" && (e.lengths.headheight = e.lengths.headsep = 0), o && i !== "nohead" && (e.lengths.footskip = 0), !0;
	let c = vn[i];
	if (c) {
		for (let t of c) o ? e.flags.add(t) : e.flags.delete(t);
		return !0;
	}
	return pn.test(i) || !o && /^(twoside|twocolumn)$/.test(i);
}
var vn = {
	includehead: ["head"],
	includefoot: ["foot"],
	includeheadfoot: ["head", "foot"],
	heightrounded: ["heightrounded"],
	landscape: ["landscape"],
	pass: ["pass"]
};
function yn(e, t) {
	let n = /^([-+]?(?:\d+\.?\d*|\.\d+)?)\s*(?:(?:true\s*)?([a-z]{2})|\\([a-z]+))\s*$/i.exec(e.trim());
	if (!n) return null;
	let r = /^[-+]?$/.test(n[1]) ? Number(`${n[1]}1`) : Number(n[1]);
	if (n[3] !== void 0) {
		let e = {
			paperwidth: t.paperWidth,
			paperheight: t.paperHeight,
			textwidth: t.textWidth,
			textheight: t.textHeight,
			baselineskip: t.baselineskip
		};
		return e[n[3]] === void 0 ? null : r * e[n[3]];
	}
	if (/^[-+]?$/.test(n[1])) return null;
	let i = n[2].toLowerCase();
	return i === "em" ? r * t.em : i === "ex" ? r * t.em * .430555 : rn[i] === void 0 ? null : r * rn[i];
}
function bn(e, t) {
	let { lengths: n, flags: r } = e, [i, a] = e.paper ?? [t.paperWidth, t.paperHeight];
	i = n.paperwidth ?? i, a = n.paperheight ?? a, r.has("landscape") && ([i, a] = [a, i]);
	let o = (n.headheight ?? tn) + (n.headsep ?? nn), s = n.footskip ?? t.footskip, c = n.bindingoffset ?? 0, l = (r.has("head") ? o : 0) + (r.has("foot") ? s : 0), u = i - c, d = n.textwidth ?? n.width ?? (e.scale.h === void 0 ? void 0 : e.scale.h * u), f = e.lines === void 0 ? n.textheight : (e.lines - 1) * t.baselineskip + t.topskip, p = f === void 0 ? n.height ?? (e.scale.v === void 0 ? void 0 : e.scale.v * a) : f + l, m = xn(u, n.lmargin, d, n.rmargin, e.ratio.h, [1, 1]), h = xn(a, n.tmargin, p, n.bmargin, e.ratio.v, [2, 3]), g = h.body - l;
	return r.has("heightrounded") && (g = Math.round((g - t.topskip) / t.baselineskip) * t.baselineskip + t.topskip), {
		...t,
		paperWidth: i,
		paperHeight: a,
		textWidth: Sn(m.body),
		textHeight: Sn(g),
		textLeft: Sn(m.before + c + (n.hoffset ?? 0)),
		textTop: Sn(h.before + (r.has("head") ? o : 0) + (n.voffset ?? 0)),
		footskip: s,
		...t.columnSep === void 0 ? {} : { columnSep: n.columnsep ?? t.columnSep }
	};
}
function xn(e, t, n, r, i, a) {
	if (t !== void 0 && r !== void 0) return {
		before: t,
		body: e - t - r
	};
	if (n !== void 0) {
		if (t !== void 0) return {
			before: t,
			body: n
		};
		if (r !== void 0) return {
			before: e - n - r,
			body: n
		};
	}
	let o = (e, [t, n]) => e * t / (t + n), [s, c] = i ?? a;
	if (n !== void 0 || t === void 0 && r === void 0) {
		let t = n ?? Cn(.7) * e;
		return {
			before: o(e - t, [s, c]),
			body: t
		};
	}
	let l = e - Cn(.7) * e;
	if (t !== void 0) {
		let n = i ? t * c / s : o(l, a);
		return {
			before: t,
			body: e - t - n
		};
	}
	let u = i ? r * s / c : o(l, a);
	return {
		before: u,
		body: e - u - r
	};
}
var Sn = (e) => Math.round(e * 1e6) / 1e6, Cn = (e) => Math.round(e * 65536) / 65536;
// src/render/hnode.ts
function F(e, t = {}, n = []) {
	return {
		tag: e,
		attrs: t,
		children: n
	};
}
var wn = (e) => typeof e == "string" ? e : e.children.map(wn).join(""), Tn = /* @__PURE__ */ new Set([
	"br",
	"hr",
	"col",
	"wbr",
	"img"
]), En = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function Dn(e) {
	if (typeof e == "string") return En(e);
	if (e.tag === "#text") return e.children.map(Dn).join("");
	let t = Object.entries(e.attrs).map(([e, t]) => ` ${e}="${En(t)}"`).join("");
	return Tn.has(e.tag) ? `<${e.tag}${t}>` : `<${e.tag}${t}>${e.children.map(Dn).join("")}</${e.tag}>`;
}
// src/latex/bibtex/bib-parser.ts
var On = /\s/, kn = /[\s"#%'(),={}]/;
function An(e, t = /* @__PURE__ */ new Map()) {
	let n = new Map(t), r = [], i = [], a = /* @__PURE__ */ new Set(), o = [], s = "", c = 0, l = (t) => e.slice(0, t).split("\n").length, u = () => {
		for (; c < e.length && On.test(e[c]);) c++;
	}, d = () => {
		let t = c;
		for (; c < e.length && !kn.test(e[c]);) c++;
		return e.slice(t, c);
	};
	class f extends Error {}
	let p = (e) => {
		throw new f(`${e} (line ${l(c)})`);
	}, m = () => {
		u();
		let t = e[c];
		if (t === "{") {
			let t = 0, n = c + 1;
			for (; c < e.length; c++) if (e[c] === "{") t++;
			else if (e[c] === "}" && --t === 0) break;
			return c >= e.length && p("Unbalanced braces"), e.slice(n, c++);
		}
		if (t === "\"") {
			let t = 0, n = ++c;
			for (; c < e.length; c++) if (e[c] === "{") t++;
			else if (e[c] === "}") t--;
			else if (e[c] === "\"" && t === 0) break;
			return c >= e.length && p("Unterminated string"), e.slice(n, c++);
		}
		if (t !== void 0 && /\d/.test(t)) {
			let t = c;
			for (; c < e.length && /\d/.test(e[c]);) c++;
			return e.slice(t, c);
		}
		let r = d().toLowerCase();
		return r || p("Expected a field value"), n.has(r) ? n.get(r) : (o.push(`Warning--string name "${r}" is undefined`), "");
	}, h = () => {
		let t = m();
		for (u(); e[c] === "#";) c++, t += m(), u();
		return t.replace(/\s+/g, " ").trim();
	};
	for (; c < e.length;) {
		let t = e.indexOf("@", c);
		if (t === -1) break;
		c = t + 1, u();
		let m = d().toLowerCase();
		if (m === "comment") continue;
		u();
		let g = e[c];
		if (g !== "{" && g !== "(") continue;
		let _ = g === "{" ? "}" : ")";
		c++;
		let v = t;
		try {
			if (m === "preamble") {
				s += h(), u(), e[c] !== _ && p("Expected end of @preamble"), c++;
				continue;
			}
			if (m === "string") {
				u();
				let t = d().toLowerCase();
				u(), e[c] !== "=" && p("Expected = in @string"), c++, n.set(t, h()), u(), e[c] !== _ && p("Expected end of @string"), c++;
				continue;
			}
			u();
			let t = c;
			for (; c < e.length && e[c] !== "," && !On.test(e[c]) && e[c] !== _;) c++;
			let f = e.slice(t, c), g = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map();
			for (;;) {
				if (u(), e[c] === _ || (e[c] !== "," && p(`Expected , or ${_} in entry ${f}`), c++, u(), e[c] === _)) {
					c++;
					break;
				}
				let t = d().toLowerCase();
				t || p(`Expected a field name in entry ${f}`), u(), e[c] !== "=" && p(`Expected = after ${t} in entry ${f}`), c++, u();
				let n = c, r = h();
				g.has(t) || (g.set(t, r), y.set(t, e.slice(n, c).trimEnd()));
			}
			let b = {
				type: m,
				key: f,
				fields: g,
				raw: y,
				span: {
					start: v,
					end: c
				}
			};
			if (a.has(f.toLowerCase())) {
				i.push(b), o.push(`Repeated entry---line ${l(v)}: ${f}`);
				continue;
			}
			a.add(f.toLowerCase()), r.push(b);
		} catch (e) {
			if (!(e instanceof f)) throw e;
			o.push(e.message), c = Math.max(c, v + 1);
		}
	}
	return {
		entries: r,
		repeated: i,
		macros: n,
		preamble: s,
		warnings: o
	};
}
// src/latex/bibtex/bib-cache.ts
var jn = 16e6, Mn = /* @__PURE__ */ new Map(), Nn = 0, Pn = 0;
function Fn(e) {
	let t = Mn.get(e);
	if (t) return Mn.delete(e), Mn.set(e, t), t;
	t = { parsed: /* @__PURE__ */ new Map() }, Mn.set(e, t), Nn += e.length;
	for (let t of Mn.keys()) {
		if (Nn <= jn || t === e) break;
		Mn.delete(t), Nn -= t.length;
	}
	return t;
}
var In = (e) => e ? [...e].map(([e, t]) => `${e}\u0001${t}`).join("") : "";
function Ln(e, t) {
	let { parsed: n } = Fn(e), r = In(t), i = n.get(r);
	return i || (Pn++, i = An(e, t), n.set(r, i)), i;
}
var Rn = /@\s*\w+\s*[{(]\s*/g;
function zn(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.matchAll(Rn)) {
		let r = n.index + n[0].length, i = e.indexOf(",", r);
		if (i < 0) break;
		let a = e.slice(r, i).trimEnd().toLowerCase();
		a && !t.has(a) && t.set(a, n.index);
	}
	return t;
}
function Bn(e) {
	let t = Fn(e);
	return t.index ??= {
		readable: new Set(Ln(e).entries.map((e) => e.key.toLowerCase())),
		written: zn(e)
	}, t.index;
}
// src/latex/bibtex/text.ts
var Vn = (e) => /[A-Za-z]/.test(e), Hn = (e) => /[0-9]/.test(e), I = (e) => e === " " || e === "	" || e === "\n", Un = /* @__PURE__ */ new Set([
	"i",
	"j",
	"oe",
	"ae",
	"aa",
	"o",
	"l",
	"ss"
]), Wn = /* @__PURE__ */ new Set([
	"OE",
	"AE",
	"AA",
	"O",
	"L"
]);
function Gn(e, t) {
	let n = 0;
	for (let r = t; r < e.length; r++) if (e[r] === "{") n++;
	else if (e[r] === "}" && --n === 0) return r + 1;
	return e.length;
}
var Kn = (e, t, n) => e[t] === "{" && n === 0 && e[t + 1] === "\\";
function qn(e) {
	let t = 0, n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		i === "{" ? Kn(e, r, n) ? (r = Gn(e, r) - 1, t++) : n++ : i === "}" ? n > 0 && n-- : t++;
	}
	return t;
}
function Jn(e, t) {
	let n = 0, r = 0, i = 0;
	for (; i < e.length && n < t;) {
		let t = e[i];
		if (t === "{") {
			if (Kn(e, i, r)) {
				i = Gn(e, i), n++;
				continue;
			}
			r++;
		} else t === "}" ? r > 0 && r-- : n++;
		i++;
	}
	return e.slice(0, i) + "}".repeat(r);
}
function Yn(e) {
	let t = "", n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (I(i) || i === "-" || i === "~") t += " ";
		else if (Vn(i) || Hn(i)) t += i;
		else if (i === "{") {
			if (Kn(e, r, n)) {
				let n = Gn(e, r), i = r + 1, a = 1;
				for (; i < n - 1;) if (e[i] === "\\") {
					i++;
					let r = i;
					for (; i < n && Vn(e[i]);) i++;
					let a = e.slice(r, i);
					a === "aa" || a === "AA" ? t += a[0] : (Un.has(a) || Wn.has(a)) && (t += a);
				} else e[i] === "{" ? a++ : e[i] === "}" ? a-- : (Vn(e[i]) || Hn(e[i])) && (t += e[i]), i++;
				r = n - 1;
			} else n++;
		} else i === "}" && n > 0 && n--;
	}
	return t;
}
function Xn(e, t) {
	let n = t.toLowerCase();
	if (n !== "t" && n !== "l" && n !== "u") return e;
	let r = n !== "u", i = (e) => r ? e.toLowerCase() : e.toUpperCase(), a = "", o = 0, s = !1;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (r === "{") {
			if (o === 0 && e[t + 1] === "\\") {
				let r = Gn(e, t);
				n === "t" && (t === 0 || s && I(e[t - 1] ?? "")) ? a += e.slice(t, r) : a += Zn(e.slice(t, r), n), t = r - 1, s = !1;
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
			let n = t === 0 || s && I(e[t - 1]);
			a += n ? r : i(r), r === ":" ? s = !0 : I(r) || (s = !1);
		} else a += i(r);
	}
	return a;
}
function Zn(e, t) {
	let n = "", r = 0;
	for (; r < e.length;) {
		let i = e[r];
		if (i === "\\") {
			let i = r + 1;
			for (; i < e.length && Vn(e[i]);) i++;
			let a = e.slice(r + 1, i), o = a;
			t === "u" ? Un.has(a) && (o = a.toUpperCase()) : Wn.has(a) && (o = a.toLowerCase()), n += t === "u" && (a === "i" || a === "j" || a === "ss") ? o : "\\" + o, r = i;
		} else Vn(i) ? n += t === "u" ? i.toUpperCase() : i.toLowerCase() : n += i, r++;
	}
	return n;
}
function Qn(e) {
	if (!e) return e;
	let t = e.length - 1;
	for (; t > 0 && e[t] === "}";) t--;
	return ".?!".includes(e[t]) ? e : e + ".";
}
function $n(e, t, n) {
	let r = e.length;
	if (n <= 0 || t === 0 || Math.abs(t) > r) return "";
	if (t > 0) return e.slice(t - 1, t - 1 + n);
	let i = r + t + 1;
	return e.slice(Math.max(0, i - n), i);
}
// src/latex/bibtex/names.ts
var er = (e) => /[A-Za-z]/.test(e);
function tr(e) {
	let t = [], n = 0, r = 0;
	for (let i = 0; i < e.length; i++) {
		let a = e[i];
		a === "{" ? n++ : a === "}" ? n-- : n === 0 && I(a) && /^and$/i.test(e.slice(i + 1, i + 4)) && I(e[i + 4] ?? "") && (t.push(e.slice(r, i)), i += 4, r = i + 1);
	}
	return t.push(e.slice(r)), t.map((e) => e.trim());
}
function nr(e) {
	return tr(e).length;
}
function rr(e) {
	let t = [], n = [], r = 0, i = "", a = " ", o = !1, s = () => {
		o && t.push({
			text: i,
			sep: a
		}), i = "", o = !1;
	};
	for (; r < e.length && (I(e[r]) || e[r] === "-" || e[r] === "~");) r++;
	for (; r < e.length;) {
		let c = e[r];
		if (c === ",") s(), n.length < 2 && n.push(t.length), a = " ", r++;
		else if (c === "{") {
			let t = 0, n = r;
			for (; r < e.length; r++) if (e[r] === "{") t++;
			else if (e[r] === "}" && --t === 0) break;
			r++, i += e.slice(n, r), o = !0;
		} else I(c) || c === "-" || c === "~" ? (o && (s(), a = I(c) ? " " : c), r++) : (o ||= !0, i += c, r++);
	}
	return s(), {
		tokens: t,
		commas: n
	};
}
function ir(e) {
	let t = 0;
	for (; t < e.length;) {
		let n = e[t];
		if (er(n)) return n === n.toLowerCase();
		if (n === "{") {
			if (e[t + 1] === "\\") {
				let n = t + 2, r = n;
				for (; n < e.length && er(e[n]);) n++;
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
					if (er(t)) return t === t.toLowerCase();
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
function ar(e) {
	let { tokens: t, commas: n } = rr(e), r = t.length, i = (e, n) => t.slice(e, n), a = (e, n) => {
		let r = n - 1;
		for (; r > e && !ir(t[r - 1].text);) r--;
		return r;
	};
	if (n.length === 0) {
		let e = r, n = 0;
		for (; n < e - 1 && !ir(t[n].text);) n++;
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
function or(e) {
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
function sr(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (er(n)) return n;
		if (n === "{" && e[t + 1] === "\\") {
			let n = 0, r = t;
			for (; r < e.length; r++) if (e[r] === "{") n++;
			else if (e[r] === "}" && --n === 0) break;
			return e.slice(t, r + 1);
		}
	}
	return "";
}
function cr(e, t, n) {
	let r = tr(e)[t - 1];
	if (r === void 0) return "";
	let i = ar(r), a = {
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
		else if (l === 0 && er(i[c])) {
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
		for (; m < i.length && er(i[m]);) m++;
		let h = null;
		if (i[m] === "{") {
			let e = 0, t = m;
			for (; t < i.length; t++) if (i[t] === "{") e++;
			else if (i[t] === "}" && --e === 0) break;
			h = i.slice(m + 1, t), m = t + 1;
		}
		let g = i.slice(0, u), _ = i.slice(m), v = o.length;
		o += g, f.forEach((e, t) => {
			if (o += p ? e.text : sr(e.text), t === f.length - 1) return;
			if (h !== null) {
				o += h;
				return;
			}
			p || (o += ".");
			let n = f[t + 1];
			n.sep === "-" || n.sep === "~" ? o += n.sep : t === f.length - 2 || or(o.slice(v)) < 3 ? o += "~" : o += " ";
		}), _.endsWith("~") && !_.endsWith("~~") ? (_ = _.slice(0, -1), o += _, o += or(o.slice(v)) < 3 ? "~" : " ") : o += _;
	}
	return o;
}
// src/latex/bibtex/bibtex.ts
var lr = class {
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
}, ur = Symbol("missing"), dr = 79, fr = 3, pr = 250, mr = 2e4, hr = {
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
function gr({ bst: e, bib: t, citations: n }) {
	let r = [], i = new lr(e).commands(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = ["crossref"], c = [], l = ["sort.key$"], u = /* @__PURE__ */ new Map([["entry.max$", pr], ["global.max$", mr]]), d = /* @__PURE__ */ new Map(), f = [], p = "", m = null, h = [], g = [], _ = "", v = () => {
		let e = _.replace(/[ \t]+$/, "");
		_.length !== 0 && e.length === 0 ? _ = "" : (g.push(e), _ = "", e = "");
	}, y = (e) => {
		for (_ += e; _.length > dr;) {
			let e = _.length, t = dr;
			for (; t >= fr && !I(_[t]);) t--;
			if (t === 2) {
				for (t = 80; t < e && !I(_[t]);) t++;
				if (t === e) return;
				for (; t + 1 < e && I(_[t + 1]);) t++;
			}
			let n = _.slice(t + 1);
			_ = _.slice(0, t), v(), _ = "  " + n;
		}
	}, b = () => h.length === 0 ? (r.push("You attempted to pop an empty stack"), 0) : h.pop(), x = () => {
		let e = b();
		return typeof e == "number" ? e : 0;
	}, S = () => {
		let e = b();
		return typeof e == "string" ? e : "";
	}, ee = (e) => typeof e == "number" && e > 0, C = (e) => {
		if (m) {
			if (s.includes(e)) return m.fields.has(e) ? m.fields.get(e) : ur;
			if (m.ints.has(e)) return m.ints.get(e);
			if (m.strs.has(e)) return m.strs.get(e);
		}
		if (u.has(e)) return u.get(e);
		if (d.has(e)) return d.get(e);
	}, w = (e, t) => {
		if (m && c.includes(e)) m.ints.set(e, t);
		else if (m && l.includes(e)) {
			let n = String(t);
			m.strs.set(e, n.length > pr ? n.slice(0, pr) : n);
		} else if (u.has(e)) u.set(e, t);
		else if (d.has(e)) {
			let n = String(t);
			d.set(e, n.length > mr ? n.slice(0, mr) : n);
		} else r.push(`Can't assign to ${e}`);
	}, te = (e) => {
		typeof e == "string" ? T(e) : E(e);
	}, ne = {
		">": () => {
			let e = x();
			h.push(+(x() > e));
		},
		"<": () => {
			let e = x();
			h.push(+(x() < e));
		},
		"=": () => {
			let e = b(), t = b();
			h.push(+(t === e));
		},
		"+": () => {
			let e = x();
			h.push(x() + e);
		},
		"-": () => {
			let e = x();
			h.push(x() - e);
		},
		"*": () => {
			let e = S();
			h.push(S() + e);
		},
		":=": () => {
			let e = b(), t = b();
			typeof e == "object" && e && typeof e.fn == "string" && w(e.fn, t);
		},
		"add.period$": () => h.push(Qn(S())),
		"call.type$": () => {
			m && T(a.has(m.type) ? m.type : "default.type");
		},
		"change.case$": () => {
			let e = S();
			h.push(Xn(S(), e));
		},
		"chr.to.int$": () => h.push(S().charCodeAt(0) || 0),
		cite$: () => h.push(m ? m.key : ""),
		duplicate$: () => {
			let e = b();
			h.push(e, e);
		},
		empty$: () => {
			let e = b();
			h.push(+(e === ur || typeof e == "string" && e.trim() === ""));
		},
		"format.name$": () => {
			let e = S(), t = x();
			h.push(cr(S(), t, e));
		},
		if$: () => {
			let e = b(), t = b();
			te(ee(b()) ? t.fn : e.fn);
		},
		"int.to.chr$": () => h.push(String.fromCharCode(x())),
		"int.to.str$": () => h.push(String(x())),
		missing$: () => h.push(+(b() === ur)),
		newline$: () => v(),
		"num.names$": () => h.push(nr(S())),
		pop$: () => void b(),
		preamble$: () => h.push(p),
		purify$: () => h.push(Yn(S())),
		quote$: () => h.push("\""),
		skip$: () => {},
		stack$: () => {
			h.length = 0;
		},
		substring$: () => {
			let e = x(), t = x();
			h.push($n(S(), t, e));
		},
		swap$: () => {
			let e = b(), t = b();
			h.push(e, t);
		},
		"text.length$": () => h.push(qn(S())),
		"text.prefix$": () => {
			let e = x();
			h.push(Jn(S(), e));
		},
		top$: () => void b(),
		type$: () => h.push(m && a.has(m.type) ? m.type : ""),
		warning$: () => r.push(`Warning--${S()}`),
		while$: () => {
			let e = b(), t = b();
			for (; te(t.fn), ee(b());) te(e.fn);
		},
		width$: () => {
			let e = 0;
			for (let t of S()) e += hr[t] ?? 500;
			h.push(e);
		},
		write$: () => y(S())
	};
	function T(e) {
		let t = ne[e];
		if (t) return t();
		let n = a.get(e);
		if (n) return E(n);
		let i = C(e);
		i === void 0 ? r.push(`Unknown function or variable "${e}"`) : h.push(i);
	}
	function E(e) {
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
			case "call": T(t.name);
		}
	}
	let re = () => {
		let e = Ln(t, o);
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
			re();
			break;
		case "execute":
			m = null, T(e.name);
			break;
		case "iterate":
			for (let t of f) m = t, T(e.name);
			m = null;
			break;
		case "reverse":
			for (let t of [...f].reverse()) m = t, T(e.name);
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
// src/latex/bibtex/apacite.ts
var _r = "January February March April May June July August September October November December Winter Spring Summer Fall".split(" "), vr = (e) => /^[{}\s]*$/.test(e), L = (e, t = ", ") => e.filter((e) => !vr(e)).join(t), yr = (e) => vr(e) ? "" : `(${e})`;
function br(e) {
	if (!/^\d+$/.test(e)) return e;
	let t = Number(e);
	return `${t}${t % 100 > 10 && t % 100 < 14 ? "th" : [
		"th",
		"st",
		"nd",
		"rd"
	][t % 10] ?? "th"}`;
}
var xr = (e) => String.fromCharCode(96 + Number(e)), Sr = ([e, t]) => L([e, t], ": "), Cr = {
	bibmessage: "Msg",
	bibcomputerprogram: "Computer program",
	bibcomputerprogrammanual: "Computer program manual",
	bibcomputerprogramandmanual: "Computer program and manual",
	bibcomputersoftware: "Computer software",
	bibcomputersoftwaremanual: "Computer software manual",
	bibcomputersoftwareandmanual: "Computer software and manual",
	bibprogramminglanguage: "Programming language",
	bibnodate: "n.d.",
	bibnotype: "",
	bibcorporate: "",
	BIP: "in press",
	BIn: "In",
	Bby: "by",
	BED: "Ed.",
	BEDS: "Eds.",
	BTRANS: "Trans.",
	BTRANSS: "Trans.",
	BTRANSL: "trans.",
	BCHAIR: "Chair",
	BCHAIRS: "Chairs",
	BVOL: "Vol.",
	BVOLS: "Vols.",
	BNUM: "No.",
	BNUMS: "Nos.",
	BEd: "ed.",
	BCHAP: "chap.",
	BCHAPS: "chap.",
	BPG: "p.",
	BPGS: "pp.",
	BTR: "Tech.\\ Rep.",
	BPhD: "Doctoral dissertation",
	BUPhD: "Unpublished doctoral dissertation",
	BMTh: "Master's thesis",
	BUMTh: "Unpublished master's thesis",
	BAnd: "\\&",
	BBA: "\\&",
	BBOQ: "",
	BBCQ: "",
	BPBI: ".~",
	BHBI: ".-",
	BCBT: ",",
	BCBL: ",",
	BDBL: ", \\ldots{} ",
	APAChowpublished: "",
	CurrentBib: "",
	protect: ""
}, wr = {
	APACinsertmetastar: [1, () => ""],
	PrintBackRefs: [1, () => ""],
	AX: [1, () => ""],
	corporateAX: [1, () => ""],
	BOthers: [1, () => "et al."],
	BOthersPeriod: [1, () => "et al."],
	Bem: [1, ([e]) => `\\emph{${e}}`],
	BCnt: [1, ([e]) => xr(e)],
	BCntIP: [1, ([e]) => `-${xr(e)}`],
	BCntND: [1, ([e]) => `-${xr(e)}`],
	PrintOrdinal: [1, ([e]) => br(e)],
	APACmonth: [1, ([e]) => _r[Number(e) - 1] ?? e],
	APACyear: [1, ([e]) => e],
	APACexlab: [1, ([e]) => e],
	APACciteatitle: [1, ([e]) => `\`\`${e}''`],
	APACcitebtitle: [1, ([e]) => `\\emph{${e}}`],
	APACrefYear: [1, ([e]) => `(${e})`],
	APACrefYearMonthDay: [3, ([e, t, n]) => `(${L([e, L([t, n], "~")])})`],
	APACrefatitle: [2, ([, e]) => e],
	APACrefbtitle: [2, ([, e]) => `\\emph{${e}}`],
	APACrefaetitle: [2, ([, e]) => `[${e}]`],
	APACrefbetitle: [2, ([, e]) => `[${e}]`],
	APACjournalVolNumPages: [4, ([e, t, n, r]) => L([
		`\\emph{${e}}`,
		`${vr(t) ? "" : `\\emph{${t}}`}${yr(n)}`,
		r
	])],
	APACaddressPublisher: [2, Sr],
	APACaddressInstitution: [2, Sr],
	APACaddressPublisherEqAuth: [2, ([e]) => Sr([e, "Author"])],
	APACaddressInstitutionEqAuth: [2, ([e]) => Sr([e, "Author"])],
	APACaddressSchool: [2, ([e, t]) => L([t, e])],
	APACtypeAddressSchool: [3, ([e, t, n]) => yr(L([
		e,
		n,
		t
	]))],
	APACorigED: [1, ([e]) => vr(e) ? "" : `by ${e}, Ed.`],
	APACorigEDS: [1, ([e]) => vr(e) ? "" : `by ${e}, Eds.`],
	APACbVolEdTR: [2, (e) => yr(L(e, "; "))],
	APACbVolEdTRpgs: [3, ([e, t, n]) => yr(L([e, L([t, n])], "; "))],
	APACrefnote: [1, ([e]) => yr(e)],
	APACorigyearnote: [2, ([e, t]) => yr(L([vr(e) || e === "n.d." ? "" : `Original work published ${e}`, t], "; "))],
	APACorigjournalnote: [6, ([e, t, n, r, i, a]) => `(Reprinted from ${L([L([
		`\\emph{${t}}`,
		e,
		`${vr(n) ? "" : `\\emph{${n}}`}${vr(r) ? "" : `[${r}]`}`,
		i
	]), a], "; ")})`],
	APACorigbooknote: [9, ([e, t, n, r, i, a, o, s, c]) => `(Reprinted from ${L([L([
		n,
		r,
		i,
		a,
		t,
		e,
		Sr([o, s])
	]), c], "; ")})`]
};
function Tr(e, t) {
	for (; /\s/.test(e[t] ?? "");) t++;
	if (e[t] !== "{") return {
		value: e[t] ?? "",
		end: t + 1
	};
	let n = 0;
	for (let r = t; r < e.length; r++) if (e[r] === "\\") r++;
	else if (e[r] === "{") n++;
	else if (e[r] === "}" && --n === 0) return {
		value: e.slice(t + 1, r),
		end: r + 1
	};
	return {
		value: e.slice(t + 1),
		end: e.length
	};
}
function Er(e) {
	let t = "", n = 0;
	for (; n < e.length;) {
		let r = /^\\([A-Za-z]+)\s*/.exec(e.slice(n, n + 80));
		if (!r) {
			let r = e[n] === "\\" ? 2 : 1;
			t += e.slice(n, n + r), n += r;
			continue;
		}
		let i = n + r[0].length;
		if (r[1] === "unskip") t = t.trimEnd(), n = i;
		else if (r[1] === "citeauthoryear") {
			let r = [];
			n = i;
			for (let t = 0; t < 3; t++) {
				let { value: t, end: i } = Tr(e, n);
				r.push(t), n = i;
			}
			t += Dr(r);
		} else if (Object.hasOwn(Cr, r[1])) t += Cr[r[1]], n = i;
		else if (Object.hasOwn(wr, r[1])) {
			let [a, o] = wr[r[1]], s = [];
			n = i;
			for (let t = 0; t < a; t++) {
				let { value: t, end: r } = Tr(e, n);
				s.push(Er(t).trim()), n = r;
			}
			t += o(s);
		} else t += r[0], n = i;
	}
	return t;
}
function Dr([e, t, n]) {
	let r = (e) => e.split(/\\BBA\b\s*/).map(Er).join("\\BBA "), [, i, a] = /^\{(.*?)\}(?:\{(.*)\})?$/s.exec(Er(n).trim()) ?? [
		"",
		Er(n),
		void 0
	], o = a?.replace(/[{}\s]/g, "") ?? "";
	return `{${r(t)}}(${i}${o}){${r(e)}}`;
}
var Or = (e) => e.includes("\\APACinsertmetastar");
function kr(e) {
	return Or(e) ? Er(e.replace(/(?<!\\)%\n\s*/g, "").replace(/\\\n\s*/g, "\\ ").replace(/\\(begin|end)\{APACrefauthors\}/g, "").replace(/\\begin\{APACrefURL\}\s*\[([^\]]*)\]\s*/g, "Retrieved $1, from ").replace(/\\begin\{APACrefURL\}\s*/g, "Retrieved from ").replace(/\\begin\{APACrefURLmsg\}\s*/g, "Message posted to ").replace(/\\begin\{APACrefDOI\}\s*/g, "").replace(/\s*\\end\{APACref(URL|URLmsg|DOI)\}/g, "")) : e;
}
// src/references/old-keys.ts
var Ar = /\bids\s*=/i, jr = (e) => (e.fields.get("ids") ?? "").split(",").map((e) => e.trim()).filter(Boolean);
function Mr(e) {
	let t = /* @__PURE__ */ new Map();
	if (!Ar.test(e)) return t;
	let { entries: n } = Ln(e);
	for (let e of n) for (let n of jr(e)) t.has(n.toLowerCase()) || t.set(n.toLowerCase(), e);
	for (let e of n) t.delete(e.key.toLowerCase());
	return t;
}
function Nr(e, t, n) {
	let r = [...t.raw].filter(([e]) => e !== "ids").map(([e, t]) => `  ${e} = ${t}`), i = e[t.span.end - 1], a = i === ")" ? "(" : "{";
	return `@${t.type}${a}${[n, ...r].join(",\n")}\n${i}\n\n`;
}
function Pr(e, t) {
	let n = Mr(e);
	if (!n.size) return e;
	let r = /* @__PURE__ */ new Map();
	for (let e of t) n.has(e.toLowerCase()) && !r.has(e.toLowerCase()) && r.set(e.toLowerCase(), e);
	let i = [...r].map(([e, t]) => ({
		key: t,
		e: n.get(e)
	})).sort((e, t) => t.e.span.start - e.e.span.start), a = e;
	for (let { key: t, e: n } of i) a = a.slice(0, n.span.start) + Nr(e, n, t) + a.slice(n.span.start);
	return a;
}
// src/render/natbib.ts
var Fr = {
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
	apacite: [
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
function Ir(e, t) {
	let n = new Set(e), r = n.has("sort&compress"), i = {
		...r || n.has("sort") ? { sort: !0 } : {},
		...r || n.has("compress") ? { compress: !0 } : {},
		...n.has("longnamesfirst") ? { longnamesfirst: !0 } : {},
		open: "(",
		close: ")",
		sep: ";",
		numbers: !1,
		aysep: ",",
		yrsep: ","
	}, a = !0, o = {
		numbers: () => {
			i.numbers = !0, o.square(), o.comma();
		},
		authoryear: () => {
			i.numbers = !1, o.round(), o.semicolon(), a = !0;
		},
		round: () => {
			[i.open, i.close] = ["(", ")"], a = !1;
		},
		square: () => {
			[i.open, i.close] = ["[", "]"], a = !1;
		},
		angle: () => {
			[i.open, i.close] = ["$<$", "$>$"], a = !1;
		},
		curly: () => {
			[i.open, i.close] = ["\\{", "\\}"], a = !1;
		},
		comma: () => {
			i.sep = ",", a = !1;
		},
		semicolon: () => {
			i.sep = ";", a = !1;
		},
		colon: () => o.semicolon()
	};
	for (let e of Object.keys(o)) n.has(e) && o[e]();
	let s = t !== void 0 && a ? Fr[t] : void 0;
	return s && ([i.open, i.close, i.sep] = s, i.numbers = s[3] === "n", [i.aysep, i.yrsep] = [s[4], s[5]]), i;
}
var Lr = {
	acmauthoryear: "authoryear,open={[},close={]},citesep={;},aysep={},yysep={,}",
	acmnumeric: "numbers,sort&compress,open={[},close={]},citesep={,}"
};
function Rr(e, t) {
	let n = {
		round: ["(", ")"],
		square: ["[", "]"],
		angle: ["$<$", "$>$"],
		curly: ["\\{", "\\}"]
	}, r = {
		semicolon: ";",
		colon: ";",
		comma: ","
	}, i = {
		open: "open",
		close: "close",
		citesep: "sep",
		aysep: "aysep",
		yysep: "yrsep"
	}, a = Lr[t.trim()] ?? t;
	for (let [, t, o, s] of a.matchAll(/([^,={}\s]+)\s*(?:=\s*(?:\{([^{}]*)\}|([^,]*)))?/g)) {
		let a = o ?? s;
		a === void 0 ? Object.hasOwn(n, t) ? [e.open, e.close] = n[t] : Object.hasOwn(r, t) ? e.sep = r[t] : t === "authoryear" ? e.numbers = !1 : t === "numbers" ? e.numbers = !0 : t.startsWith("sort") || t.startsWith("compress") ? (t !== "compress" && (e.sort = !0), t !== "sort" && (e.compress = !0)) : t === "nosort" ? e.sort = !1 : t === "nocompress" && (e.compress = !1) : Object.hasOwn(i, t) && (e[i[t]] = a);
	}
}
function zr(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) if (e[n] === "{") t++;
	else if (e[n] === "}" && --t === 0) return n;
	return -1;
}
var Br = {
	onlinecite: "citealp",
	textcite: "citet"
};
function Vr(e, t, n) {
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
	/^\{[^]*\}$/.test(e) && zr(e) === e.length - 1 && (e = e.slice(1, -1));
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
var Hr = "\\textbf{?}", Ur = "\\textbf{(author?)}", Wr = "\\textbf{(year?)}";
function Gr(e) {
	let t = /^(.*)\{\\natexlab\{([^{}]*)\}\}$/.exec(e);
	return t ? {
		base: t[1],
		suffix: t[2]
	} : {
		base: e,
		suffix: null
	};
}
function Kr(e) {
	return e.replace(/[A-Za-z]/, (e) => e.toUpperCase());
}
function qr(e, t) {
	let n = (e) => /^\d+$/.test(e) ? Number(e) : Infinity, r = t.sort ? e.toSorted((e, t) => n(e) < n(t) ? -1 : 1) : e, i = [];
	for (let e of r) {
		let n = i.at(-1);
		t.ranges && n && /^\d+$/.test(e) && Number(n.at(-1)) + 1 === Number(e) ? n.push(e) : i.push([e]);
	}
	return i.flatMap((e) => e.length > 2 ? [`${e[0]}${t.dash}${e.at(-1)}`] : e).join(t.between);
}
function Jr(e, t, n, r, i = {
	between: ", ",
	dash: "--"
}, a = /* @__PURE__ */ new Set()) {
	let o = [], s = e.keys.map((e) => {
		let n = t.get(e.toLowerCase());
		return n || o.push(e), n;
	}), [c, l] = e.notes.length >= 2 ? [e.notes[0], e.notes[1]] : ["", e.notes[0] ?? ""], u = (e) => `${c ? `${c} ` : ""}${e}${l ? `, ${l}` : ""}`, d = (e) => ({
		latex: e,
		undefinedKeys: o
	});
	if (n === "classic") return d(`[${u(qr(s.map((e) => e?.text ?? Hr), i))}]`);
	let f = `${r.sep} `, p = Br[e.command] ?? e.command.toLowerCase(), m = e.command.startsWith("C"), h = e.keys.map((e) => e.toLowerCase()), g = new Set(r.longnamesfirst ? h.filter((e) => !a.has(e)) : []);
	for (let e of h) a.add(e);
	let _ = !/^cite(p|alp|yearpar)$/.test(p), v = (t, n) => {
		if (t.numeric) return Ur;
		let r = (e.star || p === "citefullauthor" || g.has(t.key.toLowerCase()) ? t.long : t.short).replace(/\\BBA\s*(\{\})?/g, _ ? "and" : "\\&");
		return m && n ? Kr(r) : r;
	}, y = (e) => e.numeric ? Wr : e.year, { open: b, close: x } = r;
	if (r.numbers) {
		let e = (e) => e.numeric ? e.short : String(e.number), t = qr(s.map((t) => t ? e(t) : Hr), {
			between: f,
			dash: "--",
			ranges: r.compress,
			sort: r.sort
		});
		switch (p) {
			case "citenum": return d(t);
			case "citealp": return d(u(t));
			case "citet":
			case "citealt": return d(s.map((t, n) => {
				if (!t) return Hr;
				let r = n === s.length - 1 && l ? `${e(t)}, ${l}` : e(t);
				return p === "citet" ? `${v(t, n === 0)} ${b}${r}${x}` : `${v(t, n === 0)} ${r}`;
			}).join(f));
		}
		if (p === "citep" || p === "cite") return d(`${b}${u(t)}${x}`);
	}
	let S = [], ee = (e) => e?.number ?? 0, C = r.sort ? s.toSorted((e, t) => ee(e) - ee(t)) : s;
	for (let e of C) {
		let t = S.at(-1);
		if (!e || !t || e.numeric || t.label.short !== e.short) {
			S.push(e ? {
				label: e,
				years: y(e)
			} : null);
			continue;
		}
		let n = Gr(t.label.year), i = Gr(e.year);
		t.years += n.base === i.base && n.suffix !== null && i.suffix !== null ? `,${i.suffix}` : `${r.yrsep} ${e.year}`, t.label = {
			...t.label,
			year: e.year
		};
	}
	let w = (e) => S.map((t, n) => t ? e(t, n) : Hr).join(f), te = (e, t) => `${v(e.label, t === 0)}${r.aysep} ${e.years}`;
	switch (p) {
		case "citeauthor":
		case "citefullauthor": return d(w((e, t) => v(e.label, t === 0)));
		case "citeyear": return d(w((e) => e.years));
		case "citeyearpar": return d(`${b}${u(w((e) => e.years))}${x}`);
		case "citep": return d(`${b}${u(w(te))}${x}`);
		case "citealp": return d(u(w(te)));
		case "citealt": return d(u(w((e, t) => `${v(e.label, t === 0)} ${e.years}`)));
		default: {
			let e = S.length - 1;
			return d(w((t, n) => {
				let r = t.years;
				return n === 0 && c && (r = `${c} ${r}`), n === e && l && (r = `${r}, ${l}`), `${v(t.label, n === 0)} ${b}${r}${x}`;
			}));
		}
	}
}
// src/render/bibliography.ts
function Yr(e) {
	let n = e.args.filter((e) => !e.optional).at(-1);
	return t(n?.children ?? []).split(",").map((e) => e.trim()).filter(Boolean);
}
function Xr(e, t) {
	for (let n of e) if (t(n), n.kind === "command") for (let e of n.args) Xr(e.children, t);
	else if (n.kind === "group" || n.kind === "environment") {
		if (n.kind === "environment") for (let e of n.args) Xr(e.children, t);
		Xr(n.children, t);
	}
}
function Zr(e) {
	return e.style ? E(e.style.args.find((e) => !e.optional)?.children ?? []).trim() : e.classStyle;
}
function Qr(e, t) {
	let n = {
		keys: [],
		environments: []
	}, r = /* @__PURE__ */ new Set(), i = t?.name === "revtex4-2" ? Ut(t.options) : null, a = [], o = /* @__PURE__ */ new Map();
	if (Xr(e, (e) => {
		if (e.kind === "environment" && e.name === "thebibliography" && n.environments.push(e), e.kind === "command") {
			if (e.name === "footnote" && i?.footinbib) {
				a.push(d(e.args.find((e) => !e.optional)?.children ?? []));
				let t = `Note${a.length}`;
				o.set(e, t), n.keys.push(t);
			}
			if (s.has(e.name) || e.name === "nocite") for (let t of Yr(e)) r.has(t.toLowerCase()) || (r.add(t.toLowerCase()), n.keys.push(t));
			else e.name === "bibliographystyle" ? n.style ??= e : e.name === "bibliography" && (n.bibliography ??= e);
		}
	}), t?.name === "apa7" && et(t.options).natbib && (n.classStyle = "apacite"), t?.style?.package === "acl" && (n.classStyle = "acl_natbib"), i && t) {
		if (n.classStyle = "apsrev4-2", n.bibliography) {
			let e = Zt(t.options, a);
			n.keys.unshift(...e.keys), n.classBib = e.bib, n.noteKeys = o;
		} else {
			let e = new Set(o.values());
			n.keys = n.keys.filter((t) => !e.has(t));
		}
	}
	return n;
}
function $r(e) {
	let t = O(e).root, n = t.children.find((e) => e.kind === "environment" && e.name === "document");
	return Qr(n ? n.children : t.children).keys;
}
function ei(e) {
	let t = O(e).root, n = t.children.find((e) => e.kind === "environment" && e.name === "document");
	return ii(Qr(n ? n.children : t.children));
}
function ti(e) {
	return ee(e, "natbib");
}
function ni(e) {
	let t = kr(e), n = t.search(/\\begin\{thebibliography\}\{[^}]*\}/);
	if (n === -1) return "";
	let r = /^\\begin\{thebibliography\}\{[^}]*\}/.exec(t.slice(n))[0], i = t.slice(n + r.length), a = i.search(/\\bibitem\b/), o = a === -1 ? i.replace(/^[\s\S]*?(?=\\end\{thebibliography\})/, "") : i.slice(a);
	return (r + "\n" + o).replace(/\\penalty0 ?/g, "").replace(/\\urldef\\tempurl%\n(\\url\{[^\n]*\})\n([^]*?)\\tempurl/g, (e, t, n) => n + t).replace(/\\href@noop\s*\{\}\s*/g, "").replace(/\\(href|Eprint)\s*\{[^{}]*\}\s*(?=\{)/g, "");
}
function ri(e, n) {
	let r = 0;
	for (let i of e.children) {
		if (i.kind !== "command" || i.name !== "bibitem") continue;
		r++;
		let e = i.args.find((e) => e.optional), a = t(i.args.find((e) => !e.optional)?.children ?? []).trim(), o = e ? d(e.children) : void 0;
		n.has(a.toLowerCase()) || n.set(a.toLowerCase(), Vr(o, a, r));
	}
}
function ii(e) {
	return e.bibliography ? E(e.bibliography.args.find((e) => !e.optional)?.children ?? []).split(",").map((e) => e.trim().replace(/\.bib$/, "")).filter(Boolean) : [];
}
function ai(e, t, n, r) {
	let i = e.toLowerCase(), a = ii(t);
	for (let [o, s] of Object.entries(n)) {
		let n = Bn(s), c = n.readable.has(i), l = n.written.get(i);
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
				let { warnings: t } = Ln(s), n = s.slice(0, l).split("\n").length, r = t.find((e) => {
					let t = /\(line (\d+)\)/.exec(e);
					return t && Number(t[1]) >= n;
				}) ?? t[0];
				return { message: `Citation "${e}" is in ${o}.bib, but BibTeX could not read that entry${r ? `: ${r}` : ""}.` };
			}
		}
	}
	return { message: `Citation "${e}" is undefined: it is not in any .bib file in the references library.` };
}
var oi = "plainnat";
function si(e, t) {
	let n = /* @__PURE__ */ new Map(), r = [], i = (e, t, n, i = "warning") => r.push({
		range: e.range,
		code: t,
		message: n,
		severity: i,
		source: "ref"
	}), a, o = e.bibliography;
	if (o) {
		let r = t.bstStyles ?? {}, s = Zr(e) ?? "";
		Zr(e) ? !r[s] && (!e.style || /^icml20\d\d$/.test(s)) ? i(e.style ?? o, "ref/unknown-bibliography-style", `The conference’s style file sets the references with ${s}.bst, which the app doesn’t have: the preview shows ${oi}’s.`, "info") : r[s] || i(e.style ?? o, "ref/unknown-bibliography-style", `The bibliography style "${s}" is not available; ${oi} is used. Available: ${Object.keys(r).join(", ") || "none"}.`) : i(o, "ref/missing-bibliography-style", `\\bibliography needs a \\bibliographystyle; ${oi} is used.`), r[s] || (s = oi);
		let c = E(o.args.find((e) => !e.optional)?.children ?? []).split(",").map((e) => e.trim().replace(/\.bib$/, "")).filter(Boolean), l = t.bibFiles ?? {}, u = [];
		for (let e of c) l[e] === void 0 ? i(o, "ref/missing-bib-file", `${e}.bib is not in the references library: import it, or fix the name.`) : u.push(l[e]);
		e.classBib && u.push(e.classBib);
		let d = Pr(u.join("\n"), e.keys);
		if (r[s]) {
			let { bbl: t, warnings: c } = gr({
				bst: r[s],
				bib: d,
				citations: e.keys
			});
			for (let e of c) /didn't find a database entry|--jnrlst /.test(e) || i(o, "ref/bibtex", `BibTeX: ${e}`, "info");
			let l = O(ni(t)).root.children.find((e) => e.kind === "environment" && e.name === "thebibliography");
			l && (a = l, ri(l, n));
		}
	}
	for (let t of e.environments) ri(t, n);
	return {
		environment: a,
		labels: n,
		diagnostics: r,
		explain: (n) => ai(n, e, t.bibFiles ?? {}, t.endOfDocument)
	};
}
// src/latex/math/mathml.ts
var R = (e, t = {}, n = []) => ({
	tag: e,
	attrs: t,
	children: n
}), ci = (e, t = {}) => R("mi", t, [e]), z = (e, t = {}) => R("mo", t, [e]), li = /* @__PURE__ */ new Set([
	"(",
	"[",
	"{",
	"⟨",
	"⌊",
	"⌈"
]), ui = /* @__PURE__ */ new Set([
	")",
	"]",
	"}",
	"⟩",
	"⌋",
	"⌉"
]);
function di(e) {
	return li.has(e) ? z(e, {
		form: "prefix",
		stretchy: "false"
	}) : ui.has(e) ? z(e, {
		form: "postfix",
		stretchy: "false"
	}) : z(e);
}
var fi = "⁡";
function pi(e) {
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
function B(e) {
	return e.map((e) => {
		switch (e.kind) {
			case "text": return e.value;
			case "space": return " ";
			case "special": return e.char === "~" ? "\xA0" : e.char;
			case "group": return B(e.children);
			case "command": return e.args.length ? e.args.filter((e) => !e.optional).map((e) => B(e.children)).join("") : mi[e.name] ?? "";
			case "math": return e.source;
			default: return "";
		}
	}).join("");
}
var mi = {
	"%": "%",
	$: "$",
	"&": "&",
	"#": "#",
	_: "_",
	"{": "{",
	"}": "}",
	" ": " "
}, hi = class {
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
		return this.tokens(pi(e));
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
				if (i === "displaystyle" || i === "textstyle") return e.i++, n.push(R("mstyle", { displaystyle: String(i === "displaystyle") }, this.sequence(e, t))), n;
			}
			let i = r.kind === "node" && r.node.kind === "special" && (r.node.char === "^" || r.node.char === "_") ? { el: R("mrow") } : this.atom(e);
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
			let e = z([
				"′",
				"″",
				"‴",
				"⁗"
			][Math.min(i, 4) - 1]);
			r = r ? R("mrow", {}, [e, r]) : e;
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
			a = n && r ? R(i, c, [
				a,
				n,
				r
			]) : n ? R(t.limits ? o : e, c, [a, n]) : R(s, c, [a, r]);
		}
		return t.apply ? [a, z(fi)] : [a];
	}
	argument(e) {
		let t = this.argumentNodes(e);
		return V(this.list(t));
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
			case "group": return { el: xi(this.list(n.children)) };
			case "special": return n.char === "~" ? { el: R("mspace", { width: "0.3333em" }) } : null;
			case "command": return this.command(e, n);
			case "environment": return { el: this.environment(n) };
			case "math": return { el: xi(this.list(n.children)) };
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
			return { el: R("mn", {}, [t]) };
		}
		return o[n] === void 0 ? { el: ci(n) } : { el: di(o[n]) };
	}
	command(t, r) {
		let a = r.name, s = r.nameRange ?? r.range, c = r.args.filter((e) => !e.optional), d = gi[a] ?? +!!ie[a];
		if (c.length > d) {
			let e = c.slice(d).map((e) => ({
				kind: "node",
				node: {
					kind: "group",
					children: e.children,
					range: e.range
				}
			}));
			t.toks.splice(t.i, 0, ...e), r = {
				...r,
				args: r.args.filter((e) => e.optional || !c.slice(d).includes(e))
			};
		}
		switch (a) {
			case "label": return this.labels.push({
				key: B(this.arg(t, r, 0)).trim(),
				range: r.range
			}), null;
			case "nonumber":
			case "notag": return this.nonumber = !0, null;
			case "tag":
			case "tag*": return this.tag = B(this.arg(t, r, 0)).trim(), null;
		}
		if (S[a] !== void 0) {
			let [e, t] = S[a];
			return { el: ci(e, t ? { mathvariant: "normal" } : {}) };
		}
		if (D[a] !== void 0) return { el: di(D[a]) };
		if (o[`\\${a}`] !== void 0) return { el: di(o[`\\${a}`]) };
		if (n[a] !== void 0) {
			let [e, t] = n[a];
			return {
				el: z(e),
				limits: t
			};
		}
		if (u.has(a)) return {
			el: ci(a),
			apply: !0
		};
		if (i[a] !== void 0) return {
			el: ci(i[a]),
			limits: !0
		};
		if (e[a] !== void 0) return { el: R("mspace", { width: e[a] }) };
		if (l[a.replace(/[lrm]$/, "")] !== void 0) {
			let e = l[a.replace(/[lrm]$/, "")];
			return { el: z(this.delimiter(t), {
				minsize: e,
				maxsize: e
			}) };
		}
		if (ie[a] !== void 0) {
			let [e, n, i] = ie[a], o = V(this.list(this.arg(t, r, 0))), s = z(e, n ? { stretchy: "true" } : {});
			return i ? { el: R("munder", { accentunder: "true" }, [o, s]) } : { el: R("mover", { accent: "true" }, [o, s]) };
		}
		switch (a) {
			case "bmod": return { el: z("mod", {
				lspace: "0.2778em",
				rspace: "0.2778em"
			}) };
			case "frac":
			case "dfrac":
			case "tfrac":
			case "cfrac": {
				let e = R("mfrac", {}, [V(this.list(this.arg(t, r, 0))), V(this.list(this.arg(t, r, 1)))]);
				return { el: a === "dfrac" || a === "cfrac" ? R("mstyle", { displaystyle: "true" }, [e]) : a === "tfrac" ? R("mstyle", { displaystyle: "false" }, [e]) : e };
			}
			case "binom":
			case "dbinom":
			case "tbinom": return { el: R("mrow", {}, [
				z("("),
				R("mfrac", { linethickness: "0" }, [V(this.list(this.arg(t, r, 0))), V(this.list(this.arg(t, r, 1)))]),
				z(")")
			]) };
			case "sqrt": {
				let e = r.args.find((e) => e.optional), n = V(this.list(this.arg(t, r, 0)));
				return { el: e ? R("mroot", {}, [n, V(this.list(e.children))]) : R("msqrt", {}, n.tag === "mrow" ? n.children : [n]) };
			}
			case "left": return { el: this.fenced(t) };
			case "middle": return { el: z(this.delimiter(t), { stretchy: "true" }) };
			case "right": return { el: z(this.delimiter(t)) };
			case "text":
			case "textrm":
			case "textnormal":
			case "textit":
			case "textbf":
			case "textsf":
			case "texttt":
			case "mbox":
			case "hbox": return { el: R("mtext", {}, [B(this.arg(t, r, 0)).replace(/ /g, "\xA0")]) };
			case "operatorname": return {
				el: ci(B(this.arg(t, r, 0)).trim()),
				apply: !0
			};
			case "mathrm":
			case "mathup": return { el: xi(this.upright(this.arg(t, r, 0))) };
			case "mathbf":
			case "mathit":
			case "mathbb":
			case "mathcal":
			case "mathscr":
			case "mathfrak":
			case "mathsf":
			case "mathtt":
			case "boldsymbol":
			case "bm": return { el: xi(this.list(this.arg(t, r, 0)).map((e) => bi(e, vi[a]))) };
			case "overset":
			case "stackrel":
			case "underset": {
				let e = V(this.list(this.arg(t, r, 0))), n = V(this.list(this.arg(t, r, 1)));
				return { el: R(a === "underset" ? "munder" : "mover", {}, [n, e]) };
			}
			case "overbrace":
			case "underbrace": return {
				el: R(a === "overbrace" ? "mover" : "munder", {}, [V(this.list(this.arg(t, r, 0))), z(a === "overbrace" ? "⏞" : "⏟", { stretchy: "true" })]),
				limits: !0
			};
			case "not": {
				let e = this.atom(t)?.el.children[0];
				return typeof e == "string" ? { el: z(_i[e] ?? `${e}̸`) } : { el: z("/") };
			}
		}
		return this.warn(s, `\\${a} is not supported in math by the emulator.`), { el: R("merror", {}, [R("mtext", {}, [`\\${a}`])]) };
	}
	delimiter(e) {
		let t = e.toks[e.i++];
		return t ? t.kind === "char" ? t.c === "." ? "" : o[t.c] ?? t.c : t.node.kind === "command" ? D[t.node.name] ?? mi[t.node.name] ?? "" : "" : "";
	}
	fenced(e) {
		let t = this.delimiter(e), n = this.sequence(e, !0), r = "", i = e.toks[e.i];
		i?.kind === "node" && i.node.kind === "command" && i.node.name === "right" && (e.i++, r = this.delimiter(e));
		let a = (e) => z(e, {
			fence: "true",
			stretchy: "true"
		});
		return R("mrow", {}, [
			...t ? [a(t)] : [],
			...n,
			...r ? [a(r)] : []
		]);
	}
	upright(e) {
		let t = [];
		for (let n of this.list(e)) {
			let e = t.at(-1);
			yi(n) && e && typeof e != "string" && e.tag === "mi" && e.attrs.joinable ? e.children[0] += n.children[0] : yi(n) ? t.push(ci(n.children[0], { joinable: "yes" })) : t.push(n);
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
		let i = Ci(t);
		for (let e of i) this.labels.push(...e.labels), e.tag !== void 0 && (this.tag = e.tag);
		let a = e.name === "cases" ? ["left", "left"] : e.name === "array" && n ? [...B(n)].filter((e) => "lcr".includes(e)).map((e) => ({
			l: "left",
			c: "center",
			r: "right"
		})[e]) : [
			"aligned",
			"split",
			"alignedat"
		].includes(e.name) ? ["right", "left"] : null, o = {};
		if (a) {
			let e = Math.max(...i.map((e) => e.cells.length), 1);
			o.columnalign = Array.from({ length: e }, (e, t) => a[t % a.length]).join(" ");
		}
		[
			"aligned",
			"split",
			"alignedat",
			"gathered"
		].includes(e.name) && (o.displaystyle = "true");
		let s = R("mtable", o, i.map((e) => R("mtr", {}, e.cells.map((e) => R("mtd", {}, this.list(e)))))), c = r[e.name];
		if (!c) return [
			"matrix",
			"smallmatrix",
			"array",
			"aligned",
			"split",
			"alignedat",
			"gathered"
		].includes(e.name) || this.warn(e.range, `The ${e.name} environment is not supported in math by the emulator.`), s;
		let [l, u] = c;
		return R("mrow", {}, [
			...l ? [z(l)] : [],
			s,
			...u ? [z(u)] : []
		]);
	}
}, gi = {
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
}, _i = {
	"=": "≠",
	"∈": "∉",
	"≤": "≰",
	"≥": "≱",
	"⊂": "⊄",
	"⊆": "⊈",
	"≡": "≢",
	"∼": "≁",
	"≈": "≉"
}, vi = {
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
function yi(e) {
	return typeof e != "string" && e.tag === "mi" && typeof e.children[0] == "string" && /^[A-Za-z]$/.test(e.children[0]);
}
function bi(e, t) {
	if (typeof e == "string") return e;
	if ((e.tag === "mi" || e.tag === "mn") && typeof e.children[0] == "string") {
		let n = [...e.children[0]].map((e) => x(e, t)).join(""), r = { ...e.attrs };
		return delete r.mathvariant, R(e.tag, r, [n]);
	}
	return R(e.tag, e.attrs, e.children.map((e) => bi(e, t)));
}
function V(e) {
	return e.length === 1 && typeof e[0] != "string" ? e[0] : R("mrow", {}, e);
}
var xi = V;
function Si(e, { display: t }) {
	let n = new hi(), r = n.list(e), [i] = r;
	return r.length === 1 && typeof i != "string" && i.tag === "mo" && Object.keys(i.attrs).length === 0 && (r[0] = {
		...i,
		attrs: {
			lspace: "0",
			rspace: "0"
		}
	}), {
		math: R("math", t ? { displaystyle: "true" } : {}, r),
		diagnostics: n.diagnostics,
		labels: n.labels,
		nonumber: n.nonumber,
		tag: n.tag
	};
}
function Ci(e) {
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
					key: B(r.args.find((e) => !e.optional)?.children ?? []).trim(),
					range: r.range
				});
				continue;
			}
			if (r.name === "nonumber" || r.name === "notag") {
				n.numbered = !1;
				continue;
			}
			if (r.name === "tag" || r.name === "tag*") {
				n.numbered = !1, n.tag = B(r.args.find((e) => !e.optional)?.children ?? []).trim();
				continue;
			}
		}
		n.cells.at(-1).push(r);
	}
	return r(n) && t.length !== 0 || t.push(n), t;
}
// src/render/lengths.ts
var wi = {
	pt: 72 / 72.27,
	bp: 1,
	in: 72,
	cm: 72 / 2.54,
	mm: 72 / 25.4,
	pc: 864 / 72.27,
	dd: 1238 / 1157 * 72 / 72.27,
	cc: 12.792133216944668,
	sp: 72 / 72.27 / 65536
}, Ti = /* @__PURE__ */ new Set([
	"linewidth",
	"columnwidth",
	"hsize"
]);
function Ei(e, t) {
	let n = /^\s*([-+]?(?:\d+\.?\d*|\.\d+)?)\s*(?:([a-z]{2})|\\([a-z]+))\s*$/i.exec(e);
	if (!n) return null;
	let r = n[1] === "" || n[1] === "+" ? 1 : n[1] === "-" ? -1 : Number(n[1]);
	if (n[3] === "textwidth") return r * t.textwidth;
	if (n[3] !== void 0) return Ti.has(n[3]) ? r * (t.linewidth ?? t.textwidth) : null;
	if (n[1] === "") return null;
	let i = n[2].toLowerCase();
	return i === "em" ? r * t.em : i === "ex" ? r * t.ex : wi[i] === void 0 ? null : r * wi[i];
}
// src/render/tabular.ts
function Di(e) {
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
function Oi(e, n) {
	let r = [], i = [], a = Di(e), o = () => {
		let e = r.at(-1);
		return e?.kind === "cell" ? e : null;
	}, s = !1, c = (e) => {
		let n = [];
		for (let r = 0; r < e.length; r++) {
			let i = e[r], a = e[r + 1], o = e[r + 2];
			if (i.kind === "char" && i.c === "*" && a?.kind === "group" && o?.kind === "group") {
				let e = Number(t(a.nodes).trim()) || 0;
				for (let t = 0; t < e; t++) n.push(...c(Di(o.nodes)));
				r += 2;
			} else n.push(i);
		}
		return n;
	}, l = c(a);
	for (let e = 0; e < l.length; e++) {
		let a = l[e];
		if (a.kind === "group") continue;
		let c = a.c;
		if (c === "l" || c === "c" || c === "r") r.push({
			kind: "cell",
			align: c,
			padLeft: !s,
			padRight: !0
		}), s = !1;
		else if (c === "p" || c === "m" || c === "b") {
			let t = l[e + 1]?.kind === "group" ? l[e + 1].nodes : null, i = t ? Ei(d(t), n) : null;
			t && e++, r.push({
				kind: "cell",
				align: "p",
				...i === null ? {} : { width: i },
				padLeft: !s,
				padRight: !0
			}), s = !1;
		} else if (c === "|") r.at(-1)?.kind === "rule" && r.push({ kind: "gap" }), r.push({ kind: "rule" });
		else if (c === "@" || c === "!") {
			let n = l[e + 1]?.kind === "group" ? l[e + 1].nodes : [];
			if (l[e + 1]?.kind === "group" && e++, c === "@") {
				let e = o();
				e && (e.padRight = !1), s = !0;
			}
			t(n).trim() && r.push({
				kind: "sep",
				nodes: n
			});
		} else c === ">" || c === "<" ? (i.push(`${c}{…}`), l[e + 1]?.kind === "group" && e++) : i.push(c);
	}
	return {
		columns: r,
		problems: i
	};
}
var ki = /* @__PURE__ */ new Set([
	"hline",
	"toprule",
	"midrule",
	"bottomrule"
]), Ai = (e) => e.every((e) => e.kind === "space" || e.kind === "comment" || e.kind === "parbreak");
function ji(e) {
	let t = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(e);
	return t ? [Number(t[1]), Number(t[2] ?? t[1])] : null;
}
function Mi(e, n = {
	textwidth: 0,
	em: 0,
	ex: 0
}) {
	let r = [], i = [{
		nodes: [],
		span: 1
	}], a = () => i.length > 1 || !Ai(i[0].nodes), o = () => {
		a() && r.push({
			kind: "cells",
			cells: i
		}), i = [{
			nodes: [],
			span: 1
		}];
	};
	for (let s = 0; s < e.length; s++) {
		let c = e[s];
		if (c.kind === "special" && c.char === "&") i.push({
			nodes: [],
			span: 1
		});
		else {
			if (c.kind === "command") {
				if (c.name === "\\" || c.name === "tabularnewline" || c.name === "cr") {
					o();
					continue;
				}
				if (!a() && ki.has(c.name)) {
					r.push({
						kind: "rule",
						rule: c.name
					});
					continue;
				}
				if (!a() && (c.name === "cline" || c.name === "cmidrule")) {
					let n = "", i = t(Ni(c));
					if (c.name === "cmidrule") {
						let r = s + 1;
						for (; e[r]?.kind === "space";) r++;
						let a = e[r];
						if (a?.kind === "text" && /^\([lr{}0-9a-z.]*\)$/.test(a.value.trim())) for (n = a.value, r++; e[r]?.kind === "space";) r++;
						let o = e[r];
						!i && o?.kind === "group" && (i = t(o.children), s = r);
					}
					let a = ji(i);
					a && r.push({
						kind: "partial",
						rule: c.name,
						from: a[0],
						to: a[1],
						trimLeft: /l/.test(n),
						trimRight: /r/.test(n)
					});
					continue;
				}
				if (c.name === "multicolumn" && Ai(i.at(-1).nodes)) {
					let e = c.args.filter((e) => !e.optional), r = i.at(-1);
					r.span = Math.max(1, Number(t(e[0]?.children ?? []).trim()) || 1), r.columns = Oi(e[1]?.children ?? [], n).columns, r.nodes = e[2]?.children ?? [];
					continue;
				}
			}
			i.at(-1).nodes.push(c);
		}
	}
	return o(), r;
}
function Ni(e) {
	return e.args.filter((e) => !e.optional).at(-1)?.children ?? [];
}
// src/render/graphics.ts
var Pi = {
	width: 72,
	height: 54
}, Fi = /* @__PURE__ */ new Set([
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
function Ii(e, t, n) {
	let r = [], i = !1, a, o = e.some(([e]) => e === "keepaspectratio"), s = { ...t };
	for (let [t, i] of e) {
		if (t !== "natwidth" && t !== "natheight") continue;
		let e = i === null ? null : Ei(i, n);
		e === null ? r.push(`${t}=${i ?? ""}`) : s[t === "natwidth" ? "width" : "height"] = e;
	}
	let c = s.width !== void 0 && s.height !== void 0, l = c ? {
		width: s.width,
		height: s.height
	} : { ...Pi }, u = 0, d = {}, f = () => {
		let { width: e, height: t, scale: n } = d;
		if (n !== void 0 && (l = {
			width: l.width * n,
			height: l.height * n
		}), e !== void 0 && t !== void 0) {
			if (o && c) {
				let n = Math.min(e / l.width, t / l.height);
				l = {
					width: l.width * n,
					height: l.height * n
				};
			} else l = {
				width: e,
				height: t
			};
		} else e === void 0 ? t !== void 0 && (l = {
			width: l.width * t / l.height,
			height: t
		}) : l = {
			width: e,
			height: l.height * e / l.width
		};
		d = {};
	};
	for (let [t, o] of e) {
		let e = o === null ? t : `${t}=${o}`;
		if (t === "width" || t === "height" || t === "totalheight") {
			let i = o === null ? null : Ei(o, n);
			i === null ? r.push(e) : d[t === "width" ? "width" : "height"] = i;
		} else if (t === "scale") {
			let t = Number(o);
			o === null || !Number.isFinite(t) ? r.push(e) : d.scale = t;
		} else if (t === "angle") {
			let t = Number(o), n = (t % 360 + 360) % 360;
			if (o === null || !Number.isFinite(t) || n % 90 != 0) {
				r.push(e);
				continue;
			}
			f(), u = (u + n) % 360, n % 180 != 0 && (l = {
				width: l.height,
				height: l.width
			});
		} else t === "draft" ? i = o !== "false" : t === "final" ? i = !1 : t === "alt" ? a = Li(o ?? "") : t !== "keepaspectratio" && t !== "natwidth" && t !== "natheight" && r.push(Fi.has(t) ? t : e);
	}
	return f(), {
		width: l.width,
		height: l.height,
		rotate: u,
		draft: i,
		...a === void 0 ? {} : { alt: a },
		problems: r
	};
}
var Li = (e) => e.replace(/\\([%&#$_{}])/g, "$1").replace(/~|\s+/g, " ").trim(), Ri = [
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
function zi(e, t, n = []) {
	let r = new Set(t), i = e.trim().replace(/^(\.\/)+/, ""), a = ["", ...n.map((e) => e.replace(/^(\.\/)+/, "").replace(/([^/])$/, "$1/"))], o = Ri.some((e) => i.endsWith(e)) ? [""] : Ri;
	for (let e of o) for (let t of a) {
		let n = t + i + e;
		if (r.has(n)) return n;
	}
	return null;
}
function Bi(e, t, n = []) {
	let r = zi(e, t, n);
	if (r !== null) {
		let e = r.replace(/\.pdf$/i, ".svg");
		return e !== r && t.includes(e) ? {
			name: r,
			drawn: e
		} : { name: r };
	}
	let i = e.trim(), a = i.endsWith(".svg"), o = t.filter((e) => e.endsWith(".svg")), s = zi(i.replace(/\.(svg|png)$/, ""), o.map((e) => e.replace(/\.svg$/, ".pdf")), n);
	return s === null || /\.pdf$/i.test(i) ? null : {
		name: s.replace(/\.pdf$/, ".svg"),
		...a ? { unreadable: a } : {}
	};
}
// src/images/header.ts
var Vi = [
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
];
function Hi(e) {
	return Vi.every((t, n) => e[n] === t) ? Ki(e) : e[0] === 255 && e[1] === 216 ? qi(e) : Gi(e, 0, 5) === "%PDF-" ? Ji(e) : null;
}
function Ui(e) {
	return e.type === "pdf" || e.type === "svg" ? e.widthBp !== void 0 && e.heightBp !== void 0 ? {
		width: e.widthBp,
		height: e.heightBp
	} : null : {
		width: e.widthPx * 72 / (e.dpiX ?? 72),
		height: e.heightPx * 72 / (e.dpiY ?? 72)
	};
}
var Wi = (e) => new DataView(e.buffer, e.byteOffset, e.byteLength);
function Gi(e, t, n) {
	return String.fromCharCode(...e.subarray(t, n));
}
function Ki(e) {
	if (e.length < 33 || Gi(e, 12, 16) !== "IHDR") return null;
	let t = Wi(e), n = {
		type: "png",
		widthPx: t.getUint32(16),
		heightPx: t.getUint32(20)
	};
	for (let r = 8; r + 8 <= e.length;) {
		let i = t.getUint32(r), a = Gi(e, r + 4, r + 8);
		if (a === "IDAT" || a === "IEND") break;
		a === "pHYs" && r + 17 <= e.length && e[r + 16] === 1 && (n.dpiX = Math.round(t.getUint32(r + 8) * .0254), n.dpiY = Math.round(t.getUint32(r + 12) * .0254)), r += 12 + i;
	}
	return n;
}
function qi(e) {
	let t = Wi(e), n, r;
	for (let i = 2; i + 4 <= e.length;) {
		if (e[i] !== 255) return null;
		let a = e[i + 1], o = t.getUint16(i + 2);
		if (a === 224 && Gi(e, i + 4, i + 9) === "JFIF\0") {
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
function Ji(e) {
	let t = Gi(e, 0, Math.min(e.length, 1 << 20)), n = (e) => {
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
// src/latex/listings/language-types.ts
var Yi = {
	c: "ansi",
	"c++": "iso",
	tex: "plain",
	fortran: "95"
}, Xi = {
	ttfamily: "tt",
	rmfamily: "rm",
	sffamily: "sf"
}, Zi = {
	bfseries: "bf",
	mdseries: "md"
}, Qi = {
	itshape: "it",
	slshape: "sl",
	scshape: "sc",
	upshape: "up"
}, $i = /* @__PURE__ */ new Set([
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
function ea(e) {
	let t = { unsupported: [] };
	for (let n of e.matchAll(/\\([A-Za-z]+)/g)) {
		let e = n[1];
		e in Xi ? t.family = Xi[e] : e in Zi ? t.series = Zi[e] : e in Qi ? t.shape = Qi[e] : $i.has(e) ? t.size = e : e !== "normalfont" && t.unsupported.push(`\\${e}`);
	}
	return t;
}
function ta(e) {
	let t = e.trim().replace(/^\{(.*)\}$/, "$1").trim(), n = /^(?:\[([^\]]*)\])?\s*(.+)$/.exec(t), r = n[2].trim().toLowerCase(), i = (n[1]?.trim() || Yi[r] || "").toLowerCase();
	return i ? `[${i}]${r}` : r;
}
var na = {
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
}, ra = (e) => e.trim().replace(/^\{([\s\S]*)\}$/, "$1"), ia = /* @__PURE__ */ new Set([
	"none",
	"single",
	"lines",
	"topline",
	"bottomline",
	"leftline"
]), aa = /* @__PURE__ */ new Set([
	"fixed",
	"flexible",
	"fullflexible",
	"spaceflexible"
]);
function oa(e, t, n, r = 0) {
	let i = {
		...e,
		keywordstyle: [...e.keywordstyle],
		problems: r === 0 ? [] : e.problems
	}, a = (e) => i.problems.push(e), o = (e, t) => {
		let n = ea(t);
		return n.unsupported.length && a(`${e}: ${n.unsupported.join(", ")}`), n;
	};
	for (let [e, s] of ot(t)) {
		let t = s ?? "", c = () => a(`${e}=${t}`);
		switch (e) {
			case "language":
				i.language = ta(t), i.languageName = ra(t).trim();
				break;
			case "style": {
				let e = n.get(t.trim());
				e === void 0 || r > 8 ? c() : i = oa(i, e, n, r + 1);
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
				i[e] = ra(t);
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
				ia.has(t) ? i.frame = t : c();
				break;
			case "columns": {
				let e = /^(?:\[([clr])\])?(\w+)$/.exec(t.trim());
				e && aa.has(e[2]) ? (i.columns = e[2], e[1] && (i.align = e[1])) : c();
				break;
			}
			case "flexiblecolumns":
				i.columns = t === "false" ? "fixed" : "flexible";
				break;
			case "basewidth": {
				let e = ra(t).split(",").map((e) => /^\s*([\d.]+)em\s*$/.exec(e)?.[1]);
				e[0] === void 0 ? c() : (i.basewidth = Number(e[0]), i.basewidthFlexible = Number(e[1] ?? e[0]));
				break;
			}
			case "showstringspaces":
				i.showstringspaces = t !== "false";
				break;
			case "caption": {
				let e = t.trim(), n = /^\[[^\]]*\]\s*\{([\s\S]*)\}$/.exec(e);
				i.caption = n ? n[1] : ra(e), i.title = void 0;
				break;
			}
			case "title":
				i.title = ra(t), i.caption = void 0;
				break;
			case "label":
				i.label = ra(t).trim();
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
var sa = /[A-Za-z@$_]/, ca = /[0-9]/, la = /* @__PURE__ */ new Set([
	"b",
	"d",
	"bd",
	"m"
]);
function ua(e, t) {
	let n = "";
	for (let r of e) n += r === "	" ? " ".repeat(t - n.length % t) : r;
	return n;
}
function da(e, t, n) {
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
		let r = ua(e, n.tabsize);
		u && (u.d.kind === "l" || u.type === "string" && la.has(u.d.kind)) && (u = null);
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
			let a = sa.test(e) || ca.test(e) && r?.kind === "letter" && r.style === t ? "letter" : "other";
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
			} else d(e, sa.test(e) || ca.test(e) && i.at(-1)?.kind === "letter" ? "identifier" : "plain"), m++;
		}
		for (let e of i) if (e.kind === "letter" && e.style === "identifier" && !e.text.startsWith("\\")) {
			let t = o.get(a(e.text));
			t && (e.style = "keyword", e.keywordClass = t);
		}
		return i;
	});
}
// src/latex/listings/cm-metrics.ts
var H = {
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
// src/render/listings.ts
function fa(e, t) {
	let n = e.family ?? t?.family ?? "rm";
	if (n === "tt") return H.tt;
	if (n === "sf") return H.sf;
	let r = (e.series ?? t?.series) === "bf", i = e.shape ?? t?.shape;
	return r ? H[i === "it" || i === "sl" ? "bfit" : "bf"] : H[i === "it" ? "it" : i === "sl" ? "sl" : "rm"];
}
var pa = {
	"-": .7778,
	"*": .5,
	"<": .7778,
	">": .7778,
	"\\": .5,
	"{": .5,
	"}": .5,
	"|": .2778
};
function ma(e, t) {
	let n = 0;
	for (let r of e) {
		let e = r === "␣" ? 32 : r.charCodeAt(0);
		n += t !== H.tt && pa[r] !== void 0 ? pa[r] : e >= 32 && e <= 126 ? t.widths[e - 32] : .5;
	}
	return n;
}
var ha = {
	"\"": "”",
	"'": "’",
	"`": "‘",
	"-": "−",
	"*": "∗",
	"^": "ˆ",
	"~": "˜"
};
function ga(e) {
	return e.replace(/["'`\-*^~]/g, (e) => ha[e]);
}
var _a = {
	"'": "’",
	"`": "‘"
};
function va(e, t) {
	let n = e.family ?? t?.family, r = [];
	return e.family && e.family !== t?.family && r.push(e.family), e.series === "bf" && n !== "tt" && r.push("bf"), e.shape && e.shape !== "up" && r.push(e.shape), e.size && r.push(`size-${e.size}`), r;
}
var ya = (e) => `${Number(e.toFixed(4)) || 0}em`;
function ba(e, t) {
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
function xa(e, t) {
	return e === "␣" ? F("span", { class: "lst-vs" }) : t ? _a[e] ?? e : ga(e);
}
function Sa(e, t, n, r) {
	let i = da(e, n, {
		tabsize: t.tabsize,
		showstringspaces: t.showstringspaces
	});
	return {
		lines: i.map((e, n) => {
			let i = r + n, a = [];
			return t.numbers !== "none" && i % t.stepnumber === 0 && a.push(F("span", { class: [
				"lst-num",
				...t.numbers === "right" ? ["right"] : [],
				...va(t.numberstyle)
			].join(" ") }, [String(i)])), a.push(...wa(e, t)), F("p", { class: "lst-line" }, a);
		}),
		next: r + i.length
	};
}
function Ca(e, t, n) {
	let [r = []] = da(e.replace(/\n/g, " "), n, {
		tabsize: t.tabsize,
		showstringspaces: t.showstringspaces
	}), i = t.columns === "fixed" ? {
		...t,
		columns: "flexible"
	} : t;
	return F("span", { class: ["lstinline", ...va(t.basicstyle)].join(" ") }, wa(r, i));
}
function wa(e, t) {
	let n = [], r = fa(t.basicstyle);
	if (t.columns === "fixed") {
		let i = t.basewidth * r.quad;
		for (let r of e) {
			let e = ya(r.text.length * i);
			if (r.kind === "space") {
				n.push(F("span", {
					class: "lst-sp",
					style: `width: ${e}`
				}));
				continue;
			}
			let a = ba(r, t), o = [...r.text], s = (a.family ?? t.basicstyle.family) === "tt", c = o.length, l = (c * i - ma(r.text, fa(a, t.basicstyle))) / (t.align === "c" ? c + 1 : c);
			n.push(F("span", {
				class: ["lst-u", ...va(a, t.basicstyle)].join(" "),
				style: `width: ${e}`
			}, o.map((e, n) => {
				let r = n === 0 && t.align === "l" ? 0 : l;
				return F("span", Math.abs(r) < 5e-5 ? {} : { style: `margin-left: ${ya(r)}` }, [xa(e, s)]);
			})));
		}
		return n;
	}
	let i = t.basewidthFlexible * r.quad, a = 0, o = !0, s = !1, c = () => {
		a > 1e-9 && (t.columns !== "fullflexible" || o) && (n.push(F("span", {
			class: "lst-sp",
			style: `width: ${ya(a)}`
		})), a = 0);
	};
	for (let l of e) {
		if (l.kind === "space") {
			for (let e = 0; e < l.text.length; e++) !o && !s ? (c(), n.push(" "), a += i - r.space, s = !0) : a += i;
			continue;
		}
		c(), o = !1, s = !1;
		let e = ba(l, t), u = (e.family ?? t.basicstyle.family) === "tt", d = [...l.text];
		n.push(F("span", { class: ["lst-f", ...va(e, t.basicstyle)].join(" ") }, d.some((e) => e === "␣") ? d.map((e) => xa(e, u)) : [d.map((e) => xa(e, u)).join("")])), a += d.length * i - ma(l.text, fa(e, t.basicstyle));
	}
	return n;
}
// src/latex/classes/icml.ts
function Ta(e) {
	let n = {
		title: null,
		running: null,
		authors: [],
		symbols: /* @__PURE__ */ new Map(),
		affiliations: [],
		corresponding: [],
		keywords: null
	}, r = (e) => {
		if (e.kind === "environment" && /^(document|icmlauthorlist)$/.test(e.name) && e.children.forEach(r), e.kind !== "command") return;
		let [i = [], a = []] = e.args.filter((e) => !e.optional).map((e) => e.children), o = t(i).trim();
		switch (e.name) {
			case "twocolumn":
				e.args.forEach((e) => e.children.forEach(r));
				break;
			case "icmltitle":
				n.title ??= e;
				break;
			case "icmltitlerunning":
				n.running = i;
				break;
			case "icmlauthor":
				n.authors.push({
					name: i,
					keys: t(a).split(",").map((e) => e.trim()).filter(Boolean),
					node: e
				});
				break;
			case "icmlsetsymbol":
				n.symbols.set(o, a);
				break;
			case "icmlaffiliation":
				n.affiliations.push({
					key: o,
					text: a,
					node: e
				});
				break;
			case "icmlcorrespondingauthor":
				n.corresponding.push({
					name: i,
					email: a,
					node: e
				});
				break;
			case "icmlkeywords": n.keywords = i;
		}
	};
	return e.forEach(r), n;
}
function Ea(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.authors.flatMap((e) => e.keys)) !e.symbols.has(n) && !t.has(n) && t.set(n, t.size + 1);
	return t;
}
// src/render/classes/venues.ts
function Da(e) {
	return Et(e, "AND").map((e) => Et(e, "And").flatMap((e) => Et(e, "and")));
}
function Oa(e, t, n, r) {
	let i = Rt(e), a = Rt(t), o = n ? [F("p", { class: "venue-name" }, ["Anonymous ACL submission"])] : Da(a.rest).map((e) => F("div", { class: "venue-row" }, e.map((e) => F("div", { class: "author" }, Et(e, "\\").map((e, t) => F("p", { class: t ? "venue-line" : "venue-name" }, r(e)))))));
	return {
		header: F("header", { class: "maketitle" }, [F("div", { class: "fm-line venue-title" }, r(i.rest)), ...o]),
		notes: (n ? [] : [...i.notes, ...a.notes]).map((e) => F("p", { class: "thanks" }, r(e)))
	};
}
var ka = (e) => F("sup", { class: "icml-mark" }, e);
function Aa(e, t, n) {
	let r = Ea(e), i = (t) => {
		let i = t.filter((t) => e.symbols.has(t)), a = t.filter((t) => !e.symbols.has(t));
		return ka([...i.flatMap((t) => n(e.symbols.get(t))), a.map((e) => r.get(e)).join(" ")]);
	}, a = e.title?.args[0]?.children ?? [], o = t ? [F("span", { class: "author" }, ["Anonymous Authors", ka(["1"])])] : e.authors.map((e) => F("span", { class: "author" }, [...n(e.name), ...e.keys.length ? [i(e.keys)] : []]));
	return F("header", { class: "maketitle" }, [F("div", { class: "fm-line venue-title" }, n(a)), F("div", { class: "icml-authors" }, o)]);
}
function ja(e, t, n, r) {
	let i = Number(t.package.slice(4));
	if (g(t)) return [F("p", { class: "thanks" }, [ka(["1"]), "Anonymous Institution. Correspondence to: Anonymous Author."]), F("p", { class: "thanks icml-notice" }, ["Preliminary work. Under review by the International Conference on Machine Learning (ICML). Do not distribute."])];
	let a = n.some((e) => e.kind === "command" && e.name === "icmlEqualContribution"), o = new Map(e.affiliations.map((e) => [e.key, e.text])), s = e.corresponding.flatMap((e, t) => [
		t ? ", " : " Correspondence to: ",
		...r(e.name),
		" <",
		...r(e.email),
		">"
	]);
	return [F("p", { class: "thanks" }, [
		...a ? [ka(["*"]), "Equal contribution "] : [],
		...r(n),
		...[...Ea(e)].flatMap(([e, t], n) => [
			...n ? [" "] : [],
			ka([`${t}`]),
			...o.has(e) ? r(o.get(e)) : ["??"]
		]),
		".",
		...s,
		...s.length ? ["."] : []
	]), F("p", { class: "thanks icml-notice" }, [F("span", { class: "it" }, [`Proceedings of the ${Ma(i - 1983)} International Conference on Machine Learning`]), `, PMLR, ${i}. Copyright ${i} by the author(s).`])];
}
var Ma = (e) => `${e}${e % 100 > 10 && e % 100 < 14 ? "th" : [
	"th",
	"st",
	"nd",
	"rd"
][e % 10] ?? "th"}`;
function Na(e, t) {
	let n = Ta(e), r = E(n.running ?? n.title?.args[0]?.children ?? []).replace(/\s+/g, " ").trim();
	return r ? [{
		on: "all",
		slot: "top-center",
		text: r,
		width: t,
		size: "small",
		baseline: "head",
		bold: !0,
		rule: !0
	}] : [];
}
// src/render/classes/apa7.ts
var Pa = (e, t) => F("div", { class: `fm-line ${e}` }, t), Fa = () => F("div", { class: "pagebreak" }), Ia = (e, t) => e === 0 ? "" : e < t - 1 ? ", " : t > 2 ? ", and " : " and ";
function La(e, t, { inline: n, blocks: r }) {
	let i = it(e), { authors: a, affiliations: o, abstract: s, authorNote: c } = i, l = a.some((e) => e.marks), u = t.mask ? [] : [Pa("apa-authors", a.flatMap(({ name: e, marks: t }, r) => [
		Ia(r, a.length),
		...n(e),
		...t ? [F("sup", {}, [at(t)])] : []
	])), ...o.map((e, t) => Pa("apa-affiliation", [...l ? [F("sup", {}, [String(t + 1)])] : [], ...n(e)]))];
	return [
		F("header", { class: "maketitle apa-page" }, [
			Pa("apa-title", n(i.title)),
			...u,
			...t.student ? i.course.map((e) => Pa("apa-course", n(e))) : [],
			...i.note && !t.mask ? [Pa("apa-note", n(i.note))] : [],
			...c && !t.mask ? [F("div", { class: "apa-author-note" }, [Pa("apa-heading", ["Author Note"]), ...r(c, "par")])] : []
		]),
		Fa(),
		...s ? [F("div", { class: "abstract" }, [
			Pa("apa-heading", ["Abstract"]),
			...r(s, "block"),
			...i.keywords ? [F("p", {}, [
				F("span", { class: "it" }, ["Keywords:"]),
				" ",
				...n(i.keywords)
			])] : []
		]), Fa()] : [],
		...t.repeatTitle ? [F("h2", { class: "section" }, n(i.title))] : []
	];
}
function Ra(e, t) {
	let { shortTitle: n } = it(e), r = n ? E(n).replace(/\s+/g, " ").trim().toUpperCase() : t.student ? "" : "INSERT SHORTTITLE COMMAND IN PREAMBLE";
	return ["all", "first"].flatMap((e) => {
		let t = {
			on: e,
			size: "normalsize",
			baseline: "head"
		};
		return [...r ? [{
			...t,
			slot: "top-left",
			text: r
		}] : [], {
			...t,
			slot: "top-right",
			folio: !0
		}];
	});
}
// src/render/classes/ieeetran.ts
function za(e, t, n, r) {
	let i = Rt(e), a = Rt(t), o = n ? Lt(a.rest) : [], s = o.some((e) => e.length) ? F("div", { class: "ieee-columns" }, o.map((e) => F("div", { class: "author" }, e.map(({ kind: e, children: t }) => F("p", { class: `ieee-${e}` }, r(t)))))) : F("div", { class: "fm-line ieee-authors" }, r(a.rest.map((e) => e.kind === "command" && e.name === "and" ? {
		kind: "text",
		value: ", ",
		range: e.range
	} : e)));
	return {
		header: F("header", { class: "maketitle" }, [F("div", { class: "fm-line ieee-title" }, r(i.rest)), s]),
		notes: [...i.notes, ...a.notes].map((e) => F("p", { class: "thanks" }, r(e)))
	};
}
var Ba = (e) => [
	"∗",
	"†",
	"‡",
	"§",
	"¶",
	"‖",
	"∗∗",
	"††",
	"‡‡"
][Number(e) - 1] ?? e;
function Va(e, t) {
	if (t.includes("conference")) return [];
	let { left: n, right: r } = Bt(e), i = t.includes("twoside"), a = {
		size: "scriptsize",
		baseline: "head"
	}, o = [{
		...a,
		on: "first",
		slot: "top-left",
		text: n
	}, {
		...a,
		on: "first",
		slot: "top-right",
		folio: !0
	}];
	return i ? [
		...o,
		{
			...a,
			on: "right",
			slot: "top-left",
			text: r
		},
		{
			...a,
			on: "right",
			slot: "top-right",
			folio: !0
		},
		{
			...a,
			on: "left",
			slot: "top-left",
			folio: !0
		},
		{
			...a,
			on: "left",
			slot: "top-right",
			text: n
		}
	] : o.concat(o.map((e) => ({
		...e,
		on: "all"
	})));
}
// src/render/classes/acmart.ts
var Ha = (e, t) => F("div", { class: `fm-line ${e}` }, t), Ua = (e, t) => e.flatMap((e, n) => {
	let r = t(n);
	return r ? [r, ...e] : e;
}), Wa = (e) => /[gjpqyQJ,;()]/.test(wn(F("p", {}, e)));
function Ga(e, t, n, r) {
	let i = We(e), { format: a, flags: o } = t, s = Ye(i, a, n), c = a === "sigconf", l = o.has("anonymous"), u = [], d = 0, f = (e) => F("sup", {}, [Ba(String(e))]), p = (e) => (u.push(F("p", { class: "thanks" }, [f(++d), ...r.inline(e)])), f(d)), { subtitle: m } = i, h = [...r.inline(i.title), ...i.titleNotes.map((e) => p(l ? [] : e))], g = m ? r.inline(m) : h, _ = l ? [] : Ke(i.authors), v = (e) => [...r.inline(e.name), ...e.notes.map((e) => typeof e == "number" ? f(e) : p(e))], y = F("header", { class: "maketitle" }, [
		Ha("acm-title", h),
		...m ? [Ha("acm-subtitle", g)] : [],
		F("div", { class: `acm-authors${Wa(g) ? "" : " level"}${c ? ` groups-${Math.min(_.length, 5)}` : ""}` }, l ? [Ha(c ? "acm-name" : "acm-author", c ? ["Anonymous Author(s)"] : [Ka([["Anonymous Author(s)"]])])] : _.map((e) => c ? F("div", { class: "acm-box" }, Ya(e, v, r)) : Ha("acm-author", qa(e, v, r)))),
		...i.teasers.map((e) => F("div", { class: "float figure teaser" }, r.figure(e)))
	]), b = [], x = (e, t) => c ? b.push(F("h2", { class: "section" }, [e]), ...t) : b.push(...t.map((t) => ({
		...t,
		attrs: { class: "acm-topmatter" },
		children: [`${e}: `, ...t.children]
	})));
	if (i.abstract) {
		let e = r.blocks(i.abstract);
		c ? x("Abstract", e) : b.push(F("div", { class: "abstract" }, e));
	}
	let S = (e) => [F("p", { class: "noindent" }, e)];
	i.concepts.length && i.topmatter.printccs !== "false" && x("CCS Concepts", S(Xa(i)));
	let ee = r.inline(i.keywords);
	ee.length && x(c ? "Keywords" : "Additional Key Words and Phrases", S(ee));
	let C = i.topmatter.printacmref ?? !o.has("nonacm");
	String(C) === "true" && b.push(F("p", { class: "acm-topmatter" }, [F("span", { class: "bf" }, ["ACM Reference Format:"])]), F("p", { class: "acm-reference" }, Za(i, s, t, r)));
	let w = b.at(-1) ?? y;
	return w.attrs.class = `${w.attrs.class ?? ""} acm-last`.trim(), l || (u.push(...i.thanks.map((e) => F("p", { class: "thanks" }, r.inline(e)))), !c && i.authors.length && u.push(F("p", { class: "thanks" }, i.addresses ? r.inline(i.addresses) : Qa(i, _, r)))), o.has("nonacm") || u.push(...$a(s, t).map((e) => F("p", {}, [e]))), {
		blocks: [y, ...b],
		notes: u
	};
}
var Ka = (e) => F("span", { class: "acm-name uppercase" }, Ua(e, (t) => qe(t, e.length)));
function qa(e, t, n) {
	let r = Ja(e).map((e) => Ua([e.institution, e.country].filter((e) => e.length).map(n.inline), (e) => e ? ", " : "")), i = Ka(e.map(t));
	return r.length ? (i.children.push(","), [
		i,
		" ",
		...Ua(r, (e) => qe(e, r.length))
	]) : [i];
}
var Ja = (e) => e.flatMap((e) => e.after.flatMap((e) => e.kind === "affiliation" ? [e.of] : []));
function Ya(e, t, n) {
	return [...e.map((e) => Ha("acm-name", t(e))), ...e.flatMap((e) => e.after.flatMap((e) => (e.kind === "email" ? [n.inline(e.children)] : [...[
		e.of.position,
		e.of.department,
		e.of.institution
	].map(n.inline), Ua([
		e.of.city,
		e.of.state,
		e.of.country
	].filter((e) => e.length).map(n.inline), (e) => e ? ", " : "")]).filter((e) => e.length).map((e) => Ha("acm-affiliation", e))))];
}
function Xa(e) {
	let t = e.concepts;
	return t.flatMap(({ general: e, specific: n }, r) => [
		F("span", { class: "acm-bullet" }, ["• "]),
		F("span", { class: "bf" }, [e]),
		...n.length ? [
			" ",
			F("span", { class: "acm-arrow" }, ["→"]),
			" "
		] : [r === t.length - 1 ? "." : "; "],
		...n.flatMap(({ name: e, weight: i }, a) => [i > 299 ? F("span", { class: i > 499 ? "bf" : "it" }, [e]) : e, r === t.length - 1 && a === n.length - 1 ? "." : "; "])
	]);
}
function Za(e, t, { flags: n }, r) {
	let i = n.has("anonymous") ? [["Anonymous Author(s)"]] : e.authors.map((e) => r.inline(e.name)), a = t.article ? `, Article ${t.article}` : "", o = [...r.inline(e.title), ...e.subtitle ? [": ", ...r.inline(e.subtitle)] : []], s = (e) => F("span", { class: "it" }, [e]);
	return [
		...Ua(i, (e) => qe(e, i.length)),
		`. ${t.year}. `,
		...o,
		". ",
		...n.has("nonacm") ? [] : t.conference ? [
			"In ",
			s(ae(`${t.booktitle}.`)),
			` ACM, New York, NY, USA${a}, ?? pages.`
		] : [s(t.journal), ` ${t.volume}, ${t.number}${a} (${t.date}), ?? pages.`],
		...t.doi ? [" ", `https://doi.org/${t.doi}`] : []
	];
}
function Qa(e, t, n) {
	let r = e.authors.map((e) => Ua([e.name, ...e.after.flatMap((e) => e.kind === "email" ? [e.children] : [
		e.of.department,
		e.of.institution,
		e.of.city,
		e.of.state,
		e.of.country
	].filter((e) => e.length))].map(n.inline), (e) => e ? ", " : ""));
	return [
		`${r.length > 1 ? "Authors’" : "Author’s"} ${t.length > 1 ? "addresses" : "address"}: `,
		...Ua(r, (e) => e ? "; " : ""),
		"."
	];
}
function $a(e, { format: t, flags: n }) {
	let { conference: r } = e, i = n.has("authorversion") ? "" : Xe(e.copyright), a = Ze(e.copyright), o = [
		...i ? [i] : [],
		...r && t !== "manuscript" ? [`${r.short}, ${r.date}, ${r.venue}`] : [],
		...a ? [`© ${e.copyrightYear} ${a}`] : []
	], s = e.doi && `https://doi.org/${e.doi}`;
	if (t === "manuscript" ? o.push("Manuscript submitted to ACM") : n.has("authorversion") ? o.push(`This is the author’s version of the work. It is posted here for your personal use. Not for redistribution. The definitive Version of Record was published in ${r ? e.booktitle : e.journal}${s && `, ${s}`}.`) : o.push(...r ? e.isbn ? [`ACM ISBN ${e.isbn}`] : [] : [`ACM ${e.issn}/${e.year}/${e.month}-ART${e.article}`], ...s ? [s] : []), !a) {
		let n = +!!i + (r && t !== "manuscript" ? 1 : 0);
		o[n] = `${e.copyrightYear}. ${o[n] ?? ""}`.trim();
	}
	return o.map((e) => ae(e));
}
function eo(e, t) {
	if (t) return `Anon.${e.values.acmSubmissionID ? ` Submission Id: ${e.values.acmSubmissionID}` : ""}`;
	if (e.shortAuthors) return j(e.shortAuthors);
	let n = e.authors.map((e) => j(e.short ?? e.name));
	return n.map((e, t) => qe(t, n.length) + e).join("");
}
var to = (e, t, n) => no(e, t, n).map((e) => e.text ? {
	...e,
	text: ae(e.text)
} : e);
function no(e, { format: t, flags: n }, r) {
	let i = We(e), a = Ye(i, t, r), o = j(i.shortTitle), s = eo(i, n.has("anonymous")), c = !n.has("nonacm"), l = { size: "footnotesize" };
	if (t === "manuscript") {
		let e = {
			size: "normalsize",
			baseline: "head"
		}, t = {
			...l,
			baseline: "foot"
		}, n = "Manuscript submitted to ACM";
		return [
			{
				...e,
				on: "left",
				slot: "top-left",
				folio: !0
			},
			{
				...e,
				on: "left",
				slot: "top-right",
				text: s
			},
			{
				...e,
				on: "right",
				slot: "top-left",
				text: o
			},
			{
				...e,
				on: "right",
				slot: "top-right",
				folio: !0
			},
			{
				size: "small",
				baseline: "foot",
				on: "first",
				slot: "bottom-right",
				folio: !0
			},
			...c ? [
				{
					...t,
					on: "first",
					slot: "bottom-left",
					text: n
				},
				{
					...t,
					on: "left",
					slot: "bottom-left",
					text: n
				},
				{
					...t,
					on: "right",
					slot: "bottom-right",
					text: n
				}
			] : []
		];
	}
	let u = {
		...l,
		baseline: "head",
		sans: !0
	};
	if (t === "sigconf") {
		let e = a.conference, t = c ? `${e.short}, ${e.date}, ${e.venue}` : "";
		return [
			{
				...u,
				on: "left",
				slot: "top-left",
				text: t
			},
			{
				...u,
				on: "left",
				slot: "top-right",
				text: s
			},
			{
				...u,
				on: "right",
				slot: "top-left",
				text: o
			},
			{
				...u,
				on: "right",
				slot: "top-right",
				text: t
			},
			...i.topmatter.printfolios === "true" || n.has("review") ? [
				"first",
				"left",
				"right"
			].map((e) => ({
				...l,
				baseline: "foot",
				on: e,
				slot: "bottom-center",
				folio: !0
			})) : []
		];
	}
	let d = a.article ? `${a.article}:` : "", f = {
		...l,
		baseline: "foot",
		text: `${a.journal}, Vol. ${a.volume}, No. ${a.number}, Article ${a.article}. Publication date: ${a.date}.`
	};
	return [
		{
			...u,
			on: "left",
			slot: "top-left",
			text: d,
			folio: !0
		},
		{
			...u,
			on: "left",
			slot: "top-right",
			text: s
		},
		{
			...u,
			on: "right",
			slot: "top-left",
			text: o
		},
		{
			...u,
			on: "right",
			slot: "top-right",
			text: d,
			folio: !0
		},
		...c ? [
			{
				...f,
				on: "first",
				slot: "bottom-right"
			},
			{
				...f,
				on: "left",
				slot: "bottom-left"
			},
			{
				...f,
				on: "right",
				slot: "bottom-right"
			}
		] : []
	];
}
function ro(e, t) {
	let { received: n } = We(e);
	return n.length ? [F("p", { class: "acm-received" }, n.flatMap(({ what: e, when: n }, r) => [`${r ? "; " : ""}${e} `, ...t(n)]))] : [];
}
// src/render/classes/revtex.ts
var io = (e, t) => F("div", { class: `fm-line ${e}` }, t), ao = (e, t) => e === 0 ? "" : e < t - 1 ? " " : " and ";
function oo(e, t, n) {
	let r = Xt(e), { inline: i } = n, a = [], o = (e, { notes: t }) => {
		let n = e.map((e) => [String(e)]);
		if (t.length) {
			let e = Gt(a.length + 1);
			n.push([e]), a.push(F("p", { class: "thanks" }, [
				F("sup", {}, [e]),
				" ",
				...t.flatMap((e, t) => [
					...t ? ["; "] : [],
					...i(e.before),
					...e.before.at(-1)?.kind === "space" ? [" "] : [],
					...i(e.text)
				])
			]));
		}
		return n.length ? [F("sup", {}, n.flatMap((e, t) => t ? [", ", ...e] : e))] : [];
	}, s = (e) => io("revtex-authors", e.flatMap(({ named: t, numbers: n }, r) => [
		ao(r, e.length),
		...i(t.text),
		...e.length > 2 && r < e.length - 1 ? [","] : [],
		...o(n, t)
	])), c = (e) => e.map((e) => io("revtex-collaboration", [
		"(",
		...i(e.text),
		")",
		...o([], e)
	])), l = t.superscript ? co(r, s, o, i, c) : r.groups.flatMap((e) => [
		...e.authors.length ? [s(e.authors.map((e) => ({
			named: e,
			numbers: []
		})))] : [],
		...so(e.affiliations, t.runin).map((t) => io("revtex-affiliation", t.flatMap((t, n) => [
			...n ? [" "] : [],
			...i(t.text),
			...o([], t),
			...t === e.affiliations.at(-1) ? [] : [" and"]
		]))),
		...c(e.collaborations)
	]), u = (e, t, n) => n && t ? [F("p", { class: "noindent" }, [e, ...i(t)])] : [], { abstract: d, dates: f } = r;
	return {
		header: F("header", { class: "maketitle" }, [
			io("revtex-title", i(r.title)),
			...l,
			...f.length ? [io("revtex-dates", [
				"(",
				...f.flatMap(({ word: e, text: t }, n) => [
					...n ? ["; "] : [],
					...typeof e == "string" ? [e] : i(e),
					...i(t)
				]),
				")"
			])] : [],
			...d ? [F("div", { class: "abstract" }, [
				...t.preprint ? [F("div", { class: "abstract-title" }, ["Abstract"])] : [],
				...n.blocks(d),
				...u("PACS numbers: ", r.pacs, t.pacs),
				...u("Keywords: ", r.keywords, t.keywords)
			])] : []
		]),
		notes: a
	};
}
var so = (e, t) => t && e.length ? [e] : e.map((e) => [e]);
function co(e, t, n, r, i) {
	let a = [], o = e.groups.flatMap((e) => {
		let t = e.affiliations.map((e) => {
			let t = E(e.text).replace(/\s+/g, " ").trim(), n = a.findIndex((e) => e.key === t);
			return n === -1 && (n = a.push({
				key: t,
				named: e
			}) - 1), n + 1;
		});
		return e.authors.map((e) => ({
			named: e,
			numbers: t
		}));
	});
	return [
		...o.length ? [t(o)] : [],
		...i(e.groups.flatMap((e) => e.collaborations)),
		...a.map(({ named: e }, t) => io("revtex-affiliation", [
			F("sup", {}, [String(t + 1)]),
			...r(e.text),
			...n([], e)
		]))
	];
}
function lo(e, t) {
	let { preprints: n } = Xt(e);
	return [...t.preprint ? [] : [{
		on: "all",
		slot: "top-right",
		folio: !0,
		size: "normalsize",
		baseline: "head"
	}], ...t.preprintNumbers && n.length ? [{
		on: "first",
		slot: "top-right",
		text: n.map((e) => E(e).trim()).join(", "),
		size: "normalsize",
		baseline: "head"
	}] : []];
}
// src/latex/theorems.ts
var uo = {
	plain: {
		head: "bf",
		body: "it"
	},
	definition: {
		head: "bf",
		body: "rm"
	},
	remark: {
		head: "it",
		body: "rm",
		skip: "remark"
	}
}, fo = {
	title: "Proof",
	counter: null,
	head: "it",
	body: "rm",
	end: ".",
	noteIsTitle: !0,
	skip: "proof",
	qed: !0
}, po = (e) => e.args.filter((e) => !e.optional);
function mo(e, n, r = {
	...uo.plain,
	end: ""
}) {
	let i = { ...n }, a = "proof" in n ? null : ee(e, "amsthm");
	a && (i.proof = fo);
	let o = a ? uo.plain : r;
	for (let n of e) {
		if (n.kind === "environment" && n.name === "document") break;
		if (n.kind !== "command" || (n.name === "theoremstyle" && (o = uo[t(po(n)[0]?.children ?? [])] ?? uo.plain), n.name !== "newtheorem")) continue;
		let [e, s] = po(n), c = t(e?.children ?? []).trim();
		if (!c || !s) continue;
		let l = (e) => {
			let r = n.args.find((t) => t.optional && t.range.start > s.range.start === e);
			return r && t(r.children).trim();
		}, u = l(!1), d = u ? i[u]?.within : l(!0);
		i[c] = {
			title: s.children,
			counter: n.star ? null : u ? i[u]?.counter ?? u : c,
			...d ? { within: d } : {},
			...o,
			...a ? {
				skip: o.skip ?? "plain",
				end: ".",
				noteFont: "rm"
			} : { end: r.end }
		};
	}
	return i;
}
// src/render/classes/llncs.ts
function ho(e, t) {
	let n = Tt(e), r = [F("div", { class: "fm-line llncs-title" }, t(n.title))];
	n.subtitle && r.push(F("div", { class: "fm-line llncs-subtitle" }, t(n.subtitle))), r.push(F("div", { class: "fm-line llncs-authors" }, n.authors.flatMap((e, r) => [...r ? [Dt(r, n.authors.length)] : [], F("span", { class: "author" }, t(e))])));
	let i = n.institutes.length > 1;
	return n.institutes.length && r.push(F("div", { class: "llncs-institutes" }, n.institutes.map((e, n) => F("p", {}, [...i ? [F("sup", { class: "inst-number" }, [String(n + 1)])] : [], ...t(e)])))), F("header", { class: "maketitle" }, r);
}
function go(e, t) {
	let n = Tt(e), r = (e) => E(e.filter((e) => !(e.kind === "command" && [
		"inst",
		"orcidID",
		"thanks",
		"fnmsep"
	].includes(e.name)))).replace(/\s+/g, " ").trim(), i = n.runningAuthors ? r(n.runningAuthors) : n.authors.map((e, t) => (t ? Dt(t, n.authors.length) : "") + r(e)).join(""), a = {
		size: "small",
		baseline: "head"
	}, o = t - St;
	return [
		{
			on: "left",
			slot: "top-left",
			folio: !0,
			width: St
		},
		{
			on: "left",
			slot: "top-right",
			text: i,
			width: o,
			align: "left"
		},
		{
			on: "right",
			slot: "top-left",
			text: r(n.runningTitle),
			width: o,
			align: "right"
		},
		{
			on: "right",
			slot: "top-right",
			folio: !0,
			width: St,
			align: "right"
		}
	].map((e) => ({
		...a,
		...e
	}));
}
// src/latex/algorithmic/lines.ts
var _o = {
	If: ["if", "EndIf"],
	For: ["for", "EndFor"],
	ForAll: ["for", "EndFor"],
	While: ["while", "EndWhile"],
	Repeat: ["repeat", "Until"],
	Loop: ["loop", "EndLoop"],
	Procedure: ["procedure", "EndProcedure"],
	Function: ["function", "EndFunction"]
}, vo = {
	EndIf: [["if", "else"], "If"],
	EndFor: [["for"], "For"],
	EndWhile: [["while"], "While"],
	Until: [["repeat"], "Repeat"],
	EndLoop: [["loop"], "Loop"],
	EndProcedure: [["procedure"], "Procedure"],
	EndFunction: [["function"], "Function"]
}, yo = /* @__PURE__ */ new Set([
	"State",
	"Statex",
	"Require",
	"Ensure",
	"ElsIf",
	"Else",
	...Object.keys(_o),
	...Object.keys(vo)
]), U = (e) => ({
	kind: "keyword",
	text: e
}), W = {
	kind: "text",
	text: " "
}, G = (e, t) => e.args.filter((e) => !e.optional)[t]?.children ?? [], bo = (e) => ({
	kind: "nodes",
	nodes: e
});
function xo(e) {
	let t = e.length;
	for (; t > 0 && e[t - 1].kind === "space";) t--;
	return e.slice(0, t);
}
var So = (e) => e.every((e) => e.kind === "space" || e.kind === "comment" || e.kind === "parbreak");
function Co(e, t) {
	let n = G(e, 1);
	return [
		U(t),
		W,
		{
			kind: "proc",
			nodes: G(e, 0)
		},
		...So(n) ? [] : [
			{
				kind: "text",
				text: "("
			},
			bo(n),
			{
				kind: "text",
				text: ")"
			}
		]
	];
}
function wo(e) {
	switch (e.name) {
		case "While": return [
			U("while"),
			W,
			bo(G(e, 0)),
			W,
			U("do")
		];
		case "For": return [
			U("for"),
			W,
			bo(G(e, 0)),
			W,
			U("do")
		];
		case "ForAll": return [
			U("for all"),
			W,
			bo(G(e, 0)),
			W,
			U("do")
		];
		case "Loop": return [U("loop")];
		case "Repeat": return [U("repeat")];
		case "Until": return [
			U("until"),
			W,
			bo(G(e, 0))
		];
		case "If": return [
			U("if"),
			W,
			bo(G(e, 0)),
			W,
			U("then")
		];
		case "ElsIf": return [
			U("else"),
			W,
			U("if"),
			W,
			bo(G(e, 0)),
			W,
			U("then")
		];
		case "Else": return [U("else")];
		case "Procedure": return Co(e, "procedure");
		case "Function": return Co(e, "function");
		default: return e.name.startsWith("End") ? [
			U("end"),
			W,
			U(e.name.slice(3).toLowerCase())
		] : [];
	}
}
function To(e, { noend: n = !1 } = {}) {
	let r = e.args.find((e) => e.optional), i = Math.max(0, Number.parseInt(t(r?.children ?? []), 10) || 0), a = [], o = [], s = [], c = 0, l = 0, u = null, d = [], f = () => {
		if (!u) {
			if (So(d)) {
				d = [];
				return;
			}
			{
				let e = d.find((e) => e.kind !== "space" && e.kind !== "comment");
				o.push({
					range: e.range,
					message: "Text before the first \\State: start each line with \\State."
				}), u = {
					label: "none",
					number: null,
					line: c,
					depth: s.length,
					parts: [],
					comment: null,
					range: e.range
				}, a.push(u);
			}
		}
		let e = d.filter((e) => e.kind !== "comment" && e.kind !== "parbreak");
		d = [], So(e) || (u.comment ? u.comment.push(...e) : u.parts.push(bo(xo(e))));
	}, p = (e, t, n, r = "none") => {
		let o = null;
		n && (c++, l++, l === i && (l = 0, o = c)), u = {
			label: r,
			number: o,
			line: c,
			depth: t,
			parts: wo(e),
			comment: null,
			range: e.range
		}, a.push(u);
	}, m = (e) => {
		let t = s.findLastIndex((t) => e.includes(t.block));
		if (t < 0) return !1;
		for (let e of s.splice(t + 1).reverse()) o.push(Eo(e.opener));
		return s.pop(), !0;
	};
	for (let t of e.children) {
		if (t.kind !== "command" || !yo.has(t.name) && t.name !== "Comment") {
			d.push(t);
			continue;
		}
		if (t.name === "Comment") {
			f();
			let e = u;
			e && (e.comment = [...e.comment ?? [], ...G(t, 0)]);
			continue;
		}
		f();
		let e = t.name;
		if (e === "State") p(t, s.length, !0);
		else if (e === "Statex") p(t, s.length, !1);
		else if (e === "Require" || e === "Ensure") p(t, s.length, !1, e === "Require" ? "require" : "ensure");
		else if (_o[e]) p(t, s.length, !0), s.push({
			block: _o[e][0],
			opener: t
		});
		else if (e === "ElsIf" || e === "Else") {
			let n = s.at(-1);
			n?.block === "if" ? (p(t, s.length - 1, !0), e === "Else" && (n.block = "else")) : (o.push({
				range: t.range,
				message: `\\${e} has no \\If to belong to${n?.block === "else" ? " (it follows \\Else)" : ""}.`
			}), p(t, s.length, !0));
		} else {
			let [r, i] = vo[e];
			m(r) || o.push({
				range: t.range,
				message: `\\${e} has no \\${i} to close.`
			}), n && e !== "Until" ? u = null : p(t, s.length, !0);
		}
	}
	f();
	for (let e of s) o.push(Eo(e.opener));
	return {
		lines: a,
		problems: o
	};
}
function Eo(e) {
	let t = _o[e.name][1];
	return {
		range: e.range,
		message: `\\${e.name} is not closed: add \\${t}.`
	};
}
// src/render/extent.ts
var Do = {
	bf: "bf",
	it: "it",
	em: "it",
	sl: "sl",
	sc: "sc",
	tt: "tt",
	sf: "sf",
	rm: "rm",
	normalfont: "rm"
}, Oo = {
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
}, ko = [.4306, 0], Ao = .15, jo = .3629, Mo = .7, No = .4306;
function Po(e, t) {
	let n = e.charCodeAt(0), r = H[t] ?? H.rm;
	return n >= 33 && n <= 126 ? [r.heights[n - 32], r.depths[n - 32]] : /\s/.test(e) ? [0, 0] : Oo[e] ?? ko;
}
function Fo(e, t, n) {
	for (let r of e) {
		let [e, i] = Po(r, t);
		n.height = Math.max(n.height, e), n.depth = Math.max(n.depth, i);
	}
}
function Io(e, t, n, r) {
	for (let i of e) {
		if (typeof i == "string") {
			Fo(i, t, r);
			continue;
		}
		if (i.tag === "math") {
			Io(i.children, "rm", !0, r);
			continue;
		}
		if (n) {
			if (i.tag === "mi") {
				let e = i.children.join("");
				Fo(e, [...e].length === 1 && i.attrs.mathvariant !== "normal" ? "mi" : "rm", r);
				continue;
			}
			if (i.tag === "msub" || i.tag === "msup" || i.tag === "msubsup") {
				let [e, ...n] = i.children;
				Io([e], t, !0, r);
				let a = (e) => {
					let n = {
						height: 0,
						depth: 0
					};
					return Io([e], t, !0, n), {
						height: n.height * Mo,
						depth: n.depth * Mo
					};
				}, o = i.tag === "msup" ? null : a(n[0]), s = i.tag === "msub" ? null : a(n.at(-1));
				if (o) {
					let e = Math.max(Ao, o.height - .8 * No);
					r.depth = Math.max(r.depth, o.depth + e), r.height = Math.max(r.height, o.height - e);
				}
				if (s) {
					let e = Math.max(jo, s.depth + .25 * No);
					r.height = Math.max(r.height, s.height + e), r.depth = Math.max(r.depth, s.depth - e);
				}
				continue;
			}
			Io(i.children, "rm", !0, r);
			continue;
		}
		let e = (i.attrs.class ?? "").split(" ").find((e) => e in Do);
		Io(i.children, e ? Do[e] : t, !1, r);
	}
}
function Lo(e, t = "rm") {
	let n = {
		height: 0,
		depth: 0
	};
	return Io(e, t, !1, n), n;
}
function Ro(e, t = "rm") {
	let n = H[t] ?? H.rm, r = 0;
	for (let t of e) {
		let e = t.charCodeAt(0);
		r += t === "\xA0" || t === " " ? n.space : e >= 33 && e <= 126 ? n.widths[e - 32] : .5;
	}
	return r;
}
// src/render/render-document.ts
var zo = (e) => /H/.test(t(e.args.find((e) => e.optional)?.children ?? [])) ? " H" : "", Bo = (e) => `${Number(e.toFixed(4))}em`, Vo = (e, t) => F("span", {
	class: t,
	style: `width: ${Bo(Ro(e, "bf"))}`
}, [e]), Ho = {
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
}, Uo = /* @__PURE__ */ new Set([
	"centering",
	"raggedright",
	"raggedleft"
]), Wo = {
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
}, Go = {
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
}, Ko = [
	"chapter",
	"section",
	"subsection",
	"subsubsection"
], qo = /* @__PURE__ */ new Set([
	...Ko,
	"appendices",
	"appendix",
	"listoffigures",
	"listoftables",
	"paragraph",
	"subparagraph",
	"keywords",
	"maketitle",
	"twocolumn",
	"vskip",
	"icmltitle",
	"printAffiliationsAndNotice",
	"caption",
	"tableofcontents",
	"bibliography",
	"par",
	"newpage",
	"clearpage",
	"noindent",
	"figurenote",
	"tablenote"
]), Jo = /* @__PURE__ */ new Set(/* @__PURE__ */ "icmltitlerunning.icmlauthor.icmlsetsymbol.icmlaffiliation.icmlcorrespondingauthor.icmlkeywords.icmlEqualContribution.pagestyle.documentclass.usepackage.title.author.date.indent.item.thanks.and.And.AND.bibliographystyle.nocite.bibitem.newtheorem.theoremstyle.numberwithin.subtitle.institute.titlerunning.authorrunning.toctitle.tocauthor.markboth.IEEEoverridecommandlockouts.IEEEpeerreviewmaketitle.protect.shorttitle.authorsnames.authorsaffiliations.abstract.course.professor.duedate.note.shortauthors.email.affiliation.additionalaffiliation.orcid.authornote.authornotemark.titlenote.subtitlenote.authorsaddresses.ccsdesc.received.acmConference.acmJournal.acmVolume.acmNumber.acmArticle.acmYear.acmMonth.acmBooktitle.acmISBN.acmDOI.acmSubmissionID.acmArticleSeq.setcopyright.setcctype.copyrightyear.settopmatter.citestyle.setcitestyle.showISBNx.showISBNxiii.showISSN.showLCCN.showCODEN.Description.noaffiliation.collaboration.altaffiliation.homepage.preprint.pacs.revised.accepted.published.squeezetable.selectlanguage.BibitemOpen".split(".")), Yo = {
	itemize: "ul",
	enumerate: "ol",
	description: "ul"
}, Xo = /* @__PURE__ */ new Set([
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
]), Zo = 8;
function Qo(e, t = {}) {
	let n = O(e), r = h(n.root), i = $t(r.documentClass), a = r.documentClass?.name === "elsarticle" ? st(r.documentClass.options) : null, { geometry: o, diagnostics: s } = mn(i.geometry, n.root.children, r.documentClass?.options ?? []), c = $o(i, n.root.children), l = Qr(r.body, r.documentClass), u = n.root.children.find((e) => e.kind === "environment" && e.name === "document"), f = si(l, {
		...t,
		endOfDocument: u ? u.range.end - 14 : void 0
	}), p = Zr(l) ?? "";
	!c && l.style && /nat$|^elsarticle-(harv|num-names)$/.test(p) && u && f.diagnostics.push({
		range: l.style.range,
		severity: "info",
		code: "ref/natbib-style-without-natbib",
		message: `${p} is a natbib style: without \\usepackage{natbib}, citations and the bibliography show its full [Author(Year)] labels.`,
		source: "ref",
		fixes: [{
			title: "Add \\usepackage{natbib}",
			edits: [{
				range: {
					start: u.range.start,
					end: u.range.start
				},
				text: "\\usepackage{natbib}\n"
			}]
		}]
	});
	let m = Ir(c ?? [], Zr(l));
	for (let e of [...n.root.children, ...r.body]) e.kind === "command" && (e.name === "setcitestyle" || e.name === "citestyle") && Rr(m, d(e.args[0]?.children ?? []));
	[...f.labels.values()].some((e) => e.numeric) && (m.numbers = !0);
	let g = {
		bibliography: f,
		mode: c ? "natbib" : "classic",
		natbib: m,
		noteKeys: l.noteKeys ?? /* @__PURE__ */ new Map()
	}, y = t.today ?? /* @__PURE__ */ new Date(), b = {
		textwidth: re(o.textWidth),
		...o.columnSep === void 0 ? {} : { linewidth: re(v(o)) },
		em: re(o.em),
		ex: re(o.em) * .430554
	}, x = r.documentClass?.name === "acmart" ? je(r.documentClass.options) : null, S = r.documentClass?.name === "revtex4-2" ? Ut(r.documentClass.options) : null, C = r.documentClass?.name === "apa7" ? et(r.documentClass.options) : null, w = mo(n.root.children, i.theorems, i.theoremStyle), te = ee(n.root.children, "algpseudocode")?.includes("noend") ?? !1, ne = (e) => {
		let s = new rs(r, y, g, e);
		return s.lengths = b, s.images = t.images ?? {}, s.lstLanguages = t.lstLanguages ?? {}, s.listingsPreamble(n.root.children), s.algNoend = te, s.elsarticle = a, s.layout = i, s.twocolumn = o.columnSep !== void 0, s.within = ts(i, n.root.children), s.theorems = w, s.root = n.root.children, s;
	}, T = ne({
		labels: /* @__PURE__ */ new Map(),
		toc: [],
		captions: {
			figure: [],
			table: []
		}
	});
	T.renderBlocks(r.body, T.rootContext());
	let D = ne({
		labels: T.labelsOut,
		toc: T.tocOut,
		captions: T.captionsOut
	});
	D.sources = t.sources ?? !1, D.source = e;
	let ie = D.renderBlocks(r.body, D.rootContext());
	return i.otherOptions?.length && r.documentClass && D.warn(n.root.children.find((e) => e.kind === "command" && e.name === "documentclass").range, "syntax/class-option", `The emulator doesn’t lay out ${r.documentClass.name}’s ${i.otherOptions.join(", ")}: the preview and the PDF show the class without. The LaTeX is right as it is.`, "info"), x && ie.push(...ro(n.root.children, (e) => q(D.renderInline(e, D.rootContext())))), ie.push(...D.takeFloats()), D.footnotes.length && ie.push(F("section", { class: "footnotes" }, D.footnotes)), {
		tree: F("article", { class: [
			"latex-document",
			...i.css ? [i.css] : [],
			...o.columnSep === void 0 ? [] : ["twocolumn"]
		].join(" ") }, ie),
		...a && (a.mode === "preprint" || a.mode === "review") ? { firstPageFooter: {
			left: `Preprint submitted to ${ns(n.root.children, "journal") || "Elsevier"}`,
			right: r.metadata.date ? E(r.metadata.date).replace(/\s+/g, " ").trim() : le(y)
		} } : {},
		...i.css?.startsWith("ieee") ? { pageText: Va(n.root.children, r.documentClass?.options ?? []) } : {},
		..._(r.documentClass?.style) ? { pageText: Na(n.root.children, o.textWidth) } : {},
		...S ? { pageText: lo(n.root.children, S) } : {},
		...C ? { pageText: Ra(n.root.children, C) } : {},
		...x ? { pageText: to(n.root.children, x, y) } : {},
		...i.titleGap ? { titleGap: i.titleGap } : {},
		...r.documentClass?.name === "llncs" && r.documentClass.options.includes("runningheads") ? { pageText: go(n.root.children, o.textWidth) } : {},
		structure: r,
		geometry: o,
		diagnostics: [
			...n.diagnostics,
			...r.diagnostics,
			...s,
			...f.diagnostics,
			...D.diagnostics
		],
		renderDiagnostics: [
			...s,
			...f.diagnostics,
			...D.diagnostics
		],
		title: E(r.metadata.title ?? []).trim(),
		graphics: {
			used: [...D.graphicsUsed],
			missing: [...D.graphicsMissing]
		}
	};
}
function $o(e, t) {
	let n = ti(t);
	if (!e.natbib) return n;
	let r = ns(t, "biboptions").split(",").map((e) => e.trim()).filter(Boolean);
	return [
		...e.natbib,
		...n ?? [],
		...r
	];
}
function es(e) {
	let t = e.findIndex((e) => e.kind === "command" && e.name === "appendix");
	return e.slice(t + 1).filter((e) => e.kind === "command" && e.name === "section").length;
}
function ts(e, n) {
	let r = /* @__PURE__ */ new Map();
	if (e.chapters) for (let e of [
		"equation",
		"figure",
		"table",
		"lstlisting"
	]) r.set(e, "chapter");
	for (let e of n) {
		if (e.kind !== "command" || e.name !== "numberwithin") continue;
		let [n, i] = e.args.map((e) => t(e.children).trim());
		n && Ko.includes(i) && r.set(n, i);
	}
	return r;
}
function ns(e, t) {
	for (let n of e) {
		if (n.kind === "environment" && n.name === "document") break;
		if (n.kind === "command" && n.name === t) return E(K(n)?.children ?? []).replace(/\s+/g, " ").trim();
	}
	return "";
}
var rs = class {
	structure;
	today;
	citations;
	diagnostics = [];
	footnotes = [];
	aux;
	labelsOut = /* @__PURE__ */ new Map();
	tocOut = [];
	currentRef = "";
	cited = /* @__PURE__ */ new Set();
	sections = [];
	appendix = !1;
	onlyAppendix = !1;
	within = /* @__PURE__ */ new Map();
	captionsOut = {
		figure: [],
		table: []
	};
	counters = {
		footnote: 0,
		equation: 0,
		table: 0,
		figure: 0,
		lstlisting: 0,
		algorithm: 0
	};
	float = null;
	floatsLater = [];
	algNoend = !1;
	lengths = {
		textwidth: 345,
		em: 10,
		ex: 4.3
	};
	images = {};
	graphicsUsed = /* @__PURE__ */ new Set();
	graphicsMissing = /* @__PURE__ */ new Set();
	elsarticle = null;
	layout = $t(void 0);
	twocolumn = !1;
	theorems = {};
	theoremCounts = /* @__PURE__ */ new Map();
	root = [];
	lstLanguages = {};
	lst = na;
	lstStyles = /* @__PURE__ */ new Map();
	sources = !1;
	source = "";
	lstNextLine = 1;
	constructor(e, t, n, r) {
		this.structure = e, this.today = t, this.citations = n, this.aux = r;
	}
	address(e) {
		return this.structure.packages.includes("hyperref") ? e.replace(/\\([%#_&])/g, "$1") : e;
	}
	defineLabel(e, t) {
		this.labelsOut.has(e) ? this.warn(t, "ref/duplicate-label", `Label "${e}" is defined more than once; references use the first.`, "warning", "ref") : this.labelsOut.set(e, this.currentRef);
	}
	from(e, t) {
		return this.sources ? oe(t, e) : t;
	}
	generated(e) {
		let t = this.sources;
		this.sources = !1;
		try {
			return e();
		} finally {
			this.sources = t;
		}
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
			case "command": return qo.has(e.name);
			case "group": return e.children.some((e) => this.isBlock(e));
			default: return !1;
		}
	}
	renderBlocks(e, t, n = "start") {
		let r = [], i = [], a = !1, o, s = () => {
			let e = q(i);
			if (i = [], !e.length && !o) return;
			let t = o ? [o, ...e] : e, s = a || n === "heading" && !this.layout.indentAfterHeading || n === "block", c = o ? "runin" : s ? "noindent" : "";
			r.push(F("p", c ? { class: c } : {}, t)), a = !1, o = void 0, n = "par";
		};
		for (let c = 0; c < e.length; c++) {
			let l = e[c];
			if (l.kind === "command" && Wo[l.name] !== void 0) {
				let a = Wo[l.name], o = e.slice(c + 1);
				if (Uo.has(l.name) && !q(i).length) {
					i = [];
					let e = this.renderBlocks(o, t, n);
					e.length && r.push(F("div", { class: a }, e));
					break;
				}
				let u = o.findIndex((e) => this.isBlock(e)), d = u === -1 ? o : o.slice(0, u), f = u === -1 ? [] : o.slice(u), p = q(this.renderInline(d, t));
				if (p.length && i.push(ss(a, p)), f.length) {
					let e = q(i).length > 0;
					s();
					let o = this.renderBlocks(f, t, e ? "par" : n);
					r.push(F("div", { class: a === "em" ? "em" : a }, o));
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
					if (l.env === "CCSXML") continue;
					s(), r.push(l.env === "lstlisting" ? this.renderListing(l, t) : F("pre", { class: "verbatim" }, [this.verbatim(l)])), n = "block";
					continue;
				case "math":
					s(), r.push(this.renderDisplay("displaymath", [{
						cells: [l.children],
						labels: [],
						numbered: !1
					}])), n = "block";
					continue;
				case "environment": {
					let e = q(i).length === 0;
					s(), r.push(...this.renderEnvironment(l, t, e)), !e || !/^(table|figure)\*?$/.test(l.name) ? n = "block" : n === "block" && (n = "par");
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
					s(), r.push(F("div", { class: this.twocolumn && u.name === "newpage" ? "columnbreak" : "pagebreak" })), n = "par";
					break;
				case "appendix":
				case "appendices":
					if (s(), r.push(...this.takeFloats()), this.appendix = !0, this.sections = [], this.onlyAppendix = u.star, this.layout.css?.startsWith("ieee") && u.name === "appendix") {
						this.sections = [1], this.currentRef = "A";
						let e = q(this.renderArg(u.args.find((e) => e.optional), t));
						r.push(F("h2", { class: "section" }, ["Appendix", ...e.length ? [F("br"), ...e] : []])), n = "heading";
					}
					break;
				case "listoffigures":
				case "listoftables":
					s(), r.push(...this.renderCaptionList(u)), n = "block";
					break;
				case "vskip": {
					s();
					let e = Ei(this.source.slice(u.nameRange.end, u.range.end).replace(/\s(plus|minus)\b.*/s, "").trim(), this.lengths);
					e && r.push(F("div", {
						class: "vskip",
						style: `${e > 0 ? "height" : "margin-top"}: ${e}pt`
					}));
					break;
				}
				case "twocolumn":
					if (s(), _(this.venue)) {
						r.push(this.icmlTitle(t)), n = "heading";
						break;
					}
					this.warn(u.range, "syntax/twocolumn", "The emulator sets text in two columns only when \\documentclass has the twocolumn option; what is in \\twocolumn[…] is shown where it is written."), r.push(...this.renderBlocks(u.args[0]?.children ?? [], t, "block"));
					break;
				case "icmltitle":
					s(), r.push(this.icmlTitle(t)), n = "heading";
					break;
				case "printAffiliationsAndNotice":
					this.footnotes.push(...ja(Ta(this.root), this.venue, K(u)?.children ?? [], (e) => q(this.renderInline(e, t))));
					break;
				case "maketitle":
					if (s(), this.layout.css?.startsWith("acm")) {
						r.push(...this.acmTitle(t)), n = "heading";
						break;
					}
					if (this.layout.css === "apa") {
						r.push(...La(this.root, et(this.structure.documentClass?.options ?? []), {
							inline: (e) => q(this.renderInline(e, t)),
							blocks: (e, n) => this.renderBlocks(e, t, n)
						})), n = "heading";
						break;
					}
					if (r.push(this.renderTitle(u, t)), this.layout.css?.startsWith("revtex")) {
						n = "heading";
						break;
					}
					this.layout.titlepage && r.push(F("div", { class: "pagebreak" })), n = "par";
					break;
				case "keywords":
					if (/^(acm|revtex)/.test(this.layout.css ?? "")) break;
					s(), r.push(F("p", { class: "keywords" }, [F("span", { class: "bf" }, [this.layout.names.keywordname ?? "Keywords:"]), ...Et(K(u)?.children ?? [], "and").flatMap((e, n) => [...n ? [" · "] : [], ...q(this.renderInline(e, t))])])), n = "par";
					break;
				case "figurenote":
				case "tablenote":
					s(), r.push(F("p", { class: "float-note" }, [
						F("span", { class: "it" }, ["Note."]),
						" ",
						...q(this.renderArg(K(u), t))
					]));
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
						r.push(...this.generated(() => this.renderBibliography(e, t))), this.diagnostics.length = n;
					}
					n = "block";
					break;
				}
				default: if (this.layout.runIn.has(u.name)) {
					s();
					let n = q(this.renderArg(K(u), t)), r = u.star ? "" : this.stepSection(u.name, n);
					for (o = F("span", { class: `runin-heading ${u.name}` }, [
						...r ? [F("span", { class: "secnum" }, [r])] : [],
						...n,
						...this.layout.runInEnd && !(this.layout.runInEnd === "." && /[.?!:]$/.test(n.map(k).join(""))) ? [this.layout.runInEnd] : []
					]); e[c + 1]?.kind === "space";) c++;
				} else {
					s();
					let e = this.layout.css === "apa" && this.appendix && u.name === "section";
					(e || u.name === "chapter" && this.layout.chapters && r.length) && r.push(F("div", { class: "pagebreak" })), r.push(this.renderSection(u, t)), n = e ? "block" : "heading";
				}
			}
		}
		return s(), r;
	}
	bodyStart(e) {
		let t = `\\end{${e.env}}`, { start: n, end: r } = e.range;
		return r - (this.source.slice(n, r).endsWith(t) ? t.length : 0) - e.value.length;
	}
	verbatim(e) {
		if (!this.sources || !e.value) return e.value;
		let t = this.bodyStart(e);
		return se(e.value, [{
			at: 0,
			length: e.value.length,
			start: t,
			end: t + e.value.length
		}]);
	}
	heading(e) {
		let t = Math.max(1, Ko.indexOf(e) + +!!this.layout.chapters);
		return {
			level: t,
			tag: `h${t + 1}`
		};
	}
	sectionLabel(e) {
		let { level: t } = this.heading(e), n = Array.from({ length: t }, (e, t) => this.sections[t] ?? 0);
		return n[0] || t > 1 ? this.layout.sectionNumber(n, this.appendix) : "";
	}
	step(e) {
		let t = ++this.counters[e];
		if ((e === "equation" ? this.layout.appendixEquations : this.layout.appendixFloats && /^(figure|table)$/.test(e)) && this.appendix && this.sections[0]) return `${this.layout.sectionNumber([this.sections[0]], !0)}${this.onlyAppendix ? "." : ""}${t}`;
		let n = this.sectionLabel(this.within.get(e) ?? "");
		return this.within.has(e) && n ? `${n}.${t}` : String(t);
	}
	restart(e) {
		for (let [t, n] of this.within) n === e && (this.counters[t] = 0);
		e === "chapter" && (this.counters.footnote = 0), e === "section" && this.appendix && (this.layout.appendixEquations && (this.counters.equation = 0), this.layout.appendixFloats && (this.counters.figure = this.counters.table = 0)), this.resetTheorems(e);
	}
	topHeading(e) {
		return this.layout.chapters ? [F("div", { class: "pagebreak" }), F("h2", { class: "chapter" }, [e])] : [F("h2", { class: "section" }, [e])];
	}
	takeFloats() {
		let e = this.floatsLater.splice(0), t = (e) => e.attrs.class?.includes(" table") ?? !1;
		return [...e.filter(t), ...e.filter((e) => !t(e))].flatMap((e) => [F("div", { class: "pagebreak" }), e]);
	}
	apaAppendix(e, t) {
		this.sections = [(this.sections[0] ?? 0) + 1], this.currentRef = this.layout.sectionNumber(this.sections, !0), this.restart("section");
		let n = es(this.structure.body) > 1;
		return F("h2", { class: `${e.name} appendix` }, [`Appendix${n ? `\u00a0${this.currentRef}` : ""}`, ...t.length ? [F("br"), ...t] : []]);
	}
	renderSection(e, t) {
		e.name === "chapter" && !this.layout.chapters && this.warn(e.range, "syntax/no-chapters", "This document’s class has no \\chapter: pdflatex stops here. Use \\documentclass{report}, or \\section.", "error");
		let { level: n, tag: r } = this.heading(e.name), i = q(this.renderArg(K(e), t));
		if (this.layout.css === "apa" && this.appendix && e.name === "section") return this.apaAppendix(e, i);
		if (e.star || n > this.layout.numberedLevels) return F(r, { class: e.name }, i);
		let a = this.stepSection(e.name, i), o = this.currentRef;
		return n === 1 && this.appendix && this.layout.css?.startsWith("ieee") ? F(r, { class: e.name }, [`Appendix ${o}`, ...i.length ? [F("br"), ...i] : []]) : n === 1 && this.appendix && this.layout.css?.startsWith("revtex") ? F(r, { class: `${e.name} appendix` }, [this.onlyAppendix ? "Appendix" : `Appendix ${o}`, ...i.length ? [": ", ...i] : []]) : e.name === "chapter" && this.layout.chapters ? F(r, { class: "chapter" }, [F("span", { class: "chapter-number" }, [`${this.appendix ? "Appendix" : "Chapter"} ${o}`]), ...i]) : F(r, { class: e.name }, [F("span", { class: "secnum" }, [a]), ...i]);
	}
	stepSection(e, t) {
		let n = this.layout.runIn.has(e) ? [
			"section",
			"subsection",
			"subsubsection",
			"paragraph"
		].indexOf(e) + 1 : this.heading(e).level;
		if (n < 1 || n > this.layout.numberedLevels) return "";
		this.sections = [...Array.from({ length: n - 1 }, (e, t) => this.sections[t] ?? 0), (this.sections[n - 1] ?? 0) + 1];
		let r = this.layout.sectionNumber(this.sections, this.appendix);
		return this.restart(e), this.currentRef = r, n <= 3 && this.tocOut.push({
			level: n,
			number: r,
			title: t
		}), this.layout.headingNumber?.(this.sections, this.appendix) ?? r;
	}
	renderTitle(e, t) {
		let { title: n, author: r, date: i } = this.structure.metadata, a = (e) => q(this.renderInline(e, t));
		if (n || this.warn(e.range, "syntax/no-title", "\\maketitle needs a \\title first.", "error"), this.layout.css === "llncs") return ho(this.root, a);
		if (this.layout.css?.startsWith("ieee")) {
			let { header: e, notes: t } = za(n ?? [], r ?? [], this.layout.css.includes("conference"), a);
			return this.footnotes.push(...t), e;
		}
		if (this.layout.css?.startsWith("revtex")) {
			let { header: e, notes: n } = oo(this.root, Ut(this.structure.documentClass?.options ?? []), {
				inline: a,
				blocks: (e) => this.renderBlocks(e, t, "par")
			});
			return this.footnotes.push(...n), e;
		}
		if (this.venue) {
			let { header: e, notes: t } = Oa(n ?? [], r ?? [], g(this.venue), a);
			return this.footnotes.push(...t), e;
		}
		let o = [[]];
		for (let e of r ?? []) e.kind === "command" && /^(and|And|AND)$/.test(e.name) ? o.push([]) : o.at(-1).push(...this.renderInline([e], t));
		let s = i ? this.renderInline(i, t) : [le(this.today)];
		return F("header", { class: `maketitle${this.layout.titlepage ? " titlepage" : ""}` }, [
			F("div", { class: "title" }, q(this.renderInline(n ?? [], t))),
			F("div", { class: "authors" }, o.map((e) => F("span", { class: "author" }, q(e)))),
			F("div", { class: "date" }, q(s))
		]);
	}
	icmlTitle(e) {
		return Aa(Ta(this.root), !!this.venue && g(this.venue), (t) => q(this.renderInline(t, e)));
	}
	get venue() {
		return this.structure.documentClass?.style;
	}
	get anonymous() {
		let { documentClass: e } = this.structure;
		return e?.name === "acmart" && je(e.options).flags.has("anonymous");
	}
	acmTitle(e) {
		let { blocks: t, notes: n } = Ga(this.root, je(this.structure.documentClass?.options ?? []), this.today, {
			inline: (t) => q(this.renderInline(t, e)),
			blocks: (t) => this.renderBlocks(t, e, "heading"),
			figure: (t) => {
				let n = this.float;
				this.float = "figure";
				let r = this.renderBlocks(t, e);
				return this.float = n, r;
			}
		});
		return this.footnotes.push(...n), t;
	}
	renderEnvironment(e, t, n = !1) {
		let r = n ? `${e.name} vmode` : e.name;
		if (Yo[e.name]) return [this.renderList(e, t, r)];
		if (Xo.has(e.name)) return [this.renderMathEnvironment(e)];
		if (Object.hasOwn(this.theorems, e.name)) return [this.renderTheorem(e, this.theorems[e.name], t)];
		let i = () => this.renderBlocks(e.children, t);
		switch (a.includes(e.name) && this.undefinedTheorem(e), e.name) {
			case "document": return i();
			case "center":
			case "flushleft":
			case "flushright": return [F("div", { class: r }, i())];
			case "quote":
			case "quotation": return [F("blockquote", { class: r }, i())];
			case "thebibliography": return this.renderBibliography(e, t);
			case "tabular": return [this.renderTabular(e, t)];
			case "table":
			case "table*":
			case "figure":
			case "figure*": {
				let n = this.float;
				this.float = e.name.startsWith("table") ? "table" : "figure";
				let r = this.twocolumn && e.name.endsWith("*"), { lengths: i } = this;
				r && (this.lengths = {
					...i,
					linewidth: i.textwidth
				});
				let a = this.renderBlocks(e.children, t);
				this.lengths = i, this.float = n;
				let o = F("div", { class: `float ${e.name.replace("*", "")}${zo(e)}${r ? " wide" : ""}` }, a);
				return !this.layout.floatsAtEnd || this.appendix ? [o] : (this.floatsLater.push(o), []);
			}
			case "algorithm": {
				let n = this.float;
				this.float = "algorithm";
				let r = this.renderBlocks(e.children, t);
				this.float = n;
				let i = (e) => e.attrs.class?.split(" ").includes("caption") ?? !1, a = r.filter(i), o = a[0]?.attrs.style;
				return o && delete a[0].attrs.style, [F("div", {
					class: `float algorithm${zo(e)}${a.length ? "" : " nocaption"}`,
					...o ? { style: o } : {}
				}, [...a, ...r.filter((e) => !i(e))])];
			}
			case "algorithmic": return [this.renderAlgorithmic(e, t)];
			case "frontmatter": return this.elsarticle ? [this.renderFrontmatter(e, t)] : i();
			case "credits": return [F("div", { class: "credits" }, i())];
			case "teaserfigure": return [];
			case "screenonly": return [];
			case "anonsuppress": return this.anonymous ? [] : i();
			case "printonly": return i();
			case "acks": return this.anonymous ? [] : [...this.topHeading("Acknowledgments"), ...this.renderBlocks(e.children, t, "heading")];
			case "abstract": return /^(acm|revtex)/.test(this.layout.css ?? "") ? [] : this.layout.css === "llncs" ? [F("div", { class: "abstract" }, [...as(F("span", { class: "abstract-label bf" }, ["Abstract."]), this.renderBlocks(e.children, t, "block"))])] : this.layout.css?.startsWith("ieee") ? [this.ieeeAbstract(e, "Abstract", t)] : this.twocolumn && !this.layout.titlepage && !this.venue ? [F("h2", { class: "section" }, ["Abstract"]), ...this.renderBlocks(e.children, t, "heading")] : [...this.ownPage(F("div", { class: this.layout.titlepage ? "abstract titlepage" : "abstract" }, [F("div", { class: "abstract-title" }, ["Abstract"]), F("div", { class: "abstract-body" }, i())]), this.layout.titlepage)];
			case "acknowledgments":
			case "acknowledgements": return [...this.layout.css?.includes("letters") ? [] : this.topHeading("Acknowledgments"), ...this.renderBlocks(e.children, t, "heading")];
			case "ruledtabular": return [F("div", { class: "ruled" }, i())];
			case "widetext": return i();
			case "IEEEkeywords": return [this.ieeeAbstract(e, "Index Terms", t)];
			case "IEEEbiography":
			case "IEEEbiographynophoto": return [F("div", { class: "biography" }, as(F("span", { class: "bf" }, [...q(this.renderArg(K(e), t)), " "]), this.renderBlocks(e.children, t, "block")))];
			case "titlepage": return this.ownPage(F("div", { class: "titlepage" }, i()), !0);
			default: return [F("div", {
				class: "unknown-environment",
				"data-env": e.name
			}, i())];
		}
	}
	ieeeAbstract(e, t, n) {
		return F("div", { class: `abstract${t === "Abstract" ? "" : " keywords"}` }, as(F("span", { class: "abstract-label" }, [F("span", { class: "it" }, [t]), "—"]), this.renderBlocks(e.children, n, "par")));
	}
	ownPage(e, t) {
		let n = () => F("div", { class: "pagebreak" });
		return t ? [
			n(),
			e,
			n()
		] : [e];
	}
	renderTheorem(e, t, n) {
		let r = typeof t.title == "string" ? [t.title] : q(this.renderInline(t.title, n));
		if (t.counter !== null) {
			let e = (this.theoremCounts.get(t.counter) ?? 0) + 1;
			this.theoremCounts.set(t.counter, e);
			let n = t.within === "section" && this.layout.theoremSection ? this.layout.theoremSection(this.sections, this.appendix) : t.within ? this.sectionLabel(t.within) : "";
			this.currentRef = `${n && `${n}.`}${e}`, r.push(` ${this.currentRef}`);
		}
		let i = e.args.find((e) => e.optional);
		if (i) {
			let e = q(this.renderInline(i.children, n));
			t.noteIsTitle ? r.splice(0, r.length, ...e) : t.noteFont ? r.push(" ", F("span", { class: `theorem-note ${t.noteFont}` }, [
				"(",
				...e,
				")"
			])) : r.push(" (", ...e, ")");
		}
		t.end && r.push(t.end);
		let a = this.renderBlocks(e.children, n, "block");
		if (t.qed) {
			let e = t.qed === "filled", n = F("span", { class: e ? "qed filled" : "qed" }, [e ? "■" : "□"]), r = a.at(-1);
			r?.tag === "p" ? r.children.push(n) : a.push(F("p", { class: "noindent" }, [n]));
		}
		return F("div", { class: `theorem ${t.body}${t.skip ? ` ${t.skip}-skip` : ""}` }, as(F("span", { class: `theorem-head normalfont ${t.head}` }, q(r)), a));
	}
	resetTheorems(e) {
		for (let t of Object.values(this.theorems)) t.within === e && t.counter && this.theoremCounts.delete(t.counter);
	}
	undefinedTheorem(e) {
		let t = e.name[0].toUpperCase() + e.name.slice(1), n = this.root.find((e) => e.kind === "environment" && e.name === "document")?.range.start, r = `\\newtheorem{${e.name}}{${t}}`;
		this.warn({
			start: e.range.start,
			end: e.range.start + e.name.length + 8
		}, "syntax/undefined-theorem", `This document’s class has no ${e.name} environment: pdflatex stops here. Define it with ${r}.`, "warning", "syntax", n === void 0 ? void 0 : [{
			title: `Add ${r}`,
			edits: [{
				range: {
					start: n,
					end: n
				},
				text: `${r}\n`
			}]
		}]);
	}
	renderBibliography(e, n) {
		let { mode: r, natbib: i, bibliography: a } = this.citations, o = [];
		for (let t of e.children) t.kind === "command" && t.name === "bibitem" ? o.push({
			item: t,
			body: []
		}) : o.length && o.at(-1).body.push(t);
		let s = 0, c = o.map(({ item: e, body: t }) => {
			s++;
			let o = Yr(e)[0] ?? "", c = a.labels.get(o.toLowerCase()), l = r === "classic" ? c?.text ?? String(s) : i.numbers ? c?.numeric ? c.short : String(s) : null, u = this.renderBlocks(t, n, "block").map((e) => e.tag === "p" ? F("p", {}, e.children) : e);
			if (l !== null) {
				let e = F("span", { class: "item-label" }, [this.layout.bibLabel(l)]);
				u[0]?.tag === "p" ? u[0] = F("p", {}, [e, ...u[0].children]) : u.unshift(F("p", {}, [e]));
			}
			return F("li", {}, u);
		}), l = t(e.args.find((e) => !e.optional)?.children ?? []), u = r === "natbib" && !i.numbers ? "thebibliography vmode authoryear" : `thebibliography vmode labels-${Math.min(Math.max(l.trim().length, 1), 6)}`, { refname: d } = this.layout.names;
		return [
			...this.layout.css === "apa" ? [F("div", { class: "pagebreak" })] : [],
			...d ? this.topHeading(d) : [F("div", { class: "bib-rule" })],
			F("ul", { class: u }, c)
		];
	}
	get citeNumbers() {
		let e = this.layout.citeNumbers;
		return this.structure.packages.includes("cite") ? {
			...e ?? {
				between: ",\\,",
				dash: "--"
			},
			ranges: !0,
			sort: !0
		} : e;
	}
	renderCitation(e, t, n = null) {
		let { mode: r, natbib: i, bibliography: a } = this.citations, o = Jr({
			command: n ? "cite" : e.name,
			star: e.star,
			notes: n ? [] : e.args.filter((e) => e.optional).map((e) => d(e.children)),
			keys: n ?? Yr(e)
		}, a.labels, r, i, this.citeNumbers, this.cited);
		for (let t of o.undefinedKeys) {
			let { message: n, fixes: r } = a.explain(t);
			this.warn(e.range, "ref/undefined-citation", n, "warning", "ref"), r && (this.diagnostics[this.diagnostics.length - 1].fixes = r);
		}
		return this.generated(() => this.renderInline(O(o.latex).root.children, t));
	}
	renderCaption(e, t) {
		let n = q(this.renderArg(K(e), t));
		if (!this.float) return this.warn(e.range, "syntax/caption-outside-float", "\\caption belongs inside a figure or table environment.", "error"), F("p", { class: "caption" }, n);
		let r = this.step(this.float), i = this.layout.floatNumber?.(this.float, this.counters[this.float]) ?? r;
		if (this.currentRef = i, this.captionsOut[this.float]?.push({
			level: 2,
			number: i,
			title: n,
			...this.layout.chapters ? { chapter: this.sectionLabel("chapter") } : {}
		}), this.float === "algorithm") {
			let e = [
				Vo(`Algorithm\u00a0${i}`, "caption-label bf"),
				" ",
				...n
			], { height: t, depth: r } = Lo(e);
			return F("p", {
				class: "caption alg-caption",
				style: `--cap-h: ${Bo(t)}; --cap-d: ${Bo(r)}`
			}, e);
		}
		let { captions: a } = this.layout;
		return F("p", { class: "caption" }, [F("span", { class: "caption-label" }, [`${a[this.float]}${i}${(this.float === "table" ? a.tableEnd : void 0) ?? a.end}`]), ...n]);
	}
	renderGraphic(e) {
		let n = K(e), r = t(n?.children ?? []).trim(), i = e.args.find((e) => e.optional), a = ot(i ? d(i.children) : ""), o = Bi(r, Object.keys(this.images), this.structure.graphicsPath), s = o?.name ?? null, c = o && this.images[o.name], l = o?.drawn ? this.images[o.drawn] : c, u = Ii(a, c && Ui(c.info) || (l ? Ui(l.info) : null), this.lengths), f = n?.range ?? e.range;
		u.problems.length && this.warn(e.range, "syntax/unsupported-graphics-option", `The emulator ignores these \\includegraphics options: ${u.problems.join(", ")}.`);
		let p = (e) => `${Number(e.toFixed(3))}pt`, m = (e, t) => `width: ${p(e)}; height: ${p(t)}`, h = u.alt === void 0 ? {} : { "data-alt": u.alt }, g = (e) => F("span", {
			class: "graphic placeholder",
			style: m(u.width, u.height),
			...h
		}, [e]);
		if (!l || s === null) return this.graphicsMissing.add(r), this.warn(f, "ref/missing-image", `Image “${r}” is not in this document’s Images. Add it in the explorer (Images), or check the name.`, "error", "ref"), g(r);
		if (this.graphicsUsed.add(s), o?.drawn && this.graphicsUsed.add(o.drawn), o?.unreadable) {
			let e = n?.children.at(-1), t = e?.kind === "text" && e.value.endsWith(".svg") && {
				start: e.range.end - 4,
				end: e.range.end
			};
			this.warn(f, "render/svg-image", `pdflatex can’t include an SVG. Write \\includegraphics{${r.slice(0, -4)}}: the preview draws the SVG, and pdflatex takes the PDF or PNG of that name.`, "warning", "syntax", t ? [{
				title: "Drop “.svg”",
				edits: [{
					range: t,
					text: ""
				}]
			}] : void 0);
		}
		if (l.info.type === "pdf") return this.warn(f, "render/pdf-image", `Browsers can’t draw PDF figures, so “${s}” is shown as a box of its size. pdflatex includes it; for the preview, add a PNG of it.`, "info"), g(s);
		if (u.draft) return g(s);
		let _ = u.rotate % 180 != 0, v = F("img", {
			class: "graphic",
			src: l.url,
			alt: s,
			...h,
			style: _ ? m(u.height, u.width) : m(u.width, u.height)
		});
		return u.rotate ? F("span", {
			class: `graphic-box rot-${u.rotate}`,
			style: m(u.width, u.height)
		}, [v]) : v;
	}
	renderFrontmatter(e, t) {
		let n = gt(e), r = (e) => q(this.renderInline(e, t)), i = (e) => e.length ? [F("sup", {}, [e.join(",")])] : [], a = [];
		n.authors.forEach((e, t) => {
			t && a.push(", "), a.push(F("span", { class: "author" }, [...r(e.name), ...i(e.marks)]));
		});
		let o = [F("div", { class: "els-title" }, r(n.title)), F("div", { class: "els-authors" }, a)];
		if (n.addresses.length && o.push(F("div", { class: "els-addresses" }, n.addresses.map((e) => F("p", {}, [...e.mark ? [F("sup", {}, [e.mark])] : [], ...r(e.text)])))), o.push(F("hr", { class: "els-rule" })), n.abstract && o.push(F("div", { class: "els-abstract" }, [F("p", { class: "els-abstract-title" }, ["Abstract"]), ...this.renderBlocks(n.abstract, t, "block")])), n.keywords) {
			let e = [];
			n.keywords.forEach((t, n) => {
				n && e.push(", "), e.push(...r(t));
			}), o.push(F("p", { class: "els-keywords" }, [
				F("span", { class: "it" }, ["Keywords:\xA0"]),
				" ",
				...e
			]));
		}
		o.push(F("hr", { class: "els-rule" }));
		let s = (e, t) => F("p", {}, [F("sup", { class: "footnote-mark" }, [e]), ...t]), c = (e, t) => {
			let n = [F("span", { class: "it" }, [e])];
			return t.forEach((e, t) => {
				t && n.push(", "), n.push(F("span", { class: "tt" }, [e.address]), " (", ...r(e.author), ")");
			}), F("p", { class: "els-email" }, n);
		}, l = [];
		for (let e of n.notes) e.kind !== "fntext" && l.push(s(e.mark, r(e.text)));
		n.emails.length && l.push(c(n.emails.length === 1 ? "Email address: " : "Email addresses: ", n.emails)), n.urls.length && l.push(c("URL: ", n.urls));
		for (let e of n.notes) e.kind === "fntext" && l.push(s(e.mark, r(e.text)));
		return this.footnotes.push(...l), this.counters.footnote = n.notes.filter((e) => e.kind === "fntext").length, F("header", { class: "els-frontmatter" }, o);
	}
	listingsPreamble(e) {
		for (let t of e) {
			if (t.kind === "environment" && t.name === "document") break;
			t.kind === "command" && this.listingsCommand(t);
		}
	}
	listingsCommand(e) {
		let n = e.args.filter((e) => !e.optional);
		e.name === "lstset" ? (this.lst = this.lstApply(this.lst, d(n[0]?.children ?? []), e.range), this.lst = {
			...this.lst,
			problems: []
		}) : e.name === "lstdefinestyle" && this.lstStyles.set(t(n[0]?.children ?? []).trim(), d(n[1]?.children ?? []));
	}
	lstApply(e, t, n) {
		let r = oa(e, t, this.lstStyles);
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
		}, r = e.options ? this.lstApply(this.lst, e.options, n) : this.lst, i = this.lstLanguage(r, n), a = r.firstnumber === "auto" ? 1 : r.firstnumber, { lines: o, next: s } = Sa(e.value, r, i, a);
		if (this.lstNextLine = s, this.sources) {
			let t = this.bodyStart(e);
			e.value.split("\n").forEach((e, n) => {
				o[n] && e && (o[n].range = {
					start: t,
					end: t + e.length
				}), t += e.length + 1;
			});
		}
		let c = null;
		if (r.caption !== void 0 || r.title !== void 0) {
			let n = q(this.generated(() => this.renderInline(O(r.caption ?? r.title ?? "").root.children, t))), i = `caption lst-caption${r.captionpos === "b" ? " below" : ""}`;
			if (r.caption !== void 0) {
				let t = this.step("lstlisting"), a = this.currentRef;
				this.currentRef = String(t), r.label && this.defineLabel(r.label, e.range), this.currentRef = a, c = F("p", { class: i }, [F("span", { class: "caption-label" }, [`Listing\u00a0${t}: `]), ...n]);
			} else c = F("p", { class: i }, n);
		}
		let l = F("div", { class: [
			"lst-code",
			...va(r.basicstyle),
			...r.frame === "none" ? [] : [`frame-${r.frame}`]
		].join(" ") }, o), u = (e) => {
			let t = Ei(e, this.lengths);
			return t === null ? null : `${Number(t.toFixed(4))}pt`;
		}, d = [["margin-left", u(r.xleftmargin)], ["margin-right", u(r.xrightmargin)]];
		r.numbers !== "none" && d.push(["--lst-numbersep", u(r.numbersep)]), r.frame !== "none" && d.push(["--lst-framesep", u(r.framesep)], ["--lst-framerule", u(r.framerule)]);
		let f = d.filter(([e, t]) => t !== null && !(t === "0pt" && e.startsWith("margin"))).map(([e, t]) => `${e}: ${t}`).join("; ");
		return F("div", {
			class: "lstlisting",
			...f ? { style: f } : {}
		}, c === null ? [l] : r.captionpos === "b" ? [l, c] : [c, l]);
	}
	renderLstinline(e) {
		let t = e.options ? this.lstApply(this.lst, e.options, e.range) : this.lst;
		return Ca(e.value, t, this.lstLanguage(t, e.range));
	}
	renderAlgorithmic(e, t) {
		let { lines: n, problems: r } = To(e, { noend: this.algNoend });
		for (let e of r) this.warn(e.range, "syntax/unbalanced-algorithmic", e.message, "error");
		let i = n.some((e) => e.number !== null), a = this.currentRef, o = (e) => {
			switch (e.kind) {
				case "keyword": return [F("span", { class: "bf" }, [e.text])];
				case "text": return [e.text];
				case "proc": return [F("span", { class: "sc" }, this.renderInline(e.nodes, os(t, "sc")))];
				case "nodes": return this.renderInline(e.nodes, t);
			}
		}, s = {
			height: 0,
			depth: 0
		}, c = n.map((e, r) => {
			this.currentRef = String(e.line);
			let i = [];
			return e.label === "none" ? e.number !== null && i.push(F("span", { class: "alg-num" }, [F("span", { class: "size-footnotesize" }, [`${e.number}:`])])) : i.push(Vo(e.label === "require" ? "Require:" : "Ensure:", "alg-label bf")), i.push(F("span", { class: "alg-text" }, q(e.parts.flatMap(o)))), e.comment && i.push(F("span", { class: "alg-comment" }, [
				...this.generated(() => this.renderInline(O("\\(\\triangleright\\)").root.children, t)),
				" ",
				...q(this.renderInline(e.comment, t))
			])), r === 0 && (s.height = Lo(i).height), r === n.length - 1 && (s.depth = Lo(i).depth), F("div", {
				class: "alg-line",
				...e.depth ? { style: `--alg-depth: ${e.depth}` } : {}
			}, i);
		});
		return this.currentRef = a, F("div", {
			class: i ? "algorithmic numbered" : "algorithmic",
			...c.length ? { style: `--alg-h: ${Bo(s.height)}; --alg-d: ${Bo(s.depth)}` } : {}
		}, c);
	}
	renderTabular(e, t) {
		let n = Oi(is(e), this.lengths);
		for (let t of n.problems) this.warn(e.range, "syntax/unsupported-column", `Column type ${t} is not supported by the emulator.`);
		let r = n.columns, i = [];
		r.forEach((e, t) => e.kind === "cell" && i.push(t));
		let a = r.length, o = (e) => {
			let t = [e.align];
			e.padLeft || t.push("nopad-l"), e.padRight || t.push("nopad-r");
			let n = { class: t.join(" ") };
			return e.width !== void 0 && (n.style = `width: ${Math.round(e.width * 1e4) / 1e4}pt`), n;
		}, s = [], c = !1;
		for (let n of Mi(e.children, this.lengths)) {
			if (n.kind === "rule") {
				c && n.rule === "hline" && s.push(F("tr", { class: "hgap" }, [F("td", { colspan: String(a) })])), s.push(F("tr", { class: n.rule }, [F("td", { colspan: String(a) })])), c = n.rule === "hline";
				continue;
			}
			if (c = !1, n.kind === "partial") {
				let e = i[n.from - 1] ?? 0, t = i[Math.min(n.to, i.length) - 1] ?? a - 1, r = ["rule"];
				n.trimLeft && r.push("trim-l"), n.trimRight && r.push("trim-r");
				let o = [];
				e > 0 && o.push(F("td", e > 1 ? { colspan: String(e) } : {}));
				let c = t - e + 1;
				o.push(F("td", c > 1 ? {
					class: r.join(" "),
					colspan: String(c)
				} : { class: r.join(" ") }));
				let l = a - t - 1;
				l > 0 && o.push(F("td", l > 1 ? { colspan: String(l) } : {})), s.push(F("tr", { class: n.rule }, o));
				continue;
			}
			let e = [], l = 0, u = 0, d = 0, f = n.cells;
			for (; d < a;) {
				let n = r[d];
				if (n.kind === "rule") {
					e.push(F("td", { class: "vrule" })), d++;
					continue;
				}
				if (n.kind === "gap") {
					e.push(F("td", { class: "vgap" })), d++;
					continue;
				}
				if (n.kind === "sep") {
					e.push(F("td", { class: "sep" }, q(this.renderInline(n.nodes, t)))), d++;
					continue;
				}
				let a = f[u++], s = Math.max(1, a?.span ?? 1), c = a?.columns?.find((e) => e.kind === "cell"), p = i[Math.min(l + s, i.length) - 1] ?? d, m = o(c && c.kind === "cell" ? c : n), h = p - d + 1;
				h > 1 && (m.colspan = String(h)), e.push(F("td", m, a ? q(this.renderInline(a.nodes, t)) : [])), l += s, d = p + 1;
			}
			s.push(F("tr", {}, e));
		}
		return F("div", { class: "tabular" }, [F("table", {}, [F("tbody", {}, s)])]);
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
			n ? o = q(this.renderInline(n.children, a)) : r === "itemize" ? o = [this.layout.itemizeLabels[Math.min(i.itemize, 4) - 1]] : r === "enumerate" ? (o = [(this.layout.enumerateLabel ?? cs)(Math.min(i.enumerate, 4), ++s)], this.currentRef = i.enumerate === 1 ? String(s) : `${this.currentRef.replace(/[a-z]+$/, "")}${String.fromCharCode(96 + s)}`) : o = [];
			let c = F("span", { class: "item-label" }, o), l = this.renderBlocks(t, a, "block");
			if (l[0]?.tag === "p") {
				l[0] = F("p", {}, [c, ...l[0].children]);
				for (let e = 1; e < l.length; e++) l[e].tag === "p" && (l[e] = F("p", {}, l[e].children));
			} else l.unshift(F("p", {}, [c]));
			return F("li", {}, l);
		});
		return F(Yo[r], { class: n }, c);
	}
	renderInline(e, t) {
		let n = [];
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			switch (i.kind) {
				case "text":
					n.push(this.text(i, t));
					break;
				case "space":
				case "parbreak":
					n.push(...this.from(i.range, [" "]));
					break;
				case "comment": break;
				case "special":
					n.push(...this.from(i.range, [i.char === "~" ? "\xA0" : i.char]));
					break;
				case "verb":
					n.push(...this.from(i.range, [i.name === "lstinline" ? this.renderLstinline(i) : F("code", { class: "verb" }, [i.value])]));
					break;
				case "verbatim":
					n.push(F("code", { class: "verb" }, [this.verbatim(i)]));
					break;
				case "math":
					n.push(...this.from(i.range, [this.inlineMath(i)]));
					break;
				case "group":
					n.push(...this.renderInline(i.children, t));
					break;
				case "environment":
					n.push(...this.renderInline(i.children, t));
					break;
				case "command": {
					let a = Wo[i.name];
					if (a !== void 0) {
						let i = this.renderInline(e.slice(r + 1), os(t, a));
						return n.push(ss(a, q(i, {
							trimStart: !0,
							trimEnd: !1
						}))), n;
					}
					n.push(...this.from(i.range, this.renderCommand(i, t)));
				}
			}
		}
		return n;
	}
	text(e, t) {
		let n = { typewriter: t.typewriter };
		if (!this.sources) return ae(e.value, n);
		if (e.value.length !== e.range.end - e.range.start) return this.from(e.range, [ae(e.value, n)])[0];
		let { text: r, runs: i } = fe(e.value, e.range.start, n);
		return se(r, i);
	}
	renderArg(e, t) {
		return e ? this.renderInline(e.children, t) : [];
	}
	renderCommand(e, n) {
		let r = () => this.renderArg(K(e), n);
		if (e.name in Go) return [Go[e.name]];
		if (e.name in Ho) {
			let t = Ho[e.name];
			return [F("span", { class: t }, this.renderArg(K(e), os(n, t)))];
		}
		if (s.has(e.name)) return this.renderCitation(e, n);
		if (c(e.name)?.kind === "accent") return [ue(e.name, E(K(e)?.children ?? []).replace(/\\/g, "")) || ""];
		switch (e.name) {
			case "Return": return [F("span", { class: "bf" }, ["return"]), " "];
			case "Call": {
				let t = e.args.filter((e) => !e.optional), r = t[1]?.children ?? [];
				return [F("span", { class: "sc" }, this.renderInline(t[0]?.children ?? [], os(n, "sc"))), ...q(this.renderInline(r, n)).length ? [
					"(",
					...this.renderInline(r, n),
					")"
				] : []];
			}
			case "emph": return [F("em", {}, r())];
			case "underline": return [F("u", {}, r())];
			case "\\":
			case "newline": return [F("br")];
			case "today": return [le(this.today)];
			case "newblock": return [F("span", { class: "newblock" })];
			case "url": return [F("span", { class: "tt url" }, [this.address(t(K(e)?.children ?? []))])];
			case "bibinfo":
			case "bibfield": return this.renderInline(K(e)?.children ?? [], n);
			case "showeprint": {
				let n = t(e.args.find((e) => e.optional)?.children ?? []);
				return [/^(arxiv)?$/i.test(n) ? "arXiv:" : `${n}:`, ...r()];
			}
			case "doi": return ["doi: ", ...r()];
			case "TeX": return [F("span", { class: "logo-tex" }, [
				"T",
				F("span", { class: "logo-e" }, ["E"]),
				"X"
			])];
			case "LaTeX": return [F("span", { class: "logo-latex" }, [
				"L",
				F("span", { class: "logo-a" }, ["A"]),
				"T",
				F("span", { class: "logo-e" }, ["E"]),
				"X"
			])];
			case "IEEEPARstart": {
				let [t, r] = e.args.filter((e) => !e.optional);
				return [F("span", { class: "dropcap" }, q(this.renderArg(t, n))), F("span", { class: "uppercase" }, q(this.renderArg(r, n)))];
			}
			case "IEEEmembership": return [F("span", { class: "it" }, r())];
			case "IEEEauthorrefmark": return [F("sup", {}, [Ba(t(K(e)?.children ?? []).trim())])];
			case "MakeUppercase":
			case "MakeLowercase": return [F("span", { class: e.name.slice(4).toLowerCase() }, r())];
			case "grantsponsor": return q(this.renderArg(e.args.filter((e) => !e.optional)[1], n));
			case "inst": return [F("sup", {}, r())];
			case "addORCIDlink": return [
				...this.renderArg(e.args[0], n),
				" https://orcid.org/",
				...r()
			];
			case "orcidID": return [F("sup", {}, [`[${t(K(e)?.children ?? []).replace(/-/g, "−")}]`])];
			case "email": return /^(acm|revtex)/.test(this.layout.css ?? "") ? [] : [F("span", { class: "tt" }, r())];
			case "qed": return [F("span", { class: "qed" }, ["□"])];
			case "ackname":
			case "discintname": return [this.layout.names[e.name] ?? ""];
			case "includegraphics": return [this.renderGraphic(e)];
			case "lstset":
			case "lstdefinestyle": return this.listingsCommand(e), [];
			case "enquote": return [
				"“",
				...r(),
				"”"
			];
			case "translation": return [
				"[",
				...r(),
				"]"
			];
			case "BibitemShut": return t(K(e)?.children ?? []) === "NoStop" ? ["."] : [];
			case "footnote": {
				let t = this.citations.noteKeys.get(e);
				if (t) return this.renderCitation(e, n, [t]);
				let i = e.args.find((e) => e.optional), a = i ? E(i.children).trim() : String(++this.counters.footnote), o = this.currentRef;
				return this.currentRef = a, this.footnotes.push(F("p", {}, [F("sup", { class: "footnote-mark" }, [a]), ...q(r())])), this.currentRef = o, [F("sup", { class: "footnote-mark" }, [a])];
			}
			case "label": return this.defineLabel(t(K(e)?.children ?? []).trim(), e.range), [];
			case "ref":
			case "eqref": {
				let n = K(e), r = t(n?.children ?? []).trim(), i = this.aux.labels.get(r);
				if (i === void 0) {
					let t = n ? m(r, [...this.aux.labels.keys()]) : null;
					return this.warn(e.range, "ref/undefined-reference", `Reference "${r}" is undefined: no \\label{${r}} in this document.${t ? ` Did you mean ${t}?` : ""}`, "warning", "ref", t && n ? [{
						title: `Change to ${t}`,
						edits: [{
							range: {
								start: n.range.start + 1,
								end: n.range.end - 1
							},
							text: t
						}]
					}] : void 0), [F("span", { class: "unresolved" }, ["??"])];
				}
				return e.name === "eqref" ? [F("span", { class: "up" }, [`(${i})`])] : [i];
			}
			case "pageref": return this.warn(e.range, "ref/pageref", "Page numbers are only known in the printed PDF: \\pageref shows ??.", "info", "ref"), [F("span", { class: "unresolved" }, ["??"])];
		}
		return e.name === "renewcommand" && e.args[0]?.children.some((e) => e.kind === "command" && e.name === "shortauthors") || Jo.has(e.name) || qo.has(e.name) ? [] : e.args.filter((e) => !e.optional).flatMap((e) => this.renderInline(e.children, n));
	}
	inlineMath(e) {
		let t = Si(e.children, { display: !1 });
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
		let r = Ci(e.children).map((e) => ({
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
		let n = Math.min(Math.max(...t.map((e) => e.cells.length), 1), Zo), r = t.map((n, r) => {
			let i = [...n.labels], a = !1, o = n.tag, s = [...n.cells.slice(0, Zo).map((n, s) => {
				let c = Si(n, { display: !0 });
				this.diagnostics.push(...c.diagnostics), i.push(...c.labels), a ||= c.nonumber, o ??= c.tag;
				let l = e === "multline" && t.length > 1 ? r === 0 ? " first" : r === t.length - 1 ? " last" : "" : "", u = {
					start: n[0]?.range.start ?? 0,
					end: n.at(-1)?.range.end ?? 0
				};
				return F("div", { class: `math-cell c${s + 1}${l}` }, this.from(u, [c.math]));
			})];
			o === void 0 ? n.numbered && !a && (this.currentRef = this.step("equation"), s.push(F("span", { class: "eqno" }, [`(${this.currentRef})`]))) : (this.currentRef = o, s.push(F("span", { class: "eqno" }, [`(${o})`])));
			for (let e of i) this.defineLabel(e.key, e.range);
			return F("div", { class: "math-row" }, s);
		}), i = ["math-display", `cols-${n}`];
		return (e === "gather" || e === "multline") && i.push(e), F("div", { class: i.join(" ") }, r);
	}
	renderToc(e) {
		this.pagesUnknown(e);
		let t = [
			"",
			"section",
			"subsection",
			"subsubsection"
		];
		return [...this.topHeading("Contents"), this.contents(this.aux.toc, t)];
	}
	renderCaptionList(e) {
		this.pagesUnknown(e);
		let t = e.name === "listoffigures" ? "figure" : "table";
		return [...this.topHeading(`List of ${t === "figure" ? "Figures" : "Tables"}`), this.contents(this.aux.captions[t], [
			"",
			"",
			"subsection"
		])];
	}
	pagesUnknown(e) {
		this.warn(e.range, "ref/toc-pages", "Page numbers are only known in the printed PDF: the contents show ??.", "info", "ref");
	}
	contents(e, t) {
		let n = (t) => e[t - 1]?.chapter === e[t].chapter ? "" : " toc-chapter-gap";
		return F("div", { class: "toc" }, e.map((e, r) => F("p", { class: `toc-${t[e.level]}${n(r)}` }, [
			F("span", { class: "toc-num" }, [e.number]),
			...e.title,
			...e.level > 1 ? [F("span", { class: "toc-leaders" })] : [],
			F("span", { class: "toc-page" }, ["??"])
		])));
	}
};
function is(e) {
	return e.args.filter((e) => !e.optional).at(-1)?.children ?? [];
}
function K(e) {
	return e.args.filter((e) => !e.optional).at(-1);
}
function as(e, t) {
	let [n, ...r] = t;
	return n?.tag === "p" ? [F("p", n.attrs, [e, ...n.children]), ...r] : [F("p", { class: "noindent" }, [e]), ...t];
}
function os(e, t) {
	return t === "tt" ? {
		...e,
		typewriter: !0
	} : t === "rm" || t === "sf" || t === "normalfont" ? {
		...e,
		typewriter: !1
	} : e;
}
function ss(e, t) {
	return e === "em" ? F("em", {}, t) : F("span", { class: e }, t);
}
function cs(e, t) {
	switch (e) {
		case 1: return `${t}.`;
		case 2: return `(${String.fromCharCode(96 + t)})`;
		case 3: return `${kt(t).toLowerCase()}.`;
		default: return `${String.fromCharCode(64 + t)}.`;
	}
}
function q(e, { trimStart: t = !0, trimEnd: n = !0 } = {}) {
	let r = [];
	for (let t of e) {
		let e = r.at(-1);
		e !== void 0 && k(t) !== null && k(e) !== null ? r[r.length - 1] = he(e, t) : k(t) !== "" && r.push(t);
	}
	let i = (e) => e !== void 0 && k(e) !== null, a = r.map((e) => i(e) ? de(e, /[ \t\r\n]+/g, " ") : e), o = (e) => a[e] = de(a[e], /^ +/, ""), s = (e) => a[e] = de(a[e], / +$/, "");
	t && i(a[0]) && o(0), n && i(a.at(-1)) && s(a.length - 1);
	let c = (e) => typeof e != "string" && e.tag === "br";
	for (let e = 0; e < a.length - 1; e++) i(a[e]) && c(a[e + 1]) && s(e), i(a[e + 1]) && c(a[e]) && o(e + 1);
	return a.filter((e) => k(e) !== "");
}
// src/render/to-dom.ts
var ls = /* @__PURE__ */ new Set(/* @__PURE__ */ "article.header.section.div.p.span.em.u.sup.hr.br.h2.h3.h4.h5.ul.ol.li.blockquote.pre.code.table.tbody.tr.td.img".split(".")), us = /* @__PURE__ */ new Set([
	"class",
	"data-env",
	"colspan",
	"alt",
	"role",
	"aria-level",
	"aria-label",
	"aria-hidden",
	"data-label",
	"data-name"
]), ds = /^(?:(width|height|margin-left|margin-right|margin-top|--lst-numbersep|--lst-framesep|--lst-framerule|--alg-h|--alg-d|--cap-h|--cap-d): -?\d+(\.\d+)?(pt|em)|--alg-depth: \d+)$/, fs = (e) => e.split("; ").every((e) => ds.test(e)), ps = /^blob:/, ms = "http://www.w3.org/1998/Math/MathML", hs = /* @__PURE__ */ new Set([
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
]), gs = /* @__PURE__ */ new Set([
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
	"columnalign",
	"data-label"
]);
function _s(e, t, n) {
	let r = vs(e, t, n);
	return typeof e != "string" && (e.range || e.runs) && n?.(e, r), r;
}
function vs(e, t, n) {
	if (typeof e == "string") return t.createTextNode(e);
	if (e.tag === "#text") return t.createTextNode(e.children.join(""));
	if (hs.has(e.tag)) {
		let r = t.createElementNS(ms, e.tag);
		for (let [t, n] of Object.entries(e.attrs)) gs.has(t) && r.setAttribute(t, n);
		for (let i of e.children) r.appendChild(_s(i, t, n));
		return r;
	}
	if (!ls.has(e.tag)) return t.createTextNode("");
	let r = t.createElement(e.tag);
	for (let [t, n] of Object.entries(e.attrs)) (us.has(t) || t === "style" && fs(n) || t === "src" && e.tag === "img" && ps.test(n)) && r.setAttribute(t, n);
	for (let i of e.children) r.appendChild(_s(i, t, n));
	return r;
}
// src/workspace/versions.ts
function ys(e) {
	return e.trim().replace(/\s+/g, " ").slice(0, 40).trim() || null;
}
function bs(e) {
	let t = e ? ys(e) : null;
	return t ? t[0].toUpperCase() + t.slice(1) : "Preprint";
}
// src/render/document-css.ts
var xs = .806, Ss = .194, Cs = .430555, ws = [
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
		file: "lmroman9-regular",
		family: "LM Roman 9",
		weight: 400,
		style: "normal",
		tie: 343
	},
	{
		file: "lmroman9-italic",
		family: "LM Roman 9",
		weight: 400,
		style: "italic",
		tie: 367
	},
	{
		file: "lmroman9-bold",
		family: "LM Roman 9",
		weight: 700,
		style: "normal",
		tie: 394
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
], Ts = [
	"regular",
	"italic",
	"bold",
	"bolditalic"
].map((e) => ({
	file: `termes-${e}`,
	family: "Termes",
	weight: e.startsWith("bold") ? 700 : 400,
	style: e.endsWith("italic") ? "italic" : "normal",
	tie: 250
}));
ws.push(...Ts, {
	file: "termescaps-regular",
	family: "Termes Caps",
	weight: 400,
	style: "normal",
	tie: 250
}), ws.push(...[
	"regular",
	"italic",
	"bold",
	"bolditalic"
].map((e) => ({
	file: `libertine-${e}`,
	family: "Libertine",
	weight: e.startsWith("bold") ? 700 : 400,
	style: e.endsWith("italic") ? "italic" : "normal"
})), ...[
	"regular",
	"italic",
	"bold"
].map((e) => ({
	file: `biolinum-${e}`,
	family: "Biolinum",
	weight: e === "bold" ? 700 : 400,
	style: e === "italic" ? "italic" : "normal"
})), {
	file: "inconsolata-regular",
	family: "Inconsolata",
	weight: 400,
	style: "normal"
}, {
	file: "libertinus-math",
	family: "Libertinus Math",
	weight: 400,
	style: "normal"
});
function Es(e) {
	let t = (e, t, n, r) => `@font-face { font-family: '${e.family}'; font-weight: ${e.weight}; font-style: ${e.style}; font-display: block; ascent-override: ${Ds(xs)}; descent-override: ${Ds(Ss)}; line-gap-override: 0%; ${t}src: url(${JSON.stringify(n)}) format('${r}'); }`;
	return ws.filter((t) => e[t.file]).flatMap((n) => {
		let r = n.tie && e[`tie-${n.tie}`];
		return r ? [t(n, "", e[n.file], "woff2"), t(n, "unicode-range: U+00A0; ", r, "truetype")] : [t(n, "", e[n.file], "woff2")];
	}).join("\n");
}
var Ds = (e) => `${Math.round(e * 1e3) / 10}%`, J = (e) => `${Os(re(e))}pt`, Os = (e) => Math.round(e * 1e4) / 1e4, ks = {
	10: 10,
	11: 11,
	12: 12
};
function As(e) {
	let t = js(e), n = Cs * t.fontSize, r = t.em, { list: i } = t, a = Object.keys(t.sizes).map((e) => `  --fs-${e}: ${J(t.sizes[e].fontSize)};\n  --lh-${e}: ${J(t.sizes[e].baselineskip)};`).join("\n"), o = t.paperWidth - t.textLeft - t.textWidth, s = t.paperHeight - t.textTop - t.textHeight, c = (t.baselineskip - t.fontSize) / 2 + xs * t.fontSize, l = [
		`  --pt: ${J(1)};`,
		`  --paper-width: ${J(t.paperWidth)};`,
		`  --paper-height: ${J(t.paperHeight)};`,
		`  --text-left: ${J(t.textLeft)};`,
		`  --text-top: ${J(t.textTop)};`,
		`  --text-width: ${J(t.textWidth)};`,
		`  --text-height: ${J(t.textHeight)};`,
		...t.columnSep === void 0 ? [] : [
			`  --columnsep: ${J(t.columnSep)};`,
			`  --columnwidth: ${J(v(t))};`,
			`  --topskip: ${J(t.topskip)};`
		],
		`  --fs: ${J(t.fontSize)};`,
		`  --lh: ${J(t.baselineskip)};`,
		`  --parindent: ${J(t.parindent)};`,
		`  --first-line-offset: ${J(t.columnSep === void 0 ? t.topskip - t.baselineskip : 0)};`,
		a,
		`  --rm-family: '${t.family ?? (t.options.size === 12 ? "LM Roman 12" : "LM Roman 10")}';`,
		`  --section-before: ${J(3.5 * n)};`,
		`  --section-after: ${J(2.3 * n)};`,
		`  --subsection-before: ${J(3.25 * n)};`,
		`  --subsection-after: ${J(1.5 * n)};`,
		`  --title-before: ${J(2 * r + t.baselineskip)};`,
		`  --author-before: ${J(1.5 * r)};`,
		`  --date-before: ${J(1 * r)};`,
		`  --title-after: ${J(i.topsep + i.partopsep + 1.5 * r)};`,
		`  --topsep: ${J(i.topsep)};`,
		`  --partopsep: ${J(i.partopsep)};`,
		`  --parsep: ${J(i.parsep)};`,
		`  --itemsep: ${J(i.itemsep)};`,
		`  --labelsep: ${J(i.labelsep)};`,
		`  --leftmargin-1: ${J(i.leftmargini)};`,
		`  --leftmargin-2: ${J(2.2 * r)};`,
		`  --leftmargin-3: ${J(1.87 * r)};`,
		`  --leftmargin-4: ${J(1.7 * r)};`,
		`  --displayskip: ${J(ks[t.options.size])};`,
		`  --intextsep: ${J(t.options.size === 12 ? 14 : 12)};`,
		`  --quad-bf: ${t.options.size === 12 ? 1.125 : 1.15};`,
		`  --quad-it: ${t.options.size === 12 ? 1 : 1.0222};`,
		`  --abovecaptionskip: ${J(10)};`,
		`  --smallskip: ${J(3)};`,
		`  --medskip: ${J(6)};`,
		`  --tabcolsep: ${J(6)};`,
		`  --arrayrulewidth: ${J(.4)};`,
		`  --ruled-top: ${J(.8)};`,
		`  --ruled-kern: ${J(2)};`,
		`  --hrule: ${J(.4)};`,
		`  --lineskip: ${J(1)};`,
		`  --doublerulesep: ${J(2)};`,
		`  --jot: ${J(3)};`,
		`  --footnotesep: ${J(t.footnotesep)};`,
		`  --em-normal: ${J(r)};`
	].join("\n"), u = t.folio === !1 ? "" : `  @bottom-center {
    content: counter(page);
    vertical-align: top;
    padding-top: ${J(t.footskip - c)};
    font-family: var(--rm-family), serif;
    font-size: ${J(t.fontSize)};
    line-height: ${J(t.baselineskip)};
  }
`;
	return `:root {\n${l}\n}
@page {
  size: ${J(t.paperWidth)} ${J(t.paperHeight)};
  margin: ${J(t.textTop)} ${J(o)} ${J(s)} ${J(t.textLeft)};
${u}}`;
}
function js(e) {
	let t = e.baselineskip >= 1.5 * e.fontSize;
	if (e.columnSep === void 0 && !t) return e;
	let n = t ? e.baselineskip - e.topskip : 0, r = (e.baselineskip - e.fontSize) / 2 + Ss * e.fontSize + .3;
	return {
		...e,
		topskip: e.topskip + n,
		textTop: e.textTop - n,
		headsep: e.headsep - n,
		textHeight: e.textHeight + n + r,
		footskip: e.footskip - r
	};
}
var Ms = ["8pt 'LM Mono 10'", "72pt 'LM Roman 17'"], Ns = (e) => `"${e.replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\n/g, "\\A ")}"`;
function Ps(e, t) {
	let { fontSize: n, baselineskip: r } = t.sizes.footnotesize, i = (r - n) / 2 + xs * n, a = (e, a) => `
    content: ${Ns(e)};
    vertical-align: top;
    padding-top: ${J(t.footskip - i)};
    font-family: ${a};
    font-size: ${J(n)};
    line-height: ${J(r)};
    white-space: pre;`, o = e.doi ? `\nhttps://doi.org/${e.doi}` : "", s = e.timestampedAt ? `\nTimestamped ${new Date(e.timestampedAt).toISOString().slice(0, 16).replace("T", " ")} UTC` : "", c = `${bs(e.label)} · v${e.version} · ${le(new Date(e.date))}${o}`, l = `SHA-256 ${e.sha256.slice(0, 16)}${s}`, u = bs(e.label).toUpperCase(), d = re(t.textWidth) * Math.SQRT2, f = Math.min(72, .8 * d / (.75 * u.length));
	return `${bs(e.label) === "Published" ? "" : `@media print {
  body::after {
    content: ${Ns(u)};
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transform: rotate(-45deg);
    font-family: 'LM Roman 17', var(--rm-family), serif;
    font-size: ${f.toFixed(2)}pt;
    line-height: 1;
    letter-spacing: 0.05em;
    white-space: nowrap;
    color: rgb(0 0 0 / 0.15);
    pointer-events: none;
    user-select: none;
  }
}
`}@page {
  @bottom-left {${a(c, "var(--rm-family), serif")}
    text-align: left;
  }
  @bottom-right {${a(l, "'LM Mono 10', monospace")}
    text-align: right;
  }
}`;
}
function Fs(e, t) {
	let { fontSize: n, baselineskip: r } = t.sizes.footnotesize, i = (r - n) / 2 + xs * n, a = (e) => `
    content: ${Ns(e)};
    vertical-align: top;
    padding-top: ${J(t.footskip - i)};
    font-family: 'LM Roman 10', serif; /* \footnotesize: the 10pt design */
    font-style: italic;
    font-size: ${J(n)};
    line-height: ${J(r)};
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
// src/render/page-text.ts
var Is = (e) => `${Math.round(re(e) * 1e4) / 1e4}pt`;
function Ls(e, t) {
	let n = (e) => {
		let { fontSize: n, baselineskip: r } = t.sizes[e.size], i = (r - n) / 2 + xs * n, a = t.headsep - (r - i), o = e.rule ? `vertical-align: bottom; padding-bottom: 1pt; border-bottom: 1pt solid; margin-bottom: ${Is(a - 2)};` : e.baseline === "head" ? `vertical-align: bottom; padding-bottom: ${Is(a)};` : `vertical-align: top; padding-top: ${Is(t.footskip - i)};`, s = [...e.text ? [Ns(e.text)] : [], ...e.folio ? ["counter(page)"] : []];
		return `  @${e.slot} {
    content: ${s.join(" ") || "\"\""};
    ${o}
    font-family: ${e.sans ? "'Biolinum', sans-serif" : "var(--rm-family), serif"};${e.italic ? "\n    font-style: italic;" : ""}${e.bold ? "\n    font-weight: bold;" : ""}
    font-size: ${Is(n)};
    line-height: ${Is(r)};
    white-space: nowrap;${e.width === void 0 ? "" : `\n    width: ${Is(e.width)};`}
    text-align: ${e.align ?? e.slot.replace(/^(top|bottom)-/, "")};
  }`;
	}, r = [];
	for (let t of [
		"all",
		"left",
		"right",
		"first"
	]) {
		let i = e.filter((e) => e.on === t).map(n);
		if (t === "first") for (let t of new Set(e.filter((e) => e.on !== "first").map((e) => e.slot))) e.some((e) => e.on === "first" && e.slot === t) || i.push(`  @${t} {\n    content: none;\n  }`);
		i.length && r.push(`@page${t === "all" ? "" : ` :${t}`} {\n${i.join("\n")}\n}`);
	}
	return r.join("\n");
}
// src/styles/document/marks.css?raw
var Rs = "/*\n * Comments and tracked changes on the page (ADR 0043). For the screen only,\n * and nothing here takes up space, so the text breaks where the PDF's does.\n */\n.page-carets {\n  display: none;\n}\n\n@media screen {\n  ::highlight(comment) {\n    background-color: rgb(253 230 138 / 0.6);\n  }\n\n  ::highlight(comment-focused) {\n    background-color: rgb(251 191 36 / 0.75);\n  }\n\n  ::highlight(inserted) {\n    color: rgb(15 118 110);\n    text-decoration: underline 1.5px;\n  }\n\n  ::highlight(inserted-focused) {\n    color: rgb(15 118 110);\n    background-color: rgb(153 246 228 / 0.7);\n    text-decoration: underline 1.5px;\n  }\n\n  .latex-document [data-mark^='comment'] {\n    background-color: rgb(253 230 138 / 0.6);\n  }\n\n  .latex-document [data-mark='comment-focused'] {\n    background-color: rgb(251 191 36 / 0.75);\n  }\n\n  .latex-document [data-mark^='inserted'] {\n    box-shadow: 0 1.5px 0 rgb(15 118 110);\n    color: rgb(15 118 110);\n  }\n\n  .latex-document [data-mark='inserted-focused'] {\n    background-color: rgb(153 246 228 / 0.7);\n  }\n\n  .page-carets {\n    display: block;\n  }\n\n  /* A deletion (or a change to markup): a caret where it was. */\n  .page-caret {\n    position: absolute;\n    width: 9px;\n    margin-left: -4.5px;\n    cursor: pointer;\n  }\n\n  .page-caret::before {\n    content: '';\n    position: absolute;\n    inset: 0 auto 0 calc(50% - 0.75px);\n    border-left: 1.5px solid rgb(185 28 28);\n  }\n\n  .page-caret::after {\n    content: '';\n    position: absolute;\n    left: calc(50% - 4px);\n    top: 100%;\n    border: 4px solid transparent;\n    border-top: 0;\n    border-bottom: 5px solid rgb(185 28 28);\n  }\n\n  .page-caret[data-mark^='inserted']::before {\n    border-color: rgb(15 118 110);\n  }\n\n  .page-caret[data-mark^='inserted']::after {\n    border-bottom-color: rgb(15 118 110);\n  }\n\n  .page-caret[data-mark$='-focused'] {\n    background: rgb(254 202 202 / 0.8);\n  }\n}\n", zs = class {
	source = "";
	marks = [];
	rendered = "";
	pieces = [];
	style(e) {
		let t = e.createElement("style");
		return t.textContent = Rs, t;
	}
	set(e, t) {
		this.source = e, this.marks = t;
	}
	start(e) {
		this.rendered = e, this.pieces = [];
	}
	drawn = (e, t) => {
		let { runs: n, range: r } = e;
		r ? this.pieces.push({
			...r,
			node: t
		}) : n?.length && this.pieces.push({
			start: Math.min(...n.map((e) => e.start)),
			end: Math.max(...n.map((e) => e.end)),
			node: t,
			runs: n
		});
	};
	show(e) {
		let t = e.ownerDocument, n = t.defaultView;
		if (!n || this.marks.length && this.source !== this.rendered) return;
		for (let t of e.querySelectorAll("[data-mark]")) t.removeAttribute("data-mark");
		e.querySelector(".page-carets")?.remove();
		let r = n.CSS?.highlights;
		for (let e of ["comment", "inserted"]) for (let t of ["", "-focused"]) r?.delete(`${e}${t}`);
		let i = /* @__PURE__ */ new Map(), a = [];
		for (let n of this.marks) {
			let r = `${n.kind}${n.focused ? "-focused" : ""}`, o = !1;
			if (n.kind !== "deleted") {
				for (let e of this.pieces) if (!(e.start >= n.end || e.end <= n.start)) {
					if (!e.runs) e.node.setAttribute("data-mark", r), o = !0;
					else for (let [a, s] of me(e.runs, n.start, n.end)) {
						let n = t.createRange();
						n.setStart(e.node, a), n.setEnd(e.node, s), i.set(r, [...i.get(r) ?? [], n]), o = !0;
					}
				}
			}
			if (!o && n.kind !== "comment") {
				let t = this.caret(e, n, r);
				t && a.push(t);
			}
		}
		if (r && n.Highlight) for (let [e, t] of i) r.set(e, new n.Highlight(...t));
		if (a.length) {
			let n = t.createElement("div");
			n.className = "page-carets", n.append(...a), e.append(n);
		}
	}
	caret(e, t, n) {
		let r = this.box(t.start);
		if (!r) return null;
		let i = e.getBoundingClientRect(), a = i.width / e.offsetWidth || 1, o = e.ownerDocument.createElement("span");
		return o.className = "page-caret", o.dataset.mark = n, o.dataset.source = String(t.start), t.title && (o.title = t.title), o.style.left = `${(r.x - i.left) / a}px`, o.style.top = `${(r.top - i.top) / a}px`, o.style.height = `${(r.bottom - r.top) / a}px`, o;
	}
	box(e) {
		let t = ce(this.pieces, e);
		if (t === null) return null;
		let { node: n, runs: r, start: i, end: a } = this.pieces[t];
		if (!r) {
			let t = n.getBoundingClientRect();
			return {
				x: e <= i ? t.left : t.right,
				top: t.top,
				bottom: t.bottom
			};
		}
		let o = n.ownerDocument.createRange(), s = n.textContent.length, c = e < a ? me(r, Math.max(e, i), a)[0] : null, l = c ? c[0] : Math.max(0, s - 1);
		o.setStart(n, l), o.setEnd(n, Math.min(s, l + 1));
		let u = o.getClientRects(), d = c ? u[u.length - 1] : u[0];
		return d ? {
			x: c ? d.left : d.right,
			top: d.top,
			bottom: d.bottom
		} : null;
	}
	places(e) {
		if (e !== this.rendered || !this.pieces.length) return null;
		let t = /* @__PURE__ */ new Set(), n = [];
		for (let { node: r, runs: i, start: a } of this.pieces) {
			let o = e.lastIndexOf("\n", a - 1) + 1;
			if (t.has(o)) continue;
			let s;
			if (i) {
				let e = r.ownerDocument.createRange();
				e.setStart(r, 0), e.setEnd(r, Math.min(1, r.textContent.length)), s = e.getClientRects()[0];
			} else s = r.getBoundingClientRect();
			s?.height && (t.add(o), n.push({
				offset: o,
				top: s.top
			}));
		}
		return n;
	}
	sourceAt(e, t, n) {
		let r = e.elementFromPoint(t, n), i = r?.closest(".page-caret");
		if (i) return Number(i.dataset.source);
		let a = this.pieces.find((e) => !e.runs && e.node.contains(r));
		if (a) return a.start;
		let o = e.caretPositionFromPoint?.(t, n), s = o && this.pieces.find((e) => e.node === o.offsetNode);
		return s?.runs ? ge(s.runs, o.offset) : null;
	}
}, Bs = new URL("biolinum-bold.woff2", import.meta.url).href, Vs = new URL("biolinum-italic.woff2", import.meta.url).href, Hs = new URL("biolinum-regular.woff2", import.meta.url).href, Us = new URL("inconsolata-regular.woff2", import.meta.url).href, Ws = new URL("latinmodern-math.woff2", import.meta.url).href, Gs = new URL("libertine-bold.woff2", import.meta.url).href, Ks = new URL("libertine-bolditalic.woff2", import.meta.url).href, qs = new URL("libertine-italic.woff2", import.meta.url).href, Js = new URL("libertine-regular.woff2", import.meta.url).href, Ys = new URL("libertinus-math.woff2", import.meta.url).href, Xs = new URL("lmmono10-italic.woff2", import.meta.url).href, Zs = new URL("lmmono10-regular.woff2", import.meta.url).href, Qs = new URL("lmroman10-bold.woff2", import.meta.url).href, $s = new URL("lmroman10-bolditalic.woff2", import.meta.url).href, ec = new URL("lmroman10-italic.woff2", import.meta.url).href, tc = new URL("lmroman10-regular.woff2", import.meta.url).href, nc = new URL("lmroman12-bold.woff2", import.meta.url).href, rc = new URL("lmroman12-italic.woff2", import.meta.url).href, ic = new URL("lmroman12-regular.woff2", import.meta.url).href, ac = new URL("lmroman17-regular.woff2", import.meta.url).href, oc = new URL("lmroman9-bold.woff2", import.meta.url).href, sc = new URL("lmroman9-italic.woff2", import.meta.url).href, cc = new URL("lmroman9-regular.woff2", import.meta.url).href, lc = new URL("lmromancaps10-regular.woff2", import.meta.url).href, uc = new URL("lmromanslant10-regular.woff2", import.meta.url).href, dc = new URL("lmsans10-bold.woff2", import.meta.url).href, fc = new URL("lmsans10-regular.woff2", import.meta.url).href, pc = new URL("termes-bold.woff2", import.meta.url).href, mc = new URL("termes-bolditalic.woff2", import.meta.url).href, hc = new URL("termes-italic.woff2", import.meta.url).href, gc = new URL("termes-regular.woff2", import.meta.url).href, _c = new URL("termescaps-regular.woff2", import.meta.url).href, vc = new URL("tie-250.ttf", import.meta.url).href, yc = new URL("tie-302.ttf", import.meta.url).href, bc = new URL("tie-326.ttf", import.meta.url).href, xc = new URL("tie-333.ttf", import.meta.url).href, Sc = new URL("tie-343.ttf", import.meta.url).href, Cc = new URL("tie-350.ttf", import.meta.url).href, wc = new URL("tie-358.ttf", import.meta.url).href, Tc = new URL("tie-367.ttf", import.meta.url).href, Ec = new URL("tie-375.ttf", import.meta.url).href, Dc = new URL("tie-378.ttf", import.meta.url).href, Oc = new URL("tie-383.ttf", import.meta.url).href, kc = new URL("tie-394.ttf", import.meta.url).href, Ac = new URL("tie-414.ttf", import.meta.url).href, jc = Object.fromEntries(Object.entries(/* @__PURE__ */ Object.assign({
	"../assets/fonts/biolinum-bold.woff2": Bs,
	"../assets/fonts/biolinum-italic.woff2": Vs,
	"../assets/fonts/biolinum-regular.woff2": Hs,
	"../assets/fonts/inconsolata-regular.woff2": Us,
	"../assets/fonts/latinmodern-math.woff2": Ws,
	"../assets/fonts/libertine-bold.woff2": Gs,
	"../assets/fonts/libertine-bolditalic.woff2": Ks,
	"../assets/fonts/libertine-italic.woff2": qs,
	"../assets/fonts/libertine-regular.woff2": Js,
	"../assets/fonts/libertinus-math.woff2": Ys,
	"../assets/fonts/lmmono10-italic.woff2": Xs,
	"../assets/fonts/lmmono10-regular.woff2": Zs,
	"../assets/fonts/lmroman10-bold.woff2": Qs,
	"../assets/fonts/lmroman10-bolditalic.woff2": $s,
	"../assets/fonts/lmroman10-italic.woff2": ec,
	"../assets/fonts/lmroman10-regular.woff2": tc,
	"../assets/fonts/lmroman12-bold.woff2": nc,
	"../assets/fonts/lmroman12-italic.woff2": rc,
	"../assets/fonts/lmroman12-regular.woff2": ic,
	"../assets/fonts/lmroman17-regular.woff2": ac,
	"../assets/fonts/lmroman9-bold.woff2": oc,
	"../assets/fonts/lmroman9-italic.woff2": sc,
	"../assets/fonts/lmroman9-regular.woff2": cc,
	"../assets/fonts/lmromancaps10-regular.woff2": lc,
	"../assets/fonts/lmromanslant10-regular.woff2": uc,
	"../assets/fonts/lmsans10-bold.woff2": dc,
	"../assets/fonts/lmsans10-regular.woff2": fc,
	"../assets/fonts/termes-bold.woff2": pc,
	"../assets/fonts/termes-bolditalic.woff2": mc,
	"../assets/fonts/termes-italic.woff2": hc,
	"../assets/fonts/termes-regular.woff2": gc,
	"../assets/fonts/termescaps-regular.woff2": _c,
	"../assets/fonts/tie-250.ttf": vc,
	"../assets/fonts/tie-302.ttf": yc,
	"../assets/fonts/tie-326.ttf": bc,
	"../assets/fonts/tie-333.ttf": xc,
	"../assets/fonts/tie-343.ttf": Sc,
	"../assets/fonts/tie-350.ttf": Cc,
	"../assets/fonts/tie-358.ttf": wc,
	"../assets/fonts/tie-367.ttf": Tc,
	"../assets/fonts/tie-375.ttf": Ec,
	"../assets/fonts/tie-378.ttf": Dc,
	"../assets/fonts/tie-383.ttf": Oc,
	"../assets/fonts/tie-394.ttf": kc,
	"../assets/fonts/tie-414.ttf": Ac
})).map(([e, t]) => [e.replace(/^.*\/(.*)\.(woff2|ttf)$/, "$1"), t])), Mc = 72 / 72.27;
function Nc(e, t, n) {
	let r = n * Mc, i = t.nominal * Mc, a = Math.round((e + i) / r) * r - e;
	return a < t.min * Mc && (a += r), Math.round(a * 1e3) / 1e3;
}
// src/render/fit-scale.ts
var Pc = .25;
function Fc(e, t, n) {
	if (e <= 0 || t <= 0) return 1;
	let r = e - 2 * n;
	return Math.min(1, Math.max(Pc, r / t));
}
// src/render/zoom.ts
var Ic = [
	.25,
	.5,
	.75,
	.9,
	1,
	1.1,
	1.25,
	1.5,
	1.75,
	2,
	2.5,
	3,
	4
], Lc = .25, Rc = .005;
function zc(e) {
	return Math.min(4, Math.max(Lc, e));
}
function Bc(e, t, n, r, i = n) {
	if (e === "auto") return Fc(t, n, r);
	if (typeof e == "number") return e;
	let a = e === "text" ? i : n;
	return t <= 0 || a <= 0 ? 1 : zc((t - 2 * r) / a);
}
function Vc(e, t) {
	return t === 1 ? Ic.find((t) => t > e + Rc) ?? 4 : Ic.findLast((t) => t < e - Rc) ?? .25;
}
function Hc(e, t) {
	return zc(e * Math.exp(-Math.min(20, Math.max(-20, t)) / 100));
}
function Uc(e) {
	return !(e.ctrlKey || e.metaKey) || e.altKey ? null : e.key === "+" || e.key === "=" ? "in" : e.key === "-" ? "out" : e.key === "0" ? "reset" : null;
}
function Wc(e) {
	if (e === "width" || e === "text") return e;
	let t = Number(e);
	return Number.isFinite(t) && t > 0 ? zc(t) : "auto";
}
function Gc(e) {
	return `${Math.round(e * 100)}%`;
}
// src/render/bst-styles.ts
var Kc = /* #__PURE__ */ Object.assign({
	"../assets/bst/ACM-Reference-Format.bst": () => import("./ACM-Reference-Format-BJp1XhE0.js").then((e) => e.default),
	"../assets/bst/IEEEtran.bst": () => import("./IEEEtran-BQsU-rtV.js").then((e) => e.default),
	"../assets/bst/abbrv.bst": () => import("./abbrv-Cyp0de_I.js").then((e) => e.default),
	"../assets/bst/abbrvnat.bst": () => import("./abbrvnat-BV21C1uk.js").then((e) => e.default),
	"../assets/bst/alpha.bst": () => import("./alpha-DT5YQFVZ.js").then((e) => e.default),
	"../assets/bst/apacite.bst": () => import("./apacite-BF0AKuIJ.js").then((e) => e.default),
	"../assets/bst/apsrev4-2.bst": () => import("./apsrev4-2-BGHf4_IM.js").then((e) => e.default),
	"../assets/bst/elsarticle-harv.bst": () => import("./elsarticle-harv-CIHgtPHq.js").then((e) => e.default),
	"../assets/bst/elsarticle-num-names.bst": () => import("./elsarticle-num-names-B4tjlP2D.js").then((e) => e.default),
	"../assets/bst/elsarticle-num.bst": () => import("./elsarticle-num-BgovtOsw.js").then((e) => e.default),
	"../assets/bst/plain.bst": () => import("./plain-Bb-kwD85.js").then((e) => e.default),
	"../assets/bst/plainnat.bst": () => import("./plainnat-Ds3HAQ37.js").then((e) => e.default),
	"../assets/bst/splncs04.bst": () => import("./splncs04-xO8MZO9A.js").then((e) => e.default),
	"../assets/bst/unsrt.bst": () => import("./unsrt-CyamgtDB.js").then((e) => e.default),
	"../assets/bst/unsrtnat.bst": () => import("./unsrtnat-Dtvzul-O.js").then((e) => e.default)
}), qc = null;
function Jc() {
	return qc ??= Promise.all(Object.entries(Kc).map(async ([e, t]) => [e.replace(/^.*\/|\.bst$/g, ""), await t()])).then(Object.fromEntries), qc;
}
// src/render/lst-languages.ts
var Yc = null;
function Xc() {
	return Yc ??= import("./languages-C8YI8il3.js").then((e) => e.LANGUAGES), Yc;
}
function Zc(e) {
	return /\\(?:begin\{lstlisting\}|lstinline|lstset)/.test(e);
}
// src/accessible/math-text.ts
var Qc = {
	"^": "hat",
	ˆ: "hat",
	"~": "tilde",
	"˜": "tilde",
	"¯": "bar",
	"‾": "bar",
	"̅": "bar",
	"̂": "hat",
	"̃": "tilde",
	"⃗": "vector",
	"→": "vector",
	"˙": "dot",
	"¨": "double dot"
}, $c = (e) => [...e].length <= 1 || /^[\p{L}\p{N}.]+$/u.test(e), Y = (e) => $c(e) ? e : `(${e})`, el = (e) => e.filter(Boolean).join(" ").replace(/([([{|⟨]) /g, "$1").replace(/ ([)\]}⟩,;.!′″])/g, "$1"), tl = (e) => e.normalize("NFKC");
function nl(e) {
	if (typeof e == "string") return tl(e);
	let t = e.children.map(nl), [n = "", r = "", i = ""] = t;
	switch (e.tag) {
		case "mspace": return "";
		case "mi":
		case "mn":
		case "mo":
		case "mtext": return t.join("").replace(/[\u2061-\u2064\u200b]/g, "");
		case "mfrac": return e.attrs.linethickness?.startsWith("0") ? `${Y(n)} over ${Y(r)}` : `${Y(n)}/${Y(r)}`;
		case "msqrt": return `√${Y(el(t))}`;
		case "mroot": return `root ${r} of ${Y(n)}`;
		case "msup": return /^[′″‴]+$/.test(r) ? n + r : `${Y(n)}^${Y(r)}`;
		case "msub": return `${Y(n)}_${Y(r)}`;
		case "msubsup": return `${Y(n)}_${Y(r)}^${Y(i)}`;
		case "munder": return `${n} over ${Y(r)}`.replace(/^(\P{L}|lim|max|min|sup|inf) over /u, "$1_");
		case "mover": return Qc[r] ? `${Y(n)} ${Qc[r]}` : `${Y(n)}^${Y(r)}`;
		case "munderover": return `${n}_${Y(r)}^${Y(i)}`;
		case "mtr": return t.filter(Boolean).join(", ");
		case "mtable": return t.join("; ");
		default: return el(t);
	}
}
var rl = (e) => nl(e).replace(/\s+/g, " ").trim(), il = (e) => k(e) === null, al = (e) => (e.attrs.class ?? "").split(" ").filter(Boolean), ol = (e, t) => al(e).includes(t), sl = (e) => e.children.filter(il), cl = (e) => k(e) ?? e.children.map(cl).join(""), ll = [
	"toprule",
	"midrule",
	"bottomrule",
	"hline"
], ul = (e) => e.tag === "tr" ? al(e).length > 0 : ol(e, "vrule") || ol(e, "vgap"), dl = 3;
function fl(e) {
	let t = 0;
	for (let [n, r] of e.entries()) if (!ul(r)) t++;
	else if (t && ll.some((e) => ol(r, e))) return e.slice(n + 1).some((e) => !ul(e)) && t <= dl ? t : 0;
	return 0;
}
var pl = (e) => sl(e).flatMap((e) => sl(e)), X = (e, t) => ({
	...e,
	attrs: {
		...e.attrs,
		...t
	}
});
function ml(e) {
	let t = fl(pl(e)), n = 0, r = (e) => {
		if (ul(e)) return X(e, { "aria-hidden": "true" });
		let r = n++ < t;
		return {
			...e,
			children: sl(e).map((e) => ul(e) ? X(e, { "aria-hidden": "true" }) : bl(r && cl(e).trim() ? X(e, { role: "columnheader" }) : e))
		};
	};
	return {
		...X(e, { role: "table" }),
		children: sl(e).map((e) => ({
			...e,
			children: sl(e).map(r)
		}))
	};
}
var hl = {
	title: "1",
	"els-title": "1",
	"abstract-title": "2",
	"els-abstract-title": "2"
}, gl = (e) => sl(e).map((e) => yl({
	...e,
	children: e.children.filter((e) => !il(e) || !ol(e, "lst-num"))
}).trimEnd()).join("\n"), _l = .6, vl = .45, yl = (e) => {
	let t = k(e);
	if (t !== null) return t;
	let n = "";
	for (let t of e.children) {
		if (!il(t) || !ol(t, "lst-sp")) {
			n += yl(t);
			continue;
		}
		let e = t.attrs.style ?? "", r = Number(/(?:^|; )width: ([\d.]+)em/.exec(e)?.[1] ?? 0);
		n += " ".repeat(n.endsWith(" ") ? Math.round(r / vl) : Math.max(1, Math.round(r / _l)));
	}
	return n;
};
function bl(e) {
	if (!il(e)) return e;
	if (e.tag === "math") return X(e, { "data-label": rl(e) });
	if (e.tag === "table") return ml(e);
	if (e.tag === "img") return X(e, {
		alt: e.attrs["data-alt"] ?? e.attrs.alt,
		"data-name": e.attrs.alt
	});
	let t = {
		...e,
		children: e.children.map((e) => bl(e))
	}, n = al(t), r = n.map((e) => hl[e]).find(Boolean);
	return r ? X(t, {
		role: "heading",
		"aria-level": r
	}) : n.includes("placeholder") ? X(t, {
		role: "img",
		"aria-label": e.attrs["data-alt"] ?? cl(e)
	}) : n.includes("caption") ? X(t, { role: "paragraph" }) : n.includes("toc") ? X(t, { role: "list" }) : n.some((e) => /^toc-(sub)*section$/.test(e)) ? X(t, { role: "listitem" }) : n.includes("toc-leaders") ? X(t, { "aria-hidden": "true" }) : n.includes("footnotes") ? X(t, {
		role: "doc-endnotes",
		"aria-label": "Footnotes"
	}) : n.includes("lst-code") ? X(t, { "data-label": gl(e) }) : n.includes("lstinline") ? X(t, { "data-label": yl(e) }) : t;
}
// src/render/preview-frame.ts
var xl = "/*\n * The LaTeX look. Loaded ONLY inside the preview iframe (never app chrome).\n * Every length comes from custom properties generated from article.cls /\n * size1x.clo by src/render/document-css.ts; nothing here is a magic number\n * except TeX constants noted inline.\n *\n * Vertical spacing model (TeX's rule: the distance between consecutive\n * baselines is the next line's \\baselineskip plus any skip in between):\n *   - Text blocks get margin-top = skip + b and margin-bottom = −b, where b is\n *     the part of the line box below its baseline. When margins collapse\n *     (positive + negative = their sum) this yields baseline-to-baseline =\n *     \\baselineskip(next) + skip, exactly as in TeX.\n *   - Containers are flow-root, so a container ends at its last baseline.\n *   - --before is an element's own skip; --prev-after is set on the element\n *     that follows a heading/list/etc. Like \\addvspace, the larger one wins.\n */\n\n/* ------------------------------------------------------------ page (screen) */\n\nhtml {\n  background: #e5e7eb;\n  /* The page is laid out at full size and scaled down visually. */\n  overflow-x: hidden;\n}\n\n/* A zoom the reader chose can be wider than the pane. */\n@media screen {\n  html[data-zoomed] {\n    overflow-x: auto;\n  }\n}\n\nbody {\n  margin: 0;\n  padding: 24px 0;\n}\n\n.latex-page {\n  box-sizing: border-box;\n  width: var(--paper-width);\n  min-height: var(--paper-height);\n  /*\n   * Zoom (fit to pane by default): PreviewFrame sets --preview-zoom and --page-height. The\n   * page keeps its full-size layout (so line breaks match the PDF) and is\n   * scaled with a transform; the margins centre it and give back the height.\n   */\n  transform: scale(var(--preview-zoom, 1));\n  transform-origin: top left;\n  margin: 0 0 calc((var(--preview-zoom, 1) - 1) * var(--page-height, 0px))\n    max(0px, calc((100% - var(--paper-width) * var(--preview-zoom, 1)) / 2));\n  padding: var(--text-top)\n    calc(var(--paper-width) - var(--text-left) - var(--text-width))\n    var(--text-top) var(--text-left);\n  background: #fff;\n  color: #000;\n  box-shadow: 0 1px 4px rgb(0 0 0 / 0.2);\n}\n\n/* ------------------------------------------------------------ document */\n\n.latex-document {\n  display: flow-root;\n  /*\n   * Table rules, dot leaders and frames are drawn as backgrounds, which a\n   * print dialog leaves out unless \"Background graphics\" is ticked.\n   */\n  print-color-adjust: exact;\n  margin-top: var(--first-line-offset);\n  font-family: var(--rm-family), 'LM Roman 10', serif;\n  font-size: var(--fs);\n  line-height: var(--lh);\n  text-align: justify;\n  hyphens: auto;\n  /* English’s \\lefthyphenmin and \\righthyphenmin. */\n  hyphenate-limit-chars: auto 2 3;\n  /*\n   * Not text-wrap: pretty: it avoids one-word last lines, which TeX happily\n   * produces, and so moves line breaks away from pdflatex's.\n   */\n  text-wrap: wrap;\n  font-kerning: normal;\n  font-variant-ligatures: common-ligatures;\n  font-synthesis: none;\n  -webkit-font-smoothing: antialiased;\n}\n\n/* Reset the inherited spacing knobs on every element (lowest specificity). */\n:where(.latex-document *) {\n  --before: 0pt;\n  --prev-after: 0pt;\n}\n\n/*\n * TeX discards glue at the top of a page: a document that starts with\n * \\section has no space above it (the first baseline is still \\topskip down).\n */\n.latex-document > :first-child {\n  --before: 0pt;\n}\n\n/*\n * The first box's baseline sits \\topskip below the top, whatever its size\n * (when its height fits in \\topskip, as a \\section's does): remove the\n * difference between the heading's line height and the body's. Where its\n * capitals would touch the top of the page's text (10pt and 12pt documents),\n * the browser's rounding puts them over it, and printing clips them there:\n * --clearance is the pixel that takes.\n */\n.latex-document > :is(h2, h3, h4, h5) {\n  --clearance: max(\n    0px,\n    0.694 * var(--bfs) + 1px - var(--first-line-offset) - var(--lh)\n  );\n}\n\n.latex-document > :is(h2, h3, h4):first-child {\n  margin-top: calc(var(--lh) - var(--blh) + var(--b) + var(--clearance));\n}\n\n/* Text blocks: one rule implements the baseline model. */\n:where(\n  .latex-document p,\n  .latex-document h2,\n  .latex-document h3,\n  .latex-document h4,\n  .latex-document pre,\n  .latex-document .title,\n  .latex-document .authors,\n  .latex-document .date,\n  .latex-document .math-display,\n  .latex-document .abstract-title,\n  .latex-document .caption,\n  .latex-document .alg-line,\n  .latex-document .els-title,\n  .latex-document .els-authors,\n  .latex-document .fm-line\n) {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  /* Below-baseline part of a line box with the 80.6/19.4 metric overrides. */\n  --b: calc((var(--blh) + var(--bfs)) / 2 - 0.806 * var(--bfs));\n  margin: calc(max(var(--before), var(--prev-after)) + var(--b)) 0\n    calc(-1 * var(--b));\n  font-size: var(--bfs);\n  line-height: var(--blh);\n}\n\n/* Containers. */\n:where(\n  .latex-document header,\n  .latex-document ul,\n  .latex-document ol,\n  .latex-document li,\n  .latex-document blockquote,\n  .latex-document .center,\n  .latex-document .flushleft,\n  .latex-document .flushright,\n  .latex-document .abstract,\n  .latex-document .abstract-body,\n  .latex-document .unknown-environment,\n  .latex-document .float,\n  .latex-document .tabular,\n  .latex-document .lstlisting,\n  .latex-document .els-frontmatter,\n  .latex-document .lst-code,\n  .latex-document .algorithmic,\n  .latex-document section\n) {\n  display: flow-root;\n  margin: max(var(--before), var(--prev-after)) 0 0;\n  padding: 0;\n}\n\n/* ------------------------------------------------------------ paragraphs */\n\n.latex-document p {\n  text-indent: var(--parindent);\n  /*\n   * TeX can shrink interword glue (cmr: 3.33pt minus 1.11pt at 10pt); CSS\n   * justification can only stretch. Starting justified text from half of\n   * TeX's shrink lets lines hold what TeX would fit. Exact Knuth–Plass line\n   * breaking is a roadmap item.\n   */\n  word-spacing: -0.0555em;\n  orphans: 2;\n  widows: 2;\n}\n\n.latex-document p.noindent,\n.latex-document p.runin {\n  text-indent: 0;\n}\n\n.latex-document p.runin {\n  --before: var(--subsection-before);\n}\n\n.latex-document .runin-heading {\n  font-weight: bold;\n  margin-right: 1em;\n}\n\n/* ------------------------------------------------------------ title */\n\n.latex-document header.maketitle {\n  text-align: center;\n  hyphens: manual;\n}\n\n.latex-document .title {\n  --bfs: var(--fs-LARGE);\n  --blh: var(--lh-LARGE);\n  --before: var(--title-before);\n  font-family: 'LM Roman 17', 'LM Roman 12', serif;\n}\n\n.latex-document .authors {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n  --before: var(--author-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n/* \\begin{tabular}[t]{c} per author, \\hskip 1em between them. */\n.latex-document .author {\n  display: inline-table;\n  padding: 0 6pt; /* \\tabcolsep */\n}\n\n.latex-document .author + .author {\n  margin-left: 1em;\n}\n\n/*\n * {\\large \\@date} ends before \\par, so the line uses the normal\n * \\baselineskip; but \\lineskip (1pt) when it doesn't fit under the author's\n * tabular, whose strut is 0.3\\baselineskip deep (10pt and 12pt documents).\n */\n.latex-document .date {\n  --bfs: var(--fs-large);\n  --blh: max(\n    var(--lh),\n    0.3 * var(--lh-large) + 0.694 * var(--fs-large) + var(--lineskip)\n  );\n  --before: var(--date-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n.latex-document header.maketitle + * {\n  --prev-after: var(--title-after);\n}\n\n/* ------------------------------------------------------------ headings */\n\n.latex-document h2,\n.latex-document h3,\n.latex-document h4 {\n  font-weight: bold;\n  text-align: left;\n  hyphens: manual;\n  break-after: avoid;\n  break-inside: avoid;\n}\n\n.latex-document h2 {\n  --bfs: var(--fs-Large);\n  --blh: var(--lh-Large);\n  --before: var(--section-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n.latex-document h3 {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n  --before: var(--subsection-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n.latex-document h4 {\n  --before: var(--subsection-before);\n}\n\n/* \\@seccntformat: number then \\quad (cmbx quad = 1.125em at 12pt design). */\n.latex-document .secnum {\n  margin-right: 1.125em;\n}\n\n.latex-document h4 .secnum {\n  margin-right: 1.15em;\n}\n\n.latex-document h2 + * {\n  --prev-after: var(--section-after);\n}\n\n.latex-document :is(h3, h4) + * {\n  --prev-after: var(--subsection-after);\n}\n\n/*\n * A heading right after another has no space of its own: \\@startsection\n * skips \\addvspace while \\if@nobreak. In every class, hence !important.\n */\n.latex-document :is(h2, h3, h4) + :is(h2, h3, h4, p.runin) {\n  --before: 0pt !important;\n}\n\n/* ------------------------------------------------------------ lists */\n\n.latex-document :is(ul, ol) {\n  --lm: var(--leftmargin-1);\n  --before: var(--topsep);\n  list-style: none;\n  padding-left: var(--lm);\n}\n\n.latex-document\n  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre).vmode {\n  --before: calc(var(--topsep) + var(--partopsep));\n}\n\n.latex-document :is(ul, ol) :is(ul, ol) {\n  --lm: var(--leftmargin-2);\n}\n\n.latex-document :is(ul, ol) :is(ul, ol) :is(ul, ol) {\n  --lm: var(--leftmargin-3);\n}\n\n.latex-document :is(ul, ol) :is(ul, ol) :is(ul, ol) :is(ul, ol) {\n  --lm: var(--leftmargin-4);\n}\n\n.latex-document li + li {\n  --before: calc(var(--itemsep) + var(--parsep));\n}\n\n.latex-document li > p {\n  text-indent: 0;\n}\n\n.latex-document li > p + p {\n  --before: var(--parsep);\n}\n\n/* Label in a box of \\labelwidth, \\labelsep before the text, right-aligned. */\n/*\n * The label is an \\hbox: latex.ltx's \\@item sets it in \\labelwidth when it\n * fits and at its own width when it doesn't, so a wide label (plainnat's\n * \"[Brown and Ulgiati(2004)]\" without natbib) never wraps and pushes the\n * text along instead of overlapping it.\n */\n.latex-document .item-label {\n  display: inline-block;\n  box-sizing: border-box;\n  min-width: calc(var(--lm) - var(--labelsep));\n  white-space: nowrap;\n  margin-left: calc(-1 * var(--lm));\n  margin-right: var(--labelsep);\n  text-align: right;\n  text-indent: 0;\n}\n\n/* \\labelitemii is \\bfseries\\textendash. */\n.latex-document ul.itemize ul.itemize > li > p > .item-label {\n  font-weight: bold;\n}\n\n/* description: \\labelwidth 0, label in bold starting \\labelsep in. */\n.latex-document ul.description > li > p > .item-label {\n  min-width: 0;\n  margin-left: calc(-1 * var(--lm) + var(--labelsep));\n  text-align: left;\n  font-weight: bold;\n}\n\n/* After a list-like environment: \\topsep (+\\partopsep), \\addvspace-style. */\n.latex-document\n  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre)\n  + * {\n  --prev-after: var(--topsep);\n}\n\n.latex-document\n  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre).vmode\n  + * {\n  --prev-after: calc(var(--topsep) + var(--partopsep));\n}\n\n/* ------------------------------------------------------------ environments */\n\n.latex-document :is(.center, .flushleft, .flushright) {\n  --before: var(--topsep);\n}\n\n.latex-document :is(.center, .flushleft, .flushright) p {\n  text-indent: 0;\n}\n\n/* Unjustified lines use natural interword spacing, as in TeX. */\n.latex-document\n  :is(.center, .flushleft, .flushright, .centering, .raggedright, .raggedleft)\n  p {\n  word-spacing: normal;\n}\n\n.latex-document .center,\n.latex-document .centering {\n  text-align: center;\n}\n\n.latex-document .flushleft,\n.latex-document .raggedright {\n  text-align: left;\n}\n\n.latex-document .flushright,\n.latex-document .raggedleft {\n  text-align: right;\n}\n\n.latex-document blockquote {\n  --before: var(--topsep);\n  margin-left: var(--leftmargin-1);\n  margin-right: var(--leftmargin-1);\n}\n\n.latex-document blockquote.quote p {\n  text-indent: 0;\n}\n\n.latex-document blockquote p + p {\n  --before: var(--parsep);\n}\n\n/* quotation: \\listparindent 1.5em, \\parsep 0. */\n.latex-document blockquote.quotation p {\n  text-indent: 1.5em;\n}\n\n.latex-document blockquote.quotation p + p {\n  --before: 0pt;\n}\n\n.latex-document .abstract {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  font-size: var(--fs);\n}\n\n.latex-document .abstract-title {\n  font-weight: bold;\n  text-align: center;\n}\n\n.latex-document .abstract-body {\n  margin-left: var(--leftmargin-1);\n  margin-right: var(--leftmargin-1);\n}\n\n.latex-document .abstract-body p {\n  text-indent: 1.5em;\n}\n\n.latex-document pre.verbatim {\n  --before: var(--topsep);\n  font-family: 'LM Mono 10', monospace;\n  white-space: pre;\n  text-align: left;\n}\n\n.latex-document .pagebreak {\n  break-after: page;\n}\n\n/* TeX drops the penalty at the top of a page: no blank page. */\n.latex-document .pagebreak:first-child,\n.latex-document .pagebreak + .pagebreak {\n  break-after: auto;\n}\n\n/* Nor does it keep a heading's space there: see the first heading, above. */\n@media print {\n  .latex-document > .pagebreak + :is(h2, h3, h4) {\n    margin-top: calc(\n      var(--lh) - var(--blh) + var(--b) + var(--clearance) +\n        var(--first-line-offset)\n    );\n  }\n}\n\n/* ------------------------------------------------------------ two columns */\n\n/*\n * \\columnsep apart. Printed, the columns fill one after the other, page by\n * page. On screen a row of columns is as tall as a page's, and the next\n * page's row comes below it, so the text reads as it does on paper.\n */\n.latex-document.twocolumn {\n  columns: 2;\n  column-gap: var(--columnsep);\n  column-fill: auto;\n}\n\n@media screen {\n  .latex-document.twocolumn {\n    column-height: var(--text-height);\n    column-wrap: wrap;\n    row-gap: calc(2 * var(--lh));\n  }\n\n  /* Browsers without column-wrap: one column, as wide as each is on paper. */\n  @supports not (column-wrap: wrap) {\n    .latex-document.twocolumn {\n      columns: auto;\n    }\n\n    .latex-document.twocolumn > :not(.maketitle, .wide) {\n      max-width: var(--columnwidth);\n    }\n  }\n}\n\n.latex-document.twocolumn > :is(.maketitle, .titlepage, .wide) {\n  column-span: all;\n}\n\n.latex-document .columnbreak {\n  break-after: column;\n}\n\n/* \\twocolumn[\\@maketitle]: a box as wide as the page, then the columns. */\n.latex-document.twocolumn > header.maketitle {\n  --title-before: calc(2 * var(--fs));\n  padding-bottom: var(--title-after);\n}\n\n/* The skip below what is as wide as the page is above both columns. */\n.latex-document.twocolumn > .wide {\n  padding-bottom: var(--intextsep);\n}\n\n/* A column starts as a page does: no skip, and a baseline at \\topskip. */\n.latex-document.twocolumn\n  > :is(\n    :first-child:not(header),\n    :is(header.maketitle, .wide, .columnbreak, .pagebreak) + *\n  ) {\n  --before: 0pt;\n  --prev-after: 0pt;\n  margin-top: calc(var(--topskip) - var(--lh));\n}\n\n.latex-document.twocolumn\n  > :is(p, h2, h3, h4):is(\n    :first-child,\n    :is(header.maketitle, .wide, .columnbreak, .pagebreak) + *\n  ) {\n  --clearance: max(0px, 0.694 * var(--bfs) + 1px - var(--topskip));\n  margin-top: calc(var(--topskip) - var(--blh) + var(--b) + var(--clearance));\n}\n\n/* ------------------------------------------------------------ fonts */\n\n.latex-document em {\n  font-style: italic;\n}\n\n.latex-document :is(em, .it, .sl) em {\n  font-style: normal;\n}\n\n.latex-document .bf {\n  font-weight: bold;\n}\n\n.latex-document .md {\n  font-weight: normal;\n}\n\n.latex-document .it {\n  font-style: italic;\n}\n\n.latex-document .up {\n  font-style: normal;\n}\n\n.latex-document .sl {\n  font-family: 'LM Roman Slanted 10', serif;\n}\n\n.latex-document .sc {\n  font-family: 'LM Roman Caps 10', serif;\n}\n\n.latex-document .sf {\n  font-family: 'LM Sans 10', sans-serif;\n}\n\n.latex-document .rm {\n  font-family: var(--rm-family), serif;\n}\n\n.latex-document :is(.tt, code.verb) {\n  font-family: 'LM Mono 10', monospace;\n  hyphens: none;\n}\n\n.latex-document .normalfont {\n  font-family: var(--rm-family), serif;\n  font-weight: normal;\n  font-style: normal;\n}\n\n.latex-document .size-tiny {\n  --fs: var(--fs-tiny);\n  --lh: var(--lh-tiny);\n  font-size: var(--fs);\n}\n.latex-document .size-scriptsize {\n  --fs: var(--fs-scriptsize);\n  --lh: var(--lh-scriptsize);\n  font-size: var(--fs);\n}\n.latex-document .size-footnotesize {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  font-size: var(--fs);\n}\n.latex-document .size-small {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  font-size: var(--fs);\n}\n.latex-document .size-normalsize {\n  --fs: var(--fs-normalsize);\n  --lh: var(--lh-normalsize);\n  font-size: var(--fs);\n}\n.latex-document .size-large {\n  --fs: var(--fs-large);\n  --lh: var(--lh-large);\n  font-size: var(--fs);\n}\n.latex-document .size-Large {\n  --fs: var(--fs-Large);\n  --lh: var(--lh-Large);\n  font-size: var(--fs);\n}\n.latex-document .size-LARGE {\n  --fs: var(--fs-LARGE);\n  --lh: var(--lh-LARGE);\n  font-size: var(--fs);\n}\n.latex-document .size-huge {\n  --fs: var(--fs-huge);\n  --lh: var(--lh-huge);\n  font-size: var(--fs);\n}\n.latex-document .size-Huge {\n  --fs: var(--fs-Huge);\n  --lh: var(--lh-Huge);\n  font-size: var(--fs);\n}\n\n/* ------------------------------------------------------------ logos & marks */\n\n.latex-document :is(.logo-tex, .logo-latex) {\n  white-space: nowrap;\n}\n\n/* L\\kern-.36em{\\sbox A}\\kern-.15em T\\kern-.1667em\\lower.5ex E\\kern-.125em X */\n.latex-document :is(.logo-a, .logo-e) {\n  /* Shifted visually without enlarging the line box (TeX boxes don't). */\n  line-height: 0;\n}\n\n.latex-document .logo-a {\n  font-size: 0.7em;\n  vertical-align: 0.22em;\n  margin-left: -0.36em;\n  margin-right: -0.15em;\n}\n\n.latex-document .logo-e {\n  vertical-align: -0.5ex;\n  margin-left: -0.1667em;\n  margin-right: -0.125em;\n}\n\n.latex-document .unresolved {\n  font-weight: bold;\n}\n\n.latex-document .footnote-mark {\n  font-size: 0.7em;\n  vertical-align: 0.5em;\n  line-height: 0;\n}\n\n/* ------------------------------------------------------------ footnotes */\n\n/* Collected at the end of the document until on-screen pagination exists. */\n.latex-document section.footnotes {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  --before: var(--footnotesep);\n  font-size: var(--fs);\n  /* \\footnotesize is under 12pt in every class size: TeX sets it in the\n     10pt design (cmr10), even in a 12pt document. */\n  font-family: 'LM Roman 10', serif;\n}\n\n/* \\footnoterule: a 0.4pt rule, 0.4\\columnwidth wide. */\n.latex-document section.footnotes::before {\n  content: '';\n  display: block;\n  width: 40%;\n  border-top: 0.4pt solid currentColor;\n  margin-bottom: 2.6pt;\n}\n\n.latex-document section.footnotes p {\n  text-indent: 0;\n}\n\n/* \\@makefntext: mark right-aligned in a 1.8em box. */\n.latex-document section.footnotes .footnote-mark {\n  display: inline-block;\n  width: 1.8em;\n  text-align: right;\n  vertical-align: baseline;\n  position: relative;\n  top: -0.5em;\n}\n\n/* ------------------------------------------------------------ math */\n\n/* MathML Core with Latin Modern Math (its OpenType MATH table drives the\n   layout); \\text{…} is set in the text font, as in LaTeX. */\n.latex-document math {\n  font-family: 'Latin Modern Math', math;\n}\n\n.latex-document mtext {\n  font-family: var(--rm-family), 'LM Roman 10', serif;\n}\n\n/*\n * Displays (equation, align, gather, \\[ \\]): \\abovedisplayskip before,\n * \\belowdisplayskip after (size1x.clo). A grid: one column per & cell so\n * columns line up across rows, between two flexible columns that centre\n * the whole display; the number sits at the right margin on its row's\n * baseline (amsmath's \\@eqnnum).\n */\n.latex-document .math-display {\n  --before: var(--displayskip);\n  display: grid;\n  grid-template-columns: 1fr repeat(var(--cells), auto) 1fr;\n  text-indent: 0;\n  text-align: left;\n}\n\n.latex-document .math-display + * {\n  --prev-after: var(--displayskip);\n}\n\n.latex-document .math-display.cols-1 {\n  --cells: 1;\n}\n.latex-document .math-display.cols-2 {\n  --cells: 2;\n}\n.latex-document .math-display.cols-3 {\n  --cells: 3;\n}\n.latex-document .math-display.cols-4 {\n  --cells: 4;\n}\n.latex-document .math-display.cols-5 {\n  --cells: 5;\n}\n.latex-document .math-display.cols-6 {\n  --cells: 6;\n}\n.latex-document .math-display.cols-7 {\n  --cells: 7;\n}\n.latex-document .math-display.cols-8 {\n  --cells: 8;\n}\n\n.latex-document .math-row {\n  grid-column: 1 / -1;\n  display: grid;\n  grid-template-columns: subgrid;\n  align-items: baseline;\n}\n\n/* amsmath separates rows by \\jot (3pt, latex.ltx) on top of \\baselineskip. */\n.latex-document .math-row + .math-row {\n  margin-top: var(--jot);\n}\n\n.latex-document .math-cell.c1 {\n  grid-column: 2;\n}\n.latex-document .math-cell.c2 {\n  grid-column: 3;\n}\n.latex-document .math-cell.c3 {\n  grid-column: 4;\n}\n.latex-document .math-cell.c4 {\n  grid-column: 5;\n}\n.latex-document .math-cell.c5 {\n  grid-column: 6;\n}\n.latex-document .math-cell.c6 {\n  grid-column: 7;\n}\n.latex-document .math-cell.c7 {\n  grid-column: 8;\n}\n.latex-document .math-cell.c8 {\n  grid-column: 9;\n}\n\n/* align pairs: right-aligned before each &, left-aligned after it. */\n.latex-document .math-cell:is(.c1, .c3, .c5, .c7) {\n  justify-self: end;\n}\n\n.latex-document .math-cell:is(.c2, .c4, .c6, .c8) {\n  justify-self: start;\n}\n\n/* One cell per row (equation, gather, \\[ \\]): centred. */\n.latex-document .math-display.cols-1 .math-cell {\n  justify-self: center;\n}\n\n/* multline: first line left, last line right, the rest centred. */\n.latex-document .math-display.multline .math-cell.first {\n  grid-column: 1 / -1;\n  justify-self: start;\n}\n\n.latex-document .math-display.multline .math-cell.last {\n  grid-column: 1 / -1;\n  justify-self: end;\n}\n\n.latex-document .eqno {\n  grid-column: -2;\n  justify-self: end;\n}\n\n/*\n * TeX puts \\bigopspacing5 (ξ13 = 0.1em in cmex10) above an upper limit and\n * below a lower one (TeXbook, Appendix G, rule 13a); MathML Core has no such\n * constant. Only in displays: inline, limits become scripts.\n */\n.latex-document .math-display :is(munderover, mover).limits {\n  padding-top: 0.1em;\n}\n\n.latex-document .math-display :is(munderover, munder).limits {\n  padding-bottom: 0.1em;\n}\n\n/* \\eqref and other upright text inside italic contexts. */\n.latex-document .up {\n  font-style: normal;\n}\n\n/* ------------------------------------------------------------ floats */\n\n/*\n * figure and table are shown where they are written (no floating; ADR 0012),\n * with \\intextsep above and below, as for [h] placement. LaTeX adds the\n * float box in its output routine, where no interline glue goes before it:\n * its top is the previous line's depth (a descender, 0.194em in cmr) +\n * \\intextsep below that baseline (the line's own -b margin takes b back),\n * as pdflatex measures (31.7pt to a caption baseline at 11pt). After it,\n * \\intextsep, then \\baselineskip from the depth of the line *before* the\n * float: LaTeX places in-text floats in its output routine, which leaves\n * the main list's \\prevdepth unchanged (latex.ltx, \\@addtocurcol).\n */\n.latex-document .float {\n  --before: calc(var(--intextsep) + 0.194em);\n}\n\n.latex-document .float + * {\n  --prev-after: calc(var(--intextsep) - 0.194em);\n}\n\n/*\n * A float ending in a caption ends, in CSS, at the caption's baseline (its\n * -b margin), but TeX's float box includes the caption's depth (a\n * descender, 0.194em; \\@endfloatbox ends with \\vskip\\z@skip), which cancels\n * the \\prevdepth term above: the gap is \\intextsep.\n */\n.latex-document\n  .float:not(.H):is(\n    :has(> .caption:last-child),\n    :has(> .centering:last-child > .caption:last-child)\n  )\n  + * {\n  --prev-after: var(--intextsep);\n}\n\n/*\n * After it comes \\vskip-\\parskip (\\@addtocurcol), a skip of nothing, so\n * \\addvspace doesn't see \\intextsep: what goes before a heading or a theorem\n * is added to it.\n */\n.latex-document .float:not(.H) + :is(h2, h3, h4, h5, p.runin, .theorem) {\n  --prev-after: calc(var(--intextsep) - 0.194 * var(--fs) + var(--before));\n}\n\n.latex-document\n  .float:not(.H):is(\n    :has(> .caption:last-child),\n    :has(> .centering:last-child > .caption:last-child)\n  )\n  + :is(h2, h3, h4, h5, p.runin, .theorem) {\n  --prev-after: calc(var(--intextsep) + var(--before));\n}\n\n/*\n * float.sty's [H] puts the box in the main list where it is written\n * (\\float@endH: \\vskip\\intextsep \\box \\vskip\\intextsep). The box is\n * taller than \\baselineskip, so \\lineskip goes before it, after the\n * previous line's depth; after it \\prevdepth is 0 (the box ends with\n * \\vskip\\z@), so the next baseline is \\intextsep + \\baselineskip below.\n * Measured with \\showlists against fixtures/algorithm-basic (ADR 0016).\n */\n.latex-document .float.H {\n  --before: calc(var(--intextsep) + 0.194em + var(--lineskip));\n}\n\n.latex-document .float.H + * {\n  --prev-after: var(--intextsep);\n}\n\n/* Float bodies are parboxes: \\@parboxrestore sets \\parindent to 0. */\n.latex-document .float p {\n  text-indent: 0;\n}\n\n/* ------------------------------------------------------------ figures */\n\n/*\n * graphicx: an image is a box standing on the baseline, with no depth.\n * A float's vbox starts with its first line, without interline glue, so\n * an image that opens a float has its top at the float's top. (A line box\n * starts at its tallest content, the image, so margin 0 does that.)\n */\n.latex-document img.graphic {\n  vertical-align: baseline;\n}\n\n.latex-document\n  :is(.float, .float > .centering)\n  > p:first-child:has(> :is(img.graphic, .graphic-box, .placeholder)) {\n  --before: calc(-1 * var(--b));\n  --prev-after: calc(-1 * var(--b));\n}\n\n/* A quarter-turned image: the box is the turned size; TeX turns anticlockwise. */\n.latex-document .graphic-box {\n  display: inline-block;\n  position: relative;\n  vertical-align: baseline;\n}\n\n.latex-document .graphic-box > img {\n  position: absolute;\n  left: 50%;\n  top: 50%;\n  translate: -50% -50%;\n}\n\n.latex-document .rot-90 > img {\n  rotate: -90deg;\n}\n\n.latex-document .rot-180 > img {\n  rotate: 180deg;\n}\n\n.latex-document .rot-270 > img {\n  rotate: 90deg;\n}\n\n/*\n * A missing image, a PDF figure, or graphicx's draft mode: a 0.4pt frame\n * (\\fboxrule) of the image's size with its name, standing on the baseline\n * (overflow: hidden puts an inline-block's baseline at its bottom).\n */\n.latex-document .graphic.placeholder {\n  display: inline-block;\n  box-sizing: border-box;\n  overflow: hidden;\n  vertical-align: baseline;\n  border: 0.4pt solid currentColor;\n  align-content: center;\n  text-align: center;\n  text-indent: 0;\n  font-family: 'LM Mono 10', monospace;\n  font-size: 0.8em;\n  line-height: 1.2;\n  word-break: break-all;\n}\n\n/*\n * \\@makecaption: \\abovecaptionskip, then \"Table 1: text\", centred if it fits\n * on one line, otherwise a justified paragraph. A shrink-to-fit box does\n * exactly that: one line shrinks to its text, more fill the text width.\n */\n.latex-document .caption {\n  --before: var(--abovecaptionskip);\n  /* An hbox at natural spacing when it fits on one line. */\n  word-spacing: normal;\n  display: table;\n  margin-left: auto;\n  margin-right: auto;\n  text-indent: 0;\n  text-align: justify;\n}\n\n/*\n * The space after \"Table 1:\" comes after a colon, whose \\sfcode is 2000\n * (\\nonfrenchspacing), so TeX adds the font's extra space (fontdimen7,\n * 0.111em in Latin Modern) to the interword space.\n */\n.latex-document .caption-label {\n  margin-right: 0.111em;\n}\n\n/*\n * The first box of a float's vbox gets no interline glue: the caption's\n * baseline is \\abovecaptionskip + its line's height (an ascender, 0.694em\n * in cmr) below the float's top.\n */\n.latex-document :is(.float, .float > .centering) > .caption:first-child {\n  --before: calc(var(--abovecaptionskip) + 0.694em - var(--blh));\n}\n\n/* ------------------------------------------------------------ tabular */\n\n/*\n * tabular is a box: no strut around it, centred by \\centering like text.\n * Cells: \\tabcolsep each side; every row holds \\@arstrut (0.7/0.3 of\n * \\baselineskip above/below the baseline), done with an inline-block strut\n * and zero line-height text, so row baselines land where TeX puts them.\n * Rules are rows or columns of exact thickness (CSS borders under 1px round\n * up to a device pixel).\n */\n.latex-document .tabular {\n  /*\n   * A tall box after a line: the line's depth (a descender, 0.194em in cmr)\n   * + \\lineskip (1pt) below its baseline; the line's -b margin takes b back.\n   */\n  --before: calc(1pt + 0.194em);\n  line-height: 0;\n  text-indent: 0;\n}\n\n.latex-document .tabular table {\n  display: inline-table;\n  vertical-align: top;\n  border-collapse: collapse;\n  border-spacing: 0;\n}\n\n.latex-document .tabular td {\n  padding: 0 var(--tabcolsep);\n  line-height: 0;\n  vertical-align: baseline;\n  white-space: nowrap;\n}\n\n.latex-document .tabular tr:not([class]) > td::before {\n  content: '';\n  display: inline-block;\n  height: var(--lh);\n  vertical-align: calc(-0.3 * var(--lh));\n}\n\n.latex-document .tabular td.l {\n  text-align: left;\n}\n\n.latex-document .tabular td.c {\n  text-align: center;\n}\n\n.latex-document .tabular td.r {\n  text-align: right;\n}\n\n/* p{…}: a paragraph of the given width. */\n.latex-document .tabular td.p {\n  white-space: normal;\n  text-align: justify;\n  line-height: var(--lh);\n  vertical-align: top;\n}\n\n.latex-document .tabular td.p::before {\n  display: none;\n}\n\n.latex-document .tabular td.nopad-l {\n  padding-left: 0;\n}\n\n.latex-document .tabular td.nopad-r {\n  padding-right: 0;\n}\n\n.latex-document .tabular td.sep {\n  padding: 0;\n}\n\n.latex-document .tabular td.vrule {\n  width: var(--arrayrulewidth);\n  min-width: var(--arrayrulewidth);\n  padding: 0;\n  background: currentColor;\n}\n\n.latex-document .tabular td.vgap {\n  width: var(--doublerulesep);\n  padding: 0;\n}\n\n.latex-document .tabular tr[class] > td {\n  padding: 0;\n}\n\n.latex-document .tabular tr.hline > td,\n.latex-document .tabular tr.cline > td {\n  height: var(--arrayrulewidth);\n}\n\n.latex-document .tabular tr.hline > td,\n.latex-document .tabular tr.cline > td.rule {\n  background: currentColor;\n}\n\n.latex-document .tabular tr.hgap > td {\n  height: var(--doublerulesep);\n}\n\n/* booktabs: \\abovetopsep (0), \\heavyrulewidth .08em, \\belowrulesep .65ex. */\n.latex-document .tabular tr.toprule > td {\n  height: calc(0.08em + 0.65ex);\n  background: linear-gradient(currentColor, currentColor) left top / 100% 0.08em\n    no-repeat;\n}\n\n/* \\aboverulesep .4ex, \\lightrulewidth .05em, \\belowrulesep .65ex. */\n.latex-document .tabular tr.midrule > td {\n  height: calc(0.4ex + 0.05em + 0.65ex);\n  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%\n    0.05em no-repeat;\n}\n\n/* \\aboverulesep .4ex, \\heavyrulewidth .08em, \\belowbottomsep 0. */\n.latex-document .tabular tr.bottomrule > td {\n  height: calc(0.4ex + 0.08em);\n  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%\n    0.08em no-repeat;\n}\n\n/* \\cmidrule: .4ex, \\cmidrulewidth .03em, .65ex; trims of \\cmidrulekern .5em. */\n.latex-document .tabular tr.cmidrule > td {\n  height: calc(0.4ex + 0.03em + 0.65ex);\n}\n\n.latex-document .tabular tr.cmidrule > td.rule {\n  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%\n    0.03em no-repeat;\n}\n\n.latex-document .tabular tr.cmidrule > td.rule.trim-l {\n  background-position-x: 0.5em;\n  background-size: calc(100% - 0.5em) 0.03em;\n}\n\n.latex-document .tabular tr.cmidrule > td.rule.trim-r {\n  background-size: calc(100% - 0.5em) 0.03em;\n}\n\n.latex-document .tabular tr.cmidrule > td.rule.trim-l.trim-r {\n  background-size: calc(100% - 1em) 0.03em;\n}\n\n/* ------------------------------------------------------------ contents */\n\n/*\n * \\tableofcontents (article.cls): \\l@section is bold with a 1.5em number\n * box and \\addvspace{1em} before; \\l@subsection is \\@dottedtocline{2}\n * {1.5em}{2.3em}, \\l@subsubsection {3}{3.8em}{3.2em}. Page numbers sit\n * in a \\@pnumwidth (1.55em) box at the right.\n */\n.latex-document .toc p {\n  display: flex;\n  align-items: baseline;\n  text-indent: 0;\n  text-align: left;\n}\n\n.latex-document .toc-section {\n  --before: var(--em-normal);\n  font-weight: bold;\n}\n\n.latex-document .toc-num {\n  flex: none;\n  width: 1.5em;\n}\n\n.latex-document .toc-subsection {\n  padding-left: 1.5em;\n}\n\n.latex-document .toc-subsection .toc-num {\n  width: 2.3em;\n}\n\n.latex-document .toc-subsubsection {\n  padding-left: 3.8em;\n}\n\n.latex-document .toc-subsubsection .toc-num {\n  width: 3.2em;\n}\n\n/*\n * \\@dottedtocline's leaders: boxes of a dot (0.278em, 0.106em of it ink)\n * with 4.5mu (0.25em) on each side, lined up from line to line.\n */\n.latex-document .toc-leaders {\n  flex: 1;\n  align-self: baseline;\n  height: 0.106em;\n  margin-left: 0.3em;\n  background: radial-gradient(circle, currentColor 0.05em, transparent 0.06em)\n    right bottom / 0.778em 0.106em repeat-x;\n}\n\n.latex-document .toc-page {\n  flex: none;\n  width: 1.55em;\n  margin-left: auto;\n  text-align: right;\n}\n\n/* ------------------------------------------------------------ print */\n\n@media print {\n  html,\n  body {\n    background: none;\n    padding: 0;\n  }\n\n  /* @page supplies the margins; the page box is exactly the text block. */\n  .latex-page {\n    width: var(--text-width);\n    min-height: 0;\n    margin: 0;\n    padding: 0;\n    box-shadow: none;\n    transform: none;\n  }\n}\n\n/* ------------------------------------------------------------ revisions */\n\n/*\n * A marked-up copy (ADR 0044), printed as journals ask for it: latexdiff's\n * blue underlined additions and red struck deletions. Both differ without\n * colour too.\n */\n.latex-document :is(.rev-ins, .rev-ins :is(td, .lst-u, .lst-f)) {\n  color: rgb(0 0 200);\n  text-decoration: underline 0.5pt;\n}\n\n.latex-document :is(.rev-del, .rev-del :is(td, .lst-u, .lst-f)) {\n  color: rgb(190 0 0);\n  text-decoration: line-through 0.5pt;\n}\n\n/* Decorations skip formulas and figures: draw theirs. */\n.latex-document .rev-ins math,\n.latex-document .rev-del math {\n  print-color-adjust: exact;\n  background: linear-gradient(currentcolor, currentcolor) no-repeat 0 100% /\n    100% 0.5pt;\n}\n\n.latex-document .rev-del math {\n  background-position: 0 50%;\n}\n\n.latex-document .rev-ins img,\n.latex-document .rev-del img {\n  outline: 1pt solid rgb(0 0 200);\n}\n\n.latex-document .rev-del img {\n  outline-color: rgb(190 0 0);\n  opacity: 0.5;\n}\n\n/* ------------------------------------------------------------ bibliography */\n\n/*\n * thebibliography is a list after \\section*{\\refname}. natbib sets\n * \\itemsep = \\bibsep (= \\@listi's \\itemsep + \\parsep) and \\parsep = 0, so\n * the gap between entries is the ordinary li + li rule. Classic article\n * keeps \\@listi's values: the same sum.\n */\n.latex-document ul.thebibliography > li > p {\n  text-indent: 0;\n}\n\n/* Author–year (natbib): \\leftmargin = \\bibhang = 1em, \\itemindent = -1em. */\n.latex-document ul.thebibliography.authoryear {\n  --lm: 1em;\n}\n\n.latex-document ul.thebibliography.authoryear > li > p {\n  text-indent: -1em;\n}\n\n/*\n * Numbered: \\labelwidth = width of \\@biblabel{#1} = \"[#1]\",\n * \\leftmargin = \\labelwidth + \\labelsep. In Latin Modern every digit is\n * 1ch wide and each bracket 0.556ch (LM Roman 10: 278/500; 12: 272/490).\n */\n.latex-document ul.thebibliography[class*='labels-'] {\n  --lm: calc(var(--label-chars) * 1ch + 1.111ch + var(--labelsep));\n}\n.latex-document ul.thebibliography.labels-1 {\n  --label-chars: 1;\n}\n.latex-document ul.thebibliography.labels-2 {\n  --label-chars: 2;\n}\n.latex-document ul.thebibliography.labels-3 {\n  --label-chars: 3;\n}\n.latex-document ul.thebibliography.labels-4 {\n  --label-chars: 4;\n}\n.latex-document ul.thebibliography.labels-5 {\n  --label-chars: 5;\n}\n.latex-document ul.thebibliography.labels-6 {\n  --label-chars: 6;\n}\n\n/* natbib's \\newblock: \\hskip .11em on top of the interword space. */\n.latex-document .newblock {\n  margin-left: 0.11em;\n}\n\n/* ------------------------------------------------------------ listings */\n\n/*\n * listings (listings.sty, lstmisc.sty). \\lst@aboveskip and \\lst@belowskip\n * are \\medskipamount; a caption adds \\abovecaptionskip and\n * \\belowcaptionskip, both \\smallskipamount in listings. Lines follow each\n * other at \\baselineskip, like any paragraph.\n */\n.latex-document .lstlisting > .lst-code:first-child > .lst-line:first-child {\n  --before: var(--medskip);\n}\n\n.latex-document .lstlisting > .lst-caption:first-child {\n  --before: calc(var(--medskip) + var(--smallskip));\n}\n\n.latex-document .lst-caption + .lst-code > .lst-line:first-child,\n.latex-document .lst-code + .lst-caption {\n  --before: var(--smallskip);\n}\n\n.latex-document .lstlisting + * {\n  --prev-after: var(--medskip);\n}\n\n.latex-document .lstlisting:has(> .lst-caption.below) + * {\n  --prev-after: calc(var(--medskip) + var(--smallskip));\n}\n\n/* Each line is an \\hbox: no indent, spaces as written, never broken. */\n.latex-document .lst-line {\n  position: relative;\n  text-indent: 0;\n  text-align: left;\n  white-space: pre;\n  word-spacing: normal;\n  hyphens: none;\n}\n\n/*\n * Fixed columns: a unit of n characters is a box n × basewidth wide; the\n * renderer places each character inside it as \\lst@FillFixed's \\hss\n * would (inline widths and margins, from the CM metrics).\n */\n.latex-document .lst-u {\n  display: inline-block;\n  font-kerning: none;\n  font-variant-ligatures: none;\n}\n\n.latex-document .lst-sp {\n  display: inline-block;\n}\n\n/*\n * A visible space (showstringspaces): pdfTeX prints \\char32. In cmtt that\n * is ␣ (drawn here: LM Mono's subset has no U+2423); in cmr it is the short\n * \"suppress\" stroke.\n */\n.latex-document .lst-vs {\n  display: inline-block;\n  width: 0.2778em;\n  height: 0.04em;\n  vertical-align: 0.22em;\n  background: currentColor;\n  rotate: -20deg;\n}\n\n.latex-document .tt .lst-vs,\n.latex-document .lst-vs:is(.tt *) {\n  box-sizing: border-box;\n  width: 0.4em;\n  height: 0.22em;\n  margin: 0 0.0625em;\n  vertical-align: -0.1em;\n  background: none;\n  rotate: none;\n  border: 0.045em solid currentColor;\n  border-top: 0;\n}\n\n/*\n * Line numbers: \\llap{\\normalfont numberstyle{n}\\kern numbersep} at the\n * line's start (numbers=left), or after \\linewidth + numbersep (right).\n * A zero-width box whose content hangs out; line-height 0 so a smaller\n * numberstyle never grows the line.\n */\n.latex-document .lst-num {\n  display: inline-flex;\n  width: 0;\n  justify-content: flex-end;\n  margin: 0 var(--lst-numbersep) 0 calc(-1 * var(--lst-numbersep));\n  line-height: 0;\n  vertical-align: baseline;\n  font-family: var(--rm-family), serif;\n  font-weight: normal;\n  font-style: normal;\n  white-space: nowrap;\n}\n\n.latex-document .lst-num.right {\n  justify-content: flex-start;\n  margin: 0;\n  left: calc(100% + var(--lst-numbersep));\n  position: relative;\n}\n\n/*\n * Framed listings, measured against pdflatex (fixtures/listings-basic):\n * the first baseline is \\lineskip + framerule + framesep + 0.7 \\baselineskip\n * below \\lst@aboveskip; after the frame, the next baseline is \\lst@belowskip\n * + its \\baselineskip below the last line's strut depth (0.3 \\baselineskip),\n * the frame's own rule and sep not counting.\n */\n.latex-document\n  .lstlisting\n  > .lst-code[class*='frame-']:first-child\n  > .lst-line:first-child {\n  --before: calc(\n    var(--medskip) + 1pt + var(--lst-framerule) + var(--lst-framesep) - 0.3 *\n      var(--blh)\n  );\n}\n\n.latex-document .lst-code[class*='frame-'] {\n  padding-bottom: calc(0.3 * var(--lh));\n}\n\n/*\n * Frames: listings draws the side rules per line, each over the line's\n * strut box (0.7/0.3 \\baselineskip around the baseline), with framesep\n * and framerule outside \\linewidth; the top and bottom rules close the\n * box framesep beyond the first and last lines. Rules are gradients of\n * exact thickness (borders under 1px round up).\n */\n.latex-document .lst-code[class*='frame-'] > .lst-line::before {\n  --out: calc(var(--lst-framesep) + var(--lst-framerule));\n  content: '';\n  position: absolute;\n  top: calc(0.3 * var(--blh) - var(--b));\n  height: var(--blh);\n  left: calc(-1 * var(--out));\n  right: calc(-1 * var(--out));\n  pointer-events: none;\n}\n\n.latex-document .lst-code.frame-single > .lst-line::before,\n.latex-document .lst-code.frame-leftline > .lst-line::before {\n  background: linear-gradient(currentColor, currentColor) left /\n    var(--lst-framerule) 100% no-repeat;\n}\n\n.latex-document .lst-code.frame-single > .lst-line::before {\n  background:\n    linear-gradient(currentColor, currentColor) left / var(--lst-framerule) 100%\n      no-repeat,\n    linear-gradient(currentColor, currentColor) right / var(--lst-framerule)\n      100% no-repeat;\n}\n\n.latex-document\n  .lst-code:is(.frame-single, .frame-lines, .frame-topline)\n  > .lst-line:first-child::before {\n  top: calc(0.3 * var(--blh) - var(--b) - var(--out));\n  height: calc(var(--blh) + var(--out));\n  border-top: 0 solid;\n  box-shadow: inset 0 var(--lst-framerule) currentColor;\n}\n\n.latex-document\n  .lst-code:is(.frame-single, .frame-lines, .frame-bottomline)\n  > .lst-line:last-child::before {\n  height: calc(var(--blh) + var(--out));\n  box-shadow: inset 0 calc(-1 * var(--lst-framerule)) currentColor;\n}\n\n.latex-document\n  .lst-code:is(.frame-single, .frame-lines)\n  > .lst-line:only-child::before {\n  height: calc(var(--blh) + 2 * var(--out));\n  box-shadow:\n    inset 0 var(--lst-framerule) currentColor,\n    inset 0 calc(-1 * var(--lst-framerule)) currentColor;\n}\n\n/* ------------------------------------------------------------ algorithms */\n\n/*\n * algorithmic (algorithmicx.sty) is a list (ADR 0016): \\itemsep, \\parsep\n * and \\partopsep 0, \\topsep 0.2em, \\labelsep 0.5em, \\labelwidth 1.2em\n * when numbered ([n], n > 0) and 0.5em when not, \\leftmargin =\n * \\labelwidth + \\labelsep; \\algorithmicindent 1.5em per level. Each line\n * is an \\item: its label hangs in the margin; \\hskip\\ALG@tlm indents the\n * text by its depth (only the first line, should it wrap).\n */\n.latex-document .algorithmic {\n  --alg-labelwidth: 0.5em;\n  --before: 0.2em;\n}\n\n.latex-document .algorithmic.numbered {\n  --alg-labelwidth: 1.2em;\n}\n\n.latex-document .algorithmic + * {\n  --prev-after: 0.2em;\n}\n\n.latex-document .alg-line {\n  --alg-leftmargin: calc(var(--alg-labelwidth) + 0.5em);\n  padding-left: var(--alg-leftmargin);\n  text-indent: 0;\n  /* Items set at natural spacing; ragged when it wraps (\\parfillskip). */\n  word-spacing: normal;\n  hyphens: manual;\n}\n\n.latex-document .alg-text {\n  margin-left: calc(var(--alg-depth, 0) * 1.5em);\n}\n\n/*\n * \\alglinenumber: \\footnotesize n:, right-aligned in \\labelwidth, then\n * \\labelsep. A zero-net-width box (line-height 0, so the smaller size\n * never moves the line).\n */\n.latex-document .alg-num {\n  display: inline-flex;\n  justify-content: flex-end;\n  width: var(--alg-labelwidth);\n  margin: 0 0.5em 0 calc(-1 * var(--alg-leftmargin));\n  line-height: 0;\n  vertical-align: baseline;\n  white-space: nowrap;\n}\n\n/*\n * \\Require/\\Ensure: \\item[\\textbf{Require:}], wider than \\labelwidth, so\n * it starts at the line's start and the text follows after \\labelsep.\n */\n.latex-document .alg-label {\n  /* Its TeX width is set inline (src/render/extent.ts textWidth). */\n  display: inline-block;\n  white-space: nowrap;\n  margin: 0 0.5em 0 calc(-1 * var(--alg-leftmargin));\n}\n\n/* \\algorithmiccomment: \\hfill\\(\\triangleright\\) text, flush right. */\n.latex-document .alg-comment {\n  float: right;\n}\n\n/*\n * cmmi10's \\triangleright is a small open triangle: 0.5em wide, from\n * 0.035em to 0.465em (tftopl). Latin Modern Math has none that small: its\n * U+25B7 spans −0.178em to 0.678em, 0.858em wide (U+25B9, unicode-math's\n * \\smalltriangleright, is not in the font). Half size, raised 0.124em and\n * widened to 0.5em matches cmmi's box.\n */\n.latex-document .alg-comment > math:first-child {\n  font-size: 50%;\n  vertical-align: 0.248em;\n  margin-right: 0.142em;\n}\n\n/*\n * The algorithm float (algorithm.sty, float.sty \\fs@ruled):\n *   \\hrule height.8pt \\kern2pt, the caption, \\kern2pt\\hrule\\kern2pt,\n *   the body, \\kern2pt\\hrule.\n * After a rule \\prevdepth is −1000pt, so no interline glue: the caption's\n * and the first line's baselines sit their own height below (--cap-h,\n * --alg-h, from the glyphs; src/render/extent.ts), and each rule sits its\n * line's depth (--cap-d, --alg-d) below. The body is a minipage\n * (\\@setminipage): no \\topsep above its list, \\topsep below it.\n */\n.latex-document .float.algorithm {\n  /* Rules of exact thickness: a border would be rounded to device pixels. */\n  background: linear-gradient(currentColor, currentColor) top / 100%\n    var(--ruled-top) no-repeat;\n  padding-top: calc(var(--ruled-top) + var(--ruled-kern));\n}\n\n/*\n * The caption's baseline sits its height below the kern. Negative skips\n * must set --prev-after too: the margin takes the larger of the two.\n */\n.latex-document .float.algorithm > .alg-caption:first-child {\n  --before: calc(var(--cap-h) - var(--blh));\n  --prev-after: var(--before);\n  display: block;\n  margin-left: 0;\n  margin-right: 0;\n}\n\n/*\n * \\floatc@ruled: {\\bfseries Algorithm n} text: no colon, no extra space;\n * the label in a box of its TeX width.\n */\n.latex-document .alg-caption .caption-label {\n  display: inline-block;\n  white-space: nowrap;\n  margin-right: 0;\n}\n\n.latex-document .float.algorithm > .algorithmic {\n  --before: 0pt;\n  background: linear-gradient(currentColor, currentColor) bottom / 100%\n    var(--hrule) no-repeat;\n  padding-bottom: calc(var(--alg-d) + 0.2em + var(--ruled-kern) + var(--hrule));\n}\n\n/* \\@fs@mid after the caption: \\kern2pt \\hrule \\kern2pt. */\n.latex-document .float.algorithm > .alg-caption + .algorithmic {\n  --before: calc(var(--cap-d) + var(--ruled-kern));\n}\n\n/* [H] with no caption still has it (\\@floatcapt is \\vbox{}, not void). */\n.latex-document .float.algorithm.H.nocaption > .algorithmic {\n  --before: var(--ruled-kern);\n}\n\n.latex-document .float.algorithm > .alg-caption + .algorithmic,\n.latex-document .float.algorithm.H.nocaption > .algorithmic {\n  background:\n    linear-gradient(currentColor, currentColor) top / 100% var(--hrule)\n      no-repeat,\n    linear-gradient(currentColor, currentColor) bottom / 100% var(--hrule)\n      no-repeat;\n  padding-top: calc(var(--hrule) + var(--ruled-kern));\n}\n\n.latex-document .float.algorithm > .algorithmic > .alg-line:first-child {\n  --before: calc(var(--alg-h) - var(--blh));\n  --prev-after: var(--before);\n}\n\n/* ------------------------------------------------------------ elsarticle */\n\n/*\n * elsarticle.cls (ADR 0018), preprint mode. Every skip below is the class's\n * own, checked against fixtures/elsarticle-basic.\n *\n * Title block (\\pprintMaketitle, in a center environment): \\Large title,\n * \\vskip18pt, \\normalsize authors, \\vskip10pt, \\footnotesize\\itshape\n * addresses, \\vskip36pt, \\hrule, \\vskip12pt, the abstract and keyword boxes\n * each followed by \\vskip10pt, \\hrule, \\vskip12pt. A rule leaves no\n * interline glue, and the unboxed abstract and keywords bring none either,\n * so those skips run from the previous line's depth (a descender, 0.194em)\n * to the next line's height (an ascender, 0.694em).\n */\n.latex-document .els-frontmatter {\n  text-align: center;\n  hyphens: manual;\n}\n\n.latex-document .els-title {\n  --bfs: var(--fs-Large);\n  --blh: var(--lh-Large);\n  word-spacing: normal;\n  font-family: 'LM Roman 17', 'LM Roman 12', serif;\n}\n\n.latex-document .els-authors {\n  --before: 18pt;\n  word-spacing: normal;\n}\n\n.latex-document .els-authors .author {\n  display: inline;\n  padding: 0;\n}\n\n.latex-document .els-authors .author + .author {\n  margin-left: 0;\n}\n\n/*\n * \\textsuperscript: math's superscript, in \\sf@size (8pt for 12pt text,\n * 7pt for 10pt), raised by cmsy's sup1 (\\fontdimen13, 0.413 of the size).\n */\n.latex-document .els-frontmatter sup {\n  font-size: calc(var(--sf-ratio, 0.7) * var(--fs));\n  vertical-align: calc(0.4129 * var(--fs));\n  line-height: 0;\n}\n\n.latex-document .els-authors sup {\n  --sf-ratio: calc(var(--fs-scriptsize) / var(--fs));\n}\n\n.latex-document .els-addresses {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  font-style: italic;\n  /* cmti10: the 10pt design, whatever the document size. */\n  font-family: 'LM Roman 10', serif;\n  /*\n   * Unhinted, unsnapped glyph advances: the CI browser otherwise rounds each\n   * advance to a whole pixel, which moves these long centred lines by up to\n   * 1.5pt (measured; with it the pinned image matches the host).\n   */\n  text-rendering: geometricPrecision;\n}\n\n.latex-document .els-addresses > p:first-child {\n  --before: 10pt;\n}\n\n.latex-document .els-addresses > p {\n  text-indent: 0;\n  text-align: center;\n  /* Centred lines keep their natural spaces (no justification shrink). */\n  word-spacing: normal;\n}\n\n.latex-document .els-rule {\n  box-sizing: border-box;\n  height: 0.4pt;\n  margin: calc(10pt + 0.194em) 0 0;\n  border: 0;\n  background: currentColor;\n}\n\n.latex-document .els-addresses + .els-rule {\n  margin-top: calc(36pt + 0.194 * var(--fs-footnotesize));\n}\n\n.latex-document .els-rule + * > .els-abstract-title:first-child,\n.latex-document .els-rule + .els-keywords {\n  --before: calc(12pt + 0.694em - var(--blh));\n}\n\n.latex-document .els-abstract {\n  display: flow-root;\n  text-align: justify;\n}\n\n.latex-document .els-abstract-title {\n  font-weight: bold;\n  text-align: left;\n  text-indent: 0;\n}\n\n/* \"Abstract\" \\par\\medskip, then the text. */\n.latex-document .els-abstract-title + p {\n  --before: var(--medskip);\n}\n\n.latex-document .els-abstract + .els-keywords {\n  --before: calc(10pt + 0.194em + 0.694em - var(--blh));\n}\n\n/* Keywords are \\raggedright. */\n.latex-document .els-keywords {\n  text-align: left;\n  text-indent: 0;\n  word-spacing: normal;\n}\n\n/* The title opens the page: its baseline is \\topskip down, like a heading's. */\n.latex-document > .els-frontmatter:first-child > .els-title:first-child {\n  margin-top: calc(var(--lh) - var(--blh) + var(--b));\n}\n\n/* After the title block: \\hrule\\vskip12pt, then \\section's 18pt replaces\n   the 12pt (\\addvspace), counted from the rule. */\n.latex-document .els-frontmatter + * {\n  --prev-after: 0pt;\n}\n\n.latex-document.elsarticle .els-frontmatter + h2 {\n  --before: calc(18pt + 0.694em - var(--blh));\n}\n\n/*\n * Headings (elsarticle.cls \\section …): the normal size, bold sections and\n * italic subsections, the number followed by a dot and \\hskip 0.5em (in the\n * heading font's quad). Skips 18pt/9pt, 12pt/3pt, 12pt/1pt.\n */\n.latex-document.elsarticle h2,\n.latex-document.elsarticle h3,\n.latex-document.elsarticle h4 {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  font-family: var(--rm-family), serif;\n}\n\n.latex-document.elsarticle h2 {\n  --before: 18pt;\n}\n\n.latex-document.elsarticle :is(h3, h4) {\n  --before: 12pt;\n  font-weight: normal;\n  font-style: italic;\n}\n\n.latex-document.elsarticle h2 .secnum {\n  margin-right: calc(0.5em * var(--quad-bf));\n}\n\n.latex-document.elsarticle :is(h3, h4) .secnum {\n  margin-right: calc(0.5em * var(--quad-it));\n}\n\n.latex-document.elsarticle h2 + * {\n  --prev-after: 9pt;\n}\n\n.latex-document.elsarticle h3 + * {\n  --prev-after: 3pt;\n}\n\n.latex-document.elsarticle h4 + * {\n  --prev-after: 1pt;\n}\n\n.latex-document .els-email {\n  text-indent: 0;\n}\n\n/* ------------------------------------------------------------ theorems */\n\n/*\n * latex.ltx \\@begintheorem: a \\trivlist whose label is the heading, with\n * \\labelsep before the text.\n */\n.latex-document .theorem {\n  --before: calc(var(--topsep) + var(--partopsep));\n  display: flow-root;\n  margin-top: max(var(--before), var(--prev-after));\n}\n\n.latex-document .theorem + * {\n  --prev-after: calc(var(--topsep) + var(--partopsep));\n}\n\n.latex-document .theorem > p:first-child {\n  text-indent: 0;\n}\n\n.latex-document .theorem-head {\n  margin-right: var(--labelsep);\n}\n\n.latex-document .theorem-head.bf {\n  font-weight: bold;\n}\n\n.latex-document .theorem-head.it {\n  font-style: italic;\n}\n\n/*\n * amsthm.sty sets \\@topsep itself, to \\topsep without \\partopsep, or half\n * of it for remarks. A proof is a plain \\trivlist with a \\topsep of 6pt.\n */\n.latex-document .plain-skip {\n  --before: var(--topsep);\n}\n\n.latex-document .plain-skip + * {\n  --prev-after: var(--topsep);\n}\n\n.latex-document .remark-skip {\n  --before: calc(0.5 * var(--topsep));\n}\n\n.latex-document .remark-skip + * {\n  --prev-after: calc(0.5 * var(--topsep));\n}\n\n.latex-document .proof-skip {\n  --before: calc(6 * var(--pt) + var(--partopsep));\n}\n\n.latex-document .proof-skip + * {\n  --prev-after: calc(6 * var(--pt) + var(--partopsep));\n}\n\n/* The note, and the number, are upright medium (\\thm@notefont, \\@upn). */\n.latex-document .theorem-note.rm {\n  font-weight: normal;\n  font-style: normal;\n}\n\n/* \\qed: at the right margin, on a line of its own if it doesn't fit. */\n.latex-document .qed {\n  float: right;\n  height: 0;\n  font-family: 'Latin Modern Math', math;\n  font-style: normal;\n}\n\n/*\n * report.cls: chapters, and pages of their own for the title and abstract\n * (ADR 0074). Its headings are article's, one level down.\n */\n\n/* ------------------------------------------------------------ own pages */\n\n/* titlepage: no page number (\\thispagestyle{empty}), and 1 on the next. */\n.latex-document .titlepage {\n  page: titlepage;\n  /* A line short of the page, or rounding would start another. */\n  height: calc(var(--text-height) - var(--lh));\n  margin: 0;\n}\n\n/*\n * \\maketitle and the abstract: \\null\\vfil … \\vfil\\null, and \\newpage adds a\n * \\vfil too, so there is twice as much space below as above.\n */\n.latex-document :is(.maketitle, .abstract).titlepage {\n  display: flex;\n  flex-direction: column;\n  box-sizing: border-box;\n  /* The two \\null's: \\topskip, and a line less the one left off. */\n  padding-top: calc(var(--first-line-offset) + var(--lh));\n}\n\n.latex-document .titlepage:first-child {\n  /* The document starts --first-line-offset up. */\n  margin-top: calc(-1 * var(--first-line-offset));\n}\n\n.latex-document :is(.maketitle, .abstract).titlepage::before {\n  flex: 1;\n  content: '';\n}\n\n.latex-document :is(.maketitle, .abstract).titlepage::after {\n  flex: 2;\n  content: '';\n}\n\n/* What \\end{center} leaves. */\n.latex-document .titlepage .date {\n  padding-bottom: calc(var(--topsep) + var(--partopsep));\n}\n\n/* \\vskip 60pt, which \\begin{center}'s \\addvspace doesn't add to. */\n.latex-document .titlepage .title {\n  --before: calc(60 * var(--pt));\n}\n\n.latex-document .titlepage + .pagebreak,\n.latex-document .pagebreak:has(+ .titlepage) {\n  page: titlepage;\n}\n\n/* Each titlepage is number 1, and so is the page after it. */\n@page titlepage {\n  counter-increment: page 0;\n\n  @bottom-center {\n    content: none;\n  }\n}\n\n/* \\vskip 3em and 1.5em, between lines of \\baselineskip. */\n.latex-document .titlepage .authors {\n  --before: calc(3 * var(--em-normal));\n}\n\n.latex-document .titlepage .date {\n  --before: calc(1.5 * var(--em-normal));\n}\n\n/* The abstract: a heading in a center environment, then ordinary text. */\n.latex-document .titlepage .abstract-title {\n  --before: calc(var(--topsep) + var(--partopsep));\n}\n\n.latex-document .titlepage .abstract-body > p:first-child {\n  --prev-after: calc(var(--topsep) + var(--partopsep));\n}\n\n.latex-document .abstract.titlepage {\n  --fs: var(--fs-normalsize);\n  --lh: var(--lh-normalsize);\n  font-size: var(--fs);\n  line-height: var(--lh);\n}\n\n.latex-document .abstract.titlepage .abstract-body {\n  margin-left: 0;\n  margin-right: 0;\n}\n\n.latex-document .abstract.titlepage .abstract-body > p {\n  text-indent: var(--parindent);\n}\n\n.latex-document .abstract.titlepage .abstract-body > p:first-child {\n  text-indent: 0;\n}\n\n/* ------------------------------------------------------------ chapters */\n\n/*\n * \\@makechapterhead: \\vspace*{50pt}, \"Chapter 1\" in \\huge, \\vskip 20pt, the\n * title in \\Huge, \\vskip 40pt. The first line is a \\baselineskip below the\n * space, which starts \\topskip down the page.\n */\n.latex-document.report h2.chapter {\n  --bfs: var(--fs-Huge);\n  --blh: var(--lh-Huge);\n  --less: 0pt;\n  --chapter-before: calc(var(--lh) + 50 * var(--pt) - var(--less));\n  --before: var(--chapter-before);\n}\n\n/* The line below the baseline is less for \\huge than for \\Huge (--b). */\n.latex-document.report h2.chapter:has(.chapter-number) {\n  --less: calc(\n    (var(--lh-Huge) + var(--fs-Huge) - var(--lh-huge) - var(--fs-huge)) / 2 -\n      0.806 * (var(--fs-Huge) - var(--fs-huge))\n  );\n}\n\n.latex-document .chapter-number {\n  display: block;\n  margin-bottom: calc(20 * var(--pt) + var(--less));\n  font-size: var(--fs-huge);\n  line-height: var(--lh-huge);\n}\n\n.latex-document.report h2.chapter + * {\n  --prev-after: calc(40 * var(--pt));\n}\n\n/* \\l@chapter's \\vskip 1em adds to that; \\listoffigures has only the 40pt. */\n.latex-document.report h2.chapter + .toc > p {\n  --prev-after: 0pt;\n}\n\n.latex-document.report h2.chapter + .toc > p:first-child {\n  --prev-after: calc(40 * var(--pt));\n}\n\n.latex-document.report h2.chapter + .toc > .toc-section:first-child {\n  --prev-after: calc(40 * var(--pt) + var(--em-normal));\n}\n\n/* \\@chapter puts \\addvspace{10pt} in the lists of figures and tables. */\n.latex-document .toc-chapter-gap:not(:first-child) {\n  --before: calc(10 * var(--pt));\n}\n\n/* \\vspace* stays at the top of a page, unlike a heading's own skip. */\n.latex-document.report > h2.chapter:first-child {\n  margin-top: calc(var(--chapter-before) + var(--b));\n}\n\n@media print {\n  .latex-document.report > .pagebreak + h2.chapter {\n    margin-top: calc(\n      var(--chapter-before) + var(--b) + var(--first-line-offset)\n    );\n  }\n}\n\n/* ------------------------------------------------------------ headings */\n\n.latex-document.report h3 {\n  --bfs: var(--fs-Large);\n  --blh: var(--lh-Large);\n  --before: var(--section-before);\n}\n\n.latex-document.report h3 + * {\n  --prev-after: var(--section-after);\n}\n\n.latex-document.report h4 {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n  font-family: 'LM Roman 12', serif;\n}\n\n.latex-document.report h4 .secnum {\n  margin-right: 1.125em;\n}\n\n.latex-document.report h5 {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  --before: var(--subsection-before);\n  --b: calc((var(--blh) + var(--bfs)) / 2 - 0.806 * var(--bfs));\n  margin: calc(max(var(--before), var(--prev-after)) + var(--b)) 0\n    calc(-1 * var(--b));\n  font-size: var(--bfs);\n  line-height: var(--blh);\n  text-align: left;\n  break-after: avoid;\n}\n\n.latex-document.report h5 + * {\n  --prev-after: var(--subsection-after);\n}\n\n/*\n * llncs.cls (Springer's Lecture Notes in Computer Science, ADR 0073).\n * Skips are llncs.cls 2.24's, in TeX points (--pt).\n */\n\n/* ------------------------------------------------------------ title page */\n\n/* \\begin{center}: \\topsep at the top of a page is discarded. */\n.latex-document.llncs header.maketitle {\n  text-align: center;\n  word-spacing: normal;\n  /* No glyph rounded to whole pixels: it adds up in long centred lines. */\n  text-rendering: geometricPrecision;\n}\n\n/* {\\Large\\bfseries \\@title \\par}\\vskip .8cm */\n.latex-document .llncs-title {\n  --bfs: var(--fs-Large);\n  --blh: var(--lh-Large);\n  font-weight: bold;\n  font-family: 'LM Roman 12', serif;\n}\n\n/* The page's first line: \\topskip down, whatever its size (base.css). */\n.latex-document.llncs > header.maketitle:first-child > .llncs-title {\n  margin-top: calc(var(--lh) - var(--blh) + var(--b));\n}\n\n/* \\vskip -.65cm {\\large\\bfseries \\@subtitle \\par}\\vskip .8cm */\n.latex-document .llncs-subtitle {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n  --before: 0.15cm;\n  font-weight: bold;\n  font-family: 'LM Roman 12', serif;\n}\n\n.latex-document .llncs-authors {\n  --before: 0.8cm;\n}\n\n.latex-document .llncs-authors .author {\n  display: inline;\n  padding: 0;\n  margin: 0;\n}\n\n/* \\vskip.35cm, then {\\small\\institutename}. */\n.latex-document .llncs-institutes {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  --before: 0.35cm;\n  display: flow-root;\n  margin-top: var(--before);\n  font-size: var(--fs);\n}\n\n.latex-document .llncs-institutes p {\n  text-indent: 0;\n  word-spacing: normal;\n}\n\n/*\n * $^{1}$: cmr7 in the text and cmr6 in \\small, whose digits are 0.569em and\n * 0.611em wide (LM Roman 10's are 0.5em), then \\scriptspace (0.5pt).\n */\n.latex-document.llncs sup:not(.footnote-mark) {\n  margin-right: calc(0.5 * var(--pt));\n  font-size: 0.7em;\n  line-height: 0;\n  letter-spacing: 0.069em;\n  vertical-align: 0.519em;\n}\n\n/* \\enspace: half an em of \\small. */\n.latex-document.llncs sup.inst-number {\n  margin-right: calc(0.5 * var(--fs-small) + 0.5 * var(--pt));\n  font-size: 0.6667em;\n  letter-spacing: 0.111em;\n  vertical-align: 0.62em;\n}\n\n/* ------------------------------------------------------------ small type */\n\n/* \\small is 9pt here, and TeX sets it in cmr9. */\n.latex-document.llncs\n  :is(\n    .llncs-institutes,\n    .abstract,\n    .credits,\n    .float,\n    .footnotes,\n    ul.thebibliography\n  ) {\n  --rm-family: 'LM Roman 9';\n  font-family: var(--rm-family), serif;\n}\n\n/* ------------------------------------------------------------ abstract */\n\n/*\n * A list with \\leftmargin 1cm each side and \\topsep 0.35cm more than usual\n * (8pt, and \\partopsep 2pt), added to what \\end{center} left (10pt).\n */\n.latex-document.llncs .abstract {\n  --before: calc(20 * var(--pt) + 0.35cm);\n  margin-left: 1cm;\n  margin-right: 1cm;\n}\n\n.latex-document.llncs .abstract p {\n  text-indent: 0;\n}\n\n.latex-document .abstract-label {\n  margin-right: 0.5em;\n}\n\n.latex-document.llncs .abstract + * {\n  --prev-after: calc(10 * var(--pt) + 0.35cm);\n}\n\n/* \\addvspace\\baselineskip \\noindent\\keywordname\\enspace */\n.latex-document.llncs .keywords {\n  --before: var(--lh);\n}\n\n.latex-document .keywords > .bf {\n  margin-right: 0.5em;\n}\n\n/* ------------------------------------------------------------ headings */\n\n/* \\section 18pt/12pt in \\large; \\subsection 18pt/8pt in \\normalsize. */\n.latex-document.llncs h2 {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n  --before: calc(18 * var(--pt));\n}\n\n.latex-document.llncs h2 + * {\n  --prev-after: calc(12 * var(--pt));\n}\n\n.latex-document.llncs h3 {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  --before: calc(18 * var(--pt));\n  font-family: var(--rm-family), serif;\n}\n\n.latex-document.llncs h3 + * {\n  --prev-after: calc(8 * var(--pt));\n}\n\n.latex-document.llncs h3 .secnum {\n  margin-right: 1.15em;\n}\n\n/* \\subsubsection 18pt, \\paragraph 12pt; both run in, 0.5em before the text. */\n.latex-document.llncs p.runin:has(> .subsubsection) {\n  --before: calc(18 * var(--pt));\n}\n\n.latex-document.llncs p.runin {\n  --before: calc(12 * var(--pt));\n}\n\n.latex-document.llncs .runin-heading {\n  margin-right: 0.5em;\n}\n\n.latex-document.llncs .runin-heading:is(.paragraph, .subparagraph) {\n  font-weight: normal;\n  font-style: italic;\n}\n\n/* credits: \\small, with \\subsubsection 12pt and \\paragraph 8pt before. */\n.latex-document .credits {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  display: flow-root;\n  font-size: var(--fs);\n}\n\n.latex-document.llncs .credits p.runin {\n  --before: calc(8 * var(--pt));\n}\n\n.latex-document.llncs .credits p.runin:has(> .subsubsection) {\n  --before: calc(12 * var(--pt));\n}\n\n/* ------------------------------------------------------------ lists */\n\n/* \\leftmargini to \\leftmarginiv are 17pt; inner lists have no \\topsep. */\n.latex-document.llncs :is(ul, ol) :is(ul, ol) {\n  --lm: var(--leftmargin-1);\n  --before: 0pt;\n}\n\n.latex-document.llncs ul.itemize > li > p > .item-label {\n  font-weight: bold;\n}\n\n/* ------------------------------------------------------------ floats */\n\n/* \\@floatboxreset: \\small. \\intextsep and \\textfloatsep are 8mm. */\n.latex-document.llncs .float {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  --intextsep: 8mm;\n  --tabcolsep: calc(1.4 * var(--pt));\n  font-size: var(--fs);\n}\n\n.latex-document.llncs {\n  --tabcolsep: calc(1.4 * var(--pt));\n}\n\n.latex-document.llncs .float + * {\n  --intextsep: 8mm;\n}\n\n/* {\\bfseries Table 1.} text; \\frenchspacing, so no extra after the dot. */\n.latex-document.llncs .caption-label {\n  margin-right: 0;\n  font-weight: bold;\n}\n\n/* table: \\abovecaptionskip 0, \\belowcaptionskip 10pt. */\n.latex-document.llncs .float.table {\n  --abovecaptionskip: 0pt;\n}\n\n/* Less than nothing: the caption's own height, from the float's top. */\n.latex-document.llncs .float.table .caption:first-child {\n  --before: calc(0.694em - var(--blh));\n  --prev-after: var(--before);\n}\n\n.latex-document.llncs .float.table .caption + :not(.centering),\n.latex-document.llncs .float.table .caption + .centering > :first-child {\n  --prev-after: calc(10 * var(--pt));\n}\n\n/* A tabular's own space (base.css) comes after the skip. */\n.latex-document.llncs .float.table .caption + .tabular,\n.latex-document.llncs\n  .float.table\n  .caption\n  + .centering\n  > .tabular:first-child {\n  --prev-after: calc(11 * var(--pt) + 0.194em);\n}\n\n/* ------------------------------------------------------------ theorems */\n\n/* \\@spthm: \\topsep 7pt. */\n.latex-document.llncs .theorem {\n  --topsep: calc(7 * var(--pt));\n}\n\n/* ------------------------------------------------------------ references */\n\n.latex-document.llncs ul.thebibliography {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  font-size: var(--fs);\n}\n\n/* \\labelwidth is the width of \"9.\", or \"99.\", and \\labelsep .5em. */\n.latex-document.llncs ul.thebibliography[class*='labels-'] {\n  --lm: calc(var(--label-chars) * 1ch + 0.278em + var(--labelsep));\n}\n\n/*\n * IEEEtran.cls (IEEE's journals and conferences, ADR 0076). Skips are\n * IEEEtran.cls 1.8b's; its 1ex is Times's, 0.45em.\n */\n\n.latex-document.ieee {\n  --ex: calc(0.45 * var(--fs));\n  /* \\intextsep 0.85\\baselineskip */\n  --intextsep: calc(0.85 * var(--lh-normalsize));\n  --abovecaptionskip: calc(0.5 * var(--lh-normalsize));\n  --displayskip: calc(1.5 * var(--ex));\n  /* \\@IEEEinterspaceratioM: .35em between words, where Times has .25. */\n  word-spacing: 0.1em;\n  /* Glyphs at their own widths: Times's, rounded to pixels, add up wide. */\n  text-rendering: geometricPrecision;\n}\n\n/*\n * It shrinks to .23em, and columns this narrow need most of that: Times's\n * own .25em is where justified lines start (0.01 to -0.015em all break the\n * fixtures' lines as pdflatex does).\n */\n.latex-document.ieee p {\n  word-spacing: normal;\n}\n\n.latex-document.ieee\n  :is(.center, .flushleft, .flushright, .centering, .raggedright, .raggedleft)\n  p {\n  word-spacing: 0.1em;\n}\n\n/* Small capitals aren't in the class's list: their .25em stays. */\n.latex-document.ieee :is(.sc, h2, .float.table .caption) {\n  font-family: 'Termes Caps', serif;\n  word-spacing: normal;\n}\n\n.latex-document .uppercase {\n  text-transform: uppercase;\n}\n\n.latex-document .lowercase {\n  text-transform: lowercase;\n}\n\n/* ------------------------------------------------------------ title page */\n\n/*\n * The space under it is PreviewFrame's, measured (\\IEEEquantizevspace). The\n * title itself ends with the depth of its last line, \\sublargesize's .217em,\n * and half a line.\n */\n.latex-document.ieee.twocolumn > header.maketitle {\n  --title-after: calc(2.387 * var(--pt) + 0.5 * var(--lh));\n  margin-bottom: var(--title-gap, var(--lh));\n}\n\n/*\n * \\IEEEtitletopspace (0.5\\baselineskip) and 0.2em over the letters of a\n * line in \\Huge, .683em tall: nothing here is \\topskip or a \\baselineskip.\n */\n.latex-document .ieee-title {\n  --bfs: var(--fs-Huge);\n  --blh: var(--lh-Huge);\n  margin-top: calc(\n    0.5 * var(--lh) + 0.2 * var(--fs) + 0.683 * var(--bfs) - var(--blh) +\n      var(--b)\n  );\n}\n\n/* \\vskip1.0em\\par, then \\sublargesize. */\n.latex-document .ieee-authors {\n  --bfs: calc(11 * var(--pt));\n  --blh: calc(13.4 * var(--pt));\n  --before: var(--fs);\n}\n\n.latex-document.ieee .fm-line {\n  word-spacing: 0.1em;\n}\n\n/*\n * Columns, with an \\hfill before, between and after them. Their lines are\n * rows with a strut 2.6ex (names) or 2.75ex tall, .3 of it depth, and each\n * column ends with an empty row.\n */\n.latex-document.ieee.conference > header.maketitle {\n  --title-after: calc(1.3 * 2.75 * var(--ex) + 0.5 * var(--lh));\n}\n\n.latex-document .ieee-columns {\n  display: flex;\n  justify-content: space-evenly;\n  /* An empty line, \\@IEEEauthorblockconfadjspace (-.25em), and the line. */\n  margin-top: calc(0.75 * var(--fs) + 2 * var(--lh) - 12.87 * var(--pt));\n}\n\n.latex-document .ieee-columns .author {\n  display: block;\n  margin: 0;\n  padding: 0;\n}\n\n.latex-document .ieee-columns p {\n  text-indent: 0;\n  word-spacing: 0.1em;\n}\n\n.latex-document .ieee-name {\n  --bfs: calc(11 * var(--pt));\n  --blh: calc(2.6 * 0.45 * var(--bfs));\n}\n\n.latex-document .ieee-affiliation {\n  --blh: calc(2.75 * var(--ex));\n}\n\n.latex-document .ieee-name + .ieee-affiliation {\n  --before: calc(0.3 * (12.87 * var(--pt) - var(--blh)));\n}\n\n/* ------------------------------------------------------------ abstract */\n\n/* \\small, bold, and run in: \\textit{Abstract}--- */\n.latex-document.ieee .abstract {\n  font-weight: bold;\n}\n\n.latex-document.ieee .abstract p {\n  text-indent: var(--parindent);\n}\n\n.latex-document.ieee .abstract .abstract-label {\n  margin-right: 0;\n}\n\n/* A skip after each, added to what comes next's. */\n.latex-document.ieee .abstract {\n  padding-bottom: calc(1.34 * var(--ex));\n}\n\n.latex-document.ieee.conference .abstract {\n  padding-bottom: 0;\n}\n\n.latex-document.ieee .abstract.keywords {\n  padding-bottom: calc(0.67 * var(--ex));\n}\n\n/*\n * \\IEEEPARstart: a bold letter from the top of this line's capitals (.662em)\n * to 1.1\\baselineskip under its baseline, and two lines indented past it.\n * Termes Bold's capitals are .676em tall.\n */\n.latex-document .dropcap {\n  --drop: calc((0.662 * var(--fs) + 1.1 * var(--lh)) / 0.676);\n  float: left;\n  font-size: var(--drop);\n  line-height: calc(3.2 * var(--lh) + 0.612 * (var(--fs) - var(--drop)));\n  height: calc(2 * var(--lh));\n  margin-right: calc(0.15 * var(--fs));\n  font-weight: bold;\n}\n\n.latex-document.ieee p:has(> .dropcap) {\n  text-indent: 0;\n}\n\n/* ------------------------------------------------------------ headings */\n\n/* \\section 3ex/0.7ex, in small capitals, centred. */\n.latex-document.ieee h2 {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  --before: calc(3 * var(--ex));\n  font-weight: normal;\n  text-align: center;\n}\n\n.latex-document.ieee h3 {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  --before: calc(3.5 * var(--ex));\n  font-family: var(--rm-family), serif;\n  font-weight: normal;\n  font-style: italic;\n}\n\n.latex-document.ieee.conference :is(h2, h3) {\n  --before: calc(1.5 * var(--ex));\n}\n\n.latex-document.ieee :is(h2, h3) + * {\n  --prev-after: calc(0.7 * var(--ex));\n}\n\n.latex-document.ieee .secnum {\n  margin-right: 0.5em;\n}\n\n/* 1) Title: and a) Title:, in the line of the text. */\n.latex-document.ieee p.runin {\n  --before: 0pt;\n  text-indent: 1em;\n}\n\n.latex-document.ieee p.runin:has(> :is(.paragraph, .subparagraph)) {\n  text-indent: 2em;\n}\n\n.latex-document.ieee .runin-heading {\n  margin-right: 0.5em;\n  font-weight: normal;\n  font-style: italic;\n}\n\n/* ------------------------------------------------------------ lists */\n\n/* \\IEEElabelindent 1em, the label's own width, \\IEEElabelsep .6em. */\n.latex-document.ieee :is(ul, ol):not(.thebibliography) {\n  --lm: 2em;\n}\n\n/* ------------------------------------------------------------ floats */\n\n.latex-document.ieee .caption {\n  word-spacing: 0.1em;\n  --bfs: var(--fs-footnotesize);\n  --blh: var(--lh-footnotesize);\n  text-align: left;\n}\n\n/* Fig. 1. and two spaces. */\n.latex-document.ieee .caption-label {\n  margin-right: 0.35em;\n}\n\n.latex-document.ieee.conference .caption {\n  text-align: center;\n}\n\n/* TABLE I, then the title in small capitals on its own line. */\n.latex-document.ieee .float.table .caption {\n  text-align: center;\n}\n\n.latex-document.ieee .float.table .caption-label {\n  display: block;\n  font-family: var(--rm-family), serif;\n  word-spacing: 0.1em;\n  margin-right: 0;\n}\n\n.latex-document.ieee .float.table {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  font-size: var(--fs);\n}\n\n/* Times's descenders are .217em deep (base.css has Latin Modern's). */\n.latex-document.ieee .float:not(.H) {\n  --before: calc(var(--intextsep) + 0.217 * var(--fs-normalsize));\n}\n\n/* \\@IEEEtabletopskipstrut: the caption's first line is \\topskip tall. */\n.latex-document.ieee\n  :is(.float.table, .float.table > .centering)\n  > .caption:first-child {\n  --before: calc(var(--topskip) - var(--blh));\n}\n\n/*\n * After the caption, \\addvspace{0.5\\baselineskip} and \\abovecaptionskip;\n * the table is a box with no line's space above it.\n */\n.latex-document.ieee .float.table .caption + .tabular,\n.latex-document.ieee .float.table .caption + .centering > .tabular:first-child {\n  --prev-after: calc(0.5 * var(--lh) + var(--abovecaptionskip));\n}\n\n/* ------------------------------------------------------------ theorems */\n\n/* \\@begintheorem's list has no skips. */\n.latex-document.ieee .theorem {\n  --topsep: 0pt;\n}\n\n.latex-document.ieee .theorem + * {\n  --prev-after: 0pt;\n}\n\n.latex-document.ieee .theorem > p:first-child {\n  text-indent: 1em;\n}\n\n.latex-document.ieee .theorem:has(.qed) > p:first-child {\n  text-indent: 2em;\n}\n\n/* ------------------------------------------------------------ back matter */\n\n.latex-document.ieee ul.thebibliography {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  /* \\labelsep is article's here. */\n  --labelsep: calc(5 * var(--pt));\n  font-size: var(--fs);\n}\n\n/* \\section*{References}'s skip, and 0.3\\baselineskip. */\n.latex-document.ieee h2 + ul.thebibliography {\n  --prev-after: calc(0.7 * var(--ex) + 0.3 * var(--lh));\n}\n\n/* Digits are .5em wide in Times, and brackets .333em. */\n.latex-document.ieee ul.thebibliography[class*='labels-'] {\n  --lm: calc(var(--label-chars) * 0.5em + 0.666em + var(--labelsep));\n}\n\n.latex-document.ieee section.footnotes {\n  font-family: var(--rm-family), serif;\n}\n\n/* \\let\\footnoterule\\relax */\n.latex-document.ieee section.footnotes::before {\n  border: 0;\n}\n\n.latex-document.ieee section.footnotes p.thanks {\n  text-indent: 1em;\n}\n\n.latex-document .biography {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  --before: calc(2 * var(--lh));\n  display: flow-root;\n  margin-top: var(--before);\n  font-size: var(--fs);\n}\n\n.latex-document .biography > p:first-child {\n  text-indent: 0;\n}\n\n/*\n * acmart.cls (ACM's journals and conferences, ADR 0077). Skips are acmart.cls\n * 2.03's and amsart.cls's, in parts of \\baselineskip. Linux Libertine's\n * descenders are .236em deep, and its ascenders .694em tall, for the boxes\n * TeX sets one under the other without \\baselineskip.\n */\n\n.latex-document.acm {\n  /* \\medskipamount and \\bigskipamount */\n  --medskip: calc(0.35 * var(--lh-normalsize));\n  --bigskip: calc(0.7 * var(--lh-normalsize));\n  --displayskip: var(--medskip);\n  --jot: calc(0.25 * var(--lh-normalsize));\n  --tabcolsep: calc(5 * var(--pt));\n  --abovecaptionskip: calc(12 * var(--pt));\n  --intextsep: calc(12 * var(--pt));\n  /* Glyphs at their own widths, as in ieee.css. */\n  text-rendering: geometricPrecision;\n}\n\n/*\n * A space of .25em shrinks to .167em, and microtype gives the letters 2%\n * more: the space lines are filled from.\n */\n.latex-document.acm p {\n  word-spacing: -0.06em;\n}\n\n.latex-document.acm .sc {\n  font-family: inherit;\n  font-variant-caps: small-caps;\n}\n\n.latex-document.acm .sf {\n  font-family: 'Biolinum', sans-serif;\n}\n\n.latex-document.acm :is(.tt, code.verb, pre) {\n  font-family: 'Inconsolata', monospace;\n}\n\n/* \\urlstyle{rm} */\n.latex-document.acm .url {\n  font-family: inherit;\n}\n\n.latex-document.acm math,\n.latex-document.acm .qed {\n  font-family: 'Libertinus Math', math;\n}\n\n.latex-document.acm a {\n  color: inherit;\n  text-decoration: none;\n}\n\n/* ------------------------------------------------------------ title page */\n\n/* The title's box is as tall as its letters: \\topskip has no part in it. */\n.latex-document .acm-title {\n  --bfs: var(--fs-LARGE);\n  --blh: var(--lh-LARGE);\n  margin-top: calc(\n    0.694 * var(--bfs) - var(--blh) + var(--b) - var(--first-line-offset)\n  );\n  font-family: 'Biolinum', sans-serif;\n  font-weight: bold;\n}\n\n/* A manuscript's page starts higher (printedPage), its \\topskip being 10pt. */\n.latex-document.acm.manuscript .acm-title {\n  margin-top: calc(\n    0.694 * var(--bfs) - var(--blh) + var(--b) + var(--lh) - 10 * var(--pt)\n  );\n}\n\n.latex-document.acm.journal > header.maketitle {\n  text-align: left;\n}\n\n.latex-document.acm header.maketitle {\n  --title-font: var(--fs-LARGE);\n}\n\n.latex-document .acm-subtitle {\n  font-family: 'Biolinum', sans-serif;\n}\n\n/* \\bigskip and \\medskip between two boxes, with no line between them. */\n.latex-document .acm-authors {\n  --above: calc(0.236 * var(--title-font) + var(--bigskip) + var(--medskip));\n  display: flow-root;\n}\n\n.latex-document .acm-authors.level {\n  --above: calc(var(--bigskip) + var(--medskip));\n}\n\n.latex-document .acm-author {\n  --name: var(--fs-large);\n  --bfs: var(--fs-small);\n  --blh: var(--lh-large);\n}\n\n.latex-document .acm-author:first-child {\n  --before: calc(var(--above) + 0.657 * var(--name) - var(--blh));\n}\n\n.latex-document .acm-author .acm-name {\n  font-family: 'Biolinum', sans-serif;\n  font-size: var(--name);\n  line-height: 0;\n}\n\n/* A manuscript's are larger. */\n.latex-document.acm.manuscript .acm-author {\n  --name: var(--fs-Large);\n  --bfs: var(--fs-normalsize);\n  --blh: var(--lh-Large);\n}\n\n/* The skip after the authors, from the depth of their last line. */\n.latex-document.acm.journal > header.maketitle + * {\n  --prev-after: calc(var(--medskip) + 2.5 * var(--pt));\n}\n\n.latex-document.acm.manuscript > header.maketitle + * {\n  --prev-after: calc(var(--medskip) + 3 * var(--pt));\n}\n\n.latex-document.acm.journal .abstract p:first-child {\n  text-indent: 0;\n}\n\n.latex-document.acm.journal .abstract {\n  margin-top: var(--prev-after);\n}\n\n.latex-document.acm :is(.acm-topmatter, .acm-reference, .acm-received) {\n  --bfs: var(--fs-small);\n  --blh: var(--lh-small);\n  text-indent: 0;\n}\n\n.latex-document.acm .acm-topmatter {\n  --before: var(--medskip);\n}\n\n/* The heading after it all has no skip of its own (\\@afterheading). */\n.latex-document.acm .acm-last + * {\n  --before: 0pt !important;\n  --prev-after: var(--bigskip) !important;\n}\n\n.latex-document.acm .acm-received {\n  --before: var(--bigskip);\n}\n\n.latex-document .acm-bullet {\n  word-spacing: normal;\n}\n\n/* newtxmath's arrow is wider. */\n.latex-document .acm-arrow {\n  margin-right: 0.112em;\n  font-family: 'Libertinus Math', math;\n}\n\n/* ------------------------------------------------------- a conference's */\n\n.latex-document.acm.conference .acm-title {\n  --bfs: var(--fs-Huge);\n  --blh: var(--lh-Huge);\n}\n\n.latex-document.acm.conference header.maketitle {\n  --title-font: var(--fs-Huge);\n  text-align: center;\n}\n\n/* Its line is the title's. */\n.latex-document.acm.conference .acm-subtitle {\n  --bfs: var(--fs-LARGE);\n  --blh: var(--lh-Huge);\n}\n\n.latex-document.acm.conference header.maketitle:has(.acm-subtitle) {\n  --title-font: var(--fs-LARGE);\n}\n\n/* Boxes \\author@bx@wd wide, 1pc apart, in rows 1pc apart. */\n.latex-document.acm.conference .acm-authors {\n  --columns: 3;\n  --gap: calc(12 * var(--pt));\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: center;\n  gap: var(--gap);\n  margin-top: var(--above);\n  /* \\leavevmode's \\parindent and \\hspace*{-1em}. */\n  margin-left: calc(var(--parindent) - var(--fs));\n}\n\n.latex-document.acm.conference .groups-1 {\n  --columns: 1;\n}\n\n.latex-document.acm.conference :is(.groups-2, .groups-4) {\n  --columns: 2;\n}\n\n.latex-document .acm-box {\n  width: calc((var(--text-width) - var(--gap)) / var(--columns) - var(--gap));\n}\n\n.latex-document.acm.conference .acm-authors .acm-name {\n  --bfs: var(--fs-LARGE);\n  --blh: var(--lh-LARGE);\n}\n\n.latex-document.acm.conference .acm-authors .acm-name:first-child {\n  --before: calc(0.694 * var(--bfs) - var(--blh));\n  --prev-after: var(--before);\n}\n\n.latex-document .acm-affiliation {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n}\n\n.latex-document.acm.twocolumn > header.maketitle {\n  --title-after: calc(var(--bigskip) + 0.236 * var(--fs-large));\n}\n\n/* ------------------------------------------------------------ headings */\n\n.latex-document.acm h2,\n.latex-document.acm h3 {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  --before: calc(0.75 * var(--lh-normalsize));\n  font-family: 'Biolinum', sans-serif;\n}\n\n.latex-document.acm h2 {\n  text-transform: uppercase;\n}\n\n.latex-document.acm.conference :is(h2, h3) {\n  --bfs: var(--fs-Large);\n  --blh: var(--lh-Large);\n  font-family: var(--rm-family), serif;\n}\n\n.latex-document.acm :is(h2, h3) + * {\n  --prev-after: calc(0.25 * var(--lh-normalsize));\n}\n\n.latex-document.acm .secnum {\n  margin-right: 1em;\n}\n\n.latex-document.acm p.runin {\n  --before: calc(0.5 * var(--lh-normalsize));\n}\n\n.latex-document.acm p.runin:has(> .paragraph) {\n  text-indent: var(--parindent);\n}\n\n/* A space of 3.5pt after it. */\n.latex-document.acm .runin-heading {\n  margin-right: calc(3.5 * var(--pt));\n  font-weight: normal;\n  font-style: italic;\n}\n\n.latex-document.acm .runin-heading.subsubsection {\n  font-family: 'Biolinum', sans-serif;\n}\n\n/* microtype lets a line's last \")\" stick out by a fifth of its width. */\n.latex-document.acm .eqno {\n  margin-right: -0.0596em;\n}\n\n/* ------------------------------------------------------------ lists */\n\n/* newtxmath's \\bullet is wider than Libertine's. */\n.latex-document.acm ul.itemize > li > p > .item-label {\n  letter-spacing: 0.144em;\n}\n\n/* .5\\labelsep and \\@ACM@labelwidth (6.5pt). */\n.latex-document.acm :is(ul, ol) :is(ul, ol) {\n  --lm: calc(8.5 * var(--pt));\n}\n\n/* ------------------------------------------------------------ floats */\n\n.latex-document.acm.journal .caption {\n  --bfs: var(--fs-small);\n  --blh: var(--lh-small);\n  font-family: 'Biolinum', sans-serif;\n}\n\n.latex-document.acm.conference .caption {\n  font-weight: bold;\n}\n\n/* One line at its own width, not a justified paragraph's. */\n.latex-document.acm .caption {\n  word-spacing: normal;\n}\n\n.latex-document.acm .caption-label {\n  margin-right: 0;\n}\n\n/* The space after its full stop is a sentence's (\\sfcode). */\n.latex-document.acm.journal .caption-label {\n  margin-right: 0.25em;\n}\n\n/*\n * caption.sty: a caption's lines have a strut, .7 and .3 of their height\n * over and under the baseline. A table's is over it (position=top), with\n * \\abovecaptionskip between them.\n */\n.latex-document.acm :is(.float, .float > .centering) > .caption:first-child {\n  --before: calc(-0.3 * var(--blh));\n  --prev-after: var(--before);\n}\n\n.latex-document.acm .caption + .tabular,\n.latex-document.acm .caption + .centering > .tabular:first-child {\n  --caption-lh: var(--lh-normalsize);\n  --before: calc(var(--abovecaptionskip) + 0.3 * var(--caption-lh));\n}\n\n.latex-document.acm.journal .caption + .tabular,\n.latex-document.acm.journal .caption + .centering > .tabular:first-child {\n  --caption-lh: var(--lh-small);\n}\n\n/* The class centres what is in a float (\\@floatboxreset). */\n.latex-document.acm .float {\n  --before: calc(var(--intextsep) + 0.236em);\n  text-align: center;\n}\n\n.latex-document.acm .theorem + .float {\n  --before: calc(var(--intextsep) + 0.236em + 0.5 * var(--lh));\n}\n\n.latex-document.acm .float + * {\n  --prev-after: calc(var(--intextsep) - 0.236em);\n}\n\n/* setspace.sty: floats and footnotes are single-spaced. */\n.latex-document.acm.manuscript .float {\n  --lh-normalsize: calc(11 * var(--pt));\n  --lh-small: calc(10 * var(--pt));\n  --lh: var(--lh-normalsize);\n}\n\n.latex-document.acm.manuscript section.footnotes {\n  --lh: calc(8 * var(--pt));\n}\n\n/* ------------------------------------------------------------ theorems */\n\n.latex-document.acm .theorem:not(.proof-skip) {\n  --before: calc(0.5 * var(--lh));\n}\n\n.latex-document.acm .theorem:not(.proof-skip) + * {\n  --prev-after: calc(0.5 * var(--lh));\n}\n\n.latex-document.acm .theorem > p:first-child {\n  text-indent: var(--parindent);\n}\n\n.latex-document.acm .theorem-head {\n  margin-right: 0.5em;\n}\n\n/* ------------------------------------------------------------ back matter */\n\n.latex-document.acm ul.thebibliography {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  font-size: var(--fs);\n}\n\n/* Digits are .465em wide, and brackets .298em. */\n.latex-document.acm ul.thebibliography[class*='labels-'] {\n  --lm: calc(var(--label-chars) * 0.465em + 0.596em + var(--labelsep));\n}\n\n.latex-document.acm section.footnotes {\n  font-family: var(--rm-family), serif;\n}\n\n.latex-document.acm section.footnotes .thanks + p:not(.thanks) {\n  --before: calc(0.6 * var(--lh));\n}\n\n/*\n * revtex4-2.cls (the American Physical Society's journals, ADR 0078). Skips\n * are REVTeX 4.2f's; for the ones TeX works out for itself, what pdflatex\n * prints is measured. 1cm is 28.45274pt.\n */\n\n.latex-document.revtex {\n  --cm: calc(28.45274 * var(--pt));\n  --displayskip: calc(10 * var(--pt));\n  --tabcolsep: calc(2 * var(--pt));\n  /* \\small is cmr9 in a journal's 10pt, and cmr10 in a manuscript. */\n  --small-family: 'LM Roman 9';\n}\n\n.latex-document.revtex.manuscript {\n  --small-family: 'LM Roman 10';\n}\n\n.latex-document.revtex\n  :is(\n    .abstract,\n    .revtex-affiliation,\n    .revtex-dates,\n    h2,\n    h3,\n    h4,\n    .float.table,\n    .caption,\n    ul.thebibliography,\n    section.footnotes\n  ) {\n  font-family: var(--small-family), serif;\n}\n\n/* ------------------------------------------------------------ title page */\n\n/* Centred lines start where their own widths put them. */\n.latex-document.revtex > header.maketitle .fm-line {\n  position: relative;\n  /* Those are drawn higher (see article.ts, risen). */\n  top: calc(0.7 * var(--pt));\n  text-rendering: geometricPrecision;\n}\n\n.latex-document.revtex.preprint > header.maketitle .revtex-authors {\n  word-spacing: 0.1em;\n}\n\n.latex-document.revtex > header.maketitle {\n  /* \\topskip to the next line, from the depth of the abstract's last. */\n  --title-before: 0pt;\n  --title-after: calc(19.5 * var(--pt) + 0.194 * var(--fs-small));\n  /* From the first line's \\baselineskip to \\topskip. */\n  --title-up: calc(-1 * var(--lh) - 0.9 * var(--pt));\n}\n\n.latex-document.revtex.twocolumn > header.maketitle {\n  --title-up: calc(-10.2 * var(--pt));\n}\n\n.latex-document.revtex:not(.twocolumn) > header.maketitle + * {\n  --prev-after: calc(17.4 * var(--pt));\n}\n\n.latex-document.revtex:not(.twocolumn) > header.maketitle + :is(h2, h3, h4) {\n  --before: calc(22.1 * var(--pt));\n}\n\n.latex-document.revtex.twocolumn.letters > header.maketitle {\n  --title-after: calc(20 * var(--pt) + 0.194 * var(--fs-small));\n}\n\n/* The first line of the page: its baseline is \\topskip down. */\n.latex-document .revtex-title {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n  margin-top: calc(var(--b) - var(--blh) - var(--title-up));\n  font-family: 'LM Roman 12', serif;\n  font-weight: bold;\n}\n\n.latex-document.revtex header sup {\n  line-height: 0;\n}\n\n/* \\frontmatter@authorformat: \\parskip 11.5pt, and \\baselineskip 1pt more. */\n.latex-document .revtex-authors {\n  --blh: calc(var(--lh) + 1 * var(--pt));\n  --before: calc(11.5 * var(--pt));\n  /* Lines are set to finite glue: spaces are wider the shorter the line. */\n  word-spacing: 0.18em;\n}\n\n.latex-document .revtex-affiliation {\n  --bfs: var(--fs-small);\n  --blh: var(--lh-small);\n  font-style: italic;\n  word-spacing: 0.16em;\n}\n\n.latex-document .revtex-affiliation sup {\n  font-style: normal;\n}\n\n/* superscriptaddress: \\addvspace{3.5pt} before the first. */\n.latex-document .revtex-authors + .revtex-affiliation:has(> sup:first-child) {\n  --before: calc(3.5 * var(--pt));\n}\n\n.latex-document .revtex-collaboration {\n  --blh: var(--lh);\n}\n\n.latex-document .revtex-dates {\n  --bfs: var(--fs-small);\n  --blh: var(--lh-small);\n}\n\n.latex-document.revtex.preprint .revtex-affiliation {\n  --bfs: var(--fs);\n  --blh: calc(var(--lh) + 1 * var(--pt));\n  word-spacing: 0.06em;\n}\n\n.latex-document.revtex.tight .revtex-affiliation {\n  --before: calc(11.5 * var(--pt));\n}\n\n/* Straight after the authors. */\n.latex-document.revtex .revtex-authors + .abstract {\n  --before: calc(9.7 * var(--pt));\n}\n\n/* 400pt wide, in \\small. */\n.latex-document.revtex .abstract {\n  --fs: var(--fs-small);\n  --before: calc(6.5 * var(--pt));\n  --parindent: 1em;\n  width: calc(400 * var(--pt));\n  margin-left: auto;\n  margin-right: auto;\n  font-size: var(--fs);\n  /* Lines this wide are filled without hyphens (\\pretolerance). */\n  text-align: justify;\n}\n\n.latex-document.revtex .abstract > * {\n  --lh: var(--lh-small);\n}\n\n.latex-document.revtex.letters:not(.manuscript) .abstract {\n  --before: calc(7 * var(--pt));\n}\n\n.latex-document.revtex.preprint .abstract {\n  --before: 0pt;\n  width: auto;\n}\n\n.latex-document.revtex.preprint .abstract-title {\n  --bfs: var(--fs-large);\n  --blh: var(--lh);\n  --before: calc(4.8 * var(--pt));\n  font-weight: normal;\n}\n\n/* ------------------------------------------------------------ headings */\n\n/* 0.8cm above and .5cm below, in \\small. */\n.latex-document.revtex :is(h2, h3, h4) {\n  --bfs: var(--fs-small);\n  --blh: var(--lh-small);\n  --before: calc(0.8 * var(--cm));\n  text-align: center;\n}\n\n.latex-document.revtex.preprint :is(h2, h3, h4) {\n  text-align: left;\n}\n\n.latex-document.revtex h2:not(.appendix) {\n  text-transform: uppercase;\n}\n\n.latex-document.revtex h2 math {\n  text-transform: none;\n}\n\n.latex-document.revtex h4 {\n  font-weight: normal;\n  font-style: italic;\n}\n\n.latex-document.revtex :is(h2, h3, h4) + * {\n  --prev-after: calc(0.5 * var(--cm));\n}\n\n/* \\quad, in cmbx9 and cmti9. */\n.latex-document.revtex .secnum {\n  margin-right: 1.183em;\n}\n\n.latex-document.revtex :is(h4, p) .secnum {\n  margin-right: 1.048em;\n}\n\n.latex-document.revtex p.runin {\n  text-indent: var(--parindent);\n}\n\n.latex-document.revtex p.runin:not(:has(> .subparagraph)) {\n  --before: 0pt;\n}\n\n.latex-document.revtex .runin-heading.paragraph {\n  font-weight: normal;\n  font-style: italic;\n}\n\n/* ------------------------------------------------------------ lists */\n\n/* \\descriptionlabel puts a colon after each. */\n.latex-document.revtex ul.description > li > p > .item-label::after {\n  content: ':';\n}\n\n/* ------------------------------------------------------------ floats */\n\n.latex-document.revtex .float.table {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  font-size: var(--fs);\n}\n\n.latex-document.revtex .caption {\n  --bfs: var(--fs-small);\n  --blh: var(--lh-small);\n}\n\n.latex-document.revtex .float:not(.H) {\n  --before: calc(var(--intextsep) + 0.194em + 0.8 * var(--pt));\n}\n\n.latex-document.revtex .float.table:not(.H) + * {\n  --prev-after: calc(var(--intextsep) - 2.9 * var(--pt));\n}\n\n.latex-document.revtex .float.table:not(.H) + :is(h2, h3, h4, p.runin) {\n  --prev-after: calc(var(--intextsep) - 2.9 * var(--pt) + var(--before));\n}\n\n/* With an \\hline, rows are 2.35pt taller. */\n.latex-document.revtex .tabular:has(tr.hline) {\n  --lh: calc(var(--lh-small) + 2.35 * var(--pt));\n}\n\n.latex-document.revtex .float .caption + .tabular {\n  --before: calc(3.2 * var(--pt) + 0.194em);\n}\n\n/* A box as wide as the column, between two double rules. */\n.latex-document .ruled {\n  display: flow-root;\n}\n\n.latex-document .ruled > .tabular {\n  --before: calc(3.86 * var(--pt));\n}\n\n.latex-document .ruled > .tabular::before,\n.latex-document .ruled > .tabular::after {\n  content: '';\n  display: block;\n  height: var(--doublerulesep);\n  border: solid currentColor;\n  border-width: var(--arrayrulewidth) 0;\n}\n\n.latex-document .ruled > .tabular::before {\n  margin-bottom: var(--doublerulesep);\n}\n\n.latex-document .ruled > .tabular::after {\n  margin-top: var(--doublerulesep);\n}\n\n.latex-document .ruled > .tabular table {\n  width: 100%;\n}\n\n/* ------------------------------------------------------------ back matter */\n\n/* \\bib@device: a rule 245.5pt long, thicker towards its middle. */\n.latex-document .bib-rule {\n  --before: calc(26 * var(--pt));\n  margin: var(--before) auto 0;\n  width: calc(245.5 * var(--pt));\n  max-width: 100%;\n  height: calc(1 * var(--pt));\n  background:\n    linear-gradient(currentColor, currentColor) center / 50% calc(1 * var(--pt))\n      no-repeat,\n    linear-gradient(currentColor, currentColor) center / 100%\n      calc(0.5 * var(--pt)) no-repeat;\n}\n\n/* \\onecolumngrid: under both columns, which end together. */\n.latex-document.revtex.twocolumn:not(.letters) > .bib-rule {\n  column-span: all;\n}\n\n.latex-document.revtex.letters .bib-rule {\n  width: calc(72 * var(--pt));\n}\n\n.latex-document.revtex ul.thebibliography {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  --itemsep: 0pt;\n  --parsep: 0pt;\n  --prev-after: calc(19 * var(--pt));\n  font-size: var(--fs);\n}\n\n.latex-document.revtex section.footnotes {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n}\n\n/*\n * apa7.cls, in its man and stu modes (ADR 0079): double-spaced, ragged on\n * the right, everything in \\normalsize.\n */\n\n.latex-document.apa {\n  /* \\b@level@one@skip and the others: 0.2 of 12pt's 14.5pt. */\n  --head-skip: calc(0.2 / 1.655 * var(--lh-normalsize));\n  hyphens: manual;\n  text-align: left;\n}\n\n.latex-document.apa p {\n  text-align: left;\n  word-spacing: normal;\n}\n\n/* ------------------------------------------------------------ title page */\n\n/* \\vspace*{4\\baselineskip} in a center environment, whose end is a line. */\n.latex-document.apa > header.maketitle {\n  display: flex;\n  flex-direction: column;\n  box-sizing: border-box;\n  /* Without what printedPage adds below. */\n  height: calc(\n    var(--text-height) - 0.5 * var(--lh) + 0.5 * var(--fs) - 0.194 * var(--fs) -\n      0.3 * var(--pt)\n  );\n  margin: 0;\n  padding-top: calc(5 * var(--lh));\n}\n\n.latex-document .apa-title,\n.latex-document .apa-heading {\n  font-weight: bold;\n  text-align: center;\n}\n\n.latex-document .apa-title + .fm-line {\n  --before: var(--lh);\n}\n\n.latex-document .apa-page sup {\n  /* \\sf@size for 12pt. */\n  font-size: 0.6667em;\n  line-height: 0;\n}\n\n/* \\vfill */\n.latex-document .apa-author-note {\n  margin-top: auto;\n  text-align: left;\n}\n\n.latex-document .apa-heading + p {\n  --prev-after: var(--head-skip);\n}\n\n.latex-document.apa .abstract {\n  --fs: var(--fs-normalsize);\n  --lh: var(--lh-normalsize);\n  font-size: var(--fs);\n  margin: 0;\n}\n\n/* ------------------------------------------------------------ headings */\n\n.latex-document.apa :is(h2, h3, h4) {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  --before: var(--head-skip);\n  font-family: inherit;\n}\n\n.latex-document.apa :is(h2, h3, h4) + * {\n  --prev-after: var(--head-skip);\n}\n\n.latex-document.apa h2 {\n  text-align: center;\n}\n\n.latex-document.apa h2.appendix + * {\n  --prev-after: 0pt;\n}\n\n.latex-document.apa h4 {\n  font-style: italic;\n}\n\n/* \\refname is \\mspart's: not bold. */\n.latex-document.apa h2:has(+ ul.thebibliography) {\n  font-weight: normal;\n}\n\n.latex-document.apa p.runin {\n  --before: 0pt;\n  text-indent: var(--parindent);\n}\n\n.latex-document.apa .runin-heading {\n  margin-right: 0.5em;\n}\n\n/* Its title has a \\hspace{\\parindent} of its own. */\n.latex-document.apa .runin-heading.subparagraph {\n  margin-right: 2.35em;\n  font-style: italic;\n}\n\n/* ------------------------------------------------------------ floats */\n\n.latex-document.apa .caption {\n  display: block;\n  margin-left: 0;\n  text-align: left;\n  font-style: italic;\n}\n\n.latex-document.apa .caption-label {\n  display: block;\n  margin-right: 0;\n  font-weight: bold;\n  font-style: normal;\n}\n\n/* The float starts at the top of its first line. */\n.latex-document.apa :is(.float, .float > .centering) > .caption:first-child {\n  margin-top: calc(var(--b) + 0.694em - var(--blh));\n}\n\n/* A strut's depth, then the caption package's skip of 10pt. */\n.latex-document.apa .caption + * {\n  --before: 0pt;\n  --prev-after: calc(0.3 * var(--lh-normalsize) + 10 * var(--pt));\n}\n\n.latex-document.apa\n  .caption\n  + p:has(> :is(img.graphic, .graphic-box, .placeholder)) {\n  --prev-after: calc(0.3 * var(--lh) + 10 * var(--pt) - var(--b));\n}\n\n.latex-document.apa .float-note {\n  --bfs: var(--fs-small);\n  --blh: var(--lh-small);\n  text-indent: 0;\n}\n\n/* ------------------------------------------------------------ references */\n\n/* natbib's \\bibhang is 2.5em, and \\bibsep nothing. */\n.latex-document.apa ul.thebibliography.authoryear {\n  --lm: calc(2.5 * var(--em-normal));\n  --before: 0pt;\n}\n\n.latex-document.apa ul.thebibliography > li {\n  --before: 0pt;\n  --prev-after: 0pt;\n}\n\n.latex-document.apa ul.thebibliography.authoryear > li > p {\n  text-indent: calc(-2.5 * var(--em-normal));\n}\n\n/*\n * Conferences whose format is a style file for article (ADR 0080), from the\n * numbers they publish. Where a page gives none, a comment says so.\n */\n\n.latex-document.venue {\n  /* Glyphs at their own widths, as in ieee.css. */\n  text-rendering: geometricPrecision;\n}\n\n.latex-document.venue p {\n  word-spacing: normal;\n}\n\n.latex-document.venue\n  :is(h2, h3, h4, .abstract-title, .venue-title, .venue-name) {\n  font-family: var(--rm-family), serif;\n  font-weight: bold;\n}\n\n/* ------------------------------------------------------------ ACL */\n\n/* The text starts 7.5cm from the top of the first page: 5cm for the title. */\n.latex-document.acl > header.maketitle {\n  box-sizing: border-box;\n  min-height: 5cm;\n  padding-bottom: calc(1.5 * var(--lh));\n}\n\n/* 15pt, at the top; its leading isn't published. */\n.latex-document.acl .venue-title {\n  --bfs: calc(15 * var(--pt));\n  --blh: calc(18 * var(--pt));\n  margin-top: calc(var(--b) - 0.1 * var(--blh));\n}\n\n/* 12pt; the space over it isn't published. */\n.latex-document.acl :is(.venue-name, .venue-line) {\n  --bfs: calc(12 * var(--pt));\n  --blh: calc(14 * var(--pt));\n  text-align: center;\n  text-indent: 0;\n}\n\n.latex-document.acl .venue-title + * {\n  margin-top: calc(1.5 * var(--lh));\n}\n\n.latex-document .venue-row {\n  display: flex;\n  justify-content: space-evenly;\n}\n\n.latex-document .venue-row + .venue-row {\n  margin-top: var(--lh);\n}\n\n/* The heading in 12pt, and 10pt text 0.6cm in from both sides. */\n.latex-document.acl .abstract-title {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n}\n\n.latex-document.acl .abstract-body {\n  --prev-after: calc(0.5 * var(--lh));\n  margin-inline: 0.6cm;\n}\n\n.latex-document.acl .abstract-body > p:first-child {\n  text-indent: 0;\n}\n\n/* 12pt and 11pt; the skips are article's, made smaller: none is published. */\n.latex-document.acl h2 {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n  --before: calc(0.6 * var(--section-before));\n}\n\n.latex-document.acl :is(h3, h4) {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  --before: calc(0.55 * var(--subsection-before));\n}\n\n.latex-document.acl h2 + * {\n  --prev-after: calc(0.65 * var(--section-after));\n}\n\n.latex-document.acl :is(h3, h4) + * {\n  --prev-after: calc(0.55 * var(--subsection-after));\n}\n\n/* 10pt. */\n.latex-document.acl :is(.caption, ul.thebibliography) {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  --bfs: var(--fs-small);\n  --blh: var(--lh-small);\n  font-size: var(--fs);\n}\n\n/* Links are dark blue, #000099. */\n.latex-document.acl a {\n  color: #009;\n}\n\n/* ----------------------------------------------------------- ICML */\n\n/* \"A blank line\" between paragraphs, which aren't indented: about 6pt of it\n   in the example paper. */\n.latex-document.icml p + p {\n  --before: calc(6 * var(--pt));\n}\n\n/* 14pt bold between two 1pt rules, the first of them 1in from the top of the\n   page; the space inside them isn't published. */\n.latex-document.icml .venue-title {\n  --bfs: calc(14 * var(--pt));\n  --blh: calc(17 * var(--pt));\n  margin: 0;\n  padding: calc(8 * var(--pt)) 0;\n  border-block: 1pt solid;\n}\n\n/* 0.3in under the rule, in one row, never broken in a name. */\n.latex-document.icml .icml-authors {\n  margin: 0.3in 0 0;\n  text-align: center;\n}\n\n.latex-document.icml .icml-authors .author {\n  display: inline-block;\n  margin: 0 1em;\n  padding: 0;\n  font-weight: bold;\n  white-space: nowrap;\n}\n\n.latex-document .icml-mark {\n  font-size: 0.7em;\n  font-weight: normal;\n  line-height: 0;\n  vertical-align: 0.4em;\n}\n\n.latex-document .icml-notice {\n  margin-top: calc(4 * var(--pt));\n}\n\n/* An 11pt heading, 10pt text 0.25in in, and 0.4in after it. */\n.latex-document.icml .abstract {\n  --fs: var(--fs-normalsize);\n  --lh: var(--lh-normalsize);\n  margin-bottom: 0.4in;\n}\n\n.latex-document.icml .abstract-title {\n  --bfs: calc(11 * var(--pt));\n  --blh: calc(13 * var(--pt));\n}\n\n.latex-document.icml .abstract-body {\n  margin-inline: 0.25in;\n}\n\n.latex-document.icml .abstract-body p {\n  text-indent: 0;\n}\n\n/* 11pt bold, 10pt bold and 10pt small capitals, each with its spaces. */\n.latex-document.icml h2 {\n  --bfs: calc(11 * var(--pt));\n  --blh: calc(13 * var(--pt));\n  --before: 0.25in;\n}\n\n.latex-document.icml :is(h3, h4) {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  --before: 0.2in;\n}\n\n.latex-document.venue.icml h4 {\n  --before: 0.18in;\n  font-family: 'Termes Caps', serif;\n  font-weight: normal;\n}\n\n.latex-document.icml h2 + * {\n  --prev-after: 0.15in;\n}\n\n.latex-document.icml h3 + * {\n  --prev-after: 0.13in;\n}\n\n.latex-document.icml h4 + * {\n  --prev-after: 0.1in;\n}\n\n/* 9pt. The label is italic in the example paper. */\n.latex-document.icml .caption {\n  --bfs: var(--fs-small);\n  --blh: var(--lh-small);\n  font-size: var(--bfs);\n}\n\n.latex-document.icml .caption-label {\n  font-style: italic;\n}\n\n/* 0.1in between a table and the caption above it. */\n.latex-document.icml .float.table .caption + .tabular,\n.latex-document.icml .float.table .caption + .centering > .tabular:first-child {\n  margin-top: 0.1in;\n}\n\n.latex-document.icml section.footnotes {\n  font-family: var(--rm-family), serif;\n}\n\n.latex-document.icml section.footnotes::before {\n  width: 0.8in;\n}\n", Sl = 24, Cl = class extends EventTarget {
	frame;
	page = null;
	geometryStyle = null;
	preprintStyle = null;
	geometry = null;
	titleGap;
	title = "document";
	zoom = "auto";
	scale = 1;
	bstStyles = null;
	lstLanguages = null;
	onFigureOpen = null;
	marks = new zs();
	marking = !1;
	locating = !1;
	inputs;
	onRendered;
	asked = 0;
	life = new AbortController();
	constructor(e, t, n = () => {}) {
		super(), this.frame = e, this.inputs = t, this.onRendered = n;
	}
	start() {
		this.stop();
		let { signal: e } = this.life = new AbortController();
		return new Promise((t) => {
			e.addEventListener("abort", () => t(), { once: !0 });
			let n = (t, n) => {
				let r = new ResizeObserver(() => requestAnimationFrame(n));
				r.observe(t), e.addEventListener("abort", () => r.disconnect());
			}, r = () => {
				this.setUpFrameDocument(), this.render(), n(this.frame, () => this.fitToPane()), n(this.page, () => this.trackPageHeight()), this.ensureStyles().then(() => this.render()), t();
			}, i = this.frame.contentDocument;
			i?.compatMode === "CSS1Compat" && i.readyState === "complete" ? r() : this.frame.addEventListener("load", r, {
				once: !0,
				signal: e
			});
		});
	}
	stop() {
		this.life.abort(), this.page = null;
	}
	setUpFrameDocument() {
		let e = this.frame.contentDocument;
		if (!e) return;
		e.documentElement.lang = "en";
		let t = e.createElement("meta");
		t.setAttribute("charset", "utf-8");
		let n = e.createElement("style");
		n.textContent = Es(jc), this.geometryStyle = e.createElement("style");
		let r = e.createElement("style");
		r.textContent = xl, this.preprintStyle = e.createElement("style"), this.preprintStyle.dataset.preprint = "", e.head.replaceChildren(t, n, this.geometryStyle, r, this.preprintStyle, this.marks.style(e)), this.page = e.createElement("div"), this.page.className = "latex-page", e.body.replaceChildren(this.page), this.page.addEventListener("dblclick", (e) => {
			let t = e.target.closest("img.graphic")?.getAttribute("data-name");
			t && this.onFigureOpen?.(t);
		});
		let i = (t) => {
			for (let n of e.querySelectorAll("[data-label]")) t ? (n.setAttribute("role", "img"), n.setAttribute("aria-label", n.dataset.label)) : (n.removeAttribute("role"), n.removeAttribute("aria-label"));
		};
		this.frame.contentWindow?.addEventListener("beforeprint", () => i(!0)), this.frame.contentWindow?.addEventListener("afterprint", () => i(!1)), this.frame.contentWindow?.addEventListener("keydown", (e) => {
			wl(e) && (e.preventDefault(), this.print());
			let t = Uc(e);
			t && (e.preventDefault(), t === "reset" ? this.setZoom("auto") : this.stepZoom(t === "in" ? 1 : -1));
		}), this.frame.contentWindow?.addEventListener("wheel", (e) => {
			e.ctrlKey && (e.preventDefault(), this.setZoom(Hc(this.scale, e.deltaY), {
				x: e.clientX,
				y: e.clientY
			}));
		}, { passive: !1 });
	}
	setMarks(e, t) {
		this.marks.set(e, t ?? []);
		let n = this.marking;
		this.marking = t !== null, this.page && (this.marking && !n && !this.locating ? this.render() : this.marks.show(this.page));
	}
	locate(e) {
		let t = this.locating || this.marking;
		this.locating = e, e && !t && this.page && this.render();
	}
	places(e) {
		if (!(this.marking || this.locating)) return null;
		let t = this.frame.contentWindow?.scrollY ?? 0;
		return this.marks.places(e)?.map(({ offset: e, top: n }) => ({
			offset: e,
			top: n + t
		})) ?? null;
	}
	stepZoom(e) {
		this.setZoom(Vc(this.scale, e));
	}
	setZoom(e, t) {
		if (e === this.zoom) return;
		this.zoom = e;
		let n = this.frame.contentWindow;
		if (!this.page || !n) {
			this.dispatchEvent(new Event("zoom"));
			return;
		}
		let r = t?.x ?? this.frame.clientWidth / 2, i = t?.y ?? (n.scrollY > 0 ? this.frame.clientHeight / 2 : 0), a = this.page.getBoundingClientRect(), o = this.scale;
		this.fitToPane();
		let s = this.page.getBoundingClientRect(), c = this.scale / o;
		n.scrollBy({
			left: e === "text" ? 0 : s.left + (r - a.left) * c - r,
			top: s.top + (i - a.top) * c - i,
			behavior: "instant"
		}), this.dispatchEvent(new Event("zoom"));
	}
	fitToPane() {
		if (!this.page) return;
		let e = this.page.ownerDocument.documentElement, t = getComputedStyle(this.page), n = parseFloat(t.paddingLeft), r = this.page.offsetWidth - n - parseFloat(t.paddingRight), i = Bc(this.zoom, this.frame.clientWidth, this.page.offsetWidth, Sl, r);
		if (e.style.setProperty("--preview-zoom", String(i)), e.toggleAttribute("data-zoomed", this.zoom === "text" || typeof this.zoom == "number"), this.zoom === "text") {
			let e = this.frame.contentWindow, { left: t } = this.page.getBoundingClientRect();
			e.scrollBy({
				left: t + n * i - Sl,
				behavior: "instant"
			});
		}
		i !== this.scale && (this.scale = i, this.dispatchEvent(new Event("zoom")));
	}
	fitTitle() {
		let e = this.page?.querySelector("header.maketitle");
		if (!e || !this.titleGap || !this.geometry) return;
		let t = getComputedStyle(e), n = parseFloat(t.height) + parseFloat(t.paddingBottom);
		e.ownerDocument.documentElement.style.setProperty("--title-gap", `${Nc(n * 72 / 96, this.titleGap, this.geometry.baselineskip)}pt`);
	}
	trackPageHeight() {
		this.page && (this.fitTitle(), this.page.ownerDocument.documentElement.style.setProperty("--page-height", `${this.page.offsetHeight}px`), this.dispatchEvent(new Event("layout")));
	}
	async ensureStyles() {
		this.bstStyles ??= await Jc();
	}
	async loadFor(e) {
		await this.ensureStyles(), Zc(e) && (this.lstLanguages ??= await Xc());
	}
	render(e) {
		let t = ++this.asked;
		if (!this.page) return;
		let n = this.inputs(), r = e ?? n.source;
		if (!this.bstStyles && /\\bibliography\b/.test(r)) return;
		if (!this.lstLanguages && Zc(r)) {
			Xc().then((n) => {
				this.lstLanguages = n, t === this.asked && this.render(e);
			});
			return;
		}
		let i = this.document(r, this.marking || this.locating);
		this.geometry = i.geometry, this.titleGap = i.titleGap;
		let a = js(i.geometry), o = As(i.geometry) + (i.firstPageFooter ? `\n${Fs(i.firstPageFooter, a)}` : "") + (i.pageText ? `\n${Ls(i.pageText, a)}` : "");
		this.geometryStyle && this.geometryStyle.textContent !== o && (this.geometryStyle.textContent = o, queueMicrotask(() => this.fitToPane())), this.title = i.title || "document", this.marks.start(r), this.page.replaceChildren(_s(bl(i.tree), this.page.ownerDocument, this.marks.drawn)), this.marking && this.marks.show(this.page), this.onRendered(r, i), this.dispatchEvent(new Event("rendered"));
	}
	document(e, t) {
		let { bibFiles: n, images: r } = this.inputs();
		return Qo(e, {
			bibFiles: n,
			bstStyles: this.bstStyles ?? {},
			images: r,
			lstLanguages: this.lstLanguages ?? {},
			sources: t
		});
	}
	async markUp(e, t) {
		let { diffTrees: n } = await import("./tree-diff-COfxY4NA.js"), r = (e) => ({
			source: e,
			tree: this.document(e, !0).tree
		});
		this.page?.replaceChildren(_s(bl(n(r(e), r(t))), this.page.ownerDocument));
	}
	async print(e = {}) {
		let t = this.frame.contentWindow, n = this.frame.contentDocument;
		if (!t || !n) return;
		await this.loadFor(e.source ?? this.inputs().source);
		let r = e.source !== void 0;
		r && this.render(e.source), e.compare !== void 0 && (await this.loadFor(e.compare), await this.markUp(e.compare, e.source ?? this.inputs().source)), e.stamp && this.geometry && this.preprintStyle && (this.preprintStyle.textContent = Ps(e.stamp, js(this.geometry))), n.title = e.title ?? this.title, e.stamp && await Promise.all(Ms.map((e) => n.fonts.load(e).catch(() => []))), await n.fonts.ready, this.fitTitle(), await Promise.all([...n.images].map((e) => e.decode().catch(() => void 0))), t.focus();
		try {
			t.print();
		} finally {
			this.preprintStyle && (this.preprintStyle.textContent = ""), (r || e.compare !== void 0) && this.render();
		}
	}
};
function wl(e) {
	return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "p";
}
// src/images/svg.ts
var Tl = "http://www.w3.org/2000/svg", El = /^(?:\s+|<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>[]*(?:\[[\s\S]*?\]\s*)?>)*/i, Dl = /^<svg((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*\/?>/, Ol = {
	"": .75,
	px: .75,
	pt: 1,
	pc: 12,
	in: 72,
	cm: 72 / 2.54,
	mm: 72 / 25.4,
	q: 72 / 101.6
};
function kl(e) {
	let t = /^\s*\+?(\d*\.?\d+(?:e[+-]?\d+)?)([a-z%]*)\s*$/i.exec(e ?? ""), n = t && Ol[t[2].toLowerCase()], r = t && n ? Number(t[1]) * n : 0;
	return r > 0 ? Number(r.toFixed(4)) : void 0;
}
function Al(e) {
	let t = e.replace(/^\uFEFF/, ""), n = Dl.exec(t.slice(El.exec(t)[0].length));
	if (!n) return null;
	let r = /* @__PURE__ */ new Map();
	for (let e of n[1].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) r.set(e[1], e[2] ?? e[3]);
	if (r.get("xmlns") !== Tl) return null;
	let i = kl(r.get("width")), a = kl(r.get("height"));
	if (i !== void 0 && a !== void 0) return {
		type: "svg",
		widthBp: i,
		heightBp: a
	};
	let [, , o, s] = (r.get("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
	return o > 0 && s > 0 ? i === void 0 ? a === void 0 ? {
		type: "svg",
		widthBp: o * .75,
		heightBp: s * .75
	} : {
		type: "svg",
		widthBp: a * o / s,
		heightBp: a
	} : {
		type: "svg",
		widthBp: i,
		heightBp: i * s / o
	} : { type: "svg" };
}
// src/embed/embed-images.ts
var jl = class {
	seen = /* @__PURE__ */ new Map();
	create;
	revoke;
	last = Promise.resolve();
	constructor(e = (e) => URL.createObjectURL(e), t = (e) => URL.revokeObjectURL(e)) {
		this.create = e, this.revoke = t;
	}
	update(e) {
		let t = this.last.then(() => this.read(e));
		return this.last = t.catch(() => void 0), t;
	}
	async read(e) {
		let t = {}, n = /* @__PURE__ */ new Set();
		for (let [r, i] of Object.entries(e)) {
			n.add(i);
			let e = this.seen.get(i);
			if (!e) {
				let t = new Uint8Array(await i.arrayBuffer()), n = Hi(t) ?? Al(new TextDecoder().decode(t)), r = n?.type === "svg" ? new Blob([t], { type: "image/svg+xml" }) : i;
				e = {
					url: n ? this.create(r) : "",
					info: n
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
// src/images/references.ts
function Ml(e) {
	let n = O(e).root, r = [], i = (e) => {
		for (let n of e) if (n.kind === "command") {
			if (n.name === "includegraphics") {
				let e = [...n.args].reverse().find((e) => !e.optional), i = e ? t(e.children).trim() : "";
				i && !r.includes(i) && r.push(i);
			}
			for (let e of n.args) i(e.children);
		} else if (n.kind === "environment") {
			for (let e of n.args) i(e.children);
			i(n.children);
		} else n.kind === "group" && i(n.children);
	};
	return i(n.children), {
		names: r,
		graphicsPath: h(n).graphicsPath
	};
}
// src/references/bib-subset.ts
function Nl(e, t) {
	let n = Pr(e, t);
	if (t.includes("*")) return n;
	let { entries: r } = An(n), i = new Map(r.map((e) => [e.key.toLowerCase(), e])), a = /* @__PURE__ */ new Set(), o = (e) => {
		let t = i.get(e.toLowerCase());
		if (!t || a.has(t)) return;
		a.add(t);
		let n = t.fields.get("crossref");
		n && o(n);
	};
	for (let e of t) o(e);
	let s = "", c = 0;
	for (let e of r) a.has(e) || (s += n.slice(c, e.span.start), c = e.span.end);
	return s += n.slice(c), s.replace(/\n{3,}/g, "\n\n").replace(/\s+$/, (e) => e && s.trim() ? "\n" : "");
}
// src/workspace/names.ts
function Pl(e, t = ".tex") {
	return `${e.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "article"}${t}`;
}
// src/workspace/project.ts
var Fl = /^(?!.*(^|\/)\.{1,2}(\/|$))[^\\/][^\\]*$/;
function Il(e) {
	let t = Pl(e.name, ""), n = (e) => new TextEncoder().encode(e), r = [{
		path: `${t}/${t}.tex`,
		bytes: n(e.source)
	}], i = [], a = $r(e.source);
	for (let o of new Set(ei(e.source))) {
		let s = e.bibFiles[o];
		s === void 0 || !Fl.test(o) ? i.push(o) : r.push({
			path: `${t}/${o}.bib`,
			bytes: n(Nl(s, a))
		});
	}
	let o = [...e.images].sort((e, t) => e.name.localeCompare(t.name));
	for (let e of o) r.push({
		path: `${t}/${e.name}`,
		bytes: e.bytes
	});
	return {
		folder: t,
		fileName: `${t}.zip`,
		files: r,
		missingBibs: i
	};
}
// src/embed/project-files.ts
async function Ll(e, t) {
	let n = {}, r = Il({
		name: "main",
		source: e.source,
		bibFiles: e.bibFiles,
		images: []
	});
	for (let { path: e, bytes: t } of r.files) n[e.slice(r.folder.length + 1)] = new Blob([t]);
	let { names: i, graphicsPath: a } = Ml(e.source), o = /* @__PURE__ */ new Set();
	for (let t of i) {
		let n = Bi(t, Object.keys(e.images), a);
		n && o.add(n.name), n?.drawn && o.add(n.drawn);
	}
	for (let r of o) {
		let i = e.images[r];
		n[r] = i;
		let a = r.replace(/\.svg$/, "");
		if (!(a === r || e.images[`${a}.pdf`])) try {
			n[`${a}.png`] = await t(i);
		} catch (e) {
			throw Error(`“${r}” could not be drawn as a PNG: ${e instanceof Error ? e.message : String(e)}`, { cause: e });
		}
	}
	return n;
}
// src/util/zip.ts
var Rl = (() => {
	let e = /* @__PURE__ */ new Uint32Array(256);
	for (let t = 0; t < 256; t++) {
		let n = t;
		for (let e = 0; e < 8; e++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
		e[t] = n >>> 0;
	}
	return e;
})();
function zl(e) {
	let t = 4294967295;
	for (let n of e) t = Rl[(t ^ n) & 255] ^ t >>> 8;
	return (t ^ 4294967295) >>> 0;
}
// src/embed/png.ts
var Bl = 300, Vl = 8192;
function Hl(e) {
	let t = Math.max(e.widthBp, e.heightBp), n = Math.max(1, Math.min(Bl, Math.floor(Vl * 72 / t))), r = (e) => Math.max(1, Math.round(e * n / 72));
	return {
		width: r(e.widthBp),
		height: r(e.heightBp),
		dpi: n
	};
}
function Ul(e, t) {
	let n = /* @__PURE__ */ new Uint8Array(21), r = new DataView(n.buffer), i = Math.round(t / .0254);
	r.setUint32(0, 9), n.set([
		112,
		72,
		89,
		115
	], 4), r.setUint32(8, i), r.setUint32(12, i), n[16] = 1, r.setUint32(17, zl(n.subarray(4, 17)));
	let a = new Uint8Array(e.length + n.length);
	return a.set(e.subarray(0, 33)), a.set(n, 33), a.set(e.subarray(33), 33 + n.length), a;
}
// src/embed/svg-to-png.ts
async function Wl(e) {
	let t = await e.text(), n = URL.createObjectURL(new Blob([t], { type: "image/svg+xml" }));
	try {
		let e = new Image();
		e.src = n, await e.decode();
		let r = Al(t), { width: i, height: a, dpi: o } = Hl({
			widthBp: r?.widthBp ?? e.naturalWidth * .75,
			heightBp: r?.heightBp ?? e.naturalHeight * .75
		}), s = document.createElement("canvas");
		s.width = i, s.height = a;
		let c = s.getContext("2d");
		if (!c) throw Error("this browser gave no canvas");
		c.drawImage(e, 0, 0, i, a);
		let l = await new Promise((e) => s.toBlob(e, "image/png"));
		if (!l) throw Error("the browser could not encode it");
		let u = Ul(new Uint8Array(await l.arrayBuffer()), o);
		return new Blob([u], { type: "image/png" });
	} finally {
		URL.revokeObjectURL(n);
	}
}
// src/util/debounce.ts
function Gl(e, t) {
	let n;
	return (...r) => {
		n !== void 0 && clearTimeout(n), n = setTimeout(() => {
			n = void 0, e(...r);
		}, t);
	};
}
// src/embed/upgrade-properties.ts
function Kl(e, t) {
	let n = e;
	for (let r of t) {
		if (!Object.prototype.hasOwnProperty.call(e, r)) continue;
		let t = n[r];
		delete n[r], n[r] = t;
	}
}
// src/components/preview-zoom/preview-zoom.html?raw
var ql = "<div class=\"zoom-bar\" role=\"group\" aria-label=\"Zoom\">\n  <button\n    type=\"button\"\n    class=\"zoom-button zoom-out\"\n    aria-label=\"Zoom out\"\n    title=\"Zoom out (Ctrl/⌘ −, in the preview)\"\n  >\n    <span aria-hidden=\"true\">−</span>\n  </button>\n  <select class=\"zoom-level\" aria-label=\"Zoom level\"></select>\n  <button\n    type=\"button\"\n    class=\"zoom-button zoom-in\"\n    aria-label=\"Zoom in\"\n    title=\"Zoom in (Ctrl/⌘ +, in the preview)\"\n  >\n    <span aria-hidden=\"true\">+</span>\n  </button>\n</div>\n", Jl = "/* Also used in <latex-document>, whose host has none of the app's colours:\n   each has its light value to fall back on. */\n:host {\n  display: block;\n  flex: none;\n}\n\n:host .zoom-bar {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 0.25rem;\n  padding: 0.125rem 0.5rem;\n  border-bottom: 1px solid var(--boba-border, #e2e8f0);\n  background: var(--boba-surface, #f8fafc);\n  color: var(--boba-text, #0f172a);\n}\n\n:host .zoom-button {\n  width: 1.75rem;\n  height: 1.75rem;\n  padding: 0;\n  border: none;\n  border-radius: 0.375rem;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  font-size: 1.1rem;\n  line-height: 1;\n  cursor: pointer;\n}\n\n:host .zoom-button:hover:not(:disabled) {\n  background: var(--boba-border, #e2e8f0);\n}\n\n:host .zoom-button:disabled {\n  opacity: 0.4;\n  cursor: default;\n}\n\n:host .zoom-level {\n  /* One width, so the buttons stay put as the percentage changes. */\n  width: 9.5rem;\n  height: 1.75rem;\n  padding: 0 0.25rem;\n  border: 1px solid var(--boba-border, #e2e8f0);\n  border-radius: 0.375rem;\n  background: var(--boba-bg, #ffffff);\n  color: inherit;\n  font: inherit;\n  font-size: 0.8125rem;\n}\n\n:host .zoom-button:focus-visible,\n:host .zoom-level:focus-visible {\n  outline: 2px solid var(--boba-accent, #334155);\n  outline-offset: 1px;\n}\n", Yl = {
	auto: "Automatic",
	width: "Page width",
	text: "Text width"
}, Xl = class extends we {
	static tagName = "preview-zoom";
	constructor() {
		super(ql, Jl);
	}
	connect(e) {
		let t = this.querySelector(".zoom-out"), n = this.querySelector(".zoom-in"), r = this.querySelector(".zoom-level"), i = Object.entries(Yl).map(([e, t]) => new Option(t, e)), a = new Option("", "between");
		a.hidden = !0, r.replaceChildren(...i, ...Ic.map((e) => new Option(Gc(e), String(e))), a);
		let o = () => {
			let { zoom: o, scale: s } = e;
			for (let e of i) {
				let t = Yl[e.value];
				e.textContent = e.value === o ? `${t} (${Gc(s)})` : t;
			}
			a.textContent = Gc(s), r.value = String(o), r.selectedIndex < 0 && (r.value = a.value), t.disabled = s <= Lc, n.disabled = s >= 4;
		};
		t.addEventListener("click", () => e.stepZoom(-1)), n.addEventListener("click", () => e.stepZoom(1)), r.addEventListener("change", () => e.setZoom(Wc(r.value))), e.addEventListener("zoom", o), o();
	}
};
customElements.get(Xl.tagName) || customElements.define(Xl.tagName, Xl);
// src/components/latex-document/latex-document.html?raw
var Zl = "<preview-zoom></preview-zoom>\n<!--\n  srcdoc gives the preview a doctype, so it (and the printed PDF) is laid out\n  in standards mode; a bare about:blank iframe is in quirks mode.\n-->\n<iframe\n  class=\"frame\"\n  title=\"Document preview\"\n  srcdoc=\"<!doctype html><html lang='en'><head></head><body></body></html>\"\n></iframe>\n", Ql = ":host {\n  display: flex;\n  flex-direction: column;\n}\n\n:host .frame {\n  flex: 1;\n  min-height: 0;\n  width: 100%;\n  border: none;\n  background: #e5e7eb;\n}\n", $l = 150, eu = class extends we {
	static tagName = "latex-document";
	preview = null;
	#e = "";
	#t = {};
	#n = {};
	#r = {};
	#i = new jl();
	#a = "auto";
	#o = Promise.resolve();
	#s = null;
	#c = Gl(() => this.preview?.render(), $l);
	constructor() {
		super(Zl, Ql);
	}
	get source() {
		return this.#e;
	}
	set source(e) {
		e !== this.#e && (this.#e = e, this.#c());
	}
	get bibFiles() {
		return this.#t;
	}
	set bibFiles(e) {
		this.#t = e, this.#c();
	}
	get images() {
		return this.#n;
	}
	set images(e) {
		this.#n = e, this.isConnected && this.#l();
	}
	#l() {
		let e = this.#n;
		this.#o = this.#i.update(e).then((t) => {
			this.#n === e && this.isConnected && (this.#r = t, this.#c());
		}, (e) => console.warn("The images could not be read.", e));
	}
	connectedCallback() {
		let e = this.preview !== null;
		super.connectedCallback(), e && this.#u();
	}
	disconnectedCallback() {
		queueMicrotask(() => {
			this.isConnected || (this.preview?.stop(), this.#r = {}, this.#i.update({}));
		});
	}
	get zoom() {
		return this.#a;
	}
	set zoom(e) {
		let t = Wc(String(e));
		this.preview ? this.preview.setZoom(t) : this.#a = t;
	}
	#u() {
		this.#l(), this.#s = this.preview.start();
	}
	init() {
		Kl(this, [
			"source",
			"bibFiles",
			"images",
			"zoom"
		]), this.preview = new Cl(this.querySelector("iframe"), () => ({
			source: this.#e,
			bibFiles: this.#t,
			images: this.#r
		}), (e, t) => this.dispatchEvent(new CustomEvent("latex-rendered", {
			bubbles: !0,
			detail: {
				source: e,
				diagnostics: t.diagnostics,
				renderDiagnostics: t.renderDiagnostics,
				title: t.title || "document",
				figures: t.graphics.used,
				missingFigures: t.graphics.missing
			}
		}))), this.preview.onFigureOpen = (e) => this.dispatchEvent(new CustomEvent("latex-figure-open", {
			bubbles: !0,
			detail: { name: e }
		}));
		let { preview: e } = this;
		e.setZoom(this.#a), this.querySelector("preview-zoom").connect(e), e.addEventListener("zoom", () => {
			let { zoom: t, scale: n } = e;
			t !== this.#a && (this.#a = t, this.dispatchEvent(new CustomEvent("latex-zoom", {
				bubbles: !0,
				detail: {
					zoom: t,
					scale: n
				}
			})));
		}), this.#u();
	}
	async ready() {
		await this.#s;
		let e;
		do
			await (e = this.#o);
		while (e !== this.#o);
		await this.preview?.loadFor(this.#e), this.preview?.render();
	}
	async print(e = {}) {
		await this.ready(), await this.preview?.print(e);
	}
	projectFiles() {
		return Ll({
			source: this.#e,
			bibFiles: this.#t,
			images: this.#n
		}, Wl);
	}
};
customElements.get(eu.tagName) || customElements.define(eu.tagName, eu);
// src/core/store.ts
var tu = class extends EventTarget {
	state;
	constructor(e) {
		super(), this.state = { ...e };
	}
	getState() {
		return { ...this.state };
	}
	setState(e) {
		this.state = {
			...this.state,
			...e
		}, this.dispatchEvent(new CustomEvent("change", { detail: this.getState() }));
	}
};
// src/comments/anchors.ts
function nu(e, t) {
	let n = t.offset + t.removed, r = t.inserted - t.removed, i = e.start < t.offset ? e.start : e.start >= n ? e.start + r : t.offset + t.inserted, a = e.end <= t.offset ? e.end : e.end >= n ? e.end + r : t.offset;
	return {
		...e,
		start: Math.min(i, a),
		end: a
	};
}
// src/changes/changes.ts
function ru(e, t) {
	let n = e;
	for (let e of [...t].sort((e, t) => t.start - e.start)) n = n.slice(0, e.start) + e.text + n.slice(e.end);
	return n;
}
function iu(e, t, n, r) {
	let i = "", a = n;
	for (let n of t) i += e.slice(a, n.start) + n.old, a = n.end;
	return i + e.slice(a, r);
}
var au = (e, t) => iu(e, t, 0, e.length), ou = (e, t) => e.author === t.author && e.name === t.name && e.role === t.role && (t.group === void 0 || e.group === t.group), su = (e, t) => e.start < t.end && e.end > t.start;
function cu(e, t, n, r) {
	let i = -1, a = -1;
	for (let [t, o] of e.entries()) (su(o, n) || n.start === n.end && o.start < n.start && n.start < o.end || ou(o, r) && o.start <= n.end && o.end >= n.start) && (i < 0 && (i = t), a = t);
	let o = n.start, s = n.end;
	if (i < 0) i = e.findIndex((e) => e.end > n.start), i < 0 && (i = e.length), a = i - 1;
	else for (;;) if (o = Math.min(o, e[i].start), s = Math.max(s, e[a].end), i > 0 && e[i - 1].end > o) i--;
	else if (a + 1 < e.length && e[a + 1].start < s) a++;
	else break;
	let c = e.slice(i, a + 1), l = n.text.length - (n.end - n.start), u = iu(t, c, o, s), d = t.slice(o, n.start) + n.text + t.slice(n.end, s), f = c.length === 1 && !ou(c[0], r) ? c[0] : null, p = f && f.start <= n.start && n.end <= f.end, m = c.find((e) => ou(e, r)), h = m?.id ?? r.newId(), g = p ? {
		...f,
		end: s + l
	} : {
		id: h,
		group: r.group ?? m?.group ?? h,
		start: o,
		end: s + l,
		old: u,
		author: r.author,
		...r.name ? { name: r.name } : {},
		...r.role ? { role: r.role } : {},
		at: r.at,
		...r.note ? { note: r.note } : {}
	};
	return [
		...e.slice(0, i),
		...u === d ? [] : [g],
		...e.slice(a + 1).map((e) => ({
			...e,
			start: e.start + l,
			end: e.end + l
		}))
	];
}
function lu(e, t) {
	return e.map((e) => nu(e, {
		offset: t.start,
		removed: t.end - t.start,
		inserted: t.text.length
	})).filter((e) => e.old !== "" || e.end > e.start);
}
function uu(e, t, n, r) {
	let i = e, a = t;
	for (let e of [...n].sort((e, t) => t.start - e.start)) {
		let t = r && e.end > e.start && e.text ? pe(a.slice(e.start, e.end), e.text).map((t) => ({
			start: e.start + t.start,
			end: e.start + t.end,
			text: t.text
		})) : [e];
		for (let e of t.reverse()) i = r ? cu(i, a, e, r) : lu(i, e), a = ru(a, [e]);
	}
	return i;
}
function du(e, t) {
	let n = [], r = [], i = 0;
	for (let a of e) {
		if (!t(a)) {
			r.push({
				...a,
				start: a.start + i,
				end: a.end + i
			});
			continue;
		}
		let e = n.at(-1);
		e && e.end === a.start ? (e.end = a.end, e.text += a.old) : n.push({
			start: a.start,
			end: a.end,
			text: a.old
		}), i += a.old.length - (a.end - a.start);
	}
	return {
		edits: n,
		rest: r
	};
}
function fu(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = t.get(n.group);
		e ? e.changes.push(n) : t.set(n.group, {
			id: n.group,
			changes: [n],
			author: n.author,
			...n.name ? { name: n.name } : {},
			...n.role ? { role: n.role } : {},
			at: n.at,
			...n.note ? { note: n.note } : {}
		});
	}
	return [...t.values()];
}
var pu = (e) => typeof e == "object" && !!e && !Array.isArray(e), mu = (e) => typeof e == "number" && Number.isFinite(e);
function hu(e, t, n) {
	if (!pu(e)) return null;
	let { id: r, group: i, start: a, end: o, old: s, author: c, name: l, role: u, at: d, note: f } = e;
	if (typeof r != "string" || typeof i != "string" || !Number.isInteger(a) || !Number.isInteger(o)) return null;
	let [p, m] = [a, o];
	return p < t || m < p || m > n || typeof s != "string" || !mu(d) || c !== "you" && c !== "assistant" && c !== "reviewer" || f !== void 0 && typeof f != "string" || l !== void 0 && typeof l != "string" ? null : {
		id: r,
		group: i,
		start: p,
		end: m,
		old: s,
		author: c,
		...l === void 0 ? {} : { name: l },
		...ne(u) ? { role: u } : {},
		at: d,
		...f === void 0 ? {} : { note: f }
	};
}
function gu(e) {
	if (!pu(e) || typeof e.documentId != "string" || typeof e.source != "string" || !mu(e.updatedAt) || !Array.isArray(e.changes)) return null;
	let t = [];
	for (let n of e.changes) {
		let r = hu(n, t.at(-1)?.end ?? 0, e.source.length);
		r && t.push(r);
	}
	return {
		documentId: e.documentId,
		source: e.source,
		tracking: e.tracking === !0,
		changes: t,
		updatedAt: e.updatedAt
	};
}
// src/changes/changes-controller.ts
var _u = class {
	map = /* @__PURE__ */ new Map();
	async get(e) {
		return this.map.get(e);
	}
	async put(e) {
		this.map.set(e.documentId, e);
	}
	async delete(e) {
		this.map.delete(e);
	}
	async all() {
		return [...this.map.values()];
	}
}, vu = 500, yu = 2e3;
function bu(e, t) {
	let n = Math.min(e.length, t.length), r = 0;
	for (; r < n && e[r] === t[r];) r++;
	let i = 0;
	for (; i < n - r && e.at(-1 - i) === t.at(-1 - i);) i++;
	return {
		start: r,
		end: e.length - i,
		text: t.slice(r, t.length - i)
	};
}
var xu = class {
	store = new tu({
		documentId: null,
		source: "",
		tracking: !1,
		changes: [],
		focus: null
	});
	deps;
	timer = null;
	loaded = null;
	stored = !1;
	updatedAt = 0;
	history = /* @__PURE__ */ new Map();
	version = null;
	making = null;
	constructor(e) {
		this.deps = e;
	}
	async openDocument(e, t) {
		let n = this.flush();
		this.loaded = null, this.stored = !1, this.updatedAt = 0, this.history.clear(), this.store.setState({
			documentId: e,
			source: t,
			tracking: !1,
			changes: [],
			focus: null
		}), await n;
		let r = gu(await this.deps.store.get(e)), i = this.store.getState();
		i.documentId === e && (this.loaded = e, this.stored = r !== null, r && (this.updatedAt = r.updatedAt, this.show(r.source === i.source ? r.changes : uu(r.changes, r.source, [bu(r.source, i.source)], null), { tracking: r.tracking })));
	}
	async setTracking(e) {
		this.touch(), this.store.setState({ tracking: e }), await this.flush();
	}
	applyEdits(e, t, n) {
		let r = this.store.getState(), { making: i } = this, a = n.undoing && this.history.get(n.version), o;
		if (a) o = a;
		else if (i && "changes" in i) o = i.changes;
		else {
			let t = i ? i.by : r.tracking ? this.by({ author: "you" }) : null;
			o = uu(r.changes, r.source, e, t);
		}
		this.version = n.version, (o.length || r.changes.length) && this.touch(), this.show(o, { source: t }), this.saveLater();
	}
	sourceReplaced(e, t) {
		let n = this.store.getState();
		this.history.clear(), this.version = t, this.show(n.source === e ? n.changes : uu(n.changes, n.source, [bu(n.source, e)], null), { source: e }), this.saveLater();
	}
	suggest(e) {
		return this.make(e, this.by(e, this.deps.newId()));
	}
	passage(e) {
		let { source: t, changes: n } = this.store.getState(), r = n.filter((t) => t.group === e);
		if (!r.length) return null;
		let { start: i } = r[0], { end: a } = r.at(-1);
		return {
			start: i,
			end: a,
			was: iu(t, r, i, a),
			now: t.slice(i, a)
		};
	}
	revise(e, t, n) {
		let r = this.passage(e);
		if (!r) return "That change has been accepted or rejected.";
		if (t === r.now) return "That is already its text.";
		if (t === r.was) return "That is the text from before the change: the author can reject it.";
		let { source: i, changes: a } = this.store.getState(), o = pe(r.now, t).map((e) => ({
			start: r.start + e.start,
			end: r.start + e.end,
			text: e.text
		})), s = a.find((t) => t.group === e)?.role, c = uu(a, i, o, this.by({
			author: "assistant",
			role: s,
			note: n
		}, e)).map((t) => t.group === e && n ? {
			...t,
			note: n
		} : t);
		return this.run(o, { changes: c }) ? (this.focus(e), null) : "The document can’t be edited now.";
	}
	isLoaded() {
		return this.loaded !== null;
	}
	edit(e) {
		let { tracking: t } = this.store.getState();
		return this.make(e, t ? this.by(e, this.deps.newId()) : null);
	}
	importChanges(e) {
		let t = this.store.getState(), n = e.flatMap((e) => {
			let t = {
				author: "reviewer",
				name: e.name,
				at: e.at,
				newId: this.deps.newId,
				group: this.deps.newId()
			};
			return e.edits.map((e) => ({
				edit: e,
				by: t
			}));
		}).sort((e, t) => t.edit.start - e.edit.start), { changes: r, source: i } = t;
		for (let { edit: e, by: t } of n) r = uu(r, i, [e], t), i = ru(i, [e]);
		return n.length > 0 && this.run(n.map(({ edit: e }) => e), { changes: r });
	}
	async accept(e) {
		await this.keep((t) => t.group !== e);
	}
	async acceptAll() {
		await this.keep(() => !1);
	}
	reject(e) {
		return this.putBack((t) => t.group === e);
	}
	rejectAll() {
		return this.putBack(() => !0);
	}
	focus(e) {
		e !== this.store.getState().focus && this.store.setState({ focus: e });
	}
	caretAt(e) {
		let t = this.store.getState().changes.find((t) => t.start <= e && e <= t.end);
		this.focus(t?.group ?? null);
	}
	async flush() {
		this.timer && clearTimeout(this.timer), this.timer = null;
		let { documentId: e, source: t, tracking: n, changes: r } = this.store.getState();
		e && this.loaded === e && (this.stored || n || r.length) && (this.stored = !0, await this.deps.store.put({
			documentId: e,
			source: r.length ? t : "",
			tracking: n,
			changes: r,
			updatedAt: this.updatedAt
		}));
	}
	release(e) {
		this.loaded === e && (this.loaded = null);
	}
	async forget(e) {
		this.release(e), await this.deps.store.delete(e);
	}
	by(e, t) {
		return {
			author: e.author,
			...e.role ? { role: e.role } : {},
			at: this.deps.now(),
			newId: this.deps.newId,
			...t ? { group: t } : {},
			...e.note ? { note: e.note } : {}
		};
	}
	make(e, t) {
		let { source: n } = this.store.getState();
		if (e.start < 0 || e.end < e.start || e.end > n.length) return !1;
		let r = pe(n.slice(e.start, e.end), e.text).map((t) => ({
			start: e.start + t.start,
			end: e.start + t.end,
			text: t.text
		}));
		return !r.length || !this.run(r, { by: t }) ? !1 : (t?.group && this.focus(t.group), !0);
	}
	putBack(e) {
		let { changes: t } = this.store.getState(), { edits: n, rest: r } = du(t, e);
		return n.length > 0 && this.run(n, { changes: r });
	}
	run(e, t) {
		this.making = t;
		try {
			return this.deps.edit(e);
		} finally {
			this.making = null;
		}
	}
	async keep(e) {
		this.touch(), this.show(this.store.getState().changes.filter(e)), await this.flush();
	}
	show(e, t = {}) {
		this.version !== null && (this.history.delete(this.version), this.history.set(this.version, e), this.history.size > yu && this.history.delete(this.history.keys().next().value));
		let { focus: n } = this.store.getState();
		this.store.setState({
			...t,
			changes: e,
			focus: fu(e).some((e) => e.id === n) ? n : null
		});
	}
	touch() {
		this.updatedAt = this.deps.now();
	}
	saveLater() {
		this.timer && clearTimeout(this.timer), this.timer = setTimeout(() => void this.flush(), vu), this.timer.unref?.();
	}
};
// src/store/diagnostics-merge.ts
function Su({ source: e, diagnostics: t }, n) {
	if (e === n) return t;
	if (!t.length) return [];
	let r = bu(e, n), i = n.length - e.length;
	return t.flatMap(({ fixes: e, ...t }) => {
		let { start: n, end: a } = t.range;
		return a <= r.start ? [t] : n >= r.end ? [{
			...t,
			range: {
				start: n + i,
				end: a + i
			}
		}] : [];
	});
}
function Cu(e, t) {
	let n = e.language ? [e, e.language] : [e];
	if (n.some((e) => e.source !== t)) return null;
	let r = /* @__PURE__ */ new Set();
	return [...n.flatMap((e) => e.diagnostics), ...e.extensions ? Su(e.extensions, t) : []].filter((e) => {
		let t = `${e.code} ${e.range.start} ${e.range.end} ${e.message}`;
		return !r.has(t) && (r.add(t), !0);
	}).sort((e, t) => e.range.start - t.range.start || e.range.end - t.range.end || e.code.localeCompare(t.code));
}
// src/latex/lint/style.ts
var wu = (e, t) => e && Object.hasOwn(e.rules, t) ? e.rules[t] : void 0;
function Tu(e, t) {
	return !t || !Object.keys(t.rules).length ? e : e.flatMap((e) => {
		let n = wu(t, e.code);
		return n === "off" ? [] : [n ? {
			...e,
			severity: n
		} : e];
	});
}
// src/latex/lint/prose.ts
var Eu = /* @__PURE__ */ new Set([
	"documentclass",
	"usepackage",
	"RequirePackage",
	"includegraphics",
	"graphicspath",
	"input",
	"include",
	"lstset",
	"lstdefinestyle",
	"lstinputlisting",
	"hspace",
	"vspace",
	"setlength",
	"addtolength",
	"setcounter",
	"addtocounter",
	"newcommand",
	"renewcommand",
	"providecommand",
	"newenvironment",
	"cmidrule",
	"cline",
	"pagestyle",
	"thispagestyle",
	"pagenumbering"
]), Du = /* @__PURE__ */ new Map([["multicolumn", 2], ["href", 1]]);
function Ou(e, t, n) {
	return Eu.has(e.name) ? !1 : t ? !0 : !c(e.name)?.raw && n >= (Du.get(e.name) ?? 0);
}
function ku(e) {
	if (!e.some((e) => e.kind === "command" && e.name === "cmidrule")) return e;
	let t = !1;
	return e.filter((e) => {
		if (e.kind === "command") t = e.name === "cmidrule";
		else if (t && e.kind === "group") return t = !1, !1;
		else if (t && e.kind === "text") return !/^\([lr]*\)$/.test(e.value);
		return !0;
	});
}
var Au = /* @__PURE__ */ new WeakMap();
function ju(e) {
	let t = Au.get(e);
	if (t) return t;
	let n = [], r = (e) => {
		let t = [], i = () => {
			t.length && n.push(t), t = [];
		};
		for (let n of ku(e)) switch (n.kind) {
			case "parbreak":
				i();
				break;
			case "command": {
				t.push(n);
				let e = 0;
				for (let t of n.args) Ou(n, t.optional, e) && r(t.children), t.optional || e++;
				break;
			}
			case "group":
				t.push(n), r(n.children);
				break;
			case "environment":
				i(), n.mathMode || r(n.children);
				break;
			default: t.push(n);
		}
		i();
	};
	return r(e.children), Au.set(e, n), n;
}
// src/latex/lint/flat-text.ts
var Mu = "￼", Nu = /* @__PURE__ */ new Set([
	"emph",
	"textbf",
	"textit",
	"textrm",
	"textsf",
	"texttt",
	"textsc",
	"textnormal",
	"text",
	"mbox",
	"underline",
	"ensuremath",
	"mathrm",
	"mathit",
	"mathbf",
	"mathsf"
]), Pu = {
	"%": "%",
	chi: "χ",
	mu: "µ",
	circ: "°",
	textdegree: "°",
	lt: "<",
	gt: ">",
	left: "",
	right: "",
	bfseries: "",
	itshape: "",
	centering: ""
}, Fu = /* @__PURE__ */ new Set([
	"chapter",
	"section",
	"subsection",
	"subsubsection",
	"paragraph",
	"item",
	"par"
]);
function Iu(t) {
	let n = [], r = "", i = [], a = () => {
		if (r.trim()) {
			let e = i;
			n.push({
				text: r,
				range: (t, n) => ({
					start: e[t].start,
					end: e[n - 1].end
				})
			});
		}
		r = "", i = [];
	}, o = (e, t) => {
		r += e;
		for (let n = 0; n < e.length; n++) i.push(t);
	}, s = (e) => n.push(...Iu(e)), c = (t) => {
		for (let n of ku(t)) switch (n.kind) {
			case "text":
				for (let e = 0; e < n.value.length; e++) {
					let t = n.range.start + e;
					o(n.value[e], {
						start: t,
						end: t + 1
					});
				}
				break;
			case "space":
				o(" ", n.range);
				break;
			case "parbreak":
				a();
				break;
			case "comment": break;
			case "special":
				n.char === "~" ? o(" ", n.range) : (n.char === "&" || n.char === "#") && o(Mu, n.range);
				break;
			case "group":
			case "math":
				c(n.children);
				break;
			case "environment":
				a(), c(n.children), a();
				break;
			case "command": {
				if (Fu.has(n.name) && a(), Nu.has(n.name)) {
					for (let e of n.args) c(e.children);
					break;
				}
				let t = Pu[n.name] ?? (e[n.name] === void 0 ? Mu : " ");
				o(t, n.range);
				let r = 0;
				for (let e of n.args) Ou(n, e.optional, r) && s(e.children), e.optional || r++;
				break;
			}
			default: o(Mu, n.range);
		}
	};
	return c(t), a(), n;
}
var Lu = /* @__PURE__ */ new WeakMap();
function Ru(e) {
	let t = Lu.get(e);
	return t || Lu.set(e, t = Iu(e.children)), t;
}
var zu = String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)`, Bu = String.raw`(?:\d*\.\d+|\d+)`, Z = (e) => Number(e.replaceAll(",", "")), Vu = (e) => e.split(".")[1]?.length ?? 0, Hu = (e) => .5 * 10 ** -e, Uu = /* @__PURE__ */ new Set([
	"tabular",
	"tabular*",
	"tabularx",
	"longtable"
]), Wu = /* @__PURE__ */ new Set([
	"hline",
	"cline",
	"toprule",
	"midrule",
	"bottomrule",
	"cmidrule",
	"addlinespace"
]), Gu = (e) => e.kind === "command" && Wu.has(e.name);
function Ku(e) {
	let t = Iu(e), n = t.map((e) => e.text.trim()).join(" "), r = t.length === 1 ? /^\s*([-−]?)((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)\s*(%?)\s*$/.exec(t[0].text) : null;
	if (!r) return {
		text: n,
		number: null
	};
	let i = r[2].replaceAll(",", ""), a = t[0].text.search(/\S/);
	return {
		text: n,
		number: {
			value: Z(i) * (r[1] ? -1 : 1),
			decimals: Vu(i),
			significant: i.replace(".", "").replace(/^0+/, "").length,
			percent: r[3] === "%",
			text: `${r[1] && "-"}${i}${r[3]}`,
			range: t[0].range(a, t[0].text.trimEnd().length)
		}
	};
}
var qu = /* @__PURE__ */ new WeakMap();
function Ju(e) {
	let t = qu.get(e);
	if (t) return t;
	let n = Ci(e.children).map(({ cells: e }) => {
		let t = [];
		for (let n of e) {
			let e = ku(n).filter((e) => !Gu(e)), r = e.find((e) => e.kind === "command" && e.name === "multicolumn");
			if (r?.kind !== "command") {
				t.push(Ku(e));
				continue;
			}
			let [i, , a] = r.args.filter((e) => !e.optional);
			t.push(Ku(a?.children ?? []));
			let o = Number(Ku(i?.children ?? []).text);
			for (let e = 1; e < o; e++) t.push(void 0);
		}
		return t;
	}).filter((e) => e.some((e) => e?.text));
	return qu.set(e, n), n;
}
function Yu(e) {
	let t = [];
	return b(e, (e) => {
		e.kind === "environment" && Uu.has(e.name) && t.push(Ju(e));
	}), t;
}
var Xu = (e) => Math.max(0, ...e.map((e) => e.length));
function Zu(e, t) {
	let n = e.map((e) => e[t]?.number ?? null), r = n.findIndex((e) => e !== null);
	if (r < 0) return null;
	let i = n.slice(r).filter((e) => e !== null);
	return i.length === n.length - r ? i : null;
}
// src/latex/lint/sentences.ts
var Qu = /* @__PURE__ */ new WeakMap();
function $u(e) {
	let t = Qu.get(e);
	if (t) return t;
	let n = [], r = 0;
	b(e, (e) => {
		e.kind === "environment" && (Uu.has(e.name) ? n.push(e.range) : e.name === "document" && (r = e.range.start));
	});
	let i = Ru(e).filter((e) => {
		let { start: t } = e.range(0, 1);
		return t >= r && !n.some((e) => t >= e.start && t < e.end);
	});
	return Qu.set(e, i), i;
}
var ed = /[\p{L}\p{N}](?:[\p{L}\p{N}'’]|[-.,](?=[\p{L}\p{N}]))*/gu, td = (e) => e.match(ed)?.length ?? 0, nd = (e) => e.toLowerCase().replace(/’/g, "'").replace(/\s+/g, " "), rd = /* @__PURE__ */ new WeakMap();
function id(e) {
	let t = rd.get(e);
	if (t) return t;
	let n = [...e.banned].sort((e, t) => t.phrase.length - e.phrase.length), r = n.map(({ phrase: e }) => e.replace(/[.*+?^${}()|[\]\\/-]/g, "\\$&").replace(/['’]/g, "['’]").replace(/\s+/g, "\\s+")), i = {
		pattern: RegExp(`(?<![\\p{L}\\p{N}])(?:${r.join("|")})(?![\\p{L}\\p{N}])`, "giu"),
		byText: new Map(n.map((e) => [nd(e.phrase), e]))
	};
	return rd.set(e, i), i;
}
var ad = {
	meta: {
		code: "lint/banned-phrase",
		severity: "warning",
		description: "Avoid the words and phrases the style profile lists."
	},
	check(e, { source: t, style: n }) {
		if (!n?.banned.length) return [];
		let { pattern: r, byText: i } = id(n), a = [];
		for (let o of $u(e)) for (let e of o.text.matchAll(r)) {
			let r = i.get(nd(e[0]));
			if (!r) continue;
			let s = o.range(e.index, e.index + e[0].length), c = /^\p{Lu}/u.test(e[0]) ? r.instead.replace(/^./u, (e) => e.toUpperCase()) : r.instead, l = !/[\\{}$%]/.test(t.slice(s.start, s.end));
			a.push({
				range: s,
				severity: this.meta.severity,
				code: this.meta.code,
				message: `${n.name || "Your style"} avoids “${e[0]}”.${c ? ` Write “${c}”.` : ""}`,
				source: "lint",
				...c && l ? { fixes: [{
					title: `Change to “${c}”`,
					edits: [{
						range: s,
						text: c
					}]
				}] } : {}
			});
		}
		return a;
	}
}, od = /[^\s](?:[^.!?]|[.!?](?=[^\s”’')]))*[.!?]*/g, sd = {
	meta: {
		code: "lint/long-sentence",
		severity: "warning",
		description: "Keep sentences within the style profile’s length."
	},
	check(e, { style: t }) {
		let n = t?.sentenceWords;
		if (!n) return [];
		let r = [];
		for (let i of $u(e)) for (let e of i.text.matchAll(od)) {
			let a = td(e[0]);
			a <= n || r.push({
				range: i.range(e.index, e.index + e[0].trimEnd().length),
				severity: this.meta.severity,
				code: this.meta.code,
				message: `This sentence has ${a} words; ${t.name || "your style"} allows ${n}.`,
				source: "lint"
			});
		}
		return r;
	}
};
// src/latex/sections.ts
function cd(e) {
	let t = e.args.find((e) => !e.optional);
	return E(t?.children ?? []).replace(/\s+/g, " ").trim();
}
function ld(e, t) {
	let n = [], r = (e) => {
		for (let t of e) t.kind === "command" && /^(chapter|section)$/.test(t.name) ? n.push(t) : t.kind === "environment" && !t.mathMode && r(t.children);
	};
	r(e.children);
	let i = n.some((e) => e.name === "chapter") ? n.filter((e) => e.name === "chapter") : n;
	return i.length ? [{
		title: "Front matter",
		range: {
			start: 0,
			end: i[0].range.start
		}
	}, ...i.map((e, n) => ({
		title: cd(e) || "Untitled section",
		range: {
			start: e.range.start,
			end: i[n + 1]?.range.start ?? t.length
		}
	}))] : [{
		title: "Document",
		range: {
			start: 0,
			end: t.length
		}
	}];
}
// src/latex/lint/rules/em-dashes.ts
var ud = {
	meta: {
		code: "lint/em-dashes",
		severity: "warning",
		description: "Use em dashes no more often than the style profile allows."
	},
	check(e, { source: t, style: n }) {
		let r = n?.emDashes ?? null;
		if (r === null) return [];
		let i = $u(e);
		return ld(e, t).flatMap(({ range: e }) => {
			let t = 0, a = [];
			for (let n of i) {
				let { start: r } = n.range(0, 1);
				if (!(r < e.start || r >= e.end)) {
					t += td(n.text);
					for (let e of n.text.matchAll(/---|—/g)) a.push(n.range(e.index, e.index + e[0].length));
				}
			}
			let o = Math.floor(r * Math.max(t, 1e3) / 1e3);
			return a.length <= o ? [] : [{
				range: a[o],
				severity: this.meta.severity,
				code: this.meta.code,
				message: `This section has ${a.length} em ${a.length === 1 ? "dash" : "dashes"} in ${t} words; ${n.name || "your style"} allows ${o}.`,
				source: "lint"
			}];
		});
	}
}, dd = /* @__PURE__ */ new Set([
	"chapter",
	"section",
	"subsection"
]), fd = {
	abstract: "abstract",
	thebibliography: "references",
	bibliography: "references",
	tableofcontents: "contents"
}, pd = (e) => e.toLowerCase().replace(/^[\d.\s]+/, "").replace(/\s+/g, " ").trim(), md = (e, t) => e.some((e) => {
	let n = e.indexOf(t);
	return n === 0 || n > 0 && /[^\p{L}]/u.test(e[n - 1]);
}), hd = {
	meta: {
		code: "lint/required-section",
		severity: "warning",
		description: "Have the sections the style profile requires."
	},
	check(e, { source: t, style: n }) {
		if (!n?.sections.length) return [];
		let r = [];
		b(e, (e) => {
			(e.kind === "command" || e.kind === "environment") && (e.kind === "command" && dd.has(e.name) ? r.push(pd(cd(e))) : Object.hasOwn(fd, e.name) && r.push(fd[e.name]));
		}), r.includes("references") && r.push("bibliography");
		let i = Math.max(0, t.indexOf("\\begin{document}")), a = Math.min(t.length, i + 16);
		return n.sections.filter((e) => !e.split("/").map(pd).filter(Boolean).some((e) => md(r, e))).map((e) => ({
			range: {
				start: i,
				end: a
			},
			severity: this.meta.severity,
			code: this.meta.code,
			message: `${n.name || "Your style"} asks for a section called “${e.split("/").join("” or “")}”.`,
			source: "lint"
		}));
	}
}, gd = (e, t) => e.args.find((e) => e.optional === t), _d = [
	/^\d+pt$/,
	/paper$/,
	/^(?:one|two)side$/,
	/^(?:one|two)column$/
], vd = (e) => _d.findIndex((t) => t.test(e)), yd = {
	meta: {
		code: "lint/house-format",
		severity: "warning",
		description: "Use the document class, options and reference style the style profile sets."
	},
	check(e, { source: t, style: n }) {
		if (!n) return [];
		let { documentClass: r, classOptions: i, bibliographyStyles: a } = n;
		if (!r && !i.length && !a.length) return [];
		let o = [], s = n.name || "Your style", c = (e, t, n) => o.push({
			range: e.range,
			severity: this.meta.severity,
			code: this.meta.code,
			message: t,
			source: "lint",
			...n ? { fixes: [{
				title: n.title,
				edits: [{
					range: e.range,
					text: n.text
				}]
			}] } : {}
		});
		return b(e, (e) => {
			if (e.kind !== "command") return;
			let n = gd(e, !1), o = E(n?.children ?? []).trim();
			if (e.name === "bibliographystyle") {
				if (!a.length || a.includes(o)) return;
				let [t, ...n] = a;
				c(e, `${s} sets references with ${a.join(" or ")}, not ${o}.`, n.length ? void 0 : {
					title: `Change to ${t}`,
					text: `\\bibliographystyle{${t}}`
				});
			} else if (e.name === "documentclass") {
				r && o !== r && c(e, `${s} uses the ${r} class, not ${o}.`);
				let a = E(gd(e, !0)?.children ?? []).split(",").map((e) => e.trim()).filter(Boolean), l = i.filter((e) => !a.includes(e));
				if (!l.length || !n) return;
				let u = a.filter((e) => vd(e) < 0 || !l.some((t) => vd(t) === vd(e)));
				c(e, `${s} needs the class ${l.length === 1 ? "option" : "options"} ${l.join(", ")}.`, {
					title: `Add ${l.join(", ")}`,
					text: `\\documentclass[${[...u, ...l].join(",")}]${t.slice(n.range.start, n.range.end)}`
				});
			}
		}), o;
	}
}, bd = /* @__PURE__ */ new Set([
	"ref",
	"eqref",
	"pageref",
	"cite",
	"citep",
	"citealp",
	"citenum"
]), xd = {
	meta: {
		code: "lint/tie-before-ref",
		severity: "info",
		description: "Put a tie (~) before \\ref, \\eqref, \\pageref and parenthetical citations so they don’t start a line."
	},
	check(e) {
		let t = [];
		for (let n of ju(e)) for (let e = 1; e + 1 < n.length; e++) {
			let [r, i, a] = [
				n[e - 1],
				n[e],
				n[e + 1]
			];
			i.kind === "space" && a.kind === "command" && bd.has(a.name) && !a.star && [
				"text",
				"math",
				"group"
			].includes(r.kind) && t.push({
				range: i.range,
				severity: this.meta.severity,
				code: this.meta.code,
				message: `Use a tie (~) before \\${a.name} so the reference can’t start a new line.`,
				source: "lint",
				fixes: [{
					title: "Replace the space with ~",
					edits: [{
						range: i.range,
						text: "~"
					}]
				}]
			});
		}
		return t;
	}
};
// src/latex/lint/prose-matches.ts
function Sd(e, t, n) {
	let r = [];
	for (let i of ju(e)) for (let e of i) {
		if (e.kind !== "text") continue;
		let i = t.slice(e.range.start, e.range.end);
		for (let t of i.matchAll(n)) {
			let n = e.range.start + t.index;
			r.push({
				start: n,
				end: n + t[0].length,
				text: t[0],
				node: e
			});
		}
	}
	return r;
}
// src/latex/lint/rules/ellipsis.ts
var Cd = {
	meta: {
		code: "lint/ellipsis",
		severity: "info",
		description: "Write \\ldots rather than three full stops."
	},
	check(e, { source: t }) {
		return Sd(e, t, /(?<!\.)\.\.\.(?!\.)/g).map((e) => {
			let n = t[e.end] ?? "", r = /[\s\p{L}\p{N}]/u.test(n) ? "\\ldots{}" : "\\ldots", i = {
				start: e.start,
				end: e.end
			};
			return {
				range: i,
				severity: this.meta.severity,
				code: this.meta.code,
				message: "Use \\ldots for an ellipsis: “...” sets the dots too close.",
				source: "lint",
				fixes: [{
					title: `Replace with ${r}`,
					edits: [{
						range: i,
						text: r
					}]
				}]
			};
		});
	}
}, wd = {
	meta: {
		code: "lint/number-range-dash",
		severity: "info",
		description: "Use an en dash (--) between the numbers of a range."
	},
	check(e, { source: t }) {
		return Sd(e, t, /(?<![\p{L}\p{N}.-])\d+-\d+(?![\p{L}\p{N}-])/gu).map((e) => {
			let t = {
				start: e.start,
				end: e.end
			};
			return {
				range: t,
				severity: this.meta.severity,
				code: this.meta.code,
				message: `A range of numbers takes an en dash: ${e.text.replace("-", "--")}.`,
				source: "lint",
				fixes: [{
					title: "Use an en dash (--)",
					edits: [{
						range: t,
						text: e.text.replace("-", "--")
					}]
				}]
			};
		});
	}
}, Td = {
	meta: {
		code: "lint/straight-quote",
		severity: "warning",
		description: "Write `` and '' for double quotes, not \"."
	},
	check(e, { source: t }) {
		return Sd(e, t, /"/g).map((e) => {
			let n = t.slice(0, e.start).at(-1) ?? "", r = n === "" || /[\s([{]/.test(n), i = r ? "``" : "''", a = {
				start: e.start,
				end: e.end
			};
			return {
				range: a,
				severity: this.meta.severity,
				code: this.meta.code,
				message: `Use ${i} for ${r ? "an opening" : "a closing"} quote: " prints ” at both ends.`,
				source: "lint",
				fixes: [{
					title: `Replace with ${i}`,
					edits: [{
						range: a,
						text: i
					}]
				}]
			};
		});
	}
}, Ed = {
	meta: {
		code: "lint/duplicate-label",
		severity: "warning",
		description: "Each \\label key should be used once."
	},
	check(e, { source: t }) {
		let n = /* @__PURE__ */ new Set(), r = [];
		return b(e, (e) => {
			if (e.kind !== "command" || e.name !== "label" || !e.args[0]) return;
			let i = e.args[0].range, a = t.slice(i.start + 1, i.end - 1).trim();
			if (a) {
				if (!n.has(a)) return void n.add(a);
				r.push({
					range: e.range,
					severity: this.meta.severity,
					code: this.meta.code,
					message: `The label “${a}” is already used above; references to it will go to the last one.`,
					source: "lint"
				});
			}
		}), r;
	}
}, Dd = {
	meta: {
		code: "lint/display-dollars",
		severity: "info",
		description: "Write \\[…\\] for displayed math, not $$…$$."
	},
	check(e, { source: t }) {
		let n = [];
		return b(e, (e) => {
			if (e.kind !== "math" || e.delimiter !== "$$") return;
			let { start: r, end: i } = e.range, a = i - r >= 4 && t.slice(i - 2, i) === "$$";
			n.push({
				range: e.range,
				severity: this.meta.severity,
				code: this.meta.code,
				message: "Use \\[…\\] for displayed math: $$…$$ is plain TeX.",
				source: "lint",
				...a ? { fixes: [{
					title: "Replace with \\[…\\]",
					edits: [{
						range: {
							start: r,
							end: r + 2
						},
						text: "\\["
					}, {
						range: {
							start: i - 2,
							end: i
						},
						text: "\\]"
					}]
				}] } : {}
			});
		}), n;
	}
}, Od = /* @__PURE__ */ new Set(["align", "gather"]), kd = /* @__PURE__ */ new Set(["equation", "multline"]);
function Ad(e, t) {
	let n = e.args.find((e) => !e.optional);
	return n ? t.slice(n.range.start, n.range.end).replace(/^\{|\}$/g, "").trim() : "";
}
var jd = (e, ...t) => e.kind === "command" && t.includes(e.name);
function Md(e, t, [n, r], [i, a]) {
	let { start: o, end: s } = e.range;
	return !t.startsWith(n, o) || !t.endsWith(r, s) ? [] : [{
		range: {
			start: o,
			end: o + n.length
		},
		text: i
	}, {
		range: {
			start: s - r.length,
			end: s
		},
		text: a
	}];
}
var Nd = (e) => [`\\begin{${e}}`, `\\end{${e}}`];
function Pd(e, t) {
	let n = [];
	return b(e, (e) => {
		let r = !0, i, a;
		if (e.kind === "math" && e.display) {
			i = [e.children];
			let n = e.delimiter === "$$" ? "$$" : "\\]";
			a = Md(e, t, [e.delimiter, n], Nd("equation"));
		} else if (e.kind === "environment") {
			let n = e.name.replace(/\*$/, "");
			if (!Od.has(n) && !kd.has(n)) return;
			r = n !== e.name, i = [[]];
			for (let t of e.children) Od.has(n) && jd(t, "\\", "cr") ? i.push([]) : i.at(-1).push(t);
			a = r ? Md(e, t, Nd(e.name), Nd(n)) : [];
		} else return;
		for (let e of i) {
			let i = e.filter((e) => jd(e, "nonumber", "notag")), o = e.some((e) => jd(e, "tag", "tag*")) || !r && !i.length;
			for (let r of e) jd(r, "label") && n.push({
				key: Ad(r, t),
				label: r,
				numbered: o,
				number: [...a, ...i.map((e) => ({
					range: e.range,
					text: ""
				}))]
			});
		}
	}), n.filter((e) => e.key);
}
function Fd(e, t, n) {
	let r = /* @__PURE__ */ new Set();
	return b(e, (e) => {
		if (e.kind === "command" && n(e.name)) for (let n of e.args) for (let e of t.slice(n.range.start, n.range.end).replace(/^[{[]|[}\]]$/g, "").split(",")) r.add(e.trim());
	}), r;
}
// src/latex/lint/rules/unnumbered-reference.ts
var Id = /^(eq|auto|c|C|v|name)?ref$/, Ld = {
	meta: {
		code: "lint/unnumbered-reference",
		severity: "warning",
		description: "An equation that is referred to needs a number."
	},
	check(e, { source: t }) {
		let n = Fd(e, t, (e) => Id.test(e));
		return Pd(e, t).filter((e) => !e.numbered && n.has(e.key)).map((e) => ({
			range: e.label.range,
			severity: this.meta.severity,
			code: this.meta.code,
			message: `The text refers to “${e.key}”, but this equation has no number, so the reference prints another one, such as the section’s.`,
			source: "lint",
			...e.number.length ? { fixes: [{
				title: "Number this equation",
				edits: e.number
			}] } : {}
		}));
	}
}, Rd = {
	meta: {
		code: "lint/unreferenced-equation",
		severity: "info",
		description: "A labelled equation that nothing refers to needs no number."
	},
	check(e, { source: t }) {
		let n = Fd(e, t, (e) => e !== "label");
		return Pd(e, t).filter((e) => e.numbered && !n.has(e.key)).map((e) => ({
			range: e.label.range,
			severity: this.meta.severity,
			code: this.meta.code,
			message: `Nothing refers to the equation “${e.key}”. Refer to it with \\eqref{${e.key}}, or leave out its label and number.`,
			source: "lint"
		}));
	}
}, zd = new Set("alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota\n   kappa lambda mu nu xi pi varpi rho varrho sigma varsigma tau upsilon phi\n   varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi\n   Omega".split(/\s+/)), Bd = /* @__PURE__ */ new Set([
	"mathbf",
	"boldsymbol",
	"bm",
	"mathit",
	"mathsf",
	...Object.keys(ie)
]), Vd = /* @__PURE__ */ new Set([
	"text",
	"textrm",
	"textit",
	"textbf",
	"textnormal",
	"mbox",
	"mathrm",
	"operatorname",
	"mathbb",
	"mathcal",
	"mathfrak",
	"mathtt"
]), Hd = /* @__PURE__ */ new Set([
	"label",
	"tag",
	"ref",
	"eqref",
	"hspace",
	"cite"
]), Ud = new Set("leq le geq ge neq ne equiv approx cong sim simeq propto ll gg subset\n   supset subseteq supseteq in notin ni to rightarrow Rightarrow mapsto iff\n   implies coloneqq doteq prec succ preceq succeq mid".split(/\s+/)), Wd = (e) => e.map((e) => e.kind === "text" ? e.value : e.kind === "space" ? " " : "").join("");
function Gd(e) {
	let t = e.filter((e) => e.kind !== "space");
	return t.length === 1 && (t[0].kind === "command" || t[0].kind === "text" && t[0].value.length === 1);
}
function Kd(e) {
	let t = [], n = (e, n, r) => t.push({
		kind: "symbol",
		name: e,
		wrappers: r.wrappers,
		script: r.script,
		range: n,
		outer: {
			start: r.start ?? n.start,
			end: r.end ?? n.end
		}
	}), r = (e, r, i) => {
		for (let a = 0; a < e.length; a++) {
			let o = e[a];
			/[A-Za-z]/.test(o) ? n(o, {
				start: r + a,
				end: r + a + 1
			}, i) : t.push({
				kind: !i.script && /[=<>]/.test(o) ? "relation" : "other",
				value: o
			});
		}
	}, i = (e, a) => {
		let o = null;
		for (let s of e) {
			if (s.kind === "space" || s.kind === "comment" || s.kind === "parbreak") continue;
			if (s.kind === "special") {
				(s.char === "_" || s.char === "^") && (o = {
					script: a.script || s.char,
					wrappers: []
				});
				continue;
			}
			let e = o ?? a;
			if (o = null, s.kind === "text") {
				let t = e === a ? 0 : 1;
				r(s.value.slice(0, t), s.range.start, e), r(s.value.slice(t), s.range.start + t, a);
			} else if (s.kind === "command") {
				let r = s.args.filter((e) => !e.optional);
				if (Bd.has(s.name)) {
					let t = {
						script: e.script,
						wrappers: [...e.wrappers, s.name],
						start: e.start ?? s.range.start
					};
					r.length ? Gd(r[0].children) ? i(r[0].children, {
						...t,
						end: e.end ?? s.range.end
					}) : i(r[0].children, {
						script: e.script,
						wrappers: []
					}) : o = t;
				} else if (zd.has(s.name)) n(`\\${s.name}`, s.nameRange, e);
				else if (Vd.has(s.name)) t.push({
					kind: "text",
					value: r.map((e) => Wd(e.children)).join(" ")
				});
				else if (s.name === "\\" || s.name === "cr") t.push({
					kind: "row",
					value: s.name
				});
				else if (Ud.has(s.name) && !e.script) t.push({
					kind: "relation",
					value: s.name
				});
				else if (t.push({
					kind: "command",
					value: s.name
				}), !Hd.has(s.name)) for (let t of r) i(t.children, qd(e));
			} else "children" in s && i(s.children, qd(e));
		}
	};
	return i(e, {
		script: "",
		wrappers: []
	}), t;
}
var qd = (e) => ({
	script: e.script,
	wrappers: []
}), Jd = /* @__PURE__ */ new WeakMap();
function Yd(e) {
	let t = Jd.get(e);
	if (t) return t;
	let n = [], r = -1;
	return b(e, (e) => {
		!(e.kind === "math" || e.kind === "environment" && e.mathMode) || e.range.start < r || (r = e.range.end, n.push({
			display: e.kind !== "math" || e.display,
			events: Kd(e.children)
		}));
	}), Jd.set(e, n), n;
}
// src/latex/lint/rules/undefined-symbol.ts
var Xd = [
	"e",
	"i",
	"d",
	"\\pi",
	"\\delta",
	"\\Delta"
], Zd = /* @__PURE__ */ new Set([
	"newcommand",
	"renewcommand",
	"providecommand",
	"DeclareMathOperator"
]);
function Qd(e) {
	let t = [[]];
	for (let n of e) n.kind === "row" ? t.push([]) : t.at(-1).push(n);
	return t;
}
function $d(e) {
	let t = [];
	for (let n of Qd(e)) {
		let e = n.findIndex((e) => e.kind === "relation");
		n.forEach((r, i) => {
			if (r.kind !== "symbol") return;
			let a = n[i - 1];
			(i < e || r.script === "_" || a?.kind === "symbol" && a.name === "d" || a?.kind === "text" && a.value === "d" || a?.kind === "command" && /^(forall|exists)$/.test(a.value)) && t.push(r);
		});
	}
	return t;
}
var ef = (e) => e.filter((e) => e.kind === "symbol");
function tf(e, t) {
	let n = new Set(Xd), r = (e) => e.forEach((e) => n.add(e.name));
	for (let t of Yd(e)) {
		let e = t.events.some((e) => e.kind === "text" && /\p{L}{2,}\s|\s\p{L}{2,}/u.test(e.value));
		r(!t.display || e ? ef(t.events) : $d(t.events));
	}
	for (let r of Sd(e, t, /(?<![\p{L}\p{N}])[b-zB-HJ-Z](?![\p{L}\p{N}])/gu)) n.add(r.text);
	return b(e, (e) => {
		if (e.kind === "command" && Zd.has(e.name)) for (let t of e.args) r(ef(Kd(t.children)));
	}), n;
}
var nf = {
	meta: {
		code: "lint/undefined-symbol",
		severity: "info",
		description: "The text should introduce every symbol its equations use."
	},
	check(e, { source: t }) {
		let n = tf(e, t);
		return Yd(e).filter((e) => e.display).flatMap((e) => Qd(e.events)).filter((e) => e.some((e) => e.kind === "relation")).flatMap(ef).filter((e) => e.script || n.has(e.name) ? !1 : (n.add(e.name), !0)).map((e) => ({
			range: e.range,
			severity: this.meta.severity,
			code: this.meta.code,
			message: `The text never says what $${e.name}$ is. Introduce it, for example with “where $${e.name}$ is …”.`,
			source: "lint"
		}));
	}
}, rf = {
	vec: "an arrow",
	overrightarrow: "an arrow",
	mathbf: "bold",
	boldsymbol: "bold",
	bm: "bold"
}, af = /* @__PURE__ */ new Map([
	["\\varepsilon", "\\epsilon"],
	["\\varphi", "\\phi"],
	["\\vartheta", "\\theta"]
]);
function of(e) {
	let t = e.wrappers.map((e) => rf[e]).find(Boolean);
	if (t) return {
		of: `vector ${e.name}`,
		as: t
	};
	let n = af.get(e.name);
	return n ? {
		of: n,
		as: "variant"
	} : [...af.values()].includes(e.name) ? {
		of: e.name,
		as: "plain"
	} : null;
}
var sf = {
	meta: {
		code: "lint/symbol-notation",
		severity: "info",
		description: "Write one symbol one way: not both \\vec{x} and \\mathbf{x}."
	},
	check(e, { source: t }) {
		let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), i = [];
		for (let { events: a } of Yd(e)) for (let e of a) {
			let a = e.kind === "symbol" ? of(e) : null;
			if (e.kind !== "symbol" || !a) continue;
			let o = t.slice(e.outer.start, e.outer.end), s = n.get(a.of);
			s ? s.as !== a.as && !r.has(a.of) && (r.add(a.of), i.push({
				range: e.outer,
				severity: this.meta.severity,
				code: this.meta.code,
				message: `This is written ${s.text} above and ${o} here. If they are the same thing, write it one way.`,
				source: "lint"
			})) : n.set(a.of, {
				as: a.as,
				text: o
			});
		}
		return i;
	}
}, cf = /* @__PURE__ */ new Set([
	"mathrm",
	"text",
	"textrm",
	"textnormal",
	"operatorname"
]), lf = /^[A-Za-z]{2,}$/;
function uf(e) {
	if (e.kind === "group") {
		let [t, ...n] = e.children;
		return !t || n.length ? null : t.kind === "text" ? lf.test(t.value) ? {
			word: t.value,
			upright: !1
		} : null : uf(t);
	}
	if (e.kind !== "command") return null;
	if (i[e.name]) return {
		word: e.name,
		upright: !0
	};
	let [t] = e.args, [n, ...r] = t?.children ?? [];
	return cf.has(e.name) && n?.kind === "text" && !r.length && lf.test(n.value) ? {
		word: n.value,
		upright: !0
	} : null;
}
var df = {
	meta: {
		code: "lint/subscript-font",
		severity: "info",
		description: "Set a word used as a subscript in one font throughout."
	},
	check(e, { source: t }) {
		let n = /* @__PURE__ */ new Map(), r = [];
		return p(e, (e) => e.forEach((i, a) => {
			if (i.kind !== "special" || i.char !== "_") return;
			let o = e.slice(a + 1).find((e) => e.kind !== "space"), s = o && uf(o);
			s && (s.upright ? n.has(s.word) || n.set(s.word, t.slice(o.range.start, o.range.end).replace(/^\{([^]*)\}$/, "$1")) : r.push({
				word: s.word,
				range: o.range
			}));
		})), r.flatMap(({ word: e, range: t }) => {
			let r = n.get(e);
			return r ? [{
				range: t,
				severity: this.meta.severity,
				code: this.meta.code,
				message: `“${e}” is set in italics here, like a product of letters, and as ${r} elsewhere.`,
				source: "lint",
				fixes: [{
					title: `Change to ${r}`,
					edits: [{
						range: t,
						text: `{${r}}`
					}]
				}]
			}] : [];
		});
	}
}, ff = /^\s+(?:denotes|represents|stands\s+for)\s+([^.,;:()]+)/, pf = /^\s+is\s+(the\s+[^.,;:()]+)/, mf = /\bwhere\b[^.]*$/i, hf = /^\s+be\s+((?:the|an?)\s+[^.,;:()]+)/, gf = /\blet\s*$/i, _f = /(?:^|[\s(])the\s+((?:[\p{L}-]+\s+){1,4})$/u, vf = /\s+(?:that|which|when|if|where|and|for|in|at|with|we)\s[^]*$/, yf = 80, bf = (e) => e.replace(/\s+/g, " ").trim();
function xf(e, t, n) {
	let r = t + 1;
	for (; e[r]?.kind === "text" || e[r]?.kind === "space";) r++;
	let i = e[t].range.end, a = n.slice(i, e[r - 1].range.end), o = n.slice(e[0].range.start, e[t].range.start), s = ff.exec(a) ?? (mf.test(o) ? pf.exec(a) : null), c = s ?? (gf.test(o) ? hf.exec(a) : null);
	if (c) {
		let t = `${c[1]} `.replace(vf, ""), o = c[0].length - c[1].length + t.trimEnd().length;
		return {
			phrase: bf(t),
			rest: n.slice(i + o, i + o + yf),
			explicit: !!s,
			complete: o < a.trimEnd().length || r === e.length
		};
	}
	let l = _f.exec(o);
	return l ? {
		phrase: `the ${bf(l[1])}`,
		rest: n.slice(i, i + yf),
		explicit: !1,
		complete: !0
	} : null;
}
var Sf = /* @__PURE__ */ new WeakMap();
function Cf(e, t) {
	let n = Sf.get(e);
	if (n) return n;
	let r = [];
	for (let n of ju(e)) n.forEach((e, i) => {
		if (e.kind !== "math" || e.display) return;
		let a = Kd(e.children).filter((e) => e.kind !== "symbol" || !e.script);
		if (a.length !== 1 || a[0].kind !== "symbol") return;
		let o = xf(n, i, t);
		o && r.push({
			symbol: e.source.replace(/\s+/g, ""),
			name: a[0].name,
			node: e,
			...o
		});
	});
	return r.sort((e, t) => e.node.range.start - t.node.range.start), Sf.set(e, r), r;
}
// src/latex/lint/rules/symbol-redefined.ts
var wf = new Set("the a an of its our their this each all per number total value size count\n   amount".split(/\s+/));
function Tf(e) {
	let t = e.toLowerCase().match(/[\p{L}-]+/gu) ?? [];
	return new Set(t.filter((e) => !wf.has(e)).map((e) => e.replace(/s$/, "")));
}
var Ef = {
	meta: {
		code: "lint/symbol-redefined",
		severity: "info",
		description: "One symbol should stand for one thing."
	},
	check(e, { source: t }) {
		let n = /* @__PURE__ */ new Map(), r = [];
		for (let { symbol: i, phrase: a, node: o, explicit: s } of Cf(e, t)) {
			let e = Tf(a);
			if (!s || !e.size) continue;
			let t = n.get(i);
			t ? [...e].some((e) => t.words.has(e)) || r.push({
				range: o.range,
				severity: this.meta.severity,
				code: this.meta.code,
				message: `$${i}$ is “${t.phrase}” above and “${a}” here. Use another symbol for one of them.`,
				source: "lint"
			}) : n.set(i, {
				phrase: a,
				words: e
			});
		}
		return r;
	}
}, Df = {
	g: [
		[
			1,
			0,
			0,
			0,
			0,
			0
		],
		"kmµn",
		"gm gms"
	],
	m: [[
		0,
		1,
		0,
		0,
		0,
		0
	], "kcmµn"],
	s: [
		[
			0,
			0,
			1,
			0,
			0,
			0
		],
		"mµn",
		"sec secs"
	],
	K: [[
		0,
		0,
		0,
		1,
		0,
		0
	], "m"],
	mol: [[
		0,
		0,
		0,
		0,
		0,
		1
	], "mµn"],
	Hz: [[
		0,
		0,
		-1,
		0,
		0,
		0
	], "kMG"],
	N: [[
		1,
		1,
		-2,
		0,
		0,
		0
	], "kM"],
	Pa: [[
		1,
		-1,
		-2,
		0,
		0,
		0
	], "hkMG"],
	J: [[
		1,
		2,
		-2,
		0,
		0,
		0
	], "mkMGTP"],
	W: [[
		1,
		2,
		-3,
		0,
		0,
		0
	], "mkMGT"],
	Wh: [[
		1,
		2,
		-2,
		0,
		0,
		0
	], "kMGT"],
	eV: [[
		1,
		2,
		-2,
		0,
		0,
		0
	], "kMG"],
	V: [[
		1,
		2,
		-3,
		0,
		-1,
		0
	], "mk"],
	L: [[
		0,
		3,
		0,
		0,
		0,
		0
	], "mµ"],
	ha: [[
		0,
		2,
		0,
		0,
		0,
		0
	], ""],
	t: [[
		1,
		0,
		0,
		0,
		0,
		0
	], ""],
	min: [
		[
			0,
			0,
			1,
			0,
			0,
			0
		],
		"",
		"mins"
	],
	h: [
		[
			0,
			0,
			1,
			0,
			0,
			0
		],
		"",
		"hr hrs"
	],
	d: [[
		0,
		0,
		1,
		0,
		0,
		0
	], ""],
	yr: [
		[
			0,
			0,
			1,
			0,
			0,
			0
		],
		"",
		"yrs"
	],
	"°C": [[
		0,
		0,
		0,
		1,
		0,
		0
	], ""]
}, Of = {
	Kg: "kg",
	KG: "kg",
	kgs: "kg",
	Km: "km",
	kms: "km",
	msec: "ms",
	msecs: "ms",
	Khz: "kHz",
	KHz: "kHz",
	Mhz: "MHz",
	Ghz: "GHz",
	Kw: "kW",
	KW: "kW",
	kw: "kW",
	kwh: "kWh",
	KWh: "kWh"
}, kf = /* @__PURE__ */ new Map();
for (let [e, [t, n, r]] of Object.entries(Df)) {
	kf.set(e, {
		symbol: e,
		dimension: t
	});
	for (let r of n) kf.set(r + e, {
		symbol: r + e,
		dimension: t
	});
	for (let n of r?.split(" ") ?? []) kf.set(n, {
		symbol: e,
		dimension: t
	});
}
for (let e of [
	"",
	"m",
	"µ"
]) kf.set(`${e}l`, {
	symbol: `${e}L`,
	dimension: Df.L[0]
});
for (let [e, t] of Object.entries(Of)) kf.set(e, kf.get(t));
var Af = new Set("kg mg µg km cm mm µm nm ms µs Hz kHz MHz GHz Pa kPa hPa MPa GPa kJ MJ GJ\n   kW MW GW Wh kWh MWh GWh mL ml µL ha min mol mmol eV keV MeV GeV kV mV\n   °C".split(/\s+/)), jf = (e) => Af.has(e), Mf = /([A-Za-zµμ]+|°C)([-−]?\d)?(?![\p{L}\p{N}])/uy, Nf = /\s*[/·]\s*|\s+/y;
function Pf(e, t) {
	let n = [], r = !1, i = t;
	for (;;) {
		Mf.lastIndex = i;
		let t = Mf.exec(e), a = t?.[1].replace("μ", "µ"), o = a && kf.get(a);
		if (!t || !o) break;
		let s = Number((t[2] ?? "1").replace("−", "-"));
		n.push({
			form: a,
			symbol: o.symbol,
			power: r ? -s : s,
			start: i,
			end: i + t[0].length
		}), Nf.lastIndex = i + t[0].length;
		let c = Nf.exec(e);
		if (!c) break;
		c[0].includes("/") && (r = !0), i += t[0].length + c[0].length;
	}
	if (!n.length) return null;
	let a = /* @__PURE__ */ new Map(), o = [
		0,
		0,
		0,
		0,
		0,
		0
	];
	for (let e of n) a.set(e.symbol, (a.get(e.symbol) ?? 0) + e.power), kf.get(e.form).dimension.forEach((t, n) => o[n] += t * e.power);
	let s = n.at(-1).end;
	return {
		tokens: n,
		id: [...a].map(([e, t]) => `${e}${t}`).sort().join(" "),
		dimension: o.join(" "),
		style: e.slice(t, s).includes("/") ? "slash" : n.some((e) => e.power < 0) ? "powers" : null,
		start: t,
		end: s
	};
}
function Ff(e) {
	let t = Pf(e, 0);
	return t?.end === e.length ? t : null;
}
var If = /(?<![\p{L}\p{N}.,/-])(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d*\.\d+|\d+)(\s*)(?=[A-Za-zµμ°])/gu, Lf = /* @__PURE__ */ new WeakMap();
function Rf(e) {
	let t = Lf.get(e);
	if (t) return t;
	let n = [];
	for (let t of Ru(e)) for (let e of t.text.matchAll(If)) {
		let r = Pf(t.text, e.index + e[0].length);
		r && (e[2] || jf(r.tokens[0].form)) && n.push({
			flat: t,
			start: e.index,
			number: e[1],
			value: Z(e[1]),
			joined: !e[2],
			unit: r
		});
	}
	return Lf.set(e, n), n;
}
// src/latex/lint/rules/symbol-unit.ts
var zf = /(?<![\p{L}\p{N}\uFFFC\\])([A-LO-Za-mo-z]\d*)\s*=\s*$/u, Bf = {
	meta: {
		code: "lint/symbol-unit",
		severity: "info",
		description: "One symbol should stand for one quantity: not kg, then s."
	},
	check(e) {
		let t = /* @__PURE__ */ new Map(), n = [];
		for (let { flat: r, start: i, unit: a } of Rf(e)) {
			let e = zf.exec(r.text.slice(Math.max(0, i - 20), i))?.[1];
			if (!e) continue;
			let o = r.text.slice(a.start, a.end), s = t.get(e);
			s ? s.dimension !== a.dimension && n.push({
				range: r.range(i, a.end),
				severity: this.meta.severity,
				code: this.meta.code,
				message: `${e} is in ${s.shown} above and in ${o} here, so it stands for two things. Use another symbol for one of them.`,
				source: "lint"
			}) : t.set(e, {
				dimension: a.dimension,
				shown: o
			});
		}
		return n;
	}
}, Vf = {
	meta: {
		code: "lint/unit-spacing",
		severity: "info",
		description: "Put a space between a number and its unit: 5\\,kg."
	},
	check(e) {
		return Rf(e).filter((e) => e.joined && e.flat.text[e.unit.end] !== "-").map(({ flat: e, start: t, number: n, unit: r }) => {
			let { start: i } = e.range(r.start, r.end), { form: a } = r.tokens[0];
			return {
				range: e.range(t, r.end),
				severity: this.meta.severity,
				code: this.meta.code,
				message: `Put a space between a number and its unit: ${n}\\,${a}. The thin space \\, also keeps them on one line.`,
				source: "lint",
				fixes: [{
					title: `Change to ${n}\\,${a}`,
					edits: [{
						range: {
							start: i,
							end: i
						},
						text: "\\,"
					}]
				}]
			};
		});
	}
}, Hf = {
	meta: {
		code: "lint/unit-notation",
		severity: "info",
		description: "Write one unit one way: not both 5 ms and 5 msec."
	},
	check(e, { source: t }) {
		let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), i = [];
		for (let { flat: a, unit: o } of Rf(e)) {
			let e = (e, o, s, c) => {
				let l = a.text.slice(s, c), u = n.get(e);
				if (!u) return void n.set(e, {
					as: o,
					shown: l
				});
				if (u.as === o || r.has(`${e} ${o}`)) return;
				r.add(`${e} ${o}`);
				let d = a.range(s, c), { start: f, end: p } = d;
				i.push({
					range: d,
					severity: this.meta.severity,
					code: this.meta.code,
					message: `This unit is written “${u.shown}” above and “${l}” here. Write it one way.`,
					source: "lint",
					...t.slice(f, p) === l && /^[A-Za-z]+$/.test(l) ? { fixes: [{
						title: `Change to ${u.shown}`,
						edits: [{
							range: d,
							text: u.shown
						}]
					}] } : {}
				});
			};
			for (let t of o.tokens) e(t.symbol, t.form, t.start, t.start + t.form.length);
			o.style && e(o.id, o.style, o.start, o.end);
		}
		return i;
	}
}, Uf = (t) => t.kind === "space" || t.kind === "special" && t.char === "~" || t.kind === "command" && e[t.name] !== void 0;
function Wf(e) {
	let t = [], n = !1;
	for (let r of e) if (!Uf(r)) {
		if (r.kind === "text") {
			let e = /^([\d.,]*)([A-Za-z]*)$/.exec(r.value);
			e?.[2] && (e[1] || n) && jf(e[2]) && t.push({
				unit: e[2],
				range: {
					start: r.range.end - e[2].length,
					end: r.range.end
				}
			}), n = /\d$/.test(r.value);
		} else n = !1, r.kind === "group" && t.push(...Wf(r.children));
	}
	return t;
}
var Gf = {
	meta: {
		code: "lint/unit-font",
		severity: "info",
		description: "Set units upright, as in $5\\,\\mathrm{kg}$."
	},
	check(e) {
		let t = [];
		if (b(e, (e) => {
			(e.kind === "math" || e.kind === "environment" && e.mathMode) && t.push(...Wf(e.children));
		}), !t.length) return [];
		let n = new Set(t.map((e) => e.range.start)), r = new Set(Rf(e).flatMap(({ flat: e, unit: t }) => t.tokens.filter((t) => !n.has(e.range(t.start, t.end).start)).map((e) => e.form)));
		return t.filter((e) => r.has(e.unit)).map(({ unit: e, range: t }) => ({
			range: t,
			severity: this.meta.severity,
			code: this.meta.code,
			message: `“${e}” is set in italics here, like a product of letters, and upright elsewhere.`,
			source: "lint",
			fixes: [{
				title: `Change to \\mathrm{${e}}`,
				edits: [{
					range: t,
					text: `\\mathrm{${e}}`
				}]
			}]
		}));
	}
}, Kf = 1e-14, qf = 1e-300, Jf = 1e3, Yf = [
	676.5203681218851,
	-1259.1392167224028,
	771.3234287776531,
	-176.6150291621406,
	12.507343278686905,
	-.13857109526572012,
	9984369578019572e-21,
	1.5056327351493116e-7
];
function Xf(e) {
	let t = e - 1, n = t + Yf.length - .5, r = Yf.reduce((e, n, r) => e + n / (t + r + 1), .9999999999998099);
	return .5 * Math.log(2 * Math.PI) + (t + .5) * Math.log(n) - n + Math.log(r);
}
var Zf = (e) => Math.abs(e) < qf ? qf : e;
function Qf(e, t) {
	let n = Zf(e), r = n, i = 0;
	for (let e = 1; e <= Jf; e++) {
		let [a, o] = t(e);
		if (i = 1 / Zf(o + a * i), r = Zf(o + a / r), n *= r * i, Math.abs(r * i - 1) < Kf) break;
	}
	return n;
}
function $f(e, t, n) {
	return e <= 0 ? 0 : e >= 1 ? 1 : e > (t + 1) / (t + n + 2) ? 1 - $f(1 - e, n, t) : Math.exp(Xf(t + n) - Xf(t) - Xf(n) + t * Math.log(e) + n * Math.log(1 - e)) / (t * Qf(1, (r) => {
		let i = Math.floor(r / 2);
		return [r % 2 == 0 ? i * (n - i) * e / ((t + 2 * i - 1) * (t + 2 * i)) : -(t + i) * (t + n + i) * e / ((t + 2 * i) * (t + 2 * i + 1)), 1];
	}));
}
function ep(e, t) {
	if (t <= 0) return 1;
	let n = Math.exp(e * Math.log(t) - t - Xf(e));
	if (t < e + 1) {
		let r = 1 / e, i = r;
		for (let n = 1; n <= Jf && r > i * Kf; n++) r *= t / (e + n), i += r;
		return 1 - n * i;
	}
	return n / Qf(t + 1 - e, (n) => [-n * (n - e), t + 2 * n + 1 - e]);
}
var tp = (e, t) => $f(t / (t + e * e), t / 2, .5), np = (e) => ep(.5, e * e / 2), rp = (e, t, n) => $f(n / (n + t * e), n / 2, t / 2), ip = (e, t) => ep(t / 2, e / 2), ap = String.raw`\s*(${Bu})\s*`, op = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:([tr])\s*\(${ap}\)|(F)\s*\(${ap},${ap}\)|(χ)\s*2?\s*\(${ap}(?:,\s*[Nn]\s*=\s*${zu}\s*)?\)|([zZ]))` + String.raw`\s*=\s*[-−]*\s*(${Bu})[\s,;]*p\s*([<>=])\s*(${Bu})`, "gu"), sp = /\b(?:one|1)[-\s](?:tailed|sided)\b|\bdirectional\b/i, cp = .05;
function lp(e) {
	let [, t, n, r, i, a, o, s] = e;
	return r ? (e) => rp(e, Number(i), Number(a)) : o ? (e) => ip(e, Number(s)) : t === "t" ? (e) => tp(e, Number(n)) : t === "r" ? Number(e[9]) >= 1 ? null : (e) => e >= 1 ? 0 : tp(e * Math.sqrt(Number(n) / (1 - e * e)), Number(n)) : np;
}
var up = (e) => e < 5e-4 ? "p < .001" : `p = ${e.toFixed(3).replace(/^0/, "")}`;
function dp(e, t) {
	return e === "=" ? t <= cp : e === "<" ? t <= cp || null : t >= cp ? !1 : null;
}
var fp = {
	meta: {
		code: "lint/test-statistic",
		severity: "info",
		description: "A p-value should follow from its test statistic and degrees of freedom."
	},
	check(e, { source: t }) {
		let n = sp.test(t), r = [];
		for (let t of Ru(e)) for (let e of t.text.matchAll(op)) {
			let [i, a, o] = e.slice(9), s = lp(e), c = Number(o);
			if (!s || c > 1) continue;
			let l = Hu(Vu(i)), u = s(Math.max(0, Number(i) - l)), d = s(Number(i) + l), f = n && !e[3] && !e[6] ? [1, .5] : [1], p = Hu(Vu(o)) + 1e-9;
			if (f.some((e) => a === "=" ? e * d <= c + p && e * u >= c - p : a === "<" ? e * d < c : e * u > c)) continue;
			let m = s(Number(i)), h = dp(a, c), g = h !== null && h !== m <= cp, _ = e.index + e[0].length, v = e[0].slice(0, e[0].lastIndexOf("p"));
			r.push({
				range: t.range(e.index, _),
				severity: g ? "warning" : this.meta.severity,
				code: this.meta.code,
				message: `${v.replace(/[\s,;]+$/, "")} gives ${up(m)}, not p ${a} ${o}${g ? ", which changes whether it is significant at .05" : ""}.`,
				source: "lint"
			});
		}
		return r;
	}
}, pp = String.raw`(?<percent>${Bu})\s*%`, mp = String.raw`(?=\s*[),;])`, hp = [String.raw`(?<part>${zu})(?:\s+(?:out\s+)?of\s+(?:the\s+)?|\s*/\s*)(?<whole>${zu})(?:\s+[\p{L}-]+){0,3}\s*\(\s*${pp}${mp}`, String.raw`${pp}\s*\(\s*(?<part>${zu})\s*(?:/|of)\s*(?<whole>${zu})${mp}`].map((e) => new RegExp(String.raw`(?<![\p{L}\p{N}.,/-])${e}`, "gu")), gp = {
	meta: {
		code: "lint/percentage-of",
		severity: "warning",
		description: "A percentage should match the counts it is given with."
	},
	check(e) {
		let t = [];
		for (let n of Ru(e)) for (let e of hp) for (let r of n.text.matchAll(e)) {
			let { part: e, whole: i, percent: a } = r.groups;
			if (Z(i) === 0 || Z(e) > Z(i)) continue;
			let o = 100 * Z(e) / Z(i), s = Vu(a);
			Math.abs(o - Number(a)) <= Hu(s) + 1e-9 || t.push({
				range: n.range(r.index, r.index + r[0].length),
				severity: this.meta.severity,
				code: this.meta.code,
				message: `${e} of ${i} is ${o.toFixed(s)}%, not ${a}%.`,
				source: "lint"
			});
		}
		return t.sort((e, t) => e.range.start - t.range.start);
	}
}, _p = new RegExp(String.raw`(?<![\p{L}\p{N}])[Nn]\s*=\s*(${zu})|(?<![\p{L}\p{N}.,])(${zu})\s+(?:participants|patients|subjects|respondents|students)\b`, "dgu");
function vp(e) {
	return e.flatMap((e) => [...e.text.matchAll(_p)].map((t) => {
		let [n, r] = t.indices[1] ?? t.indices[2];
		return {
			value: Z(t[1] ?? t[2]),
			range: e.range(n, r)
		};
	}));
}
var yp = {
	meta: {
		code: "lint/sample-size",
		severity: "info",
		description: "The abstract’s sample size should appear in the text."
	},
	check(e, { source: t }) {
		let n;
		if (b(e, (e) => {
			e.kind === "environment" && e.name === "abstract" && (n ??= e);
		}), !n) return [];
		let { start: r, end: i } = n.range, a = vp(Ru(e)).filter((e) => e.range.start < r || e.range.start >= i).map((e) => e.value);
		if (!a.length) return [];
		let o = `${t.slice(0, r)} ${t.slice(i)}`, s = new Set([...o.replaceAll("{,}", ",").matchAll(new RegExp(zu, "g"))].map((e) => Z(e[0]))), c = [];
		for (let { value: e, range: t } of vp(Iu(n.children))) s.has(e) || (s.add(e), c.push({
			range: t,
			severity: this.meta.severity,
			code: this.meta.code,
			message: `The abstract’s sample size, ${e}, is nowhere in the text, which gives ${[...new Set(a)].slice(0, 4).join(", ")}.`,
			source: "lint"
		}));
		return c;
	}
}, bp = /\bLikert\b|\b(?:\d+|five|six|seven|nine|ten)[-\s]point\s+(?:\w+\s+)?scale/i, xp = /(?<!\p{L})M\s*=\s*(\d+\.\d+)/du, Sp = /(?<!\p{L})SD\s*=\s*(\d*\.\d+)/du, Cp = new RegExp(String.raw`(?<!\p{L})[nN]\s*=\s*(${zu})`, "u");
function wp(e) {
	let t = Ru(e);
	if (!t.some((e) => bp.test(e.text))) return [];
	let n = [];
	for (let e of t) for (let t of e.text.matchAll(/\([^()]*\)/g)) {
		let r = (n) => {
			let r = n.exec(t[0]);
			if (!r) return null;
			let [i, a] = r.indices[1];
			return {
				text: r[1],
				value: Number(r[1]),
				places: Vu(r[1]),
				range: e.range(t.index + i, t.index + a)
			};
		}, i = r(xp), a = Z(Cp.exec(t[0])?.[1] ?? "0");
		i && a > 0 && n.push({
			mean: i,
			deviation: r(Sp),
			n: a
		});
	}
	return n;
}
function Tp({ mean: e, n: t }) {
	let n = .5 * 10 ** -e.places + 1e-9, r = [];
	for (let i = Math.ceil((e.value - n) * t); i <= (e.value + n) * t; i++) r.push(i);
	return r;
}
// src/latex/lint/rules/grim.ts
var Ep = {
	meta: {
		code: "lint/grim",
		severity: "info",
		description: "The mean of whole-number scores must be possible for its sample size."
	},
	check(e) {
		return wp(e).filter((e) => !Tp(e).length).map(({ mean: e, n: t }) => {
			let n = Math.floor(e.value * t + 1e-9), r = [n / t, (n + 1) / t].map((t) => t.toFixed(e.places)).join(" or ");
			return {
				range: e.range,
				severity: this.meta.severity,
				code: this.meta.code,
				message: `${t} whole-number scores can’t average ${e.text}; the nearest means are ${r}. Ignore this if each score is itself an average of several items.`,
				source: "lint"
			};
		});
	}
}, Dp = 1e3;
function Op(e, t) {
	let n = .5 * 10 ** -t.places, r = Math.max(0, t.value - n) ** 2, i = (t.value + n) ** 2;
	return Tp(e).some((t) => [e.n - 1, e.n].some((n) => {
		let a = t * t / e.n, o = Math.ceil(a + r * n - 1e-6), s = Math.floor(a + i * n + 1e-6);
		return s > o || s === o && (s - t) % 2 == 0;
	}));
}
var kp = {
	meta: {
		code: "lint/grimmer",
		severity: "info",
		description: "The standard deviation of whole-number scores must be possible for their mean and sample size."
	},
	check(e) {
		return wp(e).flatMap((e) => {
			let { mean: t, deviation: n, n: r } = e;
			return !n || r < 2 || r > Dp || !Tp(e).length || Op(e, n) ? [] : [{
				range: n.range,
				severity: this.meta.severity,
				code: this.meta.code,
				message: `${r} whole-number scores that average ${t.text} can’t have a standard deviation of ${n.text}. Ignore this if each score is itself an average of several items.`,
				source: "lint"
			}];
		});
	}
}, Ap = /* @__PURE__ */ new Set(["table", "table*"]);
function jp(e, t) {
	let n = /* @__PURE__ */ new Map();
	return b(e, (e) => {
		if (e.kind !== "environment" || !Ap.has(e.name)) return;
		let r = [...t.slice(e.range.start, e.range.end).matchAll(/\\label\s*\{([^}]*)\}/g)].map((e) => e[1]);
		if (!r.length) return;
		let i = [], a = (e) => {
			for (let t of e) t.kind === "environment" && Uu.has(t.name) ? i.push(t) : (t.kind === "environment" || t.kind === "group") && a(t.children);
		};
		a(e.children);
		let o = i.map((e) => Mp(Ju(e))), s = {
			cells: o.flatMap((e) => e.cells),
			oneColumn: o.length === 1 && o[0].columns === 1
		};
		for (let e of r) n.set(e.trim(), s);
	}), n;
}
function Mp(e) {
	let t = e.findIndex((e) => e.slice(1).some((e) => e?.number)), n = [], r = /* @__PURE__ */ new Set();
	if (t < 0) return {
		cells: n,
		columns: 0
	};
	for (let i = 1; i < Xu(e); i++) {
		let a = e.slice(0, t).map((e) => e[i]?.text).findLast(Boolean) ?? "", o = Ff(/\(([^()]*)\)\s*$/.exec(a)?.[1].trim() ?? "");
		for (let s of e.slice(t)) {
			let e = s[i]?.number;
			e && (r.add(i), n.push({
				number: e,
				row: s[0]?.text ?? "",
				column: a.replace(/\s*\([^()]*\)\s*$/, ""),
				unit: o
			}));
		}
	}
	return {
		cells: n,
		columns: r.size
	};
}
var Np = /\b(?:increas|decreas|differ|chang|higher|lower|more|less|fewer|greater|reduc|improv|gain|drop|r[io]se|fell|fall|times|twice|half|double|fold|ratio|sum|total|average|mean|median|overall|combined|compared|than|between|from|by|about|around|approximately|nearly|almost|over|under|threshold|set|limit)/i, Pp = /(?<![\p{L}\p{N}.,=<>≤≥±/-])(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+|\d{3,})(?![\p{L}\p{N}/]|[.,]\d)/gu, Fp = (e) => e.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
function Ip(e, t) {
	let n = Fp(t);
	return n.some((e) => /\p{L}{3}/u.test(e)) && n.every((t) => e.has(t));
}
var Lp = (e, t, n) => [
	1,
	100,
	.01
].some((r) => Math.abs(e.value * r - t) <= Hu(n) + 1e-9);
function Rp(e, t) {
	if (e.length !== t.length || e.indexOf(".") !== t.indexOf(".")) return !1;
	let [n, r] = [e.replace(/\D/g, ""), t.replace(/\D/g, "")];
	if (n.length < 3) return !1;
	let i = [...n].flatMap((e, t) => e === r[t] ? [] : [t]), [a, o] = i;
	return i.length === 1 || i.length === 2 && o === a + 1 && n[a] === r[o] && n[o] === r[a];
}
var zp = /[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]?/g, Bp = {
	meta: {
		code: "lint/table-mismatch",
		severity: "warning",
		description: "A number quoted from a table should be the table’s."
	},
	check(e, { source: t }) {
		let n = jp(e, t);
		if (!n.size) return [];
		let r = [];
		for (let i of Ru(e)) {
			let e = i.range(0, i.text.length);
			if (t.slice(e.start, e.end).includes("ref{")) for (let e of i.text.matchAll(zp)) {
				let { start: a, end: o } = i.range(e.index, e.index + e[0].length), s = [...t.slice(a, o).matchAll(/\\(?:auto|c|C)?ref\{([^}]*)\}/g)].map((e) => e[1].trim()), c = s.length === 1 ? n.get(s[0]) : void 0;
				if (!c?.cells.length || Np.test(e[0])) continue;
				let l = new Set(Fp(e[0])), u = [...e[0].matchAll(Pp)];
				for (let t of u) {
					let n = Z(t[0]), a = Vu(t[0]), o = e.index + t.index, s = i.text.slice(o + t[0].length), d = (e, n = o + t[0].length) => r.push({
						range: i.range(o, n),
						severity: this.meta.severity,
						code: this.meta.code,
						message: e,
						source: "lint"
					}), f = c.cells.filter((e) => Lp(e.number, n, a));
					if (f.length) {
						let e = /^\s*/.exec(s)[0].length, n = Pf(s, e), [r] = f;
						n && r.unit && f.length === 1 && n.id !== r.unit.id && d(`The table gives this in ${Vp(r.unit)}, not ${s.slice(e, n.end)}.`, o + t[0].length + n.end);
						continue;
					}
					let p = c.cells.filter((e) => Ip(l, e.row)), m = p.filter((e) => c.oneColumn || Ip(l, e.column)), h = t[0].replaceAll(",", ""), g = p.filter((e) => Rp(e.number.text.replace(/%$/, ""), h)), _ = m.length === 1 && u.length === 1 ? m[0] : g.length === 1 ? g[0] : null;
					_ && d(`The table has ${_.number.text} for ${[_.row, _.column].filter(Boolean).join(", ")}, not ${t[0]}.`);
				}
			}
		}
		return r;
	}
}, Vp = (e) => e.tokens.map((e) => e.form).join(" "), Hp = /^(?:total|totals|sum)$/i, Up = /sub-?\s?total/i, Wp = (e) => Hp.test(e.find((e) => e?.text)?.text ?? ""), Gp = (e) => e.reduce((e, t) => e + t.value, 0), Kp = (e) => e.reduce((e, t) => e + Hu(t.decimals), 0) + 1e-9, qp = (e) => Math.max(...e.map((e) => e.decimals)), Jp = (e) => e.decimals === 0 && e.value >= 1900 && e.value <= 2100;
function Yp(e, t) {
	let n = [e];
	e.length > 2 && n.push(e.slice(1));
	let r = [...e, t].every((e) => !e.decimals && !e.percent);
	if (n.some((e) => Math.abs(Gp(e) - t.value) <= (r ? 0 : Kp([...e, t])))) return null;
	let i = n.length > 1 && Jp(e[0]) && !e.slice(1).some(Jp) ? n[1] : e, a = t.value / Gp(i);
	return a > .66 && a < 1.5 ? Gp(i).toFixed(qp(i)) : null;
}
function Xp(e) {
	if (e.length < 3 || !e.every((e) => e.percent)) return null;
	let t = Math.abs(Gp(e) - 100);
	return t > Kp(e) && t <= 3 ? Gp(e).toFixed(qp(e)) : null;
}
var Zp = {
	meta: {
		code: "lint/table-total",
		severity: "info",
		description: "A table’s totals should be the sums of their columns."
	},
	check(e) {
		let t = [], n = (e, n) => t.push({
			range: e.range,
			severity: this.meta.severity,
			code: this.meta.code,
			message: n,
			source: "lint"
		});
		for (let t of Yu(e)) {
			if (t.some((e) => e.some((e) => e && Up.test(e.text)))) continue;
			let e = t.flatMap((e, t) => Wp(e) ? [t] : []);
			for (let r = 1; r < Xu(t); r++) {
				let i = 0;
				for (let a of e) {
					let e = t[a][r]?.number, o = Zu(t.slice(i, a), r);
					if (i = a + 1, !e || !o || o.length < 2) continue;
					let s = Yp(o, e);
					s && n(e, `This column adds up to ${s}, not ${e.text}.`);
				}
				let a = e.length ? null : Zu(t, r), o = a && Xp(a);
				o && n(a.at(-1), `The percentages in this column add up to ${o}%, not 100%.`);
			}
		}
		return t.sort((e, t) => e.range.start - t.range.start);
	}
}, Qp = 4, $p = [
	xd,
	Cd,
	wd,
	Td,
	Ed,
	Dd,
	te,
	Ld,
	Rd,
	nf,
	sf,
	df,
	Ef,
	Bf,
	Vf,
	Hf,
	Gf,
	fp,
	gp,
	yp,
	Ep,
	kp,
	Bp,
	Zp,
	{
		meta: {
			code: "lint/table-decimals",
			severity: "info",
			description: "The numbers in a table column should have the same number of decimals."
		},
		check(e) {
			let t = [];
			for (let n of Yu(e)) for (let e = 1; e < Xu(n); e++) {
				let r = Zu(n, e);
				if (!r || r.length < Qp) continue;
				let i = Math.max(...r.map((e) => e.decimals)), [a, ...o] = r.filter((e) => e.decimals < i);
				a && !o.length && a.decimals !== 0 && (r.some((e) => e !== a && e.significant === a.significant) || t.push({
					range: a.range,
					severity: this.meta.severity,
					code: this.meta.code,
					message: `The other numbers in this column have ${i} decimals; ${a.text} has ${a.decimals}.`,
					source: "lint"
				}));
			}
			return t;
		}
	},
	ad,
	sd,
	ud,
	hd,
	yd
];
function em(e, t, n) {
	return $p.filter((e) => wu(n, e.meta.code) !== "off").flatMap((r) => r.check(e, {
		source: t,
		style: n
	})).sort((e, t) => e.range.start - t.range.start || e.range.end - t.range.end);
}
// src/latex/spell/words.ts
var tm = new Intl.Segmenter("en", { granularity: "word" });
function nm(e) {
	if (!e) return !1;
	if (e.kind === "text" || e.kind === "group") return !0;
	if (e.kind !== "command") return !1;
	let t = c(e.name)?.kind;
	return t === "accent" || t === "symbol";
}
function rm(e, t) {
	let n = [];
	for (let r of ju(e)) r.forEach((e, i) => {
		if (e.kind !== "text") return;
		let a = t.slice(e.range.start, e.range.end);
		for (let t of tm.segment(a)) {
			if (!t.isWordLike) continue;
			let o = t.segment;
			if (o.length < 2 || /[\d.]/.test(o) || o === o.toUpperCase() || t.index === 0 && nm(r[i - 1]) || t.index + o.length === a.length && nm(r[i + 1])) continue;
			let s = e.range.start + t.index;
			n.push({
				word: o,
				range: {
					start: s,
					end: s + o.length
				}
			});
		}
	});
	return n;
}
// src/latex/spell/spell.ts
function im(e, t, n) {
	let r = [];
	for (let { word: i, range: a } of rm(e, t)) {
		if (n.check(i)) continue;
		let e = n.suggest(i);
		r.push({
			range: a,
			severity: "info",
			code: "spell/unknown-word",
			message: `“${i}” is not in the dictionary.`,
			source: "spell",
			...e.length ? { fixes: e.map((e) => ({
				title: `Change to “${e}”`,
				edits: [{
					range: a,
					text: e
				}]
			})) } : {}
		});
	}
	return r;
}
function am(e, t = {}) {
	let { dictionary: n, style: r } = t, { root: i, diagnostics: a } = O(e);
	return {
		diagnostics: Tu([
			...a,
			...h(i).diagnostics,
			...em(i, e, r),
			...n && wu(r, "spell/unknown-word") !== "off" ? im(i, e, n) : []
		], r),
		sections: ld(i, e)
	};
}
// src/references/cite-index.ts
function om(e) {
	return e.replace(/\\([`'^"~=.])\s*\{?\\?([A-Za-z])\}?/g, (e, t, n) => (n + ({
		"`": "̀",
		"'": "́",
		"^": "̂",
		"\"": "̈",
		"~": "̃",
		"=": "̄",
		".": "̇"
	}[t] ?? "")).normalize("NFC")).replace(/\\([&%$#_])/g, "$1").replace(/\\([A-Za-z]+)\s*(\{)?/g, (e, t, n) => n ? "{" : t).replace(/[{}]/g, "").replace(/~/g, " ").replace(/\s+/g, " ").trim();
}
function sm(e) {
	let t = nr(e), n = (t) => om(cr(e, t, "{vv~}{ll}"));
	return t === 1 ? n(1) : t === 2 ? `${n(1)} and ${n(2)}` : `${n(1)} et al.`;
}
function cm(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let [r, i] of Object.entries(e)) for (let e of Ln(i).entries) {
		if (t.has(e.key.toLowerCase())) continue;
		t.add(e.key.toLowerCase());
		let i = e.fields.get("author") || e.fields.get("editor") || "";
		n.push({
			key: e.key,
			file: r,
			authors: i ? sm(i) : "",
			year: /\d{4}/.exec(e.fields.get("year") || e.fields.get("date") || "")?.[0] ?? "",
			title: om(e.fields.get("title") ?? "")
		});
	}
	return n;
}
new Intl.Segmenter("en", { granularity: "word" });
// src/workers/language-protocol.ts
var lm = (e) => typeof e == "object" && !!e;
function um(e) {
	return lm(e) && e.type === "diagnostics" && typeof e.version == "number" && Array.isArray(e.diagnostics) && Array.isArray(e.sections);
}
function dm(e) {
	return lm(e) && e.type === "repair" && typeof e.id == "number" && lm(e.repair);
}
function fm(e) {
	return lm(e) && e.type === "try" && typeof e.id == "number" && Array.isArray(e.introduced);
}
function pm(e) {
	return lm(e) && e.type === "count" && typeof e.id == "number" && lm(e.stats);
}
function mm(e) {
	return lm(e) && e.type === "library" && typeof e.version == "number" && Array.isArray(e.entries);
}
// src/workers/language-client.ts
var hm = class {
	worker;
	onResult;
	version = 0;
	source = null;
	library = null;
	libraryVersion = 0;
	index = null;
	waiting = /* @__PURE__ */ new Map();
	lastId = 0;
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
	setStyle(e) {
		let t = {
			type: "style",
			style: e
		};
		this.worker?.postMessage(t);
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
	async repair(e) {
		let t = await this.ask({
			type: "repair",
			source: e
		});
		return t?.type === "repair" ? t.repair : null;
	}
	async tryEdits(e, t) {
		let n = await this.ask({
			type: "try",
			source: e,
			edits: t
		});
		return n?.type === "try" ? n.introduced : null;
	}
	async count(e) {
		let t = await this.ask({
			type: "count",
			source: e
		});
		return t?.type === "count" ? t.stats : null;
	}
	ask(e) {
		let { worker: t } = this;
		if (!t) return Promise.resolve(null);
		let n = ++this.lastId;
		return new Promise((r) => {
			this.waiting.set(n, r), t.postMessage({
				...e,
				id: n
			});
		});
	}
	dispose() {
		this.worker?.terminate(), this.worker = null;
		for (let e of this.waiting.values()) e(null);
		this.waiting.clear();
	}
	receive(e) {
		mm(e) ? e.version === this.libraryVersion && (this.index = e.entries) : dm(e) || fm(e) || pm(e) ? (this.waiting.get(e.id)?.(e), this.waiting.delete(e.id)) : um(e) && e.version === this.version && this.source !== null && this.onResult(this.source, e.diagnostics, e.sections);
	}
}, gm = ({ changes: e, source: t }) => fu(e).map((e) => {
	let n = e.changes[0].start, r = e.changes.at(-1).end, i = t.slice(n, r);
	return {
		id: e.id,
		start: n,
		end: r,
		line: t.slice(0, n).split("\n").length,
		old: au(i, e.changes.map((e) => ({
			...e,
			start: e.start - n,
			end: e.end - n
		}))),
		text: i,
		intent: e.note ?? ""
	};
}), _m = (e, t) => e.length === t.length && e.every((e, n) => e.id === t[n].id && e.old === t[n].old && e.text === t[n].text), vm = ({ changes: e, focus: t }) => e.map((e) => ({
	start: e.start,
	end: e.end,
	old: e.old,
	author: e.author,
	focused: e.group === t,
	hover: [
		"Suggested change.",
		e.note,
		e.old && `It was: ${e.old}`
	].filter(Boolean).join("\n")
})), ym = "<div class=\"host\" data-loading=\"true\"></div>\n", bm = ":host {\n  display: flex;\n  min-height: 0;\n  position: relative;\n}\n\n:host .host {\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  /* Monaco measures its container; keep it a real box. */\n  position: relative;\n  overflow: hidden;\n}\n\n/* Suggested edits (ADR 0056), as the app shows tracked changes: new text underlined, old text struck through. */\n:host .latex-inserted,\n:host .latex-deleted,\n:host .latex-change-gutter {\n  --change: 13 148 136;\n}\n\n:host .latex-change-assistant {\n  --change: 124 58 237;\n}\n\n:host .latex-inserted {\n  background: rgb(var(--change) / 0.12);\n  border-bottom: 2px solid rgb(var(--change));\n}\n\n:host .latex-deleted {\n  color: rgb(185 28 28);\n  text-decoration: line-through;\n  opacity: 0.8;\n}\n\n:host .latex-change-focused {\n  background: rgb(var(--change) / 0.28);\n}\n\n:host .latex-change-gutter {\n  margin-left: 6px;\n  width: 3px !important;\n  background: rgb(var(--change));\n}\n\n@media (prefers-color-scheme: dark) {\n  :host .latex-deleted {\n    color: rgb(252 165 165);\n  }\n}\n", xm = 100, Sm = 4e3, Cm = class extends we {
	static tagName = "latex-source-editor";
	editor = null;
	#e = "";
	#t = !1;
	#n = [];
	#r = null;
	#i = null;
	#a = null;
	#o = Gl(() => this.#a?.analyze(this.value), xm);
	#s = null;
	#c = !1;
	#l = null;
	#u = [];
	#d = new xu({
		store: new _u(),
		newId: () => crypto.randomUUID(),
		now: () => Date.now(),
		edit: (e) => this.editor?.edit(e) ?? !1
	});
	constructor() {
		super(ym, bm), this.#d.store.addEventListener("change", () => this.#_());
	}
	get value() {
		return this.editor?.getValue() ?? this.#e;
	}
	set value(e) {
		this.#e = e, this.editor && this.editor.getValue() !== e && this.editor.setValue(e), this.#o();
	}
	get readOnly() {
		return this.#t;
	}
	set readOnly(e) {
		this.#t = e, this.editor?.setReadOnly(e);
	}
	get figures() {
		return this.#n;
	}
	set figures(e) {
		this.#n = e;
	}
	set renderDiagnostics(e) {
		this.#r = e, this.#v(), this.#g();
	}
	init() {
		Kl(this, [
			"value",
			"readOnly",
			"figures",
			"renderDiagnostics"
		]), this.#f();
	}
	connectedCallback() {
		super.connectedCallback(), this.#c || this.#f();
	}
	disconnectedCallback() {
		queueMicrotask(() => {
			this.isConnected || this.#p();
		});
	}
	#f() {
		this.#c = !0, this.#h(), this.#s = (this.#s ?? Promise.resolve()).then(() => this.#m());
	}
	#p() {
		this.#c = !1, this.#a?.dispose(), this.#a = null, this.#i = null, this.#e = this.value, this.editor?.dispose(), this.editor = null;
		let e = this.querySelector(".host");
		e?.replaceChildren(), e?.setAttribute("data-loading", "true");
	}
	whenLoaded() {
		return this.#s ?? Promise.resolve();
	}
	insert(e) {
		this.editor?.insert(e);
	}
	async insertFigure(e) {
		if (await this.#s, !this.editor || this.#t) return !1;
		let { edits: t, caret: n } = T(this.editor.getValue(), this.editor.caret(), e);
		return this.editor.applyEdits(t, n), !0;
	}
	focus() {
		this.editor?.focus();
	}
	async getDiagnostics() {
		return (await this.findings()).diagnostics;
	}
	async findings() {
		let e = () => this.#l?.source === this.value ? this.#l : null;
		e() || await new Promise((e) => {
			let t = () => {
				clearTimeout(n), this.removeEventListener("latex-diagnostics", t), e();
			}, n = setTimeout(t, Sm);
			this.addEventListener("latex-diagnostics", t);
		});
		let t = e();
		return {
			diagnostics: t?.diagnostics ?? am(this.value).diagnostics,
			complete: t !== null
		};
	}
	getSuggestions() {
		return this.#u;
	}
	suggest(e) {
		let { start: t, end: n, text: r, intent: i } = e;
		return this.#d.suggest({
			start: t,
			end: n,
			text: r,
			note: i,
			author: "assistant"
		}) ? this.#d.store.getState().focus : null;
	}
	edit({ start: e, end: t, text: n }) {
		return this.#d.edit({
			start: e,
			end: t,
			text: n,
			author: "assistant"
		});
	}
	acceptSuggestion(e) {
		return this.#u.some((t) => t.id === e) ? (this.#d.accept(e), !0) : !1;
	}
	rejectSuggestion(e) {
		return this.#d.reject(e);
	}
	async #m() {
		let e = this.querySelector(".host"), { createLatexEditor: t } = await import("./monaco-BDB1kcXX.js");
		this.#c && !this.editor && (this.editor = t(e, this.#e, (e) => {
			this.#e = e, this.#o(), this.dispatchEvent(new CustomEvent("latex-change", {
				bubbles: !0,
				detail: e
			}));
		}, void 0, {
			figures: () => this.#n,
			onEdits: (e, { replaced: t, ...n }) => {
				let r = this.editor.getValue();
				t ? this.#d.sourceReplaced(r, n.version) : this.#d.applyEdits(e, r, n);
			},
			onCaret: (e) => this.#d.caretAt(e)
		}), this.#d.sourceReplaced(this.#e, this.editor.version()), this.editor.setReadOnly(this.#t), e.removeAttribute("data-loading"), this.#v());
	}
	#h() {
		if (typeof Worker < "u") try {
			let e = new Worker(new URL(
				/* @vite-ignore */
				new URL("assets/language.worker-9x2x7QER.js", import.meta.url).href,
				"" + import.meta.url
			), {
				type: "module",
				name: "language"
			}), t = new hm(e, (e, t) => {
				this.#i = {
					source: e,
					diagnostics: t
				}, this.#v(), this.#g();
			});
			e.addEventListener("error", () => {
				t.dispose(), this.#a = null, this.#i = null, this.#g();
			}), this.#a = t, this.#o();
		} catch {}
	}
	#g() {
		let e = this.value, t = this.#r ?? this.#i;
		if (!t || this.#a && this.#i?.source !== e) return;
		let n = Cu({
			...t,
			language: this.#i
		}, e);
		if (!n) return;
		let r = this.#l;
		(r?.source !== e || JSON.stringify(r.diagnostics) !== JSON.stringify(n)) && (this.#l = {
			source: e,
			diagnostics: n
		}, this.dispatchEvent(new CustomEvent("latex-diagnostics", {
			bubbles: !0,
			detail: this.#l
		})));
	}
	#_() {
		let e = this.#d.store.getState();
		this.editor?.getValue() === e.source && this.editor.setChanges(vm(e));
		let t = this.#u;
		this.#u = gm(e), _m(t, this.#u) || this.dispatchEvent(new CustomEvent("latex-suggestions", {
			bubbles: !0,
			detail: { suggestions: this.#u }
		}));
	}
	#v() {
		if (!this.editor) return;
		let e = this.editor.getValue(), t = this.#r ?? this.#i;
		if (!t) return;
		let n = Cu({
			...t,
			language: this.#r ? this.#i : null
		}, e);
		n && this.editor.setDiagnostics(e, n);
	}
};
customElements.get(Cm.tagName) || customElements.define(Cm.tagName, Cm);
// src/commands/line-count.ts
function wm(e) {
	let t = 0, n = -Infinity, r = 0;
	for (let i of e.filter((e) => e.height > 0).toSorted((e, t) => e.top - t.top)) n - i.top < Math.min(r, i.height) / 2 && t++, n = Math.max(n, i.top + i.height), r = i.height;
	return t;
}
// src/commands/measure-layout.ts
function Tm(e) {
	let t = e?.querySelector(".latex-document");
	if (!t?.offsetHeight) return null;
	let n = [], r = t.ownerDocument.createTreeWalker(t, NodeFilter.SHOW_TEXT), i = t.ownerDocument.createRange();
	for (; r.nextNode();) r.currentNode.parentElement?.closest("math") || (i.selectNodeContents(r.currentNode), n.push(...i.getClientRects()));
	let a = t.ownerDocument.defaultView, o = parseFloat(a.getComputedStyle(t).getPropertyValue("--text-height")) * 96 / 72;
	return {
		lines: wm(n),
		estimated_pages: o ? Math.ceil(t.offsetHeight / o) : 1
	};
}
// zotero-plugin/src/validate.ts
function Em(e, t) {
	if (e.type !== "object") return Dm(e, t, "value");
	if (typeof t != "object" || !t || Array.isArray(t)) return ["arguments must be an object"];
	let n = t, r = [];
	for (let t of e.required ?? []) n[t] === void 0 && r.push(`${t} is required`);
	for (let [t, i] of Object.entries(n)) {
		let n = e.properties[t];
		n ? i !== void 0 && r.push(...Dm(n, i, t)) : r.push(`${t} is not a known argument`);
	}
	return r;
}
function Dm(e, t, n) {
	switch (e.type) {
		case "string": return typeof t == "string" ? e.minLength !== void 0 && t.length < e.minLength ? [`${n} must be at least ${e.minLength} characters`] : e.maxLength !== void 0 && t.length > e.maxLength ? [`${n} must be at most ${e.maxLength} characters`] : e.pattern && !new RegExp(e.pattern).test(t) ? [`${n} is not in the expected form`] : e.enum && !e.enum.includes(t) ? [`${n} must be one of ${e.enum.join(", ")}`] : [] : [`${n} must be a string`];
		case "integer": return typeof t != "number" || !Number.isInteger(t) ? [`${n} must be an integer`] : e.minimum !== void 0 && t < e.minimum ? [`${n} must be at least ${e.minimum}`] : e.maximum !== void 0 && t > e.maximum ? [`${n} must be at most ${e.maximum}`] : [];
		case "boolean": return typeof t == "boolean" ? [] : [`${n} must be true or false`];
		case "array": return Array.isArray(t) ? t.flatMap((t, r) => Dm(e.items, t, `${n}[${r}]`)) : [`${n} must be an array`];
		case "object": return Em(e, t);
	}
}
// src/commands/command.ts
var Om = [
	"none",
	"read",
	"propose",
	"edit"
], km = (e, t) => Om.indexOf(e) >= Om.indexOf(t);
function Am(e) {
	return e;
}
var Q = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.code = e;
	}
}, jm = {
	read: "read",
	propose: "propose changes to",
	edit: "change"
};
async function Mm(e, t, n, r, i = {}) {
	let a = e.find((e) => e.name === r);
	if (!a) return {
		ok: !1,
		code: "unknown-command",
		message: `Unknown tool ${r}.`
	};
	let o = n[a.on];
	if (!km(o, a.access)) return {
		ok: !1,
		code: "not-allowed",
		message: a.on === "document" && o === "none" ? n.denied : `The author doesn’t let you ${jm[a.access]} ${a.on === "document" ? "this document" : "the Zotero library"}.`
	};
	let s = Em(a.input, i);
	if (s.length) return {
		ok: !1,
		code: "invalid-arguments",
		message: `Invalid arguments: ${s.join("; ")}.`
	};
	try {
		return {
			ok: !0,
			value: await a.run(t, i, n)
		};
	} catch (e) {
		return e instanceof Q ? {
			ok: !1,
			code: e.code,
			message: e.message
		} : {
			ok: !1,
			code: "failed",
			message: `That failed: ${e instanceof Error ? e.message : String(e)}`
		};
	}
}
// src/references/csl.ts
var Nm = {
	"article-journal": "article",
	"journal-article": "article",
	article: "article",
	"article-magazine": "article",
	"article-newspaper": "article",
	book: "book",
	monograph: "book",
	"edited-book": "book",
	chapter: "incollection",
	"book-chapter": "incollection",
	"paper-conference": "inproceedings",
	"proceedings-article": "inproceedings",
	report: "techreport",
	thesis: "phdthesis",
	dissertation: "phdthesis"
}, Pm = [
	"jan",
	"feb",
	"mar",
	"apr",
	"may",
	"jun",
	"jul",
	"aug",
	"sep",
	"oct",
	"nov",
	"dec"
], Fm = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'",
	nbsp: "\xA0"
}, Im = {
	i: "\\emph",
	em: "\\emph",
	b: "\\textbf",
	strong: "\\textbf",
	sub: "\\textsubscript",
	sup: "\\textsuperscript",
	scp: "\\textsc"
}, Lm = (e) => e.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (e, t) => t[0] === "#" ? String.fromCodePoint(t[1].toLowerCase() === "x" ? parseInt(t.slice(2), 16) : +t.slice(1)) : Fm[t.toLowerCase()] ?? e), Rm = (e) => e.replace(/([&%$#_{}])/g, "\\$1");
function zm(e, t = !1) {
	return Lm(e).split(/(\s+)/).map((e) => {
		if (!e || /^\s+$/.test(e)) return e;
		let n = Rm(e);
		return t && /^.+[A-Z]/u.test(e.replace(/^[^\p{L}]+/u, "")) ? `{${n}}` : n;
	}).join("");
}
function Bm(e, t = !1) {
	let n = "", r = [];
	for (let i of e.split(/(<\/?[a-z][a-z0-9]*[^>]*>)/i)) {
		let e = /^<(\/?)([a-z][a-z0-9]*)/i.exec(i);
		if (!e) n += zm(i, t);
		else {
			let t = Im[e[2].toLowerCase()];
			if (!t) continue;
			e[1] ? r.pop() !== void 0 && (n += "}") : (r.push(t), n += `${t}{`);
		}
	}
	return n + "}".repeat(r.length);
}
var $ = (e) => {
	let t = Array.isArray(e) ? e[0] : e;
	return (typeof t == "string" || typeof t == "number") && String(t).trim() || void 0;
};
function Vm(e) {
	if (Array.isArray(e) && e.length) return e.map((e) => typeof e.literal == "string" ? `{${zm(e.literal)}}` : [
		[$(e["non-dropping-particle"]), $(e.family)].filter(Boolean).join(" "),
		$(e.suffix),
		$(e.given)
	].filter(Boolean).map((e) => Rm(e)).join(", ")).join(" and ");
}
function Hm(e) {
	for (let t of [
		"issued",
		"published-print",
		"published",
		"published-online",
		"created"
	]) {
		let n = e[t]?.["date-parts"]?.[0];
		if (Array.isArray(n) && n[0] != null) return n.map(Number);
		let r = e[t], i = /\b(\d{4})\b/.exec(String(r?.raw ?? r?.literal ?? ""));
		if (i) return [Number(i[1])];
	}
}
var Um = (e) => /^https?:\/\/(dx\.)?doi\.org\//i.test(e);
function Wm(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) throw Error("The response is not a CSL-JSON record.");
	let t = e, n = Nm[String(t.type)] ?? "misc", r = [], i = (e, t) => {
		t && r.push({
			name: e,
			value: t
		});
	}, a = $(t["container-title"]), o = $(t.publisher);
	i("author", Vm(t.author)), i("editor", Vm(t.editor));
	let s = $(t.title);
	i("title", s && Bm(s, !0)), n === "article" ? i("journal", a && Bm(a)) : (n === "incollection" || n === "inproceedings") && i("booktitle", a && Bm(a)), i("series", $(t["collection-title"]) && Bm($(t["collection-title"]))), i("edition", $(t.edition)), i("volume", $(t.volume)), i("number", $(t.issue ?? t.number)?.replace(/\s*[-–]\s*/g, "--")), i("pages", $(t.page)?.replace(/\s*[-–]\s*/g, "--")), i(n === "techreport" ? "institution" : n === "phdthesis" ? "school" : "publisher", o && zm(o)), i("address", $(t["publisher-place"]) && zm($(t["publisher-place"])));
	let c = Hm(t);
	c && (i("year", String(c[0])), c[1] >= 1 && c[1] <= 12 && r.push({
		name: "month",
		value: Pm[c[1] - 1],
		macro: !0
	})), i("isbn", $(t.ISBN)), i("doi", $(t.DOI));
	let l = $(t.URL);
	return l && !Um(l) && i("url", l), {
		type: n,
		fields: r
	};
}
// src/references/keys.ts
var Gm = new Set("a ab aboard about above across after against al along amid among an and anti around as at before behind below beneath beside besides between beyond but by d da das de del della dem den der des despite die do down du during ein eine einem einen einer eines el en et except for from gli i il in inside into is l la las le les like lo los near nor of off on onto or over past per plus round save since so some sur than the through to toward towards un una une under unlike until up upon versus via von while with within without yet zu zum".split(" ")), Km = {
	ss: "ss",
	ae: "ae",
	AE: "AE",
	oe: "oe",
	OE: "OE",
	o: "o",
	O: "O",
	aa: "a",
	AA: "A",
	l: "l",
	L: "L",
	i: "i",
	j: "j"
};
function qm(e) {
	return e.replace(/\\[`'^"~=.uvHtcdbrk]\s*\{?\s*([A-Za-z])\}?/g, "$1").replace(/\\([A-Za-z]+)\s*(\{)?/g, (e, t, n) => Km[t] ?? (n ? "{" : t)).replace(/[{}]/g, "").replace(/ß/g, "ss").replace(/[æÆ]/g, "ae").replace(/[œŒ]/g, "oe").replace(/[øØ]/g, "o").replace(/[łŁ]/g, "l").normalize("NFKD").replace(/[̀-ͯ]/g, "");
}
var Jm = (e) => qm(e).toLowerCase().replace(/[^a-z0-9]/g, "");
function Ym(e) {
	let t = e.fields.get("author") || e.fields.get("editor");
	return t ? Jm(cr(t, 1, "{ll}")) : "";
}
function Xm(e, t) {
	return qm(e.fields.get("title") ?? "").toLowerCase().split(/[^a-z0-9]+/).filter((e) => e && !Gm.has(e)).slice(0, t);
}
function Zm(e) {
	let t = e.fields.get("year") || e.fields.get("date") || "";
	return /\d{4}/.exec(t)?.[0] ?? "";
}
function Qm(e, t = /* @__PURE__ */ new Set()) {
	return $m([...Ym(e) ? [Ym(e), ...Xm(e, 1)] : Xm(e, 2), Zm(e)].filter(Boolean).join("_") || "ref", t);
}
function $m(e, t) {
	let n = new Set([...t].map((e) => e.toLowerCase()));
	if (!n.has(e.toLowerCase())) return e;
	for (let t = 1;; t++) {
		let r = e + eh(t);
		if (!n.has(r.toLowerCase())) return r;
	}
}
function eh(e) {
	let t = "";
	for (; e > 0; e = Math.floor((e - 1) / 26)) t = String.fromCharCode(97 + (e - 1) % 26) + t;
	return t;
}
// src/references/input.ts
var th = /\b(10\.\d{4,9}\/\S+)/, nh = /(?:arxiv:\s*|arxiv\.org\/(?:abs|pdf)\/)([a-z-]+(?:\.[a-z]{2})?\/\d{7}|\d{4}\.\d{4,5})(?:v\d+)?/i, rh = (e) => {
	try {
		return decodeURIComponent(e);
	} catch {
		return e;
	}
};
function ih(e) {
	let t = e.trim(), n = nh.exec(t);
	if (n) return {
		kind: "doi",
		doi: `10.48550/arXiv.${n[1]}`
	};
	let r = th.exec(rh(t));
	if (r) {
		let e = r[1].replace(/[.,;:'"]+$/, ""), t = (t, n) => e.endsWith(n) && e.split(t).length < e.split(n).length;
		for (; t("(", ")") || t("[", "]");) e = e.slice(0, -1);
		return {
			kind: "doi",
			doi: e
		};
	}
	try {
		let e = new URL(t);
		if ((e.protocol === "http:" || e.protocol === "https:") && e.hostname) return {
			kind: "url",
			url: t
		};
	} catch {}
	return { kind: "invalid" };
}
// src/references/same-work.ts
var ah = (e) => qm(e).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function oh(e, t) {
	let [n, r] = [ah(e), ah(t)].sort((e, t) => e.length - t.length);
	if (!n || n === r || n.length > 15 && r.includes(n)) return !0;
	let i = (e) => new Set(e.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []), [a, o] = [i(e), i(t)];
	return [...a].filter((e) => o.has(e)).length / Math.max(1, (/* @__PURE__ */ new Set([...a, ...o])).size) >= .6;
}
var sh = (e) => ah(e.split(/[:?]|\s-+\s/)[0]), ch = {
	conference: "inproceedings",
	online: "misc",
	electronic: "misc",
	www: "misc"
}, lh = /^(?:arxiv:)?([a-z-]+(?:\.[a-z]{2})?\/\d{7}|\d{4}\.\d{4,5})/i;
function uh(e) {
	let t = lh.exec(e("eprint"));
	for (let n of [
		e("doi"),
		t ? `arXiv:${t[1]}` : "",
		e("url") || e("howpublished")
	]) {
		let e = ih(n);
		if (e.kind === "doi") return e.doi.toLowerCase();
	}
	return "";
}
function dh({ type: e, fields: t }) {
	let n = (e) => om(t.get(e) ?? ""), r = t.get("author") || t.get("editor") || "", i = r ? Array.from({ length: nr(r) }, (e, t) => ah(cr(r, t + 1, "{ll}"))) : [], a = i.at(-1) === "others", o = ih(t.get("url") ?? "");
	return {
		type: ch[e] ?? e,
		doi: uh(n),
		url: o.kind === "url" ? n("url").replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "") : "",
		title: n("title"),
		authors: a ? i.slice(0, -1) : i,
		more: a,
		year: /\d{4}/.exec(n("year") || n("date"))?.[0] ?? "",
		where: ah(n("journal") || n("journaltitle") || n("booktitle") || n("publisher")),
		volume: ah(n("volume")),
		page: /\w+/.exec(n("pages"))?.[0] ?? "",
		edition: ah(n("edition"))
	};
}
function fh(e, t) {
	let [n, r] = [ah(e), ah(t)];
	return !!n && (n === r || n === sh(t) || r === sh(e));
}
function ph(e, t) {
	let n = Math.min(e.authors.length, t.authors.length);
	return e.authors.length !== t.authors.length && (!n || !(e.authors.length < t.authors.length ? e : t).more) ? !1 : e.authors.slice(0, n).every((e, n) => e === t.authors[n]);
}
var mh = (e, t) => !!e && !!t && e !== t;
function hh(e, t) {
	return e.doi && t.doi ? e.doi === t.doi && oh(e.title, t.title) : !e.title || !t.title ? !!e.url && e.url === t.url : fh(e.title, t.title) && e.type === t.type && e.year === t.year && ph(e, t) && (e.authors.length > 0 || e.where === t.where) && !mh(e.volume, t.volume) && !mh(e.page, t.page) && !mh(e.edition, t.edition);
}
var gh = /* @__PURE__ */ new WeakMap();
function _h(e) {
	let t = gh.get(e);
	return t || gh.set(e, t = e.entries.map(dh)), t;
}
function vh(e, t, n = "") {
	let r = dh(t), i = Object.keys(e).sort((e, t) => Number(t === n) - Number(e === n));
	for (let t of i) {
		let n = Ln(e[t]), i = _h(n).findIndex((e) => hh(e, r));
		if (i >= 0) return {
			file: t,
			key: n.entries[i].key
		};
	}
	return null;
}
function yh(e, t, n = "") {
	let [r] = An(t).entries;
	return r ? vh(e, r, n) : null;
}
// src/references/serialize.ts
function bh(e, t) {
	let n = t.fields.map((e) => `  ${e.name} = ${e.macro ? e.value : `{${e.value}}`},`);
	return `@${t.type}{${e},\n${n.join("\n")}\n}\n`;
}
// src/references/lookup.ts
function xh(e, t) {
	let n = Wm(e), r = Qm({ fields: new Map(n.fields.map((e) => [e.name, e.value])) }, t);
	return {
		ok: !0,
		key: r,
		text: bh(r, n)
	};
}
// src/references/cite-check.ts
function Sh(e) {
	let t = [];
	return Xr(O(e).root.children, (n) => {
		if (n.kind !== "command" || !(s.has(n.name) || n.name === "nocite")) return;
		let r = n.args.filter((e) => !e.optional).at(-1);
		if (!r || e[r.range.start] !== "{") return;
		let i = e.slice(r.range.start + 1, r.range.end);
		for (let e of i.matchAll(/[^\s,{}]+/g)) {
			if (e[0] === "*") continue;
			let n = r.range.start + 1 + e.index;
			t.push({
				key: e[0],
				start: n,
				end: n + e[0].length
			});
		}
	}), t;
}
function Ch(e) {
	let t = /(?:1[5-9]|20)\d\d/.exec(e)?.[0] ?? "", [n = "", ...r] = e.replace(t, " ").split(/[^\p{L}]+/u).filter((e) => e.length > 1);
	return {
		author: n,
		year: t,
		words: r
	};
}
function wh(e) {
	let { author: t, year: n } = Ch(e);
	return t ? `${t} ${n}`.trim() : "";
}
var Th = (e) => qm(e).toLowerCase();
function Eh(e, t) {
	let n = Ch(e);
	if (!n.author || !`${Th(t.authors)} ${Th(Ch(t.key).author)}`.includes(Th(n.author))) return !1;
	if (n.year && n.year === t.year) return !0;
	let r = `${Th(t.title)} ${Th(t.key)}`;
	return n.words.some((e) => e.length > 3 && r.includes(Th(e)));
}
var Dh = 4, Oh = class extends EventTarget {
	deps;
	asked = /* @__PURE__ */ new Map();
	pending = /* @__PURE__ */ new Map();
	indexed = null;
	constructor(e) {
		super(), this.deps = e;
	}
	entries() {
		let e = this.deps.sources();
		return this.indexed?.sources !== e && (this.indexed = {
			sources: e,
			entries: cm(e)
		}), this.indexed.entries;
	}
	inLibrary(e) {
		let t = e.toLowerCase();
		return this.entries().some((e) => e.key.toLowerCase() === t);
	}
	search(e, t = 20) {
		let n = Th(e).split(/\s+/).filter(Boolean);
		return this.entries().filter((e) => {
			let t = Th(`${e.key} ${e.authors} ${e.year} ${e.title}`);
			return n.every((e) => t.includes(e));
		}).slice(0, t);
	}
	view(e) {
		if (this.inLibrary(e)) return {
			key: e,
			state: "library",
			candidates: []
		};
		let t = this.asked.get(e), n = t?.item && this.sameInLibrary(t.item), r = n ? [n] : (t?.candidates ?? []).map((e) => e.item && this.sameInLibrary(e.item) || e), i = [...n ? [] : this.closeInLibrary(e), ...r].filter((e, t, n) => n.findIndex((t) => t.key === e.key) === t).slice(0, Dh);
		return n ? {
			key: e,
			state: "missing",
			known: n.key,
			candidates: i
		} : t ? {
			...t,
			candidates: i
		} : {
			key: e,
			state: this.pending.has(e) ? "checking" : "unchecked",
			candidates: i
		};
	}
	sameInLibrary(e) {
		let t = yh(this.deps.sources(), e.text), n = t && this.entries().find((e) => e.key === t.key);
		if (!n) return;
		let { key: r, authors: i, year: a, title: o } = n;
		return {
			key: r,
			authors: i,
			year: a,
			title: o,
			from: "library"
		};
	}
	closeInLibrary(e) {
		return this.entries().filter((t) => Eh(e, t)).map(({ authors: e, year: t, title: n, key: r }) => ({
			key: r,
			authors: e,
			year: t,
			title: n,
			from: "library"
		}));
	}
	async check(e) {
		let t = this.view(e);
		if ([
			"library",
			"zotero",
			"missing"
		].includes(t.state)) return t;
		let n = this.pending.get(e);
		return n || (n = this.ask(e), this.pending.set(e, n), this.asked.delete(e), this.changed(), n.then((t) => {
			this.pending.get(e) === n && (this.pending.delete(e), this.asked.set(e, t), this.changed());
		})), await n, this.view(e);
	}
	async ask(e) {
		let t = wh(e);
		if (!t) return {
			key: e,
			state: "missing",
			candidates: []
		};
		let n;
		try {
			n = await this.deps.search(t);
		} catch (e) {
			n = {
				ok: !1,
				message: String(e)
			};
		}
		if (!n) return {
			key: e,
			state: "no-zotero",
			candidates: []
		};
		if (!n.ok) return {
			key: e,
			state: "failed",
			candidates: [],
			message: n.message
		};
		let r = new Set(this.entries().map((e) => e.key)), i = [];
		for (let t of n.hits) {
			let n = kh(t, e, r);
			if (!n) continue;
			if (n.exact) return {
				key: e,
				state: "zotero",
				item: n.item,
				candidates: []
			};
			r.add(n.item.key);
			let { key: a, authors: o, year: s, title: c } = n.item, l = {
				key: a,
				authors: o,
				year: s,
				title: c,
				item: n.item
			};
			Eh(e, l) && i.push({
				...l,
				from: "zotero"
			});
		}
		return {
			key: e,
			state: "missing",
			candidates: i
		};
	}
	checkText(e) {
		return Promise.all(this.keysIn(e).map((e) => this.check(e)));
	}
	keysIn(e) {
		return [...new Set(Sh(e).map((e) => e.key))];
	}
	async ensure(e) {
		let t = [];
		for (let n of await this.checkText(e)) n.state === "zotero" ? await this.deps.add(n.item) : n.state !== "library" && t.push(n.key);
		return this.changed(), t;
	}
	async adopt(e) {
		e.item && await this.deps.add(e.item);
	}
	async repairs(e, t, n, r) {
		let i = [];
		for (let a of Sh(e)) {
			if (a.end < t || a.start > n) continue;
			let e = r ? await this.check(a.key) : this.view(a.key);
			if (e.state !== "library") {
				e.item && i.push({
					title: `Add ${e.key} from Zotero`,
					add: e.item
				});
				for (let t of e.candidates) i.push({
					title: `Cite ${t.key} instead${t.from === "zotero" ? ", from Zotero" : ""} (${`${t.authors} ${t.year}`.trim()})`,
					edit: {
						start: a.start,
						end: a.end,
						text: t.key
					},
					...t.item ? { add: t.item } : {}
				});
			}
		}
		return i;
	}
	reset() {
		this.asked.clear(), this.pending.clear(), this.changed();
	}
	changed() {
		this.dispatchEvent(new Event("change"));
	}
};
function kh(e, t, n) {
	let r = {
		authors: e.creators,
		year: e.year,
		title: e.title
	};
	try {
		let i = [e.csl["citation-key"], xh(e.csl, /* @__PURE__ */ new Set()).key].some((e) => typeof e == "string" && e.toLowerCase() === t.toLowerCase()), a = i ? {
			key: t,
			text: bh(t, Wm(e.csl))
		} : xh(e.csl, n);
		return {
			exact: i,
			item: {
				key: a.key,
				text: a.text,
				...r
			}
		};
	} catch {
		return null;
	}
}
// src/commands/outline.ts
var Ah = {
	chapter: 0,
	section: 1,
	subsection: 2,
	subsubsection: 3
}, jh = /* @__PURE__ */ new Set([
	"itemize",
	"enumerate",
	"description"
]), Mh = {
	figure: "figure",
	table: "table",
	algorithm: "algorithm",
	abstract: "abstract",
	thebibliography: "bibliography"
}, Nh = /* @__PURE__ */ new Set([
	"ref",
	"eqref",
	"pageref"
]);
function Ph(e) {
	let t = 3735928559, n = 1103547991;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 2654435761), n = Math.imul(n ^ i, 1597334677);
	}
	return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(n ^ n >>> 13, 3266489909), n = Math.imul(n ^ n >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (4294967296 * (2097151 & n) + (t >>> 0)).toString(36);
}
var Fh = (e) => e.replace(/\s+/g, " ").trim(), Ih = (e) => qm(e).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "untitled", Lh = (e) => e.kind === "command" ? e.args.find((e) => !e.optional)?.children ?? [] : [];
function Rh(e, t) {
	for (let n of e) {
		if (n.kind === "command" && n.name === t) return n;
		let e = "children" in n ? Rh(n.children, t) : null;
		if (e) return e;
	}
	return null;
}
var zh = new Set("maketitle tableofcontents title author date newpage clearpage bibliography bibliographystyle vspace setlength".split(" ")), Bh = (e) => e.some((e) => e.kind === "text" && /[\p{L}\p{N}]/u.test(e.value) || e.kind === "math" || e.kind === "verb" || e.kind === "group" && Bh(e.children) || e.kind === "command" && e.name !== "label" && !zh.has(e.name) && e.args.some((e) => !e.optional && Bh(e.children)));
function Vh(e) {
	return e.mathMode ? "equation" : jh.has(e.name) ? "list" : Mh[e.name.replace(/\*$/, "")] ?? "environment";
}
function Hh(e) {
	let { root: n } = O(e), r = h(n), i = [0];
	for (let t = e.indexOf("\n"); t >= 0; t = e.indexOf("\n", t + 1)) i.push(t + 1);
	let a = (e) => {
		let t = 0, n = i.length;
		for (; n - t > 1;) {
			let r = t + n >> 1;
			i[r] <= e ? t = r : n = r;
		}
		return t + 1;
	}, o = /* @__PURE__ */ new Map(), s = (e) => {
		let t = (o.get(e) ?? 0) + 1;
		return o.set(e, t), t > 1 ? `${e}~${t}` : e;
	}, c = [], l = [], u = [
		0,
		0,
		0,
		0
	], d = +!!r.body.some((e) => e.kind === "command" && e.name === "chapter"), f = 0, p = null, m = (e) => (l.at(-1)?.node.children ?? c).push(e), g = (e, t) => ({
		lines: [a(e), a(Math.max(e, t - 1))],
		start: e,
		end: t
	}), _ = (t, n, r, i, a = {}) => {
		f = r;
		let o = Ph(e.slice(n, r));
		m({
			id: s(i ? `label:${i}` : `${t}:${o}`),
			rev: o,
			kind: t,
			...a,
			...g(n, r)
		});
	}, v = (t) => {
		for (; l.length && l.at(-1).node.level >= t;) {
			let { node: t, until: n } = l.pop(), r = Math.max(n, f);
			Object.assign(t, g(t.start, r), { rev: Ph(e.slice(t.start, r)) });
		}
	}, y = [], b = () => {
		let e = (e) => e.kind !== "space" && e.kind !== "comment" && !(e.kind === "command" && zh.has(e.name)), t = y.findIndex(e), n = y.findLastIndex(e), r = y.slice(t, n + 1);
		y = [], t < 0 || (Bh(r) ? _("paragraph", r[0].range.start, r.at(-1).range.end, x(r)) : f = Math.max(f, r.at(-1).range.end));
	}, x = (e) => {
		let n = Rh(e, "label");
		return n ? t(Lh(n)).trim() : "";
	}, S = (e) => {
		for (let [t, n] of e.entries()) if (n !== p) {
			if (n.kind === "parbreak") b();
			else if (n.kind === "command" && Object.hasOwn(Ah, n.name)) {
				b();
				let r = Ah[n.name] + d;
				v(r);
				let i = Fh(E(Lh(n))), a = e.slice(t + 1).find((e) => e.kind !== "space"), o = a?.kind === "command" && a.name === "label", c = x(o ? [a] : Lh(n));
				o && (p = a), n.star || (u[r - 1]++, u.fill(0, r));
				let h = {
					id: s(c ? `label:${c}` : `section:${Ih(i)}`),
					rev: "",
					kind: "section",
					title: i,
					...n.star ? {} : { number: u.slice(0, r).join(".") },
					level: r,
					...g(n.range.start, n.range.end),
					children: []
				};
				m(h), f = n.range.end, l.push({
					node: h,
					until: (o ? a : n).range.end
				});
			} else if (n.kind === "environment" && n.name === "frontmatter") b(), S(n.children), b();
			else if (n.kind === "environment") {
				b();
				let e = Rh(n.children, "caption"), t = Vh(n);
				_(t, n.range.start, n.range.end, x(n.children), {
					...e ? { title: Fh(E(Lh(e))) } : {},
					...t === "environment" ? { environment: n.name } : {}
				});
			} else n.kind === "math" && n.display ? (b(), _("equation", n.range.start, n.range.end, x(n.children))) : n.kind === "verbatim" ? (b(), _("code", n.range.start, n.range.end, "")) : y.push(n);
		}
	};
	return S(r.body), b(), v(1), {
		title: Fh(E(r.metadata.title ?? [])),
		class: r.documentClass?.name ?? "",
		packages: r.packages,
		nodes: c,
		root: n
	};
}
function Uh(e, t, n) {
	for (let r of e) {
		if (r.id === t) return {
			node: r,
			section: n
		};
		let e = r.children && Uh(r.children, t, r);
		if (e) return e;
	}
	return null;
}
var Wh = (e, t) => Uh(e.nodes, t)?.node ?? null, Gh = 100, Kh = (e, t = Gh) => {
	let n = Fh(e);
	return n.length > t ? `${n.slice(0, t).trimEnd()}…` : n;
};
function qh(e, n, r) {
	let i = Uh(n.nodes, r);
	if (!i) return null;
	let { children: a, ...o } = i.node, s = e.slice(o.start, o.end), c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set();
	return b(n.root, (e) => {
		e.kind === "command" && (e.range.start < o.start || e.range.end > o.end || (e.name === "label" ? c : Nh.has(e.name) ? l : null)?.add(t(Lh(e)).trim()));
	}), {
		...o,
		text: s,
		...i.section ? { section: i.section.id } : {},
		cites: [...new Set(Sh(s).map((e) => e.key))],
		labels: [...c],
		refers_to: [...l],
		...a ? { parts: a.map((t) => ({
			id: t.id,
			kind: t.kind,
			...t.title ? { title: t.title } : {},
			excerpt: Kh(e.slice(t.start, t.end))
		})) } : {}
	};
}
// src/commands/render-diff.ts
var Jh = (e) => typeof e == "string" ? e : e.children.map(Jh).join(""), Yh = (e) => Kh(Jh(e), 200) || `<${e.tag}>`, Xh = 400;
function Zh(e, t) {
	let n = (e) => e.children.filter((e) => typeof e != "string"), r = n(e), i = n(t), a = r.map(Dn), o = i.map(Dn), s = Math.min(a.length, o.length), c = 0;
	for (; c < s && a[c] === o[c];) c++;
	let l = 0;
	for (; l < s - c && a.at(-1 - l) === o.at(-1 - l);) l++;
	r = r.slice(c, r.length - l), i = i.slice(c, i.length - l), a = a.slice(c, a.length - l), o = o.slice(c, o.length - l);
	let u = [], d = [], f = [], p = () => {
		for (let e = 0; e < Math.max(d.length, f.length); e++) u.push({
			change: d[e] ? f[e] ? "changed" : "removed" : "added",
			...d[e] ? { before: Yh(d[e]) } : {},
			...f[e] ? { after: Yh(f[e]) } : {}
		});
		d = [], f = [];
	};
	if (r.length > Xh || i.length > Xh) return d = r, f = i, p(), u;
	let m = Array.from({ length: a.length + 1 }, () => new Uint16Array(o.length + 1));
	for (let e = a.length - 1; e >= 0; e--) for (let t = o.length - 1; t >= 0; t--) m[e][t] = a[e] === o[t] ? m[e + 1][t + 1] + 1 : Math.max(m[e + 1][t], m[e][t + 1]);
	let h = 0, g = 0;
	for (; h < a.length || g < o.length;) h < a.length && g < o.length && a[h] === o[g] ? (p(), h++, g++) : g >= o.length || h < a.length && m[h + 1][g] >= m[h][g + 1] ? d.push(r[h++]) : f.push(i[g++]);
	return p(), u;
}
// src/commands/check.ts
var Qh = [
	"error",
	"warning",
	"info",
	"hint"
], $h = 50, eg = 20, tg = (e) => [...new Set(e)];
function ng(e) {
	let { source: t, diagnostics: n } = e, r = n.filter((e) => e.source === "spell"), i = (e.spelling ? n : n.filter((e) => e.source !== "spell")).toSorted((e, t) => Qh.indexOf(e.severity) - Qh.indexOf(t.severity) || e.range.start - t.range.start), a = (e, t) => tg(n.filter((t) => e.includes(t.code)).map((e) => t.exec(e.message)?.[1] ?? "").filter(Boolean)), o = {
		error: 0,
		warning: 0,
		info: 0,
		hint: 0
	};
	for (let e of i) o[e.severity]++;
	let s = e.rendered && Zh(e.rendered.before, e.rendered.after);
	return {
		rev: Ph(t),
		complete: e.complete,
		counts: o,
		findings: i.slice(0, $h).map((e) => ({
			code: e.code,
			severity: e.severity,
			message: e.message,
			line: t.slice(0, e.range.start).split("\n").length,
			...e.range,
			text: Kh(t.slice(e.range.start, e.range.end)),
			...e.fixes?.length ? { fixes: e.fixes.map((e) => e.title) } : {}
		})),
		more: Math.max(0, i.length - $h),
		spelling: r.length,
		undefined_references: a(["ref/undefined-reference"], /^Reference "([^"]+)"/),
		undefined_citations: a(["ref/undefined-citation"], /^Citation "([^"]+)"/),
		unsupported: a(["syntax/unknown-command", "syntax/unknown-environment"], /^(?:The )?(\S+)/),
		...s ? { rendered: {
			changes: s.slice(0, eg),
			more: Math.max(0, s.length - eg),
			before: e.rendered.layoutBefore,
			after: e.rendered.layoutAfter
		} } : {},
		pdflatex: null
	};
}
// src/assistant/edits.ts
function rg(e, t, n) {
	let r = [], i = 1, a = 0;
	for (let n = e.indexOf(t); t && n >= 0; n = e.indexOf(t, n + 1)) {
		for (; a < n; a++) e[a] === "\n" && i++;
		r.push({
			start: n,
			line: i
		});
	}
	if (!r.length) return { problem: "That quote was not found in the document: quote it exactly, without line numbers." };
	let o = r.length === 1 ? r : r.filter((e) => e.line === n);
	if (o.length === 1) return {
		start: o[0].start,
		end: o[0].start + t.length
	};
	if (o.length) return { problem: `That quote occurs ${o.length} times on line ${n}: quote more of the sentence.` };
	let s = [...new Set(r.map((e) => e.line))].join(", ");
	return { problem: `That quote occurs ${r.length} times, on lines ${s}: give the line, or quote more of the sentence.` };
}
// src/commands/edit-target.ts
function ig(e, t, n) {
	let { quote: r, id: i, place: a = "replace" } = t;
	if (r === void 0 == (i === void 0)) throw new Q("invalid-arguments", "Give either quote (the exact text) or id (from get_outline).");
	if (r !== void 0) {
		if (a === "replace" && r === n) throw new Q("refused", "The replacement is the same as the quote.");
		let i = rg(e, r, t.line);
		if ("problem" in i) throw new Q("not-found", i.problem);
		if (a === "replace") return {
			...i,
			text: n
		};
		let o = a === "before" ? i.start : i.end;
		return {
			start: o,
			end: o,
			text: n
		};
	}
	let o = Wh(Hh(e), i);
	if (!o) throw new Q("not-found", `Nothing in the document has the id ${i}: its text may have changed. Read get_outline again.`);
	if (a !== "replace") {
		let e = a === "before" ? o.start : o.end, t = n.trim();
		return {
			start: e,
			end: e,
			text: a === "before" ? `${t}\n\n` : `\n\n${t}`
		};
	}
	if (t.rev === void 0) throw new Q("invalid-arguments", "To replace a part by its id, give its rev from when you read it.");
	if (t.rev !== o.rev) throw new Q("stale", `${i} has changed since you read it: read it again with get_node.`);
	if (e.slice(o.start, o.end) === n) throw new Q("refused", "That is what the document says already.");
	return {
		start: o.start,
		end: o.end,
		text: n
	};
}
// src/commands/document-commands.ts
var ag = {
	type: "object",
	properties: {},
	additionalProperties: !1
};
function og(e) {
	let t = e.document();
	if (!t) throw new Q("unavailable", "No document is open.");
	return t;
}
var sg = (e, t = 1, n = Infinity) => e.split("\n").map((e, t) => `${t + 1}| ${e}`).slice(t - 1, n).join("\n"), cg = (e) => ({
	id: e.id,
	kind: e.kind,
	...e.number ? { number: e.number } : {},
	...e.title ? { title: e.title } : {},
	...e.environment ? { environment: e.environment } : {},
	lines: e.lines,
	...e.children ? { children: e.children.map(cg) } : {}
});
function lg(e, t) {
	if (e.known) return `${e.key} is in the references library already, as ${e.known}: cite that.`;
	let n = t ? e.state === "missing" ? "is not in the references library or Zotero." : "is not in the references library, and Zotero couldn’t be searched." : "is not in the bibliography.", r = e.candidates.map((e) => `${e.key} (${e.authors} ${e.year}, “${e.title}”)`).join("; ");
	return `${e.key} ${n}${r ? ` Closest: ${r}.` : ""}`;
}
async function ug(e, t, n) {
	let { citations: r } = e, i = new Set(r.keysIn(t)), a = (await Promise.all(r.keysIn(n).filter((e) => !i.has(e)).map((e) => r.check(e)))).filter((e) => e.state !== "library" && e.state !== "zotero");
	if (a.length) throw new Q("refused", `No edit proposed. ${a.map((t) => lg(t, !e.citationHelp)).join(" ")} ${e.citationHelp ?? "Cite only references that exist: find one with references_search or search_items, or leave the citation out and tell the author what needs a source."}`);
}
async function dg(e, t, n, r) {
	let { source: i } = og(e), a = ig(i, t, n);
	await ug(e, i.slice(a.start, a.end), n);
	let o = og(e).source, s = o === i ? a : ig(o, t, n);
	return {
		...s,
		quote: o.slice(s.start, s.end),
		intent: r
	};
}
var fg = {
	type: "object",
	properties: {
		quote: {
			type: "string",
			minLength: 1,
			maxLength: 2e4,
			description: "The text to change, exactly as in the document. Quote the least that says what changes. Give this or id."
		},
		line: {
			type: "integer",
			minimum: 1,
			description: "The line the quote starts on, needed when it occurs more than once."
		},
		id: {
			type: "string",
			minLength: 1,
			maxLength: 500,
			description: "A part of the document by its id from get_outline or get_node, e.g. label:sec:methods."
		},
		rev: {
			type: "string",
			maxLength: 40,
			description: "The part’s rev from get_node, needed to replace it by id: the edit is refused if it has changed since."
		},
		place: {
			type: "string",
			enum: [
				"replace",
				"before",
				"after"
			],
			description: "Replace it (the default), or put the text before or after it."
		},
		replacement: {
			type: "string",
			maxLength: 5e4,
			description: "The LaTeX to put there. Empty deletes what it replaces."
		},
		intent: {
			type: "string",
			minLength: 1,
			maxLength: 500,
			description: "Why, in a sentence. The author sees it with the change."
		}
	},
	required: ["replacement", "intent"],
	additionalProperties: !1
};
async function pg(e, t, n) {
	await e.findings(og(e).source);
	let r = await dg(e, t, t.replacement, t.intent), i = og(e).source, a = e.layout(), o = n(r);
	if (!o) throw new Q("unavailable", "The document can’t be edited now: its editor isn’t open, or this tab is read-only.");
	return await e.citations.ensure(r.text), {
		...o,
		check: await mg(e, {
			before: i,
			layoutBefore: a
		})
	};
}
async function mg(e, t = {}) {
	let { source: n } = og(e), { diagnostics: r, complete: i } = await e.findings(n), a = t.before === void 0 ? null : await Promise.all([e.render(t.before), e.render(n)]);
	return ng({
		source: n,
		diagnostics: r,
		complete: i,
		spelling: t.spelling,
		...a?.[0] && a[1] ? { rendered: {
			before: a[0],
			after: a[1],
			layoutBefore: t.layoutBefore ?? null,
			layoutAfter: e.layout()
		} } : {}
	});
}
var hg = [
	Am({
		name: "get_outline",
		title: "Outline the document",
		description: "The document’s structure: sections, and the paragraphs, equations, figures, tables and lists in them, each with an id to use with get_node and in edits, and its lines.",
		on: "document",
		access: "read",
		input: ag,
		async run(e) {
			let { name: t, source: n } = og(e), r = Hh(n);
			return {
				name: t,
				title: r.title,
				class: r.class,
				packages: r.packages,
				rev: Ph(n),
				nodes: r.nodes.map(cg)
			};
		}
	}),
	Am({
		name: "get_node",
		title: "Read a part of the document",
		description: "One part of the document by its id: its LaTeX, its rev (for replacing it), what it cites (with authors, year and title), its labels and what it refers to; for a section, its parts.",
		on: "document",
		access: "read",
		input: {
			type: "object",
			properties: { id: {
				type: "string",
				minLength: 1,
				maxLength: 500
			} },
			required: ["id"],
			additionalProperties: !1
		},
		async run(e, { id: t }) {
			let { source: n } = og(e), r = qh(n, Hh(n), t);
			if (!r) throw new Q("not-found", `Nothing in the document has the id ${t}: its text may have changed. Read get_outline again.`);
			return {
				...r,
				cites: r.cites.map((t) => {
					let n = e.citations.search(t).find((e) => e.key.toLowerCase() === t.toLowerCase());
					return n ? {
						key: t,
						authors: n.authors,
						year: n.year,
						title: n.title
					} : {
						key: t,
						missing: !0
					};
				})
			};
		}
	}),
	Am({
		name: "get_source",
		title: "Read the source",
		description: "The document’s LaTeX, each line numbered (\"12| …\"), or only some lines of it. Leave the numbers out when you quote.",
		on: "document",
		access: "read",
		input: {
			type: "object",
			properties: {
				from_line: {
					type: "integer",
					minimum: 1
				},
				to_line: {
					type: "integer",
					minimum: 1
				}
			},
			additionalProperties: !1
		},
		async run(e, { from_line: t, to_line: n }) {
			return sg(og(e).source, t, n);
		}
	}),
	Am({
		name: "check",
		title: "Check the document",
		description: "What is wrong with the document now: errors, warnings and advice with their codes and places, undefined references and citations, and commands the emulator doesn’t support.",
		on: "document",
		access: "read",
		input: {
			type: "object",
			properties: { spelling: {
				type: "boolean",
				description: "List the spelling findings too. Without it only their number is given."
			} },
			additionalProperties: !1
		},
		run: (e, { spelling: t }) => mg(e, { spelling: t })
	}),
	Am({
		name: "export_project",
		title: "Export the project",
		description: "The files pdflatex needs, as text: the .tex and its .bib files with the entries it cites. Figures are left out.",
		on: "document",
		access: "read",
		input: ag,
		async run(e) {
			let { name: t, source: n } = og(e), r = Il({
				name: t,
				source: n,
				bibFiles: e.bibFiles(),
				images: []
			});
			return {
				files: r.files.map((e) => ({
					path: e.path,
					text: new TextDecoder().decode(e.bytes)
				})),
				missing: r.missingBibs.map((e) => `${e}.bib`)
			};
		}
	}),
	Am({
		name: "propose_edit",
		title: "Propose an edit",
		description: "Suggest a change to the document. It shows as a tracked change with your intent, for the author to accept or reject. Returns the checks on the text with it in place, and what changed on the page.",
		on: "document",
		access: "propose",
		input: fg,
		run: (e, t, n) => pg(e, t, (t) => {
			let r = e.suggest(t, n.name);
			return r ? {
				status: "proposed",
				change_id: r
			} : null;
		})
	}),
	Am({
		name: "apply_edit",
		title: "Edit the document",
		description: "Change the document straight away, without waiting for the author (one undo reverts it). Use propose_edit unless the author asked for the change. Returns the checks on the new text, and what changed on the page.",
		on: "document",
		access: "edit",
		input: fg,
		run: (e, t, n) => pg(e, t, (t) => e.edit(t, n.name) ? { status: "applied" } : null)
	})
];
// src/embed/embed-commands.ts
function gg(e) {
	let t = /* @__PURE__ */ new Map();
	return Xr(O(e).root.children, (e) => {
		e.kind === "environment" && e.name === "thebibliography" && ri(e, t);
	}), new Set(t.keys());
}
function _g(e) {
	let t = new Oh({
		sources: e.bibFiles,
		search: async () => ({
			ok: !0,
			hits: []
		}),
		add: async () => {}
	}), { suggest: n, edit: r, findings: i, render: a, layout: o, addEntry: s } = e;
	return {
		document: () => ({
			name: "main",
			source: e.source()
		}),
		citations: {
			search: (e, n) => t.search(e, n),
			keysIn: (e) => t.keysIn(e),
			ensure: (e) => t.ensure(e),
			check: async (n) => gg(e.source()).has(n.toLowerCase()) ? {
				key: n,
				state: "library",
				candidates: []
			} : t.check(n)
		},
		citationHelp: "Cite only works in bibFiles: add one with addReference, or leave the citation out.",
		bibFiles: e.bibFiles,
		addEntry: s,
		suggest: n,
		edit: r,
		findings: i,
		render: a,
		layout: o
	};
}
var vg = {
	name: "add_reference",
	title: "Add a reference",
	description: "Add a BibTeX entry to the document’s .bib file in bibFiles, so that it can be cited. Fires latex-reference, for the host to save it. Refused when its key is already used.",
	on: "document",
	access: "edit",
	input: {
		type: "object",
		properties: { bibtex: {
			type: "string",
			minLength: 1,
			maxLength: 5e4,
			description: "One BibTeX entry, with its key."
		} },
		required: ["bibtex"],
		additionalProperties: !1
	},
	async run(e, t) {
		let n = t.bibtex.trim(), { entries: r } = Ln(n);
		if (r.length !== 1) throw new Q("refused", "Give one BibTeX entry, complete.");
		let { key: i } = r[0], a = e.bibFiles();
		if ((await e.citations.check(i)).state === "library") throw new Q("refused", `The bibliography already has ${i}. Use another key.`);
		let o = vh(a, r[0]);
		if (o) throw new Q("refused", `${o.file}.bib already has this work, as ${o.key}. Cite that.`);
		let s = ei(e.document()?.source ?? ""), c = s.find((e) => e in a) ?? s[0] ?? "references", l = a[c]?.trimEnd();
		return e.addEntry(i, c, `${l ? `${l}\n\n` : ""}${n}\n`), {
			key: i,
			file: `${c}.bib`
		};
	}
}, yg = [
	"get_outline",
	"get_node",
	"check",
	"propose_edit",
	"apply_edit"
], bg = [...hg.filter((e) => yg.includes(e.name)), vg], xg = (e) => e.replace(/_(\w)/g, (e, t) => t.toUpperCase());
bg.map((e) => xg(e.name));
var Sg = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.name = "LatexCommandError", this.code = e;
	}
}, Cg = {
	name: "",
	document: "edit",
	library: "none",
	denied: ""
};
async function wg(e, t, n = {}) {
	let r = await Mm(bg, e, Cg, bg.find((e) => xg(e.name) === t)?.name ?? t, n);
	if (!r.ok) throw new Sg(r.code, r.message);
	return r.value;
}
// src/components/latex-workbench/latex-workbench.html?raw
var Tg = "<latex-source-editor></latex-source-editor>\n<latex-document></latex-document>\n", Eg = ":host {\n  display: grid;\n  grid-template: minmax(0, 1fr) / minmax(0, 1fr) minmax(0, 1fr);\n  min-height: 0;\n  container-type: size;\n}\n\n/* A narrow host pane: the preview goes under the editor. */\n@container (max-width: 640px) {\n  :host > latex-source-editor {\n    grid-area: 1 / 1 / 2 / 3;\n    height: 50cqh;\n  }\n\n  :host > latex-document {\n    grid-area: 1 / 1 / 2 / 3;\n    margin-top: 50cqh;\n    height: 50cqh;\n  }\n}\n", Dg = class extends we {
	static tagName = "latex-workbench";
	editor = null;
	preview = null;
	#e = "";
	#t = !1;
	#n = [];
	#r = {};
	#i = {};
	#a = "auto";
	#o = _g({
		source: () => this.value,
		bibFiles: () => this.#r,
		addEntry: (e, t, n) => {
			this.bibFiles = {
				...this.#r,
				[t]: n
			}, this.dispatchEvent(new CustomEvent("latex-reference", {
				bubbles: !0,
				detail: {
					key: e,
					file: t,
					bibFiles: this.#r
				}
			}));
		},
		suggest: (e) => this.editor?.suggest(e) ?? null,
		edit: (e) => this.editor?.edit(e) ?? !1,
		findings: async () => (await this.preview?.ready(), await this.editor?.findings() ?? {
			diagnostics: [],
			complete: !1
		}),
		render: async (e) => Qo(e, {
			bibFiles: this.#r,
			bstStyles: await Jc()
		}).tree,
		layout: () => Tm(this.preview?.preview?.frame.contentDocument)
	});
	constructor() {
		super(Tg, Eg);
	}
	get value() {
		return this.#e;
	}
	set value(e) {
		this.#e = e, this.editor && (this.editor.value = e), this.preview && (this.preview.source = e);
	}
	get readOnly() {
		return this.#t;
	}
	set readOnly(e) {
		this.#t = e, this.editor && (this.editor.readOnly = e);
	}
	get figures() {
		return this.#n;
	}
	set figures(e) {
		this.#n = e, this.editor && (this.editor.figures = e);
	}
	get bibFiles() {
		return this.#r;
	}
	set bibFiles(e) {
		this.#r = e, this.preview && (this.preview.bibFiles = e);
	}
	get images() {
		return this.#i;
	}
	set images(e) {
		this.#i = e, this.preview && (this.preview.images = e);
	}
	get zoom() {
		return this.preview?.zoom ?? this.#a;
	}
	set zoom(e) {
		this.#a = e, this.preview && (this.preview.zoom = e);
	}
	init() {
		Kl(this, [
			"value",
			"readOnly",
			"figures",
			"bibFiles",
			"images",
			"zoom"
		]);
		let e = this.querySelector("latex-source-editor"), t = this.querySelector("latex-document");
		this.editor = e, this.preview = t, e.addEventListener("latex-change", (e) => {
			this.#e = e.detail, t.source = e.detail;
		}), t.addEventListener("latex-rendered", (t) => {
			let { source: n, renderDiagnostics: r } = t.detail;
			e.renderDiagnostics = {
				source: n,
				diagnostics: r
			};
		}), e.renderDiagnostics = {
			source: "",
			diagnostics: []
		}, t.bibFiles = this.#r, t.images = this.#i, t.source = this.#e, t.zoom = this.#a, e.figures = this.#n, e.readOnly = this.#t, e.value = this.#e;
	}
	whenLoaded() {
		return this.editor?.whenLoaded() ?? Promise.resolve();
	}
	insert(e) {
		this.editor?.insert(e);
	}
	insertFigure(e) {
		return this.editor?.insertFigure(e) ?? Promise.resolve(!1);
	}
	getSource() {
		return this.value;
	}
	setSource(e) {
		this.value = e;
	}
	async getDiagnostics() {
		return (await this.#o.findings(this.value)).diagnostics;
	}
	getSuggestions() {
		return this.editor?.getSuggestions() ?? [];
	}
	acceptSuggestion(e) {
		return this.editor?.acceptSuggestion(e) ?? !1;
	}
	rejectSuggestion(e) {
		return this.editor?.rejectSuggestion(e) ?? !1;
	}
	#s(e) {
		return (async (t) => (await Promise.all([this.whenLoaded(), this.preview?.ready()]), wg(this.#o, e, t)));
	}
	getOutline = this.#s("getOutline");
	getNode = this.#s("getNode");
	check = this.#s("check");
	proposeEdit = this.#s("proposeEdit");
	applyEdit = this.#s("applyEdit");
	addReference = this.#s("addReference");
	focus() {
		this.editor?.focus();
	}
	print(e) {
		return this.preview?.print(e) ?? Promise.resolve();
	}
	projectFiles() {
		return this.preview?.projectFiles() ?? Promise.resolve({});
	}
};
customElements.get(Dg.tagName) || customElements.define(Dg.tagName, Dg);
// src/embed/frame.ts
var Og = (e, t) => Object.assign(Error(t), { code: e });
function kg(e, t) {
	let n = Object.entries(Se(t) ? t : {});
	for (let [e] of n) if (!_e.includes(e)) throw Og("invalid-arguments", `There is no property ${e}.`);
	for (let [t, r] of n) Reflect.set(e, t, r);
}
async function Ag(e, t, n) {
	if (t === "set") return kg(e, n[0]);
	if (!ve.includes(t)) throw Og("unknown-command", `There is no method ${String(t)}.`);
	return e[t].apply(e, n);
}
function jg(e, { hosts: t }, n = window) {
	let r = new AbortController(), { signal: i } = r, a = (e) => n.parent.postMessage(e, "*"), o = Math.random().toString(36).slice(2), s = () => a({
		latexEmulator: "frame",
		version: ye,
		instance: o
	}), c = (t) => {
		let n = (e) => t.postMessage(e);
		t.onmessage = async ({ data: t }) => {
			if (!Se(t) || typeof t.id != "number") return;
			let { id: r, method: i, args: a } = t;
			try {
				let t = await Ag(e, i, Array.isArray(a) ? a : []);
				n({
					id: r,
					ok: !0,
					value: t
				});
			} catch (e) {
				let { code: t = "failed", message: i = String(e) } = e;
				n({
					id: r,
					ok: !1,
					code: typeof t == "string" ? t : "failed",
					message: i
				});
			}
		};
		for (let t of xe) e.addEventListener(t, (e) => n({
			event: t,
			detail: e.detail
		}), { signal: i });
		i.addEventListener("abort", () => t.close()), n({
			ready: !0,
			version: ye
		});
	};
	return n.addEventListener("message", (e) => {
		if (e.source !== n.parent) return;
		let r = be(e.data), i = t.includes(e.origin);
		r === "hello" && (i ? s() : a({ latexEmulator: "refused" })), r === "connect" && i && e.ports[0] && c(e.ports[0]);
	}, { signal: i }), s(), () => r.abort();
}
export { ye as API_VERSION, eu as LatexDocumentComponent, Cm as LatexSourceEditorComponent, Dg as LatexWorkbenchComponent, Ce as connectFrame, jg as serveFrame };
