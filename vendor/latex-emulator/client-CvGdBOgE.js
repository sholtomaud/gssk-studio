// src/embed/frame-protocol.ts
var e = (e) => typeof e == "object" && !!e, t = (t) => e(t) && typeof t.latexEmulator == "string" ? t.latexEmulator : null, n = [
	"getOutline",
	"getNode",
	"check",
	"proposeEdit",
	"applyEdit",
	"addReference",
	"getSource",
	"setSource",
	"whenLoaded",
	"insert",
	"insertFigure",
	"print",
	"projectFiles",
	"getDiagnostics",
	"getSuggestions",
	"acceptSuggestion",
	"rejectSuggestion"
], r = [
	"latex-change",
	"latex-rendered",
	"latex-zoom",
	"latex-figure-open",
	"latex-diagnostics",
	"latex-suggestions",
	"latex-reference"
], i = [
	"value",
	"readOnly",
	"figures",
	"bibFiles",
	"images",
	"zoom"
], a = "1.2.0", o = 3e4, s = (e, t) => Object.assign(Error(t), {
	name: "LatexCommandError",
	code: e
}), c = class extends EventTarget {
	port = null;
	waiting = /* @__PURE__ */ new Map();
	lastId = 0;
	call(e, t) {
		return new Promise((n, r) => {
			if (!this.port) return r(s("unavailable", "The connection is closed."));
			let i = {
				id: ++this.lastId,
				method: e,
				args: t
			};
			try {
				this.port.postMessage(i);
			} catch (e) {
				return r(s("invalid-arguments", e.message));
			}
			this.waiting.set(i.id, {
				resolve: n,
				reject: r
			});
		});
	}
	hear(e) {
		if ("event" in e) {
			this.dispatchEvent(new CustomEvent(e.event, { detail: e.detail }));
			return;
		}
		if ("ready" in e) return;
		let t = this.waiting.get(e.id);
		this.waiting.delete(e.id), e.ok ? t?.resolve(e.value) : t?.reject(s(e.code, e.message));
	}
	drop(e) {
		this.port?.close(), this.port = null;
		for (let t of this.waiting.values()) t.reject(s("unavailable", e));
		this.waiting.clear();
	}
};
for (let e of ["set", ...n]) Object.defineProperty(c.prototype, e, { value(...t) {
	return this.call(e, t);
} });
var l = (e) => String(e).split(".")[0];
function u(e, n, { win: r = window, timeoutMs: i = o } = {}) {
	let s = new c(), u = new AbortController(), { signal: d } = u, f = !1;
	return new Promise((o, c) => {
		let p = (e) => {
			clearTimeout(m), u.abort(), s.drop(e), c(Error(e));
		}, m = setTimeout(() => p(`No workbench answered at ${n}. Does the iframe's page call serveFrame, and is that its origin?`), i), h = () => {
			let t = f;
			s.drop("The iframe loaded again.");
			let { port1: r, port2: i } = new MessageChannel();
			r.onmessage = ({ data: e }) => {
				"ready" in e ? (clearTimeout(m), f = !0, t && s.dispatchEvent(new CustomEvent("latex-reloaded")), o(s)) : s.hear(e);
			}, s.port = r, e.contentWindow.postMessage({ latexEmulator: "connect" }, n, [i]);
		}, g = "";
		r.addEventListener("message", (i) => {
			if (i.source !== e.contentWindow || i.origin !== n) return;
			let o = t(i.data);
			if (o === "refused" && p(`The iframe's page refuses this one: add ${r.origin} to its hosts.`), o !== "frame") return;
			let { version: s, instance: c } = i.data;
			if (l(s) !== l("1.2.0")) return p(`The iframe has version ${s} of the interface; this page has ${a}.`);
			c !== g && (g = c, h());
		}, { signal: d }), Object.assign(s, { close: () => p("The connection was closed.") }), e.contentWindow?.postMessage({ latexEmulator: "hello" }, "*");
	});
}
export { i as a, n as i, a as n, t as o, r, e as s, u as t };
