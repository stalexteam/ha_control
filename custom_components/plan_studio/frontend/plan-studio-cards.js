/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ae = globalThis, Cn = ae.ShadowRoot && (ae.ShadyCSS === void 0 || ae.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Pn = Symbol(), oi = /* @__PURE__ */ new WeakMap();
let xs = class {
  constructor(t, e, i) {
    if (this._$cssResult$ = !0, i !== Pn) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (Cn && t === void 0) {
      const i = e !== void 0 && e.length === 1;
      i && (t = oi.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && oi.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const _o = (n) => new xs(typeof n == "string" ? n : n + "", void 0, Pn), et = (n, ...t) => {
  const e = n.length === 1 ? n[0] : t.reduce((i, s, o) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + n[o + 1], n[0]);
  return new xs(e, n, Pn);
}, Ao = (n, t) => {
  if (Cn) n.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const i = document.createElement("style"), s = ae.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = e.cssText, n.appendChild(i);
  }
}, ri = Cn ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const i of t.cssRules) e += i.cssText;
  return _o(e);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: So, defineProperty: Eo, getOwnPropertyDescriptor: Mo, getOwnPropertyNames: Lo, getOwnPropertySymbols: Oo, getPrototypeOf: Co } = Object, at = globalThis, ai = at.trustedTypes, Po = ai ? ai.emptyScript : "", He = at.reactiveElementPolyfillSupport, Dt = (n, t) => n, cn = { toAttribute(n, t) {
  switch (t) {
    case Boolean:
      n = n ? Po : null;
      break;
    case Object:
    case Array:
      n = n == null ? n : JSON.stringify(n);
  }
  return n;
}, fromAttribute(n, t) {
  let e = n;
  switch (t) {
    case Boolean:
      e = n !== null;
      break;
    case Number:
      e = n === null ? null : Number(n);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(n);
      } catch {
        e = null;
      }
  }
  return e;
} }, ks = (n, t) => !So(n, t), li = { attribute: !0, type: String, converter: cn, reflect: !1, useDefault: !1, hasChanged: ks };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), at.litPropertyMetadata ?? (at.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let kt = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = li) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(t, i, e);
      s !== void 0 && Eo(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, e, i) {
    const { get: s, set: o } = Mo(this.prototype, t) ?? { get() {
      return this[e];
    }, set(r) {
      this[e] = r;
    } };
    return { get: s, set(r) {
      const a = s == null ? void 0 : s.call(this);
      o == null || o.call(this, r), this.requestUpdate(t, a, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? li;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Dt("elementProperties"))) return;
    const t = Co(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Dt("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Dt("properties"))) {
      const e = this.properties, i = [...Lo(e), ...Oo(e)];
      for (const s of i) this.createProperty(s, e[s]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [i, s] of e) this.elementProperties.set(i, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, i] of this.elementProperties) {
      const s = this._$Eu(e, i);
      s !== void 0 && this._$Eh.set(s, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const i = new Set(t.flat(1 / 0).reverse());
      for (const s of i) e.unshift(ri(s));
    } else t !== void 0 && e.push(ri(t));
    return e;
  }
  static _$Eu(t, e) {
    const i = e.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var t;
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (t = this.constructor.l) == null || t.forEach((e) => e(this));
  }
  addController(t) {
    var e;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t), this.renderRoot !== void 0 && this.isConnected && ((e = t.hostConnected) == null || e.call(t));
  }
  removeController(t) {
    var e;
    (e = this._$EO) == null || e.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), e = this.constructor.elementProperties;
    for (const i of e.keys()) this.hasOwnProperty(i) && (t.set(i, this[i]), delete this[i]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Ao(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    var t;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (t = this._$EO) == null || t.forEach((e) => {
      var i;
      return (i = e.hostConnected) == null ? void 0 : i.call(e);
    });
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var i;
      return (i = e.hostDisconnected) == null ? void 0 : i.call(e);
    });
  }
  attributeChangedCallback(t, e, i) {
    this._$AK(t, i);
  }
  _$ET(t, e) {
    var o;
    const i = this.constructor.elementProperties.get(t), s = this.constructor._$Eu(t, i);
    if (s !== void 0 && i.reflect === !0) {
      const r = (((o = i.converter) == null ? void 0 : o.toAttribute) !== void 0 ? i.converter : cn).toAttribute(e, i.type);
      this._$Em = t, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, r;
    const i = this.constructor, s = i._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const a = i.getPropertyOptions(s), l = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((o = a.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? a.converter : cn;
      this._$Em = s;
      const u = l.fromAttribute(e, a.type);
      this[s] = u ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(t, e, i, s = !1, o) {
    var r;
    if (t !== void 0) {
      const a = this.constructor;
      if (s === !1 && (o = this[t]), i ?? (i = a.getPropertyOptions(t)), !((i.hasChanged ?? ks)(o, e) || i.useDefault && i.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(a._$Eu(t, i)))) return;
      this.C(t, e, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: i, reflect: s, wrapped: o }, r) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, r ?? e ?? this[t]), o !== !0 || r !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (e = void 0), this._$AL.set(t, e)), s === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (e) {
      Promise.reject(e);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [o, r] of this._$Ep) this[o] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [o, r] of s) {
        const { wrapped: a } = r, l = this[o];
        a !== !0 || this._$AL.has(o) || l === void 0 || this.C(o, void 0, r, l);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (i = this._$EO) == null || i.forEach((s) => {
        var o;
        return (o = s.hostUpdate) == null ? void 0 : o.call(s);
      }), this.update(e)) : this._$EM();
    } catch (s) {
      throw t = !1, this._$EM(), s;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((i) => {
      var s;
      return (s = i.hostUpdated) == null ? void 0 : s.call(i);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((e) => this._$ET(e, this[e]))), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
kt.elementStyles = [], kt.shadowRootOptions = { mode: "open" }, kt[Dt("elementProperties")] = /* @__PURE__ */ new Map(), kt[Dt("finalized")] = /* @__PURE__ */ new Map(), He == null || He({ ReactiveElement: kt }), (at.reactiveElementVersions ?? (at.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Bt = globalThis, ci = (n) => n, he = Bt.trustedTypes, ui = he ? he.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, _s = "$lit$", st = `lit$${Math.random().toFixed(9).slice(2)}$`, As = "?" + st, Io = `<${As}>`, yt = document, Vt = () => yt.createComment(""), Wt = (n) => n === null || typeof n != "object" && typeof n != "function", In = Array.isArray, No = (n) => In(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", Ue = `[ 	
\f\r]`, Nt = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, di = /-->/g, hi = />/g, ht = RegExp(`>|${Ue}(?:([^\\s"'>=/]+)(${Ue}*=${Ue}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), fi = /'/g, pi = /"/g, Ss = /^(?:script|style|textarea|title)$/i, Es = (n) => (t, ...e) => ({ _$litType$: n, strings: t, values: e }), L = Es(1), y = Es(2), G = Symbol.for("lit-noChange"), w = Symbol.for("lit-nothing"), gi = /* @__PURE__ */ new WeakMap(), pt = yt.createTreeWalker(yt, 129);
function Ms(n, t) {
  if (!In(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ui !== void 0 ? ui.createHTML(t) : t;
}
const To = (n, t) => {
  const e = n.length - 1, i = [];
  let s, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = Nt;
  for (let a = 0; a < e; a++) {
    const l = n[a];
    let u, d, c = -1, f = 0;
    for (; f < l.length && (r.lastIndex = f, d = r.exec(l), d !== null); ) f = r.lastIndex, r === Nt ? d[1] === "!--" ? r = di : d[1] !== void 0 ? r = hi : d[2] !== void 0 ? (Ss.test(d[2]) && (s = RegExp("</" + d[2], "g")), r = ht) : d[3] !== void 0 && (r = ht) : r === ht ? d[0] === ">" ? (r = s ?? Nt, c = -1) : d[1] === void 0 ? c = -2 : (c = r.lastIndex - d[2].length, u = d[1], r = d[3] === void 0 ? ht : d[3] === '"' ? pi : fi) : r === pi || r === fi ? r = ht : r === di || r === hi ? r = Nt : (r = ht, s = void 0);
    const h = r === ht && n[a + 1].startsWith("/>") ? " " : "";
    o += r === Nt ? l + Io : c >= 0 ? (i.push(u), l.slice(0, c) + _s + l.slice(c) + st + h) : l + st + (c === -2 ? a : h);
  }
  return [Ms(n, o + (n[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class jt {
  constructor({ strings: t, _$litType$: e }, i) {
    let s;
    this.parts = [];
    let o = 0, r = 0;
    const a = t.length - 1, l = this.parts, [u, d] = To(t, e);
    if (this.el = jt.createElement(u, i), pt.currentNode = this.el.content, e === 2 || e === 3) {
      const c = this.el.content.firstChild;
      c.replaceWith(...c.childNodes);
    }
    for (; (s = pt.nextNode()) !== null && l.length < a; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const c of s.getAttributeNames()) if (c.endsWith(_s)) {
          const f = d[r++], h = s.getAttribute(c).split(st), p = /([.?@])?(.*)/.exec(f);
          l.push({ type: 1, index: o, name: p[2], strings: h, ctor: p[1] === "." ? Ro : p[1] === "?" ? zo : p[1] === "@" ? Do : Se }), s.removeAttribute(c);
        } else c.startsWith(st) && (l.push({ type: 6, index: o }), s.removeAttribute(c));
        if (Ss.test(s.tagName)) {
          const c = s.textContent.split(st), f = c.length - 1;
          if (f > 0) {
            s.textContent = he ? he.emptyScript : "";
            for (let h = 0; h < f; h++) s.append(c[h], Vt()), pt.nextNode(), l.push({ type: 2, index: ++o });
            s.append(c[f], Vt());
          }
        }
      } else if (s.nodeType === 8) if (s.data === As) l.push({ type: 2, index: o });
      else {
        let c = -1;
        for (; (c = s.data.indexOf(st, c + 1)) !== -1; ) l.push({ type: 7, index: o }), c += st.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const i = yt.createElement("template");
    return i.innerHTML = t, i;
  }
}
function Et(n, t, e = n, i) {
  var r, a;
  if (t === G) return t;
  let s = i !== void 0 ? (r = e._$Co) == null ? void 0 : r[i] : e._$Cl;
  const o = Wt(t) ? void 0 : t._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((a = s == null ? void 0 : s._$AO) == null || a.call(s, !1), o === void 0 ? s = void 0 : (s = new o(n), s._$AT(n, e, i)), i !== void 0 ? (e._$Co ?? (e._$Co = []))[i] = s : e._$Cl = s), s !== void 0 && (t = Et(n, s._$AS(n, t.values), s, i)), t;
}
class Fo {
  constructor(t, e) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = e;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: e }, parts: i } = this._$AD, s = ((t == null ? void 0 : t.creationScope) ?? yt).importNode(e, !0);
    pt.currentNode = s;
    let o = pt.nextNode(), r = 0, a = 0, l = i[0];
    for (; l !== void 0; ) {
      if (r === l.index) {
        let u;
        l.type === 2 ? u = new Ae(o, o.nextSibling, this, t) : l.type === 1 ? u = new l.ctor(o, l.name, l.strings, this, t) : l.type === 6 && (u = new Bo(o, this, t)), this._$AV.push(u), l = i[++a];
      }
      r !== (l == null ? void 0 : l.index) && (o = pt.nextNode(), r++);
    }
    return pt.currentNode = yt, s;
  }
  p(t) {
    let e = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(t, i, e), e += i.strings.length - 2) : i._$AI(t[e])), e++;
  }
}
let Ae = class Ls {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, i, s) {
    this.type = 2, this._$AH = w, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = i, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const e = this._$AM;
    return e !== void 0 && (t == null ? void 0 : t.nodeType) === 11 && (t = e.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, e = this) {
    t = Et(this, t, e), Wt(t) ? t === w || t == null || t === "" ? (this._$AH !== w && this._$AR(), this._$AH = w) : t !== this._$AH && t !== G && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : No(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== w && Wt(this._$AH) ? this._$AA.nextSibling.data = t : this.T(yt.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: i } = t, s = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = jt.createElement(Ms(i.h, i.h[0]), this.options)), i);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(e);
    else {
      const r = new Fo(s, this), a = r.u(this.options);
      r.p(e), this.T(a), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = gi.get(t.strings);
    return e === void 0 && gi.set(t.strings, e = new jt(t)), e;
  }
  k(t) {
    In(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let i, s = 0;
    for (const o of t) s === e.length ? e.push(i = new Ls(this.O(Vt()), this.O(Vt()), this, this.options)) : i = e[s], i._$AI(o), s++;
    s < e.length && (this._$AR(i && i._$AB.nextSibling, s), e.length = s);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, e); t !== this._$AB; ) {
      const s = ci(t).nextSibling;
      ci(t).remove(), t = s;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
};
class Se {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, i, s, o) {
    this.type = 1, this._$AH = w, this._$AN = void 0, this.element = t, this.name = e, this._$AM = s, this.options = o, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = w;
  }
  _$AI(t, e = this, i, s) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) t = Et(this, t, e, 0), r = !Wt(t) || t !== this._$AH && t !== G, r && (this._$AH = t);
    else {
      const a = t;
      let l, u;
      for (t = o[0], l = 0; l < o.length - 1; l++) u = Et(this, a[i + l], e, l), u === G && (u = this._$AH[l]), r || (r = !Wt(u) || u !== this._$AH[l]), u === w ? t = w : t !== w && (t += (u ?? "") + o[l + 1]), this._$AH[l] = u;
    }
    r && !s && this.j(t);
  }
  j(t) {
    t === w ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Ro extends Se {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === w ? void 0 : t;
  }
}
class zo extends Se {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== w);
  }
}
let Do = class extends Se {
  constructor(t, e, i, s, o) {
    super(t, e, i, s, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = Et(this, t, e, 0) ?? w) === G) return;
    const i = this._$AH, s = t === w && i !== w || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, o = t !== w && (i === w || s);
    s && this.element.removeEventListener(this.name, this, i), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
};
class Bo {
  constructor(t, e, i) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    Et(this, t);
  }
}
const Ho = { I: Ae }, Ve = Bt.litHtmlPolyfillSupport;
Ve == null || Ve(jt, Ae), (Bt.litHtmlVersions ?? (Bt.litHtmlVersions = [])).push("3.3.3");
const Uo = (n, t, e) => {
  const i = (e == null ? void 0 : e.renderBefore) ?? t;
  let s = i._$litPart$;
  if (s === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    i._$litPart$ = s = new Ae(t.insertBefore(Vt(), o), o, void 0, e ?? {});
  }
  return s._$AI(n), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const wt = globalThis;
let J = class extends kt {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var e;
    const t = super.createRenderRoot();
    return (e = this.renderOptions).renderBefore ?? (e.renderBefore = t.firstChild), t;
  }
  update(t) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Uo(e, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this._$Do) == null || t.setConnected(!0);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this._$Do) == null || t.setConnected(!1);
  }
  render() {
    return G;
  }
};
var $s;
J._$litElement$ = !0, J.finalized = !0, ($s = wt.litElementHydrateSupport) == null || $s.call(wt, { LitElement: J });
const We = wt.litElementPolyfillSupport;
We == null || We({ LitElement: J });
(wt.litElementVersions ?? (wt.litElementVersions = [])).push("4.2.2");
async function Vo(n) {
  return (await n.sendMessagePromise({ type: "plan_studio/view/plans" })).plans;
}
async function Os(n, t, e, i) {
  await n.sendMessagePromise({
    type: "plan_studio/device/command",
    plan_id: t,
    device_id: e,
    do: i
  });
}
async function Wo(n, t, e, i) {
  await n.sendMessagePromise({
    type: "plan_studio/rule/press",
    plan_id: t,
    rule_id: e,
    do: i
  });
}
const fe = { role: "power", domains: ["sensor"], deviceClasses: ["power"], units: ["W", "kW"], primary: !1 }, jo = { role: "voltage", domains: ["sensor"], deviceClasses: ["voltage"], units: ["V", "kV", "mV"], primary: !1 }, qo = { ...fe, role: "power_in" }, Go = { ...fe, role: "power_out" }, Zo = { role: "sun", domains: ["sun"], primary: !0 }, je = (n) => ({
  role: n,
  domains: ["event", "sensor"],
  plainDomains: ["sensor"],
  categories: ["diagnostic"],
  primary: !0
}), Xo = {
  ceiling_light: [{ role: "control", domains: ["light", "switch"], primary: !0 }],
  wall_light: [{ role: "control", domains: ["light", "switch"], primary: !0 }],
  motion_sensor: [{ role: "motion", domains: ["binary_sensor"], deviceClasses: ["occupancy", "motion", "presence"], primary: !0 }],
  illuminance_sensor: [
    { role: "illuminance", domains: ["sensor"], deviceClasses: ["illuminance"], units: ["lx"], primary: !0 },
    // Fallback while the lux reading is unusable; one of illuminance / sun is enough (see PRIMARY_MODE).
    Zo
  ],
  climate_sensor: [
    { role: "temperature", domains: ["sensor"], deviceClasses: ["temperature"], units: ["°C", "°F"], primary: !0 },
    { role: "humidity", domains: ["sensor"], deviceClasses: ["humidity"], units: ["%"], primary: !0 }
  ],
  wall_switch: [{ role: "state", domains: ["switch", "light", "binary_sensor"], primary: !0 }],
  valve: [{ role: "state", domains: ["valve", "switch"], primary: !0 }],
  leak_sensor: [{ role: "leak", domains: ["binary_sensor"], deviceClasses: ["moisture"], primary: !0 }],
  // Active roles depend on the flags: see activeRoleSpecs.
  smart_button: [je("on"), je("off"), je("auto")],
  socket: [{ role: "control", domains: ["switch"], primary: !0 }, fe],
  // Fixed by the device (virtual.<id>, see virtualEntity); never chosen, so the Binding step shows no field for it.
  virtual_switch: [{ role: "control", domains: ["virtual"], primary: !0 }],
  // Announcements: the integration binds a speaker strictly to a player and an optional voice (needed to say text); a phone binds
  // no entity (its notify service is a prop).
  speaker: [{ role: "player", domains: ["media_player"], primary: !0 }, { role: "voice", domains: ["tts"], primary: !1 }],
  phone: [],
  exhaust_fan: [{ role: "control", domains: ["switch", "fan"], primary: !0 }],
  // Every role optional (a dummy has none); active roles depend on the inverter flag: see activeRoleSpecs.
  equipment: [{ role: "control", domains: ["switch"], primary: !1 }, fe, jo, qo, Go]
};
function Ee(n) {
  const t = n.props, e = Xo[t.kind];
  if (t.kind === "smart_button")
    return e.filter(({ role: i }) => i === "off" ? t.separateOff : i === "auto" ? t.autoEnabled : !0);
  if (t.kind === "equipment") {
    const i = !!t.inverter;
    return e.filter(({ role: s }) => s === "power" ? !i : s === "power_in" || s === "power_out" ? i : !0);
  }
  return e;
}
let ut = class {
  constructor(t, e) {
    this.next = null, this.key = t, this.data = e, this.left = null, this.right = null;
  }
};
function Yo(n, t) {
  return n > t ? 1 : n < t ? -1 : 0;
}
function ot(n, t, e) {
  const i = new ut(null, null);
  let s = i, o = i;
  for (; ; ) {
    const r = e(n, t.key);
    if (r < 0) {
      if (t.left === null) break;
      if (e(n, t.left.key) < 0) {
        const a = t.left;
        if (t.left = a.right, a.right = t, t = a, t.left === null) break;
      }
      o.left = t, o = t, t = t.left;
    } else if (r > 0) {
      if (t.right === null) break;
      if (e(n, t.right.key) > 0) {
        const a = t.right;
        if (t.right = a.left, a.left = t, t = a, t.right === null) break;
      }
      s.right = t, s = t, t = t.right;
    } else break;
  }
  return s.right = t.left, o.left = t.right, t.left = i.right, t.right = i.left, t;
}
function qe(n, t, e, i) {
  const s = new ut(n, t);
  if (e === null)
    return s.left = s.right = null, s;
  e = ot(n, e, i);
  const o = i(n, e.key);
  return o < 0 ? (s.left = e.left, s.right = e, e.left = null) : o >= 0 && (s.right = e.right, s.left = e, e.right = null), s;
}
function mi(n, t, e) {
  let i = null, s = null;
  if (t) {
    t = ot(n, t, e);
    const o = e(t.key, n);
    o === 0 ? (i = t.left, s = t.right) : o < 0 ? (s = t.right, t.right = null, i = t) : (i = t.left, t.left = null, s = t);
  }
  return { left: i, right: s };
}
function Ko(n, t, e) {
  return t === null ? n : (n === null || (t = ot(n.key, t, e), t.left = n), t);
}
function un(n, t, e, i, s) {
  if (n) {
    i(`${t}${e ? "└── " : "├── "}${s(n)}
`);
    const o = t + (e ? "    " : "│   ");
    n.left && un(n.left, o, !1, i, s), n.right && un(n.right, o, !0, i, s);
  }
}
class Nn {
  constructor(t = Yo) {
    this._root = null, this._size = 0, this._comparator = t;
  }
  /**
   * Inserts a key, allows duplicates
   */
  insert(t, e) {
    return this._size++, this._root = qe(t, e, this._root, this._comparator);
  }
  /**
   * Adds a key, if it is not present in the tree
   */
  add(t, e) {
    const i = new ut(t, e);
    this._root === null && (i.left = i.right = null, this._size++, this._root = i);
    const s = this._comparator, o = ot(t, this._root, s), r = s(t, o.key);
    return r === 0 ? this._root = o : (r < 0 ? (i.left = o.left, i.right = o, o.left = null) : r > 0 && (i.right = o.right, i.left = o, o.right = null), this._size++, this._root = i), this._root;
  }
  /**
   * @param  {Key} key
   * @return {Node|null}
   */
  remove(t) {
    this._root = this._remove(t, this._root, this._comparator);
  }
  /**
   * Deletes i from the tree if it's there
   */
  _remove(t, e, i) {
    let s;
    return e === null ? null : (e = ot(t, e, i), i(t, e.key) === 0 ? (e.left === null ? s = e.right : (s = ot(t, e.left, i), s.right = e.right), this._size--, s) : e);
  }
  /**
   * Removes and returns the node with smallest key
   */
  pop() {
    let t = this._root;
    if (t) {
      for (; t.left; ) t = t.left;
      return this._root = ot(t.key, this._root, this._comparator), this._root = this._remove(t.key, this._root, this._comparator), { key: t.key, data: t.data };
    }
    return null;
  }
  /**
   * Find without splaying
   */
  findStatic(t) {
    let e = this._root;
    const i = this._comparator;
    for (; e; ) {
      const s = i(t, e.key);
      if (s === 0) return e;
      s < 0 ? e = e.left : e = e.right;
    }
    return null;
  }
  find(t) {
    return this._root && (this._root = ot(t, this._root, this._comparator), this._comparator(t, this._root.key) !== 0) ? null : this._root;
  }
  contains(t) {
    let e = this._root;
    const i = this._comparator;
    for (; e; ) {
      const s = i(t, e.key);
      if (s === 0) return !0;
      s < 0 ? e = e.left : e = e.right;
    }
    return !1;
  }
  forEach(t, e) {
    let i = this._root;
    const s = [];
    let o = !1;
    for (; !o; )
      i !== null ? (s.push(i), i = i.left) : s.length !== 0 ? (i = s.pop(), t.call(e, i), i = i.right) : o = !0;
    return this;
  }
  /**
   * Walk key range from `low` to `high`. Stops if `fn` returns a value.
   */
  range(t, e, i, s) {
    const o = [], r = this._comparator;
    let a = this._root, l;
    for (; o.length !== 0 || a; )
      if (a)
        o.push(a), a = a.left;
      else {
        if (a = o.pop(), l = r(a.key, e), l > 0)
          break;
        if (r(a.key, t) >= 0 && i.call(s, a))
          return this;
        a = a.right;
      }
    return this;
  }
  /**
   * Returns array of keys
   */
  keys() {
    const t = [];
    return this.forEach(({ key: e }) => {
      t.push(e);
    }), t;
  }
  /**
   * Returns array of all the data in the nodes
   */
  values() {
    const t = [];
    return this.forEach(({ data: e }) => {
      t.push(e);
    }), t;
  }
  min() {
    return this._root ? this.minNode(this._root).key : null;
  }
  max() {
    return this._root ? this.maxNode(this._root).key : null;
  }
  minNode(t = this._root) {
    if (t) for (; t.left; ) t = t.left;
    return t;
  }
  maxNode(t = this._root) {
    if (t) for (; t.right; ) t = t.right;
    return t;
  }
  /**
   * Returns node at given index
   */
  at(t) {
    let e = this._root, i = !1, s = 0;
    const o = [];
    for (; !i; )
      if (e)
        o.push(e), e = e.left;
      else if (o.length > 0) {
        if (e = o.pop(), s === t) return e;
        s++, e = e.right;
      } else i = !0;
    return null;
  }
  next(t) {
    let e = this._root, i = null;
    if (t.right) {
      for (i = t.right; i.left; ) i = i.left;
      return i;
    }
    const s = this._comparator;
    for (; e; ) {
      const o = s(t.key, e.key);
      if (o === 0) break;
      o < 0 ? (i = e, e = e.left) : e = e.right;
    }
    return i;
  }
  prev(t) {
    let e = this._root, i = null;
    if (t.left !== null) {
      for (i = t.left; i.right; ) i = i.right;
      return i;
    }
    const s = this._comparator;
    for (; e; ) {
      const o = s(t.key, e.key);
      if (o === 0) break;
      o < 0 ? e = e.left : (i = e, e = e.right);
    }
    return i;
  }
  clear() {
    return this._root = null, this._size = 0, this;
  }
  toList() {
    return Jo(this._root);
  }
  /**
   * Bulk-load items. Both array have to be same size
   */
  load(t, e = [], i = !1) {
    let s = t.length;
    const o = this._comparator;
    if (i && fn(t, e, 0, s - 1, o), this._root === null)
      this._root = dn(t, e, 0, s), this._size = s;
    else {
      const r = tr(
        this.toList(),
        Qo(t, e),
        o
      );
      s = this._size + s, this._root = hn({ head: r }, 0, s);
    }
    return this;
  }
  isEmpty() {
    return this._root === null;
  }
  get size() {
    return this._size;
  }
  get root() {
    return this._root;
  }
  toString(t = (e) => String(e.key)) {
    const e = [];
    return un(this._root, "", !0, (i) => e.push(i), t), e.join("");
  }
  update(t, e, i) {
    const s = this._comparator;
    let { left: o, right: r } = mi(t, this._root, s);
    s(t, e) < 0 ? r = qe(e, i, r, s) : o = qe(e, i, o, s), this._root = Ko(o, r, s);
  }
  split(t) {
    return mi(t, this._root, this._comparator);
  }
  *[Symbol.iterator]() {
    let t = this._root;
    const e = [];
    let i = !1;
    for (; !i; )
      t !== null ? (e.push(t), t = t.left) : e.length !== 0 ? (t = e.pop(), yield t, t = t.right) : i = !0;
  }
}
function dn(n, t, e, i) {
  const s = i - e;
  if (s > 0) {
    const o = e + Math.floor(s / 2), r = n[o], a = t[o], l = new ut(r, a);
    return l.left = dn(n, t, e, o), l.right = dn(n, t, o + 1, i), l;
  }
  return null;
}
function Qo(n, t) {
  const e = new ut(null, null);
  let i = e;
  for (let s = 0; s < n.length; s++)
    i = i.next = new ut(n[s], t[s]);
  return i.next = null, e.next;
}
function Jo(n) {
  let t = n;
  const e = [];
  let i = !1;
  const s = new ut(null, null);
  let o = s;
  for (; !i; )
    t ? (e.push(t), t = t.left) : e.length > 0 ? (t = o = o.next = e.pop(), t = t.right) : i = !0;
  return o.next = null, s.next;
}
function hn(n, t, e) {
  const i = e - t;
  if (i > 0) {
    const s = t + Math.floor(i / 2), o = hn(n, t, s), r = n.head;
    return r.left = o, n.head = n.head.next, r.right = hn(n, s + 1, e), r;
  }
  return null;
}
function tr(n, t, e) {
  const i = new ut(null, null);
  let s = i, o = n, r = t;
  for (; o !== null && r !== null; )
    e(o.key, r.key) < 0 ? (s.next = o, o = o.next) : (s.next = r, r = r.next), s = s.next;
  return o !== null ? s.next = o : r !== null && (s.next = r), i.next;
}
function fn(n, t, e, i, s) {
  if (e >= i) return;
  const o = n[e + i >> 1];
  let r = e - 1, a = i + 1;
  for (; ; ) {
    do
      r++;
    while (s(n[r], o) < 0);
    do
      a--;
    while (s(n[a], o) > 0);
    if (r >= a) break;
    let l = n[r];
    n[r] = n[a], n[a] = l, l = t[r], t[r] = t[a], t[a] = l;
  }
  fn(n, t, e, a, s), fn(n, t, a + 1, i, s);
}
const tt = 11102230246251565e-32, R = 134217729, er = (3 + 8 * tt) * tt;
function Ge(n, t, e, i, s) {
  let o, r, a, l, u = t[0], d = i[0], c = 0, f = 0;
  d > u == d > -u ? (o = u, u = t[++c]) : (o = d, d = i[++f]);
  let h = 0;
  if (c < n && f < e)
    for (d > u == d > -u ? (r = u + o, a = o - (r - u), u = t[++c]) : (r = d + o, a = o - (r - d), d = i[++f]), o = r, a !== 0 && (s[h++] = a); c < n && f < e; )
      d > u == d > -u ? (r = o + u, l = r - o, a = o - (r - l) + (u - l), u = t[++c]) : (r = o + d, l = r - o, a = o - (r - l) + (d - l), d = i[++f]), o = r, a !== 0 && (s[h++] = a);
  for (; c < n; )
    r = o + u, l = r - o, a = o - (r - l) + (u - l), u = t[++c], o = r, a !== 0 && (s[h++] = a);
  for (; f < e; )
    r = o + d, l = r - o, a = o - (r - l) + (d - l), d = i[++f], o = r, a !== 0 && (s[h++] = a);
  return (o !== 0 || h === 0) && (s[h++] = o), h;
}
function nr(n, t) {
  let e = t[0];
  for (let i = 1; i < n; i++) e += t[i];
  return e;
}
function b(n) {
  return new Float64Array(n);
}
const ir = (3 + 16 * tt) * tt, sr = (2 + 12 * tt) * tt, or = (9 + 64 * tt) * tt * tt, xt = b(4), wi = b(8), yi = b(12), bi = b(16), z = b(4);
function rr(n, t, e, i, s, o, r) {
  let a, l, u, d, c, f, h, p, m, v, g, _, k, A, $, E, P, I;
  const T = n - s, F = e - s, B = t - o, H = i - o;
  A = T * H, f = R * T, h = f - (f - T), p = T - h, f = R * H, m = f - (f - H), v = H - m, $ = p * v - (A - h * m - p * m - h * v), E = B * F, f = R * B, h = f - (f - B), p = B - h, f = R * F, m = f - (f - F), v = F - m, P = p * v - (E - h * m - p * m - h * v), g = $ - P, c = $ - g, xt[0] = $ - (g + c) + (c - P), _ = A + g, c = _ - A, k = A - (_ - c) + (g - c), g = k - E, c = k - g, xt[1] = k - (g + c) + (c - E), I = _ + g, c = I - _, xt[2] = _ - (I - c) + (g - c), xt[3] = I;
  let K = nr(4, xt), It = sr * r;
  if (K >= It || -K >= It || (c = n - T, a = n - (T + c) + (c - s), c = e - F, u = e - (F + c) + (c - s), c = t - B, l = t - (B + c) + (c - o), c = i - H, d = i - (H + c) + (c - o), a === 0 && l === 0 && u === 0 && d === 0) || (It = or * r + er * Math.abs(K), K += T * d + H * a - (B * u + F * l), K >= It || -K >= It)) return K;
  A = a * H, f = R * a, h = f - (f - a), p = a - h, f = R * H, m = f - (f - H), v = H - m, $ = p * v - (A - h * m - p * m - h * v), E = l * F, f = R * l, h = f - (f - l), p = l - h, f = R * F, m = f - (f - F), v = F - m, P = p * v - (E - h * m - p * m - h * v), g = $ - P, c = $ - g, z[0] = $ - (g + c) + (c - P), _ = A + g, c = _ - A, k = A - (_ - c) + (g - c), g = k - E, c = k - g, z[1] = k - (g + c) + (c - E), I = _ + g, c = I - _, z[2] = _ - (I - c) + (g - c), z[3] = I;
  const $o = Ge(4, xt, 4, z, wi);
  A = T * d, f = R * T, h = f - (f - T), p = T - h, f = R * d, m = f - (f - d), v = d - m, $ = p * v - (A - h * m - p * m - h * v), E = B * u, f = R * B, h = f - (f - B), p = B - h, f = R * u, m = f - (f - u), v = u - m, P = p * v - (E - h * m - p * m - h * v), g = $ - P, c = $ - g, z[0] = $ - (g + c) + (c - P), _ = A + g, c = _ - A, k = A - (_ - c) + (g - c), g = k - E, c = k - g, z[1] = k - (g + c) + (c - E), I = _ + g, c = I - _, z[2] = _ - (I - c) + (g - c), z[3] = I;
  const xo = Ge($o, wi, 4, z, yi);
  A = a * d, f = R * a, h = f - (f - a), p = a - h, f = R * d, m = f - (f - d), v = d - m, $ = p * v - (A - h * m - p * m - h * v), E = l * u, f = R * l, h = f - (f - l), p = l - h, f = R * u, m = f - (f - u), v = u - m, P = p * v - (E - h * m - p * m - h * v), g = $ - P, c = $ - g, z[0] = $ - (g + c) + (c - P), _ = A + g, c = _ - A, k = A - (_ - c) + (g - c), g = k - E, c = k - g, z[1] = k - (g + c) + (c - E), I = _ + g, c = I - _, z[2] = _ - (I - c) + (g - c), z[3] = I;
  const ko = Ge(xo, yi, 4, z, bi);
  return bi[ko - 1];
}
function ar(n, t, e, i, s, o) {
  const r = (t - o) * (e - s), a = (n - s) * (i - o), l = r - a, u = Math.abs(r + a);
  return Math.abs(l) >= ir * u ? l : -rr(n, t, e, i, s, o, u);
}
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(8);
b(8);
b(8);
b(4);
b(8);
b(8);
b(16);
b(12);
b(192);
b(192);
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(8);
b(8);
b(8);
b(8);
b(8);
b(8);
b(8);
b(8);
b(8);
b(4);
b(4);
b(4);
b(8);
b(16);
b(16);
b(16);
b(32);
b(32);
b(48);
b(64);
b(1152);
b(1152);
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(4);
b(24);
b(24);
b(24);
b(24);
b(24);
b(24);
b(24);
b(24);
b(24);
b(24);
b(1152);
b(1152);
b(1152);
b(1152);
b(1152);
b(2304);
b(2304);
b(3456);
b(5760);
b(8);
b(8);
b(8);
b(16);
b(24);
b(48);
b(48);
b(96);
b(192);
b(384);
b(384);
b(384);
b(768);
b(96);
b(96);
b(96);
b(1152);
const Tt = (n, t) => n.ll.x <= t.x && t.x <= n.ur.x && n.ll.y <= t.y && t.y <= n.ur.y, pn = (n, t) => {
  if (t.ur.x < n.ll.x || n.ur.x < t.ll.x || t.ur.y < n.ll.y || n.ur.y < t.ll.y) return null;
  const e = n.ll.x < t.ll.x ? t.ll.x : n.ll.x, i = n.ur.x < t.ur.x ? n.ur.x : t.ur.x, s = n.ll.y < t.ll.y ? t.ll.y : n.ll.y, o = n.ur.y < t.ur.y ? n.ur.y : t.ur.y;
  return {
    ll: {
      x: e,
      y: s
    },
    ur: {
      x: i,
      y: o
    }
  };
};
let rt = Number.EPSILON;
rt === void 0 && (rt = Math.pow(2, -52));
const lr = rt * rt, vi = (n, t) => {
  if (-rt < n && n < rt && -rt < t && t < rt)
    return 0;
  const e = n - t;
  return e * e < lr * n * t ? 0 : n < t ? -1 : 1;
};
class cr {
  constructor() {
    this.reset();
  }
  reset() {
    this.xRounder = new $i(), this.yRounder = new $i();
  }
  round(t, e) {
    return {
      x: this.xRounder.round(t),
      y: this.yRounder.round(e)
    };
  }
}
class $i {
  constructor() {
    this.tree = new Nn(), this.round(0);
  }
  // Note: this can rounds input values backwards or forwards.
  //       You might ask, why not restrict this to just rounding
  //       forwards? Wouldn't that allow left endpoints to always
  //       remain left endpoints during splitting (never change to
  //       right). No - it wouldn't, because we snap intersections
  //       to endpoints (to establish independence from the segment
  //       angle for t-intersections).
  round(t) {
    const e = this.tree.add(t), i = this.tree.prev(e);
    if (i !== null && vi(e.key, i.key) === 0)
      return this.tree.remove(t), i.key;
    const s = this.tree.next(e);
    return s !== null && vi(e.key, s.key) === 0 ? (this.tree.remove(t), s.key) : t;
  }
}
const qt = new cr(), le = (n, t) => n.x * t.y - n.y * t.x, Cs = (n, t) => n.x * t.x + n.y * t.y, xi = (n, t, e) => {
  const i = ar(n.x, n.y, t.x, t.y, e.x, e.y);
  return i > 0 ? -1 : i < 0 ? 1 : 0;
}, pe = (n) => Math.sqrt(Cs(n, n)), ur = (n, t, e) => {
  const i = {
    x: t.x - n.x,
    y: t.y - n.y
  }, s = {
    x: e.x - n.x,
    y: e.y - n.y
  };
  return le(s, i) / pe(s) / pe(i);
}, dr = (n, t, e) => {
  const i = {
    x: t.x - n.x,
    y: t.y - n.y
  }, s = {
    x: e.x - n.x,
    y: e.y - n.y
  };
  return Cs(s, i) / pe(s) / pe(i);
}, ki = (n, t, e) => t.y === 0 ? null : {
  x: n.x + t.x / t.y * (e - n.y),
  y: e
}, _i = (n, t, e) => t.x === 0 ? null : {
  x: e,
  y: n.y + t.y / t.x * (e - n.x)
}, hr = (n, t, e, i) => {
  if (t.x === 0) return _i(e, i, n.x);
  if (i.x === 0) return _i(n, t, e.x);
  if (t.y === 0) return ki(e, i, n.y);
  if (i.y === 0) return ki(n, t, e.y);
  const s = le(t, i);
  if (s == 0) return null;
  const o = {
    x: e.x - n.x,
    y: e.y - n.y
  }, r = le(o, t) / s, a = le(o, i) / s, l = n.x + a * t.x, u = e.x + r * i.x, d = n.y + a * t.y, c = e.y + r * i.y, f = (l + u) / 2, h = (d + c) / 2;
  return {
    x: f,
    y: h
  };
};
class j {
  // for ordering sweep events in the sweep event queue
  static compare(t, e) {
    const i = j.comparePoints(t.point, e.point);
    return i !== 0 ? i : (t.point !== e.point && t.link(e), t.isLeft !== e.isLeft ? t.isLeft ? 1 : -1 : lt.compare(t.segment, e.segment));
  }
  // for ordering points in sweep line order
  static comparePoints(t, e) {
    return t.x < e.x ? -1 : t.x > e.x ? 1 : t.y < e.y ? -1 : t.y > e.y ? 1 : 0;
  }
  // Warning: 'point' input will be modified and re-used (for performance)
  constructor(t, e) {
    t.events === void 0 ? t.events = [this] : t.events.push(this), this.point = t, this.isLeft = e;
  }
  link(t) {
    if (t.point === this.point)
      throw new Error("Tried to link already linked events");
    const e = t.point.events;
    for (let i = 0, s = e.length; i < s; i++) {
      const o = e[i];
      this.point.events.push(o), o.point = this.point;
    }
    this.checkForConsuming();
  }
  /* Do a pass over our linked events and check to see if any pair
   * of segments match, and should be consumed. */
  checkForConsuming() {
    const t = this.point.events.length;
    for (let e = 0; e < t; e++) {
      const i = this.point.events[e];
      if (i.segment.consumedBy === void 0)
        for (let s = e + 1; s < t; s++) {
          const o = this.point.events[s];
          o.consumedBy === void 0 && i.otherSE.point.events === o.otherSE.point.events && i.segment.consume(o.segment);
        }
    }
  }
  getAvailableLinkedEvents() {
    const t = [];
    for (let e = 0, i = this.point.events.length; e < i; e++) {
      const s = this.point.events[e];
      s !== this && !s.segment.ringOut && s.segment.isInResult() && t.push(s);
    }
    return t;
  }
  /**
   * Returns a comparator function for sorting linked events that will
   * favor the event that will give us the smallest left-side angle.
   * All ring construction starts as low as possible heading to the right,
   * so by always turning left as sharp as possible we'll get polygons
   * without uncessary loops & holes.
   *
   * The comparator function has a compute cache such that it avoids
   * re-computing already-computed values.
   */
  getLeftmostComparator(t) {
    const e = /* @__PURE__ */ new Map(), i = (s) => {
      const o = s.otherSE;
      e.set(s, {
        sine: ur(this.point, t.point, o.point),
        cosine: dr(this.point, t.point, o.point)
      });
    };
    return (s, o) => {
      e.has(s) || i(s), e.has(o) || i(o);
      const {
        sine: r,
        cosine: a
      } = e.get(s), {
        sine: l,
        cosine: u
      } = e.get(o);
      return r >= 0 && l >= 0 ? a < u ? 1 : a > u ? -1 : 0 : r < 0 && l < 0 ? a < u ? -1 : a > u ? 1 : 0 : l < r ? -1 : l > r ? 1 : 0;
    };
  }
}
let fr = 0;
class lt {
  /* This compare() function is for ordering segments in the sweep
   * line tree, and does so according to the following criteria:
   *
   * Consider the vertical line that lies an infinestimal step to the
   * right of the right-more of the two left endpoints of the input
   * segments. Imagine slowly moving a point up from negative infinity
   * in the increasing y direction. Which of the two segments will that
   * point intersect first? That segment comes 'before' the other one.
   *
   * If neither segment would be intersected by such a line, (if one
   * or more of the segments are vertical) then the line to be considered
   * is directly on the right-more of the two left inputs.
   */
  static compare(t, e) {
    const i = t.leftSE.point.x, s = e.leftSE.point.x, o = t.rightSE.point.x, r = e.rightSE.point.x;
    if (r < i) return 1;
    if (o < s) return -1;
    const a = t.leftSE.point.y, l = e.leftSE.point.y, u = t.rightSE.point.y, d = e.rightSE.point.y;
    if (i < s) {
      if (l < a && l < u) return 1;
      if (l > a && l > u) return -1;
      const c = t.comparePoint(e.leftSE.point);
      if (c < 0) return 1;
      if (c > 0) return -1;
      const f = e.comparePoint(t.rightSE.point);
      return f !== 0 ? f : -1;
    }
    if (i > s) {
      if (a < l && a < d) return -1;
      if (a > l && a > d) return 1;
      const c = e.comparePoint(t.leftSE.point);
      if (c !== 0) return c;
      const f = t.comparePoint(e.rightSE.point);
      return f < 0 ? 1 : f > 0 ? -1 : 1;
    }
    if (a < l) return -1;
    if (a > l) return 1;
    if (o < r) {
      const c = e.comparePoint(t.rightSE.point);
      if (c !== 0) return c;
    }
    if (o > r) {
      const c = t.comparePoint(e.rightSE.point);
      if (c < 0) return 1;
      if (c > 0) return -1;
    }
    if (o !== r) {
      const c = u - a, f = o - i, h = d - l, p = r - s;
      if (c > f && h < p) return 1;
      if (c < f && h > p) return -1;
    }
    return o > r ? 1 : o < r || u < d ? -1 : u > d ? 1 : t.id < e.id ? -1 : t.id > e.id ? 1 : 0;
  }
  /* Warning: a reference to ringWindings input will be stored,
   *  and possibly will be later modified */
  constructor(t, e, i, s) {
    this.id = ++fr, this.leftSE = t, t.segment = this, t.otherSE = e, this.rightSE = e, e.segment = this, e.otherSE = t, this.rings = i, this.windings = s;
  }
  static fromRing(t, e, i) {
    let s, o, r;
    const a = j.comparePoints(t, e);
    if (a < 0)
      s = t, o = e, r = 1;
    else if (a > 0)
      s = e, o = t, r = -1;
    else throw new Error(`Tried to create degenerate segment at [${t.x}, ${t.y}]`);
    const l = new j(s, !0), u = new j(o, !1);
    return new lt(l, u, [i], [r]);
  }
  /* When a segment is split, the rightSE is replaced with a new sweep event */
  replaceRightSE(t) {
    this.rightSE = t, this.rightSE.segment = this, this.rightSE.otherSE = this.leftSE, this.leftSE.otherSE = this.rightSE;
  }
  bbox() {
    const t = this.leftSE.point.y, e = this.rightSE.point.y;
    return {
      ll: {
        x: this.leftSE.point.x,
        y: t < e ? t : e
      },
      ur: {
        x: this.rightSE.point.x,
        y: t > e ? t : e
      }
    };
  }
  /* A vector from the left point to the right */
  vector() {
    return {
      x: this.rightSE.point.x - this.leftSE.point.x,
      y: this.rightSE.point.y - this.leftSE.point.y
    };
  }
  isAnEndpoint(t) {
    return t.x === this.leftSE.point.x && t.y === this.leftSE.point.y || t.x === this.rightSE.point.x && t.y === this.rightSE.point.y;
  }
  /* Compare this segment with a point.
   *
   * A point P is considered to be colinear to a segment if there
   * exists a distance D such that if we travel along the segment
   * from one * endpoint towards the other a distance D, we find
   * ourselves at point P.
   *
   * Return value indicates:
   *
   *   1: point lies above the segment (to the left of vertical)
   *   0: point is colinear to segment
   *  -1: point lies below the segment (to the right of vertical)
   */
  comparePoint(t) {
    if (this.isAnEndpoint(t)) return 0;
    const e = this.leftSE.point, i = this.rightSE.point, s = this.vector();
    if (e.x === i.x)
      return t.x === e.x ? 0 : t.x < e.x ? 1 : -1;
    const o = (t.y - e.y) / s.y, r = e.x + o * s.x;
    if (t.x === r) return 0;
    const a = (t.x - e.x) / s.x, l = e.y + a * s.y;
    return t.y === l ? 0 : t.y < l ? -1 : 1;
  }
  /**
   * Given another segment, returns the first non-trivial intersection
   * between the two segments (in terms of sweep line ordering), if it exists.
   *
   * A 'non-trivial' intersection is one that will cause one or both of the
   * segments to be split(). As such, 'trivial' vs. 'non-trivial' intersection:
   *
   *   * endpoint of segA with endpoint of segB --> trivial
   *   * endpoint of segA with point along segB --> non-trivial
   *   * endpoint of segB with point along segA --> non-trivial
   *   * point along segA with point along segB --> non-trivial
   *
   * If no non-trivial intersection exists, return null
   * Else, return null.
   */
  getIntersection(t) {
    const e = this.bbox(), i = t.bbox(), s = pn(e, i);
    if (s === null) return null;
    const o = this.leftSE.point, r = this.rightSE.point, a = t.leftSE.point, l = t.rightSE.point, u = Tt(e, a) && this.comparePoint(a) === 0, d = Tt(i, o) && t.comparePoint(o) === 0, c = Tt(e, l) && this.comparePoint(l) === 0, f = Tt(i, r) && t.comparePoint(r) === 0;
    if (d && u)
      return f && !c ? r : !f && c ? l : null;
    if (d)
      return c && o.x === l.x && o.y === l.y ? null : o;
    if (u)
      return f && r.x === a.x && r.y === a.y ? null : a;
    if (f && c) return null;
    if (f) return r;
    if (c) return l;
    const h = hr(o, this.vector(), a, t.vector());
    return h === null || !Tt(s, h) ? null : qt.round(h.x, h.y);
  }
  /**
   * Split the given segment into multiple segments on the given points.
   *  * Each existing segment will retain its leftSE and a new rightSE will be
   *    generated for it.
   *  * A new segment will be generated which will adopt the original segment's
   *    rightSE, and a new leftSE will be generated for it.
   *  * If there are more than two points given to split on, new segments
   *    in the middle will be generated with new leftSE and rightSE's.
   *  * An array of the newly generated SweepEvents will be returned.
   *
   * Warning: input array of points is modified
   */
  split(t) {
    const e = [], i = t.events !== void 0, s = new j(t, !0), o = new j(t, !1), r = this.rightSE;
    this.replaceRightSE(o), e.push(o), e.push(s);
    const a = new lt(s, r, this.rings.slice(), this.windings.slice());
    return j.comparePoints(a.leftSE.point, a.rightSE.point) > 0 && a.swapEvents(), j.comparePoints(this.leftSE.point, this.rightSE.point) > 0 && this.swapEvents(), i && (s.checkForConsuming(), o.checkForConsuming()), e;
  }
  /* Swap which event is left and right */
  swapEvents() {
    const t = this.rightSE;
    this.rightSE = this.leftSE, this.leftSE = t, this.leftSE.isLeft = !0, this.rightSE.isLeft = !1;
    for (let e = 0, i = this.windings.length; e < i; e++)
      this.windings[e] *= -1;
  }
  /* Consume another segment. We take their rings under our wing
   * and mark them as consumed. Use for perfectly overlapping segments */
  consume(t) {
    let e = this, i = t;
    for (; e.consumedBy; ) e = e.consumedBy;
    for (; i.consumedBy; ) i = i.consumedBy;
    const s = lt.compare(e, i);
    if (s !== 0) {
      if (s > 0) {
        const o = e;
        e = i, i = o;
      }
      if (e.prev === i) {
        const o = e;
        e = i, i = o;
      }
      for (let o = 0, r = i.rings.length; o < r; o++) {
        const a = i.rings[o], l = i.windings[o], u = e.rings.indexOf(a);
        u === -1 ? (e.rings.push(a), e.windings.push(l)) : e.windings[u] += l;
      }
      i.rings = null, i.windings = null, i.consumedBy = e, i.leftSE.consumedBy = e.leftSE, i.rightSE.consumedBy = e.rightSE;
    }
  }
  /* The first segment previous segment chain that is in the result */
  prevInResult() {
    return this._prevInResult !== void 0 ? this._prevInResult : (this.prev ? this.prev.isInResult() ? this._prevInResult = this.prev : this._prevInResult = this.prev.prevInResult() : this._prevInResult = null, this._prevInResult);
  }
  beforeState() {
    if (this._beforeState !== void 0) return this._beforeState;
    if (!this.prev) this._beforeState = {
      rings: [],
      windings: [],
      multiPolys: []
    };
    else {
      const t = this.prev.consumedBy || this.prev;
      this._beforeState = t.afterState();
    }
    return this._beforeState;
  }
  afterState() {
    if (this._afterState !== void 0) return this._afterState;
    const t = this.beforeState();
    this._afterState = {
      rings: t.rings.slice(0),
      windings: t.windings.slice(0),
      multiPolys: []
    };
    const e = this._afterState.rings, i = this._afterState.windings, s = this._afterState.multiPolys;
    for (let a = 0, l = this.rings.length; a < l; a++) {
      const u = this.rings[a], d = this.windings[a], c = e.indexOf(u);
      c === -1 ? (e.push(u), i.push(d)) : i[c] += d;
    }
    const o = [], r = [];
    for (let a = 0, l = e.length; a < l; a++) {
      if (i[a] === 0) continue;
      const u = e[a], d = u.poly;
      if (r.indexOf(d) === -1)
        if (u.isExterior) o.push(d);
        else {
          r.indexOf(d) === -1 && r.push(d);
          const c = o.indexOf(u.poly);
          c !== -1 && o.splice(c, 1);
        }
    }
    for (let a = 0, l = o.length; a < l; a++) {
      const u = o[a].multiPoly;
      s.indexOf(u) === -1 && s.push(u);
    }
    return this._afterState;
  }
  /* Is this segment part of the final result? */
  isInResult() {
    if (this.consumedBy) return !1;
    if (this._isInResult !== void 0) return this._isInResult;
    const t = this.beforeState().multiPolys, e = this.afterState().multiPolys;
    switch (Z.type) {
      case "union": {
        const i = t.length === 0, s = e.length === 0;
        this._isInResult = i !== s;
        break;
      }
      case "intersection": {
        let i, s;
        t.length < e.length ? (i = t.length, s = e.length) : (i = e.length, s = t.length), this._isInResult = s === Z.numMultiPolys && i < s;
        break;
      }
      case "xor": {
        const i = Math.abs(t.length - e.length);
        this._isInResult = i % 2 === 1;
        break;
      }
      case "difference": {
        const i = (s) => s.length === 1 && s[0].isSubject;
        this._isInResult = i(t) !== i(e);
        break;
      }
      default:
        throw new Error(`Unrecognized operation type found ${Z.type}`);
    }
    return this._isInResult;
  }
}
class Ai {
  constructor(t, e, i) {
    if (!Array.isArray(t) || t.length === 0)
      throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
    if (this.poly = e, this.isExterior = i, this.segments = [], typeof t[0][0] != "number" || typeof t[0][1] != "number")
      throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
    const s = qt.round(t[0][0], t[0][1]);
    this.bbox = {
      ll: {
        x: s.x,
        y: s.y
      },
      ur: {
        x: s.x,
        y: s.y
      }
    };
    let o = s;
    for (let r = 1, a = t.length; r < a; r++) {
      if (typeof t[r][0] != "number" || typeof t[r][1] != "number")
        throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
      let l = qt.round(t[r][0], t[r][1]);
      l.x === o.x && l.y === o.y || (this.segments.push(lt.fromRing(o, l, this)), l.x < this.bbox.ll.x && (this.bbox.ll.x = l.x), l.y < this.bbox.ll.y && (this.bbox.ll.y = l.y), l.x > this.bbox.ur.x && (this.bbox.ur.x = l.x), l.y > this.bbox.ur.y && (this.bbox.ur.y = l.y), o = l);
    }
    (s.x !== o.x || s.y !== o.y) && this.segments.push(lt.fromRing(o, s, this));
  }
  getSweepEvents() {
    const t = [];
    for (let e = 0, i = this.segments.length; e < i; e++) {
      const s = this.segments[e];
      t.push(s.leftSE), t.push(s.rightSE);
    }
    return t;
  }
}
class pr {
  constructor(t, e) {
    if (!Array.isArray(t))
      throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
    this.exteriorRing = new Ai(t[0], this, !0), this.bbox = {
      ll: {
        x: this.exteriorRing.bbox.ll.x,
        y: this.exteriorRing.bbox.ll.y
      },
      ur: {
        x: this.exteriorRing.bbox.ur.x,
        y: this.exteriorRing.bbox.ur.y
      }
    }, this.interiorRings = [];
    for (let i = 1, s = t.length; i < s; i++) {
      const o = new Ai(t[i], this, !1);
      o.bbox.ll.x < this.bbox.ll.x && (this.bbox.ll.x = o.bbox.ll.x), o.bbox.ll.y < this.bbox.ll.y && (this.bbox.ll.y = o.bbox.ll.y), o.bbox.ur.x > this.bbox.ur.x && (this.bbox.ur.x = o.bbox.ur.x), o.bbox.ur.y > this.bbox.ur.y && (this.bbox.ur.y = o.bbox.ur.y), this.interiorRings.push(o);
    }
    this.multiPoly = e;
  }
  getSweepEvents() {
    const t = this.exteriorRing.getSweepEvents();
    for (let e = 0, i = this.interiorRings.length; e < i; e++) {
      const s = this.interiorRings[e].getSweepEvents();
      for (let o = 0, r = s.length; o < r; o++)
        t.push(s[o]);
    }
    return t;
  }
}
class Si {
  constructor(t, e) {
    if (!Array.isArray(t))
      throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
    try {
      typeof t[0][0][0] == "number" && (t = [t]);
    } catch {
    }
    this.polys = [], this.bbox = {
      ll: {
        x: Number.POSITIVE_INFINITY,
        y: Number.POSITIVE_INFINITY
      },
      ur: {
        x: Number.NEGATIVE_INFINITY,
        y: Number.NEGATIVE_INFINITY
      }
    };
    for (let i = 0, s = t.length; i < s; i++) {
      const o = new pr(t[i], this);
      o.bbox.ll.x < this.bbox.ll.x && (this.bbox.ll.x = o.bbox.ll.x), o.bbox.ll.y < this.bbox.ll.y && (this.bbox.ll.y = o.bbox.ll.y), o.bbox.ur.x > this.bbox.ur.x && (this.bbox.ur.x = o.bbox.ur.x), o.bbox.ur.y > this.bbox.ur.y && (this.bbox.ur.y = o.bbox.ur.y), this.polys.push(o);
    }
    this.isSubject = e;
  }
  getSweepEvents() {
    const t = [];
    for (let e = 0, i = this.polys.length; e < i; e++) {
      const s = this.polys[e].getSweepEvents();
      for (let o = 0, r = s.length; o < r; o++)
        t.push(s[o]);
    }
    return t;
  }
}
class ge {
  /* Given the segments from the sweep line pass, compute & return a series
   * of closed rings from all the segments marked to be part of the result */
  static factory(t) {
    const e = [];
    for (let i = 0, s = t.length; i < s; i++) {
      const o = t[i];
      if (!o.isInResult() || o.ringOut) continue;
      let r = null, a = o.leftSE, l = o.rightSE;
      const u = [a], d = a.point, c = [];
      for (; r = a, a = l, u.push(a), a.point !== d; )
        for (; ; ) {
          const f = a.getAvailableLinkedEvents();
          if (f.length === 0) {
            const m = u[0].point, v = u[u.length - 1].point;
            throw new Error(`Unable to complete output ring starting at [${m.x}, ${m.y}]. Last matching segment found ends at [${v.x}, ${v.y}].`);
          }
          if (f.length === 1) {
            l = f[0].otherSE;
            break;
          }
          let h = null;
          for (let m = 0, v = c.length; m < v; m++)
            if (c[m].point === a.point) {
              h = m;
              break;
            }
          if (h !== null) {
            const m = c.splice(h)[0], v = u.splice(m.index);
            v.unshift(v[0].otherSE), e.push(new ge(v.reverse()));
            continue;
          }
          c.push({
            index: u.length,
            point: a.point
          });
          const p = a.getLeftmostComparator(r);
          l = f.sort(p)[0].otherSE;
          break;
        }
      e.push(new ge(u));
    }
    return e;
  }
  constructor(t) {
    this.events = t;
    for (let e = 0, i = t.length; e < i; e++)
      t[e].segment.ringOut = this;
    this.poly = null;
  }
  getGeom() {
    let t = this.events[0].point;
    const e = [t];
    for (let u = 1, d = this.events.length - 1; u < d; u++) {
      const c = this.events[u].point, f = this.events[u + 1].point;
      xi(c, t, f) !== 0 && (e.push(c), t = c);
    }
    if (e.length === 1) return null;
    const i = e[0], s = e[1];
    xi(i, t, s) === 0 && e.shift(), e.push(e[0]);
    const o = this.isExteriorRing() ? 1 : -1, r = this.isExteriorRing() ? 0 : e.length - 1, a = this.isExteriorRing() ? e.length : -1, l = [];
    for (let u = r; u != a; u += o) l.push([e[u].x, e[u].y]);
    return l;
  }
  isExteriorRing() {
    if (this._isExteriorRing === void 0) {
      const t = this.enclosingRing();
      this._isExteriorRing = t ? !t.isExteriorRing() : !0;
    }
    return this._isExteriorRing;
  }
  enclosingRing() {
    return this._enclosingRing === void 0 && (this._enclosingRing = this._calcEnclosingRing()), this._enclosingRing;
  }
  /* Returns the ring that encloses this one, if any */
  _calcEnclosingRing() {
    let t = this.events[0];
    for (let s = 1, o = this.events.length; s < o; s++) {
      const r = this.events[s];
      j.compare(t, r) > 0 && (t = r);
    }
    let e = t.segment.prevInResult(), i = e ? e.prevInResult() : null;
    for (; ; ) {
      if (!e) return null;
      if (!i) return e.ringOut;
      if (i.ringOut !== e.ringOut)
        return i.ringOut.enclosingRing() !== e.ringOut ? e.ringOut : e.ringOut.enclosingRing();
      e = i.prevInResult(), i = e ? e.prevInResult() : null;
    }
  }
}
class Ei {
  constructor(t) {
    this.exteriorRing = t, t.poly = this, this.interiorRings = [];
  }
  addInterior(t) {
    this.interiorRings.push(t), t.poly = this;
  }
  getGeom() {
    const t = [this.exteriorRing.getGeom()];
    if (t[0] === null) return null;
    for (let e = 0, i = this.interiorRings.length; e < i; e++) {
      const s = this.interiorRings[e].getGeom();
      s !== null && t.push(s);
    }
    return t;
  }
}
class gr {
  constructor(t) {
    this.rings = t, this.polys = this._composePolys(t);
  }
  getGeom() {
    const t = [];
    for (let e = 0, i = this.polys.length; e < i; e++) {
      const s = this.polys[e].getGeom();
      s !== null && t.push(s);
    }
    return t;
  }
  _composePolys(t) {
    const e = [];
    for (let i = 0, s = t.length; i < s; i++) {
      const o = t[i];
      if (!o.poly)
        if (o.isExteriorRing()) e.push(new Ei(o));
        else {
          const r = o.enclosingRing();
          r.poly || e.push(new Ei(r)), r.poly.addInterior(o);
        }
    }
    return e;
  }
}
class mr {
  constructor(t) {
    let e = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : lt.compare;
    this.queue = t, this.tree = new Nn(e), this.segments = [];
  }
  process(t) {
    const e = t.segment, i = [];
    if (t.consumedBy)
      return t.isLeft ? this.queue.remove(t.otherSE) : this.tree.remove(e), i;
    const s = t.isLeft ? this.tree.add(e) : this.tree.find(e);
    if (!s) throw new Error(`Unable to find segment #${e.id} [${e.leftSE.point.x}, ${e.leftSE.point.y}] -> [${e.rightSE.point.x}, ${e.rightSE.point.y}] in SweepLine tree.`);
    let o = s, r = s, a, l;
    for (; a === void 0; )
      o = this.tree.prev(o), o === null ? a = null : o.key.consumedBy === void 0 && (a = o.key);
    for (; l === void 0; )
      r = this.tree.next(r), r === null ? l = null : r.key.consumedBy === void 0 && (l = r.key);
    if (t.isLeft) {
      let u = null;
      if (a) {
        const c = a.getIntersection(e);
        if (c !== null && (e.isAnEndpoint(c) || (u = c), !a.isAnEndpoint(c))) {
          const f = this._splitSafely(a, c);
          for (let h = 0, p = f.length; h < p; h++)
            i.push(f[h]);
        }
      }
      let d = null;
      if (l) {
        const c = l.getIntersection(e);
        if (c !== null && (e.isAnEndpoint(c) || (d = c), !l.isAnEndpoint(c))) {
          const f = this._splitSafely(l, c);
          for (let h = 0, p = f.length; h < p; h++)
            i.push(f[h]);
        }
      }
      if (u !== null || d !== null) {
        let c = null;
        u === null ? c = d : d === null ? c = u : c = j.comparePoints(u, d) <= 0 ? u : d, this.queue.remove(e.rightSE), i.push(e.rightSE);
        const f = e.split(c);
        for (let h = 0, p = f.length; h < p; h++)
          i.push(f[h]);
      }
      i.length > 0 ? (this.tree.remove(e), i.push(t)) : (this.segments.push(e), e.prev = a);
    } else {
      if (a && l) {
        const u = a.getIntersection(l);
        if (u !== null) {
          if (!a.isAnEndpoint(u)) {
            const d = this._splitSafely(a, u);
            for (let c = 0, f = d.length; c < f; c++)
              i.push(d[c]);
          }
          if (!l.isAnEndpoint(u)) {
            const d = this._splitSafely(l, u);
            for (let c = 0, f = d.length; c < f; c++)
              i.push(d[c]);
          }
        }
      }
      this.tree.remove(e);
    }
    return i;
  }
  /* Safely split a segment that is currently in the datastructures
   * IE - a segment other than the one that is currently being processed. */
  _splitSafely(t, e) {
    this.tree.remove(t);
    const i = t.rightSE;
    this.queue.remove(i);
    const s = t.split(e);
    return s.push(i), t.consumedBy === void 0 && this.tree.add(t), s;
  }
}
const Mi = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE || 1e6, wr = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS || 1e6;
class yr {
  run(t, e, i) {
    Z.type = t, qt.reset();
    const s = [new Si(e, !0)];
    for (let c = 0, f = i.length; c < f; c++)
      s.push(new Si(i[c], !1));
    if (Z.numMultiPolys = s.length, Z.type === "difference") {
      const c = s[0];
      let f = 1;
      for (; f < s.length; )
        pn(s[f].bbox, c.bbox) !== null ? f++ : s.splice(f, 1);
    }
    if (Z.type === "intersection")
      for (let c = 0, f = s.length; c < f; c++) {
        const h = s[c];
        for (let p = c + 1, m = s.length; p < m; p++)
          if (pn(h.bbox, s[p].bbox) === null) return [];
      }
    const o = new Nn(j.compare);
    for (let c = 0, f = s.length; c < f; c++) {
      const h = s[c].getSweepEvents();
      for (let p = 0, m = h.length; p < m; p++)
        if (o.insert(h[p]), o.size > Mi)
          throw new Error("Infinite loop when putting segment endpoints in a priority queue (queue size too big).");
    }
    const r = new mr(o);
    let a = o.size, l = o.pop();
    for (; l; ) {
      const c = l.key;
      if (o.size === a) {
        const h = c.segment;
        throw new Error(`Unable to pop() ${c.isLeft ? "left" : "right"} SweepEvent [${c.point.x}, ${c.point.y}] from segment #${h.id} [${h.leftSE.point.x}, ${h.leftSE.point.y}] -> [${h.rightSE.point.x}, ${h.rightSE.point.y}] from queue.`);
      }
      if (o.size > Mi)
        throw new Error("Infinite loop when passing sweep line over endpoints (queue size too big).");
      if (r.segments.length > wr)
        throw new Error("Infinite loop when passing sweep line over endpoints (too many sweep line segments).");
      const f = r.process(c);
      for (let h = 0, p = f.length; h < p; h++) {
        const m = f[h];
        m.consumedBy === void 0 && o.insert(m);
      }
      a = o.size, l = o.pop();
    }
    qt.reset();
    const u = ge.factory(r.segments);
    return new gr(u).getGeom();
  }
}
const Z = new yr(), br = function(n) {
  for (var t = arguments.length, e = new Array(t > 1 ? t - 1 : 0), i = 1; i < t; i++)
    e[i - 1] = arguments[i];
  return Z.run("union", n, e);
}, vr = function(n) {
  for (var t = arguments.length, e = new Array(t > 1 ? t - 1 : 0), i = 1; i < t; i++)
    e[i - 1] = arguments[i];
  return Z.run("intersection", n, e);
}, $r = function(n) {
  for (var t = arguments.length, e = new Array(t > 1 ? t - 1 : 0), i = 1; i < t; i++)
    e[i - 1] = arguments[i];
  return Z.run("xor", n, e);
}, xr = function(n) {
  for (var t = arguments.length, e = new Array(t > 1 ? t - 1 : 0), i = 1; i < t; i++)
    e[i - 1] = arguments[i];
  return Z.run("difference", n, e);
};
var Ps = {
  union: br,
  intersection: vr,
  xor: $r,
  difference: xr
};
const kr = (n) => n === "wall_switch" || n === "smart_button" || n === "valve", _r = ["say", "play", "notify"], Ar = (n) => _r.includes(n), Sr = /* @__PURE__ */ new Set(["wall_light", "motion_sensor", "illuminance_sensor"]), Er = (n) => `virtual.${n}`;
function M(n, t) {
  return { x: n.x + t.x, y: n.y + t.y };
}
function C(n, t) {
  return { x: n.x - t.x, y: n.y - t.y };
}
function S(n, t) {
  return { x: n.x * t, y: n.y * t };
}
function Y(n, t) {
  return n.x * t.x + n.y * t.y;
}
function q(n, t) {
  return n.x * t.y - n.y * t.x;
}
function Is(n) {
  return Math.hypot(n.x, n.y);
}
function D(n, t) {
  return Is(C(t, n));
}
function Mr(n) {
  const t = Is(n);
  return t === 0 ? { x: 0, y: 0 } : S(n, 1 / t);
}
function W(n) {
  return { x: n.y, y: -n.x };
}
function gt(n, t, e, i) {
  const s = q(t, i);
  if (Math.abs(s) < 1e-9) return null;
  const o = q(C(e, n), i) / s;
  return M(n, S(t, o));
}
function Me(n, t, e) {
  const i = C(e, t), s = Y(i, i), o = s === 0 ? 0 : Math.max(0, Math.min(1, Y(C(n, t), i) / s));
  return D(n, M(t, S(i, o)));
}
function me(n, t) {
  let e = !1;
  for (let i = 0, s = t.length - 1; i < t.length; s = i++) {
    const o = t[i], r = t[s];
    o.y > n.y != r.y > n.y && n.x < (r.x - o.x) * (n.y - o.y) / (r.y - o.y) + o.x && (e = !e);
  }
  return e;
}
function Kt(n) {
  let t = 0;
  for (let e = 0; e < n.length; e++) {
    const i = n[e], s = n[(e + 1) % n.length];
    t += i.x * s.y - s.x * i.y;
  }
  return t / 2;
}
const Ns = 3, Lr = 1e-6, Or = 0.01;
function Cr(n, t) {
  const e = n.nodes.find((i) => i.id === t);
  if (!e) throw new Error(`node not found: ${t}`);
  return e;
}
function Li(n, t) {
  const e = Cr(n, t);
  return { x: e.x, y: e.y };
}
function Pr(n, t) {
  const e = n.walls.find((o) => o.id === t);
  if (!e) return null;
  const i = n.nodes.find((o) => o.id === e.a), s = n.nodes.find((o) => o.id === e.b);
  return !i || !s ? null : D(i, s);
}
function Ts(n, t, e, i) {
  const s = e, [o, r] = i === "left" ? [0, s] : i === "right" ? [s, 0] : [s / 2, s / 2];
  return { a: n, b: t, dir: Mr(C(t, n)), len: D(n, t), leftOff: o, rightOff: r };
}
function Le(n, t) {
  return Ts(Li(n, t.a), Li(n, t.b), t.thickness, t.baseline);
}
function Oi(n, t) {
  const { f: e } = n;
  return t === "a" ? { body: n, end: t, p: e.a, u: e.dir, offL: e.leftOff, offR: e.rightOff, leftKey: "al", rightKey: "ar", far: e.b } : { body: n, end: t, p: e.b, u: S(e.dir, -1), offL: e.rightOff, offR: e.leftOff, leftKey: "br", rightKey: "bl", far: e.a };
}
const _t = (n) => M(n.p, S(W(n.u), n.offL)), At = (n) => C(n.p, S(W(n.u), n.offR));
function mt(n, t, e) {
  return n !== null && D(n, t) <= e;
}
function Ir(n) {
  const t = [];
  for (const e of n.walls) {
    const i = Le(n, e);
    if (i.len < 1e-9) continue;
    const s = W(i.dir);
    t.push({
      wall: e,
      f: i,
      c: {
        al: M(i.a, S(s, i.leftOff)),
        ar: C(i.a, S(s, i.rightOff)),
        bl: M(i.b, S(s, i.leftOff)),
        br: C(i.b, S(s, i.rightOff))
      }
    });
  }
  return t;
}
function Nr(n, t, e) {
  const i = t.f, s = W(i.dir), o = Math.min(e, t.wall.thickness / 2);
  for (const r of n) {
    if (r.body === t) continue;
    const l = Y(C(r.far, i.a), s) >= 0 ? M(i.a, S(s, i.leftOff - o)) : C(i.a, S(s, i.rightOff - o)), u = Ns * Math.max(r.body.wall.thickness, t.wall.thickness), d = gt(_t(r), r.u, l, i.dir), c = gt(At(r), r.u, l, i.dir);
    mt(d, r.p, u) && (r.body.c[r.leftKey] = d), mt(c, r.p, u) && (r.body.c[r.rightKey] = c);
  }
}
function Tr(n, t) {
  n.sort((s, o) => Math.atan2(s.u.y, s.u.x) - Math.atan2(o.u.y, o.u.x));
  const e = Ns * Math.max(...n.map((s) => s.body.wall.thickness));
  for (let s = 0; s < n.length; s++) {
    const o = n[s], r = n[(s + 1) % n.length], a = gt(At(o), o.u, _t(r), r.u);
    mt(a, t, e) && (o.body.c[o.rightKey] = a, r.body.c[r.leftKey] = a);
  }
  if (n.length < 3) return;
  const i = Fr(n, t, e);
  for (const s of n) {
    if (i.has(s)) continue;
    const o = s.body.c[s.leftKey], r = s.body.c[s.rightKey], a = C(r, o), l = q(a, C(t, o)), u = q(a, C(s.far, o));
    l * u < 0 && gn(s, [t]);
  }
}
function gn(n, t) {
  n.end === "a" ? n.body.extraA = t : n.body.extraB = t;
}
function Fr(n, t, e) {
  const i = n.length;
  for (let s = 0; s < i; s++) {
    const o = n[s], r = n[(s + 1) % i];
    if (Math.abs(q(o.u, r.u)) > 1e-9 || Y(o.u, r.u) > 0) continue;
    const a = o.offR - r.offL;
    if (!(Math.abs(a) < 1e-9)) {
      if (a > 0) {
        const l = n[(s + 2) % i], u = gt(At(o), o.u, _t(l), l.u), d = gt(_t(r), r.u, _t(l), l.u);
        if (!mt(u, t, e) || !mt(d, t, e)) continue;
        const c = r.body.c[r.rightKey];
        o.body.c[o.rightKey] = u, r.body.c[r.leftKey] = d, gn(o, [t, c, d]);
      } else {
        const l = n[(s - 1 + i) % i], u = gt(_t(r), r.u, At(l), l.u), d = gt(At(o), o.u, At(l), l.u);
        if (!mt(d, t, e) || !mt(u, t, e)) continue;
        const c = o.body.c[o.leftKey];
        o.body.c[o.rightKey] = d, r.body.c[r.leftKey] = u, gn(r, [d, c, t]);
      }
      return /* @__PURE__ */ new Set([o, r]);
    }
  }
  return /* @__PURE__ */ new Set();
}
function Tn(n, t = 0) {
  const e = Ir(n), i = new Map(e.map((s) => [s.wall.id, s]));
  for (const s of n.nodes) {
    const o = [];
    for (const a of e)
      a.wall.a === s.id && o.push(Oi(a, "a")), a.wall.b === s.id && o.push(Oi(a, "b"));
    if (o.length === 0) continue;
    const r = s.host ? i.get(s.host.wallId) : void 0;
    r ? Nr(o, r, t) : o.length >= 2 && Tr(o, { x: s.x, y: s.y });
  }
  return e;
}
function Fs(n) {
  return [n.c.ar, n.c.br, ...n.extraB ?? [], n.c.bl, n.c.al, ...n.extraA ?? []];
}
function Rs(n) {
  return new Map(Tn(n).map((t) => [t.wall.id, Fs(t)]));
}
function Ci(n, t) {
  const e = [];
  for (let i = 0; i < n.length; i++) {
    const s = n[i], o = n[(i + 1) % n.length], r = t(s), a = t(o);
    r >= 0 && e.push(s), r >= 0 != a >= 0 && e.push(M(s, S(C(o, s), r / (r - a))));
  }
  return e;
}
function zs(n, t = () => !0) {
  return Ds(n, Tn(n), t);
}
function Ds(n, t, e) {
  const i = /* @__PURE__ */ new Map();
  for (const s of t) {
    const o = Fs(s), r = n.openings.filter((c) => c.wallId === s.wall.id && !c.invalid && e(c)).sort((c, f) => c.offset - f.offset), a = (c) => Y(C(c, s.f.a), s.f.dir), l = [];
    let u = -1 / 0;
    for (const c of r)
      l.push([u, c.offset]), u = Math.max(u, c.offset + c.width);
    l.push([u, 1 / 0]);
    const d = [];
    for (const [c, f] of l) {
      if (f <= c) continue;
      let h = o;
      c > -1 / 0 && (h = Ci(h, (p) => a(p) - c)), f < 1 / 0 && (h = Ci(h, (p) => f - a(p))), h.length >= 3 && Math.abs(Kt(h)) > Lr && d.push(h);
    }
    i.set(s.wall.id, d);
  }
  return i;
}
const mn = (n) => [n.map((t) => [t.x, t.y])];
function Bs(n) {
  const t = n.map(([s, o]) => ({ x: s, y: o })), e = t[0], i = t[t.length - 1];
  return t.length > 1 && e.x === i.x && e.y === i.y && t.pop(), t;
}
function Rr(n, t) {
  const e = Tn(n, Or), i = [...Ds(n, e, () => !0).values()].flat();
  return Hs(i) ?? Us(i.map(wn));
}
const wn = (n) => n.map((t) => ({ x: Math.round(t.x * 1e3) / 1e3, y: Math.round(t.y * 1e3) / 1e3 }));
function Hs(n) {
  const t = n.map(mn);
  if (t.length === 0) return [];
  try {
    return Ps.union(t[0], ...t.slice(1)).map((e) => e.map(Bs));
  } catch {
    return null;
  }
}
function Us(n) {
  return Hs(n) ?? n.map((t) => [t.map((e) => ({ x: e.x, y: e.y }))]);
}
const zr = (n) => n === "opening", Dr = (n) => n.passesLight ?? zr(n.kind), Br = (n) => n === "opening", Hr = (n) => n.passesPir ?? Br(n.kind), Vs = 2, Pi = Math.ceil(360 / Vs), Ii = 1e-4, Ur = 1e-9, Ni = 1e-9, Vr = {
  light: Dr,
  motion: Hr
};
function Ws(n, t) {
  const e = [];
  for (const i of Us([...zs(n, Vr[t]).values()].flat()))
    for (const s of i)
      for (let o = 0; o < s.length; o++) e.push([s[o], s[(o + 1) % s.length]]);
  return e;
}
function Fn(n, t, e) {
  return t.filter(([i, s]) => Me(n, i, s) <= e);
}
function Ze(n) {
  return n < -Math.PI ? n + 2 * Math.PI : n >= Math.PI ? n - 2 * Math.PI : n;
}
function Wr(n, t, e) {
  const i = Fn(n, t, e), s = [];
  for (let v = 0; v < Pi; v++) s.push(-Math.PI + 2 * Math.PI * v / Pi);
  const o = e * 1.05;
  for (const v of i)
    for (const g of v) {
      if (D(n, g) > o) continue;
      const _ = Math.atan2(g.y - n.y, g.x - n.x);
      s.push(Ze(_ - Ii), Ze(_), Ze(_ + Ii));
    }
  s.sort((v, g) => v - g);
  const r = i.length, a = new Float64Array(r), l = new Float64Array(r), u = new Float64Array(r), d = new Float64Array(r);
  i.forEach(([v, g], _) => {
    a[_] = v.x - n.x, l[_] = v.y - n.y, u[_] = g.x - v.x, d[_] = g.y - v.y;
  });
  const c = [], f = [];
  let h = NaN;
  for (const v of s) {
    if (v === h) continue;
    h = v;
    const g = Math.cos(v), _ = Math.sin(v);
    let k = e, A = -1;
    for (let P = 0; P < r; P++) {
      const I = g * d[P] - _ * u[P];
      if (Math.abs(I) < 1e-12) continue;
      const T = (a[P] * d[P] - l[P] * u[P]) / I;
      if (!(T > Ur && T < k)) continue;
      const F = (a[P] * _ - l[P] * g) / I;
      F < -Ni || F > 1 + Ni || (k = T, A = P);
    }
    const $ = { x: n.x + g * k, y: n.y + _ * k }, E = c.length;
    if (!(E > 0 && c[E - 1].x === $.x && c[E - 1].y === $.y)) {
      if (A >= 0 && E >= 2 && f[E - 1] === A && f[E - 2] === A) {
        c[E - 1] = $;
        continue;
      }
      c.push($), f.push(A);
    }
  }
  const p = c[0], m = c[c.length - 1];
  return c.length > 1 && p.x === m.x && p.y === m.y && c.pop(), c;
}
const Ti = /* @__PURE__ */ new WeakMap();
function jr(n, t) {
  let e = Ti.get(n.walls);
  e || Ti.set(n.walls, e = /* @__PURE__ */ new WeakMap());
  let i = e.get(n.nodes);
  i || e.set(n.nodes, i = /* @__PURE__ */ new WeakMap());
  let s = i.get(n.openings);
  return s || i.set(n.openings, s = {}), s[t] ?? (s[t] = Ws(n, t));
}
const qr = 32, Fi = 128;
function we(n) {
  const t = n * Math.PI / 180;
  return { x: Math.cos(t), y: -Math.sin(t) };
}
function js(n) {
  return Math.atan2(-n.y, n.x) * 180 / Math.PI;
}
function qs(n, t, e, i) {
  const s = n.walls.find((u) => u.id === t);
  if (!s) return null;
  let o;
  try {
    o = Le(n, s);
  } catch {
    return null;
  }
  const r = W(o.dir), a = e === "left" ? r : S(r, -1), l = e === "left" ? o.leftOff : o.rightOff;
  return { pt: M(M(o.a, S(o.dir, i)), S(a, l)), normal: a };
}
function Gr(n, t, e, i) {
  var s;
  return ((s = qs(n, t, e, i)) == null ? void 0 : s.pt) ?? null;
}
function dt(n, t) {
  const e = t.placement;
  if (e.mode === "none") return null;
  if (e.mode === "free") return { pt: { x: e.x, y: e.y }, dir: we(e.rotation) };
  const i = qs(n, e.wallId, e.side, e.offset);
  if (!i) return null;
  const s = i.normal, o = t.props;
  if (o.kind === "equipment") {
    const r = o.shape === "circle" ? o.diameter / 2 : o.depth / 2;
    return { pt: M(i.pt, S(s, r)), dir: W(s), normal: s };
  }
  return { pt: i.pt, dir: e.aim ? we(js(s) + e.aim) : s, normal: s };
}
function Gs(n, t) {
  const e = [];
  for (let i = 0; i < Fi; i++) e.push(M(n, S(we(360 * i / Fi), t)));
  return e;
}
function Ri(n, t, e, i) {
  if (e >= 360) return Gs(n, i);
  const s = Math.max(1, Math.ceil(e / 90 * qr)), o = js(t) - e / 2, r = [n];
  for (let a = 0; a <= s; a++) r.push(M(n, S(we(o + e * a / s), i)));
  return r;
}
const Zr = {
  wall_light: "light",
  ceiling_light: "light",
  motion_sensor: "motion"
};
function Oe(n) {
  return Zr[n] ?? null;
}
const Xr = (n) => Oe(n.kind) !== null;
function Yr(n, t) {
  const e = t.props;
  if (!Xr(e)) return null;
  const i = dt(n, t);
  if (!i) return null;
  switch (e.kind) {
    case "wall_light":
      return e.coneAngle > 0 && e.coneRange > 0 ? Ri(i.pt, i.dir, e.coneAngle, e.coneRange) : null;
    case "motion_sensor":
      return e.zoneAngle > 0 && e.zoneRange > 0 ? Ri(i.pt, i.dir, e.zoneAngle, e.zoneRange) : null;
    case "ceiling_light":
      return e.poolRadius !== null && e.poolRadius > 0 ? Gs(i.pt, e.poolRadius) : null;
  }
}
function Kr(n) {
  return n.normal ? M(n.pt, n.normal) : n.pt;
}
function zi(n, t) {
  let e = !1;
  for (const [i, s] of t)
    i.y > n.y != s.y > n.y && n.x < i.x + (n.y - i.y) * (s.x - i.x) / (s.y - i.y) && (e = !e);
  return e;
}
function Qr(n, t, e) {
  const i = C(t, n);
  for (const [s, o] of e) {
    const r = C(o, s), a = C(s, n), l = q(i, r);
    if (Math.abs(l) < 1e-12) continue;
    const u = q(a, r) / l, d = q(a, i) / l;
    if (u >= 0 && u <= 1 && d >= 0 && d <= 1) return !0;
  }
  return !1;
}
const Di = 0.5, Jr = 3, ta = 1e-4;
function ea(n, t, e) {
  const i = dt(n, t);
  if (!i) return null;
  const s = Kr(i), o = t.placement;
  if (o.mode !== "wall") return s;
  const r = ($) => zi($, e) || Fn($, e, Di).length > 0;
  if (!r(s)) return s;
  const a = Le(n, n.walls.find(($) => $.id === o.wallId)), l = i.normal, u = ($) => Math.abs(Y(C($, i.pt), l)) <= ta, d = ([$, E]) => S(M($, E), 0.5), c = e.filter(($) => u($[0]) && u($[1]) && D($[0], $[1]) > 1e-9 && !zi(M(d($), S(l, Di)), e)), f = ($) => Y(C($, a.a), a.dir), h = ([$, E]) => Math.max(0, Math.min(f($), f(E)) - o.offset, o.offset - Math.max(f($), f(E))), p = Math.min(...c.map(h)), m = c.filter(($) => h($) <= p + 1e-6).map(($) => M(d($), l)), v = ($) => m.some((E) => !Qr($, E, e)), g = Jr * Math.max(...n.walls.map(($) => $.thickness)) + 2, _ = [];
  for (const [$, E] of e) {
    const P = C(E, $), I = C($, s), T = q(a.dir, P);
    if (Math.abs(T) < 1e-12) continue;
    const F = q(I, a.dir) / T;
    if (F < -1e-9 || F > 1 + 1e-9) continue;
    const B = q(I, P) / T, H = D($, E) / Math.abs(T);
    _.push(B - H, B + H);
  }
  const k = o.offset <= a.len / 2 ? 1 : -1, A = _.filter(($) => Math.abs($) <= g).sort(($, E) => Math.abs($) - Math.abs(E) || Math.sign(E) * k - Math.sign($) * k);
  for (const $ of A) {
    const E = M(s, S(a.dir, $));
    if (!r(E) && v(E)) return E;
  }
  return null;
}
const na = 1 / Math.cos(Vs / 2 * (Math.PI / 180));
function ia(n, t, e = Ws) {
  const i = Yr(n, t), s = Oe(t.props.kind);
  if (!i || !s) return [];
  const o = e(n, s), r = ea(n, t, o);
  if (!r) return [];
  const a = Math.max(...i.map((c) => D(c, r))) * na, l = Fn(r, o, a);
  if (l.length === 0) return [i];
  const u = Wr(r, l, a);
  let d;
  try {
    d = Ps.intersection(mn(wn(i)), mn(wn(u)));
  } catch {
    return [u];
  }
  return d.flatMap((c) => c.map(Bs));
}
function sa(n, t, e, i) {
  const s = dt(n, t);
  if (!s) return !1;
  const o = t.props;
  if (o.kind === "ceiling_light" && o.shape === "linear") {
    const a = Math.max(-o.length / 2, Math.min(o.length / 2, Y(C(e, s.pt), s.dir)));
    return D(M(s.pt, S(s.dir, a)), e) <= i;
  }
  if (o.kind === "ceiling_light" && o.shape === "round") return D(s.pt, e) <= o.diameter / 2 + i;
  if (o.kind !== "equipment") return D(s.pt, e) <= i;
  if (o.shape === "circle") return D(s.pt, e) <= o.diameter / 2 + i;
  const r = C(e, s.pt);
  return Math.abs(Y(r, s.dir)) <= o.width / 2 + i && Math.abs(Y(r, W(s.dir))) <= o.depth / 2 + i;
}
function oa(n, t, e) {
  const i = n.devices;
  for (const s of [!1, !0])
    for (let o = i.length - 1; o >= 0; o--)
      if (i[o].props.kind === "equipment" === s && sa(n, i[o], t, e)) return i[o].id;
  return null;
}
const ra = 60;
function aa(n, t, e) {
  if (!Sr.has(t.props.kind)) return null;
  const i = dt(n, t);
  return i ? { from: i.pt, to: M(i.pt, S(i.dir, ra / e)) } : null;
}
const la = 1, ca = 1e-6;
function ua(n, t) {
  switch (t.kind) {
    case "free":
      return { x: t.x, y: t.y };
    case "node": {
      const e = n.nodes.find((i) => i.id === t.nodeId);
      return e ? { x: e.x, y: e.y } : null;
    }
    case "wall": {
      const e = Pr(n, t.wallId);
      return e === null ? null : Gr(n, t.wallId, t.side, Math.max(0, Math.min(e, t.offset)));
    }
  }
}
function nt(n, t) {
  const e = t.shape;
  return e.kind === "walls" ? e.outline : e.vertices.map((i) => ua(n, i) ?? { x: i.x, y: i.y });
}
function da(n, t) {
  const e = nt(n, t);
  return e.length < 3 ? null : Math.round(Math.abs(Kt(e)) / 1e5) / 10;
}
function Ce(n, t) {
  return me(t, n) || n.some((e, i) => Me(t, e, n[(i + 1) % n.length]) <= la);
}
const ha = (n, t) => !(n.zoneBlacklist ?? []).includes(t);
function fa(n, t) {
  const e = n.zones.find((o) => o.id === t);
  if (!e) return [];
  const i = nt(n, e), s = [];
  for (const o of n.devices) {
    const r = dt(n, o);
    r && Ce(i, r.pt) && s.push({ device: o, participates: ha(o, t) });
  }
  return s;
}
function pa(n) {
  const t = n.length;
  if (t === 0) return { x: 0, y: 0 };
  const e = Kt(n);
  if (Math.abs(e) > ca) {
    let i = 0, s = 0;
    for (let r = 0; r < t; r++) {
      const a = n[r], l = n[(r + 1) % t], u = a.x * l.y - l.x * a.y;
      i += (a.x + l.x) * u, s += (a.y + l.y) * u;
    }
    const o = { x: i / (6 * e), y: s / (6 * e) };
    if (me(o, n)) return o;
  }
  return {
    x: n.reduce((i, s) => i + s.x, 0) / t,
    y: n.reduce((i, s) => i + s.y, 0) / t
  };
}
const Xe = 32;
function Bi(n, t) {
  let e = 1 / 0;
  for (const i of t) for (let s = 0; s < i.length; s++) e = Math.min(e, Me(n, i[s], i[(s + 1) % i.length]));
  return e;
}
function ga(n) {
  const t = n.zones.map((s) => nt(n, s)), e = t.map((s) => Math.abs(Kt(s))), i = /* @__PURE__ */ new Map();
  return n.zones.forEach((s, o) => {
    const r = t[o];
    if (r.length < 3) return;
    const a = t.filter((m, v) => v !== o && m.length >= 3 && e[v] < e[o] && m.every((g) => Ce(r, g))), l = pa(r);
    if (a.length === 0) {
      i.set(s.id, l);
      return;
    }
    const u = r.map((m) => m.x), d = r.map((m) => m.y), c = Math.min(...u), f = Math.min(...d), h = Math.max(Math.max(...u) - c, Math.max(...d) - f) / Xe;
    let p = null;
    for (let m = c + h / 2; m < c + h * Xe; m += h)
      for (let v = f + h / 2; v < f + h * Xe; v += h) {
        const g = { x: m, y: v };
        if (!me(g, r) || a.some((k) => me(g, k))) continue;
        const _ = Math.min(Bi(g, [r]), Bi(g, a));
        (!p || _ > p.d) && (p = { p: g, d: _ });
      }
    i.set(s.id, (p == null ? void 0 : p.p) ?? l);
  }), i;
}
const ma = {
  "tool.select": "Select",
  "tool.box": "Box",
  "tool.wall": "Wall",
  "tool.door": "Door",
  "tool.window": "Window",
  "tool.opening": "Opening",
  "tool.zone": "Zone",
  "tool.device-select": "Select",
  "tool.ceiling_light": "Ceiling light",
  "tool.wall_light": "Wall light",
  "tool.motion_sensor": "Motion sensor",
  "tool.illuminance_sensor": "Illuminance sensor",
  "tool.wall_switch": "Wall switch",
  "tool.valve": "Valve",
  "tool.leak_sensor": "Leak sensor",
  "tool.smart_button": "Smart button",
  "tool.socket": "Socket",
  "tool.virtual_switch": "Virtual switch",
  "tool.equipment": "Device",
  "tool.climate_sensor": "Climate sensor",
  "tool.exhaust_fan": "Exhaust fan",
  "tool.speaker": "Speaker",
  "tool.binding-select": "Select",
  "tool.zone-pick": "Select",
  "tool.power-select": "Select",
  "tool.power-device": "Device",
  "tool.power-bus": "Bus",
  "tool.power-battery": "Battery",
  "tool.power-pv": "PV field",
  "tool.power-transfer": "Transfer switch",
  "tool.power-remainder": "Remainder",
  "mode.plan": "Plan",
  "mode.equipment": "Equipment",
  "mode.binding": "Binding",
  "mode.power": "Power",
  "mode.automation": "Automation",
  "steps.label": "Setup steps",
  "steps.app": "Plan Studio",
  "steps.wall": "{n} wall",
  "steps.walls": "{n} walls",
  "steps.device": "{n} device",
  "steps.devices": "{n} devices",
  "steps.zone": "{n} zone",
  "steps.zones": "{n} zones",
  "steps.invalid": "{n} invalid",
  "steps.block": "{n} block",
  "steps.blocks": "{n} blocks",
  "steps.bound": "{b} of {n} bound",
  "steps.rule": "{n} rule",
  "steps.rules": "{n} rules",
  "steps.back": "Back: {step}",
  "steps.next": "Next: {step}",
  "steps.nextUnbound": "Next unbound device",
  "binding.show": "Show devices",
  "binding.filter.unbound": "Not bound",
  "binding.filter.bound": "Bound",
  "binding.filter.all": "All",
  "binding.search": "Filter devices",
  "binding.allBound": "Every device is bound.",
  "binding.noneBound": "No bound devices yet.",
  "binding.noMatch": "No devices match this filter.",
  "binding.noDevices": "No devices on the plan yet. Place them in the Equipment step.",
  "binding.pick": "Pick a device on the plan or in the list, or press Next unbound device.",
  "binding.collapse": "Collapse the device list",
  "binding.expand": "Expand the device list",
  "binding.reload": "Reload from Home Assistant",
  "binding.showAll": "Show all",
  "binding.missing": "This entity is not in Home Assistant any more. Pick another one or clear the field.",
  "binding.unavailable": "Unavailable in Home Assistant",
  "binding.alsoBound": "Also bound to: {names}",
  "binding.notBound": "{n} not bound",
  "binding.registryError": "Couldn't load the Home Assistant registries: {error}",
  "binding.onOff": "On / Off",
  "binding.slot": "Button",
  "binding.singleButton": "— (single button)",
  "binding.event": "Event",
  "binding.eventOther": "Other…",
  "binding.separateOff": "Separate Off",
  "binding.autoEnabled": "Auto",
  "binding.autoByDoubleToggle": "Auto by double toggle",
  "binding.window": "Window, s",
  "binding.duplicate": "Two triggers of this device are identical; the first one (On, Off, Auto) wins.",
  "role.control": "Control",
  "role.control.equipment": "Switch",
  "role.motion": "Motion",
  "role.illuminance": "Illuminance",
  "role.temperature": "Temperature",
  "role.humidity": "Humidity",
  "role.state": "State",
  "role.leak": "Leak",
  "role.sun": "Sun",
  "daylight.night": "night",
  "daylight.twilight": "twilight",
  "daylight.day": "day",
  "daylight.noData": "no data",
  "daylight.bySun": "(sun)",
  "role.power": "Power",
  "role.on": "On",
  "role.off": "Off",
  "role.auto": "Auto",
  "role.voltage": "Voltage",
  "role.power_in": "Input power",
  "role.power_out": "Output power",
  "role.player": "Player",
  "role.voice": "Voice",
  "output.last": "Last event: {event}, {time}",
  "output.none": "No events yet",
  "output.errorNotConfigured": "Status: error, not configured",
  "output.errorUnavailable": "Status: error, unavailable ({entities})",
  "output.notSaved": "Not saved yet",
  "output.noLive": "Live state is not available.",
  "bindstatus.bound": "Bound",
  "bindstatus.partial": "Partly bound",
  "bindstatus.unbound": "Not bound",
  "bindstatus.missing": "Entity missing in Home Assistant",
  "zones.default": "Zone",
  "zones.kind.walls": "By walls",
  "zones.kind.polygon": "Polygon",
  "zones.method": "Method",
  "zones.hint.walls": "Click inside closed walls: the zone follows them.",
  "zones.hint.polygon": "Click to add a vertex. Close with Enter or a click on the first vertex. Vertices snap to wall corners and faces, other zones and the grid.",
  "zones.noLoop": "Click inside closed walls, or use Polygon",
  "zones.automation": "Takes part in automation",
  "zones.outline": "Outline",
  "zones.list": "Zones ({n})",
  "zones.inside": "Devices inside ({n})",
  "zones.keepOutline": "Keep outline as a polygon",
  "zones.minVertices": "A zone needs at least 3 vertices.",
  "zones.participates": "Participates",
  "zones.noMembers": "No devices inside.",
  "zones.delete": "Delete zone",
  "zones.filter": "Filter zones",
  "zones.invalid.broken": "The walls no longer close this zone.",
  "zones.invalid.lost": "A vertex lost its wall or corner: drag it to place it again.",
  "zones.invalid.beyond": "A vertex lies beyond the end of its wall.",
  "power.kind.grid": "Grid",
  "power.kind.device": "Device",
  "power.kind.bus": "Bus",
  "power.kind.battery": "Battery",
  "power.kind.pv": "PV field",
  "power.kind.transfer": "Transfer switch",
  "power.kind.remainder": "Other",
  "power.missing": "Device missing",
  "power.planDevice": "On the plan",
  "power.loss": "Loss",
  "power.in": "In",
  "power.out": "Out",
  "power.soc": "SOC",
  "power.hint.disagree": "meters disagree",
  "power.hint.none": "no reports yet",
  "power.hint.every": "every ~{period}",
  "power.hint.last": "last {age} ago",
  "power.hint.next": "next in ~{left}",
  "power.hint.overdue": "next expected {over} ago",
  "power.absorbed.one": "incl. {name}",
  "power.absorbed.many": "incl. {n} without data",
  "power.alert.unavailable": "No data: {entity}",
  "power.alert.missingDevice": "Device missing",
  "power.alert.disagree": "Meters disagree",
  "power.switch.on": "On",
  "power.switch.off": "Off",
  "power.switch.unknown": "Unknown",
  "power.readOnly": "read-only",
  "power.gridKeep": "The grid source cannot be deleted",
  "power.pickDevice": "Pick a device in the list first",
  "power.help.select": "Drag from a port to a port or a bus to add a wire. Drag a block to move it.",
  "power.help.place": "Click on the canvas to place the block.",
  "power.enableOutput": "Enable output",
  "power.help.device": "Pick a device in the list, then click on the canvas.",
  "power.err.missing": "This port or bus no longer exists",
  "power.err.same-block": "A wire cannot join two ports of one block",
  "power.err.direction": "A wire must join an output to an input",
  "power.err.port-taken": "This port already has a wire",
  "power.err.dc-mismatch": "This wire would join a battery or PV line to a different line",
  "power.err.second-remainder": "This bus already feeds a remainder",
  "power.err.loop": "This wire would close a loop",
  "power.title.grid": "Grid source",
  "power.title.device": "Device",
  "power.title.bus": "Bus",
  "power.title.battery": "Battery",
  "power.title.pv": "PV field",
  "power.title.transfer": "Transfer switch",
  "power.title.remainder": "Remainder",
  "power.pick": "Select a block or a wire to edit it.",
  "power.noDevices": "No devices left to place. Devices, sockets and anything with a power or control binding are listed until they are in the schematic; New device adds one.",
  "power.field.power": "Power",
  "power.field.batteryPower": "Power (+ charging)",
  "power.field.voltage": "Voltage",
  "power.field.soc": "SOC",
  "power.boundHint": "Bound in the Binding step",
  "power.form": "Form",
  "power.form.2in1out": "2 inputs → 1 output",
  "power.form.1in2out": "1 input → 2 outputs",
  "power.position": "Position",
  "power.positionHint": "Set live; not saved with the plan.",
  "power.orientation": "Orientation",
  "power.orientation.h": "Horizontal",
  "power.orientation.v": "Vertical",
  "power.busLength": "Length",
  "power.busThickness": "Thickness",
  "power.autoPorts": "Auto ports",
  "power.wire": "Wire",
  "power.wire.from": "From",
  "power.wire.to": "To",
  "power.wire.power": "Power",
  "zones.invalid.crossing": "The outline crosses itself: move a vertex.",
  "device.ceiling_light": "Ceiling light",
  "device.wall_light": "Wall light",
  "device.motion_sensor": "Motion sensor",
  "device.illuminance_sensor": "Illuminance sensor",
  "device.wall_switch": "Wall switch",
  "device.valve": "Valve",
  "device.leak_sensor": "Leak sensor",
  "device.smart_button": "Smart button",
  "device.socket": "Socket",
  "device.virtual_switch": "Virtual switch",
  "virtual.state": "State: {s}",
  "virtual.hint": "Kept by Plan Studio, not by Home Assistant: it has no entity to bind. Automations switch it and read it, for example to block a light.",
  "device.equipment": "Device",
  "device.climate_sensor": "Climate sensor",
  "device.exhaust_fan": "Exhaust fan",
  "device.speaker": "Speaker",
  "device.phone": "Phone",
  "speaker.hint": "Player plays files and says text; the Voice (a text-to-speech entity) is only needed to say text.",
  "phone.notify": "Notify service",
  "phone.pick": "Pick a service…",
  "phone.missing": "Home Assistant no longer offers this service.",
  "phone.noServices": "Home Assistant offers no notify services.",
  "phone.hint": "Rules push a message to this phone through the notify service. It is not on the plan.",
  "devices.unplaced": "Not on the plan",
  "devices.new": "New device",
  "devices.newVirtual": "New virtual switch",
  "devices.newSpeaker": "New speaker",
  "devices.newPhone": "New phone",
  "deviceRole.meter": "Meter",
  "deviceRole.switch": "Switch",
  "deviceRole.metered-switch": "Metered switch",
  "deviceRole.dummy": "Dummy",
  "plan.default": "Plan",
  "plan.name": "Plan name",
  "plan.copySuffix": "(copy)",
  "load.loading": "Loading…",
  "load.error": "Failed to load the plan",
  "load.oldServer": "Plan Studio on the server is older than this page: restart Home Assistant, then reload.",
  "walltype.label": "Wall type",
  "walltype.bearing": "Load-bearing",
  "walltype.partition": "Partition",
  "walltype.railing": "Railing",
  "walltype.fence": "Fence",
  "action.undo": "Undo",
  "action.redo": "Redo",
  "action.save": "Save",
  "action.delete": "Delete",
  "action.cancel": "Cancel",
  "action.retry": "Retry",
  "update.notice": "Plan Studio was updated on the server ({version}). Reload the page to use it.",
  "update.reload": "Reload",
  // Dashboard cards
  "card.plan.name": "Plan Studio: plan",
  "card.plan.description": "The floor plan with the live state of its devices.",
  "card.badConfig": "Invalid card configuration: expected an object.",
  "card.loading": "Loading…",
  "card.noPlans": "No plan yet: create one in Plan Studio",
  "card.notFound": "Plan not found",
  "card.empty": "The plan is empty",
  "card.updated": "Plan Studio was updated: reload the page",
  "card.error.line": "{name}: {reason}",
  "card.confirm.on": "Switch on {name}?",
  "card.confirm.off": "Switch off {name}?",
  "card.confirm.onAction": "Switch on",
  "card.confirm.offAction": "Switch off",
  "card.confirm.cancel": "Cancel",
  "card.confirm.boilerAuto": '"{rule}" is in auto: switching by hand makes it manual.',
  "card.error.not_allowed": "cannot be switched from here",
  "card.error.unauthorized": "not allowed for this user",
  "card.error.unavailable": "no data from the device",
  "card.error.not_ready": "Home Assistant is still starting",
  "card.editor.plan": "Plan",
  "card.editor.firstPlan": "First plan",
  "card.editor.missing": "{id} (missing)",
  "card.editor.title": "Title",
  "card.editor.cones": "Cones & zones",
  "card.editor.rows": "Shown rows",
  "card.modes.name": "Plan Studio: modes and switches",
  "card.modes.description": "Auto / manual buttons for the automations with a mode, and the virtual switches.",
  "card.modes.empty": "Nothing to show: no automation with a mode and no virtual switch",
  "card.modes.allHidden": "Every row is hidden in the card settings",
  "card.modes.state": "{mode} · {device}",
  "card.modes.auto": "auto",
  "card.modes.manual": "manual",
  "card.modes.alwaysAuto": "always auto",
  "card.modes.noSensors": "{mode} (no sensors)",
  "card.modes.disabled": "disabled",
  "card.modes.pending": "…",
  "card.modes.on": "on",
  "card.modes.off": "off",
  "card.modes.noData": "no data",
  "card.modes.mode": "Mode",
  "card.modes.autoButton": "Auto",
  "card.modes.manualButton": "Manual",
  "card.rules.name": "Plan Studio: automations",
  "card.rules.description": "The automations with their state and last action, for one zone or all; or only those that need attention.",
  "card.rules.empty": "No automations yet",
  "card.rules.noneHere": "No automations here",
  "card.rules.allOk": "All automations are OK",
  "card.rules.pending": "…",
  "card.editor.zone": "Zone",
  "card.editor.allZones": "All",
  "card.editor.noZone": "No zone",
  "card.editor.onlyProblems": "Only problems",
  "card.power.name": "Plan Studio: power",
  "card.power.description": "The power schematic with live values: grid, inverter, battery, loads.",
  "card.power.empty": "No power schematic yet: draw one in Plan Studio",
  "card.editor.fit": "Always fit the whole schematic",
  "save.dirty": "Unsaved changes",
  "save.clean": "No changes",
  "save.saving": "Saving…",
  "save.saved": "Saved",
  "save.conflict": "Conflict",
  "save.error": "Save failed",
  "conflict.title": "The plan was changed elsewhere",
  "conflict.text": "The stored plan changed after you opened it. Your edits are still here.",
  "conflict.again": "Overwrite failed too (the plan may have been deleted). Save your work as a new plan.",
  "conflict.overwrite": "Overwrite",
  "conflict.saveAsNew": "Save as new",
  "conflict.copyRulesOff": "Rules are disabled in the copy.",
  "draft.title": "Unsaved changes found",
  "draft.text": "Restore unsaved changes from {time}?",
  "draft.restore": "Restore",
  "draft.discard": "Discard",
  "draft.banner": "Unsaved changes from {time} available",
  "draft.orphanText": "Restore unsaved plan '{name}' from {time}? It is not stored on the server.",
  "draft.orphanBanner": "Unsaved plan '{name}' from {time} available",
  "drafts.oldDiscarded": "A draft from an older version was discarded.",
  "switch.title": "Unsaved changes",
  "switch.text": "Opening another plan discards the unsaved changes of this one.",
  "switch.discard": "Discard and open",
  "plan.pick": "Open plan",
  "plan.new": "New plan",
  "plan.delete": "Delete plan",
  "new.title": "New plan",
  "new.text": "Creating a new plan discards the unsaved changes of this one.",
  "new.discard": "Discard changes",
  "rules.template.condition": "Condition",
  "rules.template.leak": "Leak protection",
  "rules.template.timer": "Timer",
  "rules.template.outside": "Outside light",
  "rules.template.beurer": "Beurer heater",
  "rules.template.motionLight": "Light motion control",
  "rules.template.control": "Load control",
  "rules.template.vent": "Wet zone ventilation",
  "vent.title": "Wet zone ventilation",
  "vent.hint": "Runs the fan while the air of the wet zone holds clearly more water than the reference sensor, and for the run-on time after it.",
  "vent.pick": "Choose...",
  "vent.sensor": "Wet zone sensor",
  "vent.than": "Compare with",
  "vent.fan": "Fan",
  "vent.above": "On above %",
  "vent.below": "Off below %",
  "vent.runon": "Run-on, min",
  "vent.pending": "{to} in {t}",
  "vent.flow.title": "Ventilation diagram",
  "vent.flow.vs": "{a} vs {b}",
  "vent.flow.margins": "on > {above} %, off < {below} %",
  "vent.flow.runon": "run-on {t}",
  "vent.flow.last": "last: {did} {at}",
  "vent.flow.kept": "last: {reason} {at}",
  "vent.problem.sensor": "Choose the wet zone sensor",
  "vent.problem.than": "Choose the sensor to compare with",
  "vent.problem.fan": "Choose the fan",
  "vent.problem.runon": "Run-on: 0 to 60 min",
  "rules.template.boiler": "Cost effective boiler",
  "rules.automations": "Automations",
  "rules.template.timed": "Timed switch",
  "timed.title": "Timed switch",
  "timed.hint": "The start event of the button switches the device on for the duration, then off (inverted: off, then on). Starting again while it runs counts the duration from then; the stop event ends a run at once. When someone else switches the device during a run, the run ends without a command.",
  "timed.button": "Button",
  "timed.device": "Device",
  "timed.minutes": "Duration, min",
  "timed.invert": "Invert (off for the duration, then on)",
  "timed.problem.button": "Choose the button",
  "timed.problem.device": "Choose the device",
  "timed.events.wall": "start: switched on, stop: switched off",
  "timed.events.start": "start: on ({e})",
  "timed.events.stop": "stop: off ({e})",
  "timed.events.noStop": "no stop",
  "timed.flow.title": "Timed switch diagram",
  "timed.flow.events": "start / stop events",
  "timed.flow.run": "Run",
  "timed.flow.running": "Running, ends in {t}",
  "timed.flow.runningNow": "Running",
  "timed.flow.idle": "Idle",
  "timed.flow.for": "on for {d}, then off",
  "timed.flow.forInvert": "off for {d}, then on",
  "timed.flow.cmd": "on, then off",
  "timed.flow.cmdInvert": "off, then on",
  "timed.flow.state": "state: {s}",
  "timed.flow.last": "last: {did} {at} ({reason})",
  "timed.flow.elsewhere": "switched {s} elsewhere {at}",
  "timed.flow.already": "{reason}: already {s} {at}",
  "timed.flow.kept": "{reason} {at}",
  "beurer.title": "Beurer heater",
  "beurer.hint": "Keeps the heating pad on while the power source draws more than the threshold. The pad has its own switch-off timer, so its socket is switched off for 5 s at the interval to restart it. A socket switched off elsewhere is switched on again.",
  "beurer.heater": "Heater",
  "beurer.source": "Power source",
  "beurer.above": "On above, W",
  "beurer.off": "Off after, s",
  "beurer.keep": "Keep without data, min",
  "beurer.every": "Re-power every, min",
  "beurer.everyNote": "0 = never",
  "beurer.problem.heater": "Choose the heater",
  "beurer.problem.source": "Choose the power source",
  "beurer.flow.title": "Beurer heater diagram",
  "beurer.flow.noData": "no data",
  "beurer.flow.kept": "no data, kept {t}",
  "beurer.flow.wants": "Wants",
  "beurer.flow.rule": "on above {w} W, off after {d}",
  "beurer.flow.repower": "Re-power",
  "beurer.flow.next": "next in {t}",
  "beurer.flow.now": "re-powering {t}",
  "beurer.flow.never": "never",
  "beurer.flow.due": "due",
  "control.title": "Load control",
  "control.hint": 'Reacts to events. A source gives "on" when it becomes true and "off" when it becomes false (NOT swaps them); a button gives what it is set up for: toggle, or on / off, and its Auto action runs "When auto". Each event runs its own list. "toggle" actions of one list work as a group: any of them on switches all off, else all on. Nothing happens at start or Save, a device that is unavailable at that moment is skipped, and a change made by a Load control rule is not an event for another one.',
  "control.sources": "Sources",
  "control.addSource": "Add a source…",
  "control.group.buttons": "Buttons",
  "control.gives": "gives {what}",
  "control.gate": "Act only when",
  "control.whenOn": "When on",
  "control.whenOff": "When off",
  "control.whenToggle": "When toggle",
  "control.auto": "When auto",
  "control.addAction": "Add an action…",
  "control.problem.sources": "Add a source",
  "control.problem.actions": "Add an action to at least one list",
  "control.flow.title": "Load control diagram",
  "control.flow.event": "Event",
  "control.flow.noEvent": "no event yet",
  "control.flow.eventLine": "{source}: {what} {at}",
  "control.flow.dropped": "dropped: gate closed",
  "control.flow.nothing": "nothing",
  "control.flow.noData": "no data",
  "control.flow.now": "now {s}",
  "control.flow.notSent": "last: not sent {at}",
  "control.gateNote": 'While this is false or unknown, "on", "toggle" and "auto" events are dropped and nothing is replayed later. "off" events always act.',
  "control.do.on": "on",
  "control.do.off": "off",
  "control.do.toggle": "toggle",
  "control.do.auto": "auto",
  "control.do.close": "close",
  "control.do.say": "say",
  "control.do.play": "play",
  "control.do.notify": "notify",
  "control.group.events": "Events",
  "control.event.auto": "entered auto",
  "control.event.manual": "entered manual",
  "control.event.done": "heating done",
  "outside.title": "Outside light",
  "outside.hint": "Switches the light on at night and off by day, by the daylight state of the sensor; optionally only after sunset and inside a time window. When someone switches the light, the rule pauses for the set minutes, then applies its current want. A light coming back from no data (a blackout) is not a switch.",
  "outside.light": "Light",
  "outside.sensor": "Daylight sensor",
  "outside.noDataNight": "No data counts as night",
  "outside.afterSunset": "Only after sunset",
  "outside.window": "Time window",
  "outside.pause": "Pause after a manual switch, min",
  "outside.pauseNote": "0 = never pause",
  "outside.problem.light": "Choose the light",
  "outside.problem.sensor": "Choose the daylight sensor",
  "outside.sun.below": "below",
  "outside.sun.above": "above",
  "outside.flow.title": "Outside light diagram",
  "outside.flow.daylight": "Daylight",
  "outside.flow.nightOrNoData": "night or no data",
  "outside.flow.countsNight": "counts as night",
  "outside.flow.sun": "Sun",
  "outside.flow.afterSunset": "after sunset",
  "outside.flow.window": "Time window",
  "outside.flow.inWindow": "In window",
  "outside.flow.outWindow": "Outside window",
  "outside.flow.endsIn": "ends in {t}",
  "outside.flow.startsIn": "starts in {t}",
  "outside.flow.wants": "Wants",
  "outside.flow.rule": "on at night{sun}{window}, else off",
  "outside.flow.ruleSun": " after sunset",
  "outside.flow.ruleWindow": " in the window",
  "outside.flow.pause": "Pause",
  "outside.flow.paused": "Paused, resumes in {t}",
  "outside.flow.noPause": "No pause",
  "outside.flow.never": "Never pauses",
  "outside.flow.ignored": "manual switches are ignored",
  "outside.flow.after": "{d} after a manual switch",
  "outside.flow.onOff": "on / off",
  "outside.flow.elsewhere": "switched {s} elsewhere {at}, {why}",
  "motionLight.title": "Light motion control",
  "motionLight.hint": "The button sets the mode: its toggle (or on / off) switches the light by hand, its Auto action hands the light to the automation. Without a button the rule is always in auto. Auto: motion on any of the sensors switches the light on (only when it is dark, if a light sensor is set) and it goes off after the time without motion, but not before the minimum on time; when the light sensor reports day (or light), the light goes off at once. While the blocking device is in its state, the light is off and motion does nothing. Without motion sensors auto does nothing. A switch of the light by other means does not change the mode.",
  "motionLight.light": "Light",
  "motionLight.sensors": "Motion sensors",
  "motionLight.addSensor": "Add a motion sensor…",
  "motionLight.blocker": "Blocked while",
  "motionLight.blockerNone": "— (never)",
  "motionLight.blockerIsOn": "is on",
  "motionLight.blockerIsOff": "is off",
  "motionLight.blockerNote": "The light goes off and motion does nothing while the device is in that state (manual is not blocked).",
  "motionLight.daylight": "Only when dark",
  "motionLight.noDaylight": "— always —",
  "motionLight.isNight": "is night",
  "motionLight.isDark": "is dark",
  "motionLight.off": "Off after, s",
  "motionLight.offNote": "without motion",
  "motionLight.minOn": "Minimum on time, s",
  "motionLight.buttons": "Buttons",
  "motionLight.addButton": "Add a button…",
  "motionLight.buttonsNote": "none = always auto",
  "motionLight.noDoubleToggle": "This switch cannot return auto: turn on Auto by double toggle in Binding.",
  "motionLight.sensorsNote": "none = auto does nothing",
  "motionLight.autoAfter": "Auto again after, min",
  "motionLight.autoAfterNote": "0 = never",
  "motionLight.presence": "Keep on while someone is present",
  "motionLight.neighbours": "Neighbours: {list}",
  "motionLight.outside": "outside",
  "motionLight.noNeighbours": "No motion sensor sees past the zone's doors or passages: this has no effect.",
  "motionLight.problem.light": "Choose the light",
  "motionLight.flow.title": "Light motion control diagram",
  "motionLight.flow.motion": "motion",
  "motionLight.flow.clear": "clear",
  "motionLight.flow.noData": "no data",
  "motionLight.stuck": "stuck: motion for 20 min without a break",
  "motionLight.flow.daylight": "Daylight",
  "motionLight.flow.wants": "Wants",
  "motionLight.flow.rule": "on at motion{dark}, off {d} after it ends",
  "motionLight.flow.ruleDark": " when dark",
  "motionLight.flow.ruleMin": ", at least {d} on",
  "motionLight.flow.offIn": "off in {t}",
  "motionLight.flow.minOn": "minimum on {t}",
  "motionLight.flow.mode": "Mode",
  "motionLight.flow.auto": "auto",
  "motionLight.flow.manual": "manual",
  "motionLight.flow.autoIn": "auto again in {t}",
  "motionLight.flow.lastAuto": "last: back to auto {at} (button)",
  "motionLight.flow.lastAutoAgain": "last: back to auto {at} (no motion)",
  "motionLight.flow.lastManualButton": "last: manual {at} (button)",
  "motionLight.flow.lastReleased": "last: switched off elsewhere {at}, waits for new motion",
  "motionLight.flow.lastFound": "last: found on {at}",
  "motionLight.flow.lastAutoOff": "last: turned off {at} (back to auto: no motion)",
  "motionLight.flow.lastAutoOffLight": "last: turned off {at} (back to auto: it is light)",
  "motionLight.flow.lastAutoOn": "last: turned on {at} (back to auto: motion)",
  "motionLight.flow.lastBlocked": "last: turned off {at} (blocked)",
  "motionLight.flow.lastUnblockedOn": "last: turned on {at} (unblocked: motion)",
  "motionLight.flow.lastUnblockedOff": "last: turned off {at} (unblocked: no motion)",
  "motionLight.flow.lastUnblockedLight": "last: turned off {at} (unblocked: not dark)",
  "motionLight.flow.lastDaylight": "last: turned off {at} (daylight)",
  "motionLight.flow.blocked": "blocked by {name}",
  "motionLight.flow.ruleDay": "off at once when daylight comes",
  "motionLight.flow.blockerNow": "now {s}",
  "motionLight.flow.noSensors": "no motion sensors: auto does nothing",
  "motionLight.flow.autoNoButton": "auto (no button)",
  "motionLight.flow.waiting": "waiting for new motion",
  "motionLight.flow.held": "held: nobody left (ends in {until})",
  "motionLight.flow.left": "left: {name}",
  "motionLight.flow.byButton": "back to auto: a button's Auto action",
  "leak.title": "Leak protection",
  "leak.hint": "Any wet leak sensor closes every valve. While a sensor is still wet, a valve opened by anyone is closed again at once. Valves are never opened automatically.",
  "leak.sensors": "Leak sensors",
  "leak.valves": "Valves",
  "leak.addSensor": "Add leak sensor...",
  "leak.addValve": "Add valve...",
  "leak.remove": "Remove",
  "leak.problem.sensors": "Add at least one leak sensor",
  "leak.problem.valves": "Add at least one valve",
  "leak.yes": "yes",
  "leak.no": "no",
  "leak.state.open": "open",
  "leak.state.closed": "closed",
  "leak.flow.title": "Leak protection diagram",
  "leak.flow.leak": "Leak",
  "leak.flow.any": "any sensor wet",
  "leak.flow.close": "close on leak",
  "leak.flow.reclosed": "re-closed {at}",
  "leak.flow.addSensor": "Add a leak sensor",
  "leak.flow.addValve": "Add a valve",
  "boiler.title": "Cost effective boiler",
  "boiler.hint": "With a button, a press switches the boiler by hand (manual) and its Auto action starts auto; in auto it heats until its power drops to 0 W, then the mode returns to manual. Without a button the rule is always in auto: the relay stays on after the water is hot (the boiler's own thermostat does the rest), and a relay switched by other means is switched back. With a power limit the boiler is off while the grid has no data or the grid power plus the boiler power would exceed the limit, and 15 s after that.",
  "boiler.device": "Boiler",
  "boiler.button": "Button",
  "boiler.noButton": "none = always auto",
  "boiler.buttonNone": "— (none)",
  "boiler.limitOn": "Power limit",
  "boiler.grid": "Grid",
  "boiler.missingGrid": "(missing grid block)",
  "boiler.limit": "Limit, W",
  "boiler.nominal": "Boiler power, W",
  "boiler.problem.device": "Choose the boiler",
  "boiler.problem.grid": "Choose the grid block",
  "boiler.mode.auto": "auto",
  "boiler.mode.manual": "manual",
  "boiler.phase.heating": "heating",
  "boiler.phase.heatingCheck": "heating, power check in {t}",
  "boiler.phase.waiting": "waiting {t}",
  "boiler.phase.blackout": "blackout",
  "boiler.phase.limit": "power limit",
  "boiler.phase.done": "heating done",
  "boiler.flow.title": "Boiler diagram",
  "boiler.flow.gridPower": "grid power",
  "boiler.flow.settling": "limit not judged until the meters report ({left})",
  "boiler.flow.headroom": "Headroom",
  "boiler.flow.formula": "grid + {nominal} - boiler",
  "boiler.flow.formulaOff": "grid + {nominal} - 0 (relay off)",
  "boiler.flow.ok": "ok",
  "boiler.flow.over": "over the limit",
  "boiler.flow.notJudged": "not judged",
  "boiler.flow.mode": "Mode",
  "boiler.flow.button": "button: {name}",
  "boiler.flow.relay": "Relay",
  "boiler.flow.power": "Boiler power",
  "boiler.flow.nominal": "nominal {w} W",
  "boiler.flow.done": "done at ≤ 1 W",
  "rules.problem.boiler-auto": "This button has no Auto action: enable it in the button's properties",
  "rules.problem.control-auto": "When auto needs a smart button source with an Auto action",
  "rules.problem.boiler": "Boiler: a boiler (a button is optional; a picked one must not be the boiler and needs an Auto action); Limit and Boiler power above 0 W.",
  "rules.problem.outside": "Outside light: pick a light that can be switched on and a different daylight sensor, a time window with different From and To, and a pause of 0 to 1440 minutes.",
  "rules.problem.motionLight": "Light motion control: pick a light that can be switched on and off, buttons and motion sensors each only once, and whole numbers in range.",
  "rules.problem.beurer": "Beurer heater: pick a heater that can be switched on and a different device with a Power binding, a threshold above 0 W, and whole minutes 0 to 1440.",
  "rules.problem.control": "Load control: every source once; a device once per list; a device the rule switches cannot also be its source; toggle, on and off for devices that can be switched, close for valves.",
  "rules.problem.timed": "Timed switch: pick a button and a different device that can be switched on, and a duration of 1 to 1440 minutes.",
  "rules.problem.leak": "Leak protection: at least one leak sensor and one valve, each listed once.",
  "rules.problem.vent": "Ventilation: two different climate sensors, a fan, On above > 0 and Off below from 0 to On above.",
  "rules.noZone": "Rules without a zone",
  "rules.hint": "Click a zone on the plan to see its rules.",
  "rules.empty": "No rules here yet. Start one from a template on the left.",
  "rules.orphan": "zone removed",
  "rules.edit": "Edit",
  "rules.delete": "Delete",
  "rules.verdict.true": "Condition true",
  "rules.verdict.false": "Condition false",
  "rules.verdict.unknown": "Condition unknown",
  "rules.status.ok": "OK",
  "rules.status.disabled": "Disabled",
  "rules.status.waiting": "Waiting for data",
  "rules.status.error": "Error",
  "rules.error.notConfirmed": "not confirmed by the device",
  "rules.error.switchedBack": "the device switched back",
  "rules.error.virtualLoop": "virtual switch loop: changes refused for 10 s",
  "rules.unsaved": "Not saved yet",
  "rules.unsavedChanges": "Unsaved changes",
  "rules.noTrace": "Waiting for live state",
  "live.noTrigger": "{action}: no trigger",
  "live.mode.autoOn": "auto: on",
  "live.mode.autoOff": "auto: off",
  "rules.unknown1": "1 input without data",
  "rules.unknownN": "{n} inputs without data",
  "rules.did.on": "turned on",
  "rules.did.off": "turned off",
  "rules.did.open": "opened",
  "rules.did.close": "closed",
  "rules.did.say": "said",
  "rules.did.play": "played",
  "rules.did.notify": "notified",
  "rules.last.elsewhere": "{target} switched {s} elsewhere {at}",
  "rules.last.already": "{target} already {s} {at}",
  "motionLight.row.auto": "{target} back to auto {at} (button)",
  "motionLight.row.autoAgain": "{target} back to auto {at} (no motion)",
  "motionLight.row.manualButton": "{target} manual {at} (button)",
  "motionLight.row.releasedOff": "{target} switched off elsewhere {at}: waits for new motion",
  "motionLight.row.found": "{target} found on {at}",
  "motionLight.row.autoOff": "{target} turned off {at} (back to auto: no motion)",
  "motionLight.row.autoOffLight": "{target} turned off {at} (back to auto: it is light)",
  "motionLight.row.autoOn": "{target} turned on {at} (back to auto: motion)",
  "motionLight.row.blocked": "{target} turned off {at} (blocked)",
  "motionLight.row.unblockedOn": "{target} turned on {at} (unblocked: motion)",
  "motionLight.row.unblockedOff": "{target} turned off {at} (unblocked: no motion)",
  "motionLight.row.unblockedLight": "{target} turned off {at} (unblocked: not dark)",
  "motionLight.row.daylight": "{target} turned off {at} (daylight)",
  "motionLight.noAutoNote": 'No button here has an Auto action and "Auto again after" is 0: after a press the rule stays manual until it is changed.',
  "rules.last.kept": "{target} {reason} {at}",
  "action.ok": "OK",
  "rules.dialog.new": "New rule",
  "rules.dialog.edit": "Edit rule",
  "rules.name": "Name",
  "rules.namePlaceholder": "Rule name",
  "rules.combine": "Condition",
  "rules.combine.any": "Any input is active",
  "rules.combine.all": "All inputs are active",
  "rules.inputs": "Inputs",
  "rules.addInput": "Add input...",
  "rules.groupDevices": "Devices",
  "rules.groupRules": "Rules",
  "rules.noInputs": "No inputs yet.",
  "rules.not": "NOT",
  "rules.remove": "Remove",
  "rules.delays": "Delays",
  "rules.onDelay": "On delay, s",
  "rules.offDelay": "Off delay, s",
  "rules.whenTrue": "When true",
  "rules.whenFalse": "When false",
  "rules.addAction": "Add action...",
  "rules.noActions": "No actions",
  "rules.zone": "Zone",
  "rules.zone.none": "No zone",
  "rules.zone.removed": "Zone removed",
  "rules.enabled": "Enabled",
  "rules.missingDevice": "(missing device)",
  "rules.missingRule": "(missing rule)",
  "rules.src.device": "Device",
  "rules.src.rule": "Rule",
  "rules.src.light": "Light level",
  "rules.src.daylight": "Daylight",
  "rules.src.sun": "Sun",
  "rules.src.time": "Time window",
  "rules.src.held": "Held",
  "rules.groupConditions": "Conditions",
  "rules.light.sensor": "Light sensor",
  "rules.light.below": "Below",
  "rules.light.hysteresis": "Hysteresis",
  "rules.light.unknownDark": "No data counts as dark",
  "rules.light.noSensor": "Pick a light sensor",
  "rules.light.unit": "This sensor reports {unit}, not lx; the thresholds are read as lx and the input has no data.",
  "rules.sun.below": "below horizon",
  "rules.sun.above": "above horizon",
  "rules.daylight.sensor": "Sensor",
  "rules.daylight.is.night": "is night",
  "rules.daylight.is.dark": "is dark",
  "rules.daylight.is.day": "is day",
  "rules.time.from": "From",
  "rules.time.to": "To",
  "rules.held.state": "State",
  "rules.held.on": "on",
  "rules.held.off": "off",
  "rules.held.any": "any (unchanged)",
  "rules.held.for": "For",
  "rules.held.addSource": "Add source...",
  "rules.held.noSources": "No sources yet.",
  "rules.held.removeSource": "Remove source",
  "rules.unit.s": "s",
  "rules.unit.min": "min",
  "rules.unit.h": "h",
  "rules.gate": "Act only when",
  "rules.gate.set": "Set gate...",
  "rules.gate.hint": "Actions are sent only while the gate is open.",
  "rules.flow.gate": "Gate",
  "rules.flow.open": "open",
  "rules.flow.closed": "closed",
  "rules.flow.opensIn": "opens in {t}",
  "rules.flow.trueIn": "true in {t}",
  "rules.flow.heldNote": "Actions are held until the gate opens.",
  "rules.flow.noGate": "No gate",
  "rules.act.on": "Turn on",
  "rules.act.off": "Turn off",
  "rules.act.open": "Open",
  "rules.act.close": "Close",
  "rules.act.say": "Say",
  "rules.act.play": "Play",
  "rules.act.notify": "Notify",
  "rules.field.text": "Text",
  "rules.field.media": "Media",
  "rules.field.title": "Title (optional)",
  "rules.announce.noVoice": "Bind a voice to say text",
  "rules.problem.announce": "Say and notify need a text, play needs a media id; a title is optional but not empty.",
  "rules.val.true": "true",
  "rules.val.false": "false",
  "rules.val.unknown": "no data",
  "rules.problem.name": "Give the rule a name.",
  "rules.problem.virtual-read": "a rule must not switch a virtual switch it reads as an input",
  "rules.problem.inputs": "Add at least one input.",
  "rules.problem.device-missing": "A device of this rule is no longer on the plan.",
  "rules.problem.rule-missing": "A rule this rule reads (an input or an event source) no longer exists.",
  "rules.problem.cycle": "These inputs make the rules depend on each other in a loop.",
  "rules.problem.action": "An action is not available for its device.",
  "rules.problem.delay": "Delays are whole seconds from 0 to 3600.",
  "rules.problem.light": "Light level: below must be above 0 and hysteresis 0 or more.",
  "rules.problem.daylight": "Daylight: pick an illuminance sensor and night, dark or day; NOT is not available for it.",
  "rules.problem.time": "Time window: both times set and different.",
  "rules.problem.held": "Held: pick at least one source and a time of 1 s to 24 h.",
  "rules.flow.title": "Rule flowchart",
  "rules.flow.result": "Result",
  "rules.flow.delay": "delay on {on} s, off {off} s",
  "rules.flow.pending": "{to} in {t}",
  "rules.flow.last": "Last action:",
  "rules.flow.new": "Live state appears after Save",
  "rules.flow.edited": "Saved version: your changes apply after Save",
  "delete.rule.title": "Delete rule",
  "delete.rule.text": "Delete rule '{name}'? You can undo this until you save.",
  "delete.rule.usedBy": "Used by: {names} — they will lose this input.",
  "delete.device.title": "Delete device",
  "delete.device.text": "Delete device '{name}'? You can undo this until you save.",
  "delete.device.unplaced": "It is not on the plan.",
  "delete.device.powerGone": "Also deleted in the Power step: {items}.",
  "delete.device.powerKept": "Kept in the Power step, marked 'Device missing': {items}.",
  "delete.device.block": "{n} block",
  "delete.device.blocks": "{n} blocks",
  "delete.device.wire": "{n} wire",
  "delete.device.wires": "{n} wires",
  "delete.device.usedBy": "Used by rules: {names} — they stop working until another device is picked.",
  "delete.wall.title": "Delete wall",
  "delete.wall.text": "Delete the wall with the devices mounted on it? You can undo this until you save.",
  "delete.wall.pieceTitle": "Delete wall piece",
  "delete.wall.pieceText": "Delete this piece of the wall with the devices mounted on it? You can undo this until you save.",
  "delete.wall.device": "{name}: {lines}",
  "delete.title": "Delete plan",
  "delete.text": "Delete plan '{name}'? This cannot be undone.",
  "delete.confirm": "Delete",
  "props.none": "Nothing selected",
  "props.wall": "Wall",
  "props.type": "Type",
  "props.typeFreeHint": "A free-placed smart button cannot become a wall switch; move it onto a wall first.",
  "props.thickness": "Thickness",
  "props.baseline": "Baseline",
  "props.length": "Length",
  "props.kind": "Kind",
  "props.width": "Width",
  "props.offset": "From wall start",
  "props.hinge": "Hinges",
  "props.swing": "Opens to",
  "props.outside": "Outside",
  "props.passesLight": "Passes light",
  "props.passesPir": "Passes PIR",
  "props.invalidOpening": "Out of the wall or overlapping another opening",
  "props.badWidth": "Width must be a whole number of mm above 0",
  "props.noFit": "Does not fit the wall at this position",
  "props.zone": "Zone",
  "props.zoneList": "Zones",
  "props.noZones": "Not in any zone.",
  "props.name": "Name",
  "props.area": "Area",
  "props.node": "Node",
  "props.newWall": "New wall",
  "props.next.door": "New door",
  "props.next.window": "New window",
  "props.next.opening": "New opening",
  "props.nextZone": "New zone",
  "props.measure": "Size measured to",
  "props.nextDevice": "Next device",
  "props.noSettings": "No settings for this kind",
  "props.daylightInBinding": "Daylight thresholds are set in the Binding step.",
  "props.nightBelow": "Night below, lx",
  "props.dayAbove": "Day above, lx",
  "props.sunNight": "Sun: night below, °",
  "props.sunDay": "Sun: day above, °",
  "props.debounce": "Debounce, s",
  "props.badDecimal": "Enter a number.",
  "device.brightness": "Brightness when switched on, %",
  "device.brightnessHint": "empty = the lamp's own",
  "device.repeatOff": "Send switch-off twice",
  "device.repeatOffHint": "for lamps that sometimes ignore a switch-off",
  "props.badBrightness": "Brightness is a whole number from 1 to 100.",
  "props.badDebounce": "Debounce is a whole number of seconds from 0 to 3600.",
  "props.badDebounceStored": "Debounce is not a whole number from 0 to 3600; {s} s applies.",
  "props.badLuxPair": "Night below must be 0 or more and under Day above; {night} / {day} lx apply.",
  "props.badSunPair": "Sun: night below must be under day above; {night}° / {day}° apply.",
  "props.shape": "Shape",
  "props.diameter": "Diameter",
  "props.depth": "Depth",
  "props.poolRadius": "Light pool radius",
  "props.poolHint": "Empty: no light pool",
  "props.coneAngle": "Cone angle",
  "props.coneRange": "Cone range",
  "props.zoneAngle": "Zone angle",
  "props.zoneRange": "Zone range",
  "props.icon": "Icon",
  "props.badIcon": "Icon must look like mdi:water-boiler",
  "props.label": "Label",
  "props.rotation": "Rotation",
  "props.aim": "Aim",
  "props.badAim": "Aim must be a whole number from -90 to 90",
  "props.side": "Side",
  "props.badNumber": "Must be a whole number above 0",
  "props.badAngle": "Angle must be a whole number from 1 to 360",
  "props.badRotation": "Rotation must be a whole number from 0 to 359",
  "props.badOffset": "Enter a whole number of mm, 0 or more",
  "props.badWindow": "Window is a whole number of seconds from 1 to 10.",
  "props.badEvent": "Event cannot be empty.",
  "props.invalidDevice": "Outside its wall",
  "props.wallMount": "Wall mount",
  "props.inverter": "Inverter",
  "props.controllable": "Controllable",
  "props.bindSwitchHint": "Bind a switch in the Binding step",
  "shape.round": "Round",
  "shape.linear": "Linear",
  "shape.spot": "Spot",
  "shape.rect": "Rectangle",
  "shape.circle": "Circle",
  "baseline.center": "Axis",
  "baseline.left": "Left face",
  "baseline.right": "Right face",
  "kind.opening": "Opening",
  "kind.door": "Door",
  "kind.window": "Window",
  "kind.gate": "Gate",
  "kind.wicket": "Wicket gate",
  "hinge.start": "At wall start",
  "hinge.end": "At wall end",
  "side.left": "Left",
  "side.right": "Right",
  "measure.inner": "Inner face",
  "measure.axis": "Axis",
  "measure.outer": "Outer face",
  "hint.shift": "90°",
  "hint.digits": "digits",
  "hint.length": "length",
  "hint.tab": "angle",
  "hint.esc": "finish",
  "hint.deselect": "clear selection",
  "hint.size": "size",
  "hint.tabSize": "width / depth",
  "hint.close": "close",
  "hint.removeVertex": "remove last vertex",
  "hint.freeVertex": "free vertex",
  "hint.cancel": "cancel",
  "hint.delete": "delete",
  "status.grid": "Grid 100 mm",
  "status.gridSchematic": "Grid",
  "status.cones": "Cones & zones",
  "snap.node": "snap: end",
  "snap.corner": "snap: wall corner",
  "snap.mid": "snap: midpoint",
  "snap.wall": "snap: wall",
  "snap.zoneVertex": "snap: zone corner",
  "snap.zoneEdge": "snap: zone edge",
  "snap.grid": "snap: grid",
  "snapmark.node": "endpoint",
  "snapmark.corner": "wall corner",
  "snapmark.mid": "midpoint",
  "snapmark.wall": "on wall",
  "snapmark.zoneVertex": "zone corner",
  "snapmark.zoneEdge": "zone edge",
  "snapmark.grid": "grid",
  "tracker.length": "L",
  "tracker.angle": "∠",
  "tracker.width": "W",
  "tracker.depth": "D",
  "combo.search": "Search entities",
  "combo.searchDevices": "Search devices",
  "combo.emptyDevices": "No matching devices",
  "combo.empty": "No matching entities",
  "combo.none": "Select an entity",
  "combo.more": "Showing the first 100 — keep typing to narrow",
  "combo.clear": "Clear",
  "combo.domain.sensor": "Sensor",
  "combo.domain.binary_sensor": "Binary sensor",
  "combo.domain.light": "Light",
  "combo.domain.switch": "Switch",
  "combo.domain.fan": "Fan",
  "combo.domain.event": "Event",
  "unit.mm": "mm",
  "unit.m2": "m²",
  "unit.deg": "°"
};
function x(n) {
  return ma[n] ?? n;
}
const Hi = (n) => {
  const t = wa(n);
  return t.includes("on") && t.includes("off");
};
function wa(n) {
  var e;
  const t = n.props;
  return t.kind === "valve" ? ["close"] : t.kind === "speaker" ? (e = n.bindings) != null && e.voice ? ["say", "play"] : ["play"] : t.kind === "phone" ? t.notify ? ["notify"] : [] : t.kind === "equipment" ? t.controllable === !0 ? ["on", "off"] : [] : t.kind === "ceiling_light" || t.kind === "wall_light" || t.kind === "socket" || t.kind === "exhaust_fan" || t.kind === "virtual_switch" ? ["on", "off"] : [];
}
function ya(n, t, e) {
  var r;
  const i = (r = n == null ? void 0 : n.getScreenCTM) == null ? void 0 : r.call(n), s = i && typeof i.inverse == "function" ? i.inverse() : null;
  if (s && Number.isFinite(s.a) && Number.isFinite(s.d))
    return { x: s.a * e.clientX + s.c * e.clientY + s.e, y: s.b * e.clientX + s.d * e.clientY + s.f };
  const o = n == null ? void 0 : n.getBoundingClientRect();
  return {
    x: t.x + (e.clientX - ((o == null ? void 0 : o.left) ?? 0)) / t.scale,
    y: t.y + (e.clientY - ((o == null ? void 0 : o.top) ?? 0)) / t.scale
  };
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const it = { ATTRIBUTE: 1, CHILD: 2, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4 }, Rn = (n) => (...t) => ({ _$litDirective$: n, values: t });
let zn = class {
  constructor(t) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t, e, i) {
    this._$Ct = t, this._$AM = e, this._$Ci = i;
  }
  _$AS(t, e) {
    return this.update(t, e);
  }
  update(t, e) {
    return this.render(...e);
  }
};
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: ba } = Ho, Ui = (n) => n, Zs = (n) => n.strings === void 0, Vi = () => document.createComment(""), Ft = (n, t, e) => {
  var o;
  const i = n._$AA.parentNode, s = t === void 0 ? n._$AB : t._$AA;
  if (e === void 0) {
    const r = i.insertBefore(Vi(), s), a = i.insertBefore(Vi(), s);
    e = new ba(r, a, n, n.options);
  } else {
    const r = e._$AB.nextSibling, a = e._$AM, l = a !== n;
    if (l) {
      let u;
      (o = e._$AQ) == null || o.call(e, n), e._$AM = n, e._$AP !== void 0 && (u = n._$AU) !== a._$AU && e._$AP(u);
    }
    if (r !== s || l) {
      let u = e._$AA;
      for (; u !== r; ) {
        const d = Ui(u).nextSibling;
        Ui(i).insertBefore(u, s), u = d;
      }
    }
  }
  return e;
}, ft = (n, t, e = n) => (n._$AI(t, e), n), va = {}, Xs = (n, t = va) => n._$AH = t, $a = (n) => n._$AH, Ye = (n) => {
  n._$AR(), n._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Wi = (n, t, e) => {
  const i = /* @__PURE__ */ new Map();
  for (let s = t; s <= e; s++) i.set(n[s], s);
  return i;
}, Dn = Rn(class extends zn {
  constructor(n) {
    if (super(n), n.type !== it.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(n, t, e) {
    let i;
    e === void 0 ? e = t : t !== void 0 && (i = t);
    const s = [], o = [];
    let r = 0;
    for (const a of n) s[r] = i ? i(a, r) : r, o[r] = e(a, r), r++;
    return { values: o, keys: s };
  }
  render(n, t, e) {
    return this.dt(n, t, e).values;
  }
  update(n, [t, e, i]) {
    const s = $a(n), { values: o, keys: r } = this.dt(t, e, i);
    if (!Array.isArray(s)) return this.ut = r, o;
    const a = this.ut ?? (this.ut = []), l = [];
    let u, d, c = 0, f = s.length - 1, h = 0, p = o.length - 1;
    for (; c <= f && h <= p; ) if (s[c] === null) c++;
    else if (s[f] === null) f--;
    else if (a[c] === r[h]) l[h] = ft(s[c], o[h]), c++, h++;
    else if (a[f] === r[p]) l[p] = ft(s[f], o[p]), f--, p--;
    else if (a[c] === r[p]) l[p] = ft(s[c], o[p]), Ft(n, l[p + 1], s[c]), c++, p--;
    else if (a[f] === r[h]) l[h] = ft(s[f], o[h]), Ft(n, s[c], s[f]), f--, h++;
    else if (u === void 0 && (u = Wi(r, h, p), d = Wi(a, c, f)), u.has(a[c])) if (u.has(a[f])) {
      const m = d.get(r[h]), v = m !== void 0 ? s[m] : null;
      if (v === null) {
        const g = Ft(n, s[c]);
        ft(g, o[h]), l[h] = g;
      } else l[h] = ft(v, o[h]), Ft(n, s[c], v), s[m] = null;
      h++;
    } else Ye(s[f]), f--;
    else Ye(s[c]), c++;
    for (; h <= p; ) {
      const m = Ft(n, l[p + 1]);
      ft(m, o[h]), l[h++] = m;
    }
    for (; c <= f; ) {
      const m = s[c++];
      m !== null && Ye(m);
    }
    return this.ut = r, Xs(n, l), G;
  }
});
var Bn = "M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z", xa = "M21.4 7.5C22.2 8.3 22.2 9.6 21.4 10.3L18.6 13.1L10.8 5.3L13.6 2.5C14.4 1.7 15.7 1.7 16.4 2.5L18.2 4.3L21.2 1.3L22.6 2.7L19.6 5.7L21.4 7.5M15.6 13.3L14.2 11.9L11.4 14.7L9.3 12.6L12.1 9.8L10.7 8.4L7.9 11.2L6.4 9.8L3.6 12.6C2.8 13.4 2.8 14.7 3.6 15.4L5.4 17.2L1.4 21.2L2.8 22.6L6.8 18.6L8.6 20.4C9.4 21.2 10.7 21.2 11.4 20.4L14.2 17.6L12.8 16.2L15.6 13.3Z", ka = "M1,11H3.17C3.58,9.83 4.69,9 6,9C6.65,9 7.25,9.21 7.74,9.56L14.44,4.87L15.58,6.5L8.89,11.2C8.96,11.45 9,11.72 9,12A3,3 0 0,1 6,15C4.69,15 3.58,14.17 3.17,13H1V11M23,11V13H20.83C20.42,14.17 19.31,15 18,15A3,3 0 0,1 15,12A3,3 0 0,1 18,9C19.31,9 20.42,9.83 20.83,11H23M6,11A1,1 0 0,0 5,12A1,1 0 0,0 6,13A1,1 0 0,0 7,12A1,1 0 0,0 6,11M18,11A1,1 0 0,0 17,12A1,1 0 0,0 18,13A1,1 0 0,0 19,12A1,1 0 0,0 18,11Z", _a = "M20.83 11A3 3 0 0 0 15.18 11H8.82A3 3 0 0 0 3.17 11H1V13H3.17A3 3 0 0 0 8.82 13H15.18A3 3 0 0 0 20.83 13H23V11M6 13A1 1 0 1 1 7 12A1 1 0 0 1 6 13M18 13A1 1 0 1 1 19 12A1 1 0 0 1 18 13Z", Aa = "M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z", Sa = "M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z", Ea = "M12,11.5A2.5,2.5 0 0,1 9.5,9A2.5,2.5 0 0,1 12,6.5A2.5,2.5 0 0,1 14.5,9A2.5,2.5 0 0,1 12,11.5M12,2A7,7 0 0,0 5,9C5,14.25 12,22 12,22C12,22 19,14.25 19,9A7,7 0 0,0 12,2Z", Ma = "M16,7V3H14V7H10V3H8V7H8C7,7 6,8 6,9V14.5L9.5,18V21H14.5V18L18,14.5V9C18,8 17,7 16,7Z", La = "M12 10C12 9.35 11.57 8.7 11 8.32C10.7 8.12 10.35 8 10 8V4H8V8H4V4H2V8C1 8 0 9 0 10V15.5L3.5 19V22H8.5V19L12 15.5V10M12.33 4C12.22 4 12.11 4 12 4.04V6.59C12.3 6.77 12.56 7 12.79 7.21C13.44 7.87 14 8.85 14 10V16.33L11 19.33V20.67C11 21.4 11.6 22 12.33 22H21.67C22 22 22.36 21.86 22.61 21.61C22.86 21.36 23 21 23 20.67V5.33C23 4.6 22.4 4 21.67 4H20V2H14V4H12.33Z", Oa = "M7.5,10.5A1.5,1.5 0 0,1 9,12A1.5,1.5 0 0,1 7.5,13.5C6.66,13.5 6,12.83 6,12A1.5,1.5 0 0,1 7.5,10.5M16.5,10.5A1.5,1.5 0 0,1 18,12A1.5,1.5 0 0,1 16.5,13.5A1.5,1.5 0 0,1 15,12A1.5,1.5 0 0,1 16.5,10.5M4.22,2H19.78C21,2 22,3 22,4.22V19.78A2.22,2.22 0 0,1 19.78,22H4.22C3,22 2,21 2,19.78V4.22A2.22,2.22 0 0,1 4.22,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4Z", Ca = "M3.33 16H11V13H4L3.33 16M13 16H20.67L20 13H13V16M21.11 18H13V22H22L21.11 18M2 22H11V18H2.89L2 22M11 8H13V11H11V8M15.76 7.21L17.18 5.79L19.3 7.91L17.89 9.33L15.76 7.21M4.71 7.91L6.83 5.79L8.24 7.21L6.12 9.33L4.71 7.91M3 2H6V4H3V2M18 2H21V4H18V2M12 7C14.76 7 17 4.76 17 2H7C7 4.76 9.24 7 12 7Z", Pa = "M17 6H7C3.69 6 1 8.69 1 12S3.69 18 7 18H17C20.31 18 23 15.31 23 12S20.31 6 17 6M17 16H7C4.79 16 3 14.21 3 12S4.79 8 7 8H17C19.21 8 21 9.79 21 12S19.21 16 17 16M17 9C15.34 9 14 10.34 14 12S15.34 15 17 15 20 13.66 20 12 18.66 9 17 9Z", Ia = "M8 2C6.89 2 6 2.89 6 4V16C6 17.11 6.89 18 8 18H9V20H6V22H9C10.11 22 11 21.11 11 20V18H13V20C13 21.11 13.89 22 15 22H18V20H15V18H16C17.11 18 18 17.11 18 16V4C18 2.89 17.11 2 16 2H8M12 4.97A2 2 0 0 1 14 6.97A2 2 0 0 1 12 8.97A2 2 0 0 1 10 6.97A2 2 0 0 1 12 4.97M10 14.5H14V16H10V14.5Z";
function Ys(n, t, e) {
  switch (n) {
    case "up":
      return { x: -t.w / 2, y: -e - t.h };
    case "down":
      return { x: -t.w / 2, y: e };
    case "left":
      return { x: -e - t.w, y: -t.h / 2 };
    case "right":
      return { x: e, y: -t.h / 2 };
    case "up-left":
      return { x: -e - t.w, y: -e - t.h };
    case "up-right":
      return { x: e, y: -e - t.h };
    case "down-left":
      return { x: -e - t.w, y: e };
    case "down-right":
      return { x: e, y: e };
  }
}
function Na(n) {
  return Math.abs(n.x) >= Math.abs(n.y) ? n.x >= 0 ? "right" : "left" : n.y >= 0 ? "down" : "up";
}
function Ta(n, t, e, i) {
  const s = [n, n + e / 2, n + e], o = [t, t + i / 2, t + i], r = [];
  for (const a of s) for (const l of o) (a !== s[1] || l !== o[1]) && r.push({ x: a, y: l });
  return r;
}
function Fa(n, t, e, i, s) {
  const o = Ta(t, e, i, s);
  if (!o.every((a) => Ce(n, a)) || n.some((a) => a.x > t && a.x < t + i && a.y > e && a.y < e + s)) return null;
  let r = 1 / 0;
  for (const a of o)
    for (let l = 0; l < n.length; l++) r = Math.min(r, Me(a, n[l], n[(l + 1) % n.length]));
  return r;
}
function Ra(n, t, e, i, s) {
  const o = t.placement.mode === "wall", r = o ? Na(e.normal ?? e.dir) : "right";
  let a = null, l = 1 / 0;
  for (const f of n.zones) {
    const h = nt(n, f);
    if (h.length < 3 || !Ce(h, e.pt)) continue;
    const p = Math.abs(Kt(h));
    p < l && (l = p, a = h);
  }
  if (!a) return r;
  const u = (f) => {
    const h = Ys(f, i, s);
    return Fa(a, e.pt.x + h.x, e.pt.y + h.y, i.w, i.h);
  }, d = (f) => {
    let h = null, p = -1;
    for (const m of f) {
      const v = u(m);
      v !== null && v > p && (h = m, p = v);
    }
    return h;
  }, c = ["down-right", "down-left", "up-right", "up-left"];
  if (o) {
    const f = r === "up" || r === "down", h = { up: "down", down: "up", left: "right", right: "left" }[r];
    if (u(r) !== null) return r;
    const p = c.filter((m) => f ? m.startsWith(r) : m.endsWith(r));
    return d(p) ?? d(f ? ["right", "left"] : ["down", "up"]) ?? (u(h) !== null ? h : r);
  }
  return d(["right", "left"]) ?? d(c) ?? d(["down", "up"]) ?? r;
}
const U = (n) => n.length === 0 ? "" : `M${n.map((t) => `${t.x} ${t.y}`).join("L")}Z`;
function Mt(n, t, e) {
  let i = n.get(t);
  return i === void 0 && (i = e(t), n.set(t, i)), i;
}
function za(n) {
  return n === null ? "—" : `${n.toFixed(1)} ${x("unit.m2")}`;
}
const Qt = 12, O = "non-scaling-stroke", Da = 7, Ba = 10, ye = "#f43f5e", ji = "3 2", qi = 18, Ha = 6, Gi = 11, Ua = 0.6, Va = "M21,16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V7.5C3,7.12 3.21,6.79 3.53,6.62L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.79,6.79 21,7.12 21,7.5V16.5M12,4.15L6.04,7.5L12,10.85L17.96,7.5L12,4.15M5,15.91L11,19.29V12.58L5,9.21V15.91M19,15.91V9.21L13,12.58V19.29L19,15.91Z", Ks = 24, ee = 4, Zi = 4, ce = Qt * 0.85, Wa = 0.58;
function ja(n, t, e, i) {
  const s = Ks;
  if (!t) return { mode: "stacked", iconX: 0, iconY: 0, labelX: 0, labelY: 0, labelAnchor: "middle" };
  const o = e * Math.PI / 180, r = Math.abs(Math.cos(o)), a = Math.abs(Math.sin(o)), [l, u] = n.shape === "circle" ? [n.diameter / Math.SQRT2, n.diameter / Math.SQRT2] : [n.width * r + n.depth * a, n.width * a + n.depth * r], d = l * i - 2 * Zi, c = u * i - 2 * Zi, f = t.length * Wa * ce, h = s + ee + ce, p = s + ee + f, m = Math.max(s, f), v = (A, $) => Math.max(0, A - d) + Math.max(0, $ - c), g = v(m, h), _ = v(p, s);
  if (g > 0 && _ < g) {
    const A = -p / 2;
    return {
      mode: "line",
      iconX: (A + s / 2) / i,
      iconY: 0,
      labelX: (A + s + ee) / i,
      labelY: 0,
      labelAnchor: "start"
    };
  }
  const k = -h / 2;
  return {
    mode: "stacked",
    iconX: 0,
    iconY: (k + s / 2) / i,
    labelX: 0,
    labelY: (k + s + ee + ce / 2) / i,
    labelAnchor: "middle"
  };
}
function qa(n, t, e, i = 0, s = 0) {
  const o = Ks / t;
  return customElements.get("ha-icon") ? y`<foreignObject class="equipment-icon" x=${i - o / 2} y=${s - o / 2} width=${o} height=${o}
      style="pointer-events:none">
      <ha-icon icon=${n} style=${`--mdc-icon-size:${o}px;color:${e};display:block`}></ha-icon></foreignObject>` : y`<g class="equipment-icon" transform=${`translate(${i - o / 2} ${s - o / 2}) scale(${o / 24})`}>
    <path d=${Va} fill=${e}></path></g>`;
}
const Ga = "__preview__", Za = {
  unbound: "var(--secondary-text-color, #94a3b8)",
  partial: "#f59e0b",
  missing: "#f43f5e"
}, Xa = /* @__PURE__ */ new WeakMap();
function Qs(n, t) {
  const e = Oe(t.props.kind);
  if (!e) return [];
  const i = jr(n, e), s = Mt(Xa, i, () => /* @__PURE__ */ new WeakMap());
  let o = s.get(t);
  return o || (o = ia(n, t, () => i), s.set(t, o)), o;
}
function be(n, t) {
  return n.props.kind === "ceiling_light" && n.props.shape === "round" ? Math.max(n.props.diameter / 2, t) : t;
}
function Ya(n, t, e, i, s, o = e, r = !1) {
  const a = n.props, l = { stroke: e, fill: i }, u = s ?? w;
  switch (a.kind) {
    case "ceiling_light":
      return a.shape === "linear" ? y`<rect class="icon" x=${-a.length / 2} y=${-a.width / 2} width=${a.length} height=${a.width}
          fill=${l.fill} stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></rect>` : a.shape === "spot" ? y`<circle class="icon" r=${t / 3} fill=${r ? i : e} stroke=${e} stroke-width="1" stroke-dasharray=${u} vector-effect=${O}></circle>` : y`<circle class="icon" r=${be(n, t)} fill=${l.fill} stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></circle>`;
    case "wall_light":
      return y`<path class="icon" d=${`M0 ${-t}A${t} ${t} 0 0 0 0 ${t}Z`} fill=${l.fill} stroke=${l.stroke}
        stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></path>`;
    case "motion_sensor": {
      const d = (c) => `M${t * c} ${-t * c * 0.8}A${t * c} ${t * c * 0.8} 0 0 1 ${t * c} ${t * c * 0.8}`;
      return y`<circle class="icon" r=${t * 0.6} fill=${l.fill} stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></circle>
        <path class="arcs" d=${d(1) + d(1.5)} fill="none" stroke=${e} stroke-width="1.5" vector-effect=${O}></path>`;
    }
    case "illuminance_sensor": {
      let d = "";
      for (let c = 0; c < 8; c++) {
        const f = c * Math.PI / 4;
        d += `M${Math.cos(f) * t * 1.15} ${Math.sin(f) * t * 1.15}L${Math.cos(f) * t * 1.6} ${Math.sin(f) * t * 1.6}`;
      }
      return y`<circle class="icon" r=${t * 0.7} fill=${l.fill} stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></circle>
        <path class="rays" d=${d} fill="none" stroke=${e} stroke-width="1.5" vector-effect=${O}></path>`;
    }
    case "wall_switch":
      return y`<rect class="icon" x=${-t * 0.6} y=${-t * 0.6} width=${t * 1.2} height=${t * 1.2} fill=${l.fill}
        stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></rect>`;
    case "valve":
      return y`<path class="icon" d=${`M${-t} ${-t * 0.6}L${t} ${t * 0.6}L${t} ${-t * 0.6}L${-t} ${t * 0.6}Z`} fill=${l.fill}
        stroke=${l.stroke} stroke-width="1.5" stroke-linejoin="round" stroke-dasharray=${u} vector-effect=${O}></path>`;
    case "leak_sensor":
      return y`<circle class="icon" r=${t * 0.7} fill=${l.fill} stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></circle>
        <path class="drop" d=${`M0 ${-t * 0.4}Q${t * 0.3} ${t * 0.05} 0 ${t * 0.3}Q${-t * 0.3} ${t * 0.05} 0 ${-t * 0.4}Z`} fill=${o} stroke=${o} stroke-width="1" vector-effect=${O}></path>`;
    case "smart_button":
      return y`<rect class="icon" x=${-t * 0.6} y=${-t * 0.6} width=${t * 1.2} height=${t * 1.2} rx=${t * 0.35}
        fill=${l.fill} stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u}
        vector-effect=${O}></rect>
        <circle class="dot" r=${t * 0.18} fill=${e}></circle>`;
    case "socket":
      return y`<circle class="icon" r=${t} fill=${l.fill} stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></circle>
        <circle class="dot" cx=${-t * 0.4} r=${t * 0.15} fill=${o}></circle>
        <circle class="dot" cx=${t * 0.4} r=${t * 0.15} fill=${o}></circle>`;
    case "virtual_switch":
      return y`<rect class="icon" x=${-t} y=${-t * 0.55} width=${t * 2} height=${t * 1.1} rx=${t * 0.55} fill=${l.fill}
        stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></rect>
        <circle class="dot" cx=${-t * 0.45} r=${t * 0.3} fill=${o}></circle>`;
    case "speaker":
      return y`<rect class="icon" x=${-t * 0.7} y=${-t} width=${t * 1.4} height=${t * 2} rx=${t * 0.25} fill=${l.fill}
        stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></rect>
        <circle class="dot" cy=${t * 0.3} r=${t * 0.42} fill="none" stroke=${o} stroke-width="1.5" vector-effect=${O}></circle>
        <circle class="dot" cy=${-t * 0.55} r=${t * 0.16} fill=${o}></circle>`;
    case "climate_sensor":
      return y`<circle class="icon" cx=${-t * 0.3} r=${t * 0.45} fill=${l.fill} stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></circle>
        <path class="thermo" d=${`M${-t * 0.3} ${-t * 0.45}V${-t * 1.1}M${-t * 0.3} ${-t * 0.45}H${-t * 1.1}`} fill="none" stroke=${e} stroke-width="1.5" vector-effect=${O}></path>
        <path class="drop" d=${`M${t * 0.7} ${-t * 0.7}Q${t * 1.1} ${-t * 0.1} ${t * 0.7} ${t * 0.3}Q${t * 0.3} ${-t * 0.1} ${t * 0.7} ${-t * 0.7}Z`} fill=${e} stroke=${e} stroke-width="1" vector-effect=${O}></path>`;
    case "exhaust_fan": {
      let d = "";
      for (let c = 0; c < 4; c++) {
        const f = c * Math.PI / 2 + Math.PI / 4;
        d += `M0 0L${Math.cos(f) * t * 0.85} ${Math.sin(f) * t * 0.85}`;
      }
      return y`<circle class="icon" r=${t} fill=${l.fill} stroke=${l.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${O}></circle>
        <path class="blades" d=${d} fill="none" stroke=${o} stroke-width="1.5" vector-effect=${O}></path>`;
    }
    default:
      return y`${w}`;
  }
}
function Ka(n, t, e, i, s, o) {
  const r = n.props;
  if (r.kind !== "equipment") return y`${w}`;
  const a = ja(r, r.label, i, t.scale), l = o ?? w, u = r.shape === "circle" ? y`<circle class="equipment-body" r=${r.diameter / 2} fill=${t.palette.deviceFill} stroke=${e}
        stroke-width="1.5" stroke-dasharray=${l} vector-effect=${O}></circle>
      ${s ? y`<circle class="equipment-lit" r=${r.diameter / 2} fill=${e} fill-opacity="0.3"></circle>` : w}` : y`<rect class="equipment-body" x=${-r.width / 2} y=${-r.depth / 2} width=${r.width} height=${r.depth}
        fill=${t.palette.deviceFill} stroke=${e} stroke-width="1.5" stroke-dasharray=${l} vector-effect=${O}></rect>
      ${s ? y`<rect class="equipment-lit" x=${-r.width / 2} y=${-r.depth / 2} width=${r.width} height=${r.depth}
        fill=${e} fill-opacity="0.3"></rect>` : w}`;
  return y`
    <g transform=${`rotate(${i})`}>${u}</g>
    ${qa(r.icon, t.scale, e, a.iconX, a.iconY)}
    <text class="equipment-label" x=${a.labelX} y=${a.labelY} text-anchor=${a.labelAnchor} dominant-baseline="middle"
      font-size=${ce / t.scale}
      fill=${e} font-family="system-ui, sans-serif">${r.label}</text>
    <g class="equipment-data"></g>`;
}
function Qa(n, t, e = 0) {
  return n === "bound" ? w : y`<circle class=${`bind-ring bind-${n}`} r=${Math.max(Qt * 1.7 / t, e + 4 / t)} fill="none" style=${`stroke:${Za[n]}`}
    stroke-width="2" stroke-dasharray=${n === "unbound" ? "4 3" : w} vector-effect=${O}></circle>`;
}
function Ja(n, t, e) {
  if (n.status !== "error") return w;
  const i = t * 0.9, s = -t * 0.9, o = Ba / e.scale;
  return y`<g class="badge" data-badge="alert">
    <circle cx=${i} cy=${s} r=${Da / e.scale} fill=${e.palette.background} stroke=${ye} stroke-width="1.5"
      vector-effect=${O}></circle>
    <path d=${Bn} fill=${ye} transform=${`translate(${i - o / 2} ${s - o / 2}) scale(${o / 24})`}></path>
  </g>`;
}
function tl(n, t) {
  return n === "motion" ? t.motionCone : n === "leak" || n === "unmatched" ? ye : n === "event" ? t.selection : n === "mode" ? t.modeBubble : t.device;
}
function el(n, t, e, i, s, o) {
  const r = [...i.shown.map((g) => [g, "bubble-in"]), ...i.leaving.map((g) => [g, "bubble-out"])];
  if (r.length === 0) return w;
  const a = 1 / o.scale, l = r.map(([g]) => (g.text.length * Gi * Ua + 2 * Ha) * a), u = qi * a, d = (qi + 2) * a, c = { w: Math.max(...l), h: u + d * (r.length - 1) }, f = s + 4 * a, h = Math.max(1, i.shown.length), p = Ra(n, t, e, { w: Math.max(...l.slice(0, h)), h: u + d * (h - 1) }, f), m = Ys(p, c, f), v = ([g, _], k) => `${_}:${g.id ?? (g.key === void 0 ? `#${k}` : "")}:${g.key ?? ""}`;
  return y`${Dn(r.map((g, _) => [g, _]), ([g, _]) => v(g, _), ([[g, _], k]) => {
    const A = l[k], $ = m.x + (c.w - A) / 2, E = m.y + (p.startsWith("up") ? r.length - 1 - k : k) * d, P = tl(g.tone, o.palette);
    return y`<g class=${`bubble ${_}`} data-tone=${g.tone}>
      <rect x=${$} y=${E} width=${A} height=${u} rx=${u / 2} fill=${o.palette.background} stroke=${P} stroke-width="1.5"
        vector-effect=${O}></rect>
      <text x=${$ + A / 2} y=${E + u / 2} text-anchor="middle" dominant-baseline="central" fill=${P} font-weight="700"
        font-size=${Gi * a} font-family="system-ui, sans-serif">${g.text}</text>
    </g>`;
  })}`;
}
function nl(n, t) {
  const e = n.props;
  return e.kind === "equipment" ? (e.shape === "circle" ? e.diameter / 2 : Math.hypot(e.width, e.depth) / 2) * Math.SQRT1_2 : be(n, Qt / t.scale);
}
function il(n, t, e, i) {
  var r;
  const s = (r = i.bubbles) == null ? void 0 : r.call(i, t), o = s ? el(n, t, e, s, nl(t, i), i) : w;
  return o === w ? w : y`<g class="device-bubbles" data-id=${t.id} transform=${`translate(${e.pt.x} ${e.pt.y})`}
    opacity=${i.dim ? String(i.palette.dimOpacity) : w}>${o}</g>`;
}
function sl(n, t, e, i) {
  var k, A, $;
  const s = e.palette, o = n.invalid ? s.invalid : s.device, r = Qt / e.scale, a = Math.atan2(t.dir.y, t.dir.x) * 180 / Math.PI, l = !i && ((k = e.selection) == null ? void 0 : k.kind) === "device" && e.selection.id === n.id, u = !i && kr(n.props.kind), d = u ? (A = e.containerState) == null ? void 0 : A.call(e, n) : void 0, c = i || ($ = e.live) == null ? void 0 : $.call(e, n), f = (c == null ? void 0 : c.look) === "on" || (c == null ? void 0 : c.look) === "active", h = u && !!e.containerState && !d || (c == null ? void 0 : c.look) === "no-data", p = n.props.kind, m = !f || n.invalid ? o : p === "leak_sensor" ? ye : p === "motion_sensor" ? s.motionCone : o, v = `device device-${n.props.kind}${l ? " selected" : ""}${n.invalid ? " invalid" : ""}${i ? " device-preview" : ""}` + (h ? " no-data" : ""), g = i ? "0.5" : e.dim ? String(s.dimOpacity) : w, _ = n.props.kind === "equipment" ? n.props.shape === "circle" ? n.props.diameter / 2 : Math.hypot(n.props.width, n.props.depth) / 2 : Math.max(r * 1.6, be(n, r));
  return y`
    <g class=${v} data-id=${n.id} opacity=${g} transform=${`translate(${t.pt.x} ${t.pt.y})`}>
      ${l ? y`<circle class="selection-ring" r=${_ + 4 / e.scale} fill="none" stroke=${s.selection}
        stroke-width="2" stroke-dasharray="4 3" vector-effect=${O}></circle>` : w}
      ${n.props.kind === "equipment" ? Ka(n, e, o, a, f, h ? ji : void 0) : y`<g transform=${`rotate(${a})`}>${Ya(
    n,
    r,
    m,
    f ? m : s.deviceFill,
    h ? ji : void 0,
    f ? s.deviceFill : m,
    (c == null ? void 0 : c.look) === "off"
  )}</g>`}
      ${e.bindingStatus && !i ? Qa(e.bindingStatus(n), e.scale, be(n, r)) : w}
      ${d ? Ja(d, r, e) : w}
    </g>`;
}
function Xi(n, t, e, i) {
  const s = Qs(n, t);
  if (s.length === 0) return w;
  const o = e.palette, r = t.invalid ? o.invalid : Oe(t.props.kind) === "motion" ? o.motionCone : o.cone, a = i ? "0.5" : e.dim ? String(o.dimOpacity) : w, l = s.map(U).join("");
  return t.props.kind === "ceiling_light" ? y`<path class="pool" d=${l} fill="none" stroke=${r} stroke-width="1.5" stroke-dasharray="6 4"
      fill-rule="evenodd" opacity=${a} vector-effect=${O}></path>` : y`<path class="cone" d=${l} fill=${r} fill-opacity="0.18"
    fill-rule="evenodd" stroke=${r} stroke-opacity="0.5" stroke-width="1" opacity=${a}
    vector-effect=${O}></path>`;
}
function ol(n, t, e, i) {
  const s = Qs(n, t);
  let o = 0;
  for (const u of s) for (const d of u) o = Math.max(o, Math.hypot(d.x - e.pt.x, d.y - e.pt.y));
  o === 0 && (o = Qt * 3 / i.scale);
  const r = `lg-${t.id}`, a = i.palette.device, l = i.dim ? String(i.palette.dimOpacity) : w;
  return y`<g class="light-live" opacity=${l}>
    <defs><radialGradient id=${r} gradientUnits="userSpaceOnUse" cx=${e.pt.x} cy=${e.pt.y} r=${o}>
      <stop offset="0" stop-color=${a} stop-opacity="0.35"></stop><stop offset="1" stop-color=${a} stop-opacity="0"></stop>
    </radialGradient></defs>
    ${s.length ? y`<path class="light-fill" d=${s.map(U).join("")} fill=${`url(#${r})`} fill-rule="evenodd" stroke="none"></path>` : y`<circle class="light-fill" cx=${e.pt.x} cy=${e.pt.y} r=${o} fill=${`url(#${r})`} stroke="none"></circle>`}
  </g>`;
}
function rl(n, t) {
  var r;
  if (((r = t.selection) == null ? void 0 : r.kind) !== "device" || t.bindingStatus) return w;
  const e = t.selection.id, i = n.devices.find((a) => a.id === e), s = i ? aa(n, i, t.scale) : null;
  if (!s) return w;
  const o = t.palette.selection;
  return y`<g class="aim-handle" opacity=${t.dim ? String(t.palette.dimOpacity) : w}>
    <line x1=${s.from.x} y1=${s.from.y} x2=${s.to.x} y2=${s.to.y} stroke=${o} stroke-width="2" vector-effect=${O}></line>
    <circle class="aim-knob" cx=${s.to.x} cy=${s.to.y} r=${6 / t.scale} fill=${t.palette.deviceFill} stroke=${o}
      stroke-width="2" vector-effect=${O} style="cursor:grab"></circle>
  </g>`;
}
function al(n, t) {
  const e = [];
  for (const i of n.devices) {
    const s = dt(n, i);
    s && e.push({ d: i, pose: s, preview: !1 });
  }
  if (t.preview) {
    const i = { id: Ga, name: "", placement: t.preview.placement, props: t.preview.props, invalid: t.preview.invalid }, s = dt(n, i);
    s && e.push({ d: i, pose: s, preview: !0 });
  }
  return y`
    <g class="cones">${e.map((i) => {
    if (!t.showCones) return w;
    if (t.live && !i.preview) {
      const s = t.live(i.d).look, o = i.d.props.kind;
      return o === "ceiling_light" || o === "wall_light" ? s === "on" ? ol(n, i.d, i.pose, t) : w : o === "motion_sensor" && s === "active" ? Xi(n, i.d, t, !1) : w;
    }
    return Xi(n, i.d, t, i.preview);
  })}</g>
    <g class="devices">${e.map((i) => sl(i.d, i.pose, t, i.preview))}</g>
    ${rl(n, t)}
    ${t.bubbles ? y`<g class="bubbles">${e.map((i) => i.preview ? w : il(n, i.d, i.pose, t))}</g>` : w}`;
}
const Yi = ["#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#f472b6", "#60a5fa", "#f97316", "#2dd4bf"], Js = (n) => Yi[n % Yi.length], bt = "non-scaling-stroke", ll = "0.55", cl = /* @__PURE__ */ new WeakMap();
function ul(n, t, e, i) {
  const s = i.palette, o = Js(e), r = i.selectedId === t.id, a = Mt(cl, n, ga).get(t.id), l = 12 / i.scale;
  return y`
    <g class="zone-item" data-id=${t.id}>
      <path class=${`zone${t.invalid ? " broken" : ""}${r ? " selected" : ""}`} data-id=${t.id}
        d=${U(nt(n, t))} fill=${t.invalid ? "url(#zone-hatch)" : o}
        fill-opacity=${t.invalid ? w : "0.16"} stroke=${o} stroke-width="1.5" vector-effect=${bt}
        opacity=${i.selectedId !== null && !r ? ll : w}></path>
      ${a ? y`<text class="zone-label" x=${a.x} y=${a.y} text-anchor="middle" font-size=${l} font-family="system-ui, sans-serif">
        <tspan x=${a.x} dy=${-0.2 * l} font-weight="600" fill=${t.invalid ? s.invalid : s.text}>${t.name}</tspan>
        <tspan x=${a.x} dy=${1.2 * l} font-size=${l * 0.9} fill=${s.zoneLabel}>${za(da(n, t))}</tspan>
      </text>` : w}
    </g>`;
}
function dl(n, t) {
  const e = t.palette, i = n.zones.map((o, r) => ({ z: o, i: r }));
  if (t.mode !== "plan")
    return y`<g class="zones" opacity=${String(e.dimOpacity)}>${i.map(({ z: o, i: r }) => y`
      <path class="zone" data-id=${o.id} d=${U(nt(n, o))} fill="none" stroke=${Js(r)} stroke-width="1"
        vector-effect=${bt}></path>`)}</g>`;
  const s = 8 / t.scale;
  return y`
    <defs>
      <pattern id="zone-hatch" patternUnits="userSpaceOnUse" width=${s} height=${s} patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2=${s} stroke=${e.invalid} stroke-width=${1.5 / t.scale}></line>
      </pattern>
    </defs>
    <g class="zones">${i.map(({ z: o, i: r }) => ul(n, o, r, t))}</g>`;
}
function hl(n, t, e) {
  const i = e.palette, s = 14 / e.scale;
  return y`<g class="zone-members">${fa(n, t).map(({ device: o, participates: r }) => {
    const a = dt(n, o);
    return a ? r ? y`<circle class="member-ring in" cx=${a.pt.x} cy=${a.pt.y} r=${s} fill="none" stroke=${i.selection}
          stroke-width="2" vector-effect=${bt}></circle>` : y`<circle class="member-ring out" cx=${a.pt.x} cy=${a.pt.y} r=${s} fill="none" stroke=${i.dim}
          stroke-width="1.5" stroke-dasharray="3 3" vector-effect=${bt}></circle>` : w;
  })}</g>`;
}
function fl(n, t, e) {
  if (t.shape.kind !== "polygon") return w;
  const i = e.palette, s = t.shape.vertices;
  return y`${nt(n, t).map((o, r) => {
    const a = s[r], l = a.kind === "free" && a.lost === !0, u = e.vertex === r;
    return y`<circle class=${`zone-vertex${l ? " lost" : ""}${u ? " on" : ""}`} data-index=${r} cx=${o.x} cy=${o.y}
      r=${5 / e.scale} fill=${u ? i.selection : i.background} stroke=${l ? i.invalid : i.selection} stroke-width="2"
      vector-effect=${bt}></circle>`;
  })}`;
}
function pl(n, t) {
  const e = n.cursor ? [...n.points, n.cursor] : n.points;
  return y`<polyline class=${`zone-draft${n.invalid ? " invalid" : ""}`} points=${e.map((i) => `${i.x},${i.y}`).join(" ")}
    fill="none" stroke=${n.invalid ? t.palette.invalid : t.palette.selection} stroke-width="2" stroke-dasharray="5 3"
    vector-effect=${bt}></polyline>`;
}
function gl(n, t) {
  const e = t.selectedId === null ? void 0 : n.zones.find((i) => i.id === t.selectedId);
  return y`<g class="zone-overlay">
    ${e ? y`<path class="zone-outline" data-id=${e.id} d=${U(nt(n, e))} fill="none"
      stroke=${t.palette.selection} stroke-width="2.5" vector-effect=${bt}></path>` : w}
    ${e ? hl(n, e.id, t) : w}
    ${e ? fl(n, e, t) : w}
    ${t.draft ? pl(t.draft, t) : w}</g>`;
}
function ml(n) {
  const t = Math.round(n), e = String(Math.abs(t)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return t < 0 ? `-${e}` : e;
}
const wl = /* @__PURE__ */ new WeakMap(), yl = /* @__PURE__ */ new WeakMap(), to = /* @__PURE__ */ new WeakMap();
function Pe(n, t, e) {
  const i = W(n.dir), s = M(n.a, S(n.dir, t)), o = M(n.a, S(n.dir, e));
  return [M(s, S(i, n.leftOff)), M(o, S(i, n.leftOff)), C(o, S(i, n.rightOff)), C(s, S(i, n.rightOff))];
}
function Gt(n, t) {
  const e = n.walls.find((i) => i.id === t);
  if (!e) return null;
  try {
    const i = Le(n, e);
    return i.len < 1e-9 ? null : i;
  } catch {
    return null;
  }
}
const N = "non-scaling-stroke";
function bl(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const a of n.walls)
    e.set(a.a, (e.get(a.a) ?? 0) + 1), e.set(a.b, (e.get(a.b) ?? 0) + 1);
  const i = 6 / t.scale, s = 5 / t.scale, o = 2 / t.scale, r = [];
  for (const a of n.walls) {
    const l = Gt(n, a.id);
    if (!l) continue;
    const u = W(l.dir);
    for (const [d, c, f] of [[a.a, l.a, l.dir], [a.b, l.b, S(l.dir, -1)]]) {
      const h = n.nodes.find(($) => $.id === d);
      if (!h || h.host || e.get(d) !== 1) continue;
      const p = M(c, S(u, l.leftOff + i)), m = C(c, S(u, l.rightOff + i)), v = S(u, 1), g = S(M(p, m), 0.5), _ = M(C(g, S(v, -o)), S(f, s / 2)), k = C(C(g, S(v, o)), S(f, s / 2)), A = [p, _, k, m];
      r.push(y`<path class="wall-break" d=${`M${A.map(($) => `${$.x} ${$.y}`).join("L")}`} fill="none"
        stroke=${t.palette.breakLine} stroke-width="1.5" stroke-linejoin="round" vector-effect=${N}></path>`);
    }
  }
  return r.length ? y`${r}` : w;
}
function vl(n, t, e) {
  const i = W(n.dir), s = (t.swing ?? "left") === "left", o = s ? i : S(i, -1), r = s ? n.leftOff : n.rightOff, [a, l] = (t.hinge ?? "start") === "start" ? [t.offset, t.offset + t.width] : [t.offset + t.width, t.offset], u = M(M(n.a, S(n.dir, a)), S(o, r)), d = M(M(n.a, S(n.dir, l)), S(o, r)), c = M(u, S(o, t.width)), f = q(C(c, u), C(d, u)) > 0 ? 1 : 0;
  return y`
    <line x1=${u.x} y1=${u.y} x2=${c.x} y2=${c.y} stroke=${e} stroke-width="1.5" vector-effect=${N}></line>
    <path d=${`M${c.x} ${c.y}A${t.width} ${t.width} 0 0 ${f} ${d.x} ${d.y}`} fill="none" stroke=${e}
      stroke-width="1" vector-effect=${N}></path>`;
}
function $l(n, t, e) {
  const i = W(n.dir), s = n.leftOff + n.rightOff, o = [n.leftOff - s / 3, n.leftOff - 2 * s / 3].map((r) => {
    const a = M(M(n.a, S(n.dir, t.offset)), S(i, r)), l = M(M(n.a, S(n.dir, t.offset + t.width)), S(i, r));
    return y`<line x1=${a.x} y1=${a.y} x2=${l.x} y2=${l.y} stroke=${e} stroke-width="1.5" vector-effect=${N}></line>`;
  });
  return y`${o}`;
}
function xl(n, t, e) {
  const i = Gt(n, t.wallId);
  if (!i) return w;
  const s = e.palette, o = t.invalid ? s.invalid : t.kind === "window" ? s.window : s.door, r = Pe(i, t.offset, t.offset + t.width), a = t.kind === "door" || t.kind === "gate" || t.kind === "wicket";
  return y`
    <g class=${`opening ${t.kind}${t.invalid ? " invalid" : ""}`}>
      <path d=${U(r)} fill=${t.invalid ? s.invalid : "none"} fill-opacity="0.45"></path>
      ${a ? vl(i, t, o) : t.kind === "window" ? $l(i, t, o) : w}
    </g>`;
}
function Ki(n, t, e, i, s) {
  const o = s.palette.dim, r = 6 / s.scale, a = M(n, S(e, i)), l = M(t, S(e, i)), u = (c, f) => {
    const h = M(f, S(e, i + r));
    return y`<line x1=${c.x} y1=${c.y} x2=${h.x} y2=${h.y} stroke=${o} stroke-width="0.75" vector-effect=${N}></line>`;
  }, d = M(S(M(a, l), 0.5), S(e, 9 / s.scale));
  return y`
    <g class="dim">
      ${u(M(n, S(e, 2 / s.scale)), n)}${u(M(t, S(e, 2 / s.scale)), t)}
      <line x1=${a.x} y1=${a.y} x2=${l.x} y2=${l.y} stroke=${o} stroke-width="1" vector-effect=${N}></line>
      <text x=${d.x} y=${d.y} text-anchor="middle" dominant-baseline="middle" font-size=${11 / s.scale}
        fill=${o} font-family="system-ui, sans-serif">${ml(D(n, t))}</text>
    </g>`;
}
function kl(n, t) {
  const e = t.selection;
  if (!e) return w;
  const i = t.palette, s = 4 / t.scale, o = (r) => y`<circle cx=${r.x} cy=${r.y} r=${s} fill=${i.selection}></circle>`;
  if (e.kind === "node") {
    const r = n.nodes.find((a) => a.id === e.id);
    return r ? o(r) : w;
  }
  if (e.kind === "wall") {
    const r = Mt(to, n, Rs).get(e.id), a = Gt(n, e.id);
    if (!r || !a) return w;
    const l = W(a.dir);
    return y`
      <path d=${U(r)} fill=${i.selection} fill-opacity="0.15" stroke=${i.selection} stroke-width="1.5"
        stroke-dasharray="4 3" vector-effect=${N}></path>
      ${o(a.a)}${o(a.b)}
      ${Ki(a.a, a.b, l, a.leftOff + 18 / t.scale, t)}`;
  }
  if (e.kind === "opening") {
    const r = n.openings.find((f) => f.id === e.id), a = r ? Gt(n, r.wallId) : null;
    if (!r || !a) return w;
    const l = S(W(a.dir), -1), u = a.rightOff + 18 / t.scale, d = (f) => M(a.a, S(a.dir, f)), c = [[0, r.offset], [r.offset, r.offset + r.width], [r.offset + r.width, a.len]];
    return y`
      <path d=${U(Pe(a, r.offset, r.offset + r.width))} fill="none" stroke=${i.selection}
        stroke-width="1.5" stroke-dasharray="4 3" vector-effect=${N}></path>
      ${c.filter(([f, h]) => h - f >= 1).map(([f, h]) => Ki(d(f), d(h), l, u, t))}`;
  }
  if (e.kind === "zone" && t.mode === "automation") {
    const r = n.zones.find((a) => a.id === e.id);
    return r ? y`<path class="zone-pick" d=${U(nt(n, r))} fill="none" stroke=${i.selection} stroke-width="2.5"
      vector-effect=${N}></path>` : w;
  }
  return w;
}
function _l(n, t, e) {
  return D(n, t) < 1e-6 ? null : Pe(Ts(n, t, e.thickness, e.baseline), 0, D(n, t));
}
function Al(n, t) {
  const { preview: e, palette: i } = t, s = 1e7, o = e.orthoFrom, r = e.opening, a = r ? Gt(n, r.wallId) : null;
  return y`
    ${o ? y`<path d=${`M${o.x - s} ${o.y}H${o.x + s}M${o.x} ${o.y - s}V${o.y + s}`}
      stroke=${i.snap} stroke-width="0.75" stroke-dasharray="6 4" stroke-opacity="0.6" vector-effect=${N}></path>` : w}
    ${(e.walls ?? []).map((l) => {
    const u = _l(l.a, l.b, l.props);
    return y`<g class="preview-wall">
        ${u ? y`<path d=${U(u)} fill=${i.selection} fill-opacity="0.35"></path>` : w}
        <line x1=${l.a.x} y1=${l.a.y} x2=${l.b.x} y2=${l.b.y} stroke=${i.selection} stroke-width="1"
          stroke-dasharray="4 3" vector-effect=${N}></line></g>`;
  })}
    ${r && a ? y`<path class=${`preview-opening${r.invalid ? " invalid" : ""}`}
      d=${U(Pe(a, r.offset, r.offset + r.width))}
      fill=${r.invalid ? i.invalid : r.kind === "window" ? i.window : i.selection} fill-opacity="0.55"></path>` : w}
    ${El(n, t)}`;
}
function Sl(n, t) {
  const e = t.palette, i = 5 / t.scale;
  return y`<g class="snap-start">
    <rect x=${n.x - i} y=${n.y - i} width=${2 * i} height=${2 * i} fill="none" stroke=${e.background}
      stroke-width="4" vector-effect=${N}></rect>
    <rect x=${n.x - i} y=${n.y - i} width=${2 * i} height=${2 * i} fill="none" stroke=${e.snap}
      stroke-width="1.5" vector-effect=${N}></rect></g>`;
}
function El(n, t) {
  const e = t.preview, i = t.palette, s = e.anchor ? Sl(e.anchor, t) : w, o = e.snap;
  if (!o || o.kind === "none") return s;
  const r = (h) => h / t.scale, { x: a, y: l } = o.pt, u = { stroke: i.background, width: "3" };
  let d, c = w;
  if (o.kind === "node" || o.kind === "corner") {
    const h = r(5);
    d = y`<g class=${o.kind === "node" ? "snap-node" : "snap-corner"}><rect x=${a - h} y=${l - h} width=${2 * h} height=${2 * h} fill=${i.snap}
      stroke=${u.stroke} stroke-width=${u.width} paint-order="stroke" vector-effect=${N}></rect></g>`;
  } else if (o.kind === "mid") {
    const h = r(11) / Math.sqrt(3), p = `M${a} ${l - h}L${a + h * 0.866} ${l + h / 2}L${a - h * 0.866} ${l + h / 2}Z`;
    d = y`<g class="snap-mid"><path d=${p} fill=${i.snap} stroke=${u.stroke} stroke-width=${u.width}
      paint-order="stroke" stroke-linejoin="round" vector-effect=${N}></path></g>`;
  } else if (o.kind === "zoneVertex") {
    const h = r(7), p = `M${a} ${l - h}L${a + h} ${l}L${a} ${l + h}L${a - h} ${l}Z`;
    d = y`<g class="snap-zone-vertex"><path d=${p} fill="none" stroke=${u.stroke} stroke-width="5"
      vector-effect=${N}></path><path d=${p} fill="none" stroke=${i.snap} stroke-width="2" vector-effect=${N}></path></g>`;
  } else if (o.kind === "wall" || o.kind === "zoneEdge") {
    const h = r(5), p = `M${a - h} ${l - h}L${a + h} ${l + h}M${a - h} ${l + h}L${a + h} ${l - h}`;
    d = y`<g class="snap-wall">
      <path d=${p} fill="none" stroke=${u.stroke} stroke-width="5" stroke-linecap="round" vector-effect=${N}></path>
      <path d=${p} fill="none" stroke=${i.snap} stroke-width="2" stroke-linecap="round" vector-effect=${N}></path></g>`;
    const m = o.endpoint.kind === "wall" ? Mt(to, n, Rs).get(o.endpoint.wallId) : void 0;
    m && (c = y`<path class="snap-wall-hl" d=${U(m)} fill="none" stroke=${i.snap} stroke-width="2.5"
        stroke-opacity="0.9" vector-effect=${N}></path>`);
  } else {
    const h = r(4), p = `M${a - h} ${l}H${a + h}M${a} ${l - h}V${l + h}`;
    d = y`<g class="snap-grid">
      <path d=${p} fill="none" stroke=${u.stroke} stroke-width="4" stroke-linecap="round" vector-effect=${N}></path>
      <path d=${p} fill="none" stroke=${i.snap} stroke-width="1.5" stroke-linecap="round" vector-effect=${N}></path></g>`;
  }
  const f = x(`snapmark.${o.kind}`);
  return y`
    ${c}${s}${d}
    <text class="snap-label" x=${a + r(9)} y=${l - r(9)} font-size=${r(11)} fill=${i.snap} stroke=${i.background}
      stroke-width="3" paint-order="stroke" vector-effect=${N} font-family="system-ui, sans-serif">${f}</text>`;
}
function Ml(n, t) {
  var f;
  const e = t.preview.level ?? n, i = t.palette, s = Mt(wl, e, (h) => Rr(h)), o = e.walls.filter((h) => h.type === "railing" || h.type === "fence"), r = o.length ? Mt(yl, e, zs) : null, a = t.selection, l = (t.mode ?? "plan") === "plan", u = l ? w : String(i.dimOpacity), d = (a == null ? void 0 : a.kind) === "zone" ? a.id : null, c = t.mode ?? "plan";
  return y`
    ${dl(e, { palette: i, scale: t.scale, selectedId: d, mode: c === "automation" ? "plan" : c })}
    <path class="walls" d=${s.map((h) => h.map(U).join("")).join("")} fill=${i.wall} fill-rule="evenodd" opacity=${u}></path>
    ${r ? y`<g class="railings" opacity=${u}>${o.flatMap((h) => (r.get(h.id) ?? []).map((p) => y`<path d=${U(p)} fill=${i.railing}></path>`))}</g>` : w}
    <g class="openings" opacity=${u}>${e.openings.map((h) => xl(e, h, t))}</g>
    <g class="wall-breaks" opacity=${u}>${bl(e, t)}</g>
    ${l ? gl(e, {
    palette: i,
    scale: t.scale,
    selectedId: d,
    draft: t.preview.zoneDraft,
    vertex: ((f = t.preview.zoneVertex) == null ? void 0 : f.zoneId) === d ? t.preview.zoneVertex.index : null
  }) : w}
    <g class="devices-layer">${l ? w : al(e, {
    palette: i,
    scale: t.scale,
    selection: a,
    showCones: t.showCones ?? !0,
    dim: !1,
    preview: t.preview.device,
    ...c === "binding" || c === "automation" ? {
      bindingStatus: c === "binding" ? t.bindingStatus : void 0,
      containerState: t.containerState,
      live: t.live,
      bubbles: t.bubbles
    } : {}
  })}</g>
    <g class="selection">${kl(e, t)}</g>
    <g class="preview">${Al(e, t)}</g>`;
}
const Ll = {
  background: "#0b1220",
  grid: "#1c2840",
  gridMajor: "#26355a",
  wall: "#cbd5e1",
  railing: "#94a3b8",
  zoneLabel: "#94a3b8",
  window: "#38bdf8",
  door: "#94a3b8",
  selection: "#60a5fa",
  invalid: "#f43f5e",
  snap: "#facc15",
  dim: "#94a3b8",
  device: "#fbbf24",
  deviceFill: "#1e293b",
  cone: "#fbbf24",
  motionCone: "#a78bfa",
  modeBubble: "#34d399",
  breakLine: "#94a3b8",
  dimOpacity: 0.35,
  powerLive: "#38bdf8",
  powerIdle: "#2f6f93",
  powerDead: "#475569",
  powerNoData: "#64748b",
  powerRemainder: "#fbbf24",
  blockFill: "#121b2f",
  blockStroke: "#3b4a66",
  blockName: "#e2e8f0",
  blockValue: "#b4c0d3",
  blockInvalid: "#fb7185",
  portFill: "#0b1220",
  portIcon: "#cbd5e1",
  panel: "#0f172a",
  border: "#1e293b",
  text: "#e2e8f0",
  muted: "#64748b",
  accent: "#1d4ed8",
  accentText: "#ffffff",
  input: "#111a2e",
  inputBorder: "#334155"
}, Ol = {
  background: "#f3efe8",
  grid: "#e6dfd4",
  gridMajor: "#d8cfc1",
  wall: "#2b2622",
  railing: "#7a7067",
  zoneLabel: "#7a7067",
  window: "#4a9fd0",
  door: "#7a7067",
  selection: "#2563eb",
  invalid: "#e5484d",
  snap: "#d97706",
  dim: "#6b6258",
  device: "#b45309",
  deviceFill: "#fffbeb",
  cone: "#d97706",
  motionCone: "#7c3aed",
  modeBubble: "#047857",
  breakLine: "#7c7368",
  dimOpacity: 0.4,
  powerLive: "#0284c7",
  powerIdle: "#7fb3d1",
  powerDead: "#b3a999",
  powerNoData: "#998f84",
  powerRemainder: "#b45309",
  blockFill: "#ffffff",
  blockStroke: "#c9bfb1",
  blockName: "#2b2622",
  blockValue: "#5c534b",
  blockInvalid: "#cd2b31",
  portFill: "#ffffff",
  portIcon: "#4a423b",
  panel: "#faf7f2",
  border: "#e0d8cc",
  text: "#2b2622",
  muted: "#8a8076",
  accent: "#2563eb",
  accentText: "#ffffff",
  input: "#ffffff",
  inputBorder: "#d6cfc4"
};
function eo(n) {
  return n ? Ll : Ol;
}
const Cl = et`
  .bubble { pointer-events: none; transform-box: fill-box; transform-origin: center; }
  .bubble-in { animation: bubble-pop 180ms ease-out; }
  .bubble-out { animation: bubble-fade 400ms forwards; }
  @keyframes bubble-pop { 0% { transform: scale(0.6); opacity: 0; } 70% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
  @keyframes bubble-fade { from { opacity: 1; } to { opacity: 0; transform: scale(0.9); } }
  @media (prefers-reduced-motion: reduce) { .bubble-in, .bubble-out { animation: none; } .bubble-out { opacity: 0; } }
`, Pl = 3;
function Ct(n) {
  if (typeof n == "number")
    return n === Pl ? "Connection lost" : `Connection error ${n}`;
  if (typeof n == "string") return n;
  if (n instanceof Error) return n.message;
  if (typeof n == "object" && n !== null) {
    const t = n;
    if (typeof t.message == "string" && t.message) return t.message;
    if (t.code !== void 0) return String(t.code);
  }
  return typeof n == "object" && n !== null ? "Unknown error" : String(n);
}
const Qi = /* @__PURE__ */ new Map([
  ["not confirmed", "rules.error.notConfirmed"],
  ["virtual switch loop", "rules.error.virtualLoop"],
  ["device switched back", "rules.error.switchedBack"]
]);
function Il(n) {
  var i;
  const t = n.reason !== void 0 ? Qi.get(n.reason) : void 0, e = ((i = n.last) == null ? void 0 : i.error) !== void 0 ? Qi.get(n.last.error) : void 0;
  return !t && !e ? n : { ...n, ...t ? { reason: x(t) } : {}, ...e && n.last ? { last: { ...n.last, error: x(e) } } : {} };
}
const Nl = "ended: switched elsewhere";
function Tl(n) {
  return n.sent === !1 && /^(kept|already) on by /.test(n.reason);
}
const Fl = {
  "button: auto": "auto",
  "auto again": "autoAgain",
  "button: manual": "manualButton",
  "switched off elsewhere: waits for new motion": "releasedOff",
  "found on": "found",
  // the command sent on entering auto (a fresh decision)
  "back to auto: no motion": "autoOff",
  "back to auto: not dark": "autoOffLight",
  "back to auto: motion": "autoOn",
  // the blocker and the daylight
  blocked: "blocked",
  "unblocked: motion": "unblockedOn",
  "unblocked: no motion": "unblockedOff",
  "unblocked: not dark": "unblockedLight",
  daylight: "daylight"
};
function Rl(n) {
  return Fl[n.reason];
}
function zl(n) {
  return n.sent === !1 && (n.reason === Nl || n.reason.startsWith("switched elsewhere"));
}
const Hn = 5e3, Un = 12, Ie = 6e4;
function Ji(n) {
  n().catch(() => {
  });
}
class Vn {
  constructor(t, e) {
    this.host = t, this.connection = e, this.planId = null, this.sub = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null, this.conn = null, this.retryTimer = null, this.retries = 0, this.onDisconnected = () => {
      this.cancelRetry(), this.drop(!1), this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.host.requestUpdate();
    }, this.onReady = () => {
      this.cancelRetry(), this.retries = 0, this.drop(!0), this.subscribe();
    };
  }
  /** The first full message for the watched plan has arrived. */
  get ready() {
    return this.gotFull;
  }
  /** Why there are no live rule state (no subscription support, or the subscription failed), else null. */
  get error() {
    return this.failure;
  }
  /** The live trace of a saved rule; undefined for a rule the server does not know (not saved yet). */
  trace(t) {
    return this.map.get(t);
  }
  watch(t) {
    t !== this.planId && (this.stop(), this.planId = t, t !== null && this.start());
  }
  /**
   * Ends the subscription (also one still being set up), cancels the retries, stops listening to the
   * connection and forgets the states; any plan can be watched again.
   */
  stop() {
    this.unlisten(), this.cancelRetry(), this.retries = 0, this.drop(!0), this.planId = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null;
  }
  start() {
    var e, i;
    const t = this.connection();
    if (!(t != null && t.subscribeMessage)) {
      this.setFailure(x("output.noLive"));
      return;
    }
    this.conn = t, (e = t.addEventListener) == null || e.call(t, "disconnected", this.onDisconnected), (i = t.addEventListener) == null || i.call(t, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var e, i;
    const t = this.conn;
    this.conn = null, (e = t == null ? void 0 : t.removeEventListener) == null || e.call(t, "disconnected", this.onDisconnected), (i = t == null ? void 0 : t.removeEventListener) == null || i.call(t, "ready", this.onReady);
  }
  /** Ends the current subscription: its messages are ignored from now on; `unsubscribe` also tells the server. */
  drop(t) {
    const e = this.sub;
    this.sub = null, e && (e.live = !1, t && e.unsub && Ji(e.unsub));
  }
  subscribe() {
    const t = this.conn, e = this.planId;
    if (!(t != null && t.subscribeMessage) || e === null) return;
    const i = { live: !0, unsub: null };
    this.sub = i, t.subscribeMessage(
      (s) => {
        i.live && this.apply(s);
      },
      { type: "plan_studio/rules/subscribe", plan_id: e },
      { resubscribe: !1 }
    ).then(
      (s) => {
        if (!i.live) {
          Ji(s);
          return;
        }
        i.unsub = s, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (s) => {
        i.live && (i.live = !1, this.sub = null, this.setFailure(Ct(s)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, this.retries < Un ? Hn : Ie);
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  apply(t) {
    const e = Object.entries(t.rules ?? {}).map(([i, s]) => [i, Il(s)]);
    if (t.full)
      this.map = new Map(e), this.gotFull = !0;
    else
      for (const [i, s] of e) this.map.set(i, s);
    this.host.requestUpdate();
  }
  setFailure(t) {
    this.failure = t, this.host.requestUpdate();
  }
}
const Dl = 5e3, Bl = 12;
function ts(n) {
  n().catch(() => {
  });
}
class Hl {
  constructor(t, e) {
    this.host = t, this.connection = e, this.planId = null, this.sub = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null, this.conn = null, this.retryTimer = null, this.retries = 0, this.onDisconnected = () => {
      this.cancelRetry(), this.drop(!1), this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.host.requestUpdate();
    }, this.onReady = () => {
      this.cancelRetry(), this.retries = 0, this.drop(!0), this.subscribe();
    };
  }
  /** The first full message for the watched plan has arrived. */
  get ready() {
    return this.gotFull;
  }
  /** Why there are no live outputs (no subscription support, or the subscription failed), else null. */
  get error() {
    return this.failure;
  }
  get(t) {
    return this.map.get(t);
  }
  /** The device's live state; undefined when the saved plan has no such container or has it as another kind. */
  stateOf(t) {
    const e = this.map.get(t.id);
    return (e == null ? void 0 : e.kind) === t.props.kind ? e : void 0;
  }
  watch(t) {
    t !== this.planId && (this.stop(), this.planId = t, t !== null && this.start());
  }
  /**
   * Ends the subscription (also one still being set up), cancels the retries, stops listening to the
   * connection and forgets the states; any plan can be watched again.
   */
  stop() {
    this.unlisten(), this.cancelRetry(), this.retries = 0, this.drop(!0), this.planId = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null;
  }
  start() {
    var e, i;
    const t = this.connection();
    if (!(t != null && t.subscribeMessage)) {
      this.setFailure(x("output.noLive"));
      return;
    }
    this.conn = t, (e = t.addEventListener) == null || e.call(t, "disconnected", this.onDisconnected), (i = t.addEventListener) == null || i.call(t, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var e, i;
    const t = this.conn;
    this.conn = null, (e = t == null ? void 0 : t.removeEventListener) == null || e.call(t, "disconnected", this.onDisconnected), (i = t == null ? void 0 : t.removeEventListener) == null || i.call(t, "ready", this.onReady);
  }
  /** Ends the current subscription: its messages are ignored from now on; `unsubscribe` also tells the server. */
  drop(t) {
    const e = this.sub;
    this.sub = null, e && (e.live = !1, t && e.unsub && ts(e.unsub));
  }
  subscribe() {
    const t = this.conn, e = this.planId;
    if (!(t != null && t.subscribeMessage) || e === null) return;
    const i = { live: !0, unsub: null };
    this.sub = i, t.subscribeMessage(
      (s) => {
        i.live && this.apply(s);
      },
      { type: "plan_studio/containers/subscribe", plan_id: e },
      { resubscribe: !1 }
    ).then(
      (s) => {
        if (!i.live) {
          ts(s);
          return;
        }
        i.unsub = s, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (s) => {
        i.live && (i.live = !1, this.sub = null, this.setFailure(Ct(s)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, this.retries < Bl ? Dl : Ie);
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  apply(t) {
    const e = Object.entries(t.containers ?? {});
    if (t.full)
      this.map = new Map(e), this.gotFull = !0;
    else
      for (const [i, s] of e) this.map.set(i, s);
    this.host.requestUpdate();
  }
  setFailure(t) {
    this.failure = t, this.host.requestUpdate();
  }
}
function es(n) {
  n().catch(() => {
  });
}
class no {
  constructor(t, e, i = Date.now) {
    this.host = t, this.connection = e, this.now = i, this.planId = null, this.sub = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null, this.conn = null, this.retryTimer = null, this.retries = 0, this.merged = null, this.version = 0, this.onDisconnected = () => {
      this.cancelRetry(), this.drop(!1), this.forget(), this.host.requestUpdate();
    }, this.onReady = () => {
      this.cancelRetry(), this.retries = 0, this.drop(!0), this.subscribe();
    };
  }
  /** The first event for the watched plan has arrived. */
  get ready() {
    return this.gotFull;
  }
  /** Why there is no live state (no subscription support, or the subscription failed), else null. */
  get error() {
    return this.failure;
  }
  /** The state of a virtual switch device; undefined while unknown (not saved yet, or no event yet). */
  stateOf(t) {
    var e;
    return (e = this.map.get(t)) == null ? void 0 : e.state;
  }
  /** `states` with the virtual switches added; `states` itself while there are none. */
  merge(t) {
    if (this.map.size === 0) return t;
    const e = this.merged;
    if (e && e.states === t && e.version === this.version) return e.out;
    const i = { ...t };
    for (const [s, o] of this.map) i[Er(s)] = { state: o.state, attributes: {}, last_changed: o.since };
    return this.merged = { states: t, version: this.version, out: i }, i;
  }
  watch(t) {
    t !== this.planId && (this.stop(), this.planId = t, t !== null && this.start());
  }
  stop() {
    this.unlisten(), this.cancelRetry(), this.retries = 0, this.drop(!0), this.planId = null, this.forget(), this.failure = null;
  }
  forget() {
    this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.version++;
  }
  start() {
    var e, i;
    const t = this.connection();
    if (!(t != null && t.subscribeMessage)) {
      this.setFailure(x("output.noLive"));
      return;
    }
    this.conn = t, (e = t.addEventListener) == null || e.call(t, "disconnected", this.onDisconnected), (i = t.addEventListener) == null || i.call(t, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var e, i;
    const t = this.conn;
    this.conn = null, (e = t == null ? void 0 : t.removeEventListener) == null || e.call(t, "disconnected", this.onDisconnected), (i = t == null ? void 0 : t.removeEventListener) == null || i.call(t, "ready", this.onReady);
  }
  drop(t) {
    const e = this.sub;
    this.sub = null, e && (e.live = !1, t && e.unsub && es(e.unsub));
  }
  subscribe() {
    const t = this.conn, e = this.planId;
    if (!(t != null && t.subscribeMessage) || e === null) return;
    const i = { live: !0, unsub: null };
    this.sub = i, t.subscribeMessage(
      (s) => {
        i.live && this.apply(s);
      },
      { type: "plan_studio/virtual/subscribe", plan_id: e },
      { resubscribe: !1 }
    ).then(
      (s) => {
        if (!i.live) {
          es(s);
          return;
        }
        i.unsub = s, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (s) => {
        i.live && (i.live = !1, this.sub = null, this.setFailure(Ct(s)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, this.retries < Un ? Hn : Ie);
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  /** The event is the whole map: a device whose state did not change keeps its time, a new or changed one gets this frame's. */
  apply(t) {
    const e = new Date(this.now()).toISOString(), i = /* @__PURE__ */ new Map();
    for (const [s, o] of Object.entries(t.states ?? {})) {
      if (o !== "on" && o !== "off") continue;
      const r = this.map.get(s);
      i.set(s, r && r.state === o ? r : { state: o, since: e });
    }
    this.map = i, this.gotFull = !0, this.version++, this.host.requestUpdate();
  }
  setFailure(t) {
    this.failure = t, this.host.requestUpdate();
  }
}
function ns(n) {
  n().catch(() => {
  });
}
class io {
  constructor(t, e, i) {
    this.host = t, this.connection = e, this.spec = i, this.watched = void 0, this.sub = null, this.gotEvent = !1, this.failure = null, this.conn = null, this.retryTimer = null, this.retries = 0, this.onDisconnected = () => {
      this.cancelRetry(), this.drop(!1), this.forget(), this.host.requestUpdate();
    }, this.onReady = () => {
      this.cancelRetry(), this.retries = 0, this.drop(!0), this.subscribe();
    };
  }
  /** The first event of the watched subscription has arrived. */
  get ready() {
    return this.gotEvent;
  }
  /** Why there is no data (no subscription support, or the subscription failed), else null. */
  get error() {
    return this.failure;
  }
  watch(t) {
    t !== this.watched && (this.stop(), t !== void 0 && (this.watched = t, this.start()));
  }
  stop() {
    this.unlisten(), this.cancelRetry(), this.retries = 0, this.drop(!0), this.watched = void 0, this.forget(), this.failure = null;
  }
  forget() {
    this.gotEvent = !1, this.spec.forget();
  }
  start() {
    var e, i;
    const t = this.connection();
    if (!(t != null && t.subscribeMessage)) {
      this.setFailure(x("output.noLive"));
      return;
    }
    this.conn = t, (e = t.addEventListener) == null || e.call(t, "disconnected", this.onDisconnected), (i = t.addEventListener) == null || i.call(t, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var e, i;
    const t = this.conn;
    this.conn = null, (e = t == null ? void 0 : t.removeEventListener) == null || e.call(t, "disconnected", this.onDisconnected), (i = t == null ? void 0 : t.removeEventListener) == null || i.call(t, "ready", this.onReady);
  }
  drop(t) {
    const e = this.sub;
    this.sub = null, e && (e.live = !1, t && e.unsub && ns(e.unsub));
  }
  subscribe() {
    const t = this.conn, e = this.watched;
    if (!(t != null && t.subscribeMessage) || e === void 0) return;
    const i = { live: !0, unsub: null };
    this.sub = i, t.subscribeMessage((s) => {
      i.live && this.apply(s);
    }, this.spec.message(e), { resubscribe: !1 }).then(
      (s) => {
        if (!i.live) {
          ns(s);
          return;
        }
        i.unsub = s, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (s) => {
        i.live && (i.live = !1, this.sub = null, this.setFailure(Ct(s)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, this.retries < Un ? Hn : Ie);
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  apply(t) {
    this.spec.event(t), this.gotEvent = !0, this.host.requestUpdate();
  }
  setFailure(t) {
    this.failure = t, this.host.requestUpdate();
  }
}
const Wn = (n) => {
  var t;
  return n.name || ((t = n.device) == null ? void 0 : t.name) || n.id;
};
function so(n) {
  let t = null;
  for (const e of n.levels) (!t || e.order < t.order) && (t = e);
  return t;
}
class Ne {
  constructor(t, e) {
    this.view = null, this.version = null, this.sub = new io(t, e, {
      message: (i) => ({ type: "plan_studio/view/subscribe", ...i === null ? {} : { plan_id: i } }),
      event: (i) => {
        this.view = i.plan ?? null, this.version = typeof i.version == "string" ? i.version : null;
      },
      forget: () => {
        this.view = null, this.version = null;
      }
    });
  }
  /** The first frame of the watched subscription has arrived. */
  get ready() {
    return this.sub.ready;
  }
  /** The latest view; null before the first frame and when the plan does not exist. */
  get plan() {
    return this.view;
  }
  /** Why there is no view (no subscription support, or the subscription failed), else null. */
  get error() {
    return this.sub.error;
  }
  /** The server's Plan Studio version from the latest frame; null before it. */
  get serverVersion() {
    return this.version;
  }
  watch(t) {
    this.sub.watch(t);
  }
}
const ne = (n) => typeof n == "number" && Number.isFinite(n) ? new Date(n * 1e3).toISOString() : void 0;
function is(n) {
  n().catch(() => {
  });
}
class Ul {
  constructor(t, e) {
    this.connection = t, this.onChange = e, this.key = null, this.ids = [], this.sub = null, this.map = /* @__PURE__ */ new Map(), this.conn = null, this.onDisconnected = () => {
      this.drop(!1), this.map = /* @__PURE__ */ new Map();
    }, this.onReady = () => {
      this.drop(!0), this.map = /* @__PURE__ */ new Map(), this.subscribe();
    };
  }
  /** `states` with the feed's entities replaced by their per-message states; `states` itself when the feed is empty. */
  overlay(t) {
    return this.map.size === 0 ? t : { ...t, ...Object.fromEntries(this.map) };
  }
  watch(t) {
    var o, r;
    const e = t ? [...new Set(t)].sort() : [], i = e.length ? e.join(`
`) : null;
    if (i === this.key || (this.stop(), i === null)) return;
    this.key = i, this.ids = e;
    const s = this.connection();
    s != null && s.subscribeMessage && (this.conn = s, (o = s.addEventListener) == null || o.call(s, "disconnected", this.onDisconnected), (r = s.addEventListener) == null || r.call(s, "ready", this.onReady), this.subscribe());
  }
  /** Ends the subscription, stops listening to the connection and forgets the states. */
  stop() {
    var e, i;
    const t = this.conn;
    this.conn = null, (e = t == null ? void 0 : t.removeEventListener) == null || e.call(t, "disconnected", this.onDisconnected), (i = t == null ? void 0 : t.removeEventListener) == null || i.call(t, "ready", this.onReady), this.drop(!0), this.key = null, this.ids = [], this.map = /* @__PURE__ */ new Map();
  }
  drop(t) {
    const e = this.sub;
    this.sub = null, e && (e.live = !1, t && e.unsub && is(e.unsub));
  }
  subscribe() {
    const t = this.conn;
    if (!(t != null && t.subscribeMessage) || this.ids.length === 0) return;
    const e = { live: !0, unsub: null };
    this.sub = e, t.subscribeMessage(
      (i) => {
        e.live && this.apply(i);
      },
      { type: "subscribe_entities", entity_ids: this.ids },
      { resubscribe: !1 }
    ).then(
      (i) => {
        e.live ? e.unsub = i : is(i);
      },
      () => {
        e.live && (e.live = !1, this.sub = null);
      }
    );
  }
  apply(t) {
    var e;
    for (const [i, s] of Object.entries(t.a ?? {}))
      !s || typeof s.s != "string" || this.map.set(i, { state: s.s, attributes: { ...s.a ?? {} }, last_changed: ne(s.lc) ?? ne(s.lu) });
    for (const [i, s] of Object.entries(t.c ?? {})) {
      const o = this.map.get(i);
      if (!o || !s) continue;
      const r = { ...o, attributes: { ...o.attributes } }, a = s["+"];
      if (a) {
        const l = typeof a.s == "string" && a.s !== o.state;
        typeof a.s == "string" && (r.state = a.s), a.a && typeof a.a == "object" && Object.assign(r.attributes, a.a);
        const u = ne(a.lc) ?? (l ? ne(a.lu) : void 0);
        u && (r.last_changed = u);
      }
      for (const l of ((e = s["-"]) == null ? void 0 : e.a) ?? []) delete r.attributes[l];
      this.map.set(i, r);
    }
    for (const i of t.r ?? []) this.map.delete(i);
    this.onChange();
  }
}
const jn = (n) => (n == null ? void 0 : n.props.kind) === "equipment" && !!n.props.inverter, Vl = (n) => n.props.kind !== "equipment" || !!n.props.controllable, Wl = ["grid", "device", "bus", "battery", "pv", "transfer", "remainder"];
function qn(n, t) {
  const e = (i, s) => ({ name: i, dir: s });
  switch (n.kind) {
    case "grid":
      return [e("OUT", "out")];
    case "device":
      return jn(t.device(n.deviceId)) ? [e("IN", "in"), e("OUT", "out"), e("PV", "in"), e("BAT", "out")] : n.output === !1 ? [e("IN", "in")] : [e("IN", "in"), e("OUT", "out")];
    case "battery":
      return [e("BAT", "in")];
    case "pv":
      return [e("OUT", "out")];
    case "remainder":
      return [e("IN", "in")];
    case "transfer":
      return n.form === "2in1out" ? [e("A", "in"), e("B", "in"), e("OUT", "out")] : n.form === "1in2out" ? [e("IN", "in"), e("A", "out"), e("B", "out")] : [];
    default:
      return [];
  }
}
const Q = (n) => typeof n == "object" && n !== null && !Array.isArray(n), St = (n) => typeof n == "number" && Number.isFinite(n), jl = ["top", "right", "bottom", "left"], ql = ["2in1out", "1in2out"];
function Gl(n, t) {
  let e = n;
  if (e.kind === "bus" && !(St(e.w) && St(e.h) && e.w >= 1 && e.h >= 1) && (e = { ...e, w: 240, h: 12 }), e.kind === "transfer" && !ql.includes(e.form) && (e = { ...e, form: "2in1out" }), !("portPins" in e)) return e;
  const i = e.portPins, s = new Set(qn(e, t).map((u) => u.name)), o = {};
  let r = Q(i);
  for (const [u, d] of Q(i) ? Object.entries(i) : []) {
    if (!s.has(u) || !Q(d) || !jl.includes(d.side) || !St(d.at)) {
      r = !1;
      continue;
    }
    const c = Math.min(1, Math.max(0, d.at));
    c !== d.at && (r = !1), o[u] = c === d.at ? d : { side: d.side, at: c };
  }
  if (r) return e;
  const { portPins: a, ...l } = e;
  return Object.keys(o).length ? { ...l, portPins: o } : l;
}
function Zl(n, t) {
  if (!Q(n)) return;
  const e = Array.isArray(n.blocks) ? n.blocks : [], i = Array.isArray(n.wires) ? n.wires : [];
  let s = !Array.isArray(n.blocks) || !Array.isArray(n.wires);
  const o = [], r = /* @__PURE__ */ new Set();
  for (const d of e)
    if (Q(d) && typeof d.id == "string" && d.id && Wl.includes(d.kind) && St(d.x) && St(d.y)) {
      const c = Gl(d, t);
      c !== d && (s = !0), c.kind === "transfer" && c.form !== d.form && r.add(c.id), o.push(c);
    } else s = !0;
  const a = new Map(o.map((d) => [d.id, d])), l = (d) => {
    var f;
    if (!Q(d)) return null;
    if (typeof d.bus == "string") {
      if (((f = a.get(d.bus)) == null ? void 0 : f.kind) !== "bus" || !St(d.at)) return null;
      const h = Math.min(1, Math.max(0, d.at));
      return h === d.at ? d : { bus: d.bus, at: h };
    }
    const c = typeof d.block == "string" ? a.get(d.block) : void 0;
    return c && !r.has(c.id) && qn(c, t).some((h) => h.name === d.port) ? d : null;
  }, u = [];
  for (const d of i) {
    const c = Q(d) ? l(d.from) : null, f = Q(d) ? l(d.to) : null;
    if (!Q(d) || typeof d.id != "string" || !d.id || !c || !f) {
      s = !0;
      continue;
    }
    c === d.from && f === d.to ? u.push(d) : (s = !0, u.push({ ...d, from: c, to: f }));
  }
  return s ? { ...n, blocks: o, wires: u } : n;
}
const Te = 11, ve = 18, $e = 30, Xl = 12, Yl = 120, V = 14, Ke = 24, ss = 6, Kl = 2 * Te + 6, Ql = V, Jl = 1e6, os = {
  top: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 }
}, Fe = (n) => ({ x: n.x + n.w / 2, y: n.y + n.h / 2 });
function Gn(n, t) {
  var e;
  return n.kind === "device" ? ((e = t.device(n.deviceId)) == null ? void 0 : e.name) ?? "" : n.name ?? "";
}
function tc(n, t) {
  const e = (...i) => i.filter(Boolean).length;
  switch (n.kind) {
    case "grid":
      return 1 + e(n.voltage);
    case "device": {
      const i = t.device(n.deviceId);
      if (!i) return 1;
      const s = i.bindings ?? {}, o = jn(i);
      return e(o ? s.power_in : s.power, o && s.power_out, s.voltage, s.control, o);
    }
    case "battery":
      return 2;
    case "remainder":
      return 2;
    case "bus":
      return 0;
    default:
      return 1;
  }
}
function Pt(n, t, e) {
  return e ? Yn(e, n, t).r : Zn(n, t);
}
function Zn(n, t) {
  return n.kind === "bus" ? { x: n.x, y: n.y, w: n.w, h: n.h } : {
    x: n.x,
    y: n.y,
    w: Math.max(Yl, 7 * Gn(n, t).length + 32),
    h: $e + ve * tc(n, t) + Xl
  };
}
function xe(n, t, e) {
  switch (t) {
    case "top":
      return { x: n.x + e * n.w, y: n.y };
    case "bottom":
      return { x: n.x + e * n.w, y: n.y + n.h };
    case "left":
      return { x: n.x, y: n.y + e * n.h };
    case "right":
      return { x: n.x + n.w, y: n.y + e * n.h };
  }
}
function ec(n, t) {
  const e = Fe(n), i = t.x - e.x, s = t.y - e.y;
  return i === 0 && s === 0 ? null : Math.abs(i) / (n.w / 2) > Math.abs(s) / (n.h / 2) ? i > 0 ? "right" : "left" : s > 0 ? "bottom" : "top";
}
const yn = (n) => n.w >= n.h;
function oo(n, t) {
  return yn(n) ? { x: n.x + t * n.w, y: n.y + n.h / 2 } : { x: n.x + n.w / 2, y: n.y + t * n.h };
}
function nc(n, t, e) {
  const i = { x: n.x, y: n.y, w: n.w, h: n.h };
  if (t === 0 || t === 1) {
    const r = yn(n) ? t === 0 ? "left" : "right" : t === 0 ? "top" : "bottom";
    return { pt: xe(i, r, 0.5), side: r };
  }
  const s = Fe(i), o = yn(n) ? e.y < s.y ? "top" : "bottom" : e.x < s.x ? "left" : "right";
  return { pt: xe(i, o, t), side: o };
}
function ic(n, t) {
  if (n.kind === "device") {
    if (t.name === "BAT") return "right";
    if (t.name === "PV") return "top";
  }
  return t.dir === "in" ? "top" : "bottom";
}
const Xn = (n, t) => n.blocks.find((e) => e.id === t), bn = (n, t) => {
  const e = Xn(n, t);
  return (e == null ? void 0 : e.kind) === "bus" ? e : void 0;
}, Qe = (n, t, e) => "block" in n && n.block === t && n.port === e;
function sc(n, t, e, i) {
  const s = n.wires.find((a) => Qe(a.from, t, e) || Qe(a.to, t, e));
  if (!s) return null;
  const o = Qe(s.from, t, e) ? s.to : s.from;
  if ("bus" in o) {
    const a = bn(n, o.bus);
    return a ? oo(a, o.at) : null;
  }
  const r = Xn(n, o.block);
  return r ? Fe(Zn(r, i)) : null;
}
function Yn(n, t, e) {
  const i = Zn(t, e), s = Fe(i), o = qn(t, e).map((u) => {
    var p;
    const d = (p = t.portPins) == null ? void 0 : p[u.name];
    if (d) return { ...u, side: d.side, pin: d, key: 0 };
    const c = sc(n, t.id, u.name, e), f = (c && ec(i, c)) ?? ic(t, u), h = c ?? s;
    return { ...u, side: f, pin: void 0, key: f === "top" || f === "bottom" ? h.x : h.y };
  }), r = (u) => {
    const d = o.filter((c) => c.side === u).length;
    return d ? (d + 1) * Kl : 0;
  }, a = {
    ...i,
    w: Math.max(i.w, r("top"), r("bottom")),
    h: Math.max(i.h, r("left"), r("right"))
  }, l = new Array(o.length);
  o.forEach((u, d) => {
    u.pin && (l[d] = { name: u.name, dir: u.dir, side: u.side, pt: xe(a, u.side, u.pin.at), pinned: !0 });
  });
  for (const u of ["top", "right", "bottom", "left"]) {
    const d = o.map((c, f) => ({ p: c, i: f })).filter(({ p: c }) => !c.pin && c.side === u).sort((c, f) => c.p.key - f.p.key || c.i - f.i);
    d.forEach(({ p: c, i: f }, h) => {
      l[f] = { name: c.name, dir: c.dir, side: u, pt: xe(a, u, (h + 1) / (d.length + 1)), pinned: !1 };
    });
  }
  return { r: a, places: l };
}
function ro(n, t, e) {
  return Yn(n, t, e).places;
}
function oc(n, t, e) {
  const i = (u) => {
    if (!("block" in u)) return null;
    const d = Xn(n, u.block);
    if (!d) return null;
    const { r: c, places: f } = Yn(n, d, e), h = f.find((p) => p.name === u.port);
    return h ? { pt: h.pt, side: h.side, rect: c } : null;
  }, s = (u, d, c) => {
    if (!("bus" in u)) return null;
    const f = bn(n, u.bus);
    if (!f) return null;
    let h = c == null ? void 0 : c.pt;
    if (!h && "bus" in d) {
      const p = bn(n, d.bus);
      h = p && oo(p, d.at);
    }
    return h ? { ...nc(f, u.at, h), rect: Pt(f, e, n) } : null;
  }, o = i(t.from), r = i(t.to), a = o ?? s(t.from, t.to, r), l = r ?? s(t.to, t.from, o);
  return a && l ? { a, b: l } : null;
}
const ie = (n, t) => ({ x: Math.sign(t.x - n.x), y: Math.sign(t.y - n.y) }), vn = (n, t) => Math.abs(t.x - n.x) + Math.abs(t.y - n.y);
function rc(n, t, e) {
  const i = [];
  for (const a of n) {
    const l = i[i.length - 1];
    if (!(l && l.x === a.x && l.y === a.y)) {
      if (l && l.x !== a.x && l.y !== a.y) return null;
      if (i.length >= 2) {
        const u = ie(i[i.length - 2], l), d = ie(l, a);
        if (u.x === d.x && u.y === d.y) {
          i[i.length - 1] = a;
          continue;
        }
        if (u.x === -d.x && u.y === -d.y) return null;
      }
      i.push(a);
    }
  }
  const s = i.length;
  if (s < 2 || s > 6) return null;
  const o = ie(i[0], i[1]), r = ie(i[s - 2], i[s - 1]);
  return o.x !== t.x || o.y !== t.y || vn(i[0], i[1]) < V - 1e-9 || r.x !== -e.x || r.y !== -e.y || vn(i[s - 2], i[s - 1]) < V - 1e-9 ? null : i;
}
function ac(n, t, e) {
  return Math.min(n.x, t.x) < e.x + e.w - 0.5 && Math.max(n.x, t.x) > e.x + 0.5 && Math.min(n.y, t.y) < e.y + e.h - 0.5 && Math.max(n.y, t.y) > e.y + 0.5;
}
function lc(n, t) {
  let e = (n.length - 2) * Ql;
  for (let i = 1; i < n.length; i++) {
    e += vn(n[i - 1], n[i]);
    for (const s of t) ac(n[i - 1], n[i], s) && (e += Jl);
  }
  return e;
}
function cc(n, t) {
  const e = n.pt, i = t.pt, s = os[n.side], o = os[t.side], r = { x: e.x + s.x * V, y: e.y + s.y * V }, a = { x: i.x + o.x * V, y: i.y + o.y * V }, l = [n.rect, t.rect].filter((k) => !!k), u = (k, A) => [.../* @__PURE__ */ new Set([
    (r[k] + a[k]) / 2,
    r[k],
    a[k],
    e[k],
    i[k],
    ...l.flatMap(($) => [$[k] - V, $[k] + $[A] + V]),
    Math.min(r[k], a[k]) - V,
    Math.max(r[k], a[k]) + V
  ])], d = u("x", "w"), c = u("y", "h"), f = s.x === 0, h = o.x === 0, p = (f ? c : d).filter((k) => (k - (f ? e.y : e.x)) * (f ? s.y : s.x) >= V - 1e-9), m = (h ? c : d).filter((k) => (k - (h ? i.y : i.x)) * (h ? o.y : o.x) >= V - 1e-9);
  let v = null, g = 1 / 0;
  const _ = (k) => {
    const A = rc(k, s, o);
    if (!A) return;
    const $ = lc(A, l);
    $ < g - 1e-6 && (v = A, g = $);
  };
  if (f && h)
    for (const k of p) for (const A of d) for (const $ of m)
      _([e, { x: e.x, y: k }, { x: A, y: k }, { x: A, y: $ }, { x: i.x, y: $ }, i]);
  else if (!f && !h)
    for (const k of p) for (const A of c) for (const $ of m)
      _([e, { x: k, y: e.y }, { x: k, y: A }, { x: $, y: A }, { x: $, y: i.y }, i]);
  else if (f)
    for (const k of p) for (const A of m)
      _([e, { x: e.x, y: k }, { x: A, y: k }, { x: A, y: i.y }, i]);
  else
    for (const k of p) for (const A of m)
      _([e, { x: k, y: e.y }, { x: k, y: A }, { x: i.x, y: A }, i]);
  return v ?? [e, r, f ? { x: r.x, y: a.y } : { x: a.x, y: r.y }, a, i];
}
function uc(n, t, e) {
  const i = Pt(n, t, e), s = i.x + (i.w - (3 * Ke + 2 * ss)) / 2, o = i.y + $e + 1;
  return ["A", "0", "B"].map((r, a) => ({
    position: r,
    rect: { x: s + a * (Ke + ss), y: o, w: Ke, h: ve - 2 }
  }));
}
function dc(n, t) {
  if (!n.blocks.length) return null;
  let e = 1 / 0, i = 1 / 0, s = -1 / 0, o = -1 / 0;
  for (const r of n.blocks) {
    const a = Pt(r, t, n);
    e = Math.min(e, a.x), i = Math.min(i, a.y), s = Math.max(s, a.x + a.w), o = Math.max(o, a.y + a.h);
  }
  return { x: e, y: i, w: s - e, h: o - i };
}
const X = "non-scaling-stroke", Zt = "system-ui, sans-serif", hc = 13, Ht = 9, fc = 11, rs = 18, Je = 12, tn = 11, se = 13, pc = 3, ue = 10, as = 4.5, gc = 12, mc = 11.5, Kn = 10, en = 10.5, wc = 6, yc = {
  IN: Ma,
  OUT: Oa,
  BAT: La,
  PV: Ca
}, ls = { dead: 0, nodata: 1, idle: 2, live: 3 };
function zt(n) {
  if (n == null || !Number.isFinite(n)) return "—";
  const t = Math.round(n);
  if (t === 0) return "0 W";
  const e = n < 0 ? "−" : "";
  return Math.abs(t) < 1e3 ? `${e}${Math.abs(t)} W` : `${e}${(Math.abs(n) / 1e3).toFixed(2)} kW`;
}
const nn = (n, t) => n == null || !Number.isFinite(n) ? "—" : `${Math.round(n)} ${t}`;
function bc(n) {
  return n ? n.state === "dead" ? "dead" : n.power === null ? "nodata" : Math.abs(n.power) >= 1 ? "live" : "idle" : "nodata";
}
function Jt(n, t) {
  return { live: t.powerLive, idle: t.powerIdle, dead: t.powerDead, nodata: t.powerNoData }[n];
}
const vc = () => typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches, $c = y`<animate attributeName="stroke-opacity" values="0.12;0.3;0.12" dur="3s" repeatCount="indefinite"></animate>`, ao = (n, t, e, i) => y`<path class=${n} d=${t} fill="none"
  stroke=${e} stroke-width="8" stroke-opacity="0.2" stroke-linejoin="round" stroke-linecap="round"
  vector-effect=${X}>${i ? w : $c}</path>`, lo = (n) => `M${n.map((t) => `${t.x} ${t.y}`).join("L")}`, Lt = (n, t, e, i) => y`<path d=${n} fill=${i} transform=${`translate(${t.x - e / 2} ${t.y - e / 2}) scale(${e / 24})`}></path>`;
function xc(n, t) {
  var u;
  const e = (u = n.live) == null ? void 0 : u.power;
  if (e == null || Math.abs(e) < 1) return null;
  const i = (d) => "block" in d ? Te : Ht, s = n.pts[0], o = n.pts[n.pts.length - 1], r = ue / 2 / t.scale, a = 3 / t.scale, l = n.pts.slice(1).map((d, c) => ({ p: n.pts[c], q: d, len: Math.abs(d.x - n.pts[c].x) + Math.abs(d.y - n.pts[c].y) })).sort((d, c) => c.len - d.len);
  for (const { p: d, q: c, len: f } of l) {
    if (f < 2 * r + 2 * a) continue;
    const h = { x: (d.x + c.x) / 2, y: (d.y + c.y) / 2 }, p = (v, g) => Math.hypot(h.x - v.x, h.y - v.y) >= g + r + a;
    if (!p(s, i(n.w.from)) || !p(o, i(n.w.to))) continue;
    const m = Math.atan2(c.y - d.y, c.x - d.x) * 180 / Math.PI + (e < 0 ? 180 : 0);
    return { at: h, deg: ((m + 180) % 360 + 360) % 360 - 180 };
  }
  return null;
}
function kc(n, t, e) {
  var u;
  const i = t.palette, s = Jt(n.style, i), o = lo(n.pts), r = ((u = t.selection) == null ? void 0 : u.kind) === "powerWire" && t.selection.id === n.w.id, a = { live: 2.5, idle: 1.5, dead: 1.25, nodata: 1.5 }[n.style], l = xc(n, t);
  return y`<g data-wire=${n.w.id}>
    ${r ? y`<path class="wire-selection" d=${o} fill="none" stroke=${i.selection} stroke-width="9"
      stroke-dasharray="4 3" stroke-opacity="0.8" vector-effect=${X}></path>` : w}
    ${n.style === "live" ? ao("glow", o, s, e) : w}
    <path class=${`wire ${n.style}`} d=${o} fill="none" stroke=${s} stroke-width=${a}
      stroke-dasharray=${n.style === "nodata" ? "5 4" : w} stroke-linejoin="round" vector-effect=${X}></path>
    ${l ? y`<path class="arrow" d=${`M${ue / 2} 0L${-ue / 2} ${-as}L${-ue / 2} ${as}Z`}
      fill=${s} transform=${`translate(${l.at.x} ${l.at.y}) rotate(${l.deg}) scale(${1 / t.scale})`}></path>` : w}
  </g>`;
}
function _c(n, t, e) {
  const i = yc[n.name];
  return y`<g class="port" data-port=${n.name}>
    <title>${n.name}</title>
    <circle cx=${n.pt.x} cy=${n.pt.y} r=${Te} fill=${e.portFill}
      stroke=${t ? Jt(t, e) : e.blockStroke} stroke-width="1.5" vector-effect=${X}></circle>
    ${i ? Lt(i, n.pt, hc, e.portIcon) : y`<text x=${n.pt.x} y=${n.pt.y} text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700"
        fill=${e.portIcon} font-family=${Zt}>${n.name}</text>`}
  </g>`;
}
function Ac(n, t) {
  const e = Math.max(4, Math.floor(t / (Kn * 0.55)));
  return n.length <= e ? n : `${n.slice(0, e - 1)}…`;
}
function Sc(n, t, e, i) {
  const s = t.map((a) => {
    const l = n.blocks.find((u) => u.id === a);
    return l ? Gn(l, e) || x(`power.kind.${l.kind}`) : a;
  }), o = x("power.absorbed.one");
  return { kind: "text", value: s.length === 1 ? o.replace("{name}", () => Ac(s[0], i - 12 - o.replace("{name}", "").length * Kn * 0.55)) : x("power.absorbed.many").replace("{n}", String(s.length)), small: !0, title: s.join(", ") };
}
function Ec(n, t, e, i, s, o) {
  var l;
  const r = () => ({ kind: "text", value: zt(i == null ? void 0 : i.power) }), a = (u) => ({ kind: "switch", state: i == null ? void 0 : i.switch, controllable: u });
  switch (t.kind) {
    case "grid":
      return t.voltage ? [r(), { kind: "text", value: nn(i == null ? void 0 : i.voltage, "V") }] : [r()];
    case "device": {
      const u = e.device(t.deviceId);
      if (!u) return [{ kind: "text", value: x("power.missing"), fill: s.blockInvalid }];
      const d = u.bindings ?? {}, c = jn(u), f = [];
      return c ? (d.power_in && f.push({ kind: "text", label: x("power.in"), value: zt(i == null ? void 0 : i.power_in) }), d.power_out && f.push({ kind: "text", label: x("power.out"), value: zt(i == null ? void 0 : i.power_out) })) : d.power && f.push(r()), d.voltage && f.push({ kind: "text", value: nn(i == null ? void 0 : i.voltage, "V") }), d.control && f.push(a(Vl(u))), c && f.push({ kind: "text", label: x("power.loss"), value: zt(i == null ? void 0 : i.loss) }), f;
    }
    case "battery":
      return [{ kind: "text", label: x("power.soc"), value: nn(i == null ? void 0 : i.soc, "%") }, r()];
    case "pv":
      return [r()];
    case "transfer":
      return [{ kind: "chips" }];
    case "remainder":
      return (i == null ? void 0 : i.hint) === "disagree" ? [{ kind: "text", value: "—", note: x("power.hint.disagree"), fill: s.blockInvalid }] : (l = i == null ? void 0 : i.absorbed) != null && l.length ? [r(), Sc(n, i.absorbed, e, o)] : [r()];
    case "bus":
      return [];
  }
}
function Mc(n, t, e) {
  const i = n.state ?? "unknown", s = n.controllable ? 0 : Je + 3, o = t.x - s / 2, r = `${x(`power.switch.${i}`)}${n.controllable ? "" : ` · ${x("power.readOnly")}`}`;
  return y`<g class="switch" data-state=${i} opacity=${i === "unknown" ? "0.45" : w}>
    <title>${r}</title>
    ${Lt(
    i === "on" ? _a : ka,
    { x: o, y: t.y },
    rs,
    i === "on" ? e.blockName : e.blockValue
  )}
    ${n.controllable ? w : Lt(Sa, { x: o + rs / 2 + 3 + Je / 2, y: t.y + 1 }, Je, e.blockValue)}
  </g>`;
}
function cs(n, t, e) {
  switch (t) {
    case "top":
      return e.x - n.x;
    case "right":
      return n.w + (e.y - n.y);
    case "bottom":
      return n.w + n.h + (n.x + n.w - e.x);
    case "left":
      return 2 * n.w + n.h + (n.y + n.h - e.y);
  }
}
function Lc(n, t, e) {
  const i = 2 * (n.w + n.h), s = cs(n, t.side, t.pt), o = ((cs(n, e.side, e.pt) - s) % i + i) % i, r = o <= i / 2 ? 1 : -1, a = r > 0 ? o : i - o, u = [
    { t: 0, pt: { x: n.x, y: n.y } },
    { t: n.w, pt: { x: n.x + n.w, y: n.y } },
    { t: n.w + n.h, pt: { x: n.x + n.w, y: n.y + n.h } },
    { t: 2 * n.w + n.h, pt: { x: n.x, y: n.y + n.h } }
  ].map((d) => ({ c: d, d: ((d.t - s) * r % i + i) % i })).filter(({ d }) => d > 0 && d < a).sort((d, c) => d.d - c.d).map(({ c: d }) => d.pt);
  return [t.pt, ...u, e.pt];
}
function Oc(n, t, e, i, s, o) {
  const r = e == null ? void 0 : e.position;
  if (r !== "A" && r !== "B") return w;
  const a = ro(n, t, i.geo), l = a.find((h) => h.name === r), u = a.find((h) => h.name === (t.form === "2in1out" ? "OUT" : "IN"));
  if (!l || !u) return w;
  const d = s(u.name) ?? "nodata", c = Jt(d, i.palette), f = lo(Lc(Pt(t, i.geo, n), l, u));
  return y`${d === "live" ? ao("ts-glow", f, c, o) : w}
    <path class="ts-path" d=${f} fill="none" stroke=${c} stroke-width="3" stroke-dasharray=${d === "nodata" ? "5 4" : w}
      stroke-linejoin="round" stroke-linecap="round" vector-effect=${X}></path>`;
}
function Cc(n, t, e, i) {
  const s = i.palette;
  return uc(t, i.geo, n).map(({ position: o, rect: r }) => {
    const a = (e == null ? void 0 : e.position) === o;
    return y`<g class=${a ? "chip current" : "chip"} data-position=${o} style="cursor:pointer">
      <rect x=${r.x} y=${r.y} width=${r.w} height=${r.h} rx="3" fill=${a ? s.accent : "none"}
        stroke=${a ? s.accent : s.blockStroke} stroke-width="1" vector-effect=${X}></rect>
      <text x=${r.x + r.w / 2} y=${r.y + r.h / 2} text-anchor="middle" dominant-baseline="central" font-size="11"
        font-weight="700" fill=${a ? s.accentText : s.blockValue} font-family=${Zt}>${o}</text>
    </g>`;
  });
}
function Pc(n) {
  const t = /^unavailable:(.*)$/.exec(n);
  return t ? x("power.alert.unavailable").replace("{entity}", () => t[1]) : n === "missing-device" ? x("power.alert.missingDevice") : n === "disagree" ? x("power.alert.disagree") : n;
}
function Ic(n, t, e, i) {
  const s = pc + se / 2, o = [
    { x: t.x + t.w - s, y: t.y + s },
    { x: t.x + t.w - s, y: t.y + t.h - s },
    { x: t.x + s, y: t.y + t.h - s },
    { x: t.x + s, y: t.y + s }
  ], r = (l) => e.every(({ pt: u }) => {
    const d = Math.max(Math.abs(u.x - l.x) - se / 2, 0), c = Math.max(Math.abs(u.y - l.y) - se / 2, 0);
    return Math.hypot(d, c) > Te;
  }), a = o.find(r) ?? o[0];
  return y`<g class="alert"><title>${n.map(Pc).join(`
`)}</title>
    ${Lt(Bn, a, se, i.blockInvalid)}</g>`;
}
function Nc(n, t, e, i, s) {
  var m, v;
  const o = e.palette, r = Pt(t, e.geo, n), a = (m = e.frame) == null ? void 0 : m.blocks[t.id], l = t.kind === "device" ? e.geo.device(t.deviceId) : void 0, u = t.kind === "device" && !l, d = r.x + r.w / 2, c = Gn(t, e.geo) || x(`power.kind.${t.kind}`), f = Ec(n, t, e.geo, a, o, r.w), h = t.kind === "remainder", p = ro(n, t, e.geo);
  return y`<g class=${`block block-${t.kind}${u ? " missing" : ""}`} data-id=${t.id}>
    <rect class="body" x=${r.x} y=${r.y} width=${r.w} height=${r.h} rx="4" fill=${o.blockFill}
      stroke=${h ? o.powerRemainder : o.blockStroke} stroke-width=${h ? 1.5 : 1.25}
      stroke-dasharray=${h ? "6 4" : w} vector-effect=${X}></rect>
    ${t.kind === "transfer" ? Oc(n, t, a, e, (g) => i(t.id, g), s) : w}
    ${l && l.placement.mode !== "none" ? y`<g class="pin"><title>${x("power.planDevice")}</title>
      ${Lt(Ea, { x: r.x + 4 + tn / 2, y: r.y + 4 + tn / 2 }, tn, o.blockValue)}</g>` : w}
    <text class="name" x=${d} y=${r.y + $e - 11.5} text-anchor="middle" dominant-baseline="central"
      font-size=${gc} font-weight="600" fill=${o.blockName} font-family=${Zt}>${c}</text>
    ${f.map((g, _) => {
    const k = r.y + $e + _ * ve + ve / 2;
    if (g.kind === "chips") return t.kind === "transfer" ? Cc(n, t, a, e) : w;
    if (g.kind === "switch") return Mc(g, { x: d, y: k }, o);
    const A = g.fill ?? o.blockValue, $ = g.label ? y`<tspan>${g.label} </tspan>` : w, E = g.note ? y`<tspan> ${g.note}</tspan>` : w;
    return y`<text x=${d} y=${k} text-anchor="middle" dominant-baseline="central" font-size=${g.small ? Kn : mc}
        fill=${A} font-family=${Zt}>${g.title ? y`<title>${g.title}</title>` : w}${$}<tspan
        font-weight=${g.small ? w : "600"}>${g.value}</tspan>${E}</text>`;
  })}
    ${(v = a == null ? void 0 : a.alert) != null && v.length ? Ic(a.alert, r, p, o) : w}
    ${p.map((g) => _c(g, i(t.id, g.name), o))}
  </g>`;
}
function Tc(n, t, e, i) {
  const s = i.palette, o = n.w >= n.h, r = o ? n.x : n.y, a = r + (o ? n.w : n.h), l = o ? n.h : n.w;
  let u = w;
  const d = n.name ?? "", c = Math.min(en, l - 4), f = c >= wc, h = d.length * (f ? c : en) * 0.58 + 12;
  if (d) {
    const p = t.map((g) => o ? g.x : g.y).sort((g, _) => g - _);
    let m = { lo: 0, hi: -1 }, v = r;
    for (const g of [...p, a + Ht]) {
      const _ = Math.min(g - Ht, a);
      _ - v > m.hi - m.lo && (m = { lo: v, hi: _ }), v = Math.max(v, g + Ht);
    }
    if (m.hi - m.lo >= h) {
      const g = (m.lo + m.hi) / 2, _ = o ? { x: g, y: f ? n.y + n.h / 2 : n.y - 7 } : { x: f ? n.x + n.w / 2 : n.x - 7, y: g };
      u = y`<text class="bus-name" x=${_.x} y=${_.y} text-anchor="middle" dominant-baseline="central"
        font-size=${f ? c : en} fill=${s.blockValue} font-family=${Zt}
        transform=${o ? w : `rotate(-90 ${_.x} ${_.y})`}>${d}</text>`;
    }
  }
  return y`<g class="block block-bus" data-id=${n.id}>
    <rect class="body" x=${n.x} y=${n.y} width=${n.w} height=${n.h} rx="2" fill=${s.blockFill}
      stroke=${e ? Jt(e, s) : s.blockStroke} stroke-width="1.5" vector-effect=${X}></rect>
    ${u}
  </g>`;
}
function Fc(n, t, e) {
  return y`<g class="terminal">
    <circle cx=${n.x} cy=${n.y} r=${Ht} fill=${e.portFill} stroke=${Jt(t, e)} stroke-width="1.5"
      vector-effect=${X}></circle>
    ${Lt(xa, n, fc, e.portIcon)}
  </g>`;
}
function Rc(n, t) {
  const e = t.selection;
  if ((e == null ? void 0 : e.kind) !== "powerBlock") return w;
  const i = n.blocks.find((r) => r.id === e.id);
  if (!i) return w;
  const s = Pt(i, t.geo, n), o = 4 / t.scale;
  return y`<rect class="selection" x=${s.x - o} y=${s.y - o} width=${s.w + 2 * o} height=${s.h + 2 * o} rx="6"
    fill="none" stroke=${t.palette.selection} stroke-width="2" stroke-dasharray="4 3" vector-effect=${X}></rect>`;
}
function zc(n, t) {
  var f;
  const e = t.preview.power ?? n, i = t.palette, s = [];
  for (const h of e.wires) {
    const p = oc(e, h, t.geo);
    if (!p) continue;
    const m = (f = t.frame) == null ? void 0 : f.wires[h.id];
    s.push({ w: h, a: p.a, b: p.b, pts: cc(p.a, p.b), live: m, style: bc(m) });
  }
  const o = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = [];
  for (const h of s)
    for (const [p, m] of [[h.w.from, h.a], [h.w.to, h.b]]) {
      if ("block" in p) {
        o.set(`${p.block}:${p.port}`, h.style);
        continue;
      }
      const v = r.get(p.bus);
      (v === void 0 || ls[h.style] > ls[v]) && r.set(p.bus, h.style), a.set(p.bus, [...a.get(p.bus) ?? [], m.pt]), l.push({ at: m.pt, style: h.style });
    }
  const u = (h, p) => o.get(`${h}:${p}`), d = vc(), c = t.preview.wireDraft;
  return y`<g class="power">
    <g class="buses">${e.blocks.map((h) => h.kind === "bus" ? Tc(h, a.get(h.id) ?? [], r.get(h.id), t) : w)}</g>
    <g class="wires">${s.map((h) => kc(h, t, d))}</g>
    ${Rc(e, t)}
    <g class="blocks">${e.blocks.map((h) => h.kind === "bus" ? w : Nc(e, h, t, u, d))}</g>
    <g class="terminals">${l.map((h) => Fc(h.at, h.style, i))}</g>
    ${c ? y`<line class="wire-draft" x1=${c.from.x} y1=${c.from.y} x2=${c.to.x} y2=${c.to.y}
      stroke=${c.ok ? i.selection : i.invalid} stroke-width="2" stroke-dasharray="6 4" vector-effect=${X}></line>` : w}
  </g>`;
}
const Xt = { nightBelow: 10, dayAbove: 50, sunNight: -6, sunDay: 3, debounce: 60 }, Dc = 3600, Yt = (n) => typeof n == "number" && Number.isFinite(n);
function Bc(n) {
  const t = n.props.kind === "illuminance_sensor" ? n.props : {}, e = Xt, i = Hc(t.nightBelow, t.dayAbove), s = Uc(t.sunNight, t.sunDay);
  return {
    nightBelow: i ? t.nightBelow ?? e.nightBelow : e.nightBelow,
    dayAbove: i ? t.dayAbove ?? e.dayAbove : e.dayAbove,
    sunNight: s ? t.sunNight ?? e.sunNight : e.sunNight,
    sunDay: s ? t.sunDay ?? e.sunDay : e.sunDay,
    debounce: Vc(t.debounce) ? t.debounce ?? e.debounce : e.debounce
  };
}
function Hc(n, t) {
  if (n !== void 0 && !Yt(n) || t !== void 0 && !Yt(t)) return !1;
  const e = n ?? Xt.nightBelow, i = t ?? Xt.dayAbove;
  return e >= 0 && e < i;
}
function Uc(n, t) {
  if (n !== void 0 && !Yt(n) || t !== void 0 && !Yt(t)) return !1;
  const e = n ?? Xt.sunNight, i = t ?? Xt.sunDay;
  return e < i;
}
const Vc = (n) => n === void 0 || Number.isInteger(n) && n >= 0 && n <= Dc, us = (n, t, e) => n < t ? "night" : n > e ? "day" : "twilight";
function Wc(n, t) {
  var a, l, u, d;
  const e = Bc(n), i = (c) => {
    const f = c ? t == null ? void 0 : t[c] : void 0;
    return f && typeof f == "object" ? f : void 0;
  }, s = i((a = n.bindings) == null ? void 0 : a.illuminance);
  if (s && ((l = s.attributes) == null ? void 0 : l.unit_of_measurement) === "lx" && typeof s.state == "string" && s.state.trim() !== "") {
    const c = Number(s.state);
    if (Number.isFinite(c)) return { state: us(c, e.nightBelow, e.dayAbove), lux: c };
  }
  const o = i((u = n.bindings) == null ? void 0 : u.sun), r = (d = o == null ? void 0 : o.attributes) == null ? void 0 : d.elevation;
  return o && o.state !== "unavailable" && o.state !== "unknown" && Yt(r) ? { state: us(r, e.sunNight, e.sunDay), elevation: r } : { state: null };
}
const jc = { W: 1, kW: 1e3, MW: 1e6, mW: 1e-3 };
function qc(n) {
  const t = Math.max(0, Math.floor(n / 1e3));
  if (t < 60) return String(t);
  const e = (i) => String(i).padStart(2, "0");
  return t < 3600 ? `${Math.floor(t / 60)}:${e(t % 60)}` : `${Math.floor(t / 3600)}:${e(Math.floor(t / 60) % 60)}:${e(t % 60)}`;
}
const $n = (n, t) => {
  const e = t ? n == null ? void 0 : n[t] : void 0;
  return e && typeof e == "object" && typeof e.state == "string" ? e : void 0;
};
function Gc(n, t) {
  var o;
  const e = $n(n, t);
  if (!e || e.state.trim() === "") return;
  const i = jc[((o = e.attributes) == null ? void 0 : o.unit_of_measurement) ?? ""], s = Number(e.state);
  return i === void 0 || !Number.isFinite(s) ? void 0 : s * i;
}
const Zc = (n) => {
  const t = n.last_changed ? Date.parse(n.last_changed) : NaN;
  return Number.isFinite(t) ? t : void 0;
};
function de(n, t) {
  var h;
  const e = n.bindings ?? {}, i = n.props.kind;
  let s = "none", o = !1, r = !1, a;
  const l = (p, m, v) => {
    if (!p) return;
    a = $n(t, p);
    const g = (a == null ? void 0 : a.state) ?? "";
    s = m.includes(g) ? "on" : v.includes(g) ? "off" : "no-data";
  }, u = ["on"], d = ["off"];
  switch (i) {
    case "ceiling_light":
    case "wall_light":
    case "exhaust_fan":
      o = !0;
    // falls through
    case "socket":
    case "equipment":
    case "virtual_switch": {
      r = !!e.control, l(e.control, u, d);
      break;
    }
    case "motion_sensor":
    case "leak_sensor": {
      o = !0, l(e[i === "motion_sensor" ? "motion" : "leak"], u, d), s === "on" && (s = "active");
      break;
    }
    case "wall_switch":
      l(e.state, u, d);
      break;
    // A speaker is on while its player plays.
    case "speaker": {
      if (!e.player) break;
      const p = (h = $n(t, e.player)) == null ? void 0 : h.state;
      s = p === "playing" ? "on" : p === void 0 || p === "unavailable" || p === "unknown" ? "no-data" : "off";
      break;
    }
    // A valve may be a `switch` entity: the server maps open = on, closed = off. A moving valve looks like its target.
    case "valve":
      l(e.state, ["open", "opening", "on"], ["closed", "closing", "off"]);
      break;
  }
  const c = { look: s };
  if (o && a && (s === "on" || s === "active")) {
    const p = Zc(a);
    p !== void 0 && (c.timerSince = p);
  }
  const f = Ee(n).some((p) => p.role === "power") ? Gc(t, e.power) : void 0;
  return f !== void 0 && Math.round(f) >= 1 && (s === "on" || !r) && (c.power = f), i === "illuminance_sensor" && (e.illuminance || e.sun) && (c.daylight = Xc(n, t)), c;
}
function Xc(n, t) {
  const e = Wc(n, t);
  if (e.state === null) return x("daylight.noData");
  const i = x(`daylight.${e.state}`);
  return "lux" in e ? `${i} ${Number(e.lux.toPrecision(6))} lx` : `${i} ${x("daylight.bySun")}`;
}
function co(n, t, e) {
  const i = [];
  if (n.timerSince !== void 0) {
    const s = t.props.kind;
    i.push({ text: qc(e - n.timerSince), tone: s === "motion_sensor" ? "motion" : s === "leak_sensor" ? "leak" : "device", id: "timer" });
  }
  return n.power !== void 0 && i.push({ text: zt(n.power), tone: "device", id: "power" }), n.daylight !== void 0 && i.push({ text: n.daylight, tone: "device", id: "daylight" }), i;
}
const sn = 1e4, ds = 400, Yc = 1e3, hs = /* @__PURE__ */ new Set(["", "unknown", "unavailable"]), Kc = ["timer", "power"], Qc = (n, t) => {
  const e = n == null ? void 0 : n[t];
  return e && typeof e == "object" && typeof e.state == "string" ? e : void 0;
};
function Jc(n, t) {
  return n === 0 ? t : `${n}_${t}`;
}
function fs(n) {
  var e;
  if (n.props.kind !== "smart_button") return [];
  const t = [];
  for (const { role: i } of Ee(n)) {
    if (i !== "on" && i !== "off" && i !== "auto") continue;
    const s = (e = n.bindings) == null ? void 0 : e[i], o = n.props[i];
    s && o && typeof o.event == "string" && o.event && t.push({ entity: s, value: Jc(o.slot, o.event) });
  }
  return t;
}
function uo(n) {
  const t = n.bindings ?? {}, e = n.props.kind, i = [], s = (o, r, a = !1) => {
    o && !i.some((l) => l.entity === o) && i.push({ entity: o, settled: r, valve: a });
  };
  if (e === "smart_button")
    for (const { role: o } of Ee(n)) (o === "on" || o === "off" || o === "auto") && s(t[o], !1);
  else e === "wall_switch" ? s(t.state, !0) : e === "valve" && s(t.state, !0, !0);
  return i;
}
function tu(n, t) {
  if (n === "on" || t && n === "open") return t ? "open" : "on";
  if (n === "off" || t && n === "closed") return t ? "closed" : "off";
}
function eu(n, t, e) {
  var i;
  if (n.settled) {
    const s = tu(t.state, n.valve);
    return s === void 0 ? {} : { value: s, text: e && e.last !== s ? s : void 0 };
  }
  if (t.state === "unavailable") return { drop: !0 };
  if (n.entity.startsWith("event.")) {
    if (hs.has(t.state)) return {};
    const s = (i = t.attributes) == null ? void 0 : i.event_type, o = e && e.last !== t.state && typeof s == "string" && s !== "";
    return { value: t.state, text: o ? s : void 0 };
  }
  return { value: t.state, text: e && e.last !== t.state && !hs.has(t.state) ? t.state : void 0 };
}
function ps(n, t, e, i) {
  const s = t === "timer" ? { look: n.look, timerSince: n.timerSince } : { look: n.look, power: n.power };
  return co(s, e, i)[0];
}
function nu(n) {
  const t = /* @__PURE__ */ new Set();
  for (const e of n.devices) for (const i of uo(e)) t.add(i.entity);
  return [...t].sort();
}
class iu {
  constructor() {
    this.seen = /* @__PURE__ */ new Map(), this.events = /* @__PURE__ */ new Map(), this.bubbles = /* @__PURE__ */ new Map(), this.leave = /* @__PURE__ */ new Map();
  }
  /** Compare states with the last seen ones for every event source of the level's devices; record new events and bubble exits. */
  update(t, e, i) {
    for (const s of t.devices)
      this.updateEvents(t, s, e, i), this.updateBubbles(s, e, i);
  }
  /** The device's event bubble text while under EVENT_MS old, else null. */
  event(t, e) {
    const i = this.events.get(t);
    return i && e - i.at < sn ? i : null;
  }
  /**
   * Bubbles that ended under FADE_MS ago (shown fading with their text at the exit time), and the action bubble
   * for EVENT_FADE_WINDOW_MS after its EVENT_MS ran out; else [].
   */
  leaving(t, e) {
    const i = (this.leave.get(t) ?? []).filter((r) => e - r.at < ds).map((r) => r.bubble), s = this.events.get(t), o = s ? e - s.at : -1;
    return s && o >= sn && o < sn + Yc && i.push({ text: s.text, tone: s.tone, key: s.at }), i;
  }
  updateEvents(t, e, i, s) {
    const o = uo(e), r = `${e.id}|`, a = new Set(o.map((l) => r + l.entity));
    for (const l of [...this.seen.keys()]) l.startsWith(r) && !a.has(l) && this.seen.delete(l);
    for (const l of o) {
      const u = Qc(i, l.entity);
      if (!u) continue;
      const d = r + l.entity, { value: c, text: f, drop: h } = eu(l, u, this.seen.get(d));
      if (h && this.seen.delete(d), c !== void 0 && this.seen.set(d, { last: c }), !!f) {
        if (e.props.kind !== "smart_button") {
          this.events.set(e.id, { text: f, at: s, tone: "event" });
          continue;
        }
        fs(e).some((p) => p.entity === l.entity && p.value === f) ? this.events.set(e.id, { text: f, at: s, tone: "event" }) : t.devices.some((p) => p !== e && fs(p).some((m) => m.entity === l.entity && m.value === f)) || this.events.set(e.id, { text: x("live.noTrigger").replace("{action}", () => f), at: s, tone: "unmatched" });
      }
    }
  }
  updateBubbles(t, e, i) {
    const s = de(t, e), o = this.bubbles.get(t.id);
    if (o) {
      const r = (this.leave.get(t.id) ?? []).filter((a) => i - a.at < ds);
      for (const a of Kc) {
        const l = ps(o, a, t, i);
        l && !ps(s, a, t, i) && r.push({ bubble: l, at: i });
      }
      r.length ? this.leave.set(t.id, r) : this.leave.delete(t.id);
    }
    this.bubbles.set(t.id, s);
  }
}
function su(n, t, e) {
  var s, o, r, a;
  const i = [];
  for (const l of n) {
    if (l.enabled === !1) continue;
    const u = t(l.id);
    if (!u) continue;
    let d = null;
    ((s = l.motionLight) == null ? void 0 : s.light) === e ? ((o = u.motionLight) == null ? void 0 : o.mode) === "auto" && l.motionLight.sensors.length > 0 && (d = u.verdict === !0) : ((r = l.boiler) == null ? void 0 : r.device) === e && ((a = u.boiler) == null ? void 0 : a.mode) === "auto" && (d = u.boiler.phase === "heating"), d !== null && i.push({ text: x(d ? "live.mode.autoOn" : "live.mode.autoOff"), tone: "mode", id: `mode:${l.id}` });
  }
  return i;
}
function Re(n) {
  if (typeof n != "object" || n === null || Array.isArray(n)) throw new Error(x("card.badConfig"));
  return { ...n };
}
function vt(n) {
  const t = n.plan;
  return typeof t == "string" && t ? t : null;
}
function $t(n) {
  const t = n.title;
  return typeof t == "string" && t ? t : void 0;
}
function ze(n, t, e) {
  var i, s;
  return !!((i = n.themes) != null && i.darkMode) != !!((s = t.themes) != null && s.darkMode) || n.connection !== t.connection ? !0 : e.some((o) => {
    var r, a;
    return ((r = n.states) == null ? void 0 : r[o]) !== ((a = t.states) == null ? void 0 : a[o]);
  });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ut = (n, t) => {
  var i;
  const e = n._$AN;
  if (e === void 0) return !1;
  for (const s of e) (i = s._$AO) == null || i.call(s, t, !1), Ut(s, t);
  return !0;
}, ke = (n) => {
  let t, e;
  do {
    if ((t = n._$AM) === void 0) break;
    e = t._$AN, e.delete(n), n = t;
  } while ((e == null ? void 0 : e.size) === 0);
}, ho = (n) => {
  for (let t; t = n._$AM; n = t) {
    let e = t._$AN;
    if (e === void 0) t._$AN = e = /* @__PURE__ */ new Set();
    else if (e.has(n)) break;
    e.add(n), au(t);
  }
};
function ou(n) {
  this._$AN !== void 0 ? (ke(this), this._$AM = n, ho(this)) : this._$AM = n;
}
function ru(n, t = !1, e = 0) {
  const i = this._$AH, s = this._$AN;
  if (s !== void 0 && s.size !== 0) if (t) if (Array.isArray(i)) for (let o = e; o < i.length; o++) Ut(i[o], !1), ke(i[o]);
  else i != null && (Ut(i, !1), ke(i));
  else Ut(this, n);
}
const au = (n) => {
  n.type == it.CHILD && (n._$AP ?? (n._$AP = ru), n._$AQ ?? (n._$AQ = ou));
};
class lu extends zn {
  constructor() {
    super(...arguments), this._$AN = void 0;
  }
  _$AT(t, e, i) {
    super._$AT(t, e, i), ho(this), this.isConnected = t._$AU;
  }
  _$AO(t, e = !0) {
    var i, s;
    t !== this.isConnected && (this.isConnected = t, t ? (i = this.reconnected) == null || i.call(this) : (s = this.disconnected) == null || s.call(this)), e && (Ut(this, t), ke(this));
  }
  setValue(t) {
    if (Zs(this._$Ct)) this._$Ct._$AI(t, this);
    else {
      const e = [...this._$Ct._$AH];
      e[this._$Ci] = t, this._$Ct._$AI(e, this, 0);
    }
  }
  disconnected() {
  }
  reconnected() {
  }
}
const on = /* @__PURE__ */ new WeakMap(), cu = Rn(class extends lu {
  render(n) {
    return w;
  }
  update(n, [t]) {
    var i;
    const e = t !== this.G;
    return e && this.rt(void 0), (e || this.lt !== this.ct) && (this.G = t, this.ht = (i = n.options) == null ? void 0 : i.host, this.rt(this.ct = n.element)), w;
  }
  rt(n) {
    if (this.G !== void 0) if (this.isConnected || (n = void 0), typeof this.G == "function") {
      const t = this.ht ?? globalThis;
      let e = on.get(t);
      e === void 0 && (e = /* @__PURE__ */ new WeakMap(), on.set(t, e)), e.get(this.G) !== void 0 && this.G.call(this.ht, void 0), e.set(this.G, n), n !== void 0 && this.G.call(this.ht, n);
    } else this.G.value = n;
  }
  get lt() {
    var n, t;
    return typeof this.G == "function" ? (n = on.get(this.ht ?? globalThis)) == null ? void 0 : n.get(this.G) : (t = this.G) == null ? void 0 : t.value;
  }
  disconnected() {
    this.lt === this.ct && this.rt(void 0);
  }
  reconnected() {
    this.rt(this.ct);
  }
}), fo = et`
  dialog.confirm {
    box-sizing: border-box; width: calc(100% - 32px); max-width: 320px; padding: 0; border: 0; border-radius: 12px;
    background: var(--ha-card-background, var(--card-background-color, #fff)); color: var(--primary-text-color);
  }
  dialog.confirm::backdrop { background: rgba(0, 0, 0, 0.5); }
  dialog.confirm .box { padding: 20px 20px 12px; }
  dialog.confirm p { margin: 0; }
  dialog.confirm .text { font-size: 16px; }
  dialog.confirm .note { margin-top: 8px; font-size: 13px; color: var(--secondary-text-color); }
  dialog.confirm .buttons { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
  dialog.confirm button {
    font: inherit; font-size: 14px; padding: 8px 12px; margin: 0; border: 0; border-radius: 8px; background: transparent;
    color: var(--primary-color); cursor: pointer;
  }
  dialog.confirm button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 1px; }
`;
class po {
  constructor(t) {
    this.host = t, this.current = null, this.armed = !1, this.el = null, this.shown = (e) => {
      const i = e;
      this.el = i ?? null, i && queueMicrotask(() => {
        !i.isConnected || i.hasAttribute("open") || (typeof i.showModal == "function" ? i.showModal() : i.setAttribute("open", ""));
      });
    };
  }
  get open() {
    return this.current !== null;
  }
  ask(t) {
    this.current = t, this.armed = !1, this.host.requestUpdate();
  }
  /** Closes without running anything and without a render. */
  clear() {
    this.current = null, this.armed = !1, this.closeElement();
  }
  close() {
    this.current = null, this.armed = !1, this.closeElement(), this.host.requestUpdate();
  }
  /** Closes the element natively when it is open, so the focus goes back. */
  closeElement() {
    const t = this.el;
    t && t.open && typeof t.close == "function" && t.close();
  }
  /** Closes when `a` is still the current question; a late event of an older one does nothing. */
  closeFor(t) {
    this.current === t && this.close();
  }
  /** Whether a click counts: a keyboard click always, a pointer click only after a pointerdown on the dialog. */
  counts(t) {
    return t.detail === 0 || this.armed;
  }
  confirm(t) {
    this.current === t && (this.close(), t.run());
  }
  render() {
    const t = this.current;
    return t ? L`<dialog class="confirm" ${cu(this.shown)} @cancel=${() => this.closeFor(t)}
      @close=${() => this.closeFor(t)} @pointerdown=${() => {
      this.armed = !0;
    }}
      @click=${(e) => {
      e.target.localName === "dialog" && this.counts(e) && this.closeFor(t);
    }}>
      <div class="box">
        <p class="text">${t.text}</p>${t.note ? L`<p class="note">${t.note}</p>` : w}
        <div class="buttons">
          <button type="button" data-act="cancel" autofocus @click=${(e) => {
      this.counts(e) && this.closeFor(t);
    }}>${x("card.confirm.cancel")}</button>
          <button type="button" data-act="confirm" @click=${(e) => {
      this.counts(e) && this.confirm(t);
    }}>${t.action}</button>
        </div>
      </div></dialog>` : w;
  }
}
function go(n, t, e, i) {
  const s = t === "on" ? "off" : "on";
  return {
    text: x(s === "off" ? "card.confirm.off" : "card.confirm.on").replace(/\{name\}/g, () => n),
    action: x(s === "off" ? "card.confirm.offAction" : "card.confirm.onAction"),
    run: () => e(s),
    ...i ? { note: i } : {}
  };
}
function mo(n, t) {
  var e;
  if (!(!(n != null && n.boiler) || !n.button || n.enabled === !1 || ((e = t == null ? void 0 : t.boiler) == null ? void 0 : e.mode) !== "auto"))
    return x("card.confirm.boilerAuto").replace(/\{rule\}/g, () => Wn(n));
}
const uu = "0.36.1", du = 5e3, wo = /* @__PURE__ */ new Map([
  ["not_allowed", "card.error.not_allowed"],
  ["unauthorized", "card.error.unauthorized"],
  ["unavailable", "card.error.unavailable"],
  ["not_ready", "card.error.not_ready"]
]), De = et`
  .msg { padding: 16px; color: var(--secondary-text-color); }
  .line { padding: 4px 16px 8px; font-size: 12px; color: var(--secondary-text-color); }
  .line.error { color: var(--error-color, #db4437); }
`;
function te(n, t) {
  return x(n.ready ? t === null ? "card.noPlans" : "card.notFound" : "card.loading");
}
function ct(n) {
  return L`<div class="msg">${n}</div>`;
}
function Be(n, t) {
  const e = t !== null && t !== uu;
  return L`${n !== null ? L`<div class="line error">${n}</div>` : w}${e ? L`<div class="line">${x("card.updated")}</div>` : w}`;
}
class yo {
  constructor(t) {
    this.host = t, this.current = null;
  }
  /** `reasons` words the error codes (code -> text key); any other code shows the server's message. */
  show(t, e, i = wo) {
    const s = typeof e == "object" && e !== null ? e.code : void 0, o = typeof s == "string" ? i.get(s) : void 0, r = o ? x(o) : Ct(e), a = x("card.error.line").replace(/\{(name|reason)\}/g, (u, d) => d === "name" ? t : r);
    this.current && clearTimeout(this.current.timer);
    const l = {
      text: a,
      timer: setTimeout(() => {
        this.current === l && (this.current = null, this.host.requestUpdate());
      }, du)
    };
    this.current = l, this.host.requestUpdate();
  }
  /** Forgets the line without a render (the card is detached). */
  clear() {
    this.current && clearTimeout(this.current.timer), this.current = null;
  }
  render() {
    return L`<div role="status">${this.current ? L`<div class="line error">${this.current.text}</div>` : w}</div>`;
  }
}
const oe = 500, gs = 400;
function hu(n) {
  const t = eo(n);
  return { ...t, background: `var(--ha-card-background, var(--card-background-color, ${t.background}))` };
}
const fu = 50, ms = 10, ws = 500, pu = 12;
function gu(n) {
  if (n.props.kind === "virtual_switch") return null;
  const t = n.bindings ?? {}, e = ["control", "state", ...Ee(n).map((i) => i.role)];
  for (const i of e) {
    const s = t[i];
    if (typeof s == "string" && s) return s;
  }
  return null;
}
function rn(n) {
  const t = [...n.nodes];
  for (const r of n.zones) r.shape.kind === "polygon" && t.push(...r.shape.vertices);
  for (const r of n.devices) r.placement.mode === "free" && t.push(r.placement);
  if (t.length === 0) return null;
  const e = t.map((r) => r.x), i = t.map((r) => r.y), s = Math.min(...e) - oe, o = Math.min(...i) - oe;
  return { x: s, y: o, w: Math.max(...e) + oe - s, h: Math.max(...i) + oe - o };
}
const mu = (n) => n.nodes.length === 0 && n.devices.length === 0, Jn = class Jn extends J {
  constructor() {
    super(...arguments), this.config = {}, this.cardWidth = 0, this.resizeObs = null, this.ticker = null, this.statesChanged = !1, this.trackedLevel = null, this.bound = null, this.press = null, this.inFlight = /* @__PURE__ */ new Set(), this.failure = new yo(this), this.confirm = new po(this), this.hover = !1, this.viewFeed = new Ne(this, () => {
      var t;
      return (t = this.current) == null ? void 0 : t.connection;
    }), this.containerFeed = new Hl(this, () => {
      var t;
      return (t = this.current) == null ? void 0 : t.connection;
    }), this.rulesFeed = new Vn(this, () => {
      var t;
      return (t = this.current) == null ? void 0 : t.connection;
    }), this.virtualFeed = new no(this, () => {
      var t;
      return (t = this.current) == null ? void 0 : t.connection;
    }), this.entityFeed = new Ul(() => {
      var t;
      return (t = this.current) == null ? void 0 : t.connection;
    }, () => this.onEntities()), this.events = new iu(), this.onPointerDown = (t) => {
      if (this.endPress(), !t.isPrimary || t.button !== 0) return;
      const e = this.deviceUnder(t.currentTarget, t);
      if (!e) return;
      const i = { id: e.id, pointerId: t.pointerId, x: t.clientX, y: t.clientY, at: Date.now(), state: "pending", timer: null };
      i.timer = setTimeout(() => {
        i.timer = null, !(this.press !== i || i.state !== "pending") && (i.state = "opened", this.openDialog(e));
      }, ws), this.press = i;
    }, this.onPointerMove = (t) => {
      const e = this.press;
      e && Math.hypot(t.clientX - e.x, t.clientY - e.y) > ms && this.abandon(t.pointerId);
      const i = t.pointerType === "mouse" ? this.deviceUnder(t.currentTarget, t) : null;
      this.setHover(!!i && Hi(i));
    }, this.onPointerUp = (t) => {
      const e = this.press;
      if ((e == null ? void 0 : e.state) !== "pending" || e.pointerId !== t.pointerId || (this.abandon(t.pointerId), Math.hypot(t.clientX - e.x, t.clientY - e.y) > ms || Date.now() - e.at >= ws)) return;
      const i = this.deviceUnder(t.currentTarget, t);
      (i == null ? void 0 : i.id) === e.id && this.tap(i);
    }, this.onPointerCancel = (t) => {
      this.abandon(t.pointerId);
    }, this.onPointerLeave = (t) => {
      this.abandon(t.pointerId), this.setHover(!1);
    }, this.onContextMenu = (t) => {
      const e = this.deviceUnder(t.currentTarget, t);
      if (!e) return;
      t.preventDefault();
      const i = this.press;
      (i == null ? void 0 : i.state) === "opened" && i.id === e.id || ((i == null ? void 0 : i.state) === "pending" && (i.timer && clearTimeout(i.timer), i.timer = null, i.state = "opened"), this.openDialog(e));
    };
  }
  /** The visual editor Home Assistant shows for the card. */
  static getConfigElement() {
    return document.createElement("plan-studio-plan-card-editor");
  }
  static getStubConfig() {
    return {};
  }
  /** Home Assistant calls it with the YAML; only a non-object is refused (unknown keys are ignored). */
  setConfig(t) {
    this.config = Re(t), this.requestUpdate();
  }
  get hass() {
    return this.current;
  }
  /** Home Assistant sets it on every state change of the house; only what the card shows re-renders it. */
  set hass(t) {
    const e = this.current;
    this.current = t, (e == null ? void 0 : e.connection) !== (t == null ? void 0 : t.connection) && this.stopFeeds(), (!e || !t || this.sees(e, t)) && (this.statesChanged = !0, this.requestUpdate());
  }
  /** Rows of 50 px: the drawing's height at the card width (400 px until measured), at least 2, plus the header. */
  getCardSize() {
    const t = this.level, e = t ? rn(t) : null, i = this.header ? 1 : 0;
    return e ? i + Math.max(2, Math.ceil((this.cardWidth || gs) * e.h / e.w / fu)) : i + 2;
  }
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
  /** True while the 1 s ticker runs (a timer or an event bubble shows). */
  get tickerOn() {
    return this.ticker !== null;
  }
  connectedCallback() {
    super.connectedCallback(), this.syncFeeds(), this.requestUpdate(), !this.resizeObs && typeof ResizeObserver < "u" && (this.resizeObs = new ResizeObserver((t) => {
      var e;
      return this.resized(((e = t[0]) == null ? void 0 : e.contentRect.width) ?? 0);
    }), this.resizeObs.observe(this));
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), this.stopFeeds(), this.stopTicker(), (t = this.resizeObs) == null || t.disconnect(), this.resizeObs = null, this.endPress(), this.failure.clear(), this.confirm.clear(), this.hover = !1;
  }
  willUpdate() {
    this.syncFeeds();
    const t = this.level;
    t && this.current && (this.statesChanged || t !== this.trackedLevel) && this.events.update(t, this.entityFeed.overlay(this.liveStates), Date.now()), this.statesChanged = !1, this.trackedLevel = t;
  }
  updated() {
    this.syncTicker();
  }
  /** The configured plan id; null = the first plan of the store. */
  get planId() {
    return vt(this.config);
  }
  get header() {
    return $t(this.config);
  }
  /** The shown level: the first of the latest view; null while there is none. */
  get level() {
    const t = this.viewFeed.plan;
    return t ? so(t) : null;
  }
  /** hass.states plus the virtual switches (`virtual.<device id>`). */
  get liveStates() {
    var t;
    return this.virtualFeed.merge((t = this.current) == null ? void 0 : t.states);
  }
  /** The bindings of the shown level's devices (the smart buttons' trigger entities are bindings too). */
  boundIds(t) {
    var e;
    if (((e = this.bound) == null ? void 0 : e.level) !== t) {
      const i = /* @__PURE__ */ new Set();
      for (const s of t.devices) for (const o of Object.values(s.bindings ?? {})) typeof o == "string" && o && i.add(o);
      this.bound = { level: t, ids: [...i] };
    }
    return this.bound.ids;
  }
  /** Whether the next hass changes what the card shows: the theme, the connection or the state of a bound entity. */
  sees(t, e) {
    const i = this.level;
    return ze(t, e, i ? this.boundIds(i) : []);
  }
  /** Watches what an attached card with a hass shows; everything stops otherwise. */
  syncFeeds() {
    const t = this.isConnected && !!this.current;
    this.viewFeed.watch(t ? this.planId : void 0);
    const e = t ? this.viewFeed.plan : null, i = (e == null ? void 0 : e.id) ?? null;
    this.containerFeed.watch(i), this.rulesFeed.watch(i), this.virtualFeed.watch(e != null && e.levels.some((o) => o.devices.some((r) => r.props.kind === "virtual_switch")) ? i : null);
    const s = t ? this.level : null;
    this.entityFeed.watch(s ? nu(s) : null);
  }
  stopFeeds() {
    this.viewFeed.watch(void 0), this.containerFeed.stop(), this.rulesFeed.stop(), this.virtualFeed.stop(), this.entityFeed.stop();
  }
  /** Every entity feed message: the tracker sees each value, even one the next message replaces at once. */
  onEntities() {
    const t = this.level;
    t && this.current && this.events.update(t, this.entityFeed.overlay(this.liveStates), Date.now()), this.requestUpdate();
  }
  resized(t) {
    t > 0 && t !== this.cardWidth && (this.cardWidth = t, this.requestUpdate());
  }
  /** The panel's rule: the 1 s ticker runs only while a shown bubble changes by itself (timer, event, fade-out). */
  syncTicker() {
    const t = this.level, e = Date.now(), i = this.liveStates, s = this.isConnected && !!t && !!this.current && t.devices.some((o) => de(o, i).timerSince !== void 0 || this.events.event(o.id, e) !== null || this.events.leaving(o.id, e).length > 0);
    s && !this.ticker ? this.ticker = setInterval(() => this.requestUpdate(), 1e3) : s || this.stopTicker();
  }
  stopTicker() {
    this.ticker !== null && clearInterval(this.ticker), this.ticker = null;
  }
  render() {
    return L`<ha-card .header=${this.header}>${this.renderBody()}${this.failure.render()}${this.renderLines()}${this.confirm.render()}</ha-card>`;
  }
  /** Screen px per plan mm at the card width (400 px until measured). */
  scaleOf(t) {
    return (this.cardWidth || gs) / t.w;
  }
  /** The device under a pointer on the plan's SVG (the view box maps the client position to plan mm), or null. */
  deviceUnder(t, e) {
    const i = this.level, s = i ? rn(i) : null;
    if (!i || !s) return null;
    const o = this.scaleOf(s), r = oa(i, ya(t, { x: s.x, y: s.y, scale: o }, e), pu / o);
    return r === null ? null : i.devices.find((a) => a.id === r) ?? null;
  }
  /** Ends the latest press: its long-press timer stops and it is forgotten. */
  endPress() {
    var t;
    (t = this.press) != null && t.timer && clearTimeout(this.press.timer), this.press = null;
  }
  /** Stops a pending press of this pointer: no tap and no long press any more. */
  abandon(t) {
    const e = this.press;
    (e == null ? void 0 : e.state) !== "pending" || e.pointerId !== t || (e.timer && clearTimeout(e.timer), e.timer = null, e.state = "over");
  }
  setHover(t) {
    t !== this.hover && (this.hover = t, this.requestUpdate());
  }
  /** A light or a virtual switch is toggled at once, another switchable device asks first; any other opens its entity dialog. */
  tap(t) {
    var r, a, l, u;
    if (!Hi(t)) {
      this.openDialog(t);
      return;
    }
    const e = t.props.kind, i = (r = t.bindings) == null ? void 0 : r.control, s = i ? (l = (a = this.liveStates) == null ? void 0 : a[i]) == null ? void 0 : l.state : void 0;
    if (e === "ceiling_light" || e === "wall_light" || e === "virtual_switch" || s !== "on" && s !== "off") {
      this.send(t, "toggle");
      return;
    }
    if (this.inFlight.has(t.id)) return;
    const o = (u = this.viewFeed.plan) == null ? void 0 : u.rules.find((d) => {
      var c, f, h;
      return ((c = d.boiler) == null ? void 0 : c.device) === t.id && d.button && d.enabled !== !1 && ((h = (f = this.rulesFeed.trace(d.id)) == null ? void 0 : f.boiler) == null ? void 0 : h.mode) === "auto";
    });
    this.confirm.ask(go(t.name, s, (d) => this.send(t, d), mo(o, o ? this.rulesFeed.trace(o.id) : void 0)));
  }
  /** Home Assistant's entity dialog of the device's first bound entity; nothing without one. */
  openDialog(t) {
    const e = gu(t);
    e && this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: e }, bubbles: !0, composed: !0 }));
  }
  /** Sends the hand command (`toggle`, or the asked `on` / `off`) through Plan Studio; one command per device at a time. */
  send(t, e) {
    var o, r;
    const i = (o = this.current) == null ? void 0 : o.connection, s = (r = this.viewFeed.plan) == null ? void 0 : r.id;
    !i || !s || this.inFlight.has(t.id) || (this.inFlight.add(t.id), Os(i, s, t.id, e).catch((a) => this.failure.show(t.name, a)).finally(() => this.inFlight.delete(t.id)));
  }
  renderBody() {
    const t = this.viewFeed.plan;
    if (!t) return ct(te(this.viewFeed, this.planId));
    const e = this.level, i = e && !mu(e) ? rn(e) : null;
    return !e || !i ? ct(x("card.empty")) : this.renderPlan(t, e, i);
  }
  renderPlan(t, e, i) {
    var l, u;
    const s = hu(!!((u = (l = this.current) == null ? void 0 : l.themes) != null && u.darkMode)), o = this.scaleOf(i), r = this.liveStates, a = Date.now();
    return L`<svg class=${this.hover ? "plan tappable" : "plan"} xmlns="http://www.w3.org/2000/svg"
      viewBox=${`${i.x} ${i.y} ${i.w} ${i.h}`}
      preserveAspectRatio="xMidYMid meet" style=${`aspect-ratio:${i.w} / ${i.h}`}
      @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerCancel} @pointerleave=${this.onPointerLeave} @contextmenu=${this.onContextMenu}>
      ${Ml(e, {
      palette: s,
      selection: null,
      preview: {},
      scale: o,
      mode: "binding",
      showCones: this.config.cones !== !1,
      containerState: (d) => this.containerFeed.stateOf(d),
      live: (d) => de(d, r),
      bubbles: (d) => {
        const c = this.events.event(d.id, a);
        return {
          shown: [
            ...su(t.rules, (f) => this.rulesFeed.trace(f), d.id),
            ...co(de(d, r), d, a),
            ...c ? [{ text: c.text, tone: c.tone, key: c.at }] : []
          ],
          leaving: this.events.leaving(d.id, a)
        };
      }
    })}
    </svg>`;
  }
  /** A feed error (the retries go on) and the reload line when the server runs another version than this bundle. */
  renderLines() {
    const t = this.viewFeed.error ?? this.containerFeed.error ?? this.rulesFeed.error ?? this.virtualFeed.error;
    return Be(t, this.viewFeed.serverVersion);
  }
};
Jn.styles = [Cl, De, fo, et`
    :host { display: block; }
    ha-card { overflow: hidden; }
    svg.plan {
      display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
      touch-action: manipulation;
    }
    svg.plan.tappable { cursor: pointer; }
  `];
let xn = Jn;
const ti = class ti extends J {
  constructor() {
    super(...arguments), this.config = {}, this.plans = null, this.loadError = null, this.asked = null, this.onPlan = (t) => {
      const e = t.target.value;
      this.change("plan", e === "" ? void 0 : e);
    }, this.onTitle = (t) => {
      const e = t.target.value;
      this.change("title", e.trim() === "" ? void 0 : e);
    };
  }
  setConfig(t) {
    this.config = typeof t == "object" && t !== null && !Array.isArray(t) ? { ...t } : {}, this.requestUpdate();
  }
  get hass() {
    return this.current;
  }
  set hass(t) {
    this.current = t;
    const e = t == null ? void 0 : t.connection;
    e && e !== this.asked && this.load(e);
  }
  load(t) {
    this.asked = t, this.plans = null, this.loadError = null, this.requestUpdate(), Vo(t).then(
      (e) => {
        this.asked === t && (this.plans = e, this.requestUpdate());
      },
      (e) => {
        this.asked === t && (this.loadError = Ct(e), this.requestUpdate());
      }
    );
  }
  /** The config with `key` set to `value` (removed when undefined), told to Home Assistant. */
  change(t, e) {
    const i = { ...this.config };
    e === void 0 ? delete i[t] : i[t] = e, this.config = i, this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: i }, bubbles: !0, composed: !0 })), this.requestUpdate();
  }
  /** The configured plan id; '' = the first plan. */
  get plan() {
    return typeof this.config.plan == "string" ? this.config.plan : "";
  }
  /** The select shows the configured plan once its options are there (they change with the list). */
  updated() {
    const t = this.renderRoot.querySelector("select");
    t && (t.value = this.plan);
  }
  renderPlanAndTitle() {
    const t = this.plan, e = typeof this.config.title == "string" ? this.config.title : "", i = this.plans ?? [], s = t !== "" && !i.some((r) => r.id === t), o = this.plans === null ? t : x("card.editor.missing").replace("{id}", () => t);
    return L`
      <label>${x("card.editor.plan")}
        <select @change=${this.onPlan}>
          <option value="">${x("card.editor.firstPlan")}</option>
          ${i.map((r) => L`<option value=${r.id}>${r.name}</option>`)}
          ${s ? L`<option value=${t}>${o}</option>` : w}
        </select>
      </label>
      ${this.loadError !== null ? L`<p class="note">${this.loadError}</p>` : w}
      <label>${x("card.editor.title")}
        <input type="text" .value=${e} @input=${this.onTitle} />
      </label>`;
  }
};
ti.styles = et`
    :host { display: block; }
    label { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; color: var(--primary-text-color); }
    label.check { flex-direction: row; align-items: center; gap: 8px; }
    select, input[type='text'] {
      font: inherit; padding: 8px; border-radius: 4px; color: inherit;
      border: 1px solid var(--divider-color, #c4c4c4); background: var(--card-background-color, #fff);
    }
    .note { margin: -8px 0 12px; font-size: 12px; color: var(--error-color, #db4437); }
  `;
let Ot = ti;
class bo extends Ot {
  constructor() {
    super(...arguments), this.viewFeed = new Ne(this, () => {
      var t;
      return (t = this.hass) == null ? void 0 : t.connection;
    }), this.watchedOn = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.viewFeed.watch(void 0), this.watchedOn = null;
  }
  willUpdate() {
    var e;
    const t = this.isConnected ? ((e = this.hass) == null ? void 0 : e.connection) ?? null : null;
    t !== this.watchedOn && this.viewFeed.watch(void 0), this.watchedOn = t, this.viewFeed.watch(t ? this.plan || null : void 0);
  }
}
class wu extends Ot {
  constructor() {
    super(...arguments), this.onCones = (t) => {
      this.change("cones", t.target.checked ? void 0 : !1);
    };
  }
  render() {
    return L`${this.renderPlanAndTitle()}
      <label class="check">
        <input type="checkbox" .checked=${this.config.cones !== !1} @change=${this.onCones} />${x("card.editor.cones")}
      </label>`;
  }
}
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const yu = Rn(class extends zn {
  constructor(n) {
    if (super(n), n.type !== it.PROPERTY && n.type !== it.ATTRIBUTE && n.type !== it.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
    if (!Zs(n)) throw Error("`live` bindings can only contain a single expression");
  }
  render(n) {
    return n;
  }
  update(n, [t]) {
    if (t === G || t === w) return t;
    const e = n.element, i = n.name;
    if (n.type === it.PROPERTY) {
      if (t === e[i]) return G;
    } else if (n.type === it.BOOLEAN_ATTRIBUTE) {
      if (!!t === e.hasAttribute(i)) return G;
    } else if (n.type === it.ATTRIBUTE && e.getAttribute(i) === t + "") return G;
    return Xs(n), t;
  }
}), bu = new Map([...wo].filter(([n]) => n !== "not_allowed")), vu = 50, $u = 56;
function kn(n) {
  return [
    ...(n.rules ?? []).filter((t) => t.motionLight || t.boiler).map((t) => ({ kind: "rule", id: t.id, name: Wn(t), rule: t })),
    ...(n.switches ?? []).map((t) => ({ kind: "switch", id: t.id, name: t.name }))
  ];
}
function _n(n) {
  return Array.isArray(n.hide) ? n.hide.filter((t) => typeof t == "string") : [];
}
function An(n) {
  var t, e;
  return ((t = n == null ? void 0 : n.motionLight) == null ? void 0 : t.mode) ?? ((e = n == null ? void 0 : n.boiler) == null ? void 0 : e.mode);
}
function xu(n, t) {
  var i;
  if (!t) return null;
  const e = (i = n == null ? void 0 : n[t]) == null ? void 0 : i.state;
  return e === "on" || e === "off" ? e : null;
}
const ys = (n) => x(n === "on" ? "card.modes.on" : n === "off" ? "card.modes.off" : "card.modes.noData");
function ku(n, t) {
  var s;
  if (n.enabled === !1) return x("card.modes.disabled");
  const e = n.button ? An(t) : "always";
  if (e === void 0) return x("card.modes.pending");
  const i = x(e === "always" ? "card.modes.alwaysAuto" : e === "auto" ? "card.modes.auto" : "card.modes.manual");
  return e !== "manual" && ((s = n.motionLight) == null ? void 0 : s.sensors.length) === 0 ? x("card.modes.noSensors").replace("{mode}", () => i) : i;
}
const an = (n, t, e) => L`<svg class=${e ? "icon on" : "icon"} data-kind=${t} viewBox="0 0 24 24" aria-hidden="true"><path d=${n}></path></svg>`, ei = class ei extends J {
  constructor() {
    super(...arguments), this.config = {}, this.toggling = /* @__PURE__ */ new Set(), this.pressing = /* @__PURE__ */ new Set(), this.failure = new yo(this), this.confirm = new po(this), this.viewFeed = new Ne(this, () => {
      var t;
      return (t = this.current) == null ? void 0 : t.connection;
    }), this.rulesFeed = new Vn(this, () => {
      var t;
      return (t = this.current) == null ? void 0 : t.connection;
    }), this.virtualFeed = new no(this, () => {
      var t;
      return (t = this.current) == null ? void 0 : t.connection;
    });
  }
  /** The visual editor Home Assistant shows for the card. */
  static getConfigElement() {
    return document.createElement("plan-studio-modes-card-editor");
  }
  static getStubConfig() {
    return {};
  }
  /** Home Assistant calls it with the YAML; only a non-object is refused (unknown keys are ignored). */
  setConfig(t) {
    this.config = Re(t), this.requestUpdate();
  }
  get hass() {
    return this.current;
  }
  /** Home Assistant sets it on every state change of the house; only what the card shows re-renders it. */
  set hass(t) {
    const e = this.current;
    this.current = t, (e == null ? void 0 : e.connection) !== (t == null ? void 0 : t.connection) && this.stopFeeds(), (!e || !t || ze(e, t, this.shownEntities())) && this.requestUpdate();
  }
  /** Rows of 50 px: the header, plus the shown rows (ROW_PX each), at least one. */
  getCardSize() {
    const t = this.viewFeed.plan, e = t ? this.rows(t).length : 0;
    return ($t(this.config) ? 1 : 0) + Math.max(1, Math.ceil(e * $u / vu));
  }
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
  connectedCallback() {
    super.connectedCallback(), this.syncFeeds(), this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.stopFeeds(), this.failure.clear(), this.confirm.clear();
  }
  willUpdate() {
    this.syncFeeds();
  }
  /** The shown rows: the plan's rows without the hidden ones. */
  rows(t) {
    const e = new Set(_n(this.config));
    return kn(t).filter((i) => !e.has(i.id));
  }
  /** The device entities of the shown rule rows. */
  shownEntities() {
    var i;
    const t = this.viewFeed.plan;
    if (!t) return [];
    const e = [];
    for (const s of this.rows(t)) s.kind === "rule" && ((i = s.rule.device) != null && i.entity) && e.push(s.rule.device.entity);
    return e;
  }
  /** Watches what an attached card with a hass shows; everything stops otherwise. */
  syncFeeds() {
    const t = this.isConnected && !!this.current;
    this.viewFeed.watch(t ? vt(this.config) : void 0);
    const e = t ? this.viewFeed.plan : null, i = e ? this.rows(e) : [];
    this.rulesFeed.watch(e && i.some((s) => s.kind === "rule") ? e.id : null), this.virtualFeed.watch(e && i.some((s) => s.kind === "switch") ? e.id : null);
  }
  stopFeeds() {
    this.viewFeed.watch(void 0), this.rulesFeed.stop(), this.virtualFeed.stop();
  }
  /** The state of a row's device: a rule's device from hass.states, a virtual switch from the virtual feed. */
  stateOf(t) {
    var e, i;
    return t.kind === "switch" ? this.virtualFeed.stateOf(t.id) ?? null : xu((e = this.current) == null ? void 0 : e.states, (i = t.rule.device) == null ? void 0 : i.entity);
  }
  /** A switch click: the boiler row asks first, any other row sends toggle. The switch keeps the real state (the browser's flip is undone). */
  toggle(t, e) {
    var r, a, l;
    const i = t.target;
    i.checked = !i.checked;
    const s = e.kind === "switch" ? e.id : (r = e.rule.device) == null ? void 0 : r.id, o = this.stateOf(e);
    if (!(!((a = this.current) != null && a.connection) || !this.viewFeed.plan || !s || o === null || this.toggling.has(e.id)))
      if (e.kind === "rule" && e.rule.boiler) {
        const u = mo(e.rule, this.rulesFeed.trace(e.rule.id));
        this.confirm.ask(go(((l = e.rule.device) == null ? void 0 : l.name) || e.name, o, (d) => this.send(e, s, d), u));
      } else this.send(e, s, "toggle");
  }
  /** The hand command of the row's device; one command per row at a time. */
  send(t, e, i) {
    var r, a;
    const s = (r = this.current) == null ? void 0 : r.connection, o = (a = this.viewFeed.plan) == null ? void 0 : a.id;
    !s || !o || this.toggling.has(t.id) || (this.toggling.add(t.id), Os(s, o, e, i).catch((l) => this.failure.show(t.name, l)).finally(() => this.toggling.delete(t.id)));
  }
  /** A screen press of the rule's mode button; Manual while manual does nothing, Auto always sends. */
  press(t, e) {
    var o, r;
    const i = (o = this.current) == null ? void 0 : o.connection, s = (r = this.viewFeed.plan) == null ? void 0 : r.id;
    !i || !s || this.pressing.has(t.id) || e === "manual" && An(this.rulesFeed.trace(t.id)) === "manual" || (this.pressing.add(t.id), Wo(i, s, t.id, e).catch((a) => this.failure.show(Wn(t), a, bu)).finally(() => this.pressing.delete(t.id)));
  }
  render() {
    return L`<ha-card .header=${$t(this.config)}>${this.renderBody()}${this.failure.render()}${Be(
      this.viewFeed.error ?? this.rulesFeed.error ?? this.virtualFeed.error,
      this.viewFeed.serverVersion
    )}${this.confirm.render()}</ha-card>`;
  }
  renderBody() {
    const t = this.viewFeed.plan;
    if (!t) return ct(te(this.viewFeed, vt(this.config)));
    const e = this.rows(t);
    return e.length === 0 ? ct(x(kn(t).length === 0 ? "card.modes.empty" : "card.modes.allHidden")) : L`<div class="rows">${Dn(e, (i) => `${i.kind}:${i.id}`, (i) => this.renderRow(i))}</div>`;
  }
  renderRow(t) {
    var a;
    const e = this.stateOf(t);
    if (t.kind === "switch")
      return L`<div class="row" data-id=${t.id}>${an(Pa, "switch", e === "on")}
        <div class="text"><div class="name">${t.name}</div><div class="state">${ys(e)}</div></div>
        ${this.renderSwitch(t, e, t.name)}</div>`;
    const i = t.rule, s = this.rulesFeed.trace(i.id), o = x("card.modes.state").replace(/\{(mode|device)\}/g, (l, u) => u === "mode" ? ku(i, s) : ys(e)), r = (s == null ? void 0 : s.status) === "error" ? s.reason || s.status : null;
    return L`<div class="row" data-id=${t.id}>${i.boiler ? an(Ia, "boiler", e === "on") : an(Aa, "light", e === "on")}
      <div class="text"><div class="name">${t.name}</div><div class="state"><span>${o}</span>${r !== null ? L`<span class="alert" role="img" title=${r} aria-label=${r}><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${Bn}></path></svg></span>` : w}</div></div>
      ${i.button && i.enabled !== !1 ? this.renderMode(i, An(s)) : w}
      ${this.renderSwitch(t, e, ((a = i.device) == null ? void 0 : a.name) || t.name)}</div>`;
  }
  renderMode(t, e) {
    const i = (s, o) => L`<button type="button" data-mode=${s}
      aria-pressed=${e === s ? "true" : "false"} @click=${() => this.press(t, s)}>${o}</button>`;
    return L`<div class="mode" role="group" aria-label=${x("card.modes.mode")}>${i("auto", x("card.modes.autoButton"))}${i("manual", x("card.modes.manualButton"))}</div>`;
  }
  renderSwitch(t, e, i) {
    return L`<span class="switch"><input type="checkbox" role="switch" aria-label=${i} aria-checked=${e === "on" ? "true" : "false"}
      .checked=${yu(e === "on")} ?disabled=${e === null} @change=${(s) => this.toggle(s, t)} /><span class="knob"></span></span>`;
  }
};
ei.styles = [De, fo, et`
    :host { display: block; }
    .rows { padding: 8px 0; }
    .row { display: flex; align-items: center; gap: 12px; padding: 6px 16px; min-height: 44px; }
    .icon { flex: none; width: 24px; height: 24px; fill: var(--secondary-text-color); }
    .icon.on { fill: var(--primary-color); }
    .text { flex: 1; min-width: 0; }
    .name, .state { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .name { color: var(--primary-text-color); }
    .state { display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--secondary-text-color); }
    .state > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .alert { flex: none; display: inline-flex; }
    .alert svg { width: 16px; height: 16px; fill: var(--error-color, #db4437); }
    .mode { flex: none; display: inline-flex; border: 1px solid var(--primary-color); border-radius: 16px; overflow: hidden; }
    .mode button {
      font: inherit; font-size: 12px; line-height: 16px; padding: 5px 10px; margin: 0; border: 0; border-radius: 0;
      background: transparent; color: var(--primary-color); cursor: pointer;
    }
    .mode button + button { border-left: 1px solid var(--primary-color); }
    .mode button[aria-pressed='true'] { background: var(--primary-color); color: var(--text-primary-color, #fff); cursor: default; }
    .mode button[data-mode='auto'][aria-pressed='true'] { cursor: pointer; }
    .mode button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -4px; }
    .mode button[aria-pressed='true']:focus-visible { outline-color: var(--text-primary-color, #fff); }
    .switch { flex: none; position: relative; width: 36px; height: 20px; }
    .switch input { position: absolute; inset: -10px -4px; width: calc(100% + 8px); height: calc(100% + 20px); margin: 0; opacity: 0; cursor: pointer; z-index: 1; }
    .switch input:disabled { cursor: default; }
    .knob {
      position: absolute; inset: 0; box-sizing: border-box; border-radius: 10px; border: 2px solid var(--secondary-text-color);
      transition: background-color 0.15s, border-color 0.15s;
    }
    .knob::before {
      content: ''; position: absolute; top: 3px; left: 3px; width: 10px; height: 10px; border-radius: 50%;
      background: var(--secondary-text-color); transition: transform 0.15s;
    }
    .switch input:checked + .knob { background: var(--primary-color); border-color: var(--primary-color); }
    .switch input:checked + .knob::before { transform: translateX(16px); background: var(--text-primary-color, #fff); }
    .switch input:disabled + .knob { opacity: 0.38; }
    .switch input:focus-visible + .knob { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  `];
let Sn = ei;
const ni = class ni extends bo {
  constructor() {
    super(...arguments), this.onRow = (t) => {
      const e = t.target, i = e.dataset.id ?? "", s = _n(this.config).filter((o) => o !== i);
      e.checked || s.push(i), this.change("hide", s.length ? s : void 0);
    };
  }
  render() {
    return L`${this.renderPlanAndTitle()}
      <fieldset class="rows"><legend>${x("card.editor.rows")}</legend>${this.renderRows()}</fieldset>`;
  }
  renderRows() {
    const t = this.viewFeed.plan;
    if (!t) return L`<p class="msg">${te(this.viewFeed, this.plan || null)}</p>`;
    const e = kn(t);
    if (e.length === 0) return L`<p class="msg">${x("card.modes.empty")}</p>`;
    const i = new Set(_n(this.config));
    return L`${e.map((s) => L`<label class="check"><input type="checkbox" data-id=${s.id} .checked=${!i.has(s.id)}
      @change=${this.onRow} />${s.name}</label>`)}`;
  }
};
ni.styles = [Ot.styles, et`
    fieldset.rows { margin: 0; padding: 8px 12px; border: 1px solid var(--divider-color, #c4c4c4); border-radius: 4px; color: var(--primary-text-color); }
    fieldset.rows label { margin-bottom: 4px; }
    .msg { margin: 4px 0; color: var(--secondary-text-color); }
  `];
let En = ni;
function Rt(n) {
  try {
    return new Date(n).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}
function _u(n, t = !1) {
  const e = t ? Rl(n) : void 0;
  if (e) return x(`motionLight.row.${e}`).replace("{target}", () => n.target).replace("{s}", n.action).replace("{at}", Rt(n.at)).trim();
  if (Tl(n)) return x("rules.last.kept").replace("{target}", () => n.target).replace("{reason}", () => n.reason).replace("{at}", Rt(n.at)).trim();
  if (n.sent === !1)
    return x(zl(n) ? "rules.last.elsewhere" : "rules.last.already").replace("{target}", () => n.target).replace("{s}", n.action).replace("{at}", Rt(n.at)).trim();
  const i = Ar(n.action) ? `${n.target}: ${x(`rules.did.${n.action}`)} ${Rt(n.at)}`.trim() : `${x(`rules.did.${n.action}`)} ${n.target} ${Rt(n.at)}`.trim();
  return n.error ? `${i}: ${n.error}` : i;
}
function Au(n) {
  return n.status === "error" && n.reason ? `${x("rules.status.error")}: ${n.reason}` : x(`rules.status.${n.status}`);
}
function Su(n) {
  return (n == null ? void 0 : n.verdict) === !0 ? "true" : (n == null ? void 0 : n.verdict) === !1 ? "false" : "unknown";
}
function Eu(n) {
  return n === 1 ? x("rules.unknown1") : x("rules.unknownN").replace("{n}", String(n));
}
function Mu(n) {
  return n.last ? _u(n.last, !!n.motionLight) : null;
}
const Mn = "none", Lu = 50, Ou = 64;
function _e(n) {
  return typeof n.zone == "string" && n.zone ? n.zone : null;
}
const vo = (n) => n.only === "problems", Qn = (n) => {
  var t;
  return ((t = so(n)) == null ? void 0 : t.zones) ?? [];
};
function bs(n, t) {
  const e = n.rules ?? [];
  if (t === null) return e;
  if (t === Mn) {
    const i = Qn(n);
    return e.filter((s) => !i.some((o) => o.id === s.zoneId));
  }
  return e.filter((i) => i.zoneId === t);
}
function Cu(n, t) {
  return n.enabled === !1 || !t || t.status === "disabled" ? !1 : t.status === "error" || t.status === "waiting" || t.unknownInputs > 0;
}
const ii = class ii extends J {
  constructor() {
    super(...arguments), this.config = {}, this.body = null, this.shown = null, this.viewFeed = new Ne(this, () => {
      var t;
      return (t = this.current) == null ? void 0 : t.connection;
    }), this.rulesFeed = new Vn(this, () => {
      var t;
      return (t = this.current) == null ? void 0 : t.connection;
    });
  }
  /** The visual editor Home Assistant shows for the card. */
  static getConfigElement() {
    return document.createElement("plan-studio-rules-card-editor");
  }
  static getStubConfig() {
    return {};
  }
  /** Home Assistant calls it with the YAML; only a non-object is refused (unknown keys are ignored). */
  setConfig(t) {
    this.config = Re(t), this.requestUpdate();
  }
  get hass() {
    return this.current;
  }
  /** Home Assistant sets it on every state change of the house; only the theme and the connection concern the card. */
  set hass(t) {
    const e = this.current;
    this.current = t, (e == null ? void 0 : e.connection) !== (t == null ? void 0 : t.connection) && this.stopFeeds(), (!e || !t || ze(e, t, [])) && this.requestUpdate();
  }
  /** Rows of 50 px: the header, plus the shown rows (ROW_PX each), at least one. */
  getCardSize() {
    const t = this.makeBody().rows.length;
    return ($t(this.config) ? 1 : 0) + Math.max(1, Math.ceil(t * Ou / Lu));
  }
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
  connectedCallback() {
    super.connectedCallback(), this.syncFeeds(), this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.stopFeeds();
  }
  /** Every update request (each rules frame) syncs the feeds; it renders only when what the card shows changed. */
  shouldUpdate() {
    var s, o, r;
    this.syncFeeds();
    const t = this.makeBody(), e = {
      view: this.viewFeed.plan,
      config: this.config,
      conn: (s = this.current) == null ? void 0 : s.connection,
      dark: !!((r = (o = this.current) == null ? void 0 : o.themes) != null && r.darkMode),
      text: JSON.stringify(t)
    }, i = this.shown;
    return this.body = t, this.shown = e, !i || i.view !== e.view || i.config !== e.config || i.conn !== e.conn || i.dark !== e.dark || i.text !== e.text;
  }
  /** Watches what an attached card with a hass shows; everything stops otherwise. */
  syncFeeds() {
    const t = this.isConnected && !!this.current;
    this.viewFeed.watch(t ? vt(this.config) : void 0);
    const e = t ? this.viewFeed.plan : null;
    this.rulesFeed.watch(e && bs(e, _e(this.config)).length > 0 ? e.id : null);
  }
  stopFeeds() {
    this.viewFeed.watch(void 0), this.rulesFeed.stop();
  }
  makeBody() {
    const t = { error: this.viewFeed.error ?? this.rulesFeed.error, version: this.viewFeed.serverVersion }, e = this.viewFeed.plan;
    if (!e) return { rows: [], message: te(this.viewFeed, vt(this.config)), ...t };
    if ((e.rules ?? []).length === 0) return { rows: [], message: x("card.rules.empty"), ...t };
    const i = _e(this.config);
    let s = bs(e, i);
    if (s.length === 0) return { rows: [], message: x("card.rules.noneHere"), ...t };
    if (vo(this.config)) {
      if (!this.rulesFeed.ready) return { rows: [], message: x("card.loading"), ...t };
      if (s = s.filter((r) => Cu(r, this.rulesFeed.trace(r.id))), s.length === 0) return { rows: [], message: x("card.rules.allOk"), ...t };
    }
    const o = i === null ? Qn(e) : [];
    return { rows: s.map((r) => this.rowText(r, o)), message: null, ...t };
  }
  /** `zones`: the zones whose names the rows show (none when the card lists one zone or the rules without one). */
  rowText(t, e) {
    var r;
    const i = this.rulesFeed.trace(t.id), s = (r = e.find((a) => a.id === t.zoneId)) == null ? void 0 : r.name, o = (i == null ? void 0 : i.unknownInputs) ?? 0;
    return {
      id: t.id,
      name: t.name || t.id,
      zone: s || null,
      verdict: Su(i),
      status: i ? Au(i) : x(t.enabled === !1 ? "rules.status.disabled" : "card.rules.pending"),
      tone: (i == null ? void 0 : i.status) ?? "",
      warn: o > 0 ? Eu(o) : null,
      last: i ? Mu(i) : null
    };
  }
  render() {
    const t = this.body ?? this.makeBody();
    return L`<ha-card .header=${$t(this.config)}>${t.message !== null ? ct(t.message) : L`<div class="rows">${Dn(t.rows, (e) => e.id, (e) => this.renderRow(e))}</div>`}${Be(t.error, t.version)}</ha-card>`;
  }
  renderRow(t) {
    const e = x(`rules.verdict.${t.verdict}`);
    return L`<div class="row" data-id=${t.id}>
      <span class="dot" data-verdict=${t.verdict} role="img" aria-label=${e} title=${e}></span>
      <div class="text">
        <div class="head"><span class="name">${t.name}</span>${t.zone !== null ? L`<span class="zone">${t.zone}</span>` : w}</div>
        <div class="state"><span class="status ${t.tone}">${t.status}</span>${t.warn !== null ? L`<span class="warn">${t.warn}</span>` : w}</div>
        ${t.last !== null ? L`<div class="last">${t.last}</div>` : w}
      </div>
    </div>`;
  }
};
ii.styles = [De, et`
    :host { display: block; }
    .rows { padding: 8px 0; }
    .row { display: flex; align-items: flex-start; gap: 12px; padding: 6px 16px; }
    .dot {
      flex: none; width: 10px; height: 10px; margin-top: 5px; box-sizing: border-box; border-radius: 50%;
      border: 2px solid var(--secondary-text-color);
    }
    .dot[data-verdict='true'] { background: var(--success-color, #43a047); border-color: var(--success-color, #43a047); }
    .dot[data-verdict='false'] { background: var(--secondary-text-color); }
    .dot[data-verdict='unknown'] { border-style: dashed; }
    .text { flex: 1; min-width: 0; }
    .head { display: flex; align-items: baseline; gap: 8px; }
    .name { flex: 1; min-width: 0; color: var(--primary-text-color); overflow-wrap: anywhere; }
    .zone { flex: none; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .zone, .state, .last { font-size: 12px; color: var(--secondary-text-color); }
    .state { display: flex; flex-wrap: wrap; column-gap: 6px; }
    .status.error { color: var(--error-color, #db4437); }
    .status.waiting, .warn { color: var(--warning-color, #ffa600); }
    .warn::before { content: '·'; margin-right: 6px; color: var(--secondary-text-color); }
    .last { overflow-wrap: anywhere; }
  `];
let Ln = ii;
class Pu extends bo {
  constructor() {
    super(...arguments), this.onZone = (t) => {
      const e = t.target.value;
      this.change("zone", e === "" ? void 0 : e);
    }, this.onOnly = (t) => {
      this.change("only", t.target.checked ? "problems" : void 0);
    };
  }
  /** The zone select shows the configured zone once its options are there (they change with the view). */
  updated() {
    super.updated();
    const t = this.renderRoot.querySelector('select[data-field="zone"]');
    t && (t.value = _e(this.config) ?? "");
  }
  render() {
    const t = this.viewFeed.plan, e = t ? Qn(t) : [], i = _e(this.config), s = i !== null && i !== Mn && !e.some((o) => o.id === i);
    return L`${this.renderPlanAndTitle()}
      <label>${x("card.editor.zone")}
        <select data-field="zone" @change=${this.onZone}>
          <option value="">${x("card.editor.allZones")}</option>
          <option value=${Mn}>${x("card.editor.noZone")}</option>
          ${e.map((o) => L`<option value=${o.id}>${o.name || o.id}</option>`)}
          ${s ? L`<option value=${i}>${t ? x("card.editor.missing").replace("{id}", () => i) : i}</option>` : w}
        </select>
      </label>
      <label class="check"><input type="checkbox" data-field="only" .checked=${vo(this.config)} @change=${this.onOnly} />${x("card.editor.onlyProblems")}</label>`;
  }
}
class Iu {
  constructor(t, e) {
    this.current = null, this.currentFrame = null, this.version = null, this.sub = new io(t, e, {
      message: (i) => ({ type: "plan_studio/view/power/subscribe", ...i === null ? {} : { plan_id: i } }),
      event: (i) => {
        i.view !== void 0 ? (this.current = i.view, this.currentFrame = i.frame ?? null) : i.frame !== void 0 && (this.currentFrame = i.frame), this.version = typeof i.version == "string" ? i.version : null;
      },
      forget: () => {
        this.current = null, this.currentFrame = null, this.version = null;
      }
    });
  }
  /** The first event of the watched subscription has arrived. */
  get ready() {
    return this.sub.ready;
  }
  /** The latest view; null before the first event and when the plan does not exist. */
  get view() {
    return this.current;
  }
  /** The latest frame of the view's schematic; null before it, without a schematic and while disconnected. */
  get frame() {
    return this.currentFrame;
  }
  /** Why there is no view (no subscription support, or the subscription failed), else null. */
  get error() {
    return this.sub.error;
  }
  /** The server's Plan Studio version from the latest event; null before it. */
  get serverVersion() {
    return this.version;
  }
  watch(t) {
    this.sub.watch(t);
  }
}
const re = 40, Nu = 1.5, ln = 0.8, Tu = 400, Fu = 50;
function Ru(n, t, e = !1) {
  const i = n.w + 2 * re, s = n.y - re, o = n.h + 2 * re, r = Math.min(Nu, t / i);
  if (!e && r < ln) return { x: n.x - re, y: s, w: i, h: o, scale: ln, width: i * ln };
  const a = t / r;
  return { x: n.x + n.w / 2 - a / 2, y: s, w: a, h: o, scale: r, width: t };
}
function zu(n) {
  const t = new Map((n.devices ?? []).map((o) => [o.id, o])), e = { device: (o) => t.get(o) }, i = Zl(n.power, e), s = i ? dc(i, e) : null;
  return i && s ? { schema: i, geo: e, bounds: s } : null;
}
const si = class si extends J {
  constructor() {
    super(...arguments), this.config = {}, this.cardWidth = 0, this.resizeObs = null, this.drawn = null, this.failed = null, this.feed = new Iu(this, () => {
      var t;
      return (t = this.current) == null ? void 0 : t.connection;
    });
  }
  /** The visual editor Home Assistant shows for the card. */
  static getConfigElement() {
    return document.createElement("plan-studio-power-card-editor");
  }
  static getStubConfig() {
    return {};
  }
  /** Home Assistant calls it with the YAML; only a non-object is refused (unknown keys are ignored). */
  setConfig(t) {
    this.config = Re(t), this.requestUpdate();
  }
  get hass() {
    return this.current;
  }
  /** Home Assistant sets it on every state change of the house; only the theme and the connection concern the card. */
  set hass(t) {
    const e = this.current;
    this.current = t, (e == null ? void 0 : e.connection) !== (t == null ? void 0 : t.connection) && this.feed.watch(void 0), (!e || !t || ze(e, t, [])) && this.requestUpdate();
  }
  /** Rows of 50 px: the schematic's height at the card width (400 px until measured), at least 2, plus the header. */
  getCardSize() {
    const t = this.drawing, e = $t(this.config) ? 1 : 0;
    if (!t) return e + 2;
    const i = this.fitOf(t);
    return e + Math.max(2, Math.ceil(i.h * i.scale / Fu));
  }
  /** The card width used for the fit: the measured one, 400 px until measured. */
  get widthPx() {
    return this.cardWidth || Tu;
  }
  fitOf(t) {
    return Ru(t.bounds, this.widthPx, this.config.fit === !0);
  }
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
  connectedCallback() {
    super.connectedCallback(), this.syncFeed(), this.requestUpdate(), !this.resizeObs && typeof ResizeObserver < "u" && (this.resizeObs = new ResizeObserver((t) => {
      var e;
      return this.resized(((e = t[0]) == null ? void 0 : e.contentRect.width) ?? 0);
    }), this.resizeObs.observe(this));
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), this.feed.watch(void 0), (t = this.resizeObs) == null || t.disconnect(), this.resizeObs = null;
  }
  willUpdate() {
    this.syncFeed();
  }
  /** Watches the configured plan while the card is attached and has a hass; stops otherwise. */
  syncFeed() {
    this.feed.watch(this.isConnected && this.current ? vt(this.config) : void 0);
  }
  resized(t) {
    t > 0 && t !== this.cardWidth && (this.cardWidth = t, this.requestUpdate());
  }
  /** The drawing of the latest view; null without a view, a schematic or a block, or when the geometry throws. */
  get drawing() {
    var e;
    const t = this.feed.view;
    if (!t) return null;
    if (((e = this.drawn) == null ? void 0 : e.view) !== t) {
      let i = null;
      try {
        i = zu(t);
      } catch (s) {
        this.cannotDraw(t, s);
      }
      this.drawn = { view: t, drawn: i };
    }
    return this.drawn.drawn;
  }
  /** Logs a schematic the card cannot draw, once per view object (a frame re-renders the same view many times). */
  cannotDraw(t, e) {
    this.failed !== t && (this.failed = t, console.error("Plan Studio power card: cannot draw the saved power schematic", e));
  }
  render() {
    return L`<ha-card .header=${$t(this.config)}>${this.renderBody()}${Be(this.feed.error, this.feed.serverVersion)}</ha-card>`;
  }
  renderBody() {
    var a, l;
    const t = this.feed.view;
    if (!t) return ct(te(this.feed, vt(this.config)));
    const e = this.drawing;
    if (!e) return ct(x("card.power.empty"));
    const i = eo(!!((l = (a = this.current) == null ? void 0 : a.themes) != null && l.darkMode)), s = this.fitOf(e);
    let o;
    try {
      o = zc(e.schema, { palette: i, selection: null, preview: {}, scale: s.scale, frame: this.feed.frame, geo: e.geo });
    } catch (u) {
      return this.cannotDraw(t, u), ct(x("card.power.empty"));
    }
    const r = s.width > this.widthPx ? `${s.width}px` : "100%";
    return L`<div class="scroll"><svg class="power" xmlns="http://www.w3.org/2000/svg" viewBox=${`${s.x} ${s.y} ${s.w} ${s.h}`}
      preserveAspectRatio="xMidYMid meet" style=${`background:${i.background};width:${r};aspect-ratio:${s.w} / ${s.h}`}>
      ${o}
    </svg></div>`;
  }
};
si.styles = [De, et`
    :host { display: block; }
    ha-card { overflow: hidden; }
    .scroll { overflow-x: auto; overflow-y: hidden; }
    svg.power { display: block; height: auto; user-select: none; -webkit-user-select: none; }
    /* renderPower marks the transfer chips clickable for the panel; here they only show the position */
    svg.power .chip { cursor: default !important; }
  `];
let On = si;
class Du extends Ot {
  constructor() {
    super(...arguments), this.onFit = (t) => {
      this.change("fit", t.target.checked ? !0 : void 0);
    };
  }
  render() {
    return L`${this.renderPlanAndTitle()}
      <label class="check">
        <input type="checkbox" .checked=${this.config.fit === !0} @change=${this.onFit} />${x("card.editor.fit")}
      </label>`;
  }
}
const Bu = [
  { type: "plan-studio-plan-card", card: xn, editor: wu, name: "card.plan.name", description: "card.plan.description" },
  { type: "plan-studio-modes-card", card: Sn, editor: En, name: "card.modes.name", description: "card.modes.description" },
  { type: "plan-studio-rules-card", card: Ln, editor: Pu, name: "card.rules.name", description: "card.rules.description" },
  { type: "plan-studio-power-card", card: On, editor: Du, name: "card.power.name", description: "card.power.description" }
], vs = window.customCards ?? (window.customCards = []);
for (const n of Bu)
  customElements.get(n.type) || customElements.define(n.type, n.card), customElements.get(`${n.type}-editor`) || customElements.define(`${n.type}-editor`, n.editor), vs.some((t) => t.type === n.type) || vs.push({ type: n.type, name: x(n.name), description: x(n.description), preview: !1 });
