// src/render/typeset-text.ts
var e = [
	[/---/g, "—"],
	[/--/g, "–"],
	[/``/g, "“"],
	[/''/g, "”"],
	[/`/g, "‘"],
	[/'/g, "’"]
], t = [[/\?‘/g, "¿"], [/!‘/g, "¡"]];
function n(n, r = {}) {
	if (r.typewriter) return n;
	let i = n;
	for (let [t, n] of e) i = i.replace(t, n);
	for (let [e, n] of t) i = i.replace(e, n);
	return i;
}
var r = {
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
}, i = {
	"'": "´",
	"`": "`",
	"^": "^",
	"\"": "¨",
	"~": "~",
	"=": "¯"
};
function a(e, t) {
	let n = r[e];
	if (!n) return t;
	if (!t) return i[e] ?? n;
	let a = t.replace(/^ı/, "i").replace(/^ȷ/, "j"), [o, ...s] = Array.from(a);
	return (o + n).normalize("NFC") + s.join("");
}
var o = [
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
function s(e) {
	return `${o[e.getMonth()]} ${e.getDate()}, ${e.getFullYear()}`;
}
// src/render/sources.ts
var c = "#text", l = (e, t) => ({
	tag: c,
	attrs: {},
	children: [e],
	runs: t
}), u = (e) => e.end - e.start === e.length, d = (e) => typeof e == "string" ? e : e.tag === "#text" ? e.children[0] : null, f = (e) => typeof e == "string" ? [] : e.runs ?? [];
function p(e, t) {
	let [n, r] = [d(e), d(t)];
	return typeof e == "string" && typeof t == "string" ? n + r : l(n + r, [...f(e), ...f(t).map((e) => ({
		...e,
		at: e.at + n.length
	}))]);
}
function m(e, t, n) {
	let r = [];
	for (let i of e) {
		let e = Math.max(i.at, t), a = Math.min(i.at + i.length, n);
		e >= a || r.push({
			at: e - t,
			length: a - e,
			...u(i) ? {
				start: i.start + e - i.at,
				end: i.start + a - i.at
			} : {
				start: i.start,
				end: i.end
			}
		});
	}
	return r;
}
function h(e, t, n) {
	let r = d(e), i = r.replace(t, n);
	if (i === r) return e;
	if (typeof e == "string") return i;
	let a = "", o = (t, n) => l(r.slice(t, n), m(f(e), t, n)), s = 0;
	for (let i of r.matchAll(new RegExp(t.source, "g"))) {
		if (a = p(a, o(s, i.index)), s = i.index + i[0].length, !n) continue;
		let t = m(f(e), i.index, s);
		a = p(a, l(n, t.length ? [{
			at: 0,
			length: n.length,
			start: Math.min(...t.map((e) => e.start)),
			end: Math.max(...t.map((e) => e.end))
		}] : []));
	}
	return p(a, o(s, r.length));
}
function g(e, t, r = {}) {
	let i = [], a = "";
	for (let [o] of e.matchAll(/[-`'?!]+|[^-`'?!]+/g)) {
		let e = n(o, r), s = i.at(-1), c = s?.end ?? t;
		s && u(s) && e.length === o.length ? (s.length += e.length, s.end += o.length) : i.push({
			at: a.length,
			length: e.length,
			start: c,
			end: c + o.length
		}), a += e;
	}
	return {
		text: a,
		runs: i
	};
}
function _(e) {
	return typeof e == "string" ? !1 : !!e.range || !!e.runs?.length || e.children.some(_);
}
function v(e, t) {
	return t.end <= t.start ? e : e.map((e) => {
		let n = d(e);
		if (n !== null) return !n || _(e) ? e : l(n, [{
			at: 0,
			length: n.length,
			...t
		}]);
		let r = e;
		return r.tag === "br" || _(r) ? r : {
			...r,
			range: {
				start: t.start,
				end: t.end
			}
		};
	});
}
function y(e, t, n) {
	let r = [];
	for (let i of e) {
		let e = Math.max(t, i.start), a = Math.min(n, i.end);
		if (e >= a) continue;
		let o = u(i) ? i.at + e - i.start : i.at, s = u(i) ? i.at + a - i.start : i.at + i.length, c = r.at(-1);
		c && c[1] === o ? c[1] = s : r.push([o, s]);
	}
	return r;
}
function b(e, t) {
	let n = null;
	for (let r of e) {
		if (t < r.at) break;
		if (t < r.at + r.length) return u(r) ? r.start + t - r.at : r.start;
		n = r.end;
	}
	return n ?? e[0]?.start ?? null;
}
function x(e, t) {
	let n = null, r = (e) => e.start <= t && t <= e.end ? [0, e.end - e.start] : e.end < t ? [1, t - e.end] : [2, e.start - t], i = [3, 0];
	return e.forEach((e, t) => {
		let a = r(e);
		(a[0] < i[0] || a[0] === i[0] && a[1] < i[1]) && (n = t, i = a);
	}), n;
}
// src/changes/diff.ts
var S = /\\[a-zA-Z]+|[\p{L}\p{N}]+|\s+|./gsu, C = 4e6, w = .3, T = (e) => /^\s+$/.test(e);
function E(e, t, n = () => !1) {
	let r = 0;
	for (; r < e.length && r < t.length && e[r] === t[r];) r++;
	let i = 0;
	for (; i < e.length - r && i < t.length - r && e[e.length - 1 - i] === t[t.length - 1 - i];) i++;
	let a = e.slice(r, e.length - i), o = t.slice(r, t.length - i);
	if (!a.length && !o.length) return [];
	if (!a.length || !o.length) return [{
		a: [r, r + a.length],
		b: [r, r + o.length]
	}];
	if (a.length * o.length > C) return null;
	let s = o.length + 1, c = new Uint32Array((a.length + 1) * s);
	for (let e = a.length - 1; e >= 0; e--) for (let t = o.length - 1; t >= 0; t--) c[e * s + t] = a[e] === o[t] ? c[(e + 1) * s + t + 1] + 1 : Math.max(c[(e + 1) * s + t], c[e * s + t + 1]);
	let l = [], [u, d] = [0, 0];
	for (; u < a.length || d < o.length;) {
		if (u < a.length && d < o.length && a[u] === o[d]) {
			u++, d++;
			continue;
		}
		let e = l.at(-1), t = e ? u + r - e.a[1] : 0, i;
		e && (t === 0 || t === 1 && n(a[u - 1])) ? i = e : (i = {
			a: [r + u, r + u],
			b: [r + d, r + d]
		}, l.push(i)), d >= o.length || u < a.length && c[(u + 1) * s + d] >= c[u * s + d + 1] ? u++ : d++, i.a[1] = r + u, i.b[1] = r + d;
	}
	return l;
}
function D(e, t, n, r) {
	let i = (e) => e.filter((e) => !r(e)).length, a = n.reduce((t, n) => t + i(e.slice(...n.a)), 0), o = Math.max(i(e), i(t));
	return n.length > 1 && i(e) - a < w * o;
}
function O(e, t) {
	if (e === t) return [];
	let n = e.match(S) ?? [], r = t.match(S) ?? [], i = E(n, r, T);
	(!i || D(n, r, i, T)) && (i = [k(n, r)]);
	let a = [0];
	for (let e of n) a.push(a.at(-1) + e.length);
	return i.map((e) => ({
		start: a[e.a[0]],
		end: a[e.a[1]],
		text: r.slice(...e.b).join("")
	}));
}
function k(e, t) {
	let n = 0;
	for (; n < e.length && n < t.length && e[n] === t[n];) n++;
	let r = 0;
	for (; r < Math.min(e.length, t.length) - n && e[e.length - 1 - r] === t[t.length - 1 - r];) r++;
	return {
		a: [n, e.length - r],
		b: [n, t.length - r]
	};
}
export { n as _, v as a, l as c, x as d, d as f, s as g, a as h, c as i, h as l, g as m, O as n, _ as o, y as p, D as r, p as s, E as t, b as u };
