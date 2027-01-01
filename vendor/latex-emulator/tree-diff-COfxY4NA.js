import { f as e, o as t, r as n, s as r, t as i } from "./diff-Cd0s5aiv.js";
// src/revision/tree-diff.ts
var a = new Set("bf it sl sc tt rm sf up md normalfont size-tiny size-scriptsize size-footnotesize size-small size-normalsize size-large size-Large size-LARGE size-huge size-Huge".split(" ")), o = new Set("secnum eqno footnote-mark item-label caption-label toc-num lst-num alg-num".split(" ")), s = /* @__PURE__ */ new Set([
	"math-display",
	"lst-line",
	"alg-line"
]), c = /* @__PURE__ */ new Set([
	"noindent",
	"vmode",
	"runin"
]), l = /* @__PURE__ */ new Set([
	"span",
	"em",
	"u",
	"sup",
	"br",
	"img",
	"math",
	"code"
]), u = .3, d = (e) => (e.attrs.class ?? "").split(" ").filter((e) => e && !c.has(e)), f = (e) => [e.tag, ...d(e)].join("."), p = (t) => e(t) === null, m = (e) => e.tag === "em" || e.tag === "u" || e.tag === "span" && d(e).length > 0 && d(e).every((e) => a.has(e)), h = " ", g = (e) => e === h, _ = /[\p{L}\p{N}]+|\s+|./gsu, v = class {
	source;
	keys = /* @__PURE__ */ new Map();
	constructor(e) {
		this.source = e;
	}
	latex({ start: e, end: t }) {
		return this.source.slice(e, t).replace(/\\label\s*\{[^}]*\}/g, "").replace(/\s+/g, " ").trim();
	}
	key(e) {
		if (!p(e)) return this.words(e).map((e) => e.key).join("");
		let n = this.keys.get(e);
		if (n === void 0) {
			let r = e.range ? this.latex(e.range) : d(e).some((e) => o.has(e)) && !t(e) ? "" : e.children.map((e) => this.key(e)).join("");
			n = `<${f(e)} ${e.attrs.alt ?? ""}>${r}</>`, this.keys.set(e, n);
		}
		return n;
	}
	words(t) {
		let n = e(t), r = [], i = (e, t) => {
			for (let [i] of n.slice(e, t).matchAll(_)) r.push({
				key: /^\s+$/.test(i) ? h : i,
				text: i
			});
		}, a = 0;
		for (let e of (typeof t == "string" ? void 0 : t.runs) ?? []) e.end - e.start !== e.length && this.source[e.start] === "\\" && (i(a, e.at), a = e.at + e.length, r.push({
			key: this.latex(e),
			text: n.slice(e.at, a)
		}));
		return i(a, n.length), r;
	}
	atoms(e, t = []) {
		let n = t.map(f).join("/");
		return e.flatMap((e) => p(e) ? m(e) ? this.atoms(e.children, [...t, e]) : [{
			key: `${n}|${this.key(e)}`,
			node: e,
			path: t
		}] : this.words(e).map(({ key: e, text: r }) => ({
			key: g(e) ? e : `${n}|${e}`,
			node: r,
			path: t
		})));
	}
}, y = (e, t) => ({
	...e,
	attrs: {
		...e.attrs,
		class: e.attrs.class ? `${e.attrs.class} ${t}` : t
	}
});
function b(e, t = 0) {
	let n = [];
	for (let i = 0; i < e.length;) {
		let a = e[i].path[t], o = i + 1;
		if (a) {
			for (; o < e.length && e[o].path[t] === a;) o++;
			n.push({
				...a,
				children: b(e.slice(i, o), t + 1)
			});
		} else {
			let { node: t } = e[i], a = n.at(-1);
			typeof t == "string" && typeof a == "string" ? n[n.length - 1] = r(a, t) : n.push(t);
		}
		i = o;
	}
	return n;
}
var x = class {
	a;
	b;
	constructor(e, t) {
		this.a = new v(e), this.b = new v(t);
	}
	inline(e, t) {
		let r = this.a.atoms(e), a = this.b.atoms(t), [o, s] = [r.map((e) => e.key), a.map((e) => e.key)], c = i(o, s, g);
		(!c || n(o, s, c, g)) && (c = [{
			a: [0, r.length],
			b: [0, a.length]
		}]);
		let l = [], u = (e, t) => {
			if (!e.length) return;
			let n = b(e);
			l.push(...t ? [{
				tag: "span",
				attrs: { class: t },
				children: n
			}] : n);
		}, d = 0;
		for (let e of c) u(a.slice(d, e.b[0])), u(r.slice(...e.a), "rev-del"), u(a.slice(...e.b), "rev-ins"), d = e.b[1];
		return u(a.slice(d)), l;
	}
	alike(e, t) {
		let n = (e, t) => p(t) && !t.range && !s.has(d(t)[0]) ? t.children.flatMap((t) => p(t) ? n(e, t) : e.words(t).map((e) => e.key)) : [e.key(t)], r = n(this.a, e).filter((e) => !g(e)), i = n(this.b, t).filter((e) => !g(e)), a = /* @__PURE__ */ new Map();
		for (let e of r) a.set(e, (a.get(e) ?? 0) + 1);
		let o = 0;
		for (let e of i) {
			let t = a.get(e) ?? 0;
			t && o++, a.set(e, t - 1);
		}
		return r.length + i.length ? 2 * o / (r.length + i.length) : 1;
	}
	comparable(e, t) {
		return e.tag !== t.tag || d(e)[0] !== d(t)[0] || e.range || t.range || s.has(d(e)[0]) || e.tag === "tr" && e.children.length !== t.children.length ? !1 : this.alike(e, t) >= u;
	}
	blocks(e, t) {
		let n = (e, t) => t.map((t) => e.key(t)), r = i(n(this.a, e), n(this.b, t)) ?? [{
			a: [0, e.length],
			b: [0, t.length]
		}], a = [], o = 0;
		for (let n of r) {
			a.push(...t.slice(o, n.b[0]));
			let r = n.a[0], i = [];
			for (let o of t.slice(...n.b)) {
				let t = e.findIndex((e, t) => t >= r && t < n.a[1] && this.comparable(e, o));
				t < 0 ? i.push(y(o, "rev-ins")) : (a.push(...e.slice(r, t).map((e) => y(e, "rev-del")), ...i.splice(0), this.element(e[t], o)), r = t + 1);
			}
			a.push(...e.slice(r, n.a[1]).map((e) => y(e, "rev-del")), ...i), o = n.b[1];
		}
		return a.push(...t.slice(o)), a;
	}
	element(e, t) {
		if (this.a.key(e) === this.b.key(t)) return t;
		if ([...e.children, ...t.children].some((e) => !p(e) || l.has(e.tag)) || !t.children.length || !e.children.length) return {
			...t,
			children: this.inline(e.children, t.children)
		};
		let [n, r] = [e.children, t.children];
		return {
			...t,
			children: t.tag === "tr" ? r.map((e, t) => this.element(n[t], e)) : this.blocks(n, r)
		};
	}
};
function S(e, t) {
	let n = new x(e.source, t.source);
	return {
		...t.tree,
		children: n.blocks(e.tree.children, t.tree.children)
	};
}
export { S as diffTrees };
