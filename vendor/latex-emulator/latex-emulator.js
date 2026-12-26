import { D as e, _ as t, a as n, b as r, c as i, d as a, f as o, g as s, h as c, i as l, l as u, m as d, o as f, p, s as m, t as h, u as g, v as _, w as v, x as y, y as b } from "./figures-CBzs16Hg.js";
//#region src/core/base-component.ts
var x = class extends HTMLElement {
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
}, S = 72.27, C = S / 25.4;
function w(e) {
	return e * 72 / 72.27;
}
var ee = {
	letterpaper: [8.5 * S, 11 * S],
	legalpaper: [8.5 * S, 14 * S],
	executivepaper: [7.25 * S, 10.5 * S],
	a4paper: [210 * C, 297 * C],
	a5paper: [148 * C, 210 * C],
	b5paper: [176 * C, 250 * C]
}, T = {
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
}, E = (e, t) => ({
	fontSize: e,
	baselineskip: t
}), D = {
	10: {
		tiny: E(T.v, 6),
		scriptsize: E(T.vii, 8),
		footnotesize: E(T.viii, 9.5),
		small: E(T.ix, 11),
		normalsize: E(T.x, 12),
		large: E(T.xii, 14),
		Large: E(T.xiv, 18),
		LARGE: E(T.xvii, 22),
		huge: E(T.xx, 25),
		Huge: E(T.xxv, 30)
	},
	11: {
		tiny: E(T.vi, 7),
		scriptsize: E(T.viii, 9.5),
		footnotesize: E(T.ix, 11),
		small: E(T.x, 12),
		normalsize: E(T.xi, 13.6),
		large: E(T.xii, 14),
		Large: E(T.xiv, 18),
		LARGE: E(T.xvii, 22),
		huge: E(T.xx, 25),
		Huge: E(T.xxv, 30)
	},
	12: {
		tiny: E(T.vi, 7),
		scriptsize: E(T.viii, 9.5),
		footnotesize: E(T.x, 12),
		small: E(T.xi, 13.6),
		normalsize: E(T.xii, 14.5),
		large: E(T.xiv, 18),
		Large: E(T.xvii, 22),
		LARGE: E(T.xx, 25),
		huge: E(T.xxv, 30),
		Huge: E(T.xxv, 30)
	}
}, te = {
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
}, ne = 12, re = 25, ie = 30, ae = (e) => Math.trunc(e), O = (e) => Math.round(e * 1e6) / 1e6;
function oe(e) {
	let t = 10, n = "letterpaper";
	for (let r of e) r === "10pt" ? t = 10 : r === "11pt" ? t = 11 : r === "12pt" ? t = 12 : r in ee && (n = r);
	return {
		size: t,
		paper: n
	};
}
function se(e) {
	let t = te[e.size], n = D[e.size], [r, i] = ee[e.paper], { fontSize: a, baselineskip: o } = n.normalsize, s = a, c = ae(Math.min(t.maxTextWidth, r - 2 * S)), l = O(Math.floor((i - 2 * S - 1.5 * S) / o) * o + t.topskip), u = ae(.5 * (r - c) - S), d = i - 2 * S - ne - re - l - ie, f = ae(d - .5 * d), p = typeof t.parindent == "number" ? t.parindent : t.parindent.em * s;
	return {
		options: e,
		paperWidth: r,
		paperHeight: i,
		textWidth: c,
		textHeight: l,
		textLeft: O(S + u),
		textTop: O(S + f + ne + re),
		topskip: t.topskip,
		footskip: ie,
		fontSize: a,
		baselineskip: o,
		parindent: O(p),
		em: s,
		sizes: n,
		list: {
			...t.listi,
			partopsep: t.partopsep,
			labelsep: O(.5 * s),
			leftmargini: O(2.5 * s)
		},
		footnotesep: t.footnotesep
	};
}
//#endregion
//#region src/render/hnode.ts
function k(e, t = {}, n = []) {
	return {
		tag: e,
		attrs: t,
		children: n
	};
}
//#endregion
//#region src/render/typeset-text.ts
var ce = [
	[/---/g, "—"],
	[/--/g, "–"],
	[/``/g, "“"],
	[/''/g, "”"],
	[/`/g, "‘"],
	[/'/g, "’"]
], le = [[/\?‘/g, "¿"], [/!‘/g, "¡"]];
function ue(e, t = {}) {
	if (t.typewriter) return e;
	let n = e;
	for (let [e, t] of ce) n = n.replace(e, t);
	for (let [e, t] of le) n = n.replace(e, t);
	return n;
}
var de = {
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
}, fe = {
	"'": "´",
	"`": "`",
	"^": "^",
	"\"": "¨",
	"~": "~",
	"=": "¯"
};
function pe(e, t) {
	let n = de[e];
	if (!n) return t;
	if (!t) return fe[e] ?? n;
	let r = t.replace(/^ı/, "i").replace(/^ȷ/, "j"), [i, ...a] = Array.from(r);
	return (i + n).normalize("NFC") + a.join("");
}
var me = [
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
function he(e) {
	return `${me[e.getMonth()]} ${e.getDate()}, ${e.getFullYear()}`;
}
//#endregion
//#region src/latex/bibtex/bib-parser.ts
var ge = /\s/, _e = /[\s"#%'(),={}]/;
function ve(e, t = /* @__PURE__ */ new Map()) {
	let n = new Map(t), r = [], i = /* @__PURE__ */ new Set(), a = [], o = "", s = 0, c = (t) => e.slice(0, t).split("\n").length, l = () => {
		for (; s < e.length && ge.test(e[s]);) s++;
	}, u = () => {
		let t = s;
		for (; s < e.length && !_e.test(e[s]);) s++;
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
			for (; s < e.length && e[s] !== "," && !ge.test(e[s]) && e[s] !== g;) s++;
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
var ye = 16e6, A = /* @__PURE__ */ new Map(), be = 0, xe = 0;
function Se(e) {
	let t = A.get(e);
	if (t) return A.delete(e), A.set(e, t), t;
	t = { parsed: /* @__PURE__ */ new Map() }, A.set(e, t), be += e.length;
	for (let t of A.keys()) {
		if (be <= ye || t === e) break;
		A.delete(t), be -= t.length;
	}
	return t;
}
var Ce = (e) => e ? [...e].map(([e, t]) => `${e}\u0001${t}`).join("") : "";
function we(e, t) {
	let { parsed: n } = Se(e), r = Ce(t), i = n.get(r);
	return i || (xe++, i = ve(e, t), n.set(r, i)), i;
}
var Te = /@\s*\w+\s*[{(]\s*/g;
function Ee(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.matchAll(Te)) {
		let r = n.index + n[0].length, i = e.indexOf(",", r);
		if (i < 0) break;
		let a = e.slice(r, i).trimEnd().toLowerCase();
		a && !t.has(a) && t.set(a, n.index);
	}
	return t;
}
function De(e) {
	let t = Se(e);
	return t.index ??= {
		readable: new Set(we(e).entries.map((e) => e.key.toLowerCase())),
		written: Ee(e)
	}, t.index;
}
//#endregion
//#region src/latex/bibtex/text.ts
var j = (e) => /[A-Za-z]/.test(e), Oe = (e) => /[0-9]/.test(e), M = (e) => e === " " || e === "	" || e === "\n", ke = /* @__PURE__ */ new Set([
	"i",
	"j",
	"oe",
	"ae",
	"aa",
	"o",
	"l",
	"ss"
]), Ae = /* @__PURE__ */ new Set([
	"OE",
	"AE",
	"AA",
	"O",
	"L"
]);
function je(e, t) {
	let n = 0;
	for (let r = t; r < e.length; r++) if (e[r] === "{") n++;
	else if (e[r] === "}" && --n === 0) return r + 1;
	return e.length;
}
var Me = (e, t, n) => e[t] === "{" && n === 0 && e[t + 1] === "\\";
function Ne(e) {
	let t = 0, n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		i === "{" ? Me(e, r, n) ? (r = je(e, r) - 1, t++) : n++ : i === "}" ? n > 0 && n-- : t++;
	}
	return t;
}
function Pe(e, t) {
	let n = 0, r = 0, i = 0;
	for (; i < e.length && n < t;) {
		let t = e[i];
		if (t === "{") {
			if (Me(e, i, r)) {
				i = je(e, i), n++;
				continue;
			}
			r++;
		} else t === "}" ? r > 0 && r-- : n++;
		i++;
	}
	return e.slice(0, i) + "}".repeat(r);
}
function Fe(e) {
	let t = "", n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (M(i) || i === "-" || i === "~") t += " ";
		else if (j(i) || Oe(i)) t += i;
		else if (i === "{") {
			if (Me(e, r, n)) {
				let n = je(e, r), i = r + 1, a = 1;
				for (; i < n - 1;) if (e[i] === "\\") {
					i++;
					let r = i;
					for (; i < n && j(e[i]);) i++;
					let a = e.slice(r, i);
					a === "aa" || a === "AA" ? t += a[0] : (ke.has(a) || Ae.has(a)) && (t += a);
				} else e[i] === "{" ? a++ : e[i] === "}" ? a-- : (j(e[i]) || Oe(e[i])) && (t += e[i]), i++;
				r = n - 1;
			} else n++;
		} else i === "}" && n > 0 && n--;
	}
	return t;
}
function Ie(e, t) {
	let n = t.toLowerCase();
	if (n !== "t" && n !== "l" && n !== "u") return e;
	let r = n !== "u", i = (e) => r ? e.toLowerCase() : e.toUpperCase(), a = "", o = 0, s = !1;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (r === "{") {
			if (o === 0 && e[t + 1] === "\\") {
				let r = je(e, t);
				n === "t" && (t === 0 || s && M(e[t - 1] ?? "")) ? a += e.slice(t, r) : a += Le(e.slice(t, r), n), t = r - 1, s = !1;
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
			let n = t === 0 || s && M(e[t - 1]);
			a += n ? r : i(r), r === ":" ? s = !0 : M(r) || (s = !1);
		} else a += i(r);
	}
	return a;
}
function Le(e, t) {
	let n = "", r = 0;
	for (; r < e.length;) {
		let i = e[r];
		if (i === "\\") {
			let i = r + 1;
			for (; i < e.length && j(e[i]);) i++;
			let a = e.slice(r + 1, i), o = a;
			t === "u" ? ke.has(a) && (o = a.toUpperCase()) : Ae.has(a) && (o = a.toLowerCase()), n += t === "u" && (a === "i" || a === "j" || a === "ss") ? o : "\\" + o, r = i;
		} else j(i) ? n += t === "u" ? i.toUpperCase() : i.toLowerCase() : n += i, r++;
	}
	return n;
}
function Re(e) {
	let t = e.length - 1;
	for (; t >= 0 && e[t] === "}";) t--;
	return t < 0 || ".?!".includes(e[t]) ? e : e + ".";
}
function ze(e, t, n) {
	let r = e.length;
	if (n <= 0 || t === 0 || Math.abs(t) > r) return "";
	if (t > 0) return e.slice(t - 1, t - 1 + n);
	let i = r + t + 1;
	return e.slice(Math.max(0, i - n), i);
}
//#endregion
//#region src/latex/bibtex/names.ts
var N = (e) => /[A-Za-z]/.test(e);
function Be(e) {
	let t = [], n = 0, r = 0;
	for (let i = 0; i < e.length; i++) {
		let a = e[i];
		a === "{" ? n++ : a === "}" ? n-- : n === 0 && M(a) && /^and$/i.test(e.slice(i + 1, i + 4)) && M(e[i + 4] ?? "") && (t.push(e.slice(r, i)), i += 4, r = i + 1);
	}
	return t.push(e.slice(r)), t.map((e) => e.trim());
}
function Ve(e) {
	return Be(e).length;
}
function He(e) {
	let t = [], n = [], r = 0, i = "", a = " ", o = !1, s = () => {
		o && t.push({
			text: i,
			sep: a
		}), i = "", o = !1;
	};
	for (; r < e.length && (M(e[r]) || e[r] === "-" || e[r] === "~");) r++;
	for (; r < e.length;) {
		let c = e[r];
		if (c === ",") s(), n.length < 2 && n.push(t.length), a = " ", r++;
		else if (c === "{") {
			let t = 0, n = r;
			for (; r < e.length; r++) if (e[r] === "{") t++;
			else if (e[r] === "}" && --t === 0) break;
			r++, i += e.slice(n, r), o = !0;
		} else M(c) || c === "-" || c === "~" ? (o && (s(), a = M(c) ? " " : c), r++) : (o ||= !0, i += c, r++);
	}
	return s(), {
		tokens: t,
		commas: n
	};
}
function Ue(e) {
	let t = 0;
	for (; t < e.length;) {
		let n = e[t];
		if (N(n)) return n === n.toLowerCase();
		if (n === "{") {
			if (e[t + 1] === "\\") {
				let n = t + 2, r = n;
				for (; n < e.length && N(e[n]);) n++;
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
					if (N(t)) return t === t.toLowerCase();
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
function We(e) {
	let { tokens: t, commas: n } = He(e), r = t.length, i = (e, n) => t.slice(e, n), a = (e, n) => {
		let r = n - 1;
		for (; r > e && !Ue(t[r - 1].text);) r--;
		return r;
	};
	if (n.length === 0) {
		let e = r, n = 0;
		for (; n < e - 1 && !Ue(t[n].text);) n++;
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
function Ge(e) {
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
function Ke(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (N(n)) return n;
		if (n === "{" && e[t + 1] === "\\") {
			let n = 0, r = t;
			for (; r < e.length; r++) if (e[r] === "{") n++;
			else if (e[r] === "}" && --n === 0) break;
			return e.slice(t, r + 1);
		}
	}
	return "";
}
function qe(e, t, n) {
	let r = Be(e)[t - 1];
	if (r === void 0) return "";
	let i = We(r), a = {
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
		else if (l === 0 && N(i[c])) {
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
		for (; m < i.length && N(i[m]);) m++;
		let h = null;
		if (i[m] === "{") {
			let e = 0, t = m;
			for (; t < i.length; t++) if (i[t] === "{") e++;
			else if (i[t] === "}" && --e === 0) break;
			h = i.slice(m + 1, t), m = t + 1;
		}
		let g = i.slice(0, u), _ = i.slice(m), v = o.length;
		o += g, f.forEach((e, t) => {
			if (o += p ? e.text : Ke(e.text), t === f.length - 1) return;
			if (h !== null) {
				o += h;
				return;
			}
			p || (o += ".");
			let n = f[t + 1];
			n.sep === "-" || n.sep === "~" ? o += n.sep : t === f.length - 2 || Ge(o.slice(v)) < 3 ? o += "~" : o += " ";
		}), _.endsWith("~") && !_.endsWith("~~") ? (_ = _.slice(0, -1), o += _, o += Ge(o.slice(v)) < 3 ? "~" : " ") : o += _;
	}
	return o;
}
//#endregion
//#region src/latex/bibtex/bibtex.ts
var Je = class {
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
}, Ye = Symbol("missing"), Xe = 79, Ze = 3, Qe = 250, $e = 2e4, et = {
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
function tt({ bst: e, bib: t, citations: n }) {
	let r = [], i = new Je(e).commands(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = ["crossref"], c = [], l = ["sort.key$"], u = /* @__PURE__ */ new Map([["entry.max$", Qe], ["global.max$", $e]]), d = /* @__PURE__ */ new Map(), f = [], p = "", m = null, h = [], g = [], _ = "", v = () => {
		let e = _.replace(/[ \t]+$/, "");
		_.length !== 0 && e.length === 0 ? _ = "" : (g.push(e), _ = "", e = "");
	}, y = (e) => {
		for (_ += e; _.length > Xe;) {
			let e = _.length, t = Xe;
			for (; t >= Ze && !M(_[t]);) t--;
			if (t === 2) {
				for (t = 80; t < e && !M(_[t]);) t++;
				if (t === e) return;
				for (; t + 1 < e && M(_[t + 1]);) t++;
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
	}, C = (e) => typeof e == "number" && e > 0, w = (e) => {
		if (m) {
			if (s.includes(e)) return m.fields.has(e) ? m.fields.get(e) : Ye;
			if (m.ints.has(e)) return m.ints.get(e);
			if (m.strs.has(e)) return m.strs.get(e);
		}
		if (u.has(e)) return u.get(e);
		if (d.has(e)) return d.get(e);
	}, ee = (e, t) => {
		if (m && c.includes(e)) m.ints.set(e, t);
		else if (m && l.includes(e)) {
			let n = String(t);
			m.strs.set(e, n.length > Qe ? n.slice(0, Qe) : n);
		} else if (u.has(e)) u.set(e, t);
		else if (d.has(e)) {
			let n = String(t);
			d.set(e, n.length > $e ? n.slice(0, $e) : n);
		} else r.push(`Can't assign to ${e}`);
	}, T = (e) => {
		typeof e == "string" ? D(e) : te(e);
	}, E = {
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
			typeof e == "object" && e && typeof e.fn == "string" && ee(e.fn, t);
		},
		"add.period$": () => h.push(Re(S())),
		"call.type$": () => {
			m && D(a.has(m.type) ? m.type : "default.type");
		},
		"change.case$": () => {
			let e = S();
			h.push(Ie(S(), e));
		},
		"chr.to.int$": () => h.push(S().charCodeAt(0) || 0),
		cite$: () => h.push(m ? m.key : ""),
		duplicate$: () => {
			let e = b();
			h.push(e, e);
		},
		empty$: () => {
			let e = b();
			h.push(+(e === Ye || typeof e == "string" && e.trim() === ""));
		},
		"format.name$": () => {
			let e = S(), t = x();
			h.push(qe(S(), t, e));
		},
		if$: () => {
			let e = b(), t = b();
			T(C(b()) ? t.fn : e.fn);
		},
		"int.to.chr$": () => h.push(String.fromCharCode(x())),
		"int.to.str$": () => h.push(String(x())),
		missing$: () => h.push(+(b() === Ye)),
		newline$: () => v(),
		"num.names$": () => h.push(Ve(S())),
		pop$: () => void b(),
		preamble$: () => h.push(p),
		purify$: () => h.push(Fe(S())),
		quote$: () => h.push("\""),
		skip$: () => {},
		stack$: () => {
			h.length = 0;
		},
		substring$: () => {
			let e = x(), t = x();
			h.push(ze(S(), t, e));
		},
		swap$: () => {
			let e = b(), t = b();
			h.push(e, t);
		},
		"text.length$": () => h.push(Ne(S())),
		"text.prefix$": () => {
			let e = x();
			h.push(Pe(S(), e));
		},
		top$: () => void b(),
		type$: () => h.push(m && a.has(m.type) ? m.type : ""),
		warning$: () => r.push(`Warning--${S()}`),
		while$: () => {
			let e = b(), t = b();
			for (; T(t.fn), C(b());) T(e.fn);
		},
		width$: () => {
			let e = 0;
			for (let t of S()) e += et[t] ?? 500;
			h.push(e);
		},
		write$: () => y(S())
	};
	function D(e) {
		let t = E[e];
		if (t) return t();
		let n = a.get(e);
		if (n) return te(n);
		let i = w(e);
		i === void 0 ? r.push(`Unknown function or variable "${e}"`) : h.push(i);
	}
	function te(e) {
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
			case "call": D(t.name);
		}
	}
	let ne = () => {
		let e = we(t, o);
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
			ne();
			break;
		case "execute":
			m = null, D(e.name);
			break;
		case "iterate":
			for (let t of f) m = t, D(e.name);
			m = null;
			break;
		case "reverse":
			for (let t of [...f].reverse()) m = t, D(e.name);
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
//#region src/render/natbib.ts
var nt = {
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
function rt(e, t) {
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
	let o = t !== void 0 && r ? nt[t] : void 0;
	return o && ([n.open, n.close, n.sep] = o, n.numbers = o[3] === "n", [n.aysep, n.yrsep] = [o[4], o[5]]), n;
}
function it(e, t, n) {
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
var at = "\\textbf{?}", ot = "\\textbf{(author?)}", st = "\\textbf{(year?)}";
function ct(e) {
	let t = /^(.*)\{\\natexlab\{([^{}]*)\}\}$/.exec(e);
	return t ? {
		base: t[1],
		suffix: t[2]
	} : {
		base: e,
		suffix: null
	};
}
function lt(e) {
	return e.replace(/[A-Za-z]/, (e) => e.toUpperCase());
}
function ut(e, t, n, r) {
	let i = [], a = e.keys.map((e) => {
		let n = t.get(e.toLowerCase());
		return n || i.push(e), n;
	}), [o, s] = e.notes.length >= 2 ? [e.notes[0], e.notes[1]] : ["", e.notes[0] ?? ""], c = (e) => `${o ? `${o} ` : ""}${e}${s ? `, ${s}` : ""}`, l = (e) => ({
		latex: e,
		undefinedKeys: i
	});
	if (n === "classic") return l(`[${c(a.map((e) => e ? e.text : at).join(", "))}]`);
	let u = `${r.sep} `, d = e.command.toLowerCase(), f = e.command.startsWith("C"), p = (t, n) => {
		if (t.numeric) return ot;
		let r = e.star || d === "citefullauthor" ? t.long : t.short;
		return f && n ? lt(r) : r;
	}, m = (e) => e.numeric ? st : e.year, { open: h, close: g } = r;
	if (r.numbers) {
		let e = (e) => e.numeric ? e.short : String(e.number), t = a.map((t) => t ? e(t) : at).join(u);
		switch (d) {
			case "citenum": return l(t);
			case "citealp": return l(c(t));
			case "citet":
			case "citealt": return l(a.map((t, n) => {
				if (!t) return at;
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
		let n = ct(t.label.year), i = ct(e.year);
		t.years += n.base === i.base && n.suffix !== null && i.suffix !== null ? `,${i.suffix}` : `${r.yrsep} ${e.year}`, t.label = {
			...t.label,
			year: e.year
		};
	}
	let v = (e) => _.map((t, n) => t ? e(t, n) : at).join(u), y = (e, t) => `${p(e.label, t === 0)}${r.aysep} ${e.years}`;
	switch (d) {
		case "citeauthor":
		case "citefullauthor": return l(v((e, t) => p(e.label, t === 0)));
		case "citeyear": return l(v((e) => e.years));
		case "citeyearpar": return l(`${h}${c(v((e) => e.years))}${g}`);
		case "citep": return l(`${h}${c(v(y))}${g}`);
		case "citealp": return l(c(v(y)));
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
function dt(e) {
	let t = e.args.filter((e) => !e.optional).at(-1);
	return l(t?.children ?? []).split(",").map((e) => e.trim()).filter(Boolean);
}
function ft(e, t) {
	for (let n of e) if (t(n), n.kind === "command") for (let e of n.args) ft(e.children, t);
	else if (n.kind === "group" || n.kind === "environment") {
		if (n.kind === "environment") for (let e of n.args) ft(e.children, t);
		ft(n.children, t);
	}
}
function pt(e) {
	return e.style ? i(e.style.args.find((e) => !e.optional)?.children ?? []).trim() : void 0;
}
function mt(e) {
	let t = {
		keys: [],
		environments: []
	}, n = /* @__PURE__ */ new Set();
	return ft(e, (e) => {
		if (e.kind === "environment" && e.name === "thebibliography" && t.environments.push(e), e.kind === "command") {
			if (v.has(e.name) || e.name === "nocite") for (let r of dt(e)) n.has(r.toLowerCase()) || (n.add(r.toLowerCase()), t.keys.push(r));
			else e.name === "bibliographystyle" ? t.style ??= e : e.name === "bibliography" && (t.bibliography ??= e);
		}
	}), t;
}
function ht(e) {
	let t = u(e).root, n = t.children.find((e) => e.kind === "environment" && e.name === "document");
	return mt(n ? n.children : t.children).keys;
}
function gt(e) {
	let t = u(e).root, n = t.children.find((e) => e.kind === "environment" && e.name === "document");
	return bt(mt(n ? n.children : t.children));
}
function _t(e) {
	return m(e, "natbib");
}
function vt(e) {
	let t = e.search(/\\begin\{thebibliography\}\{[^}]*\}/);
	if (t === -1) return "";
	let n = /^\\begin\{thebibliography\}\{[^}]*\}/.exec(e.slice(t))[0], r = e.slice(t + n.length), i = r.search(/\\bibitem\b/), a = i === -1 ? r.replace(/^[\s\S]*?(?=\\end\{thebibliography\})/, "") : r.slice(i);
	return (n + "\n" + a).replace(/\\penalty0 ?/g, "");
}
function yt(e, t) {
	let r = 0;
	for (let i of e.children) {
		if (i.kind !== "command" || i.name !== "bibitem") continue;
		r++;
		let e = i.args.find((e) => e.optional), a = l(i.args.find((e) => !e.optional)?.children ?? []).trim(), o = e ? n(e.children) : void 0;
		t.has(a.toLowerCase()) || t.set(a.toLowerCase(), it(o, a, r));
	}
}
function bt(e) {
	return e.bibliography ? i(e.bibliography.args.find((e) => !e.optional)?.children ?? []).split(",").map((e) => e.trim().replace(/\.bib$/, "")).filter(Boolean) : [];
}
function xt(e, t, n, r) {
	let i = e.toLowerCase(), a = bt(t);
	for (let [o, s] of Object.entries(n)) {
		let n = De(s), c = n.readable.has(i), l = n.written.get(i);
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
				let { warnings: t } = we(s), n = s.slice(0, l).split("\n").length, r = t.find((e) => {
					let t = /\(line (\d+)\)/.exec(e);
					return t && Number(t[1]) >= n;
				}) ?? t[0];
				return { message: `Citation "${e}" is in ${o}.bib, but BibTeX could not read that entry${r ? `: ${r}` : ""}.` };
			}
		}
	}
	return { message: `Citation "${e}" is undefined: it is not in any .bib file in the references library.` };
}
var St = "plainnat";
function Ct(e, t) {
	let n = /* @__PURE__ */ new Map(), r = [], a = (e, t, n, i = "warning") => r.push({
		range: e.range,
		code: t,
		message: n,
		severity: i,
		source: "ref"
	}), o, s = e.bibliography;
	if (s) {
		let r = t.bstStyles ?? {}, c = pt(e) ?? "";
		e.style ? r[c] || a(e.style, "ref/unknown-bibliography-style", `The bibliography style "${c}" is not available; ${St} is used. Available: ${Object.keys(r).join(", ") || "none"}.`) : a(s, "ref/missing-bibliography-style", `\\bibliography needs a \\bibliographystyle; ${St} is used.`), r[c] || (c = St);
		let l = i(s.args.find((e) => !e.optional)?.children ?? []).split(",").map((e) => e.trim().replace(/\.bib$/, "")).filter(Boolean), d = t.bibFiles ?? {}, f = [];
		for (let e of l) d[e] === void 0 ? a(s, "ref/missing-bib-file", `${e}.bib is not in the references library: import it, or fix the name.`) : f.push(d[e]);
		let p = f.join("\n");
		if (r[c]) {
			let { bbl: t, warnings: i } = tt({
				bst: r[c],
				bib: p,
				citations: e.keys
			});
			for (let e of i) /didn't find a database entry/.test(e) || a(s, "ref/bibtex", `BibTeX: ${e}`, "info");
			let l = u(vt(t)).root.children.find((e) => e.kind === "environment" && e.name === "thebibliography");
			l && (o = l, yt(l, n));
		}
	}
	for (let t of e.environments) yt(t, n);
	return {
		environment: o,
		labels: n,
		diagnostics: r,
		explain: (n) => xt(n, e, t.bibFiles ?? {}, t.endOfDocument)
	};
}
//#endregion
//#region src/latex/math/mathml.ts
var P = (e, t = {}, n = []) => ({
	tag: e,
	attrs: t,
	children: n
}), F = (e, t = {}) => P("mi", t, [e]), I = (e, t = {}) => P("mo", t, [e]), wt = /* @__PURE__ */ new Set([
	"(",
	"[",
	"{",
	"⟨",
	"⌊",
	"⌈"
]), Tt = /* @__PURE__ */ new Set([
	")",
	"]",
	"}",
	"⟩",
	"⌋",
	"⌉"
]);
function Et(e) {
	return wt.has(e) ? I(e, {
		form: "prefix",
		stretchy: "false"
	}) : Tt.has(e) ? I(e, {
		form: "postfix",
		stretchy: "false"
	}) : I(e);
}
var Dt = "⁡";
function Ot(e) {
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
function L(e) {
	return e.map((e) => {
		switch (e.kind) {
			case "text": return e.value;
			case "space": return " ";
			case "special": return e.char === "~" ? "\xA0" : e.char;
			case "group": return L(e.children);
			case "command": return e.args.length ? e.args.filter((e) => !e.optional).map((e) => L(e.children)).join("") : kt[e.name] ?? "";
			case "math": return e.source;
			default: return "";
		}
	}).join("");
}
var kt = {
	"%": "%",
	$: "$",
	"&": "&",
	"#": "#",
	_: "_",
	"{": "{",
	"}": "}",
	" ": " "
}, At = class {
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
		return this.tokens(Ot(e));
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
				if (i === "displaystyle" || i === "textstyle") return e.i++, n.push(P("mstyle", { displaystyle: String(i === "displaystyle") }, this.sequence(e, t))), n;
			}
			let i = r.kind === "node" && r.node.kind === "special" && (r.node.char === "^" || r.node.char === "_") ? { el: P("mrow") } : this.atom(e);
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
			let e = I([
				"′",
				"″",
				"‴",
				"⁗"
			][Math.min(i, 4) - 1]);
			r = r ? P("mrow", {}, [e, r]) : e;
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
			a = n && r ? P(i, c, [
				a,
				n,
				r
			]) : n ? P(t.limits ? o : e, c, [a, n]) : P(s, c, [a, r]);
		}
		return t.apply ? [a, I(Dt)] : [a];
	}
	argument(e) {
		let t = this.argumentNodes(e);
		return R(this.list(t));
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
			case "group": return { el: It(this.list(n.children)) };
			case "special": return n.char === "~" ? { el: P("mspace", { width: "0.3333em" }) } : null;
			case "command": return this.command(e, n);
			case "environment": return { el: this.environment(n) };
			case "math": return { el: It(this.list(n.children)) };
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
			return { el: P("mn", {}, [t]) };
		}
		return _[n] === void 0 ? { el: F(n) } : { el: Et(_[n]) };
	}
	command(e, t) {
		let n = t.name, i = t.nameRange ?? t.range, l = t.args.filter((e) => !e.optional), u = jt[n] ?? +!!a[n];
		if (l.length > u) {
			let n = l.slice(u).map((e) => ({
				kind: "node",
				node: {
					kind: "group",
					children: e.children,
					range: e.range
				}
			}));
			e.toks.splice(e.i, 0, ...n), t = {
				...t,
				args: t.args.filter((e) => e.optional || !l.slice(u).includes(e))
			};
		}
		switch (n) {
			case "label": return this.labels.push({
				key: L(this.arg(e, t, 0)).trim(),
				range: t.range
			}), null;
			case "nonumber":
			case "notag": return this.nonumber = !0, null;
			case "tag":
			case "tag*": return this.tag = L(this.arg(e, t, 0)).trim(), null;
		}
		if (b[n] !== void 0) {
			let [e, t] = b[n];
			return { el: F(e, t ? { mathvariant: "normal" } : {}) };
		}
		if (d[n] !== void 0) return { el: Et(d[n]) };
		if (_[`\\${n}`] !== void 0) return { el: Et(_[`\\${n}`]) };
		if (p[n] !== void 0) {
			let [e, t] = p[n];
			return {
				el: I(e),
				limits: t
			};
		}
		if (c.has(n)) return {
			el: F(n),
			apply: !0
		};
		if (s[n] !== void 0) return {
			el: F(s[n]),
			limits: !0
		};
		if (r[n] !== void 0) return { el: P("mspace", { width: r[n] }) };
		if (o[n.replace(/[lrm]$/, "")] !== void 0) {
			let t = o[n.replace(/[lrm]$/, "")];
			return { el: I(this.delimiter(e), {
				minsize: t,
				maxsize: t
			}) };
		}
		if (a[n] !== void 0) {
			let [r, i, o] = a[n], s = R(this.list(this.arg(e, t, 0))), c = I(r, i ? { stretchy: "true" } : {});
			return o ? { el: P("munder", { accentunder: "true" }, [s, c]) } : { el: P("mover", { accent: "true" }, [s, c]) };
		}
		switch (n) {
			case "bmod": return { el: I("mod", {
				lspace: "0.2778em",
				rspace: "0.2778em"
			}) };
			case "frac":
			case "dfrac":
			case "tfrac":
			case "cfrac": {
				let r = P("mfrac", {}, [R(this.list(this.arg(e, t, 0))), R(this.list(this.arg(e, t, 1)))]);
				return { el: n === "dfrac" || n === "cfrac" ? P("mstyle", { displaystyle: "true" }, [r]) : n === "tfrac" ? P("mstyle", { displaystyle: "false" }, [r]) : r };
			}
			case "binom":
			case "dbinom":
			case "tbinom": return { el: P("mrow", {}, [
				I("("),
				P("mfrac", { linethickness: "0" }, [R(this.list(this.arg(e, t, 0))), R(this.list(this.arg(e, t, 1)))]),
				I(")")
			]) };
			case "sqrt": {
				let n = t.args.find((e) => e.optional), r = R(this.list(this.arg(e, t, 0)));
				return { el: n ? P("mroot", {}, [r, R(this.list(n.children))]) : P("msqrt", {}, r.tag === "mrow" ? r.children : [r]) };
			}
			case "left": return { el: this.fenced(e) };
			case "middle": return { el: I(this.delimiter(e), { stretchy: "true" }) };
			case "right": return { el: I(this.delimiter(e)) };
			case "text":
			case "textrm":
			case "textnormal":
			case "textit":
			case "textbf":
			case "textsf":
			case "texttt":
			case "mbox":
			case "hbox": return { el: P("mtext", {}, [L(this.arg(e, t, 0)).replace(/ /g, "\xA0")]) };
			case "operatorname": return {
				el: F(L(this.arg(e, t, 0)).trim()),
				apply: !0
			};
			case "mathrm":
			case "mathup": return { el: It(this.upright(this.arg(e, t, 0))) };
			case "mathbf":
			case "mathit":
			case "mathbb":
			case "mathcal":
			case "mathscr":
			case "mathfrak":
			case "mathsf":
			case "mathtt":
			case "boldsymbol":
			case "bm": return { el: It(this.list(this.arg(e, t, 0)).map((e) => Ft(e, Nt[n]))) };
			case "overset":
			case "stackrel":
			case "underset": {
				let r = R(this.list(this.arg(e, t, 0))), i = R(this.list(this.arg(e, t, 1)));
				return { el: P(n === "underset" ? "munder" : "mover", {}, [i, r]) };
			}
			case "overbrace":
			case "underbrace": return {
				el: P(n === "overbrace" ? "mover" : "munder", {}, [R(this.list(this.arg(e, t, 0))), I(n === "overbrace" ? "⏞" : "⏟", { stretchy: "true" })]),
				limits: !0
			};
			case "not": {
				let t = this.atom(e)?.el.children[0];
				return typeof t == "string" ? { el: I(Mt[t] ?? `${t}̸`) } : { el: I("/") };
			}
		}
		return this.warn(i, `\\${n} is not supported in math by the emulator.`), { el: P("merror", {}, [P("mtext", {}, [`\\${n}`])]) };
	}
	delimiter(e) {
		let t = e.toks[e.i++];
		return t ? t.kind === "char" ? t.c === "." ? "" : _[t.c] ?? t.c : t.node.kind === "command" ? d[t.node.name] ?? kt[t.node.name] ?? "" : "" : "";
	}
	fenced(e) {
		let t = this.delimiter(e), n = this.sequence(e, !0), r = "", i = e.toks[e.i];
		i?.kind === "node" && i.node.kind === "command" && i.node.name === "right" && (e.i++, r = this.delimiter(e));
		let a = (e) => I(e, {
			fence: "true",
			stretchy: "true"
		});
		return P("mrow", {}, [
			...t ? [a(t)] : [],
			...n,
			...r ? [a(r)] : []
		]);
	}
	upright(e) {
		let t = [];
		for (let n of this.list(e)) {
			let e = t.at(-1);
			Pt(n) && e && typeof e != "string" && e.tag === "mi" && e.attrs.joinable ? e.children[0] += n.children[0] : Pt(n) ? t.push(F(n.children[0], { joinable: "yes" })) : t.push(n);
		}
		for (let e of t) typeof e != "string" && e.attrs.joinable && (delete e.attrs.joinable, e.children[0].length === 1 && (e.attrs.mathvariant = "normal"));
		return t;
	}
	environment(e) {
		let n = e.children, r = e.args.find((e) => !e.optional)?.children;
		if (e.name === "array" && !r) {
			let e = n.findIndex((e) => e.kind !== "space" && e.kind !== "comment");
			n[e]?.kind === "group" && (r = n[e].children, n = n.slice(e + 1));
		}
		let i = Rt(n);
		for (let e of i) this.labels.push(...e.labels), e.tag !== void 0 && (this.tag = e.tag);
		let a = e.name === "cases" ? ["left", "left"] : e.name === "array" && r ? [...L(r)].filter((e) => "lcr".includes(e)).map((e) => ({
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
		let s = P("mtable", o, i.map((e) => P("mtr", {}, e.cells.map((e) => P("mtd", {}, this.list(e)))))), c = t[e.name];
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
		return P("mrow", {}, [
			...l ? [I(l)] : [],
			s,
			...u ? [I(u)] : []
		]);
	}
}, jt = {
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
}, Mt = {
	"=": "≠",
	"∈": "∉",
	"≤": "≰",
	"≥": "≱",
	"⊂": "⊄",
	"⊆": "⊈",
	"≡": "≢",
	"∼": "≁",
	"≈": "≉"
}, Nt = {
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
function Pt(e) {
	return typeof e != "string" && e.tag === "mi" && typeof e.children[0] == "string" && /^[A-Za-z]$/.test(e.children[0]);
}
function Ft(e, t) {
	if (typeof e == "string") return e;
	if ((e.tag === "mi" || e.tag === "mn") && typeof e.children[0] == "string") {
		let n = [...e.children[0]].map((e) => y(e, t)).join(""), r = { ...e.attrs };
		return delete r.mathvariant, P(e.tag, r, [n]);
	}
	return P(e.tag, e.attrs, e.children.map((e) => Ft(e, t)));
}
function R(e) {
	return e.length === 1 && typeof e[0] != "string" ? e[0] : P("mrow", {}, e);
}
var It = R;
function Lt(e, { display: t }) {
	let n = new At(), r = n.list(e), [i] = r;
	return r.length === 1 && typeof i != "string" && i.tag === "mo" && Object.keys(i.attrs).length === 0 && (r[0] = {
		...i,
		attrs: {
			lspace: "0",
			rspace: "0"
		}
	}), {
		math: P("math", t ? { displaystyle: "true" } : {}, r),
		diagnostics: n.diagnostics,
		labels: n.labels,
		nonumber: n.nonumber,
		tag: n.tag
	};
}
function Rt(e) {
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
					key: L(r.args.find((e) => !e.optional)?.children ?? []).trim(),
					range: r.range
				});
				continue;
			}
			if (r.name === "nonumber" || r.name === "notag") {
				n.numbered = !1;
				continue;
			}
			if (r.name === "tag" || r.name === "tag*") {
				n.numbered = !1, n.tag = L(r.args.find((e) => !e.optional)?.children ?? []).trim();
				continue;
			}
		}
		n.cells.at(-1).push(r);
	}
	return (!r(n) || t.length === 0) && t.push(n), t;
}
//#endregion
//#region src/render/lengths.ts
var zt = {
	pt: 72 / 72.27,
	bp: 1,
	in: 72,
	cm: 72 / 2.54,
	mm: 72 / 25.4,
	pc: 864 / 72.27,
	dd: 1238 / 1157 * 72 / 72.27,
	cc: 12.792133216944668,
	sp: 72 / 72.27 / 65536
}, Bt = /* @__PURE__ */ new Set([
	"textwidth",
	"linewidth",
	"columnwidth",
	"hsize"
]);
function Vt(e, t) {
	let n = /^\s*([-+]?(?:\d+\.?\d*|\.\d+)?)\s*(?:([a-z]{2})|\\([a-z]+))\s*$/i.exec(e);
	if (!n) return null;
	let r = n[1] === "" || n[1] === "+" ? 1 : n[1] === "-" ? -1 : Number(n[1]);
	if (n[3] !== void 0) return Bt.has(n[3]) ? r * t.textwidth : null;
	if (n[1] === "") return null;
	let i = n[2].toLowerCase();
	return i === "em" ? r * t.em : i === "ex" ? r * t.ex : zt[i] === void 0 ? null : r * zt[i];
}
//#endregion
//#region src/render/tabular.ts
function Ht(e) {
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
function Ut(e, t) {
	let r = [], i = [], a = Ht(e), o = () => {
		let e = r.at(-1);
		return e?.kind === "cell" ? e : null;
	}, s = !1, c = (e) => {
		let t = [];
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = e[n + 1], a = e[n + 2];
			if (r.kind === "char" && r.c === "*" && i?.kind === "group" && a?.kind === "group") {
				let e = Number(l(i.nodes).trim()) || 0;
				for (let n = 0; n < e; n++) t.push(...c(Ht(a.nodes)));
				n += 2;
			} else t.push(r);
		}
		return t;
	}, u = c(a);
	for (let e = 0; e < u.length; e++) {
		let a = u[e];
		if (a.kind === "group") continue;
		let c = a.c;
		if (c === "l" || c === "c" || c === "r") r.push({
			kind: "cell",
			align: c,
			padLeft: !s,
			padRight: !0
		}), s = !1;
		else if (c === "p" || c === "m" || c === "b") {
			let i = u[e + 1]?.kind === "group" ? u[e + 1].nodes : null, a = i ? Vt(n(i), t) : null;
			i && e++, r.push({
				kind: "cell",
				align: "p",
				...a === null ? {} : { width: a },
				padLeft: !s,
				padRight: !0
			}), s = !1;
		} else if (c === "|") r.at(-1)?.kind === "rule" && r.push({ kind: "gap" }), r.push({ kind: "rule" });
		else if (c === "@" || c === "!") {
			let t = u[e + 1]?.kind === "group" ? u[e + 1].nodes : [];
			if (u[e + 1]?.kind === "group" && e++, c === "@") {
				let e = o();
				e && (e.padRight = !1), s = !0;
			}
			l(t).trim() && r.push({
				kind: "sep",
				nodes: t
			});
		} else c === ">" || c === "<" ? (i.push(`${c}{…}`), u[e + 1]?.kind === "group" && e++) : i.push(c);
	}
	return {
		columns: r,
		problems: i
	};
}
var Wt = /* @__PURE__ */ new Set([
	"hline",
	"toprule",
	"midrule",
	"bottomrule"
]), Gt = (e) => e.every((e) => e.kind === "space" || e.kind === "comment" || e.kind === "parbreak");
function Kt(e) {
	let t = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(e);
	return t ? [Number(t[1]), Number(t[2] ?? t[1])] : null;
}
function qt(e, t = {
	textwidth: 0,
	em: 0,
	ex: 0
}) {
	let n = [], r = [{
		nodes: [],
		span: 1
	}], i = () => r.length > 1 || !Gt(r[0].nodes), a = () => {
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
				if (!i() && Wt.has(s.name)) {
					n.push({
						kind: "rule",
						rule: s.name
					});
					continue;
				}
				if (!i() && (s.name === "cline" || s.name === "cmidrule")) {
					let t = "", r = l(Jt(s));
					if (s.name === "cmidrule") {
						let n = o + 1;
						for (; e[n]?.kind === "space";) n++;
						let i = e[n];
						if (i?.kind === "text" && /^\([lr{}0-9a-z.]*\)$/.test(i.value.trim())) for (t = i.value, n++; e[n]?.kind === "space";) n++;
						let a = e[n];
						!r && a?.kind === "group" && (r = l(a.children), o = n);
					}
					let i = Kt(r);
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
				if (s.name === "multicolumn" && Gt(r.at(-1).nodes)) {
					let e = s.args.filter((e) => !e.optional), n = r.at(-1);
					n.span = Math.max(1, Number(l(e[0]?.children ?? []).trim()) || 1), n.columns = Ut(e[1]?.children ?? [], t).columns, n.nodes = e[2]?.children ?? [];
					continue;
				}
			}
			r.at(-1).nodes.push(s);
		}
	}
	return a(), n;
}
function Jt(e) {
	return e.args.filter((e) => !e.optional).at(-1)?.children ?? [];
}
//#endregion
//#region src/latex/keyval.ts
function Yt(e) {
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
var Xt = {
	width: 72,
	height: 54
}, Zt = /* @__PURE__ */ new Set([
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
function Qt(e, t, n) {
	let r = [], i = !1, a = e.some(([e]) => e === "keepaspectratio"), o = { ...t };
	for (let [t, i] of e) {
		if (t !== "natwidth" && t !== "natheight") continue;
		let e = i === null ? null : Vt(i, n);
		e === null ? r.push(`${t}=${i ?? ""}`) : o[t === "natwidth" ? "width" : "height"] = e;
	}
	let s = o.width !== void 0 && o.height !== void 0, c = s ? {
		width: o.width,
		height: o.height
	} : { ...Xt }, l = 0, u = {}, d = () => {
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
			let i = a === null ? null : Vt(a, n);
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
		} else t === "draft" ? i = a !== "false" : t === "final" ? i = !1 : t !== "keepaspectratio" && t !== "natwidth" && t !== "natheight" && r.push(Zt.has(t) ? t : e);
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
var $t = [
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
function en(e, t, n = []) {
	let r = new Set(t), i = e.trim().replace(/^(\.\/)+/, ""), a = ["", ...n.map((e) => e.replace(/^(\.\/)+/, "").replace(/([^/])$/, "$1/"))], o = $t.some((e) => i.endsWith(e)) ? [""] : $t;
	for (let e of o) for (let t of a) {
		let n = t + i + e;
		if (r.has(n)) return n;
	}
	return null;
}
function tn(e, t, n = []) {
	let r = en(e, t, n);
	if (r !== null) {
		let e = r.replace(/\.pdf$/i, ".svg");
		return e !== r && t.includes(e) ? {
			name: r,
			drawn: e
		} : { name: r };
	}
	let i = e.trim(), a = i.endsWith(".svg"), o = t.filter((e) => e.endsWith(".svg")), s = en(i.replace(/\.(svg|png)$/, ""), o.map((e) => e.replace(/\.svg$/, ".pdf")), n);
	return s === null || /\.pdf$/i.test(i) ? null : {
		name: s.replace(/\.pdf$/, ".svg"),
		...a ? { unreadable: a } : {}
	};
}
//#endregion
//#region src/images/header.ts
var nn = [
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
];
function rn(e) {
	return nn.every((t, n) => e[n] === t) ? sn(e) : e[0] === 255 && e[1] === 216 ? cn(e) : z(e, 0, 5) === "%PDF-" ? ln(e) : null;
}
function an(e) {
	return e.type === "pdf" || e.type === "svg" ? e.widthBp !== void 0 && e.heightBp !== void 0 ? {
		width: e.widthBp,
		height: e.heightBp
	} : null : {
		width: e.widthPx * 72 / (e.dpiX ?? 72),
		height: e.heightPx * 72 / (e.dpiY ?? 72)
	};
}
var on = (e) => new DataView(e.buffer, e.byteOffset, e.byteLength);
function z(e, t, n) {
	return String.fromCharCode(...e.subarray(t, n));
}
function sn(e) {
	if (e.length < 33 || z(e, 12, 16) !== "IHDR") return null;
	let t = on(e), n = {
		type: "png",
		widthPx: t.getUint32(16),
		heightPx: t.getUint32(20)
	};
	for (let r = 8; r + 8 <= e.length;) {
		let i = t.getUint32(r), a = z(e, r + 4, r + 8);
		if (a === "IDAT" || a === "IEND") break;
		a === "pHYs" && r + 17 <= e.length && e[r + 16] === 1 && (n.dpiX = Math.round(t.getUint32(r + 8) * .0254), n.dpiY = Math.round(t.getUint32(r + 12) * .0254)), r += 12 + i;
	}
	return n;
}
function cn(e) {
	let t = on(e), n, r;
	for (let i = 2; i + 4 <= e.length;) {
		if (e[i] !== 255) return null;
		let a = e[i + 1], o = t.getUint16(i + 2);
		if (a === 224 && z(e, i + 4, i + 9) === "JFIF\0") {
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
function ln(e) {
	let t = z(e, 0, Math.min(e.length, 1 << 20)), n = (e) => {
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
var un = {
	c: "ansi",
	"c++": "iso",
	tex: "plain",
	fortran: "95"
}, dn = {
	ttfamily: "tt",
	rmfamily: "rm",
	sffamily: "sf"
}, fn = {
	bfseries: "bf",
	mdseries: "md"
}, pn = {
	itshape: "it",
	slshape: "sl",
	scshape: "sc",
	upshape: "up"
}, mn = /* @__PURE__ */ new Set([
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
function hn(e) {
	let t = { unsupported: [] };
	for (let n of e.matchAll(/\\([A-Za-z]+)/g)) {
		let e = n[1];
		e in dn ? t.family = dn[e] : e in fn ? t.series = fn[e] : e in pn ? t.shape = pn[e] : mn.has(e) ? t.size = e : e !== "normalfont" && t.unsupported.push(`\\${e}`);
	}
	return t;
}
function gn(e) {
	let t = e.trim().replace(/^\{(.*)\}$/, "$1").trim(), n = /^(?:\[([^\]]*)\])?\s*(.+)$/.exec(t), r = n[2].trim().toLowerCase(), i = (n[1]?.trim() || un[r] || "").toLowerCase();
	return i ? `[${i}]${r}` : r;
}
var _n = {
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
}, B = (e) => e.trim().replace(/^\{([\s\S]*)\}$/, "$1"), vn = /* @__PURE__ */ new Set([
	"none",
	"single",
	"lines",
	"topline",
	"bottomline",
	"leftline"
]), yn = /* @__PURE__ */ new Set([
	"fixed",
	"flexible",
	"fullflexible",
	"spaceflexible"
]);
function bn(e, t, n, r = 0) {
	let i = {
		...e,
		keywordstyle: [...e.keywordstyle],
		problems: r === 0 ? [] : e.problems
	}, a = (e) => i.problems.push(e), o = (e, t) => {
		let n = hn(t);
		return n.unsupported.length && a(`${e}: ${n.unsupported.join(", ")}`), n;
	};
	for (let [e, s] of Yt(t)) {
		let t = s ?? "", c = () => a(`${e}=${t}`);
		switch (e) {
			case "language":
				i.language = gn(t), i.languageName = B(t).trim();
				break;
			case "style": {
				let e = n.get(t.trim());
				e === void 0 || r > 8 ? c() : i = bn(i, e, n, r + 1);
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
				i[e] = B(t);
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
				vn.has(t) ? i.frame = t : c();
				break;
			case "columns": {
				let e = /^(?:\[([clr])\])?(\w+)$/.exec(t.trim());
				e && yn.has(e[2]) ? (i.columns = e[2], e[1] && (i.align = e[1])) : c();
				break;
			}
			case "flexiblecolumns":
				i.columns = t === "false" ? "fixed" : "flexible";
				break;
			case "basewidth": {
				let e = B(t).split(",").map((e) => /^\s*([\d.]+)em\s*$/.exec(e)?.[1]);
				e[0] === void 0 ? c() : (i.basewidth = Number(e[0]), i.basewidthFlexible = Number(e[1] ?? e[0]));
				break;
			}
			case "showstringspaces":
				i.showstringspaces = t !== "false";
				break;
			case "caption": {
				let e = t.trim(), n = /^\[[^\]]*\]\s*\{([\s\S]*)\}$/.exec(e);
				i.caption = n ? n[1] : B(e), i.title = void 0;
				break;
			}
			case "title":
				i.title = B(t), i.caption = void 0;
				break;
			case "label":
				i.label = B(t).trim();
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
var xn = /[A-Za-z@$_]/, Sn = /[0-9]/, Cn = /* @__PURE__ */ new Set([
	"b",
	"d",
	"bd",
	"m"
]);
function wn(e, t) {
	let n = "";
	for (let r of e) n += r === "	" ? " ".repeat(t - n.length % t) : r;
	return n;
}
function Tn(e, t, n) {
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
		let r = wn(e, n.tabsize);
		u && (u.d.kind === "l" || u.type === "string" && Cn.has(u.d.kind)) && (u = null);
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
			let a = xn.test(e) || Sn.test(e) && r?.kind === "letter" && r.style === t ? "letter" : "other";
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
			} else d(e, xn.test(e) || Sn.test(e) && i.at(-1)?.kind === "letter" ? "identifier" : "plain"), m++;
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
var V = {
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
function En(e, t) {
	let n = e.family ?? t?.family ?? "rm";
	if (n === "tt") return V.tt;
	if (n === "sf") return V.sf;
	let r = (e.series ?? t?.series) === "bf", i = e.shape ?? t?.shape;
	return r ? V[i === "it" || i === "sl" ? "bfit" : "bf"] : V[i === "it" ? "it" : i === "sl" ? "sl" : "rm"];
}
var Dn = {
	"-": .7778,
	"*": .5,
	"<": .7778,
	">": .7778,
	"\\": .5,
	"{": .5,
	"}": .5,
	"|": .2778
};
function On(e, t) {
	let n = 0;
	for (let r of e) {
		let e = r === "␣" ? 32 : r.charCodeAt(0);
		n += t !== V.tt && Dn[r] !== void 0 ? Dn[r] : e >= 32 && e <= 126 ? t.widths[e - 32] : .5;
	}
	return n;
}
var kn = {
	"\"": "”",
	"'": "’",
	"`": "‘",
	"-": "−",
	"*": "∗",
	"^": "ˆ",
	"~": "˜"
};
function An(e) {
	return e.replace(/["'`\-*^~]/g, (e) => kn[e]);
}
var jn = {
	"'": "’",
	"`": "‘"
};
function H(e, t) {
	let n = e.family ?? t?.family, r = [];
	return e.family && e.family !== t?.family && r.push(e.family), e.series === "bf" && n !== "tt" && r.push("bf"), e.shape && e.shape !== "up" && r.push(e.shape), e.size && r.push(`size-${e.size}`), r;
}
var Mn = (e) => `${Number(e.toFixed(4)) || 0}em`;
function Nn(e, t) {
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
function Pn(e, t) {
	return e === "␣" ? k("span", { class: "lst-vs" }) : t ? jn[e] ?? e : An(e);
}
function Fn(e, t, n, r) {
	let i = Tn(e, n, {
		tabsize: t.tabsize,
		showstringspaces: t.showstringspaces
	});
	return {
		lines: i.map((e, n) => {
			let i = r + n, a = [];
			return t.numbers !== "none" && i % t.stepnumber === 0 && a.push(k("span", { class: [
				"lst-num",
				...t.numbers === "right" ? ["right"] : [],
				...H(t.numberstyle)
			].join(" ") }, [String(i)])), a.push(...Ln(e, t)), k("p", { class: "lst-line" }, a);
		}),
		next: r + i.length
	};
}
function In(e, t, n) {
	let [r = []] = Tn(e.replace(/\n/g, " "), n, {
		tabsize: t.tabsize,
		showstringspaces: t.showstringspaces
	}), i = t.columns === "fixed" ? {
		...t,
		columns: "flexible"
	} : t;
	return k("span", { class: ["lstinline", ...H(t.basicstyle)].join(" ") }, Ln(r, i));
}
function Ln(e, t) {
	let n = [], r = En(t.basicstyle);
	if (t.columns === "fixed") {
		let i = t.basewidth * r.quad;
		for (let r of e) {
			let e = Mn(r.text.length * i);
			if (r.kind === "space") {
				n.push(k("span", {
					class: "lst-sp",
					style: `width: ${e}`
				}));
				continue;
			}
			let a = Nn(r, t), o = [...r.text], s = (a.family ?? t.basicstyle.family) === "tt", c = o.length, l = (c * i - On(r.text, En(a, t.basicstyle))) / (t.align === "c" ? c + 1 : c);
			n.push(k("span", {
				class: ["lst-u", ...H(a, t.basicstyle)].join(" "),
				style: `width: ${e}`
			}, o.map((e, n) => {
				let r = n === 0 && t.align === "l" ? 0 : l;
				return k("span", Math.abs(r) < 5e-5 ? {} : { style: `margin-left: ${Mn(r)}` }, [Pn(e, s)]);
			})));
		}
		return n;
	}
	let i = t.basewidthFlexible * r.quad, a = 0, o = !0, s = !1, c = () => {
		a > 1e-9 && (t.columns !== "fullflexible" || o) && (n.push(k("span", {
			class: "lst-sp",
			style: `width: ${Mn(a)}`
		})), a = 0);
	};
	for (let l of e) {
		if (l.kind === "space") {
			for (let e = 0; e < l.text.length; e++) !o && !s ? (c(), n.push(" "), a += i - r.space, s = !0) : a += i;
			continue;
		}
		c(), o = !1, s = !1;
		let e = Nn(l, t), u = (e.family ?? t.basicstyle.family) === "tt", d = [...l.text];
		n.push(k("span", { class: ["lst-f", ...H(e, t.basicstyle)].join(" ") }, d.some((e) => e === "␣") ? d.map((e) => Pn(e, u)) : [d.map((e) => Pn(e, u)).join("")])), a += d.length * i - On(l.text, En(e, t.basicstyle));
	}
	return n;
}
//#endregion
//#region src/latex/classes/elsarticle.ts
function Rn(e) {
	let t = {
		mode: "preprint",
		size: 10,
		paper: "letterpaper",
		natbib: ["numbers"]
	};
	for (let n of e) n === "10pt" || n === "11pt" || n === "12pt" ? t.size = Number(n.slice(0, 2)) : n === "a4paper" || n === "letterpaper" || n === "a5paper" || n === "b5paper" || n === "legalpaper" || n === "executivepaper" ? t.paper = n : n === "authoryear" ? t.natbib = ["round", "authoryear"] : n === "number" || n === "numbers" ? t.natbib = ["numbers"] : n === "nonatbib" ? t.natbib = null : (n === "preprint" || n === "review" || n === "final" || n === "1p" || n === "3p" || n === "5p") && (t.mode = n);
	return t;
}
var zn = ["∗", "∗∗"], Bn = ["⋆", "⋆⋆"], Vn = (e) => {
	let t = "";
	for (let n = e; n > 0; n = Math.floor((n - 1) / 26)) t = String.fromCharCode(97 + (n - 1) % 26) + t;
	return t;
}, Hn = {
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
function Un(e) {
	let t = [];
	for (let [r, i] of Yt(n(e))) {
		let e = Hn[r];
		e && i !== null && t.push(e === "country" ? i : `${i},`);
	}
	return u(t.join(" ")).root.children;
}
var Wn = (e) => e.args.find((e) => e.optional), Gn = (e) => e.args.filter((e) => !e.optional), U = (e) => l(e ?? []).split(",").map((e) => e.trim()).filter(Boolean);
function Kn(e) {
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
		let e = U(Wn(t)?.children)[0];
		(t.name === "address" || t.name === "affiliation") && e ? n.set(e, Vn(n.size + 1)) : t.name === "cortext" && e ? r.set(e, r.size + 1) : t.name === "fntext" && e ? i.set(e, i.size + 1) : t.name === "tnotetext" && e && a.set(e, a.size + 1);
	}
	let o = (e) => {
		let t = [], n = null, o = [];
		for (let s of e) if (s.kind === "command" && s.name === "corref") {
			let e = r.get(l(Gn(s)[0]?.children ?? []).trim());
			n = e ? zn[e - 1] ?? "" : "";
		} else if (s.kind === "command" && s.name === "fnref") for (let e of U(Gn(s)[0]?.children)) t.push(String(i.get(e) ?? 1));
		else if (s.kind === "command" && s.name === "tnoteref") for (let e of U(Gn(s)[0]?.children)) {
			let n = a.get(e);
			n && t.push(Bn[n - 1] ?? "");
		}
		else o.push(s);
		return {
			kept: o,
			fn: t,
			cor: n
		};
	}, s = [], c = [];
	for (let d of e.children) {
		if (d.kind === "environment") {
			if (d.name === "abstract") t.abstract = d.children;
			else if (d.name === "keyword") {
				let e = [[]];
				for (let t of d.children) t.kind === "command" && t.name === "sep" ? e.push([]) : e.at(-1).push(t);
				t.keywords = e;
			}
			continue;
		}
		if (d.kind !== "command") continue;
		let e = Gn(d)[0]?.children ?? [], f = U(Wn(d)?.children)[0];
		switch (d.name) {
			case "title": {
				let { kept: n, fn: r } = o(e);
				t.title = r.length ? [...n, ...u(`\\textsuperscript{${r.join(",")}}`).root.children] : n;
				break;
			}
			case "author": {
				let { kept: r, fn: i, cor: a } = o(e), c = U(Wn(d)?.children).map((e) => n.get(e) ?? "1");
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
					mark: f ? n.get(f) : null,
					text: e
				});
				break;
			case "affiliation":
				t.addresses.push({
					mark: f ? n.get(f) : null,
					text: Un(e)
				});
				break;
			case "ead": {
				let t = l(Wn(d)?.children ?? []).trim();
				c.push({
					tag: t === "url" ? "url" : "email",
					address: l(e).trim(),
					author: s
				});
				break;
			}
			case "cortext":
				f && t.notes.push({
					kind: "cortext",
					mark: zn[r.get(f) - 1] ?? "",
					text: e
				});
				break;
			case "fntext":
				f && t.notes.push({
					kind: "fntext",
					mark: String(i.get(f)),
					text: e
				});
				break;
			case "tnotetext": f && t.notes.push({
				kind: "tnote",
				mark: Bn[a.get(f) - 1] ?? "",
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
	let d = {
		tnote: 0,
		cortext: 1,
		fntext: 2
	};
	return t.notes.sort((e, t) => d[e.kind] - d[t.kind]), t;
}
//#endregion
//#region src/latex/algorithmic/lines.ts
var qn = {
	If: ["if", "EndIf"],
	For: ["for", "EndFor"],
	ForAll: ["for", "EndFor"],
	While: ["while", "EndWhile"],
	Repeat: ["repeat", "Until"],
	Loop: ["loop", "EndLoop"],
	Procedure: ["procedure", "EndProcedure"],
	Function: ["function", "EndFunction"]
}, Jn = {
	EndIf: [["if", "else"], "If"],
	EndFor: [["for"], "For"],
	EndWhile: [["while"], "While"],
	Until: [["repeat"], "Repeat"],
	EndLoop: [["loop"], "Loop"],
	EndProcedure: [["procedure"], "Procedure"],
	EndFunction: [["function"], "Function"]
}, Yn = /* @__PURE__ */ new Set([
	"State",
	"Statex",
	"Require",
	"Ensure",
	"ElsIf",
	"Else",
	...Object.keys(qn),
	...Object.keys(Jn)
]), W = (e) => ({
	kind: "keyword",
	text: e
}), G = {
	kind: "text",
	text: " "
}, K = (e, t) => e.args.filter((e) => !e.optional)[t]?.children ?? [], q = (e) => ({
	kind: "nodes",
	nodes: e
});
function Xn(e) {
	let t = e.length;
	for (; t > 0 && e[t - 1].kind === "space";) t--;
	return e.slice(0, t);
}
var Zn = (e) => e.every((e) => e.kind === "space" || e.kind === "comment" || e.kind === "parbreak");
function Qn(e, t) {
	let n = K(e, 1);
	return [
		W(t),
		G,
		{
			kind: "proc",
			nodes: K(e, 0)
		},
		...Zn(n) ? [] : [
			{
				kind: "text",
				text: "("
			},
			q(n),
			{
				kind: "text",
				text: ")"
			}
		]
	];
}
function $n(e) {
	switch (e.name) {
		case "While": return [
			W("while"),
			G,
			q(K(e, 0)),
			G,
			W("do")
		];
		case "For": return [
			W("for"),
			G,
			q(K(e, 0)),
			G,
			W("do")
		];
		case "ForAll": return [
			W("for all"),
			G,
			q(K(e, 0)),
			G,
			W("do")
		];
		case "Loop": return [W("loop")];
		case "Repeat": return [W("repeat")];
		case "Until": return [
			W("until"),
			G,
			q(K(e, 0))
		];
		case "If": return [
			W("if"),
			G,
			q(K(e, 0)),
			G,
			W("then")
		];
		case "ElsIf": return [
			W("else"),
			G,
			W("if"),
			G,
			q(K(e, 0)),
			G,
			W("then")
		];
		case "Else": return [W("else")];
		case "Procedure": return Qn(e, "procedure");
		case "Function": return Qn(e, "function");
		default: return e.name.startsWith("End") ? [
			W("end"),
			G,
			W(e.name.slice(3).toLowerCase())
		] : [];
	}
}
function er(e, { noend: t = !1 } = {}) {
	let n = e.args.find((e) => e.optional), r = Math.max(0, Number.parseInt(l(n?.children ?? []), 10) || 0), i = [], a = [], o = [], s = 0, c = 0, u = null, d = [], f = () => {
		if (!u) {
			if (Zn(d)) {
				d = [];
				return;
			}
			{
				let e = d.find((e) => e.kind !== "space" && e.kind !== "comment");
				a.push({
					range: e.range,
					message: "Text before the first \\State: start each line with \\State."
				}), u = {
					label: "none",
					number: null,
					line: s,
					depth: o.length,
					parts: [],
					comment: null,
					range: e.range
				}, i.push(u);
			}
		}
		let e = d.filter((e) => e.kind !== "comment" && e.kind !== "parbreak");
		d = [], !Zn(e) && (u.comment ? u.comment.push(...e) : u.parts.push(q(Xn(e))));
	}, p = (e, t, n, a = "none") => {
		let o = null;
		n && (s++, c++, c === r && (c = 0, o = s)), u = {
			label: a,
			number: o,
			line: s,
			depth: t,
			parts: $n(e),
			comment: null,
			range: e.range
		}, i.push(u);
	}, m = (e) => {
		let t = o.findLastIndex((t) => e.includes(t.block));
		if (t < 0) return !1;
		for (let e of o.splice(t + 1).reverse()) a.push(tr(e.opener));
		return o.pop(), !0;
	};
	for (let n of e.children) {
		if (n.kind !== "command" || !Yn.has(n.name) && n.name !== "Comment") {
			d.push(n);
			continue;
		}
		if (n.name === "Comment") {
			f();
			let e = u;
			e && (e.comment = [...e.comment ?? [], ...K(n, 0)]);
			continue;
		}
		f();
		let e = n.name;
		if (e === "State") p(n, o.length, !0);
		else if (e === "Statex") p(n, o.length, !1);
		else if (e === "Require" || e === "Ensure") p(n, o.length, !1, e === "Require" ? "require" : "ensure");
		else if (qn[e]) p(n, o.length, !0), o.push({
			block: qn[e][0],
			opener: n
		});
		else if (e === "ElsIf" || e === "Else") {
			let t = o.at(-1);
			t?.block === "if" ? (p(n, o.length - 1, !0), e === "Else" && (t.block = "else")) : (a.push({
				range: n.range,
				message: `\\${e} has no \\If to belong to${t?.block === "else" ? " (it follows \\Else)" : ""}.`
			}), p(n, o.length, !0));
		} else {
			let [r, i] = Jn[e];
			m(r) || a.push({
				range: n.range,
				message: `\\${e} has no \\${i} to close.`
			}), t && e !== "Until" ? u = null : p(n, o.length, !0);
		}
	}
	f();
	for (let e of o) a.push(tr(e.opener));
	return {
		lines: i,
		problems: a
	};
}
function tr(e) {
	let t = qn[e.name][1];
	return {
		range: e.range,
		message: `\\${e.name} is not closed: add \\${t}.`
	};
}
//#endregion
//#region src/render/extent.ts
var nr = {
	bf: "bf",
	it: "it",
	em: "it",
	sl: "sl",
	sc: "sc",
	tt: "tt",
	sf: "sf",
	rm: "rm",
	normalfont: "rm"
}, rr = {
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
}, ir = [.4306, 0], ar = .15, or = .3629, sr = .7, cr = .4306;
function lr(e, t) {
	let n = e.charCodeAt(0), r = V[t] ?? V.rm;
	return n >= 33 && n <= 126 ? [r.heights[n - 32], r.depths[n - 32]] : /\s/.test(e) ? [0, 0] : rr[e] ?? ir;
}
function ur(e, t, n) {
	for (let r of e) {
		let [e, i] = lr(r, t);
		n.height = Math.max(n.height, e), n.depth = Math.max(n.depth, i);
	}
}
function J(e, t, n, r) {
	for (let i of e) {
		if (typeof i == "string") {
			ur(i, t, r);
			continue;
		}
		if (i.tag === "math") {
			J(i.children, "rm", !0, r);
			continue;
		}
		if (n) {
			if (i.tag === "mi") {
				let e = i.children.join("");
				ur(e, [...e].length === 1 && i.attrs.mathvariant !== "normal" ? "mi" : "rm", r);
				continue;
			}
			if (i.tag === "msub" || i.tag === "msup" || i.tag === "msubsup") {
				let [e, ...n] = i.children;
				J([e], t, !0, r);
				let a = (e) => {
					let n = {
						height: 0,
						depth: 0
					};
					return J([e], t, !0, n), {
						height: n.height * sr,
						depth: n.depth * sr
					};
				}, o = i.tag === "msup" ? null : a(n[0]), s = i.tag === "msub" ? null : a(n.at(-1));
				if (o) {
					let e = Math.max(ar, o.height - .8 * cr);
					r.depth = Math.max(r.depth, o.depth + e), r.height = Math.max(r.height, o.height - e);
				}
				if (s) {
					let e = Math.max(or, s.depth + .25 * cr);
					r.height = Math.max(r.height, s.height + e), r.depth = Math.max(r.depth, s.depth - e);
				}
				continue;
			}
			J(i.children, "rm", !0, r);
			continue;
		}
		let e = (i.attrs.class ?? "").split(" ").find((e) => e in nr);
		J(i.children, e ? nr[e] : t, !1, r);
	}
}
function dr(e, t = "rm") {
	let n = {
		height: 0,
		depth: 0
	};
	return J(e, t, !1, n), n;
}
function fr(e, t = "rm") {
	let n = V[t] ?? V.rm, r = 0;
	for (let t of e) {
		let e = t.charCodeAt(0);
		r += t === "\xA0" || t === " " ? n.space : e >= 33 && e <= 126 ? n.widths[e - 32] : .5;
	}
	return r;
}
//#endregion
//#region src/render/render-document.ts
var pr = (e) => /H/.test(l(e.args.find((e) => e.optional)?.children ?? [])) ? " H" : "", Y = (e) => `${Number(e.toFixed(4))}em`, mr = (e, t) => k("span", {
	class: t,
	style: `width: ${Y(fr(e, "bf"))}`
}, [e]), hr = {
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
}, gr = /* @__PURE__ */ new Set([
	"centering",
	"raggedright",
	"raggedleft"
]), _r = {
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
}, vr = {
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
}, yr = {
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
}, br = /* @__PURE__ */ new Set(["paragraph", "subparagraph"]), xr = /* @__PURE__ */ new Set([
	...Object.keys(yr),
	...br,
	"maketitle",
	"caption",
	"tableofcontents",
	"bibliography",
	"par",
	"newpage",
	"clearpage",
	"noindent"
]), Sr = /* @__PURE__ */ new Set([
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
]), Cr = [
	"•",
	"–",
	"∗",
	"·"
], wr = {
	itemize: "ul",
	enumerate: "ol",
	description: "ul"
}, Tr = /* @__PURE__ */ new Set([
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
]), Er = 8;
function Dr(e, t = {}) {
	let n = u(e), r = f(n.root), a = r.documentClass?.name === "elsarticle" ? Rn(r.documentClass.options) : null, o = se(a ? {
		size: a.size,
		paper: a.paper
	} : oe(r.documentClass?.options ?? [])), s = Or(a, n.root.children), c = mt(r.body), l = n.root.children.find((e) => e.kind === "environment" && e.name === "document"), d = Ct(c, {
		...t,
		endOfDocument: l ? l.range.end - 14 : void 0
	}), p = pt(c) ?? "";
	!s && c.style && /nat$|^elsarticle-(harv|num-names)$/.test(p) && l && d.diagnostics.push({
		range: c.style.range,
		severity: "info",
		code: "ref/natbib-style-without-natbib",
		message: `${p} is a natbib style: without \\usepackage{natbib}, citations and the bibliography show its full [Author(Year)] labels.`,
		source: "ref",
		fixes: [{
			title: "Add \\usepackage{natbib}",
			edits: [{
				range: {
					start: l.range.start,
					end: l.range.start
				},
				text: "\\usepackage{natbib}\n"
			}]
		}]
	});
	let h = rt(s ?? [], pt(c));
	[...d.labels.values()].some((e) => e.numeric) && (h.numbers = !0);
	let g = {
		bibliography: d,
		mode: s ? "natbib" : "classic",
		natbib: h
	}, _ = t.today ?? /* @__PURE__ */ new Date(), v = {
		textwidth: w(o.textWidth),
		em: w(o.em),
		ex: w(o.em) * .430554
	}, y = new Ar(r, _, g, {
		labels: /* @__PURE__ */ new Map(),
		toc: []
	});
	y.lengths = v, y.images = t.images ?? {}, y.lstLanguages = t.lstLanguages ?? {}, y.listingsPreamble(n.root.children);
	let b = m(n.root.children, "algpseudocode")?.includes("noend") ?? !1;
	y.algNoend = b, y.elsarticle = a, y.renderBlocks(r.body, y.rootContext());
	let x = new Ar(r, _, g, {
		labels: y.labelsOut,
		toc: y.tocOut
	});
	x.lengths = v, x.images = t.images ?? {}, x.lstLanguages = t.lstLanguages ?? {}, x.listingsPreamble(n.root.children), x.algNoend = b, x.elsarticle = a;
	let S = x.renderBlocks(r.body, x.rootContext());
	return x.footnotes.length && S.push(k("section", { class: "footnotes" }, x.footnotes)), {
		tree: k("article", { class: a ? "latex-document elsarticle" : "latex-document" }, S),
		...a && (a.mode === "preprint" || a.mode === "review") ? { firstPageFooter: {
			left: `Preprint submitted to ${kr(n.root.children, "journal") || "Elsevier"}`,
			right: r.metadata.date ? i(r.metadata.date).replace(/\s+/g, " ").trim() : he(_)
		} } : {},
		structure: r,
		geometry: o,
		diagnostics: [
			...n.diagnostics,
			...r.diagnostics,
			...d.diagnostics,
			...x.diagnostics
		],
		renderDiagnostics: [...d.diagnostics, ...x.diagnostics],
		title: i(r.metadata.title ?? []).trim(),
		graphics: {
			used: [...x.graphicsUsed],
			missing: [...x.graphicsMissing]
		}
	};
}
function Or(e, t) {
	let n = _t(t);
	if (!e?.natbib) return n;
	let r = kr(t, "biboptions").split(",").map((e) => e.trim()).filter(Boolean);
	return [
		...e.natbib,
		...n ?? [],
		...r
	];
}
function kr(e, t) {
	for (let n of e) {
		if (n.kind === "environment" && n.name === "document") break;
		if (n.kind === "command" && n.name === t) return i(X(n)?.children ?? []).replace(/\s+/g, " ").trim();
	}
	return "";
}
var Ar = class {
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
	graphicsUsed = /* @__PURE__ */ new Set();
	graphicsMissing = /* @__PURE__ */ new Set();
	elsarticle = null;
	lstLanguages = {};
	lst = _n;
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
			case "command": return xr.has(e.name);
			case "group": return e.children.some((e) => this.isBlock(e));
			default: return !1;
		}
	}
	renderBlocks(e, t, n = "start") {
		let r = [], i = [], a = !1, o, s = () => {
			let e = Z(i);
			if (i = [], !e.length && !o) return;
			let t = o ? [o, ...e] : e, s = a || n === "heading" && !this.elsarticle || n === "block", c = o ? "runin" : s ? "noindent" : "";
			r.push(k("p", c ? { class: c } : {}, t)), a = !1, o = void 0, n = "par";
		};
		for (let c = 0; c < e.length; c++) {
			let l = e[c];
			if (l.kind === "command" && _r[l.name] !== void 0) {
				let a = _r[l.name], o = e.slice(c + 1);
				if (gr.has(l.name) && !Z(i).length) {
					i = [];
					let e = this.renderBlocks(o, t, n);
					e.length && r.push(k("div", { class: a }, e));
					break;
				}
				let u = o.findIndex((e) => this.isBlock(e)), d = u === -1 ? o : o.slice(0, u), f = u === -1 ? [] : o.slice(u), p = Z(this.renderInline(d, t));
				if (p.length && i.push(Nr(a, p)), f.length) {
					let e = Z(i).length > 0;
					s();
					let o = this.renderBlocks(f, t, e ? "par" : n);
					r.push(k("div", { class: a === "em" ? "em" : a }, o));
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
					s(), r.push(l.env === "lstlisting" ? this.renderListing(l, t) : k("pre", { class: "verbatim" }, [l.value])), n = "block";
					continue;
				case "math":
					s(), r.push(this.renderDisplay("displaymath", [{
						cells: [l.children],
						labels: [],
						numbered: !1
					}])), n = "block";
					continue;
				case "environment": {
					let e = Z(i).length === 0;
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
					s(), r.push(k("div", { class: "pagebreak" })), n = "par";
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
				default: if (br.has(u.name)) for (s(), o = k("span", { class: "runin-heading" }, Z(this.renderArg(X(u), t))); e[c + 1]?.kind === "space";) c++;
				else s(), r.push(this.renderSection(u, t)), n = "heading";
			}
		}
		return s(), r;
	}
	renderSection(e, t) {
		let { level: n, tag: r } = yr[e.name], i = Z(this.renderArg(X(e), t));
		if (e.star) return k(r, { class: e.name }, i);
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
		}), k(r, { class: e.name }, [k("span", { class: "secnum" }, [this.elsarticle ? `${c}.` : c]), ...i]);
	}
	renderTitle(e, t) {
		let { title: n, author: r, date: i } = this.structure.metadata;
		n || this.warn(e.range, "syntax/no-title", "\\maketitle needs a \\title first.", "error");
		let a = [[]];
		for (let e of r ?? []) e.kind === "command" && e.name === "and" ? a.push([]) : a.at(-1).push(...this.renderInline([e], t));
		let o = i ? this.renderInline(i, t) : [he(this.today)];
		return k("header", { class: "maketitle" }, [
			k("div", { class: "title" }, Z(this.renderInline(n ?? [], t))),
			k("div", { class: "authors" }, a.map((e) => k("span", { class: "author" }, Z(e)))),
			k("div", { class: "date" }, Z(o))
		]);
	}
	renderEnvironment(e, t, n = !1) {
		let r = n ? `${e.name} vmode` : e.name;
		if (wr[e.name]) return [this.renderList(e, t, r)];
		if (Tr.has(e.name)) return [this.renderMathEnvironment(e)];
		let i = () => this.renderBlocks(e.children, t);
		switch (e.name) {
			case "document": return i();
			case "center":
			case "flushleft":
			case "flushright": return [k("div", { class: r }, i())];
			case "quote":
			case "quotation": return [k("blockquote", { class: r }, i())];
			case "thebibliography": return this.renderBibliography(e, t);
			case "tabular": return [this.renderTabular(e, t)];
			case "table":
			case "table*":
			case "figure":
			case "figure*": {
				let n = this.float;
				this.float = e.name.startsWith("table") ? "table" : "figure";
				let r = this.renderBlocks(e.children, t);
				return this.float = n, [k("div", { class: `float ${e.name.replace("*", "")}${pr(e)}` }, r)];
			}
			case "algorithm": {
				let n = this.float;
				this.float = "algorithm";
				let r = this.renderBlocks(e.children, t);
				this.float = n;
				let i = (e) => e.attrs.class?.split(" ").includes("caption") ?? !1, a = r.filter(i), o = a[0]?.attrs.style;
				return o && delete a[0].attrs.style, [k("div", {
					class: `float algorithm${pr(e)}${a.length ? "" : " nocaption"}`,
					...o ? { style: o } : {}
				}, [...a, ...r.filter((e) => !i(e))])];
			}
			case "algorithmic": return [this.renderAlgorithmic(e, t)];
			case "frontmatter": return this.elsarticle ? [this.renderFrontmatter(e, t)] : i();
			case "abstract": return [k("div", { class: "abstract" }, [k("div", { class: "abstract-title" }, ["Abstract"]), k("div", { class: "abstract-body" }, i())])];
			default: return [k("div", {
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
			let s = dt(e)[0] ?? "", c = i.labels.get(s.toLowerCase()), l = n === "classic" ? c?.text ?? String(o) : r.numbers ? c?.numeric ? c.short : String(o) : null, u = this.renderBlocks(a, t, "block").map((e) => e.tag === "p" ? k("p", {}, e.children) : e);
			if (l !== null) {
				let e = k("span", { class: "item-label" }, [`[${l}]`]);
				u[0]?.tag === "p" ? u[0] = k("p", {}, [e, ...u[0].children]) : u.unshift(k("p", {}, [e]));
			}
			return k("li", {}, u);
		}), c = l(e.args.find((e) => !e.optional)?.children ?? []), u = n === "natbib" && !r.numbers ? "thebibliography vmode authoryear" : `thebibliography vmode labels-${Math.min(Math.max(c.trim().length, 1), 6)}`;
		return [k("h2", { class: "section" }, ["References"]), k("ul", { class: u }, s)];
	}
	renderCitation(e, t) {
		let { mode: r, natbib: i, bibliography: a } = this.citations, o = ut({
			command: e.name,
			star: e.star,
			notes: e.args.filter((e) => e.optional).map((e) => n(e.children)),
			keys: dt(e)
		}, a.labels, r, i);
		for (let t of o.undefinedKeys) {
			let { message: n, fixes: r } = a.explain(t);
			this.warn(e.range, "ref/undefined-citation", n, "warning", "ref"), r && (this.diagnostics[this.diagnostics.length - 1].fixes = r);
		}
		return this.renderInline(u(o.latex).root.children, t);
	}
	renderCaption(e, t) {
		let n = Z(this.renderArg(X(e), t));
		if (!this.float) return this.warn(e.range, "syntax/caption-outside-float", "\\caption belongs inside a figure or table environment.", "error"), k("p", { class: "caption" }, n);
		let r = ++this.counters[this.float];
		if (this.currentRef = String(r), this.float === "algorithm") {
			let e = [
				mr(`Algorithm\u00a0${r}`, "caption-label bf"),
				" ",
				...n
			], { height: t, depth: i } = dr(e);
			return k("p", {
				class: "caption alg-caption",
				style: `--cap-h: ${Y(t)}; --cap-d: ${Y(i)}`
			}, e);
		}
		return k("p", { class: "caption" }, [k("span", { class: "caption-label" }, [`${this.float === "table" ? "Table" : "Figure"}\u00a0${r}: `]), ...n]);
	}
	renderGraphic(e) {
		let t = X(e), r = l(t?.children ?? []).trim(), i = e.args.find((e) => e.optional), a = Yt(i ? n(i.children) : ""), o = tn(r, Object.keys(this.images), this.structure.graphicsPath), s = o?.name ?? null, c = o && this.images[o.name], u = o?.drawn ? this.images[o.drawn] : c, d = Qt(a, c && an(c.info) || (u ? an(u.info) : null), this.lengths), f = t?.range ?? e.range;
		d.problems.length && this.warn(e.range, "syntax/unsupported-graphics-option", `The emulator ignores these \\includegraphics options: ${d.problems.join(", ")}.`);
		let p = (e) => `${Number(e.toFixed(3))}pt`, m = (e, t) => `width: ${p(e)}; height: ${p(t)}`, h = (e) => k("span", {
			class: "graphic placeholder",
			style: m(d.width, d.height)
		}, [e]);
		if (!u || s === null) return this.graphicsMissing.add(r), this.warn(f, "ref/missing-image", `Image “${r}” is not in this document’s Images. Add it in the explorer (Images), or check the name.`, "error", "ref"), h(r);
		if (this.graphicsUsed.add(s), o?.drawn && this.graphicsUsed.add(o.drawn), o?.unreadable) {
			let e = t?.children.at(-1), n = e?.kind === "text" && e.value.endsWith(".svg") && {
				start: e.range.end - 4,
				end: e.range.end
			};
			this.warn(f, "render/svg-image", `pdflatex can’t include an SVG. Write \\includegraphics{${r.slice(0, -4)}}: the preview draws the SVG, and pdflatex takes the PDF or PNG of that name.`, "warning", "syntax", n ? [{
				title: "Drop “.svg”",
				edits: [{
					range: n,
					text: ""
				}]
			}] : void 0);
		}
		if (u.info.type === "pdf") return this.warn(f, "render/pdf-image", `Browsers can’t draw PDF figures, so “${s}” is shown as a box of its size. pdflatex includes it; for the preview, add a PNG of it.`, "info"), h(s);
		if (d.draft) return h(s);
		let g = d.rotate % 180 != 0, _ = k("img", {
			class: "graphic",
			src: u.url,
			alt: s,
			style: g ? m(d.height, d.width) : m(d.width, d.height)
		});
		return d.rotate ? k("span", {
			class: `graphic-box rot-${d.rotate}`,
			style: m(d.width, d.height)
		}, [_]) : _;
	}
	renderFrontmatter(e, t) {
		let n = Kn(e), r = (e) => Z(this.renderInline(e, t)), i = (e) => e.length ? [k("sup", {}, [e.join(",")])] : [], a = [];
		n.authors.forEach((e, t) => {
			t && a.push(", "), a.push(k("span", { class: "author" }, [...r(e.name), ...i(e.marks)]));
		});
		let o = [k("div", { class: "els-title" }, r(n.title)), k("div", { class: "els-authors" }, a)];
		if (n.addresses.length && o.push(k("div", { class: "els-addresses" }, n.addresses.map((e) => k("p", {}, [...e.mark ? [k("sup", {}, [e.mark])] : [], ...r(e.text)])))), o.push(k("hr", { class: "els-rule" })), n.abstract && o.push(k("div", { class: "els-abstract" }, [k("p", { class: "els-abstract-title" }, ["Abstract"]), ...this.renderBlocks(n.abstract, t, "block")])), n.keywords) {
			let e = [];
			n.keywords.forEach((t, n) => {
				n && e.push(", "), e.push(...r(t));
			}), o.push(k("p", { class: "els-keywords" }, [
				k("span", { class: "it" }, ["Keywords:\xA0"]),
				" ",
				...e
			]));
		}
		o.push(k("hr", { class: "els-rule" }));
		let s = (e, t) => k("p", {}, [k("sup", { class: "footnote-mark" }, [e]), ...t]), c = (e, t) => {
			let n = [k("span", { class: "it" }, [e])];
			return t.forEach((e, t) => {
				t && n.push(", "), n.push(k("span", { class: "tt" }, [e.address]), " (", ...r(e.author), ")");
			}), k("p", { class: "els-email" }, n);
		}, l = [];
		for (let e of n.notes) e.kind !== "fntext" && l.push(s(e.mark, r(e.text)));
		n.emails.length && l.push(c(n.emails.length === 1 ? "Email address: " : "Email addresses: ", n.emails)), n.urls.length && l.push(c("URL: ", n.urls));
		for (let e of n.notes) e.kind === "fntext" && l.push(s(e.mark, r(e.text)));
		return this.footnotes.push(...l), this.counters.footnote = n.notes.filter((e) => e.kind === "fntext").length, k("header", { class: "els-frontmatter" }, o);
	}
	listingsPreamble(e) {
		for (let t of e) {
			if (t.kind === "environment" && t.name === "document") break;
			t.kind === "command" && this.listingsCommand(t);
		}
	}
	listingsCommand(e) {
		let t = e.args.filter((e) => !e.optional);
		e.name === "lstset" ? (this.lst = this.lstApply(this.lst, n(t[0]?.children ?? []), e.range), this.lst = {
			...this.lst,
			problems: []
		}) : e.name === "lstdefinestyle" && this.lstStyles.set(l(t[0]?.children ?? []).trim(), n(t[1]?.children ?? []));
	}
	lstApply(e, t, n) {
		let r = bn(e, t, this.lstStyles);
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
		}, r = e.options ? this.lstApply(this.lst, e.options, n) : this.lst, i = this.lstLanguage(r, n), a = r.firstnumber === "auto" ? 1 : r.firstnumber, { lines: o, next: s } = Fn(e.value, r, i, a);
		this.lstNextLine = s;
		let c = null;
		if (r.caption !== void 0 || r.title !== void 0) {
			let n = Z(this.renderInline(u(r.caption ?? r.title ?? "").root.children, t)), i = `caption lst-caption${r.captionpos === "b" ? " below" : ""}`;
			if (r.caption !== void 0) {
				let t = ++this.counters.lstlisting, a = this.currentRef;
				this.currentRef = String(t), r.label && this.defineLabel(r.label, e.range), this.currentRef = a, c = k("p", { class: i }, [k("span", { class: "caption-label" }, [`Listing\u00a0${t}: `]), ...n]);
			} else c = k("p", { class: i }, n);
		}
		let l = k("div", { class: [
			"lst-code",
			...H(r.basicstyle),
			...r.frame === "none" ? [] : [`frame-${r.frame}`]
		].join(" ") }, o), d = (e) => {
			let t = Vt(e, this.lengths);
			return t === null ? null : `${Number(t.toFixed(4))}pt`;
		}, f = [["margin-left", d(r.xleftmargin)], ["margin-right", d(r.xrightmargin)]];
		r.numbers !== "none" && f.push(["--lst-numbersep", d(r.numbersep)]), r.frame !== "none" && f.push(["--lst-framesep", d(r.framesep)], ["--lst-framerule", d(r.framerule)]);
		let p = f.filter(([e, t]) => t !== null && !(t === "0pt" && e.startsWith("margin"))).map(([e, t]) => `${e}: ${t}`).join("; ");
		return k("div", {
			class: "lstlisting",
			...p ? { style: p } : {}
		}, c === null ? [l] : r.captionpos === "b" ? [l, c] : [c, l]);
	}
	renderLstinline(e) {
		let t = e.options ? this.lstApply(this.lst, e.options, e.range) : this.lst;
		return In(e.value, t, this.lstLanguage(t, e.range));
	}
	renderAlgorithmic(e, t) {
		let { lines: n, problems: r } = er(e, { noend: this.algNoend });
		for (let e of r) this.warn(e.range, "syntax/unbalanced-algorithmic", e.message, "error");
		let i = n.some((e) => e.number !== null), a = this.currentRef, o = (e) => {
			switch (e.kind) {
				case "keyword": return [k("span", { class: "bf" }, [e.text])];
				case "text": return [e.text];
				case "proc": return [k("span", { class: "sc" }, this.renderInline(e.nodes, Mr(t, "sc")))];
				case "nodes": return this.renderInline(e.nodes, t);
			}
		}, s = {
			height: 0,
			depth: 0
		}, c = n.map((e, r) => {
			this.currentRef = String(e.line);
			let i = [];
			return e.label === "none" ? e.number !== null && i.push(k("span", { class: "alg-num" }, [k("span", { class: "size-footnotesize" }, [`${e.number}:`])])) : i.push(mr(e.label === "require" ? "Require:" : "Ensure:", "alg-label bf")), i.push(k("span", { class: "alg-text" }, Z(e.parts.flatMap(o)))), e.comment && i.push(k("span", { class: "alg-comment" }, [
				...this.renderInline(u("\\(\\triangleright\\)").root.children, t),
				" ",
				...Z(this.renderInline(e.comment, t))
			])), r === 0 && (s.height = dr(i).height), r === n.length - 1 && (s.depth = dr(i).depth), k("div", {
				class: "alg-line",
				...e.depth ? { style: `--alg-depth: ${e.depth}` } : {}
			}, i);
		});
		return this.currentRef = a, k("div", {
			class: i ? "algorithmic numbered" : "algorithmic",
			...c.length ? { style: `--alg-h: ${Y(s.height)}; --alg-d: ${Y(s.depth)}` } : {}
		}, c);
	}
	renderTabular(e, t) {
		let n = Ut(jr(e), this.lengths);
		for (let t of n.problems) this.warn(e.range, "syntax/unsupported-column", `Column type ${t} is not supported by the emulator.`);
		let r = n.columns, i = [];
		r.forEach((e, t) => e.kind === "cell" && i.push(t));
		let a = r.length, o = (e) => {
			let t = [e.align];
			e.padLeft || t.push("nopad-l"), e.padRight || t.push("nopad-r");
			let n = { class: t.join(" ") };
			return e.width !== void 0 && (n.style = `width: ${Math.round(e.width * 1e4) / 1e4}pt`), n;
		}, s = [], c = !1;
		for (let n of qt(e.children, this.lengths)) {
			if (n.kind === "rule") {
				c && n.rule === "hline" && s.push(k("tr", { class: "hgap" }, [k("td", { colspan: String(a) })])), s.push(k("tr", { class: n.rule }, [k("td", { colspan: String(a) })])), c = n.rule === "hline";
				continue;
			}
			if (c = !1, n.kind === "partial") {
				let e = i[n.from - 1] ?? 0, t = i[Math.min(n.to, i.length) - 1] ?? a - 1, r = ["rule"];
				n.trimLeft && r.push("trim-l"), n.trimRight && r.push("trim-r");
				let o = [];
				e > 0 && o.push(k("td", e > 1 ? { colspan: String(e) } : {}));
				let c = t - e + 1;
				o.push(k("td", c > 1 ? {
					class: r.join(" "),
					colspan: String(c)
				} : { class: r.join(" ") }));
				let l = a - t - 1;
				l > 0 && o.push(k("td", l > 1 ? { colspan: String(l) } : {})), s.push(k("tr", { class: n.rule }, o));
				continue;
			}
			let e = [], l = 0, u = 0, d = 0, f = n.cells;
			for (; d < a;) {
				let n = r[d];
				if (n.kind === "rule") {
					e.push(k("td", { class: "vrule" })), d++;
					continue;
				}
				if (n.kind === "gap") {
					e.push(k("td", { class: "vgap" })), d++;
					continue;
				}
				if (n.kind === "sep") {
					e.push(k("td", { class: "sep" }, Z(this.renderInline(n.nodes, t)))), d++;
					continue;
				}
				let a = f[u++], s = Math.max(1, a?.span ?? 1), c = a?.columns?.find((e) => e.kind === "cell"), p = i[Math.min(l + s, i.length) - 1] ?? d, m = o(c && c.kind === "cell" ? c : n), h = p - d + 1;
				h > 1 && (m.colspan = String(h)), e.push(k("td", m, a ? Z(this.renderInline(a.nodes, t)) : [])), l += s, d = p + 1;
			}
			s.push(k("tr", {}, e));
		}
		return k("div", { class: "tabular" }, [k("table", {}, [k("tbody", {}, s)])]);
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
			n ? o = Z(this.renderInline(n.children, a)) : r === "itemize" ? o = [Cr[Math.min(i.itemize, 4) - 1]] : r === "enumerate" ? (o = [Pr(i.enumerate, ++s)], this.currentRef = i.enumerate === 1 ? String(s) : `${this.currentRef.replace(/[a-z]+$/, "")}${String.fromCharCode(96 + s)}`) : o = [];
			let c = k("span", { class: "item-label" }, o), l = this.renderBlocks(t, a, "block");
			if (l[0]?.tag === "p") {
				l[0] = k("p", {}, [c, ...l[0].children]);
				for (let e = 1; e < l.length; e++) l[e].tag === "p" && (l[e] = k("p", {}, l[e].children));
			} else l.unshift(k("p", {}, [c]));
			return k("li", {}, l);
		});
		return k(wr[r], { class: n }, c);
	}
	renderInline(e, t) {
		let n = [];
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			switch (i.kind) {
				case "text":
					n.push(ue(i.value, { typewriter: t.typewriter }));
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
					n.push(i.name === "lstinline" ? this.renderLstinline(i) : k("code", { class: "verb" }, [i.value]));
					break;
				case "verbatim":
					n.push(k("code", { class: "verb" }, [i.value]));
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
					let a = _r[i.name];
					if (a !== void 0) {
						let i = this.renderInline(e.slice(r + 1), Mr(t, a));
						return n.push(Nr(a, Z(i, {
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
	renderCommand(t, n) {
		let r = () => this.renderArg(X(t), n);
		if (t.name in vr) return [vr[t.name]];
		if (t.name in hr) {
			let e = hr[t.name];
			return [k("span", { class: e }, this.renderArg(X(t), Mr(n, e)))];
		}
		if (v.has(t.name)) return this.renderCitation(t, n);
		if (e(t.name)?.kind === "accent") return [pe(t.name, i(X(t)?.children ?? []).replace(/\\/g, "")) || ""];
		switch (t.name) {
			case "Return": return [k("span", { class: "bf" }, ["return"]), " "];
			case "Call": {
				let e = t.args.filter((e) => !e.optional), r = e[1]?.children ?? [];
				return [k("span", { class: "sc" }, this.renderInline(e[0]?.children ?? [], Mr(n, "sc"))), ...Z(this.renderInline(r, n)).length ? [
					"(",
					...this.renderInline(r, n),
					")"
				] : []];
			}
			case "emph": return [k("em", {}, r())];
			case "underline": return [k("u", {}, r())];
			case "\\":
			case "newline": return [k("br")];
			case "today": return [he(this.today)];
			case "newblock": return [k("span", { class: "newblock" })];
			case "url": return [k("span", { class: "tt" }, [l(X(t)?.children ?? [])])];
			case "doi": return ["doi: ", ...r()];
			case "TeX": return [k("span", { class: "logo-tex" }, [
				"T",
				k("span", { class: "logo-e" }, ["E"]),
				"X"
			])];
			case "LaTeX": return [k("span", { class: "logo-latex" }, [
				"L",
				k("span", { class: "logo-a" }, ["A"]),
				"T",
				k("span", { class: "logo-e" }, ["E"]),
				"X"
			])];
			case "includegraphics": return [this.renderGraphic(t)];
			case "lstset":
			case "lstdefinestyle": return this.listingsCommand(t), [];
			case "footnote": {
				let e = t.args.find((e) => e.optional), n = e ? i(e.children).trim() : String(++this.counters.footnote), a = this.currentRef;
				return this.currentRef = n, this.footnotes.push(k("p", {}, [k("sup", { class: "footnote-mark" }, [n]), ...Z(r())])), this.currentRef = a, [k("sup", { class: "footnote-mark" }, [n])];
			}
			case "label": return this.defineLabel(l(X(t)?.children ?? []).trim(), t.range), [];
			case "ref":
			case "eqref": {
				let e = X(t), n = l(e?.children ?? []).trim(), r = this.aux.labels.get(n);
				if (r === void 0) {
					let r = e ? g(n, [...this.aux.labels.keys()]) : null;
					return this.warn(t.range, "ref/undefined-reference", `Reference "${n}" is undefined: no \\label{${n}} in this document.${r ? ` Did you mean ${r}?` : ""}`, "warning", "ref", r && e ? [{
						title: `Change to ${r}`,
						edits: [{
							range: {
								start: e.range.start + 1,
								end: e.range.end - 1
							},
							text: r
						}]
					}] : void 0), [k("span", { class: "unresolved" }, ["??"])];
				}
				return t.name === "eqref" ? [k("span", { class: "up" }, [`(${r})`])] : [r];
			}
			case "pageref": return this.warn(t.range, "ref/pageref", "Page numbers are only known in the printed PDF: \\pageref shows ??.", "info", "ref"), [k("span", { class: "unresolved" }, ["??"])];
		}
		return Sr.has(t.name) || xr.has(t.name) ? [] : t.args.filter((e) => !e.optional).flatMap((e) => this.renderInline(e.children, n));
	}
	inlineMath(e) {
		let t = Lt(e.children, { display: !1 });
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
		let r = Rt(e.children).map((e) => ({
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
		let n = Math.min(Math.max(...t.map((e) => e.cells.length), 1), Er), r = t.map((n, r) => {
			let i = [...n.labels], a = !1, o = n.tag, s = [...n.cells.slice(0, Er).map((n, s) => {
				let c = Lt(n, { display: !0 });
				this.diagnostics.push(...c.diagnostics), i.push(...c.labels), a ||= c.nonumber, o ??= c.tag;
				let l = e === "multline" && t.length > 1 ? r === 0 ? " first" : r === t.length - 1 ? " last" : "" : "";
				return k("div", { class: `math-cell c${s + 1}${l}` }, [c.math]);
			})];
			o === void 0 ? n.numbered && !a && (this.currentRef = String(++this.counters.equation), s.push(k("span", { class: "eqno" }, [`(${this.currentRef})`]))) : (this.currentRef = o, s.push(k("span", { class: "eqno" }, [`(${o})`])));
			for (let e of i) this.defineLabel(e.key, e.range);
			return k("div", { class: "math-row" }, s);
		}), i = ["math-display", `cols-${n}`];
		return (e === "gather" || e === "multline") && i.push(e), k("div", { class: i.join(" ") }, r);
	}
	renderToc(e) {
		this.warn(e.range, "ref/toc-pages", "Page numbers are only known in the printed PDF: the contents show ??.", "info", "ref");
		let t = [
			"",
			"section",
			"subsection",
			"subsubsection"
		];
		return [k("h2", { class: "section" }, ["Contents"]), k("div", { class: "toc" }, this.aux.toc.map((e) => k("p", { class: `toc-${t[e.level]}` }, [
			k("span", { class: "toc-num" }, [e.number]),
			...e.title,
			...e.level > 1 ? [k("span", { class: "toc-leaders" })] : [],
			k("span", { class: "toc-page" }, ["??"])
		])))];
	}
};
function jr(e) {
	return e.args.filter((e) => !e.optional).at(-1)?.children ?? [];
}
function X(e) {
	return e.args.filter((e) => !e.optional).at(-1);
}
function Mr(e, t) {
	return t === "tt" ? {
		...e,
		typewriter: !0
	} : t === "rm" || t === "sf" || t === "normalfont" ? {
		...e,
		typewriter: !1
	} : e;
}
function Nr(e, t) {
	return e === "em" ? k("em", {}, t) : k("span", { class: e }, t);
}
function Pr(e, t) {
	switch (e) {
		case 1: return `${t}.`;
		case 2: return `(${String.fromCharCode(96 + t)})`;
		case 3: return `${Fr(t)}.`;
		default: return `${String.fromCharCode(64 + t)}.`;
	}
}
function Fr(e) {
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
function Z(e, { trimStart: t = !0, trimEnd: n = !0 } = {}) {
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
var Ir = /* @__PURE__ */ new Set([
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
]), Lr = /* @__PURE__ */ new Set([
	"class",
	"data-env",
	"colspan",
	"alt"
]), Rr = /^(?:(width|height|margin-left|margin-right|--lst-numbersep|--lst-framesep|--lst-framerule|--alg-h|--alg-d|--cap-h|--cap-d): -?\d+(\.\d+)?(pt|em)|--alg-depth: \d+)$/, zr = (e) => e.split("; ").every((e) => Rr.test(e)), Br = /^blob:/, Vr = "http://www.w3.org/1998/Math/MathML", Hr = /* @__PURE__ */ new Set([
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
]), Ur = /* @__PURE__ */ new Set([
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
function Wr(e, t) {
	if (typeof e == "string") return t.createTextNode(e);
	if (Hr.has(e.tag)) {
		let n = t.createElementNS(Vr, e.tag);
		for (let [t, r] of Object.entries(e.attrs)) Ur.has(t) && n.setAttribute(t, r);
		for (let r of e.children) n.appendChild(Wr(r, t));
		return n;
	}
	if (!Ir.has(e.tag)) return t.createTextNode("");
	let n = t.createElement(e.tag);
	for (let [t, r] of Object.entries(e.attrs)) (Lr.has(t) || t === "style" && zr(r) || t === "src" && e.tag === "img" && Br.test(r)) && n.setAttribute(t, r);
	for (let r of e.children) n.appendChild(Wr(r, t));
	return n;
}
//#endregion
//#region src/workspace/versions.ts
function Gr(e) {
	return e.trim().replace(/\s+/g, " ").slice(0, 40).trim() || null;
}
function Kr(e) {
	let t = e ? Gr(e) : null;
	return t ? t[0].toUpperCase() + t.slice(1) : "Preprint";
}
//#endregion
//#region src/render/document-css.ts
var qr = .806, Jr = .194, Yr = .430555, Xr = [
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
function Zr(e) {
	let t = (e, t, n, r) => `@font-face { font-family: '${e.family}'; font-weight: ${e.weight}; font-style: ${e.style}; font-display: block; ascent-override: ${Qr(qr)}; descent-override: ${Qr(Jr)}; line-gap-override: 0%; ${t}src: url(${JSON.stringify(n)}) format('${r}'); }`;
	return Xr.filter((t) => e[t.file]).flatMap((n) => {
		let r = n.tie && e[`tie-${n.tie}`];
		return r ? [t(n, "", e[n.file], "woff2"), t(n, "unicode-range: U+00A0; ", r, "truetype")] : [t(n, "", e[n.file], "woff2")];
	}).join("\n");
}
var Qr = (e) => `${Math.round(e * 1e3) / 10}%`, Q = (e) => `${$r(w(e))}pt`, $r = (e) => Math.round(e * 1e4) / 1e4, ei = {
	10: 10,
	11: 11,
	12: 12
};
function ti(e) {
	let t = Yr * e.fontSize, n = e.em, { list: r } = e, i = Object.keys(e.sizes).map((t) => `  --fs-${t}: ${Q(e.sizes[t].fontSize)};\n  --lh-${t}: ${Q(e.sizes[t].baselineskip)};`).join("\n"), a = e.paperWidth - e.textLeft - e.textWidth, o = e.paperHeight - e.textTop - e.textHeight, s = (e.baselineskip - e.fontSize) / 2 + qr * e.fontSize;
	return `:root {\n${[
		`  --paper-width: ${Q(e.paperWidth)};`,
		`  --paper-height: ${Q(e.paperHeight)};`,
		`  --text-left: ${Q(e.textLeft)};`,
		`  --text-top: ${Q(e.textTop)};`,
		`  --text-width: ${Q(e.textWidth)};`,
		`  --text-height: ${Q(e.textHeight)};`,
		`  --fs: ${Q(e.fontSize)};`,
		`  --lh: ${Q(e.baselineskip)};`,
		`  --parindent: ${Q(e.parindent)};`,
		`  --first-line-offset: ${Q(e.topskip - e.baselineskip)};`,
		i,
		`  --rm-family: '${e.options.size === 12 ? "LM Roman 12" : "LM Roman 10"}';`,
		`  --section-before: ${Q(3.5 * t)};`,
		`  --section-after: ${Q(2.3 * t)};`,
		`  --subsection-before: ${Q(3.25 * t)};`,
		`  --subsection-after: ${Q(1.5 * t)};`,
		`  --title-before: ${Q(2 * n + e.baselineskip)};`,
		`  --author-before: ${Q(1.5 * n)};`,
		`  --date-before: ${Q(1 * n)};`,
		`  --title-after: ${Q(r.topsep + r.partopsep + 1.5 * n)};`,
		`  --topsep: ${Q(r.topsep)};`,
		`  --partopsep: ${Q(r.partopsep)};`,
		`  --parsep: ${Q(r.parsep)};`,
		`  --itemsep: ${Q(r.itemsep)};`,
		`  --labelsep: ${Q(r.labelsep)};`,
		`  --leftmargin-1: ${Q(r.leftmargini)};`,
		`  --leftmargin-2: ${Q(2.2 * n)};`,
		`  --leftmargin-3: ${Q(1.87 * n)};`,
		`  --leftmargin-4: ${Q(1.7 * n)};`,
		`  --displayskip: ${Q(ei[e.options.size])};`,
		`  --intextsep: ${Q(e.options.size === 12 ? 14 : 12)};`,
		`  --quad-bf: ${e.options.size === 12 ? 1.125 : 1.15};`,
		`  --quad-it: ${e.options.size === 12 ? 1 : 1.0222};`,
		`  --abovecaptionskip: ${Q(10)};`,
		`  --smallskip: ${Q(3)};`,
		`  --medskip: ${Q(6)};`,
		`  --tabcolsep: ${Q(6)};`,
		`  --arrayrulewidth: ${Q(.4)};`,
		`  --ruled-top: ${Q(.8)};`,
		`  --ruled-kern: ${Q(2)};`,
		`  --hrule: ${Q(.4)};`,
		`  --lineskip: ${Q(1)};`,
		`  --doublerulesep: ${Q(2)};`,
		`  --jot: ${Q(3)};`,
		`  --footnotesep: ${Q(e.footnotesep)};`,
		`  --em-normal: ${Q(n)};`
	].join("\n")}\n}
@page {
  size: ${Q(e.paperWidth)} ${Q(e.paperHeight)};
  margin: ${Q(e.textTop)} ${Q(a)} ${Q(o)} ${Q(e.textLeft)};
  @bottom-center {
    content: counter(page);
    vertical-align: top;
    padding-top: ${Q(e.footskip - s)};
    font-family: var(--rm-family), serif;
    font-size: ${Q(e.fontSize)};
    line-height: ${Q(e.baselineskip)};
  }
}`;
}
var ni = ["8pt 'LM Mono 10'", "72pt 'LM Roman 17'"], ri = (e) => `"${e.replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\n/g, "\\A ")}"`;
function ii(e, t) {
	let { fontSize: n, baselineskip: r } = t.sizes.footnotesize, i = (r - n) / 2 + qr * n, a = (e, a) => `
    content: ${ri(e)};
    vertical-align: top;
    padding-top: ${Q(t.footskip - i)};
    font-family: ${a};
    font-size: ${Q(n)};
    line-height: ${Q(r)};
    white-space: nowrap;`, o = `${Kr(e.label)} · v${e.version} · ${he(new Date(e.date))}`, s = `SHA-256 ${e.sha256.slice(0, 16)}`, c = Kr(e.label).toUpperCase(), l = w(t.textWidth) * Math.SQRT2, u = Math.min(72, .8 * l / (.75 * c.length));
	return `${Kr(e.label) === "Published" ? "" : `@media print {
  body::after {
    content: ${ri(c)};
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
function ai(e, t) {
	let { fontSize: n, baselineskip: r } = t.sizes.footnotesize, i = (r - n) / 2 + qr * n, a = (e) => `
    content: ${ri(e)};
    vertical-align: top;
    padding-top: ${Q(t.footskip - i)};
    font-family: 'LM Roman 10', serif; /* \footnotesize: the 10pt design */
    font-style: italic;
    font-size: ${Q(n)};
    line-height: ${Q(r)};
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
var oi = new URL("latinmodern-math.woff2", import.meta.url).href, si = new URL("lmmono10-italic.woff2", import.meta.url).href, ci = new URL("lmmono10-regular.woff2", import.meta.url).href, li = new URL("lmroman10-bold.woff2", import.meta.url).href, ui = new URL("lmroman10-bolditalic.woff2", import.meta.url).href, di = new URL("lmroman10-italic.woff2", import.meta.url).href, fi = new URL("lmroman10-regular.woff2", import.meta.url).href, pi = new URL("lmroman12-bold.woff2", import.meta.url).href, mi = new URL("lmroman12-italic.woff2", import.meta.url).href, hi = new URL("lmroman12-regular.woff2", import.meta.url).href, gi = new URL("lmroman17-regular.woff2", import.meta.url).href, _i = new URL("lmromancaps10-regular.woff2", import.meta.url).href, vi = new URL("lmromanslant10-regular.woff2", import.meta.url).href, yi = new URL("lmsans10-bold.woff2", import.meta.url).href, bi = new URL("lmsans10-regular.woff2", import.meta.url).href, xi = new URL("tie-302.ttf", import.meta.url).href, Si = new URL("tie-326.ttf", import.meta.url).href, Ci = new URL("tie-333.ttf", import.meta.url).href, wi = new URL("tie-350.ttf", import.meta.url).href, Ti = new URL("tie-358.ttf", import.meta.url).href, Ei = new URL("tie-367.ttf", import.meta.url).href, Di = new URL("tie-375.ttf", import.meta.url).href, Oi = new URL("tie-378.ttf", import.meta.url).href, ki = new URL("tie-383.ttf", import.meta.url).href, Ai = new URL("tie-414.ttf", import.meta.url).href, ji = Object.fromEntries(Object.entries(/* @__PURE__ */ Object.assign({
	"../assets/fonts/latinmodern-math.woff2": oi,
	"../assets/fonts/lmmono10-italic.woff2": si,
	"../assets/fonts/lmmono10-regular.woff2": ci,
	"../assets/fonts/lmroman10-bold.woff2": li,
	"../assets/fonts/lmroman10-bolditalic.woff2": ui,
	"../assets/fonts/lmroman10-italic.woff2": di,
	"../assets/fonts/lmroman10-regular.woff2": fi,
	"../assets/fonts/lmroman12-bold.woff2": pi,
	"../assets/fonts/lmroman12-italic.woff2": mi,
	"../assets/fonts/lmroman12-regular.woff2": hi,
	"../assets/fonts/lmroman17-regular.woff2": gi,
	"../assets/fonts/lmromancaps10-regular.woff2": _i,
	"../assets/fonts/lmromanslant10-regular.woff2": vi,
	"../assets/fonts/lmsans10-bold.woff2": yi,
	"../assets/fonts/lmsans10-regular.woff2": bi,
	"../assets/fonts/tie-302.ttf": xi,
	"../assets/fonts/tie-326.ttf": Si,
	"../assets/fonts/tie-333.ttf": Ci,
	"../assets/fonts/tie-350.ttf": wi,
	"../assets/fonts/tie-358.ttf": Ti,
	"../assets/fonts/tie-367.ttf": Ei,
	"../assets/fonts/tie-375.ttf": Di,
	"../assets/fonts/tie-378.ttf": Oi,
	"../assets/fonts/tie-383.ttf": ki,
	"../assets/fonts/tie-414.ttf": Ai
})).map(([e, t]) => [e.replace(/^.*\/(.*)\.(woff2|ttf)$/, "$1"), t])), Mi = .25;
function Ni(e, t, n) {
	if (e <= 0 || t <= 0) return 1;
	let r = e - 2 * n;
	return Math.min(1, Math.max(Mi, r / t));
}
//#endregion
//#region src/render/bst-styles.ts
var Pi = /* #__PURE__ */ Object.assign({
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
}), Fi = null;
function Ii() {
	return Fi ??= Promise.all(Object.entries(Pi).map(async ([e, t]) => [e.replace(/^.*\/|\.bst$/g, ""), await t()])).then(Object.fromEntries), Fi;
}
//#endregion
//#region src/render/lst-languages.ts
var Li = null;
function Ri() {
	return Li ??= import("./languages-BEVMfBf4.js").then((e) => e.LANGUAGES), Li;
}
function zi(e) {
	return /\\(?:begin\{lstlisting\}|lstinline|lstset)/.test(e);
}
//#endregion
//#region src/styles/document/base.css?raw
var Bi = "/*\n * The LaTeX look. Loaded ONLY inside the preview iframe (never app chrome).\n * Every length comes from custom properties generated from article.cls /\n * size1x.clo by src/render/document-css.ts; nothing here is a magic number\n * except TeX constants noted inline.\n *\n * Vertical spacing model (TeX's rule: the distance between consecutive\n * baselines is the next line's \\baselineskip plus any skip in between):\n *   - Text blocks get margin-top = skip + b and margin-bottom = −b, where b is\n *     the part of the line box below its baseline. When margins collapse\n *     (positive + negative = their sum) this yields baseline-to-baseline =\n *     \\baselineskip(next) + skip, exactly as in TeX.\n *   - Containers are flow-root, so a container ends at its last baseline.\n *   - --before is an element's own skip; --prev-after is set on the element\n *     that follows a heading/list/etc. Like \\addvspace, the larger one wins.\n */\n\n/* ------------------------------------------------------------ page (screen) */\n\nhtml {\n  background: #e5e7eb;\n  /* The page is laid out at full size and scaled down visually. */\n  overflow-x: hidden;\n}\n\nbody {\n  margin: 0;\n  padding: 24px 0;\n}\n\n.latex-page {\n  box-sizing: border-box;\n  width: var(--paper-width);\n  min-height: var(--paper-height);\n  /*\n   * Fit-to-pane: <latex-preview> sets --preview-zoom and --page-height. The\n   * page keeps its full-size layout (so line breaks match the PDF) and is\n   * scaled with a transform; the margins centre it and give back the height.\n   */\n  transform: scale(var(--preview-zoom, 1));\n  transform-origin: top left;\n  margin: 0 0 calc((var(--preview-zoom, 1) - 1) * var(--page-height, 0px))\n    max(0px, calc((100% - var(--paper-width) * var(--preview-zoom, 1)) / 2));\n  padding: var(--text-top)\n    calc(var(--paper-width) - var(--text-left) - var(--text-width))\n    var(--text-top) var(--text-left);\n  background: #fff;\n  color: #000;\n  box-shadow: 0 1px 4px rgb(0 0 0 / 0.2);\n}\n\n/* ------------------------------------------------------------ document */\n\n.latex-document {\n  display: flow-root;\n  margin-top: var(--first-line-offset);\n  font-family: var(--rm-family), 'LM Roman 10', serif;\n  font-size: var(--fs);\n  line-height: var(--lh);\n  text-align: justify;\n  hyphens: auto;\n  /*\n   * Not text-wrap: pretty: it avoids one-word last lines, which TeX happily\n   * produces, and so moves line breaks away from pdflatex's.\n   */\n  text-wrap: wrap;\n  font-kerning: normal;\n  font-variant-ligatures: common-ligatures;\n  font-synthesis: none;\n  -webkit-font-smoothing: antialiased;\n}\n\n/* Reset the inherited spacing knobs on every element (lowest specificity). */\n:where(.latex-document *) {\n  --before: 0pt;\n  --prev-after: 0pt;\n}\n\n/*\n * TeX discards glue at the top of a page: a document that starts with\n * \\section has no space above it (the first baseline is still \\topskip down).\n */\n.latex-document > :first-child {\n  --before: 0pt;\n}\n\n/*\n * The first box's baseline sits \\topskip below the top, whatever its size\n * (when its height fits in \\topskip, as a \\section's does): remove the\n * difference between the heading's line height and the body's.\n */\n.latex-document > :is(h2, h3, h4):first-child {\n  margin-top: calc(var(--lh) - var(--blh) + var(--b));\n}\n\n/* Text blocks: one rule implements the baseline model. */\n:where(\n  .latex-document p,\n  .latex-document h2,\n  .latex-document h3,\n  .latex-document h4,\n  .latex-document pre,\n  .latex-document .title,\n  .latex-document .authors,\n  .latex-document .date,\n  .latex-document .math-display,\n  .latex-document .abstract-title,\n  .latex-document .caption,\n  .latex-document .alg-line,\n  .latex-document .els-title,\n  .latex-document .els-authors\n) {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  /* Below-baseline part of a line box with the 80.6/19.4 metric overrides. */\n  --b: calc((var(--blh) + var(--bfs)) / 2 - 0.806 * var(--bfs));\n  margin: calc(max(var(--before), var(--prev-after)) + var(--b)) 0\n    calc(-1 * var(--b));\n  font-size: var(--bfs);\n  line-height: var(--blh);\n}\n\n/* Containers. */\n:where(\n  .latex-document header,\n  .latex-document ul,\n  .latex-document ol,\n  .latex-document li,\n  .latex-document blockquote,\n  .latex-document .center,\n  .latex-document .flushleft,\n  .latex-document .flushright,\n  .latex-document .abstract,\n  .latex-document .abstract-body,\n  .latex-document .unknown-environment,\n  .latex-document .float,\n  .latex-document .tabular,\n  .latex-document .lstlisting,\n  .latex-document .els-frontmatter,\n  .latex-document .lst-code,\n  .latex-document .algorithmic,\n  .latex-document section\n) {\n  display: flow-root;\n  margin: max(var(--before), var(--prev-after)) 0 0;\n  padding: 0;\n}\n\n/* ------------------------------------------------------------ paragraphs */\n\n.latex-document p {\n  text-indent: var(--parindent);\n  /*\n   * TeX can shrink interword glue (cmr: 3.33pt minus 1.11pt at 10pt); CSS\n   * justification can only stretch. Starting justified text from half of\n   * TeX's shrink lets lines hold what TeX would fit. Exact Knuth–Plass line\n   * breaking is a roadmap item.\n   */\n  word-spacing: -0.0555em;\n  orphans: 2;\n  widows: 2;\n}\n\n.latex-document p.noindent,\n.latex-document p.runin {\n  text-indent: 0;\n}\n\n.latex-document p.runin {\n  --before: var(--subsection-before);\n}\n\n.latex-document .runin-heading {\n  font-weight: bold;\n  margin-right: 1em;\n}\n\n/* ------------------------------------------------------------ title */\n\n.latex-document header.maketitle {\n  text-align: center;\n  hyphens: manual;\n}\n\n.latex-document .title {\n  --bfs: var(--fs-LARGE);\n  --blh: var(--lh-LARGE);\n  --before: var(--title-before);\n  font-family: 'LM Roman 17', 'LM Roman 12', serif;\n}\n\n.latex-document .authors {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n  --before: var(--author-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n/* \\begin{tabular}[t]{c} per author, \\hskip 1em between them. */\n.latex-document .author {\n  display: inline-table;\n  padding: 0 6pt; /* \\tabcolsep */\n}\n\n.latex-document .author + .author {\n  margin-left: 1em;\n}\n\n/* {\\large \\@date} ends before \\par, so the line uses the normal \\baselineskip. */\n.latex-document .date {\n  --bfs: var(--fs-large);\n  --before: var(--date-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n.latex-document header.maketitle + * {\n  --prev-after: var(--title-after);\n}\n\n/* ------------------------------------------------------------ headings */\n\n.latex-document h2,\n.latex-document h3,\n.latex-document h4 {\n  font-weight: bold;\n  text-align: left;\n  hyphens: manual;\n  break-after: avoid;\n  break-inside: avoid;\n}\n\n.latex-document h2 {\n  --bfs: var(--fs-Large);\n  --blh: var(--lh-Large);\n  --before: var(--section-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n.latex-document h3 {\n  --bfs: var(--fs-large);\n  --blh: var(--lh-large);\n  --before: var(--subsection-before);\n  font-family: 'LM Roman 12', serif;\n}\n\n.latex-document h4 {\n  --before: var(--subsection-before);\n}\n\n/* \\@seccntformat: number then \\quad (cmbx quad = 1.125em at 12pt design). */\n.latex-document .secnum {\n  margin-right: 1.125em;\n}\n\n.latex-document h4 .secnum {\n  margin-right: 1.15em;\n}\n\n.latex-document h2 + * {\n  --prev-after: var(--section-after);\n}\n\n.latex-document :is(h3, h4) + * {\n  --prev-after: var(--subsection-after);\n}\n\n/* ------------------------------------------------------------ lists */\n\n.latex-document :is(ul, ol) {\n  --lm: var(--leftmargin-1);\n  --before: var(--topsep);\n  list-style: none;\n  padding-left: var(--lm);\n}\n\n.latex-document\n  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre).vmode {\n  --before: calc(var(--topsep) + var(--partopsep));\n}\n\n.latex-document :is(ul, ol) :is(ul, ol) {\n  --lm: var(--leftmargin-2);\n}\n\n.latex-document :is(ul, ol) :is(ul, ol) :is(ul, ol) {\n  --lm: var(--leftmargin-3);\n}\n\n.latex-document :is(ul, ol) :is(ul, ol) :is(ul, ol) :is(ul, ol) {\n  --lm: var(--leftmargin-4);\n}\n\n.latex-document li + li {\n  --before: calc(var(--itemsep) + var(--parsep));\n}\n\n.latex-document li > p {\n  text-indent: 0;\n}\n\n.latex-document li > p + p {\n  --before: var(--parsep);\n}\n\n/* Label in a box of \\labelwidth, \\labelsep before the text, right-aligned. */\n/*\n * The label is an \\hbox: latex.ltx's \\@item sets it in \\labelwidth when it\n * fits and at its own width when it doesn't, so a wide label (plainnat's\n * \"[Brown and Ulgiati(2004)]\" without natbib) never wraps and pushes the\n * text along instead of overlapping it.\n */\n.latex-document .item-label {\n  display: inline-block;\n  box-sizing: border-box;\n  min-width: calc(var(--lm) - var(--labelsep));\n  white-space: nowrap;\n  margin-left: calc(-1 * var(--lm));\n  margin-right: var(--labelsep);\n  text-align: right;\n  text-indent: 0;\n}\n\n/* \\labelitemii is \\bfseries\\textendash. */\n.latex-document ul.itemize ul.itemize > li > p > .item-label {\n  font-weight: bold;\n}\n\n/* description: \\labelwidth 0, label in bold starting \\labelsep in. */\n.latex-document ul.description > li > p > .item-label {\n  min-width: 0;\n  margin-left: calc(-1 * var(--lm) + var(--labelsep));\n  text-align: left;\n  font-weight: bold;\n}\n\n/* After a list-like environment: \\topsep (+\\partopsep), \\addvspace-style. */\n.latex-document\n  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre)\n  + * {\n  --prev-after: var(--topsep);\n}\n\n.latex-document\n  :is(ul, ol, blockquote, .center, .flushleft, .flushright, pre).vmode\n  + * {\n  --prev-after: calc(var(--topsep) + var(--partopsep));\n}\n\n/* ------------------------------------------------------------ environments */\n\n.latex-document :is(.center, .flushleft, .flushright) {\n  --before: var(--topsep);\n}\n\n.latex-document :is(.center, .flushleft, .flushright) p {\n  text-indent: 0;\n}\n\n/* Unjustified lines use natural interword spacing, as in TeX. */\n.latex-document\n  :is(.center, .flushleft, .flushright, .centering, .raggedright, .raggedleft)\n  p {\n  word-spacing: normal;\n}\n\n.latex-document .center,\n.latex-document .centering {\n  text-align: center;\n}\n\n.latex-document .flushleft,\n.latex-document .raggedright {\n  text-align: left;\n}\n\n.latex-document .flushright,\n.latex-document .raggedleft {\n  text-align: right;\n}\n\n.latex-document blockquote {\n  --before: var(--topsep);\n  margin-left: var(--leftmargin-1);\n  margin-right: var(--leftmargin-1);\n}\n\n.latex-document blockquote.quote p {\n  text-indent: 0;\n}\n\n.latex-document blockquote p + p {\n  --before: var(--parsep);\n}\n\n/* quotation: \\listparindent 1.5em, \\parsep 0. */\n.latex-document blockquote.quotation p {\n  text-indent: 1.5em;\n}\n\n.latex-document blockquote.quotation p + p {\n  --before: 0pt;\n}\n\n.latex-document .abstract {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  font-size: var(--fs);\n}\n\n.latex-document .abstract-title {\n  font-weight: bold;\n  text-align: center;\n}\n\n.latex-document .abstract-body {\n  margin-left: var(--leftmargin-1);\n  margin-right: var(--leftmargin-1);\n}\n\n.latex-document .abstract-body p {\n  text-indent: 1.5em;\n}\n\n.latex-document pre.verbatim {\n  --before: var(--topsep);\n  font-family: 'LM Mono 10', monospace;\n  white-space: pre;\n  text-align: left;\n}\n\n.latex-document .pagebreak {\n  break-after: page;\n}\n\n/* ------------------------------------------------------------ fonts */\n\n.latex-document em {\n  font-style: italic;\n}\n\n.latex-document :is(em, .it, .sl) em {\n  font-style: normal;\n}\n\n.latex-document .bf {\n  font-weight: bold;\n}\n\n.latex-document .md {\n  font-weight: normal;\n}\n\n.latex-document .it {\n  font-style: italic;\n}\n\n.latex-document .up {\n  font-style: normal;\n}\n\n.latex-document .sl {\n  font-family: 'LM Roman Slanted 10', serif;\n}\n\n.latex-document .sc {\n  font-family: 'LM Roman Caps 10', serif;\n}\n\n.latex-document .sf {\n  font-family: 'LM Sans 10', sans-serif;\n}\n\n.latex-document .rm {\n  font-family: var(--rm-family), serif;\n}\n\n.latex-document :is(.tt, code.verb) {\n  font-family: 'LM Mono 10', monospace;\n  hyphens: none;\n}\n\n.latex-document .normalfont {\n  font-family: var(--rm-family), serif;\n  font-weight: normal;\n  font-style: normal;\n}\n\n.latex-document .size-tiny {\n  --fs: var(--fs-tiny);\n  --lh: var(--lh-tiny);\n  font-size: var(--fs);\n}\n.latex-document .size-scriptsize {\n  --fs: var(--fs-scriptsize);\n  --lh: var(--lh-scriptsize);\n  font-size: var(--fs);\n}\n.latex-document .size-footnotesize {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  font-size: var(--fs);\n}\n.latex-document .size-small {\n  --fs: var(--fs-small);\n  --lh: var(--lh-small);\n  font-size: var(--fs);\n}\n.latex-document .size-normalsize {\n  --fs: var(--fs-normalsize);\n  --lh: var(--lh-normalsize);\n  font-size: var(--fs);\n}\n.latex-document .size-large {\n  --fs: var(--fs-large);\n  --lh: var(--lh-large);\n  font-size: var(--fs);\n}\n.latex-document .size-Large {\n  --fs: var(--fs-Large);\n  --lh: var(--lh-Large);\n  font-size: var(--fs);\n}\n.latex-document .size-LARGE {\n  --fs: var(--fs-LARGE);\n  --lh: var(--lh-LARGE);\n  font-size: var(--fs);\n}\n.latex-document .size-huge {\n  --fs: var(--fs-huge);\n  --lh: var(--lh-huge);\n  font-size: var(--fs);\n}\n.latex-document .size-Huge {\n  --fs: var(--fs-Huge);\n  --lh: var(--lh-Huge);\n  font-size: var(--fs);\n}\n\n/* ------------------------------------------------------------ logos & marks */\n\n.latex-document :is(.logo-tex, .logo-latex) {\n  white-space: nowrap;\n}\n\n/* L\\kern-.36em{\\sbox A}\\kern-.15em T\\kern-.1667em\\lower.5ex E\\kern-.125em X */\n.latex-document :is(.logo-a, .logo-e) {\n  /* Shifted visually without enlarging the line box (TeX boxes don't). */\n  line-height: 0;\n}\n\n.latex-document .logo-a {\n  font-size: 0.7em;\n  vertical-align: 0.22em;\n  margin-left: -0.36em;\n  margin-right: -0.15em;\n}\n\n.latex-document .logo-e {\n  vertical-align: -0.5ex;\n  margin-left: -0.1667em;\n  margin-right: -0.125em;\n}\n\n.latex-document .unresolved {\n  font-weight: bold;\n}\n\n.latex-document .footnote-mark {\n  font-size: 0.7em;\n  vertical-align: 0.5em;\n  line-height: 0;\n}\n\n/* ------------------------------------------------------------ footnotes */\n\n/* Collected at the end of the document until on-screen pagination exists. */\n.latex-document section.footnotes {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  --before: var(--footnotesep);\n  font-size: var(--fs);\n  /* \\footnotesize is under 12pt in every class size: TeX sets it in the\n     10pt design (cmr10), even in a 12pt document. */\n  font-family: 'LM Roman 10', serif;\n}\n\n/* \\footnoterule: a 0.4pt rule, 0.4\\columnwidth wide. */\n.latex-document section.footnotes::before {\n  content: '';\n  display: block;\n  width: 40%;\n  border-top: 0.4pt solid currentColor;\n  margin-bottom: 2.6pt;\n}\n\n.latex-document section.footnotes p {\n  text-indent: 0;\n}\n\n/* \\@makefntext: mark right-aligned in a 1.8em box. */\n.latex-document section.footnotes .footnote-mark {\n  display: inline-block;\n  width: 1.8em;\n  text-align: right;\n  vertical-align: baseline;\n  position: relative;\n  top: -0.5em;\n}\n\n/* ------------------------------------------------------------ math */\n\n/* MathML Core with Latin Modern Math (its OpenType MATH table drives the\n   layout); \\text{…} is set in the text font, as in LaTeX. */\n.latex-document math {\n  font-family: 'Latin Modern Math', math;\n}\n\n.latex-document mtext {\n  font-family: var(--rm-family), 'LM Roman 10', serif;\n}\n\n/*\n * Displays (equation, align, gather, \\[ \\]): \\abovedisplayskip before,\n * \\belowdisplayskip after (size1x.clo). A grid: one column per & cell so\n * columns line up across rows, between two flexible columns that centre\n * the whole display; the number sits at the right margin on its row's\n * baseline (amsmath's \\@eqnnum).\n */\n.latex-document .math-display {\n  --before: var(--displayskip);\n  display: grid;\n  grid-template-columns: 1fr repeat(var(--cells), auto) 1fr;\n  text-indent: 0;\n  text-align: left;\n}\n\n.latex-document .math-display + * {\n  --prev-after: var(--displayskip);\n}\n\n.latex-document .math-display.cols-1 {\n  --cells: 1;\n}\n.latex-document .math-display.cols-2 {\n  --cells: 2;\n}\n.latex-document .math-display.cols-3 {\n  --cells: 3;\n}\n.latex-document .math-display.cols-4 {\n  --cells: 4;\n}\n.latex-document .math-display.cols-5 {\n  --cells: 5;\n}\n.latex-document .math-display.cols-6 {\n  --cells: 6;\n}\n.latex-document .math-display.cols-7 {\n  --cells: 7;\n}\n.latex-document .math-display.cols-8 {\n  --cells: 8;\n}\n\n.latex-document .math-row {\n  grid-column: 1 / -1;\n  display: grid;\n  grid-template-columns: subgrid;\n  align-items: baseline;\n}\n\n/* amsmath separates rows by \\jot (3pt, latex.ltx) on top of \\baselineskip. */\n.latex-document .math-row + .math-row {\n  margin-top: var(--jot);\n}\n\n.latex-document .math-cell.c1 {\n  grid-column: 2;\n}\n.latex-document .math-cell.c2 {\n  grid-column: 3;\n}\n.latex-document .math-cell.c3 {\n  grid-column: 4;\n}\n.latex-document .math-cell.c4 {\n  grid-column: 5;\n}\n.latex-document .math-cell.c5 {\n  grid-column: 6;\n}\n.latex-document .math-cell.c6 {\n  grid-column: 7;\n}\n.latex-document .math-cell.c7 {\n  grid-column: 8;\n}\n.latex-document .math-cell.c8 {\n  grid-column: 9;\n}\n\n/* align pairs: right-aligned before each &, left-aligned after it. */\n.latex-document .math-cell:is(.c1, .c3, .c5, .c7) {\n  justify-self: end;\n}\n\n.latex-document .math-cell:is(.c2, .c4, .c6, .c8) {\n  justify-self: start;\n}\n\n/* One cell per row (equation, gather, \\[ \\]): centred. */\n.latex-document .math-display.cols-1 .math-cell {\n  justify-self: center;\n}\n\n/* multline: first line left, last line right, the rest centred. */\n.latex-document .math-display.multline .math-cell.first {\n  grid-column: 1 / -1;\n  justify-self: start;\n}\n\n.latex-document .math-display.multline .math-cell.last {\n  grid-column: 1 / -1;\n  justify-self: end;\n}\n\n.latex-document .eqno {\n  grid-column: -2;\n  justify-self: end;\n}\n\n/*\n * TeX puts \\bigopspacing5 (ξ13 = 0.1em in cmex10) above an upper limit and\n * below a lower one (TeXbook, Appendix G, rule 13a); MathML Core has no such\n * constant. Only in displays: inline, limits become scripts.\n */\n.latex-document .math-display :is(munderover, mover).limits {\n  padding-top: 0.1em;\n}\n\n.latex-document .math-display :is(munderover, munder).limits {\n  padding-bottom: 0.1em;\n}\n\n/* \\eqref and other upright text inside italic contexts. */\n.latex-document .up {\n  font-style: normal;\n}\n\n/* ------------------------------------------------------------ floats */\n\n/*\n * figure and table are shown where they are written (no floating; ADR 0012),\n * with \\intextsep above and below, as for [h] placement. LaTeX adds the\n * float box in its output routine, where no interline glue goes before it:\n * its top is the previous line's depth (a descender, 0.194em in cmr) +\n * \\intextsep below that baseline (the line's own -b margin takes b back),\n * as pdflatex measures (31.7pt to a caption baseline at 11pt). After it,\n * \\intextsep, then \\baselineskip from the depth of the line *before* the\n * float: LaTeX places in-text floats in its output routine, which leaves\n * the main list's \\prevdepth unchanged (latex.ltx, \\@addtocurcol).\n */\n.latex-document .float {\n  --before: calc(var(--intextsep) + 0.194em);\n}\n\n.latex-document .float + * {\n  --prev-after: calc(var(--intextsep) - 0.194em);\n}\n\n/*\n * A float ending in a caption ends, in CSS, at the caption's baseline (its\n * -b margin), but TeX's float box includes the caption's depth (a\n * descender, 0.194em; \\@endfloatbox ends with \\vskip\\z@skip), which cancels\n * the \\prevdepth term above: the gap is \\intextsep.\n */\n.latex-document\n  .float:not(.H):is(\n    :has(> .caption:last-child),\n    :has(> .centering:last-child > .caption:last-child)\n  )\n  + * {\n  --prev-after: var(--intextsep);\n}\n\n/*\n * float.sty's [H] puts the box in the main list where it is written\n * (\\float@endH: \\vskip\\intextsep \\box \\vskip\\intextsep). The box is\n * taller than \\baselineskip, so \\lineskip goes before it, after the\n * previous line's depth; after it \\prevdepth is 0 (the box ends with\n * \\vskip\\z@), so the next baseline is \\intextsep + \\baselineskip below.\n * Measured with \\showlists against fixtures/algorithm-basic (ADR 0016).\n */\n.latex-document .float.H {\n  --before: calc(var(--intextsep) + 0.194em + var(--lineskip));\n}\n\n.latex-document .float.H + * {\n  --prev-after: var(--intextsep);\n}\n\n/* Float bodies are parboxes: \\@parboxrestore sets \\parindent to 0. */\n.latex-document .float p {\n  text-indent: 0;\n}\n\n/* ------------------------------------------------------------ figures */\n\n/*\n * graphicx: an image is a box standing on the baseline, with no depth.\n * A float's vbox starts with its first line, without interline glue, so\n * an image that opens a float has its top at the float's top. (A line box\n * starts at its tallest content, the image, so margin 0 does that.)\n */\n.latex-document img.graphic {\n  vertical-align: baseline;\n}\n\n.latex-document\n  :is(.float, .float > .centering)\n  > p:first-child:has(> :is(img.graphic, .graphic-box, .placeholder)) {\n  --before: calc(-1 * var(--b));\n  --prev-after: calc(-1 * var(--b));\n}\n\n/* A quarter-turned image: the box is the turned size; TeX turns anticlockwise. */\n.latex-document .graphic-box {\n  display: inline-block;\n  position: relative;\n  vertical-align: baseline;\n}\n\n.latex-document .graphic-box > img {\n  position: absolute;\n  left: 50%;\n  top: 50%;\n  translate: -50% -50%;\n}\n\n.latex-document .rot-90 > img {\n  rotate: -90deg;\n}\n\n.latex-document .rot-180 > img {\n  rotate: 180deg;\n}\n\n.latex-document .rot-270 > img {\n  rotate: 90deg;\n}\n\n/*\n * A missing image, a PDF figure, or graphicx's draft mode: a 0.4pt frame\n * (\\fboxrule) of the image's size with its name, standing on the baseline\n * (overflow: hidden puts an inline-block's baseline at its bottom).\n */\n.latex-document .graphic.placeholder {\n  display: inline-block;\n  box-sizing: border-box;\n  overflow: hidden;\n  vertical-align: baseline;\n  border: 0.4pt solid currentColor;\n  align-content: center;\n  text-align: center;\n  text-indent: 0;\n  font-family: 'LM Mono 10', monospace;\n  font-size: 0.8em;\n  line-height: 1.2;\n  word-break: break-all;\n}\n\n/*\n * \\@makecaption: \\abovecaptionskip, then \"Table 1: text\", centred if it fits\n * on one line, otherwise a justified paragraph. A shrink-to-fit box does\n * exactly that: one line shrinks to its text, more fill the text width.\n */\n.latex-document .caption {\n  --before: var(--abovecaptionskip);\n  /* An hbox at natural spacing when it fits on one line. */\n  word-spacing: normal;\n  display: table;\n  margin-left: auto;\n  margin-right: auto;\n  text-indent: 0;\n  text-align: justify;\n}\n\n/*\n * The space after \"Table 1:\" comes after a colon, whose \\sfcode is 2000\n * (\\nonfrenchspacing), so TeX adds the font's extra space (fontdimen7,\n * 0.111em in Latin Modern) to the interword space.\n */\n.latex-document .caption-label {\n  margin-right: 0.111em;\n}\n\n/*\n * The first box of a float's vbox gets no interline glue: the caption's\n * baseline is \\abovecaptionskip + its line's height (an ascender, 0.694em\n * in cmr) below the float's top.\n */\n.latex-document :is(.float, .float > .centering) > .caption:first-child {\n  --before: calc(var(--abovecaptionskip) + 0.694em - var(--blh));\n}\n\n/* ------------------------------------------------------------ tabular */\n\n/*\n * tabular is a box: no strut around it, centred by \\centering like text.\n * Cells: \\tabcolsep each side; every row holds \\@arstrut (0.7/0.3 of\n * \\baselineskip above/below the baseline), done with an inline-block strut\n * and zero line-height text, so row baselines land where TeX puts them.\n * Rules are rows or columns of exact thickness (CSS borders under 1px round\n * up to a device pixel).\n */\n.latex-document .tabular {\n  /*\n   * A tall box after a line: the line's depth (a descender, 0.194em in cmr)\n   * + \\lineskip (1pt) below its baseline; the line's -b margin takes b back.\n   */\n  --before: calc(1pt + 0.194em);\n  line-height: 0;\n  text-indent: 0;\n}\n\n.latex-document .tabular table {\n  display: inline-table;\n  vertical-align: top;\n  border-collapse: collapse;\n  border-spacing: 0;\n}\n\n.latex-document .tabular td {\n  padding: 0 var(--tabcolsep);\n  line-height: 0;\n  vertical-align: baseline;\n  white-space: nowrap;\n}\n\n.latex-document .tabular tr:not([class]) > td::before {\n  content: '';\n  display: inline-block;\n  height: var(--lh);\n  vertical-align: calc(-0.3 * var(--lh));\n}\n\n.latex-document .tabular td.l {\n  text-align: left;\n}\n\n.latex-document .tabular td.c {\n  text-align: center;\n}\n\n.latex-document .tabular td.r {\n  text-align: right;\n}\n\n/* p{…}: a paragraph of the given width. */\n.latex-document .tabular td.p {\n  white-space: normal;\n  text-align: justify;\n  line-height: var(--lh);\n  vertical-align: top;\n}\n\n.latex-document .tabular td.p::before {\n  display: none;\n}\n\n.latex-document .tabular td.nopad-l {\n  padding-left: 0;\n}\n\n.latex-document .tabular td.nopad-r {\n  padding-right: 0;\n}\n\n.latex-document .tabular td.sep {\n  padding: 0;\n}\n\n.latex-document .tabular td.vrule {\n  width: var(--arrayrulewidth);\n  min-width: var(--arrayrulewidth);\n  padding: 0;\n  background: currentColor;\n}\n\n.latex-document .tabular td.vgap {\n  width: var(--doublerulesep);\n  padding: 0;\n}\n\n.latex-document .tabular tr[class] > td {\n  padding: 0;\n}\n\n.latex-document .tabular tr.hline > td,\n.latex-document .tabular tr.cline > td {\n  height: var(--arrayrulewidth);\n}\n\n.latex-document .tabular tr.hline > td,\n.latex-document .tabular tr.cline > td.rule {\n  background: currentColor;\n}\n\n.latex-document .tabular tr.hgap > td {\n  height: var(--doublerulesep);\n}\n\n/* booktabs: \\abovetopsep (0), \\heavyrulewidth .08em, \\belowrulesep .65ex. */\n.latex-document .tabular tr.toprule > td {\n  height: calc(0.08em + 0.65ex);\n  background: linear-gradient(currentColor, currentColor) left top / 100% 0.08em\n    no-repeat;\n}\n\n/* \\aboverulesep .4ex, \\lightrulewidth .05em, \\belowrulesep .65ex. */\n.latex-document .tabular tr.midrule > td {\n  height: calc(0.4ex + 0.05em + 0.65ex);\n  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%\n    0.05em no-repeat;\n}\n\n/* \\aboverulesep .4ex, \\heavyrulewidth .08em, \\belowbottomsep 0. */\n.latex-document .tabular tr.bottomrule > td {\n  height: calc(0.4ex + 0.08em);\n  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%\n    0.08em no-repeat;\n}\n\n/* \\cmidrule: .4ex, \\cmidrulewidth .03em, .65ex; trims of \\cmidrulekern .5em. */\n.latex-document .tabular tr.cmidrule > td {\n  height: calc(0.4ex + 0.03em + 0.65ex);\n}\n\n.latex-document .tabular tr.cmidrule > td.rule {\n  background: linear-gradient(currentColor, currentColor) left 0.4ex / 100%\n    0.03em no-repeat;\n}\n\n.latex-document .tabular tr.cmidrule > td.rule.trim-l {\n  background-position-x: 0.5em;\n  background-size: calc(100% - 0.5em) 0.03em;\n}\n\n.latex-document .tabular tr.cmidrule > td.rule.trim-r {\n  background-size: calc(100% - 0.5em) 0.03em;\n}\n\n.latex-document .tabular tr.cmidrule > td.rule.trim-l.trim-r {\n  background-size: calc(100% - 1em) 0.03em;\n}\n\n/* ------------------------------------------------------------ contents */\n\n/*\n * \\tableofcontents (article.cls): \\l@section is bold with a 1.5em number\n * box and \\addvspace{1em} before; \\l@subsection is \\@dottedtocline{2}\n * {1.5em}{2.3em}, \\l@subsubsection {3}{3.8em}{3.2em}. Page numbers sit\n * in a \\@pnumwidth (1.55em) box at the right.\n */\n.latex-document .toc p {\n  display: flex;\n  align-items: baseline;\n  text-indent: 0;\n  text-align: left;\n}\n\n.latex-document .toc-section {\n  --before: var(--em-normal);\n  font-weight: bold;\n}\n\n.latex-document .toc-num {\n  flex: none;\n  width: 1.5em;\n}\n\n.latex-document .toc-subsection {\n  padding-left: 1.5em;\n}\n\n.latex-document .toc-subsection .toc-num {\n  width: 2.3em;\n}\n\n.latex-document .toc-subsubsection {\n  padding-left: 3.8em;\n}\n\n.latex-document .toc-subsubsection .toc-num {\n  width: 3.2em;\n}\n\n/* \\@dottedtocline's leaders: a dot every 4.5mu (0.25em). */\n.latex-document .toc-leaders {\n  flex: 1;\n  align-self: baseline;\n  height: 0.2em;\n  margin: 0 0.5em;\n  background: radial-gradient(circle, currentColor 0.04em, transparent 0.05em)\n    left bottom / 0.25em 0.2em repeat-x;\n}\n\n.latex-document .toc-page {\n  flex: none;\n  min-width: 1.55em;\n  margin-left: auto;\n  text-align: right;\n}\n\n/* ------------------------------------------------------------ print */\n\n@media print {\n  html,\n  body {\n    background: none;\n    padding: 0;\n  }\n\n  /* @page supplies the margins; the page box is exactly the text block. */\n  .latex-page {\n    width: var(--text-width);\n    min-height: 0;\n    margin: 0;\n    padding: 0;\n    box-shadow: none;\n    transform: none;\n  }\n}\n\n/* ------------------------------------------------------------ bibliography */\n\n/*\n * thebibliography is a list after \\section*{\\refname}. natbib sets\n * \\itemsep = \\bibsep (= \\@listi's \\itemsep + \\parsep) and \\parsep = 0, so\n * the gap between entries is the ordinary li + li rule. Classic article\n * keeps \\@listi's values: the same sum.\n */\n.latex-document ul.thebibliography > li > p {\n  text-indent: 0;\n}\n\n/* Author–year (natbib): \\leftmargin = \\bibhang = 1em, \\itemindent = -1em. */\n.latex-document ul.thebibliography.authoryear {\n  --lm: 1em;\n}\n\n.latex-document ul.thebibliography.authoryear > li > p {\n  text-indent: -1em;\n}\n\n/*\n * Numbered: \\labelwidth = width of \\@biblabel{#1} = \"[#1]\",\n * \\leftmargin = \\labelwidth + \\labelsep. In Latin Modern every digit is\n * 1ch wide and each bracket 0.556ch (LM Roman 10: 278/500; 12: 272/490).\n */\n.latex-document ul.thebibliography[class*='labels-'] {\n  --lm: calc(var(--label-chars) * 1ch + 1.111ch + var(--labelsep));\n}\n.latex-document ul.thebibliography.labels-1 {\n  --label-chars: 1;\n}\n.latex-document ul.thebibliography.labels-2 {\n  --label-chars: 2;\n}\n.latex-document ul.thebibliography.labels-3 {\n  --label-chars: 3;\n}\n.latex-document ul.thebibliography.labels-4 {\n  --label-chars: 4;\n}\n.latex-document ul.thebibliography.labels-5 {\n  --label-chars: 5;\n}\n.latex-document ul.thebibliography.labels-6 {\n  --label-chars: 6;\n}\n\n/* natbib's \\newblock: \\hskip .11em on top of the interword space. */\n.latex-document .newblock {\n  margin-left: 0.11em;\n}\n\n/* ------------------------------------------------------------ listings */\n\n/*\n * listings (listings.sty, lstmisc.sty). \\lst@aboveskip and \\lst@belowskip\n * are \\medskipamount; a caption adds \\abovecaptionskip and\n * \\belowcaptionskip, both \\smallskipamount in listings. Lines follow each\n * other at \\baselineskip, like any paragraph.\n */\n.latex-document .lstlisting > .lst-code:first-child > .lst-line:first-child {\n  --before: var(--medskip);\n}\n\n.latex-document .lstlisting > .lst-caption:first-child {\n  --before: calc(var(--medskip) + var(--smallskip));\n}\n\n.latex-document .lst-caption + .lst-code > .lst-line:first-child,\n.latex-document .lst-code + .lst-caption {\n  --before: var(--smallskip);\n}\n\n.latex-document .lstlisting + * {\n  --prev-after: var(--medskip);\n}\n\n.latex-document .lstlisting:has(> .lst-caption.below) + * {\n  --prev-after: calc(var(--medskip) + var(--smallskip));\n}\n\n/* Each line is an \\hbox: no indent, spaces as written, never broken. */\n.latex-document .lst-line {\n  position: relative;\n  text-indent: 0;\n  text-align: left;\n  white-space: pre;\n  word-spacing: normal;\n  hyphens: none;\n}\n\n/*\n * Fixed columns: a unit of n characters is a box n × basewidth wide; the\n * renderer places each character inside it as \\lst@FillFixed's \\hss\n * would (inline widths and margins, from the CM metrics).\n */\n.latex-document .lst-u {\n  display: inline-block;\n  font-kerning: none;\n  font-variant-ligatures: none;\n}\n\n.latex-document .lst-sp {\n  display: inline-block;\n}\n\n/*\n * A visible space (showstringspaces): pdfTeX prints \\char32. In cmtt that\n * is ␣ (drawn here: LM Mono's subset has no U+2423); in cmr it is the short\n * \"suppress\" stroke.\n */\n.latex-document .lst-vs {\n  display: inline-block;\n  width: 0.2778em;\n  height: 0.04em;\n  vertical-align: 0.22em;\n  background: currentColor;\n  rotate: -20deg;\n}\n\n.latex-document .tt .lst-vs,\n.latex-document .lst-vs:is(.tt *) {\n  box-sizing: border-box;\n  width: 0.4em;\n  height: 0.22em;\n  margin: 0 0.0625em;\n  vertical-align: -0.1em;\n  background: none;\n  rotate: none;\n  border: 0.045em solid currentColor;\n  border-top: 0;\n}\n\n/*\n * Line numbers: \\llap{\\normalfont numberstyle{n}\\kern numbersep} at the\n * line's start (numbers=left), or after \\linewidth + numbersep (right).\n * A zero-width box whose content hangs out; line-height 0 so a smaller\n * numberstyle never grows the line.\n */\n.latex-document .lst-num {\n  display: inline-flex;\n  width: 0;\n  justify-content: flex-end;\n  margin: 0 var(--lst-numbersep) 0 calc(-1 * var(--lst-numbersep));\n  line-height: 0;\n  vertical-align: baseline;\n  font-family: var(--rm-family), serif;\n  font-weight: normal;\n  font-style: normal;\n  white-space: nowrap;\n}\n\n.latex-document .lst-num.right {\n  justify-content: flex-start;\n  margin: 0;\n  left: calc(100% + var(--lst-numbersep));\n  position: relative;\n}\n\n/*\n * Framed listings, measured against pdflatex (fixtures/listings-basic):\n * the first baseline is \\lineskip + framerule + framesep + 0.7 \\baselineskip\n * below \\lst@aboveskip; after the frame, the next baseline is \\lst@belowskip\n * + its \\baselineskip below the last line's strut depth (0.3 \\baselineskip),\n * the frame's own rule and sep not counting.\n */\n.latex-document\n  .lstlisting\n  > .lst-code[class*='frame-']:first-child\n  > .lst-line:first-child {\n  --before: calc(\n    var(--medskip) + 1pt + var(--lst-framerule) + var(--lst-framesep) - 0.3 *\n      var(--blh)\n  );\n}\n\n.latex-document .lst-code[class*='frame-'] {\n  padding-bottom: calc(0.3 * var(--lh));\n}\n\n/*\n * Frames: listings draws the side rules per line, each over the line's\n * strut box (0.7/0.3 \\baselineskip around the baseline), with framesep\n * and framerule outside \\linewidth; the top and bottom rules close the\n * box framesep beyond the first and last lines. Rules are gradients of\n * exact thickness (borders under 1px round up).\n */\n.latex-document .lst-code[class*='frame-'] > .lst-line::before {\n  --out: calc(var(--lst-framesep) + var(--lst-framerule));\n  content: '';\n  position: absolute;\n  top: calc(0.3 * var(--blh) - var(--b));\n  height: var(--blh);\n  left: calc(-1 * var(--out));\n  right: calc(-1 * var(--out));\n  pointer-events: none;\n}\n\n.latex-document .lst-code.frame-single > .lst-line::before,\n.latex-document .lst-code.frame-leftline > .lst-line::before {\n  background: linear-gradient(currentColor, currentColor) left /\n    var(--lst-framerule) 100% no-repeat;\n}\n\n.latex-document .lst-code.frame-single > .lst-line::before {\n  background:\n    linear-gradient(currentColor, currentColor) left / var(--lst-framerule) 100%\n      no-repeat,\n    linear-gradient(currentColor, currentColor) right / var(--lst-framerule)\n      100% no-repeat;\n}\n\n.latex-document\n  .lst-code:is(.frame-single, .frame-lines, .frame-topline)\n  > .lst-line:first-child::before {\n  top: calc(0.3 * var(--blh) - var(--b) - var(--out));\n  height: calc(var(--blh) + var(--out));\n  border-top: 0 solid;\n  box-shadow: inset 0 var(--lst-framerule) currentColor;\n}\n\n.latex-document\n  .lst-code:is(.frame-single, .frame-lines, .frame-bottomline)\n  > .lst-line:last-child::before {\n  height: calc(var(--blh) + var(--out));\n  box-shadow: inset 0 calc(-1 * var(--lst-framerule)) currentColor;\n}\n\n.latex-document\n  .lst-code:is(.frame-single, .frame-lines)\n  > .lst-line:only-child::before {\n  height: calc(var(--blh) + 2 * var(--out));\n  box-shadow:\n    inset 0 var(--lst-framerule) currentColor,\n    inset 0 calc(-1 * var(--lst-framerule)) currentColor;\n}\n\n/* ------------------------------------------------------------ algorithms */\n\n/*\n * algorithmic (algorithmicx.sty) is a list (ADR 0016): \\itemsep, \\parsep\n * and \\partopsep 0, \\topsep 0.2em, \\labelsep 0.5em, \\labelwidth 1.2em\n * when numbered ([n], n > 0) and 0.5em when not, \\leftmargin =\n * \\labelwidth + \\labelsep; \\algorithmicindent 1.5em per level. Each line\n * is an \\item: its label hangs in the margin; \\hskip\\ALG@tlm indents the\n * text by its depth (only the first line, should it wrap).\n */\n.latex-document .algorithmic {\n  --alg-labelwidth: 0.5em;\n  --before: 0.2em;\n}\n\n.latex-document .algorithmic.numbered {\n  --alg-labelwidth: 1.2em;\n}\n\n.latex-document .algorithmic + * {\n  --prev-after: 0.2em;\n}\n\n.latex-document .alg-line {\n  --alg-leftmargin: calc(var(--alg-labelwidth) + 0.5em);\n  padding-left: var(--alg-leftmargin);\n  text-indent: 0;\n  /* Items set at natural spacing; ragged when it wraps (\\parfillskip). */\n  word-spacing: normal;\n  hyphens: manual;\n}\n\n.latex-document .alg-text {\n  margin-left: calc(var(--alg-depth, 0) * 1.5em);\n}\n\n/*\n * \\alglinenumber: \\footnotesize n:, right-aligned in \\labelwidth, then\n * \\labelsep. A zero-net-width box (line-height 0, so the smaller size\n * never moves the line).\n */\n.latex-document .alg-num {\n  display: inline-flex;\n  justify-content: flex-end;\n  width: var(--alg-labelwidth);\n  margin: 0 0.5em 0 calc(-1 * var(--alg-leftmargin));\n  line-height: 0;\n  vertical-align: baseline;\n  white-space: nowrap;\n}\n\n/*\n * \\Require/\\Ensure: \\item[\\textbf{Require:}], wider than \\labelwidth, so\n * it starts at the line's start and the text follows after \\labelsep.\n */\n.latex-document .alg-label {\n  /* Its TeX width is set inline (src/render/extent.ts textWidth). */\n  display: inline-block;\n  white-space: nowrap;\n  margin: 0 0.5em 0 calc(-1 * var(--alg-leftmargin));\n}\n\n/* \\algorithmiccomment: \\hfill\\(\\triangleright\\) text, flush right. */\n.latex-document .alg-comment {\n  float: right;\n}\n\n/*\n * cmmi10's \\triangleright is a small open triangle: 0.5em wide, from\n * 0.035em to 0.465em (tftopl). Latin Modern Math has none that small: its\n * U+25B7 spans −0.178em to 0.678em, 0.858em wide (U+25B9, unicode-math's\n * \\smalltriangleright, is not in the font). Half size, raised 0.124em and\n * widened to 0.5em matches cmmi's box.\n */\n.latex-document .alg-comment > math:first-child {\n  font-size: 50%;\n  vertical-align: 0.248em;\n  margin-right: 0.142em;\n}\n\n/*\n * The algorithm float (algorithm.sty, float.sty \\fs@ruled):\n *   \\hrule height.8pt \\kern2pt, the caption, \\kern2pt\\hrule\\kern2pt,\n *   the body, \\kern2pt\\hrule.\n * After a rule \\prevdepth is −1000pt, so no interline glue: the caption's\n * and the first line's baselines sit their own height below (--cap-h,\n * --alg-h, from the glyphs; src/render/extent.ts), and each rule sits its\n * line's depth (--cap-d, --alg-d) below. The body is a minipage\n * (\\@setminipage): no \\topsep above its list, \\topsep below it.\n */\n.latex-document .float.algorithm {\n  /* Rules of exact thickness: a border would be rounded to device pixels. */\n  background: linear-gradient(currentColor, currentColor) top / 100%\n    var(--ruled-top) no-repeat;\n  padding-top: calc(var(--ruled-top) + var(--ruled-kern));\n}\n\n/*\n * The caption's baseline sits its height below the kern. Negative skips\n * must set --prev-after too: the margin takes the larger of the two.\n */\n.latex-document .float.algorithm > .alg-caption:first-child {\n  --before: calc(var(--cap-h) - var(--blh));\n  --prev-after: var(--before);\n  display: block;\n  margin-left: 0;\n  margin-right: 0;\n}\n\n/*\n * \\floatc@ruled: {\\bfseries Algorithm n} text: no colon, no extra space;\n * the label in a box of its TeX width.\n */\n.latex-document .alg-caption .caption-label {\n  display: inline-block;\n  white-space: nowrap;\n  margin-right: 0;\n}\n\n.latex-document .float.algorithm > .algorithmic {\n  --before: 0pt;\n  background: linear-gradient(currentColor, currentColor) bottom / 100%\n    var(--hrule) no-repeat;\n  padding-bottom: calc(var(--alg-d) + 0.2em + var(--ruled-kern) + var(--hrule));\n}\n\n/* \\@fs@mid after the caption: \\kern2pt \\hrule \\kern2pt. */\n.latex-document .float.algorithm > .alg-caption + .algorithmic {\n  --before: calc(var(--cap-d) + var(--ruled-kern));\n}\n\n/* [H] with no caption still has it (\\@floatcapt is \\vbox{}, not void). */\n.latex-document .float.algorithm.H.nocaption > .algorithmic {\n  --before: var(--ruled-kern);\n}\n\n.latex-document .float.algorithm > .alg-caption + .algorithmic,\n.latex-document .float.algorithm.H.nocaption > .algorithmic {\n  background:\n    linear-gradient(currentColor, currentColor) top / 100% var(--hrule)\n      no-repeat,\n    linear-gradient(currentColor, currentColor) bottom / 100% var(--hrule)\n      no-repeat;\n  padding-top: calc(var(--hrule) + var(--ruled-kern));\n}\n\n.latex-document .float.algorithm > .algorithmic > .alg-line:first-child {\n  --before: calc(var(--alg-h) - var(--blh));\n  --prev-after: var(--before);\n}\n\n/* ------------------------------------------------------------ elsarticle */\n\n/*\n * elsarticle.cls (ADR 0018), preprint mode. Every skip below is the class's\n * own, checked against fixtures/elsarticle-basic.\n *\n * Title block (\\pprintMaketitle, in a center environment): \\Large title,\n * \\vskip18pt, \\normalsize authors, \\vskip10pt, \\footnotesize\\itshape\n * addresses, \\vskip36pt, \\hrule, \\vskip12pt, the abstract and keyword boxes\n * each followed by \\vskip10pt, \\hrule, \\vskip12pt. A rule leaves no\n * interline glue, and the unboxed abstract and keywords bring none either,\n * so those skips run from the previous line's depth (a descender, 0.194em)\n * to the next line's height (an ascender, 0.694em).\n */\n.latex-document .els-frontmatter {\n  text-align: center;\n  hyphens: manual;\n}\n\n.latex-document .els-title {\n  --bfs: var(--fs-Large);\n  --blh: var(--lh-Large);\n  word-spacing: normal;\n  font-family: 'LM Roman 17', 'LM Roman 12', serif;\n}\n\n.latex-document .els-authors {\n  --before: 18pt;\n  word-spacing: normal;\n}\n\n.latex-document .els-authors .author {\n  display: inline;\n  padding: 0;\n}\n\n.latex-document .els-authors .author + .author {\n  margin-left: 0;\n}\n\n/*\n * \\textsuperscript: math's superscript, in \\sf@size (8pt for 12pt text,\n * 7pt for 10pt), raised by cmsy's sup1 (\\fontdimen13, 0.413 of the size).\n */\n.latex-document .els-frontmatter sup {\n  font-size: calc(var(--sf-ratio, 0.7) * var(--fs));\n  vertical-align: calc(0.4129 * var(--fs));\n  line-height: 0;\n}\n\n.latex-document .els-authors sup {\n  --sf-ratio: calc(var(--fs-scriptsize) / var(--fs));\n}\n\n.latex-document .els-addresses {\n  --fs: var(--fs-footnotesize);\n  --lh: var(--lh-footnotesize);\n  font-style: italic;\n  /* cmti10: the 10pt design, whatever the document size. */\n  font-family: 'LM Roman 10', serif;\n  /*\n   * Unhinted, unsnapped glyph advances: the CI browser otherwise rounds each\n   * advance to a whole pixel, which moves these long centred lines by up to\n   * 1.5pt (measured; with it the pinned image matches the host).\n   */\n  text-rendering: geometricPrecision;\n}\n\n.latex-document .els-addresses > p:first-child {\n  --before: 10pt;\n}\n\n.latex-document .els-addresses > p {\n  text-indent: 0;\n  text-align: center;\n  /* Centred lines keep their natural spaces (no justification shrink). */\n  word-spacing: normal;\n}\n\n.latex-document .els-rule {\n  box-sizing: border-box;\n  height: 0.4pt;\n  margin: calc(10pt + 0.194em) 0 0;\n  border: 0;\n  background: currentColor;\n}\n\n.latex-document .els-addresses + .els-rule {\n  margin-top: calc(36pt + 0.194 * var(--fs-footnotesize));\n}\n\n.latex-document .els-rule + * > .els-abstract-title:first-child,\n.latex-document .els-rule + .els-keywords {\n  --before: calc(12pt + 0.694em - var(--blh));\n}\n\n.latex-document .els-abstract {\n  display: flow-root;\n  text-align: justify;\n}\n\n.latex-document .els-abstract-title {\n  font-weight: bold;\n  text-align: left;\n  text-indent: 0;\n}\n\n/* \"Abstract\" \\par\\medskip, then the text. */\n.latex-document .els-abstract-title + p {\n  --before: var(--medskip);\n}\n\n.latex-document .els-abstract + .els-keywords {\n  --before: calc(10pt + 0.194em + 0.694em - var(--blh));\n}\n\n/* Keywords are \\raggedright. */\n.latex-document .els-keywords {\n  text-align: left;\n  text-indent: 0;\n  word-spacing: normal;\n}\n\n/* The title opens the page: its baseline is \\topskip down, like a heading's. */\n.latex-document > .els-frontmatter:first-child > .els-title:first-child {\n  margin-top: calc(var(--lh) - var(--blh) + var(--b));\n}\n\n/* After the title block: \\hrule\\vskip12pt, then \\section's 18pt replaces\n   the 12pt (\\addvspace), counted from the rule. */\n.latex-document .els-frontmatter + * {\n  --prev-after: 0pt;\n}\n\n.latex-document.elsarticle .els-frontmatter + h2 {\n  --before: calc(18pt + 0.694em - var(--blh));\n}\n\n/*\n * Headings (elsarticle.cls \\section …): the normal size, bold sections and\n * italic subsections, the number followed by a dot and \\hskip 0.5em (in the\n * heading font's quad). Skips 18pt/9pt, 12pt/3pt, 12pt/1pt.\n */\n.latex-document.elsarticle h2,\n.latex-document.elsarticle h3,\n.latex-document.elsarticle h4 {\n  --bfs: var(--fs);\n  --blh: var(--lh);\n  font-family: var(--rm-family), serif;\n}\n\n.latex-document.elsarticle h2 {\n  --before: 18pt;\n}\n\n.latex-document.elsarticle :is(h3, h4) {\n  --before: 12pt;\n  font-weight: normal;\n  font-style: italic;\n}\n\n.latex-document.elsarticle h2 .secnum {\n  margin-right: calc(0.5em * var(--quad-bf));\n}\n\n.latex-document.elsarticle :is(h3, h4) .secnum {\n  margin-right: calc(0.5em * var(--quad-it));\n}\n\n.latex-document.elsarticle h2 + * {\n  --prev-after: 9pt;\n}\n\n.latex-document.elsarticle h3 + * {\n  --prev-after: 3pt;\n}\n\n.latex-document.elsarticle h4 + * {\n  --prev-after: 1pt;\n}\n\n.latex-document .els-email {\n  text-indent: 0;\n}\n", Vi = 24, Hi = class {
	frame;
	page = null;
	geometryStyle = null;
	preprintStyle = null;
	geometry = null;
	title = "document";
	bstStyles = null;
	lstLanguages = null;
	onFigureOpen = null;
	inputs;
	onRendered;
	asked = 0;
	life = new AbortController();
	constructor(e, t, n = () => {}) {
		this.frame = e, this.inputs = t, this.onRendered = n;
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
		n.textContent = Zr(ji), this.geometryStyle = e.createElement("style");
		let r = e.createElement("style");
		r.textContent = Bi, this.preprintStyle = e.createElement("style"), this.preprintStyle.dataset.preprint = "", e.head.replaceChildren(t, n, this.geometryStyle, r, this.preprintStyle), this.page = e.createElement("div"), this.page.className = "latex-page", e.body.replaceChildren(this.page), this.page.addEventListener("dblclick", (e) => {
			let t = e.target.closest("img.graphic")?.getAttribute("alt");
			t && this.onFigureOpen?.(t);
		}), this.frame.contentWindow?.addEventListener("keydown", (e) => {
			Ui(e) && (e.preventDefault(), this.print());
		});
	}
	fitToPane() {
		if (!this.page) return;
		let e = this.page.ownerDocument.documentElement, t = Ni(this.frame.clientWidth, this.page.offsetWidth, Vi);
		e.style.setProperty("--preview-zoom", String(t));
	}
	trackPageHeight() {
		this.page && this.page.ownerDocument.documentElement.style.setProperty("--page-height", `${this.page.offsetHeight}px`);
	}
	async ensureStyles() {
		this.bstStyles ??= await Ii();
	}
	async loadFor(e) {
		await this.ensureStyles(), zi(e) && (this.lstLanguages ??= await Ri());
	}
	render(e) {
		let t = ++this.asked;
		if (!this.page) return;
		let n = this.inputs(), r = e ?? n.source;
		if (!this.bstStyles && /\\bibliography\b/.test(r)) return;
		if (!this.lstLanguages && zi(r)) {
			Ri().then((n) => {
				this.lstLanguages = n, t === this.asked && this.render(e);
			});
			return;
		}
		let i = Dr(r, {
			bibFiles: n.bibFiles,
			bstStyles: this.bstStyles ?? {},
			images: n.images,
			lstLanguages: this.lstLanguages ?? {}
		});
		this.geometry = i.geometry;
		let a = ti(i.geometry) + (i.firstPageFooter ? `\n${ai(i.firstPageFooter, i.geometry)}` : "");
		this.geometryStyle && this.geometryStyle.textContent !== a && (this.geometryStyle.textContent = a, queueMicrotask(() => this.fitToPane())), this.title = i.title || "document", this.page.replaceChildren(Wr(i.tree, this.page.ownerDocument)), this.onRendered(r, i);
	}
	async print(e = {}) {
		let t = this.frame.contentWindow, n = this.frame.contentDocument;
		if (!t || !n) return;
		await this.loadFor(e.source ?? this.inputs().source);
		let r = e.source !== void 0;
		r && this.render(e.source), e.stamp && this.geometry && this.preprintStyle && (this.preprintStyle.textContent = ii(e.stamp, this.geometry)), n.title = e.title ?? this.title, e.stamp && await Promise.all(ni.map((e) => n.fonts.load(e).catch(() => []))), await n.fonts.ready, await Promise.all([...n.images].map((e) => e.decode().catch(() => void 0))), t.focus();
		try {
			t.print();
		} finally {
			this.preprintStyle && (this.preprintStyle.textContent = ""), r && this.render();
		}
	}
};
function Ui(e) {
	return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "p";
}
//#endregion
//#region src/images/svg.ts
var Wi = "http://www.w3.org/2000/svg", Gi = /^(?:\s+|<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>[]*(?:\[[\s\S]*?\]\s*)?>)*/i, Ki = /^<svg((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*\/?>/, qi = {
	"": .75,
	px: .75,
	pt: 1,
	pc: 12,
	in: 72,
	cm: 72 / 2.54,
	mm: 72 / 25.4,
	q: 72 / 101.6
};
function Ji(e) {
	let t = /^\s*\+?(\d*\.?\d+(?:e[+-]?\d+)?)([a-z%]*)\s*$/i.exec(e ?? ""), n = t && qi[t[2].toLowerCase()], r = t && n ? Number(t[1]) * n : 0;
	return r > 0 ? Number(r.toFixed(4)) : void 0;
}
function Yi(e) {
	let t = e.replace(/^\uFEFF/, ""), n = Ki.exec(t.slice(Gi.exec(t)[0].length));
	if (!n) return null;
	let r = /* @__PURE__ */ new Map();
	for (let e of n[1].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) r.set(e[1], e[2] ?? e[3]);
	if (r.get("xmlns") !== Wi) return null;
	let i = Ji(r.get("width")), a = Ji(r.get("height"));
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
//#endregion
//#region src/embed/embed-images.ts
var Xi = class {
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
				let t = new Uint8Array(await i.arrayBuffer()), n = rn(t) ?? Yi(new TextDecoder().decode(t)), r = n?.type === "svg" ? new Blob([t], { type: "image/svg+xml" }) : i;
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
//#endregion
//#region src/images/references.ts
function Zi(e) {
	let t = u(e).root, n = [], r = (e) => {
		for (let t of e) if (t.kind === "command") {
			if (t.name === "includegraphics") {
				let e = [...t.args].reverse().find((e) => !e.optional), r = e ? l(e.children).trim() : "";
				r && !n.includes(r) && n.push(r);
			}
			for (let e of t.args) r(e.children);
		} else if (t.kind === "environment") {
			for (let e of t.args) r(e.children);
			r(t.children);
		} else t.kind === "group" && r(t.children);
	};
	return r(t.children), {
		names: n,
		graphicsPath: f(t).graphicsPath
	};
}
//#endregion
//#region src/references/bib-subset.ts
function Qi(e, t) {
	if (t.includes("*")) return e;
	let { entries: n } = ve(e), r = new Map(n.map((e) => [e.key.toLowerCase(), e])), i = /* @__PURE__ */ new Set(), a = (e) => {
		let t = r.get(e.toLowerCase());
		if (!t || i.has(t)) return;
		i.add(t);
		let n = t.fields.get("crossref");
		n && a(n);
	};
	for (let e of t) a(e);
	let o = "", s = 0;
	for (let t of n) i.has(t) || (o += e.slice(s, t.span.start), s = t.span.end);
	return o += e.slice(s), o.replace(/\n{3,}/g, "\n\n").replace(/\s+$/, (e) => e && o.trim() ? "\n" : "");
}
//#endregion
//#region src/workspace/names.ts
function $i(e, t = ".tex") {
	return `${e.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "article"}${t}`;
}
//#endregion
//#region src/workspace/project.ts
var ea = /^(?!.*(^|\/)\.{1,2}(\/|$))[^\\/][^\\]*$/;
function ta(e) {
	let t = $i(e.name, ""), n = (e) => new TextEncoder().encode(e), r = [{
		path: `${t}/${t}.tex`,
		bytes: n(e.source)
	}], i = [], a = ht(e.source);
	for (let o of new Set(gt(e.source))) {
		let s = e.bibFiles[o];
		s === void 0 || !ea.test(o) ? i.push(o) : r.push({
			path: `${t}/${o}.bib`,
			bytes: n(Qi(s, a))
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
//#endregion
//#region src/embed/project-files.ts
async function na(e, t) {
	let n = {}, r = ta({
		name: "main",
		source: e.source,
		bibFiles: e.bibFiles,
		images: []
	});
	for (let { path: e, bytes: t } of r.files) n[e.slice(r.folder.length + 1)] = new Blob([t]);
	let { names: i, graphicsPath: a } = Zi(e.source), o = /* @__PURE__ */ new Set();
	for (let t of i) {
		let n = tn(t, Object.keys(e.images), a);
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
//#endregion
//#region src/util/zip.ts
var ra = (() => {
	let e = /* @__PURE__ */ new Uint32Array(256);
	for (let t = 0; t < 256; t++) {
		let n = t;
		for (let e = 0; e < 8; e++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
		e[t] = n >>> 0;
	}
	return e;
})();
function ia(e) {
	let t = 4294967295;
	for (let n of e) t = ra[(t ^ n) & 255] ^ t >>> 8;
	return (t ^ 4294967295) >>> 0;
}
//#endregion
//#region src/embed/png.ts
var aa = 300, oa = 8192;
function sa(e) {
	let t = Math.max(e.widthBp, e.heightBp), n = Math.max(1, Math.min(aa, Math.floor(oa * 72 / t))), r = (e) => Math.max(1, Math.round(e * n / 72));
	return {
		width: r(e.widthBp),
		height: r(e.heightBp),
		dpi: n
	};
}
function ca(e, t) {
	let n = /* @__PURE__ */ new Uint8Array(21), r = new DataView(n.buffer), i = Math.round(t / .0254);
	r.setUint32(0, 9), n.set([
		112,
		72,
		89,
		115
	], 4), r.setUint32(8, i), r.setUint32(12, i), n[16] = 1, r.setUint32(17, ia(n.subarray(4, 17)));
	let a = new Uint8Array(e.length + n.length);
	return a.set(e.subarray(0, 33)), a.set(n, 33), a.set(e.subarray(33), 33 + n.length), a;
}
//#endregion
//#region src/embed/svg-to-png.ts
async function la(e) {
	let t = await e.text(), n = URL.createObjectURL(new Blob([t], { type: "image/svg+xml" }));
	try {
		let e = new Image();
		e.src = n, await e.decode();
		let r = Yi(t), { width: i, height: a, dpi: o } = sa({
			widthBp: r?.widthBp ?? e.naturalWidth * .75,
			heightBp: r?.heightBp ?? e.naturalHeight * .75
		}), s = document.createElement("canvas");
		s.width = i, s.height = a;
		let c = s.getContext("2d");
		if (!c) throw Error("this browser gave no canvas");
		c.drawImage(e, 0, 0, i, a);
		let l = await new Promise((e) => s.toBlob(e, "image/png"));
		if (!l) throw Error("the browser could not encode it");
		let u = ca(new Uint8Array(await l.arrayBuffer()), o);
		return new Blob([u], { type: "image/png" });
	} finally {
		URL.revokeObjectURL(n);
	}
}
//#endregion
//#region src/util/debounce.ts
function ua(e, t) {
	let n;
	return (...r) => {
		n !== void 0 && clearTimeout(n), n = setTimeout(() => {
			n = void 0, e(...r);
		}, t);
	};
}
//#endregion
//#region src/embed/upgrade-properties.ts
function da(e, t) {
	let n = e;
	for (let r of t) {
		if (!Object.prototype.hasOwnProperty.call(e, r)) continue;
		let t = n[r];
		delete n[r], n[r] = t;
	}
}
//#endregion
//#region src/components/latex-document/latex-document.html?raw
var fa = "<!--\n  srcdoc gives the preview a doctype, so it (and the printed PDF) is laid out\n  in standards mode; a bare about:blank iframe is in quirks mode.\n-->\n<iframe\n  class=\"frame\"\n  title=\"Document preview\"\n  srcdoc=\"<!doctype html><html lang='en'><head></head><body></body></html>\"\n></iframe>\n", pa = ":host {\n  display: flex;\n}\n\n:host .frame {\n  flex: 1;\n  width: 100%;\n  border: none;\n  background: #e5e7eb;\n}\n", ma = 150, ha = class extends x {
	static tagName = "latex-document";
	preview = null;
	#e = "";
	#t = {};
	#n = {};
	#r = {};
	#i = new Xi();
	#a = Promise.resolve();
	#o = null;
	#s = ua(() => this.preview?.render(), ma);
	constructor() {
		super(fa, pa);
	}
	get source() {
		return this.#e;
	}
	set source(e) {
		e !== this.#e && (this.#e = e, this.#s());
	}
	get bibFiles() {
		return this.#t;
	}
	set bibFiles(e) {
		this.#t = e, this.#s();
	}
	get images() {
		return this.#n;
	}
	set images(e) {
		this.#n = e, this.isConnected && this.#c();
	}
	#c() {
		let e = this.#n;
		this.#a = this.#i.update(e).then((t) => {
			this.#n === e && this.isConnected && (this.#r = t, this.#s());
		}, (e) => console.warn("The images could not be read.", e));
	}
	connectedCallback() {
		let e = this.preview !== null;
		super.connectedCallback(), e && this.#l();
	}
	disconnectedCallback() {
		queueMicrotask(() => {
			this.isConnected || (this.preview?.stop(), this.#r = {}, this.#i.update({}));
		});
	}
	#l() {
		this.#c(), this.#o = this.preview.start();
	}
	init() {
		da(this, [
			"source",
			"bibFiles",
			"images"
		]), this.preview = new Hi(this.querySelector("iframe"), () => ({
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
		})), this.#l();
	}
	async ready() {
		await this.#o;
		let e;
		do
			await (e = this.#a);
		while (e !== this.#a);
		await this.preview?.loadFor(this.#e), this.preview?.render();
	}
	async print(e = {}) {
		await this.ready(), await this.preview?.print(e);
	}
	projectFiles() {
		return na({
			source: this.#e,
			bibFiles: this.#t,
			images: this.#n
		}, la);
	}
};
customElements.get(ha.tagName) || customElements.define(ha.tagName, ha);
//#endregion
//#region src/store/diagnostics-merge.ts
function ga(e, t) {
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
var _a = (e) => typeof e == "object" && !!e;
function va(e) {
	return _a(e) && e.type === "diagnostics" && typeof e.version == "number" && Array.isArray(e.diagnostics);
}
function ya(e) {
	return _a(e) && e.type === "library" && typeof e.version == "number" && Array.isArray(e.entries);
}
//#endregion
//#region src/workers/language-client.ts
var ba = class {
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
		ya(e) ? e.version === this.libraryVersion && (this.index = e.entries) : va(e) && e.version === this.version && this.source !== null && this.onResult(this.source, e.diagnostics);
	}
}, xa = "<div class=\"host\" data-loading=\"true\"></div>\n", Sa = ":host {\n  display: flex;\n  min-height: 0;\n  position: relative;\n}\n\n:host .host {\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  /* Monaco measures its container; keep it a real box. */\n  position: relative;\n  overflow: hidden;\n}\n", Ca = 100, wa = class extends x {
	static tagName = "latex-source-editor";
	editor = null;
	#e = "";
	#t = !1;
	#n = [];
	#r = null;
	#i = null;
	#a = null;
	#o = ua(() => this.#a?.analyze(this.value), Ca);
	#s = null;
	#c = !1;
	constructor() {
		super(xa, Sa);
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
		this.#r = e, this.#p();
	}
	init() {
		da(this, [
			"value",
			"readOnly",
			"figures",
			"renderDiagnostics"
		]), this.#l();
	}
	connectedCallback() {
		super.connectedCallback(), this.#c || this.#l();
	}
	disconnectedCallback() {
		queueMicrotask(() => {
			this.isConnected || this.#u();
		});
	}
	#l() {
		this.#c = !0, this.#f(), this.#s = (this.#s ?? Promise.resolve()).then(() => this.#d());
	}
	#u() {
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
		let { edits: t, caret: n } = h(this.editor.getValue(), this.editor.caret(), e);
		return this.editor.applyEdits(t, n), !0;
	}
	focus() {
		this.editor?.focus();
	}
	async #d() {
		let e = this.querySelector(".host"), { createLatexEditor: t } = await import("./monaco-BZJHylov.js");
		this.#c && !this.editor && (this.editor = t(e, this.#e, (e) => {
			this.#e = e, this.#o(), this.dispatchEvent(new CustomEvent("latex-change", {
				bubbles: !0,
				detail: e
			}));
		}, void 0, { figures: () => this.#n }), this.editor.setReadOnly(this.#t), e.removeAttribute("data-loading"), this.#p());
	}
	#f() {
		if (typeof Worker < "u") try {
			let e = new Worker(new URL(
				/* @vite-ignore */
				new URL("assets/language.worker-CUtLCbG4.js", import.meta.url).href,
				"" + import.meta.url
			), {
				type: "module",
				name: "language"
			}), t = new ba(e, (e, t) => {
				this.#i = {
					source: e,
					diagnostics: t
				}, this.#p();
			});
			e.addEventListener("error", () => {
				t.dispose(), this.#a = null, this.#i = null;
			}), this.#a = t, this.#o();
		} catch {}
	}
	#p() {
		if (!this.editor) return;
		let e = this.editor.getValue(), t = this.#r ?? this.#i;
		if (!t) return;
		let n = ga({
			...t,
			language: this.#r ? this.#i : null
		}, e);
		n && this.editor.setDiagnostics(e, n);
	}
};
customElements.get(wa.tagName) || customElements.define(wa.tagName, wa);
//#endregion
//#region src/components/latex-workbench/latex-workbench.html?raw
var Ta = "<latex-source-editor></latex-source-editor>\n<latex-document></latex-document>\n", Ea = ":host {\n  display: grid;\n  grid-template: minmax(0, 1fr) / minmax(0, 1fr) minmax(0, 1fr);\n  min-height: 0;\n  container-type: size;\n}\n\n/* A narrow host pane: the preview goes under the editor. */\n@container (max-width: 640px) {\n  :host > latex-source-editor {\n    grid-area: 1 / 1 / 2 / 3;\n    height: 50cqh;\n  }\n\n  :host > latex-document {\n    grid-area: 1 / 1 / 2 / 3;\n    margin-top: 50cqh;\n    height: 50cqh;\n  }\n}\n", $ = class extends x {
	static tagName = "latex-workbench";
	editor = null;
	preview = null;
	#e = "";
	#t = !1;
	#n = [];
	#r = {};
	#i = {};
	constructor() {
		super(Ta, Ea);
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
	init() {
		da(this, [
			"value",
			"readOnly",
			"figures",
			"bibFiles",
			"images"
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
		}), t.bibFiles = this.#r, t.images = this.#i, t.source = this.#e, e.figures = this.#n, e.readOnly = this.#t, e.value = this.#e;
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
customElements.get($.tagName) || customElements.define($.tagName, $);
//#endregion
//#region src/embed/version.ts
var Da = "1.0.0";
//#endregion
export { Da as API_VERSION, ha as LatexDocumentComponent, wa as LatexSourceEditorComponent, $ as LatexWorkbenchComponent };
