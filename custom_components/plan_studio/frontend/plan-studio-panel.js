/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const wi = globalThis, Js = wi.ShadowRoot && (wi.ShadyCSS === void 0 || wi.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, er = Symbol(), hl = /* @__PURE__ */ new WeakMap();
let Nc = class {
  constructor(e, n, i) {
    if (this._$cssResult$ = !0, i !== er) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = n;
  }
  get styleSheet() {
    let e = this.o;
    const n = this.t;
    if (Js && e === void 0) {
      const i = n !== void 0 && n.length === 1;
      i && (e = hl.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && hl.set(n, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Ch = (t) => new Nc(typeof t == "string" ? t : t + "", void 0, er), Pc = (t, ...e) => {
  const n = t.length === 1 ? t[0] : e.reduce((i, o, s) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(o) + t[s + 1], t[0]);
  return new Nc(n, t, er);
}, Ih = (t, e) => {
  if (Js) t.adoptedStyleSheets = e.map((n) => n instanceof CSSStyleSheet ? n : n.styleSheet);
  else for (const n of e) {
    const i = document.createElement("style"), o = wi.litNonce;
    o !== void 0 && i.setAttribute("nonce", o), i.textContent = n.cssText, t.appendChild(i);
  }
}, fl = Js ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((e) => {
  let n = "";
  for (const i of e.cssRules) n += i.cssText;
  return Ch(n);
})(t) : t;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Dh, defineProperty: Eh, getOwnPropertyDescriptor: Oh, getOwnPropertyNames: Nh, getOwnPropertySymbols: Ph, getPrototypeOf: Th } = Object, lt = globalThis, pl = lt.trustedTypes, Vh = pl ? pl.emptyScript : "", Vo = lt.reactiveElementPolyfillSupport, pn = (t, e) => t, Ci = { toAttribute(t, e) {
  switch (e) {
    case Boolean:
      t = t ? Vh : null;
      break;
    case Object:
    case Array:
      t = t == null ? t : JSON.stringify(t);
  }
  return t;
}, fromAttribute(t, e) {
  let n = t;
  switch (e) {
    case Boolean:
      n = t !== null;
      break;
    case Number:
      n = t === null ? null : Number(t);
      break;
    case Object:
    case Array:
      try {
        n = JSON.parse(t);
      } catch {
        n = null;
      }
  }
  return n;
} }, tr = (t, e) => !Dh(t, e), ml = { attribute: !0, type: String, converter: Ci, reflect: !1, useDefault: !1, hasChanged: tr };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), lt.litPropertyMetadata ?? (lt.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Nt = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, n = ml) {
    if (n.state && (n.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((n = Object.create(n)).wrapped = !0), this.elementProperties.set(e, n), !n.noAccessor) {
      const i = Symbol(), o = this.getPropertyDescriptor(e, i, n);
      o !== void 0 && Eh(this.prototype, e, o);
    }
  }
  static getPropertyDescriptor(e, n, i) {
    const { get: o, set: s } = Oh(this.prototype, e) ?? { get() {
      return this[n];
    }, set(r) {
      this[n] = r;
    } };
    return { get: o, set(r) {
      const l = o == null ? void 0 : o.call(this);
      s == null || s.call(this, r), this.requestUpdate(e, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ml;
  }
  static _$Ei() {
    if (this.hasOwnProperty(pn("elementProperties"))) return;
    const e = Th(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(pn("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(pn("properties"))) {
      const n = this.properties, i = [...Nh(n), ...Ph(n)];
      for (const o of i) this.createProperty(o, n[o]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const n = litPropertyMetadata.get(e);
      if (n !== void 0) for (const [i, o] of n) this.elementProperties.set(i, o);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [n, i] of this.elementProperties) {
      const o = this._$Eu(n, i);
      o !== void 0 && this._$Eh.set(o, n);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const n = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const o of i) n.unshift(fl(o));
    } else e !== void 0 && n.push(fl(e));
    return n;
  }
  static _$Eu(e, n) {
    const i = n.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((n) => this.enableUpdating = n), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((n) => n(this));
  }
  addController(e) {
    var n;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((n = e.hostConnected) == null || n.call(e));
  }
  removeController(e) {
    var n;
    (n = this._$EO) == null || n.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), n = this.constructor.elementProperties;
    for (const i of n.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Ih(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((n) => {
      var i;
      return (i = n.hostConnected) == null ? void 0 : i.call(n);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((n) => {
      var i;
      return (i = n.hostDisconnected) == null ? void 0 : i.call(n);
    });
  }
  attributeChangedCallback(e, n, i) {
    this._$AK(e, i);
  }
  _$ET(e, n) {
    var s;
    const i = this.constructor.elementProperties.get(e), o = this.constructor._$Eu(e, i);
    if (o !== void 0 && i.reflect === !0) {
      const r = (((s = i.converter) == null ? void 0 : s.toAttribute) !== void 0 ? i.converter : Ci).toAttribute(n, i.type);
      this._$Em = e, r == null ? this.removeAttribute(o) : this.setAttribute(o, r), this._$Em = null;
    }
  }
  _$AK(e, n) {
    var s, r;
    const i = this.constructor, o = i._$Eh.get(e);
    if (o !== void 0 && this._$Em !== o) {
      const l = i.getPropertyOptions(o), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((s = l.converter) == null ? void 0 : s.fromAttribute) !== void 0 ? l.converter : Ci;
      this._$Em = o;
      const c = a.fromAttribute(n, l.type);
      this[o] = c ?? ((r = this._$Ej) == null ? void 0 : r.get(o)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(e, n, i, o = !1, s) {
    var r;
    if (e !== void 0) {
      const l = this.constructor;
      if (o === !1 && (s = this[e]), i ?? (i = l.getPropertyOptions(e)), !((i.hasChanged ?? tr)(s, n) || i.useDefault && i.reflect && s === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(l._$Eu(e, i)))) return;
      this.C(e, n, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, n, { useDefault: i, reflect: o, wrapped: s }, r) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? n ?? this[e]), s !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (n = void 0), this._$AL.set(e, n)), o === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (n) {
      Promise.reject(n);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [s, r] of this._$Ep) this[s] = r;
        this._$Ep = void 0;
      }
      const o = this.constructor.elementProperties;
      if (o.size > 0) for (const [s, r] of o) {
        const { wrapped: l } = r, a = this[s];
        l !== !0 || this._$AL.has(s) || a === void 0 || this.C(s, void 0, r, a);
      }
    }
    let e = !1;
    const n = this._$AL;
    try {
      e = this.shouldUpdate(n), e ? (this.willUpdate(n), (i = this._$EO) == null || i.forEach((o) => {
        var s;
        return (s = o.hostUpdate) == null ? void 0 : s.call(o);
      }), this.update(n)) : this._$EM();
    } catch (o) {
      throw e = !1, this._$EM(), o;
    }
    e && this._$AE(n);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var n;
    (n = this._$EO) == null || n.forEach((i) => {
      var o;
      return (o = i.hostUpdated) == null ? void 0 : o.call(i);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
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
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((n) => this._$ET(n, this[n]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
Nt.elementStyles = [], Nt.shadowRootOptions = { mode: "open" }, Nt[pn("elementProperties")] = /* @__PURE__ */ new Map(), Nt[pn("finalized")] = /* @__PURE__ */ new Map(), Vo == null || Vo({ ReactiveElement: Nt }), (lt.reactiveElementVersions ?? (lt.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const mn = globalThis, gl = (t) => t, Ii = mn.trustedTypes, bl = Ii ? Ii.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, Tc = "$lit$", nt = `lit$${Math.random().toFixed(9).slice(2)}$`, Vc = "?" + nt, Hh = `<${Vc}>`, xt = document, Ln = () => xt.createComment(""), Cn = (t) => t === null || typeof t != "object" && typeof t != "function", nr = Array.isArray, zh = (t) => nr(t) || typeof (t == null ? void 0 : t[Symbol.iterator]) == "function", Ho = `[ 	
\f\r]`, en = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, wl = /-->/g, vl = />/g, pt = RegExp(`>|${Ho}(?:([^\\s"'>=/]+)(${Ho}*=${Ho}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), $l = /'/g, yl = /"/g, Hc = /^(?:script|style|textarea|title)$/i, zc = (t) => (e, ...n) => ({ _$litType$: t, strings: e, values: n }), g = zc(1), _ = zc(2), ye = Symbol.for("lit-noChange"), $ = Symbol.for("lit-nothing"), kl = /* @__PURE__ */ new WeakMap(), wt = xt.createTreeWalker(xt, 129);
function Rc(t, e) {
  if (!nr(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return bl !== void 0 ? bl.createHTML(e) : e;
}
const Rh = (t, e) => {
  const n = t.length - 1, i = [];
  let o, s = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = en;
  for (let l = 0; l < n; l++) {
    const a = t[l];
    let c, f, h = -1, u = 0;
    for (; u < a.length && (r.lastIndex = u, f = r.exec(a), f !== null); ) u = r.lastIndex, r === en ? f[1] === "!--" ? r = wl : f[1] !== void 0 ? r = vl : f[2] !== void 0 ? (Hc.test(f[2]) && (o = RegExp("</" + f[2], "g")), r = pt) : f[3] !== void 0 && (r = pt) : r === pt ? f[0] === ">" ? (r = o ?? en, h = -1) : f[1] === void 0 ? h = -2 : (h = r.lastIndex - f[2].length, c = f[1], r = f[3] === void 0 ? pt : f[3] === '"' ? yl : $l) : r === yl || r === $l ? r = pt : r === wl || r === vl ? r = en : (r = pt, o = void 0);
    const p = r === pt && t[l + 1].startsWith("/>") ? " " : "";
    s += r === en ? a + Hh : h >= 0 ? (i.push(c), a.slice(0, h) + Tc + a.slice(h) + nt + p) : a + nt + (h === -2 ? l : p);
  }
  return [Rc(t, s + (t[n] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class In {
  constructor({ strings: e, _$litType$: n }, i) {
    let o;
    this.parts = [];
    let s = 0, r = 0;
    const l = e.length - 1, a = this.parts, [c, f] = Rh(e, n);
    if (this.el = In.createElement(c, i), wt.currentNode = this.el.content, n === 2 || n === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (o = wt.nextNode()) !== null && a.length < l; ) {
      if (o.nodeType === 1) {
        if (o.hasAttributes()) for (const h of o.getAttributeNames()) if (h.endsWith(Tc)) {
          const u = f[r++], p = o.getAttribute(h).split(nt), m = /([.?@])?(.*)/.exec(u);
          a.push({ type: 1, index: s, name: m[2], strings: p, ctor: m[1] === "." ? Fh : m[1] === "?" ? Uh : m[1] === "@" ? Wh : co }), o.removeAttribute(h);
        } else h.startsWith(nt) && (a.push({ type: 6, index: s }), o.removeAttribute(h));
        if (Hc.test(o.tagName)) {
          const h = o.textContent.split(nt), u = h.length - 1;
          if (u > 0) {
            o.textContent = Ii ? Ii.emptyScript : "";
            for (let p = 0; p < u; p++) o.append(h[p], Ln()), wt.nextNode(), a.push({ type: 2, index: ++s });
            o.append(h[u], Ln());
          }
        }
      } else if (o.nodeType === 8) if (o.data === Vc) a.push({ type: 2, index: s });
      else {
        let h = -1;
        for (; (h = o.data.indexOf(nt, h + 1)) !== -1; ) a.push({ type: 7, index: s }), h += nt.length - 1;
      }
      s++;
    }
  }
  static createElement(e, n) {
    const i = xt.createElement("template");
    return i.innerHTML = e, i;
  }
}
function Ft(t, e, n = t, i) {
  var r, l;
  if (e === ye) return e;
  let o = i !== void 0 ? (r = n._$Co) == null ? void 0 : r[i] : n._$Cl;
  const s = Cn(e) ? void 0 : e._$litDirective$;
  return (o == null ? void 0 : o.constructor) !== s && ((l = o == null ? void 0 : o._$AO) == null || l.call(o, !1), s === void 0 ? o = void 0 : (o = new s(t), o._$AT(t, n, i)), i !== void 0 ? (n._$Co ?? (n._$Co = []))[i] = o : n._$Cl = o), o !== void 0 && (e = Ft(t, o._$AS(t, e.values), o, i)), e;
}
class Bh {
  constructor(e, n) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = n;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: n }, parts: i } = this._$AD, o = ((e == null ? void 0 : e.creationScope) ?? xt).importNode(n, !0);
    wt.currentNode = o;
    let s = wt.nextNode(), r = 0, l = 0, a = i[0];
    for (; a !== void 0; ) {
      if (r === a.index) {
        let c;
        a.type === 2 ? c = new ao(s, s.nextSibling, this, e) : a.type === 1 ? c = new a.ctor(s, a.name, a.strings, this, e) : a.type === 6 && (c = new jh(s, this, e)), this._$AV.push(c), a = i[++l];
      }
      r !== (a == null ? void 0 : a.index) && (s = wt.nextNode(), r++);
    }
    return wt.currentNode = xt, o;
  }
  p(e) {
    let n = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, n), n += i.strings.length - 2) : i._$AI(e[n])), n++;
  }
}
let ao = class Bc {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, n, i, o) {
    this.type = 2, this._$AH = $, this._$AN = void 0, this._$AA = e, this._$AB = n, this._$AM = i, this.options = o, this._$Cv = (o == null ? void 0 : o.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const n = this._$AM;
    return n !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = n.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, n = this) {
    e = Ft(this, e, n), Cn(e) ? e === $ || e == null || e === "" ? (this._$AH !== $ && this._$AR(), this._$AH = $) : e !== this._$AH && e !== ye && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : zh(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== $ && Cn(this._$AH) ? this._$AA.nextSibling.data = e : this.T(xt.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var s;
    const { values: n, _$litType$: i } = e, o = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = In.createElement(Rc(i.h, i.h[0]), this.options)), i);
    if (((s = this._$AH) == null ? void 0 : s._$AD) === o) this._$AH.p(n);
    else {
      const r = new Bh(o, this), l = r.u(this.options);
      r.p(n), this.T(l), this._$AH = r;
    }
  }
  _$AC(e) {
    let n = kl.get(e.strings);
    return n === void 0 && kl.set(e.strings, n = new In(e)), n;
  }
  k(e) {
    nr(this._$AH) || (this._$AH = [], this._$AR());
    const n = this._$AH;
    let i, o = 0;
    for (const s of e) o === n.length ? n.push(i = new Bc(this.O(Ln()), this.O(Ln()), this, this.options)) : i = n[o], i._$AI(s), o++;
    o < n.length && (this._$AR(i && i._$AB.nextSibling, o), n.length = o);
  }
  _$AR(e = this._$AA.nextSibling, n) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, n); e !== this._$AB; ) {
      const o = gl(e).nextSibling;
      gl(e).remove(), e = o;
    }
  }
  setConnected(e) {
    var n;
    this._$AM === void 0 && (this._$Cv = e, (n = this._$AP) == null || n.call(this, e));
  }
};
class co {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, n, i, o, s) {
    this.type = 1, this._$AH = $, this._$AN = void 0, this.element = e, this.name = n, this._$AM = o, this.options = s, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = $;
  }
  _$AI(e, n = this, i, o) {
    const s = this.strings;
    let r = !1;
    if (s === void 0) e = Ft(this, e, n, 0), r = !Cn(e) || e !== this._$AH && e !== ye, r && (this._$AH = e);
    else {
      const l = e;
      let a, c;
      for (e = s[0], a = 0; a < s.length - 1; a++) c = Ft(this, l[i + a], n, a), c === ye && (c = this._$AH[a]), r || (r = !Cn(c) || c !== this._$AH[a]), c === $ ? e = $ : e !== $ && (e += (c ?? "") + s[a + 1]), this._$AH[a] = c;
    }
    r && !o && this.j(e);
  }
  j(e) {
    e === $ ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Fh extends co {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === $ ? void 0 : e;
  }
}
class Uh extends co {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== $);
  }
}
let Wh = class extends co {
  constructor(e, n, i, o, s) {
    super(e, n, i, o, s), this.type = 5;
  }
  _$AI(e, n = this) {
    if ((e = Ft(this, e, n, 0) ?? $) === ye) return;
    const i = this._$AH, o = e === $ && i !== $ || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, s = e !== $ && (i === $ || o);
    o && this.element.removeEventListener(this.name, this, i), s && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var n;
    typeof this._$AH == "function" ? this._$AH.call(((n = this.options) == null ? void 0 : n.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
};
class jh {
  constructor(e, n, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = n, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    Ft(this, e);
  }
}
const qh = { I: ao }, zo = mn.litHtmlPolyfillSupport;
zo == null || zo(In, ao), (mn.litHtmlVersions ?? (mn.litHtmlVersions = [])).push("3.3.3");
const Zh = (t, e, n) => {
  const i = (n == null ? void 0 : n.renderBefore) ?? e;
  let o = i._$litPart$;
  if (o === void 0) {
    const s = (n == null ? void 0 : n.renderBefore) ?? null;
    i._$litPart$ = o = new ao(e.insertBefore(Ln(), s), s, void 0, n ?? {});
  }
  return o._$AI(t), o;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const $t = globalThis;
let zt = class extends Nt {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var n;
    const e = super.createRenderRoot();
    return (n = this.renderOptions).renderBefore ?? (n.renderBefore = e.firstChild), e;
  }
  update(e) {
    const n = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Zh(n, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return ye;
  }
};
var Oc;
zt._$litElement$ = !0, zt.finalized = !0, (Oc = $t.litElementHydrateSupport) == null || Oc.call($t, { LitElement: zt });
const Ro = $t.litElementPolyfillSupport;
Ro == null || Ro({ LitElement: zt });
($t.litElementVersions ?? ($t.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Gh = { attribute: !0, type: String, converter: Ci, reflect: !1, hasChanged: tr }, Kh = (t = Gh, e, n) => {
  const { kind: i, metadata: o } = n;
  let s = globalThis.litPropertyMetadata.get(o);
  if (s === void 0 && globalThis.litPropertyMetadata.set(o, s = /* @__PURE__ */ new Map()), i === "setter" && ((t = Object.create(t)).wrapped = !0), s.set(n.name, t), i === "accessor") {
    const { name: r } = n;
    return { set(l) {
      const a = e.get.call(this);
      e.set.call(this, l), this.requestUpdate(r, a, t, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(r, void 0, t, l), l;
    } };
  }
  if (i === "setter") {
    const { name: r } = n;
    return function(l) {
      const a = this[r];
      e.call(this, l), this.requestUpdate(r, a, t, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function Xe(t) {
  return (e, n) => typeof n == "object" ? Kh(t, e, n) : ((i, o, s) => {
    const r = o.hasOwnProperty(s);
    return o.constructor.createProperty(s, i), r ? Object.getOwnPropertyDescriptor(o, s) : void 0;
  })(t, e, n);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function X(t) {
  return Xe({ ...t, state: !0, attribute: !1 });
}
function oe() {
  const t = new Uint8Array(6);
  return crypto.getRandomValues(t), Array.from(t, (e) => e.toString(16).padStart(2, "0")).join("");
}
function ir(t, e) {
  const n = new Set(e);
  let i = 1;
  for (; n.has(`${t} ${i}`); ) i++;
  return `${t} ${i}`;
}
const yt = { role: "power", domains: ["sensor"], deviceClasses: ["power"], units: ["W", "kW"], primary: !1 }, Xh = { role: "voltage", domains: ["sensor"], deviceClasses: ["voltage"], units: ["V", "kV", "mV"], primary: !1 }, Yh = { ...yt, role: "power_in" }, Qh = { ...yt, role: "power_out" }, Jh = { role: "sun", domains: ["sun"], primary: !0 }, ef = ["on", "off", "auto"], or = (t) => ef.includes(t), Bo = (t) => ({
  role: t,
  domains: ["event", "sensor"],
  plainDomains: ["sensor"],
  categories: ["diagnostic"],
  primary: !0
}), tf = {
  ceiling_light: [{ role: "control", domains: ["light", "switch"], primary: !0 }],
  wall_light: [{ role: "control", domains: ["light", "switch"], primary: !0 }],
  motion_sensor: [{ role: "motion", domains: ["binary_sensor"], deviceClasses: ["occupancy", "motion", "presence"], primary: !0 }],
  illuminance_sensor: [
    { role: "illuminance", domains: ["sensor"], deviceClasses: ["illuminance"], units: ["lx"], primary: !0 },
    // Fallback while the lux reading is unusable; one of illuminance / sun is enough (see PRIMARY_MODE).
    Jh
  ],
  climate_sensor: [
    { role: "temperature", domains: ["sensor"], deviceClasses: ["temperature"], units: ["°C", "°F"], primary: !0 },
    { role: "humidity", domains: ["sensor"], deviceClasses: ["humidity"], units: ["%"], primary: !0 }
  ],
  wall_switch: [{ role: "state", domains: ["switch", "light", "binary_sensor"], primary: !0 }],
  valve: [{ role: "state", domains: ["valve", "switch"], primary: !0 }],
  leak_sensor: [{ role: "leak", domains: ["binary_sensor"], deviceClasses: ["moisture"], primary: !0 }],
  // Active roles depend on the flags: see activeRoleSpecs.
  smart_button: [Bo("on"), Bo("off"), Bo("auto")],
  socket: [{ role: "control", domains: ["switch"], primary: !0 }, yt],
  // Fixed by the device (virtual.<id>, see virtualEntity); never chosen, so the Binding step shows no field for it.
  virtual_switch: [{ role: "control", domains: ["virtual"], primary: !0 }],
  // Announcements: the integration binds a speaker strictly to a player and an optional voice (needed to say text); a phone binds
  // no entity (its notify service is a prop).
  speaker: [{ role: "player", domains: ["media_player"], primary: !0 }, { role: "voice", domains: ["tts"], primary: !1 }],
  phone: [],
  exhaust_fan: [{ role: "control", domains: ["switch", "fan"], primary: !0 }],
  // Every role optional (a dummy has none); active roles depend on the inverter flag: see activeRoleSpecs.
  equipment: [{ role: "control", domains: ["switch"], primary: !1 }, yt, Xh, Yh, Qh]
}, sr = (t) => {
  let e = 0;
  for (const n of t) n !== "bound" && e++;
  return e;
}, nf = { climate_sensor: "any", illuminance_sensor: "any" };
function Ie(t) {
  const e = t.props, n = tf[e.kind];
  if (e.kind === "smart_button")
    return n.filter(({ role: i }) => i === "off" ? e.separateOff : i === "auto" ? e.autoEnabled : !0);
  if (e.kind === "equipment") {
    const i = !!e.inverter;
    return n.filter(({ role: o }) => o === "power" ? !i : o === "power_in" || o === "power_out" ? i : !0);
  }
  return n;
}
function Fc(t) {
  return new Set(Ie(t).map((e) => e.role));
}
function uo(t, e, n, i) {
  var l;
  const o = t.devices.find((a) => a.id === e);
  if (!o || !Fc(o).has(n) || o.props.kind === "virtual_switch") return t;
  const s = (l = o.bindings) == null ? void 0 : l[n];
  if (i === null || i === "") {
    if (s === void 0) return t;
    const a = { ...o.bindings };
    delete a[n];
    const c = { ...o, bindings: a };
    if (Object.keys(a).length === 0 && delete c.bindings, n === "control" && o.props.kind === "equipment" && o.props.controllable) {
      const { controllable: f, ...h } = o.props;
      c.props = h;
    }
    return { ...t, devices: t.devices.map((f) => f === o ? c : f) };
  }
  if (s === i) return t;
  const r = { ...o, bindings: { ...o.bindings, [n]: i } };
  return { ...t, devices: t.devices.map((a) => a === o ? r : a) };
}
function of(t, e) {
  if (t.props.kind === "phone") return t.props.notify ? "bound" : "unbound";
  if (t.props.kind === "virtual_switch") return "bound";
  const n = t.bindings ?? {}, i = Object.values(n).filter((l) => !!l), o = Ie(t).filter((l) => l.primary);
  if (i.length === 0) return o.length === 0 ? "bound" : "unbound";
  if (i.some((l) => e(l) === "missing")) return "missing";
  const s = o.filter((l) => !!n[l.role]);
  return (nf[t.props.kind] === "any" ? s.length > 0 : s.length === o.length) ? "bound" : "partial";
}
function sf(t) {
  const e = Ie(t);
  return { filled: e.filter((n) => {
    var i;
    return !!((i = t.bindings) != null && i[n.role]);
  }).length, total: e.length };
}
const rf = (t) => t.slot === 0 ? t.event : `${t.slot}_${t.event}`;
function ys(t, e) {
  var o;
  const n = (o = t.bindings) == null ? void 0 : o[e];
  if (!n) return null;
  const i = t.props;
  return i.kind !== "smart_button" || !or(e) ? n : `${n}|${rf(i[e])}`;
}
function lf(t, e, n) {
  const i = ys(e, n);
  return i === null ? [] : t.devices.filter((o) => o.id !== e.id && Ie(o).some((s) => ys(o, s.role) === i));
}
function af(t) {
  const e = /* @__PURE__ */ new Set(), n = [];
  for (const { role: i } of Ie(t)) {
    const o = or(i) ? ys(t, i) : null;
    o !== null && (e.has(o) ? n.push(i) : e.add(o));
  }
  return n;
}
function ho(t) {
  if (!t.bindings) return t;
  const e = Fc(t), n = Object.entries(t.bindings).filter(([o, s]) => e.has(o) && !!s);
  if (n.length > 0 && n.length === Object.keys(t.bindings).length) return t;
  const i = { ...t };
  return n.length ? i.bindings = Object.fromEntries(n) : delete i.bindings, i;
}
const Uc = (t) => t === "wall_switch" || t === "smart_button", fo = (t) => t === "wall_switch" || t === "smart_button" || t === "valve", Dn = (t) => t === "wall" ? "wall" : "free", cf = [100, 125, 150], rr = "mdi:cube-outline", xl = ["single", "double", "hold"], uf = ["say", "play", "notify"], ke = (t) => uf.includes(t), Ke = (t) => "button" in t, Se = (t) => "event" in t, df = {
  bearing: 400
}, vi = {
  opening: 900,
  door: 900,
  window: 1200,
  gate: 3e3,
  wicket: 1e3
};
function Wc(t = oe(), e = "Level 1") {
  return { id: t, name: e, kind: "floor", order: 0, nodes: [], walls: [], openings: [], zones: [], devices: [] };
}
function Ml(t) {
  return {
    id: oe(),
    name: t,
    schemaVersion: 2,
    revision: 0,
    levels: [Wc()]
  };
}
const lr = {
  ceiling_light: ["free"],
  wall_light: ["wall", "free"],
  motion_sensor: ["free", "wall"],
  illuminance_sensor: ["free", "wall"],
  wall_switch: ["wall"],
  valve: ["wall", "free"],
  leak_sensor: ["free", "wall"],
  smart_button: ["wall", "free"],
  socket: ["wall"],
  virtual_switch: ["free", "wall"],
  speaker: ["free", "wall"],
  // A phone is never on the plan: it is added under Not on the plan.
  phone: [],
  equipment: ["free", "wall"],
  climate_sensor: ["free", "wall"],
  exhaust_fan: ["wall"]
}, Ut = 90, jc = /* @__PURE__ */ new Set(["wall_light", "motion_sensor", "illuminance_sensor"]);
function ut(t, e) {
  switch (t) {
    case "ceiling_light":
      return { kind: t, shape: "round", diameter: 300, length: 1200, width: 100, poolRadius: null };
    case "wall_light":
      return { kind: t, coneAngle: 90, coneRange: 2e3 };
    case "motion_sensor":
      return { kind: t, zoneAngle: e === "free" ? 360 : 110, zoneRange: 5e3 };
    case "exhaust_fan":
      return { kind: t, diameter: 100 };
    case "equipment":
      return { kind: t, shape: "rect", width: 600, depth: 600, diameter: 600, icon: rr, label: "" };
    case "wall_switch":
    case "valve":
      return { kind: t, autoByDoubleToggle: !1, windowSec: 3 };
    case "smart_button":
      return {
        kind: t,
        separateOff: !1,
        autoEnabled: !1,
        on: { slot: 0, event: "single" },
        off: { slot: 0, event: "hold" },
        auto: { slot: 0, event: "double" }
      };
    default:
      return { kind: t };
  }
}
const En = (t) => `virtual.${t}`;
function hf(t) {
  if (t.props.kind !== "virtual_switch") return t;
  const e = t.bindings;
  return e && Object.keys(e).length === 1 && e.control === En(t.id) ? t : { ...t, bindings: { control: En(t.id) } };
}
const ff = {
  boiler: "mdi:water-boiler",
  pc: "mdi:desktop-tower",
  automation: "mdi:server",
  other: rr
};
function pf(t) {
  const e = t.props;
  if (e.kind !== "equipment" || !("symbol" in e) && typeof e.icon == "string") return t;
  const { symbol: n, ...i } = e, o = typeof e.icon == "string" ? e.icon : ff[String(n)] ?? rr;
  return { ...t, props: { ...i, icon: o } };
}
function mf(t) {
  var i;
  if (t.props.kind !== "switch") return t;
  const e = (i = t.bindings) == null ? void 0 : i.action, n = Dn(t.placement.mode);
  return e ? { ...t, props: ut("smart_button", n), bindings: { on: e } } : { ...t, props: ut("wall_switch", n) };
}
const qc = (t, e, n) => typeof t == "number" && Number.isInteger(t) && t >= e && t <= n;
function gf(t, e) {
  const n = t !== null && typeof t == "object" ? t : {}, i = qc(n.slot, 0, 9) ? n.slot : e.slot, o = typeof n.event == "string" && n.event ? n.event : e.event;
  return i === n.slot && o === n.event ? t : { slot: i, event: o };
}
function bf(t) {
  const e = t.props.kind;
  if (!fo(e)) return t;
  const n = t.props;
  let i = null;
  for (const [o, s] of Object.entries(ut(e, Dn(t.placement.mode)))) {
    const r = n[o], l = o === "on" || o === "off" || o === "auto" ? gf(r, s) : o === "windowSec" ? qc(r, 1, 10) ? r : s : typeof r == typeof s ? r : s;
    l !== r && ((i ?? (i = { ...n }))[o] = l);
  }
  return i ? { ...t, props: i } : t;
}
function wf(t) {
  if (t.props.kind !== "climate_sensor" || !("zoneIds" in t.props)) return t;
  const { zoneIds: e, ...n } = t.props;
  return { ...t, props: n };
}
function vf(t) {
  if (!fo(t.props.kind) || !("defaultOutput" in t.props)) return t;
  const { defaultOutput: e, ...n } = t.props;
  return { ...t, props: n };
}
function $f(t) {
  if (!t.devices) return { ...t, devices: [] };
  const e = t.devices.map((n) => hf(ho(wf(vf(bf(mf(pf(n))))))));
  return e.some((n, i) => n !== t.devices[i]) ? { ...t, devices: e } : t;
}
function B(t, e) {
  return { x: t.x + e.x, y: t.y + e.y };
}
function O(t, e) {
  return { x: t.x - e.x, y: t.y - e.y };
}
function P(t, e) {
  return { x: t.x * e, y: t.y * e };
}
function q(t, e) {
  return t.x * e.x + t.y * e.y;
}
function pe(t, e) {
  return t.x * e.y - t.y * e.x;
}
function Zc(t) {
  return Math.hypot(t.x, t.y);
}
function z(t, e) {
  return Zc(O(e, t));
}
function po(t) {
  const e = Zc(t);
  return e === 0 ? { x: 0, y: 0 } : P(t, 1 / e);
}
function se(t) {
  return { x: t.y, y: -t.x };
}
function Gc(t, e, n) {
  return { x: t.x + (e.x - t.x) * n, y: t.y + (e.y - t.y) * n };
}
function Re(t, e, n, i) {
  const o = pe(e, i);
  if (Math.abs(o) < 1e-9) return null;
  const s = pe(O(n, t), i) / o;
  return B(t, P(e, s));
}
function mo(t, e, n) {
  const i = O(n, e), o = q(i, i);
  return o === 0 ? 0 : q(O(t, e), i) / o;
}
function be(t, e, n) {
  const i = O(n, e), o = q(i, i), s = o === 0 ? 0 : Math.max(0, Math.min(1, q(O(t, e), i) / o));
  return z(t, B(e, P(i, s)));
}
function Le(t, e) {
  let n = !1;
  for (let i = 0, o = e.length - 1; i < e.length; o = i++) {
    const s = e[i], r = e[o];
    s.y > t.y != r.y > t.y && t.x < (r.x - s.x) * (t.y - s.y) / (r.y - s.y) + s.x && (n = !n);
  }
  return n;
}
function Ce(t) {
  let e = 0;
  for (let n = 0; n < t.length; n++) {
    const i = t[n], o = t[(n + 1) % t.length];
    e += i.x * o.y - o.x * i.y;
  }
  return e / 2;
}
let dt = class {
  constructor(e, n) {
    this.next = null, this.key = e, this.data = n, this.left = null, this.right = null;
  }
};
function yf(t, e) {
  return t > e ? 1 : t < e ? -1 : 0;
}
function it(t, e, n) {
  const i = new dt(null, null);
  let o = i, s = i;
  for (; ; ) {
    const r = n(t, e.key);
    if (r < 0) {
      if (e.left === null) break;
      if (n(t, e.left.key) < 0) {
        const l = e.left;
        if (e.left = l.right, l.right = e, e = l, e.left === null) break;
      }
      s.left = e, s = e, e = e.left;
    } else if (r > 0) {
      if (e.right === null) break;
      if (n(t, e.right.key) > 0) {
        const l = e.right;
        if (e.right = l.left, l.left = e, e = l, e.right === null) break;
      }
      o.right = e, o = e, e = e.right;
    } else break;
  }
  return o.right = e.left, s.left = e.right, e.left = i.right, e.right = i.left, e;
}
function Fo(t, e, n, i) {
  const o = new dt(t, e);
  if (n === null)
    return o.left = o.right = null, o;
  n = it(t, n, i);
  const s = i(t, n.key);
  return s < 0 ? (o.left = n.left, o.right = n, n.left = null) : s >= 0 && (o.right = n.right, o.left = n, n.right = null), o;
}
function _l(t, e, n) {
  let i = null, o = null;
  if (e) {
    e = it(t, e, n);
    const s = n(e.key, t);
    s === 0 ? (i = e.left, o = e.right) : s < 0 ? (o = e.right, e.right = null, i = e) : (i = e.left, e.left = null, o = e);
  }
  return { left: i, right: o };
}
function kf(t, e, n) {
  return e === null ? t : (t === null || (e = it(t.key, e, n), e.left = t), e);
}
function ks(t, e, n, i, o) {
  if (t) {
    i(`${e}${n ? "└── " : "├── "}${o(t)}
`);
    const s = e + (n ? "    " : "│   ");
    t.left && ks(t.left, s, !1, i, o), t.right && ks(t.right, s, !0, i, o);
  }
}
class ar {
  constructor(e = yf) {
    this._root = null, this._size = 0, this._comparator = e;
  }
  /**
   * Inserts a key, allows duplicates
   */
  insert(e, n) {
    return this._size++, this._root = Fo(e, n, this._root, this._comparator);
  }
  /**
   * Adds a key, if it is not present in the tree
   */
  add(e, n) {
    const i = new dt(e, n);
    this._root === null && (i.left = i.right = null, this._size++, this._root = i);
    const o = this._comparator, s = it(e, this._root, o), r = o(e, s.key);
    return r === 0 ? this._root = s : (r < 0 ? (i.left = s.left, i.right = s, s.left = null) : r > 0 && (i.right = s.right, i.left = s, s.right = null), this._size++, this._root = i), this._root;
  }
  /**
   * @param  {Key} key
   * @return {Node|null}
   */
  remove(e) {
    this._root = this._remove(e, this._root, this._comparator);
  }
  /**
   * Deletes i from the tree if it's there
   */
  _remove(e, n, i) {
    let o;
    return n === null ? null : (n = it(e, n, i), i(e, n.key) === 0 ? (n.left === null ? o = n.right : (o = it(e, n.left, i), o.right = n.right), this._size--, o) : n);
  }
  /**
   * Removes and returns the node with smallest key
   */
  pop() {
    let e = this._root;
    if (e) {
      for (; e.left; ) e = e.left;
      return this._root = it(e.key, this._root, this._comparator), this._root = this._remove(e.key, this._root, this._comparator), { key: e.key, data: e.data };
    }
    return null;
  }
  /**
   * Find without splaying
   */
  findStatic(e) {
    let n = this._root;
    const i = this._comparator;
    for (; n; ) {
      const o = i(e, n.key);
      if (o === 0) return n;
      o < 0 ? n = n.left : n = n.right;
    }
    return null;
  }
  find(e) {
    return this._root && (this._root = it(e, this._root, this._comparator), this._comparator(e, this._root.key) !== 0) ? null : this._root;
  }
  contains(e) {
    let n = this._root;
    const i = this._comparator;
    for (; n; ) {
      const o = i(e, n.key);
      if (o === 0) return !0;
      o < 0 ? n = n.left : n = n.right;
    }
    return !1;
  }
  forEach(e, n) {
    let i = this._root;
    const o = [];
    let s = !1;
    for (; !s; )
      i !== null ? (o.push(i), i = i.left) : o.length !== 0 ? (i = o.pop(), e.call(n, i), i = i.right) : s = !0;
    return this;
  }
  /**
   * Walk key range from `low` to `high`. Stops if `fn` returns a value.
   */
  range(e, n, i, o) {
    const s = [], r = this._comparator;
    let l = this._root, a;
    for (; s.length !== 0 || l; )
      if (l)
        s.push(l), l = l.left;
      else {
        if (l = s.pop(), a = r(l.key, n), a > 0)
          break;
        if (r(l.key, e) >= 0 && i.call(o, l))
          return this;
        l = l.right;
      }
    return this;
  }
  /**
   * Returns array of keys
   */
  keys() {
    const e = [];
    return this.forEach(({ key: n }) => {
      e.push(n);
    }), e;
  }
  /**
   * Returns array of all the data in the nodes
   */
  values() {
    const e = [];
    return this.forEach(({ data: n }) => {
      e.push(n);
    }), e;
  }
  min() {
    return this._root ? this.minNode(this._root).key : null;
  }
  max() {
    return this._root ? this.maxNode(this._root).key : null;
  }
  minNode(e = this._root) {
    if (e) for (; e.left; ) e = e.left;
    return e;
  }
  maxNode(e = this._root) {
    if (e) for (; e.right; ) e = e.right;
    return e;
  }
  /**
   * Returns node at given index
   */
  at(e) {
    let n = this._root, i = !1, o = 0;
    const s = [];
    for (; !i; )
      if (n)
        s.push(n), n = n.left;
      else if (s.length > 0) {
        if (n = s.pop(), o === e) return n;
        o++, n = n.right;
      } else i = !0;
    return null;
  }
  next(e) {
    let n = this._root, i = null;
    if (e.right) {
      for (i = e.right; i.left; ) i = i.left;
      return i;
    }
    const o = this._comparator;
    for (; n; ) {
      const s = o(e.key, n.key);
      if (s === 0) break;
      s < 0 ? (i = n, n = n.left) : n = n.right;
    }
    return i;
  }
  prev(e) {
    let n = this._root, i = null;
    if (e.left !== null) {
      for (i = e.left; i.right; ) i = i.right;
      return i;
    }
    const o = this._comparator;
    for (; n; ) {
      const s = o(e.key, n.key);
      if (s === 0) break;
      s < 0 ? n = n.left : (i = n, n = n.right);
    }
    return i;
  }
  clear() {
    return this._root = null, this._size = 0, this;
  }
  toList() {
    return Mf(this._root);
  }
  /**
   * Bulk-load items. Both array have to be same size
   */
  load(e, n = [], i = !1) {
    let o = e.length;
    const s = this._comparator;
    if (i && _s(e, n, 0, o - 1, s), this._root === null)
      this._root = xs(e, n, 0, o), this._size = o;
    else {
      const r = _f(
        this.toList(),
        xf(e, n),
        s
      );
      o = this._size + o, this._root = Ms({ head: r }, 0, o);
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
  toString(e = (n) => String(n.key)) {
    const n = [];
    return ks(this._root, "", !0, (i) => n.push(i), e), n.join("");
  }
  update(e, n, i) {
    const o = this._comparator;
    let { left: s, right: r } = _l(e, this._root, o);
    o(e, n) < 0 ? r = Fo(n, i, r, o) : s = Fo(n, i, s, o), this._root = kf(s, r, o);
  }
  split(e) {
    return _l(e, this._root, this._comparator);
  }
  *[Symbol.iterator]() {
    let e = this._root;
    const n = [];
    let i = !1;
    for (; !i; )
      e !== null ? (n.push(e), e = e.left) : n.length !== 0 ? (e = n.pop(), yield e, e = e.right) : i = !0;
  }
}
function xs(t, e, n, i) {
  const o = i - n;
  if (o > 0) {
    const s = n + Math.floor(o / 2), r = t[s], l = e[s], a = new dt(r, l);
    return a.left = xs(t, e, n, s), a.right = xs(t, e, s + 1, i), a;
  }
  return null;
}
function xf(t, e) {
  const n = new dt(null, null);
  let i = n;
  for (let o = 0; o < t.length; o++)
    i = i.next = new dt(t[o], e[o]);
  return i.next = null, n.next;
}
function Mf(t) {
  let e = t;
  const n = [];
  let i = !1;
  const o = new dt(null, null);
  let s = o;
  for (; !i; )
    e ? (n.push(e), e = e.left) : n.length > 0 ? (e = s = s.next = n.pop(), e = e.right) : i = !0;
  return s.next = null, o.next;
}
function Ms(t, e, n) {
  const i = n - e;
  if (i > 0) {
    const o = e + Math.floor(i / 2), s = Ms(t, e, o), r = t.head;
    return r.left = s, t.head = t.head.next, r.right = Ms(t, o + 1, n), r;
  }
  return null;
}
function _f(t, e, n) {
  const i = new dt(null, null);
  let o = i, s = t, r = e;
  for (; s !== null && r !== null; )
    n(s.key, r.key) < 0 ? (o.next = s, s = s.next) : (o.next = r, r = r.next), o = o.next;
  return s !== null ? o.next = s : r !== null && (o.next = r), i.next;
}
function _s(t, e, n, i, o) {
  if (n >= i) return;
  const s = t[n + i >> 1];
  let r = n - 1, l = i + 1;
  for (; ; ) {
    do
      r++;
    while (o(t[r], s) < 0);
    do
      l--;
    while (o(t[l], s) > 0);
    if (r >= l) break;
    let a = t[r];
    t[r] = t[l], t[l] = a, a = e[r], e[r] = e[l], e[l] = a;
  }
  _s(t, e, n, l, o), _s(t, e, l + 1, i, o);
}
const Ze = 11102230246251565e-32, ue = 134217729, Af = (3 + 8 * Ze) * Ze;
function Uo(t, e, n, i, o) {
  let s, r, l, a, c = e[0], f = i[0], h = 0, u = 0;
  f > c == f > -c ? (s = c, c = e[++h]) : (s = f, f = i[++u]);
  let p = 0;
  if (h < t && u < n)
    for (f > c == f > -c ? (r = c + s, l = s - (r - c), c = e[++h]) : (r = f + s, l = s - (r - f), f = i[++u]), s = r, l !== 0 && (o[p++] = l); h < t && u < n; )
      f > c == f > -c ? (r = s + c, a = r - s, l = s - (r - a) + (c - a), c = e[++h]) : (r = s + f, a = r - s, l = s - (r - a) + (f - a), f = i[++u]), s = r, l !== 0 && (o[p++] = l);
  for (; h < t; )
    r = s + c, a = r - s, l = s - (r - a) + (c - a), c = e[++h], s = r, l !== 0 && (o[p++] = l);
  for (; u < n; )
    r = s + f, a = r - s, l = s - (r - a) + (f - a), f = i[++u], s = r, l !== 0 && (o[p++] = l);
  return (s !== 0 || p === 0) && (o[p++] = s), p;
}
function Sf(t, e) {
  let n = e[0];
  for (let i = 1; i < t; i++) n += e[i];
  return n;
}
function L(t) {
  return new Float64Array(t);
}
const Lf = (3 + 16 * Ze) * Ze, Cf = (2 + 12 * Ze) * Ze, If = (9 + 64 * Ze) * Ze * Ze, Ot = L(4), Al = L(8), Sl = L(12), Ll = L(16), he = L(4);
function Df(t, e, n, i, o, s, r) {
  let l, a, c, f, h, u, p, m, v, w, b, y, k, M, x, S, C, A;
  const T = t - o, U = n - o, I = e - s, E = i - s;
  M = T * E, u = ue * T, p = u - (u - T), m = T - p, u = ue * E, v = u - (u - E), w = E - v, x = m * w - (M - p * v - m * v - p * w), S = I * U, u = ue * I, p = u - (u - I), m = I - p, u = ue * U, v = u - (u - U), w = U - v, C = m * w - (S - p * v - m * v - p * w), b = x - C, h = x - b, Ot[0] = x - (b + h) + (h - C), y = M + b, h = y - M, k = M - (y - h) + (b - h), b = k - S, h = k - b, Ot[1] = k - (b + h) + (h - S), A = y + b, h = A - y, Ot[2] = y - (A - h) + (b - h), Ot[3] = A;
  let D = Sf(4, Ot), N = Cf * r;
  if (D >= N || -D >= N || (h = t - T, l = t - (T + h) + (h - o), h = n - U, c = n - (U + h) + (h - o), h = e - I, a = e - (I + h) + (h - s), h = i - E, f = i - (E + h) + (h - s), l === 0 && a === 0 && c === 0 && f === 0) || (N = If * r + Af * Math.abs(D), D += T * f + E * l - (I * c + U * a), D >= N || -D >= N)) return D;
  M = l * E, u = ue * l, p = u - (u - l), m = l - p, u = ue * E, v = u - (u - E), w = E - v, x = m * w - (M - p * v - m * v - p * w), S = a * U, u = ue * a, p = u - (u - a), m = a - p, u = ue * U, v = u - (u - U), w = U - v, C = m * w - (S - p * v - m * v - p * w), b = x - C, h = x - b, he[0] = x - (b + h) + (h - C), y = M + b, h = y - M, k = M - (y - h) + (b - h), b = k - S, h = k - b, he[1] = k - (b + h) + (h - S), A = y + b, h = A - y, he[2] = y - (A - h) + (b - h), he[3] = A;
  const V = Uo(4, Ot, 4, he, Al);
  M = T * f, u = ue * T, p = u - (u - T), m = T - p, u = ue * f, v = u - (u - f), w = f - v, x = m * w - (M - p * v - m * v - p * w), S = I * c, u = ue * I, p = u - (u - I), m = I - p, u = ue * c, v = u - (u - c), w = c - v, C = m * w - (S - p * v - m * v - p * w), b = x - C, h = x - b, he[0] = x - (b + h) + (h - C), y = M + b, h = y - M, k = M - (y - h) + (b - h), b = k - S, h = k - b, he[1] = k - (b + h) + (h - S), A = y + b, h = A - y, he[2] = y - (A - h) + (b - h), he[3] = A;
  const Z = Uo(V, Al, 4, he, Sl);
  M = l * f, u = ue * l, p = u - (u - l), m = l - p, u = ue * f, v = u - (u - f), w = f - v, x = m * w - (M - p * v - m * v - p * w), S = a * c, u = ue * a, p = u - (u - a), m = a - p, u = ue * c, v = u - (u - c), w = c - v, C = m * w - (S - p * v - m * v - p * w), b = x - C, h = x - b, he[0] = x - (b + h) + (h - C), y = M + b, h = y - M, k = M - (y - h) + (b - h), b = k - S, h = k - b, he[1] = k - (b + h) + (h - S), A = y + b, h = A - y, he[2] = y - (A - h) + (b - h), he[3] = A;
  const H = Uo(Z, Sl, 4, he, Ll);
  return Ll[H - 1];
}
function Ef(t, e, n, i, o, s) {
  const r = (e - s) * (n - o), l = (t - o) * (i - s), a = r - l, c = Math.abs(r + l);
  return Math.abs(a) >= Lf * c ? a : -Df(t, e, n, i, o, s, c);
}
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(8);
L(8);
L(8);
L(4);
L(8);
L(8);
L(16);
L(12);
L(192);
L(192);
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(8);
L(8);
L(8);
L(8);
L(8);
L(8);
L(8);
L(8);
L(8);
L(4);
L(4);
L(4);
L(8);
L(16);
L(16);
L(16);
L(32);
L(32);
L(48);
L(64);
L(1152);
L(1152);
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(4);
L(24);
L(24);
L(24);
L(24);
L(24);
L(24);
L(24);
L(24);
L(24);
L(24);
L(1152);
L(1152);
L(1152);
L(1152);
L(1152);
L(2304);
L(2304);
L(3456);
L(5760);
L(8);
L(8);
L(8);
L(16);
L(24);
L(48);
L(48);
L(96);
L(192);
L(384);
L(384);
L(384);
L(768);
L(96);
L(96);
L(96);
L(1152);
const tn = (t, e) => t.ll.x <= e.x && e.x <= t.ur.x && t.ll.y <= e.y && e.y <= t.ur.y, As = (t, e) => {
  if (e.ur.x < t.ll.x || t.ur.x < e.ll.x || e.ur.y < t.ll.y || t.ur.y < e.ll.y) return null;
  const n = t.ll.x < e.ll.x ? e.ll.x : t.ll.x, i = t.ur.x < e.ur.x ? t.ur.x : e.ur.x, o = t.ll.y < e.ll.y ? e.ll.y : t.ll.y, s = t.ur.y < e.ur.y ? t.ur.y : e.ur.y;
  return {
    ll: {
      x: n,
      y: o
    },
    ur: {
      x: i,
      y: s
    }
  };
};
let ot = Number.EPSILON;
ot === void 0 && (ot = Math.pow(2, -52));
const Of = ot * ot, Cl = (t, e) => {
  if (-ot < t && t < ot && -ot < e && e < ot)
    return 0;
  const n = t - e;
  return n * n < Of * t * e ? 0 : t < e ? -1 : 1;
};
class Nf {
  constructor() {
    this.reset();
  }
  reset() {
    this.xRounder = new Il(), this.yRounder = new Il();
  }
  round(e, n) {
    return {
      x: this.xRounder.round(e),
      y: this.yRounder.round(n)
    };
  }
}
class Il {
  constructor() {
    this.tree = new ar(), this.round(0);
  }
  // Note: this can rounds input values backwards or forwards.
  //       You might ask, why not restrict this to just rounding
  //       forwards? Wouldn't that allow left endpoints to always
  //       remain left endpoints during splitting (never change to
  //       right). No - it wouldn't, because we snap intersections
  //       to endpoints (to establish independence from the segment
  //       angle for t-intersections).
  round(e) {
    const n = this.tree.add(e), i = this.tree.prev(n);
    if (i !== null && Cl(n.key, i.key) === 0)
      return this.tree.remove(e), i.key;
    const o = this.tree.next(n);
    return o !== null && Cl(n.key, o.key) === 0 ? (this.tree.remove(e), o.key) : e;
  }
}
const On = new Nf(), $i = (t, e) => t.x * e.y - t.y * e.x, Kc = (t, e) => t.x * e.x + t.y * e.y, Dl = (t, e, n) => {
  const i = Ef(t.x, t.y, e.x, e.y, n.x, n.y);
  return i > 0 ? -1 : i < 0 ? 1 : 0;
}, Di = (t) => Math.sqrt(Kc(t, t)), Pf = (t, e, n) => {
  const i = {
    x: e.x - t.x,
    y: e.y - t.y
  }, o = {
    x: n.x - t.x,
    y: n.y - t.y
  };
  return $i(o, i) / Di(o) / Di(i);
}, Tf = (t, e, n) => {
  const i = {
    x: e.x - t.x,
    y: e.y - t.y
  }, o = {
    x: n.x - t.x,
    y: n.y - t.y
  };
  return Kc(o, i) / Di(o) / Di(i);
}, El = (t, e, n) => e.y === 0 ? null : {
  x: t.x + e.x / e.y * (n - t.y),
  y: n
}, Ol = (t, e, n) => e.x === 0 ? null : {
  x: n,
  y: t.y + e.y / e.x * (n - t.x)
}, Vf = (t, e, n, i) => {
  if (e.x === 0) return Ol(n, i, t.x);
  if (i.x === 0) return Ol(t, e, n.x);
  if (e.y === 0) return El(n, i, t.y);
  if (i.y === 0) return El(t, e, n.y);
  const o = $i(e, i);
  if (o == 0) return null;
  const s = {
    x: n.x - t.x,
    y: n.y - t.y
  }, r = $i(s, e) / o, l = $i(s, i) / o, a = t.x + l * e.x, c = n.x + r * i.x, f = t.y + l * e.y, h = n.y + r * i.y, u = (a + c) / 2, p = (f + h) / 2;
  return {
    x: u,
    y: p
  };
};
class Me {
  // for ordering sweep events in the sweep event queue
  static compare(e, n) {
    const i = Me.comparePoints(e.point, n.point);
    return i !== 0 ? i : (e.point !== n.point && e.link(n), e.isLeft !== n.isLeft ? e.isLeft ? 1 : -1 : at.compare(e.segment, n.segment));
  }
  // for ordering points in sweep line order
  static comparePoints(e, n) {
    return e.x < n.x ? -1 : e.x > n.x ? 1 : e.y < n.y ? -1 : e.y > n.y ? 1 : 0;
  }
  // Warning: 'point' input will be modified and re-used (for performance)
  constructor(e, n) {
    e.events === void 0 ? e.events = [this] : e.events.push(this), this.point = e, this.isLeft = n;
  }
  link(e) {
    if (e.point === this.point)
      throw new Error("Tried to link already linked events");
    const n = e.point.events;
    for (let i = 0, o = n.length; i < o; i++) {
      const s = n[i];
      this.point.events.push(s), s.point = this.point;
    }
    this.checkForConsuming();
  }
  /* Do a pass over our linked events and check to see if any pair
   * of segments match, and should be consumed. */
  checkForConsuming() {
    const e = this.point.events.length;
    for (let n = 0; n < e; n++) {
      const i = this.point.events[n];
      if (i.segment.consumedBy === void 0)
        for (let o = n + 1; o < e; o++) {
          const s = this.point.events[o];
          s.consumedBy === void 0 && i.otherSE.point.events === s.otherSE.point.events && i.segment.consume(s.segment);
        }
    }
  }
  getAvailableLinkedEvents() {
    const e = [];
    for (let n = 0, i = this.point.events.length; n < i; n++) {
      const o = this.point.events[n];
      o !== this && !o.segment.ringOut && o.segment.isInResult() && e.push(o);
    }
    return e;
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
  getLeftmostComparator(e) {
    const n = /* @__PURE__ */ new Map(), i = (o) => {
      const s = o.otherSE;
      n.set(o, {
        sine: Pf(this.point, e.point, s.point),
        cosine: Tf(this.point, e.point, s.point)
      });
    };
    return (o, s) => {
      n.has(o) || i(o), n.has(s) || i(s);
      const {
        sine: r,
        cosine: l
      } = n.get(o), {
        sine: a,
        cosine: c
      } = n.get(s);
      return r >= 0 && a >= 0 ? l < c ? 1 : l > c ? -1 : 0 : r < 0 && a < 0 ? l < c ? -1 : l > c ? 1 : 0 : a < r ? -1 : a > r ? 1 : 0;
    };
  }
}
let Hf = 0;
class at {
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
  static compare(e, n) {
    const i = e.leftSE.point.x, o = n.leftSE.point.x, s = e.rightSE.point.x, r = n.rightSE.point.x;
    if (r < i) return 1;
    if (s < o) return -1;
    const l = e.leftSE.point.y, a = n.leftSE.point.y, c = e.rightSE.point.y, f = n.rightSE.point.y;
    if (i < o) {
      if (a < l && a < c) return 1;
      if (a > l && a > c) return -1;
      const h = e.comparePoint(n.leftSE.point);
      if (h < 0) return 1;
      if (h > 0) return -1;
      const u = n.comparePoint(e.rightSE.point);
      return u !== 0 ? u : -1;
    }
    if (i > o) {
      if (l < a && l < f) return -1;
      if (l > a && l > f) return 1;
      const h = n.comparePoint(e.leftSE.point);
      if (h !== 0) return h;
      const u = e.comparePoint(n.rightSE.point);
      return u < 0 ? 1 : u > 0 ? -1 : 1;
    }
    if (l < a) return -1;
    if (l > a) return 1;
    if (s < r) {
      const h = n.comparePoint(e.rightSE.point);
      if (h !== 0) return h;
    }
    if (s > r) {
      const h = e.comparePoint(n.rightSE.point);
      if (h < 0) return 1;
      if (h > 0) return -1;
    }
    if (s !== r) {
      const h = c - l, u = s - i, p = f - a, m = r - o;
      if (h > u && p < m) return 1;
      if (h < u && p > m) return -1;
    }
    return s > r ? 1 : s < r || c < f ? -1 : c > f ? 1 : e.id < n.id ? -1 : e.id > n.id ? 1 : 0;
  }
  /* Warning: a reference to ringWindings input will be stored,
   *  and possibly will be later modified */
  constructor(e, n, i, o) {
    this.id = ++Hf, this.leftSE = e, e.segment = this, e.otherSE = n, this.rightSE = n, n.segment = this, n.otherSE = e, this.rings = i, this.windings = o;
  }
  static fromRing(e, n, i) {
    let o, s, r;
    const l = Me.comparePoints(e, n);
    if (l < 0)
      o = e, s = n, r = 1;
    else if (l > 0)
      o = n, s = e, r = -1;
    else throw new Error(`Tried to create degenerate segment at [${e.x}, ${e.y}]`);
    const a = new Me(o, !0), c = new Me(s, !1);
    return new at(a, c, [i], [r]);
  }
  /* When a segment is split, the rightSE is replaced with a new sweep event */
  replaceRightSE(e) {
    this.rightSE = e, this.rightSE.segment = this, this.rightSE.otherSE = this.leftSE, this.leftSE.otherSE = this.rightSE;
  }
  bbox() {
    const e = this.leftSE.point.y, n = this.rightSE.point.y;
    return {
      ll: {
        x: this.leftSE.point.x,
        y: e < n ? e : n
      },
      ur: {
        x: this.rightSE.point.x,
        y: e > n ? e : n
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
  isAnEndpoint(e) {
    return e.x === this.leftSE.point.x && e.y === this.leftSE.point.y || e.x === this.rightSE.point.x && e.y === this.rightSE.point.y;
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
  comparePoint(e) {
    if (this.isAnEndpoint(e)) return 0;
    const n = this.leftSE.point, i = this.rightSE.point, o = this.vector();
    if (n.x === i.x)
      return e.x === n.x ? 0 : e.x < n.x ? 1 : -1;
    const s = (e.y - n.y) / o.y, r = n.x + s * o.x;
    if (e.x === r) return 0;
    const l = (e.x - n.x) / o.x, a = n.y + l * o.y;
    return e.y === a ? 0 : e.y < a ? -1 : 1;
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
  getIntersection(e) {
    const n = this.bbox(), i = e.bbox(), o = As(n, i);
    if (o === null) return null;
    const s = this.leftSE.point, r = this.rightSE.point, l = e.leftSE.point, a = e.rightSE.point, c = tn(n, l) && this.comparePoint(l) === 0, f = tn(i, s) && e.comparePoint(s) === 0, h = tn(n, a) && this.comparePoint(a) === 0, u = tn(i, r) && e.comparePoint(r) === 0;
    if (f && c)
      return u && !h ? r : !u && h ? a : null;
    if (f)
      return h && s.x === a.x && s.y === a.y ? null : s;
    if (c)
      return u && r.x === l.x && r.y === l.y ? null : l;
    if (u && h) return null;
    if (u) return r;
    if (h) return a;
    const p = Vf(s, this.vector(), l, e.vector());
    return p === null || !tn(o, p) ? null : On.round(p.x, p.y);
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
  split(e) {
    const n = [], i = e.events !== void 0, o = new Me(e, !0), s = new Me(e, !1), r = this.rightSE;
    this.replaceRightSE(s), n.push(s), n.push(o);
    const l = new at(o, r, this.rings.slice(), this.windings.slice());
    return Me.comparePoints(l.leftSE.point, l.rightSE.point) > 0 && l.swapEvents(), Me.comparePoints(this.leftSE.point, this.rightSE.point) > 0 && this.swapEvents(), i && (o.checkForConsuming(), s.checkForConsuming()), n;
  }
  /* Swap which event is left and right */
  swapEvents() {
    const e = this.rightSE;
    this.rightSE = this.leftSE, this.leftSE = e, this.leftSE.isLeft = !0, this.rightSE.isLeft = !1;
    for (let n = 0, i = this.windings.length; n < i; n++)
      this.windings[n] *= -1;
  }
  /* Consume another segment. We take their rings under our wing
   * and mark them as consumed. Use for perfectly overlapping segments */
  consume(e) {
    let n = this, i = e;
    for (; n.consumedBy; ) n = n.consumedBy;
    for (; i.consumedBy; ) i = i.consumedBy;
    const o = at.compare(n, i);
    if (o !== 0) {
      if (o > 0) {
        const s = n;
        n = i, i = s;
      }
      if (n.prev === i) {
        const s = n;
        n = i, i = s;
      }
      for (let s = 0, r = i.rings.length; s < r; s++) {
        const l = i.rings[s], a = i.windings[s], c = n.rings.indexOf(l);
        c === -1 ? (n.rings.push(l), n.windings.push(a)) : n.windings[c] += a;
      }
      i.rings = null, i.windings = null, i.consumedBy = n, i.leftSE.consumedBy = n.leftSE, i.rightSE.consumedBy = n.rightSE;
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
      const e = this.prev.consumedBy || this.prev;
      this._beforeState = e.afterState();
    }
    return this._beforeState;
  }
  afterState() {
    if (this._afterState !== void 0) return this._afterState;
    const e = this.beforeState();
    this._afterState = {
      rings: e.rings.slice(0),
      windings: e.windings.slice(0),
      multiPolys: []
    };
    const n = this._afterState.rings, i = this._afterState.windings, o = this._afterState.multiPolys;
    for (let l = 0, a = this.rings.length; l < a; l++) {
      const c = this.rings[l], f = this.windings[l], h = n.indexOf(c);
      h === -1 ? (n.push(c), i.push(f)) : i[h] += f;
    }
    const s = [], r = [];
    for (let l = 0, a = n.length; l < a; l++) {
      if (i[l] === 0) continue;
      const c = n[l], f = c.poly;
      if (r.indexOf(f) === -1)
        if (c.isExterior) s.push(f);
        else {
          r.indexOf(f) === -1 && r.push(f);
          const h = s.indexOf(c.poly);
          h !== -1 && s.splice(h, 1);
        }
    }
    for (let l = 0, a = s.length; l < a; l++) {
      const c = s[l].multiPoly;
      o.indexOf(c) === -1 && o.push(c);
    }
    return this._afterState;
  }
  /* Is this segment part of the final result? */
  isInResult() {
    if (this.consumedBy) return !1;
    if (this._isInResult !== void 0) return this._isInResult;
    const e = this.beforeState().multiPolys, n = this.afterState().multiPolys;
    switch (Ee.type) {
      case "union": {
        const i = e.length === 0, o = n.length === 0;
        this._isInResult = i !== o;
        break;
      }
      case "intersection": {
        let i, o;
        e.length < n.length ? (i = e.length, o = n.length) : (i = n.length, o = e.length), this._isInResult = o === Ee.numMultiPolys && i < o;
        break;
      }
      case "xor": {
        const i = Math.abs(e.length - n.length);
        this._isInResult = i % 2 === 1;
        break;
      }
      case "difference": {
        const i = (o) => o.length === 1 && o[0].isSubject;
        this._isInResult = i(e) !== i(n);
        break;
      }
      default:
        throw new Error(`Unrecognized operation type found ${Ee.type}`);
    }
    return this._isInResult;
  }
}
class Nl {
  constructor(e, n, i) {
    if (!Array.isArray(e) || e.length === 0)
      throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
    if (this.poly = n, this.isExterior = i, this.segments = [], typeof e[0][0] != "number" || typeof e[0][1] != "number")
      throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
    const o = On.round(e[0][0], e[0][1]);
    this.bbox = {
      ll: {
        x: o.x,
        y: o.y
      },
      ur: {
        x: o.x,
        y: o.y
      }
    };
    let s = o;
    for (let r = 1, l = e.length; r < l; r++) {
      if (typeof e[r][0] != "number" || typeof e[r][1] != "number")
        throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
      let a = On.round(e[r][0], e[r][1]);
      a.x === s.x && a.y === s.y || (this.segments.push(at.fromRing(s, a, this)), a.x < this.bbox.ll.x && (this.bbox.ll.x = a.x), a.y < this.bbox.ll.y && (this.bbox.ll.y = a.y), a.x > this.bbox.ur.x && (this.bbox.ur.x = a.x), a.y > this.bbox.ur.y && (this.bbox.ur.y = a.y), s = a);
    }
    (o.x !== s.x || o.y !== s.y) && this.segments.push(at.fromRing(s, o, this));
  }
  getSweepEvents() {
    const e = [];
    for (let n = 0, i = this.segments.length; n < i; n++) {
      const o = this.segments[n];
      e.push(o.leftSE), e.push(o.rightSE);
    }
    return e;
  }
}
class zf {
  constructor(e, n) {
    if (!Array.isArray(e))
      throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
    this.exteriorRing = new Nl(e[0], this, !0), this.bbox = {
      ll: {
        x: this.exteriorRing.bbox.ll.x,
        y: this.exteriorRing.bbox.ll.y
      },
      ur: {
        x: this.exteriorRing.bbox.ur.x,
        y: this.exteriorRing.bbox.ur.y
      }
    }, this.interiorRings = [];
    for (let i = 1, o = e.length; i < o; i++) {
      const s = new Nl(e[i], this, !1);
      s.bbox.ll.x < this.bbox.ll.x && (this.bbox.ll.x = s.bbox.ll.x), s.bbox.ll.y < this.bbox.ll.y && (this.bbox.ll.y = s.bbox.ll.y), s.bbox.ur.x > this.bbox.ur.x && (this.bbox.ur.x = s.bbox.ur.x), s.bbox.ur.y > this.bbox.ur.y && (this.bbox.ur.y = s.bbox.ur.y), this.interiorRings.push(s);
    }
    this.multiPoly = n;
  }
  getSweepEvents() {
    const e = this.exteriorRing.getSweepEvents();
    for (let n = 0, i = this.interiorRings.length; n < i; n++) {
      const o = this.interiorRings[n].getSweepEvents();
      for (let s = 0, r = o.length; s < r; s++)
        e.push(o[s]);
    }
    return e;
  }
}
class Pl {
  constructor(e, n) {
    if (!Array.isArray(e))
      throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
    try {
      typeof e[0][0][0] == "number" && (e = [e]);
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
    for (let i = 0, o = e.length; i < o; i++) {
      const s = new zf(e[i], this);
      s.bbox.ll.x < this.bbox.ll.x && (this.bbox.ll.x = s.bbox.ll.x), s.bbox.ll.y < this.bbox.ll.y && (this.bbox.ll.y = s.bbox.ll.y), s.bbox.ur.x > this.bbox.ur.x && (this.bbox.ur.x = s.bbox.ur.x), s.bbox.ur.y > this.bbox.ur.y && (this.bbox.ur.y = s.bbox.ur.y), this.polys.push(s);
    }
    this.isSubject = n;
  }
  getSweepEvents() {
    const e = [];
    for (let n = 0, i = this.polys.length; n < i; n++) {
      const o = this.polys[n].getSweepEvents();
      for (let s = 0, r = o.length; s < r; s++)
        e.push(o[s]);
    }
    return e;
  }
}
class Ei {
  /* Given the segments from the sweep line pass, compute & return a series
   * of closed rings from all the segments marked to be part of the result */
  static factory(e) {
    const n = [];
    for (let i = 0, o = e.length; i < o; i++) {
      const s = e[i];
      if (!s.isInResult() || s.ringOut) continue;
      let r = null, l = s.leftSE, a = s.rightSE;
      const c = [l], f = l.point, h = [];
      for (; r = l, l = a, c.push(l), l.point !== f; )
        for (; ; ) {
          const u = l.getAvailableLinkedEvents();
          if (u.length === 0) {
            const v = c[0].point, w = c[c.length - 1].point;
            throw new Error(`Unable to complete output ring starting at [${v.x}, ${v.y}]. Last matching segment found ends at [${w.x}, ${w.y}].`);
          }
          if (u.length === 1) {
            a = u[0].otherSE;
            break;
          }
          let p = null;
          for (let v = 0, w = h.length; v < w; v++)
            if (h[v].point === l.point) {
              p = v;
              break;
            }
          if (p !== null) {
            const v = h.splice(p)[0], w = c.splice(v.index);
            w.unshift(w[0].otherSE), n.push(new Ei(w.reverse()));
            continue;
          }
          h.push({
            index: c.length,
            point: l.point
          });
          const m = l.getLeftmostComparator(r);
          a = u.sort(m)[0].otherSE;
          break;
        }
      n.push(new Ei(c));
    }
    return n;
  }
  constructor(e) {
    this.events = e;
    for (let n = 0, i = e.length; n < i; n++)
      e[n].segment.ringOut = this;
    this.poly = null;
  }
  getGeom() {
    let e = this.events[0].point;
    const n = [e];
    for (let c = 1, f = this.events.length - 1; c < f; c++) {
      const h = this.events[c].point, u = this.events[c + 1].point;
      Dl(h, e, u) !== 0 && (n.push(h), e = h);
    }
    if (n.length === 1) return null;
    const i = n[0], o = n[1];
    Dl(i, e, o) === 0 && n.shift(), n.push(n[0]);
    const s = this.isExteriorRing() ? 1 : -1, r = this.isExteriorRing() ? 0 : n.length - 1, l = this.isExteriorRing() ? n.length : -1, a = [];
    for (let c = r; c != l; c += s) a.push([n[c].x, n[c].y]);
    return a;
  }
  isExteriorRing() {
    if (this._isExteriorRing === void 0) {
      const e = this.enclosingRing();
      this._isExteriorRing = e ? !e.isExteriorRing() : !0;
    }
    return this._isExteriorRing;
  }
  enclosingRing() {
    return this._enclosingRing === void 0 && (this._enclosingRing = this._calcEnclosingRing()), this._enclosingRing;
  }
  /* Returns the ring that encloses this one, if any */
  _calcEnclosingRing() {
    let e = this.events[0];
    for (let o = 1, s = this.events.length; o < s; o++) {
      const r = this.events[o];
      Me.compare(e, r) > 0 && (e = r);
    }
    let n = e.segment.prevInResult(), i = n ? n.prevInResult() : null;
    for (; ; ) {
      if (!n) return null;
      if (!i) return n.ringOut;
      if (i.ringOut !== n.ringOut)
        return i.ringOut.enclosingRing() !== n.ringOut ? n.ringOut : n.ringOut.enclosingRing();
      n = i.prevInResult(), i = n ? n.prevInResult() : null;
    }
  }
}
class Tl {
  constructor(e) {
    this.exteriorRing = e, e.poly = this, this.interiorRings = [];
  }
  addInterior(e) {
    this.interiorRings.push(e), e.poly = this;
  }
  getGeom() {
    const e = [this.exteriorRing.getGeom()];
    if (e[0] === null) return null;
    for (let n = 0, i = this.interiorRings.length; n < i; n++) {
      const o = this.interiorRings[n].getGeom();
      o !== null && e.push(o);
    }
    return e;
  }
}
class Rf {
  constructor(e) {
    this.rings = e, this.polys = this._composePolys(e);
  }
  getGeom() {
    const e = [];
    for (let n = 0, i = this.polys.length; n < i; n++) {
      const o = this.polys[n].getGeom();
      o !== null && e.push(o);
    }
    return e;
  }
  _composePolys(e) {
    const n = [];
    for (let i = 0, o = e.length; i < o; i++) {
      const s = e[i];
      if (!s.poly)
        if (s.isExteriorRing()) n.push(new Tl(s));
        else {
          const r = s.enclosingRing();
          r.poly || n.push(new Tl(r)), r.poly.addInterior(s);
        }
    }
    return n;
  }
}
class Bf {
  constructor(e) {
    let n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : at.compare;
    this.queue = e, this.tree = new ar(n), this.segments = [];
  }
  process(e) {
    const n = e.segment, i = [];
    if (e.consumedBy)
      return e.isLeft ? this.queue.remove(e.otherSE) : this.tree.remove(n), i;
    const o = e.isLeft ? this.tree.add(n) : this.tree.find(n);
    if (!o) throw new Error(`Unable to find segment #${n.id} [${n.leftSE.point.x}, ${n.leftSE.point.y}] -> [${n.rightSE.point.x}, ${n.rightSE.point.y}] in SweepLine tree.`);
    let s = o, r = o, l, a;
    for (; l === void 0; )
      s = this.tree.prev(s), s === null ? l = null : s.key.consumedBy === void 0 && (l = s.key);
    for (; a === void 0; )
      r = this.tree.next(r), r === null ? a = null : r.key.consumedBy === void 0 && (a = r.key);
    if (e.isLeft) {
      let c = null;
      if (l) {
        const h = l.getIntersection(n);
        if (h !== null && (n.isAnEndpoint(h) || (c = h), !l.isAnEndpoint(h))) {
          const u = this._splitSafely(l, h);
          for (let p = 0, m = u.length; p < m; p++)
            i.push(u[p]);
        }
      }
      let f = null;
      if (a) {
        const h = a.getIntersection(n);
        if (h !== null && (n.isAnEndpoint(h) || (f = h), !a.isAnEndpoint(h))) {
          const u = this._splitSafely(a, h);
          for (let p = 0, m = u.length; p < m; p++)
            i.push(u[p]);
        }
      }
      if (c !== null || f !== null) {
        let h = null;
        c === null ? h = f : f === null ? h = c : h = Me.comparePoints(c, f) <= 0 ? c : f, this.queue.remove(n.rightSE), i.push(n.rightSE);
        const u = n.split(h);
        for (let p = 0, m = u.length; p < m; p++)
          i.push(u[p]);
      }
      i.length > 0 ? (this.tree.remove(n), i.push(e)) : (this.segments.push(n), n.prev = l);
    } else {
      if (l && a) {
        const c = l.getIntersection(a);
        if (c !== null) {
          if (!l.isAnEndpoint(c)) {
            const f = this._splitSafely(l, c);
            for (let h = 0, u = f.length; h < u; h++)
              i.push(f[h]);
          }
          if (!a.isAnEndpoint(c)) {
            const f = this._splitSafely(a, c);
            for (let h = 0, u = f.length; h < u; h++)
              i.push(f[h]);
          }
        }
      }
      this.tree.remove(n);
    }
    return i;
  }
  /* Safely split a segment that is currently in the datastructures
   * IE - a segment other than the one that is currently being processed. */
  _splitSafely(e, n) {
    this.tree.remove(e);
    const i = e.rightSE;
    this.queue.remove(i);
    const o = e.split(n);
    return o.push(i), e.consumedBy === void 0 && this.tree.add(e), o;
  }
}
const Vl = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE || 1e6, Ff = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS || 1e6;
class Uf {
  run(e, n, i) {
    Ee.type = e, On.reset();
    const o = [new Pl(n, !0)];
    for (let h = 0, u = i.length; h < u; h++)
      o.push(new Pl(i[h], !1));
    if (Ee.numMultiPolys = o.length, Ee.type === "difference") {
      const h = o[0];
      let u = 1;
      for (; u < o.length; )
        As(o[u].bbox, h.bbox) !== null ? u++ : o.splice(u, 1);
    }
    if (Ee.type === "intersection")
      for (let h = 0, u = o.length; h < u; h++) {
        const p = o[h];
        for (let m = h + 1, v = o.length; m < v; m++)
          if (As(p.bbox, o[m].bbox) === null) return [];
      }
    const s = new ar(Me.compare);
    for (let h = 0, u = o.length; h < u; h++) {
      const p = o[h].getSweepEvents();
      for (let m = 0, v = p.length; m < v; m++)
        if (s.insert(p[m]), s.size > Vl)
          throw new Error("Infinite loop when putting segment endpoints in a priority queue (queue size too big).");
    }
    const r = new Bf(s);
    let l = s.size, a = s.pop();
    for (; a; ) {
      const h = a.key;
      if (s.size === l) {
        const p = h.segment;
        throw new Error(`Unable to pop() ${h.isLeft ? "left" : "right"} SweepEvent [${h.point.x}, ${h.point.y}] from segment #${p.id} [${p.leftSE.point.x}, ${p.leftSE.point.y}] -> [${p.rightSE.point.x}, ${p.rightSE.point.y}] from queue.`);
      }
      if (s.size > Vl)
        throw new Error("Infinite loop when passing sweep line over endpoints (queue size too big).");
      if (r.segments.length > Ff)
        throw new Error("Infinite loop when passing sweep line over endpoints (too many sweep line segments).");
      const u = r.process(h);
      for (let p = 0, m = u.length; p < m; p++) {
        const v = u[p];
        v.consumedBy === void 0 && s.insert(v);
      }
      l = s.size, a = s.pop();
    }
    On.reset();
    const c = Ei.factory(r.segments);
    return new Rf(c).getGeom();
  }
}
const Ee = new Uf(), Wf = function(t) {
  for (var e = arguments.length, n = new Array(e > 1 ? e - 1 : 0), i = 1; i < e; i++)
    n[i - 1] = arguments[i];
  return Ee.run("union", t, n);
}, jf = function(t) {
  for (var e = arguments.length, n = new Array(e > 1 ? e - 1 : 0), i = 1; i < e; i++)
    n[i - 1] = arguments[i];
  return Ee.run("intersection", t, n);
}, qf = function(t) {
  for (var e = arguments.length, n = new Array(e > 1 ? e - 1 : 0), i = 1; i < e; i++)
    n[i - 1] = arguments[i];
  return Ee.run("xor", t, n);
}, Zf = function(t) {
  for (var e = arguments.length, n = new Array(e > 1 ? e - 1 : 0), i = 1; i < e; i++)
    n[i - 1] = arguments[i];
  return Ee.run("difference", t, n);
};
var Xc = {
  union: Wf,
  intersection: jf,
  xor: qf,
  difference: Zf
};
const Yc = 3, Gf = 1e-6, Kf = 0.01;
function go(t, e) {
  const n = t.nodes.find((i) => i.id === e);
  if (!n) throw new Error(`node not found: ${e}`);
  return n;
}
function te(t, e) {
  const n = go(t, e);
  return { x: n.x, y: n.y };
}
function Ct(t, e) {
  const n = t.walls.find((s) => s.id === e);
  if (!n) return null;
  const i = t.nodes.find((s) => s.id === n.a), o = t.nodes.find((s) => s.id === n.b);
  return !i || !o ? null : z(i, o);
}
function Qc(t, e, n, i) {
  const o = n, [s, r] = i === "left" ? [0, o] : i === "right" ? [o, 0] : [o / 2, o / 2];
  return { a: t, b: e, dir: po(O(e, t)), len: z(t, e), leftOff: s, rightOff: r };
}
function le(t, e) {
  return Qc(te(t, e.a), te(t, e.b), e.thickness, e.baseline);
}
function Ye(t, e) {
  const n = O(e, t.a);
  return { t: q(n, t.dir), side: q(n, se(t.dir)) };
}
function Hl(t, e) {
  const { f: n } = t;
  return e === "a" ? { body: t, end: e, p: n.a, u: n.dir, offL: n.leftOff, offR: n.rightOff, leftKey: "al", rightKey: "ar", far: n.b } : { body: t, end: e, p: n.b, u: P(n.dir, -1), offL: n.rightOff, offR: n.leftOff, leftKey: "br", rightKey: "bl", far: n.a };
}
const Pt = (t) => B(t.p, P(se(t.u), t.offL)), Tt = (t) => O(t.p, P(se(t.u), t.offR));
function vt(t, e, n) {
  return t !== null && z(t, e) <= n;
}
function Xf(t) {
  const e = [];
  for (const n of t.walls) {
    const i = le(t, n);
    if (i.len < 1e-9) continue;
    const o = se(i.dir);
    e.push({
      wall: n,
      f: i,
      c: {
        al: B(i.a, P(o, i.leftOff)),
        ar: O(i.a, P(o, i.rightOff)),
        bl: B(i.b, P(o, i.leftOff)),
        br: O(i.b, P(o, i.rightOff))
      }
    });
  }
  return e;
}
function Yf(t, e, n) {
  const i = e.f, o = se(i.dir), s = Math.min(n, e.wall.thickness / 2);
  for (const r of t) {
    if (r.body === e) continue;
    const a = q(O(r.far, i.a), o) >= 0 ? B(i.a, P(o, i.leftOff - s)) : O(i.a, P(o, i.rightOff - s)), c = Yc * Math.max(r.body.wall.thickness, e.wall.thickness), f = Re(Pt(r), r.u, a, i.dir), h = Re(Tt(r), r.u, a, i.dir);
    vt(f, r.p, c) && (r.body.c[r.leftKey] = f), vt(h, r.p, c) && (r.body.c[r.rightKey] = h);
  }
}
function Qf(t, e) {
  t.sort((o, s) => Math.atan2(o.u.y, o.u.x) - Math.atan2(s.u.y, s.u.x));
  const n = Yc * Math.max(...t.map((o) => o.body.wall.thickness));
  for (let o = 0; o < t.length; o++) {
    const s = t[o], r = t[(o + 1) % t.length], l = Re(Tt(s), s.u, Pt(r), r.u);
    vt(l, e, n) && (s.body.c[s.rightKey] = l, r.body.c[r.leftKey] = l);
  }
  if (t.length < 3) return;
  const i = Jf(t, e, n);
  for (const o of t) {
    if (i.has(o)) continue;
    const s = o.body.c[o.leftKey], r = o.body.c[o.rightKey], l = O(r, s), a = pe(l, O(e, s)), c = pe(l, O(o.far, s));
    a * c < 0 && Ss(o, [e]);
  }
}
function Ss(t, e) {
  t.end === "a" ? t.body.extraA = e : t.body.extraB = e;
}
function Jf(t, e, n) {
  const i = t.length;
  for (let o = 0; o < i; o++) {
    const s = t[o], r = t[(o + 1) % i];
    if (Math.abs(pe(s.u, r.u)) > 1e-9 || q(s.u, r.u) > 0) continue;
    const l = s.offR - r.offL;
    if (!(Math.abs(l) < 1e-9)) {
      if (l > 0) {
        const a = t[(o + 2) % i], c = Re(Tt(s), s.u, Pt(a), a.u), f = Re(Pt(r), r.u, Pt(a), a.u);
        if (!vt(c, e, n) || !vt(f, e, n)) continue;
        const h = r.body.c[r.rightKey];
        s.body.c[s.rightKey] = c, r.body.c[r.leftKey] = f, Ss(s, [e, h, f]);
      } else {
        const a = t[(o - 1 + i) % i], c = Re(Pt(r), r.u, Tt(a), a.u), f = Re(Tt(s), s.u, Tt(a), a.u);
        if (!vt(f, e, n) || !vt(c, e, n)) continue;
        const h = s.body.c[s.leftKey];
        s.body.c[s.rightKey] = f, r.body.c[r.leftKey] = c, Ss(r, [f, h, e]);
      }
      return /* @__PURE__ */ new Set([s, r]);
    }
  }
  return /* @__PURE__ */ new Set();
}
function bo(t, e = 0) {
  const n = Xf(t), i = new Map(n.map((o) => [o.wall.id, o]));
  for (const o of t.nodes) {
    const s = [];
    for (const l of n)
      l.wall.a === o.id && s.push(Hl(l, "a")), l.wall.b === o.id && s.push(Hl(l, "b"));
    if (s.length === 0) continue;
    const r = o.host ? i.get(o.host.wallId) : void 0;
    r ? Yf(s, r, e) : s.length >= 2 && Qf(s, { x: o.x, y: o.y });
  }
  return n;
}
function Jc(t) {
  const e = [], n = [["al", "left", "a"], ["ar", "right", "a"], ["bl", "left", "b"], ["br", "right", "b"]];
  for (const i of bo(t))
    for (const [o, s, r] of n) {
      const l = i.c[o];
      e.push({ pt: l, wallId: i.wall.id, side: s, end: r, offset: q(O(l, i.f.a), i.f.dir) });
    }
  return e;
}
function cr(t) {
  return [t.c.ar, t.c.br, ...t.extraB ?? [], t.c.bl, t.c.al, ...t.extraA ?? []];
}
function ur(t) {
  return new Map(bo(t).map((e) => [e.wall.id, cr(e)]));
}
function zl(t, e) {
  const n = [];
  for (let i = 0; i < t.length; i++) {
    const o = t[i], s = t[(i + 1) % t.length], r = e(o), l = e(s);
    r >= 0 && n.push(o), r >= 0 != l >= 0 && n.push(B(o, P(O(s, o), r / (r - l))));
  }
  return n;
}
function eu(t, e = () => !0) {
  return tu(t, bo(t), e);
}
function tu(t, e, n) {
  const i = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = cr(o), r = t.openings.filter((h) => h.wallId === o.wall.id && !h.invalid && n(h)).sort((h, u) => h.offset - u.offset), l = (h) => q(O(h, o.f.a), o.f.dir), a = [];
    let c = -1 / 0;
    for (const h of r)
      a.push([c, h.offset]), c = Math.max(c, h.offset + h.width);
    a.push([c, 1 / 0]);
    const f = [];
    for (const [h, u] of a) {
      if (u <= h) continue;
      let p = s;
      h > -1 / 0 && (p = zl(p, (m) => l(m) - h)), u < 1 / 0 && (p = zl(p, (m) => u - l(m))), p.length >= 3 && Math.abs(Ce(p)) > Gf && f.push(p);
    }
    i.set(o.wall.id, f);
  }
  return i;
}
const Ls = (t) => [t.map((e) => [e.x, e.y])];
function nu(t) {
  const e = t.map(([o, s]) => ({ x: o, y: s })), n = e[0], i = e[e.length - 1];
  return e.length > 1 && n.x === i.x && n.y === i.y && e.pop(), e;
}
function iu(t, e) {
  const n = bo(t, Kf), i = e ? [...tu(t, n, () => !0).values()].flat() : n.map(cr);
  return ou(i) ?? su(i.map(Cs));
}
const Cs = (t) => t.map((e) => ({ x: Math.round(e.x * 1e3) / 1e3, y: Math.round(e.y * 1e3) / 1e3 }));
function ou(t) {
  const e = t.map(Ls);
  if (e.length === 0) return [];
  try {
    return Xc.union(e[0], ...e.slice(1)).map((n) => n.map(nu));
  } catch {
    return null;
  }
}
function su(t) {
  return ou(t) ?? t.map((e) => [e.map((n) => ({ x: n.x, y: n.y }))]);
}
const Wt = 1e-6, Oi = ["door", "gate", "wicket"], ru = (t) => t === "opening", lu = (t) => t.passesLight ?? ru(t.kind), au = (t) => t === "opening", cu = (t) => t.passesPir ?? au(t.kind);
function uu(t, e) {
  return t.offset < e.offset + e.width - Wt && e.offset < t.offset + t.width - Wt;
}
function wo(t, e, n, i, o) {
  const s = Ct(t, e);
  return s === null || i <= 0 || n < -Wt || n + i > s + Wt ? !1 : !t.openings.some((r) => r.wallId === e && r.id !== o && uu(r, { offset: n, width: i }));
}
function Xt(t, e) {
  return { ...t, openings: e };
}
function ep(t, e, n, i, o, s = {}) {
  const r = o ?? vi[n], l = i - r / 2;
  if (!wo(t, e, l, r)) return { level: t, openingId: null };
  const a = { id: oe(), wallId: e, kind: n, offset: l, width: r, invalid: !1 };
  return Oi.includes(n) && (a.hinge = s.hinge ?? "start", a.swing = s.swing ?? "left"), n === "window" && (a.outside = s.outside ?? "left"), { level: Xt(t, [...t.openings, a]), openingId: a.id };
}
function du(t, e, n) {
  const i = t.openings.find((o) => o.id === e);
  return !i || !wo(t, i.wallId, n, i.width, e) ? t : qn(Xt(t, t.openings.map((o) => o.id === e ? { ...o, offset: n } : o)));
}
function tp(t, e, n) {
  const i = t.openings.find((o) => o.id === e);
  return !i || !wo(t, i.wallId, i.offset, n, e) ? t : qn(Xt(t, t.openings.map((o) => o.id === e ? { ...o, width: n } : o)));
}
function np(t, e) {
  return Oi.includes(e) ? { kind: e, hinge: t.hinge ?? "start", swing: t.swing ?? "left", outside: void 0 } : e === "window" ? { kind: e, outside: t.outside ?? "left", hinge: void 0, swing: void 0 } : { kind: e, hinge: void 0, swing: void 0, outside: void 0 };
}
function ip(t, e, n) {
  if (!t.openings.some((o) => o.id === e)) return t;
  const i = (o) => {
    const s = { ...o, ...n };
    for (const r of Object.keys(n)) n[r] === void 0 && delete s[r];
    return s;
  };
  return qn(Xt(t, t.openings.map((o) => o.id === e ? i(o) : o)));
}
function hu(t, e) {
  return qn(Xt(t, t.openings.filter((n) => n.id !== e)));
}
function qn(t) {
  return Xt(t, t.openings.map((e) => {
    const n = Ct(t, e.wallId), i = n === null || e.offset < -Wt || e.offset + e.width > n + Wt || t.openings.some((o) => o.id !== e.id && o.wallId === e.wallId && uu(e, o));
    return { ...e, invalid: i };
  }));
}
const Ni = 1e-6;
function fu(t, e) {
  return e.mode !== "none" && lr[t.kind].includes(e.mode);
}
function pu(t, e, n) {
  if (n.mode === "none" || !fu(e, n)) return !1;
  if (n.mode === "free") return !0;
  const i = n.aim;
  if (i !== void 0 && (!Number.isInteger(i) || i < -Ut || i > Ut)) return !1;
  const o = Ct(t, n.wallId);
  return o !== null && n.offset >= -Ni && n.offset <= o + Ni;
}
function Qe(t, e) {
  return { ...t, devices: e };
}
function Rl(t, e, n, i) {
  if (!pu(t, e, n)) return { level: t, deviceId: null };
  const o = oe(), s = { id: o, name: i, placement: n, props: e, invalid: !1 };
  return e.kind === "virtual_switch" && (s.bindings = { control: En(o) }), { level: Qe(t, [...t.devices, s]), deviceId: s.id };
}
function mu(t, e, n = "equipment") {
  const i = oe(), o = { id: i, name: e, placement: { mode: "none" }, props: ut(n, "free"), invalid: !1 };
  return n === "virtual_switch" && (o.bindings = { control: En(i) }), { level: Qe(t, [...t.devices, o]), id: o.id };
}
const op = ["power", "power_in", "power_out", "voltage"];
function sp(t) {
  if (t.props.kind !== "equipment") return null;
  const e = t.bindings ?? {}, n = op.some((i) => !!e[i]);
  return e.control ? n ? "metered-switch" : "switch" : n ? "meter" : "dummy";
}
const Yt = (t) => (t == null ? void 0 : t.props.kind) === "equipment" && !!t.props.inverter, gu = (t) => t.props.kind !== "equipment" || !!t.props.controllable;
function bu(t, e, n) {
  const i = { ...t };
  return n ? i[e] = !0 : delete i[e], i;
}
function wu(t, e, n) {
  const i = t.devices.find((a) => a.id === e);
  if (!i || i.props.kind !== "equipment" || !!i.props.inverter === n) return t;
  const [o, s] = n ? ["power", "power_out"] : ["power_out", "power"], r = { ...i.bindings };
  r[o] && (r[s] = r[o]), delete r[o];
  const l = ho({ ...i, props: bu(i.props, "inverter", n), bindings: r });
  return Qe(t, t.devices.map((a) => a === i ? l : a));
}
function vo(t, e, n) {
  const i = t.devices.find((s) => s.id === e);
  if (!i || i.props.kind !== "equipment" || !!i.props.controllable === n) return t;
  const o = { ...i, props: bu(i.props, "controllable", n) };
  return Qe(t, t.devices.map((s) => s === i ? o : s));
}
function vu(t, e, n) {
  if (t.kind !== "motion_sensor" || e === n) return t;
  const i = ut("motion_sensor", Dn(e)), o = ut("motion_sensor", Dn(n));
  return i.kind === "motion_sensor" && o.kind === "motion_sensor" && t.zoneAngle === i.zoneAngle ? { ...t, zoneAngle: o.zoneAngle } : t;
}
function Pi(t, e, n) {
  const i = t.devices, o = i.find((r) => r.id === e);
  if (!o || !pu(t, o.props, n)) return t;
  const s = vu(o.props, o.placement.mode, n.mode);
  return $u(Qe(t, i.map((r) => r.id === e ? { ...r, placement: n, props: s } : r)));
}
function ft(t, e, n, i) {
  const o = t.devices;
  return o.some((s) => s.id === e) ? Qe(t, o.map((s) => {
    if (s.id !== e) return s;
    const r = { ...s.props, ...n, kind: s.props.kind };
    for (const [l, a] of Object.entries(n)) a === void 0 && delete r[l];
    return ho({ ...s, props: r, name: i ?? s.name });
  })) : t;
}
function rp(t, e, n) {
  const i = t.devices.find((r) => r.id === e);
  if (!i || !Uc(i.props.kind) || i.props.kind === n) return t;
  const o = ut(n, Dn(i.placement.mode));
  if (!fu(o, i.placement)) return t;
  const s = ho({ ...i, props: o });
  return Qe(t, t.devices.map((r) => r === i ? s : r));
}
function lp(t, e) {
  return Qe(t, t.devices.filter((n) => n.id !== e));
}
function $u(t) {
  return Qe(t, t.devices.map((e) => {
    if (e.placement.mode !== "wall") return e.invalid ? { ...e, invalid: !1 } : e;
    const n = Ct(t, e.placement.wallId), i = n === null || e.placement.offset < -Ni || e.placement.offset > n + Ni;
    return e.invalid === i ? e : { ...e, invalid: i };
  }));
}
function yu(t) {
  const e = [];
  for (const n of iu(t, !1)) for (const i of n.slice(1)) e.push(i);
  return e;
}
function Nn(t, e) {
  let n = null, i = 1 / 0;
  for (const o of t) {
    if (!Le(e, o)) continue;
    const s = Math.abs(Ce(o));
    s < i && (n = o, i = s);
  }
  return n;
}
const Wo = 1e-3, ap = (t) => t.reduce((e, n, i) => e + z(n, t[(i + 1) % t.length]), 0);
function dr(t, e) {
  return t.length !== e.length || Math.abs(Math.abs(Ce(t)) - Math.abs(Ce(e))) > 2 * Wo * ap(t) ? !1 : t.every((n) => e.some((i) => Math.abs(n.x - i.x) <= Wo && Math.abs(n.y - i.y) <= Wo));
}
const nn = 0.5;
function Bl(t, e) {
  const n = /* @__PURE__ */ new Set();
  for (const i of t.walls) {
    const o = le(t, i);
    if (o.len < 1e-9) continue;
    const s = se(o.dir);
    for (let r = 0; r < e.length; r++) {
      const l = O(e[r], o.a), a = O(e[(r + 1) % e.length], o.a), c = q(l, s), f = q(a, s), h = q(l, o.dir), u = q(a, o.dir);
      Math.min(o.len, Math.max(h, u)) - Math.max(0, Math.min(h, u)) <= nn || (Math.abs(c - o.leftOff) <= nn && Math.abs(f - o.leftOff) <= nn && n.add(`${i.id}:left`), Math.abs(c + o.rightOff) <= nn && Math.abs(f + o.rightOff) <= nn && n.add(`${i.id}:right`));
    }
  }
  return n;
}
const ku = 2, Fl = Math.ceil(360 / ku), Ul = 1e-4, cp = 1e-9, Wl = 1e-9, up = {
  light: lu,
  motion: cu
};
function xu(t, e) {
  const n = [];
  for (const i of su([...eu(t, up[e]).values()].flat()))
    for (const o of i)
      for (let s = 0; s < o.length; s++) n.push([o[s], o[(s + 1) % o.length]]);
  return n;
}
function hr(t, e, n) {
  return e.filter(([i, o]) => be(t, i, o) <= n);
}
function jo(t) {
  return t < -Math.PI ? t + 2 * Math.PI : t >= Math.PI ? t - 2 * Math.PI : t;
}
function dp(t, e, n) {
  const i = hr(t, e, n), o = [];
  for (let w = 0; w < Fl; w++) o.push(-Math.PI + 2 * Math.PI * w / Fl);
  const s = n * 1.05;
  for (const w of i)
    for (const b of w) {
      if (z(t, b) > s) continue;
      const y = Math.atan2(b.y - t.y, b.x - t.x);
      o.push(jo(y - Ul), jo(y), jo(y + Ul));
    }
  o.sort((w, b) => w - b);
  const r = i.length, l = new Float64Array(r), a = new Float64Array(r), c = new Float64Array(r), f = new Float64Array(r);
  i.forEach(([w, b], y) => {
    l[y] = w.x - t.x, a[y] = w.y - t.y, c[y] = b.x - w.x, f[y] = b.y - w.y;
  });
  const h = [], u = [];
  let p = NaN;
  for (const w of o) {
    if (w === p) continue;
    p = w;
    const b = Math.cos(w), y = Math.sin(w);
    let k = n, M = -1;
    for (let C = 0; C < r; C++) {
      const A = b * f[C] - y * c[C];
      if (Math.abs(A) < 1e-12) continue;
      const T = (l[C] * f[C] - a[C] * c[C]) / A;
      if (!(T > cp && T < k)) continue;
      const U = (l[C] * y - a[C] * b) / A;
      U < -Wl || U > 1 + Wl || (k = T, M = C);
    }
    const x = { x: t.x + b * k, y: t.y + y * k }, S = h.length;
    if (!(S > 0 && h[S - 1].x === x.x && h[S - 1].y === x.y)) {
      if (M >= 0 && S >= 2 && u[S - 1] === M && u[S - 2] === M) {
        h[S - 1] = x;
        continue;
      }
      h.push(x), u.push(M);
    }
  }
  const m = h[0], v = h[h.length - 1];
  return h.length > 1 && m.x === v.x && m.y === v.y && h.pop(), h;
}
const jl = /* @__PURE__ */ new WeakMap();
function Mu(t, e) {
  let n = jl.get(t.walls);
  n || jl.set(t.walls, n = /* @__PURE__ */ new WeakMap());
  let i = n.get(t.nodes);
  i || n.set(t.nodes, i = /* @__PURE__ */ new WeakMap());
  let o = i.get(t.openings);
  return o || i.set(t.openings, o = {}), o[e] ?? (o[e] = xu(t, e));
}
const hp = 32, ql = 128;
function Ti(t) {
  const e = t * Math.PI / 180;
  return { x: Math.cos(e), y: -Math.sin(e) };
}
function Ge(t) {
  return Math.atan2(-t.y, t.x) * 180 / Math.PI;
}
function fr(t) {
  return (t % 360 + 360) % 360;
}
function _u(t) {
  return (t % 360 + 540) % 360 - 180;
}
function Au(t, e, n, i) {
  const o = t.walls.find((c) => c.id === e);
  if (!o) return null;
  let s;
  try {
    s = le(t, o);
  } catch {
    return null;
  }
  const r = se(s.dir), l = n === "left" ? r : P(r, -1), a = n === "left" ? s.leftOff : s.rightOff;
  return { pt: B(B(s.a, P(s.dir, i)), P(l, a)), normal: l };
}
function Pn(t, e, n, i) {
  var o;
  return ((o = Au(t, e, n, i)) == null ? void 0 : o.pt) ?? null;
}
function de(t, e) {
  const n = e.placement;
  if (n.mode === "none") return null;
  if (n.mode === "free") return { pt: { x: n.x, y: n.y }, dir: Ti(n.rotation) };
  const i = Au(t, n.wallId, n.side, n.offset);
  if (!i) return null;
  const o = i.normal, s = e.props;
  if (s.kind === "equipment") {
    const r = s.shape === "circle" ? s.diameter / 2 : s.depth / 2;
    return { pt: B(i.pt, P(o, r)), dir: se(o), normal: o };
  }
  return { pt: i.pt, dir: n.aim ? Ti(Ge(o) + n.aim) : o, normal: o };
}
function Zl(t, e, n, i, o, s) {
  const r = t.nodes.find((a) => a.id === n);
  if (!r || r.host) return !1;
  let l = !1;
  for (const a of t.walls) {
    if (a === e || a.a !== n && a.b !== n) continue;
    let c;
    try {
      c = le(t, a);
    } catch {
      continue;
    }
    const f = a.a === n ? c.dir : P(c.dir, -1);
    if (Math.abs(pe(i, f)) < 1e-9 && q(i, f) < 0) {
      if ((q(se(c.dir), o) > 0 ? c.leftOff : c.rightOff) > s + 1e-6) return !1;
      l = !0;
    } else if (q(f, o) > 1e-9) return !1;
  }
  return l;
}
function pr(t, e, n, i) {
  var U;
  if (e.kind !== "equipment" || n.mode !== "wall") return n;
  const o = t.walls.find((I) => I.id === n.wallId);
  if (!o) return n;
  let s;
  try {
    s = le(t, o);
  } catch {
    return n;
  }
  const r = Jc(t), l = r.filter((I) => I.wallId === n.wallId && I.side === n.side), a = l.find((I) => I.end === "a"), c = l.find((I) => I.end === "b");
  if (!a || !c) return n;
  const f = se(s.dir), h = n.side === "left" ? f : P(f, -1), u = n.side === "left" ? s.leftOff : s.rightOff, p = Zl(t, o, o.a, s.dir, h, u) ? -1 / 0 : a.offset, m = Zl(t, o, o.b, P(s.dir, -1), h, u) ? 1 / 0 : c.offset, v = (I) => q(O(I, s.a), s.dir), w = [];
  for (const I of t.nodes)
    if (((U = I.host) == null ? void 0 : U.wallId) === o.id)
      for (const E of t.walls) {
        const D = E.a === I.id ? "a" : E.b === I.id ? "b" : null, N = D && t.nodes.find((Z) => Z.id === (D === "a" ? E.b : E.a));
        if (!N || (q(O(N, s.a), f) >= 0 ? "left" : "right") !== n.side) continue;
        const V = r.filter((Z) => Z.wallId === E.id && Z.end === D).map((Z) => v(Z.pt));
        V.length && w.push([Math.min(...V), Math.max(...V)]);
      }
  w.sort((I, E) => I[0] - E[0]);
  const b = [];
  let y = p;
  for (const [I, E] of w) {
    const D = Math.min(I, m);
    D > y && b.push([y, D]), y = Math.max(y, E);
  }
  m > y && b.push([y, m]), b.length === 0 && b.push([p, m]);
  const k = ([I, E]) => Math.max(0, I - n.offset, n.offset - E), [M, x] = b.reduce((I, E) => k(E) < k(I) ? E : I), S = (e.shape === "circle" ? e.diameter : e.width) / 2, C = M + S, A = x - S;
  let T = n.offset;
  return C > A ? T = (M + x) / 2 : T <= C + i ? T = C : T >= A - i && (T = A), T = Math.max(0, Math.min(s.len, T)), Math.abs(T - n.offset) < 1e-9 ? n : { ...n, offset: T };
}
function Su(t, e) {
  const n = [];
  for (let i = 0; i < ql; i++) n.push(B(t, P(Ti(360 * i / ql), e)));
  return n;
}
function Gl(t, e, n, i) {
  if (n >= 360) return Su(t, i);
  const o = Math.max(1, Math.ceil(n / 90 * hp)), s = Ge(e) - n / 2, r = [t];
  for (let l = 0; l <= o; l++) r.push(B(t, P(Ti(s + n * l / o), i)));
  return r;
}
const fp = {
  wall_light: "light",
  ceiling_light: "light",
  motion_sensor: "motion"
};
function $o(t) {
  return fp[t] ?? null;
}
const pp = (t) => $o(t.kind) !== null;
function mp(t, e) {
  const n = e.props;
  if (!pp(n)) return null;
  const i = de(t, e);
  if (!i) return null;
  switch (n.kind) {
    case "wall_light":
      return n.coneAngle > 0 && n.coneRange > 0 ? Gl(i.pt, i.dir, n.coneAngle, n.coneRange) : null;
    case "motion_sensor":
      return n.zoneAngle > 0 && n.zoneRange > 0 ? Gl(i.pt, i.dir, n.zoneAngle, n.zoneRange) : null;
    case "ceiling_light":
      return n.poolRadius !== null && n.poolRadius > 0 ? Su(i.pt, n.poolRadius) : null;
  }
}
function gp(t) {
  return t.normal ? B(t.pt, t.normal) : t.pt;
}
function Kl(t, e) {
  let n = !1;
  for (const [i, o] of e)
    i.y > t.y != o.y > t.y && t.x < i.x + (t.y - i.y) * (o.x - i.x) / (o.y - i.y) && (n = !n);
  return n;
}
function bp(t, e, n) {
  const i = O(e, t);
  for (const [o, s] of n) {
    const r = O(s, o), l = O(o, t), a = pe(i, r);
    if (Math.abs(a) < 1e-12) continue;
    const c = pe(l, r) / a, f = pe(l, i) / a;
    if (c >= 0 && c <= 1 && f >= 0 && f <= 1) return !0;
  }
  return !1;
}
const Xl = 0.5, wp = 3, vp = 1e-4;
function $p(t, e, n) {
  const i = de(t, e);
  if (!i) return null;
  const o = gp(i), s = e.placement;
  if (s.mode !== "wall") return o;
  const r = (x) => Kl(x, n) || hr(x, n, Xl).length > 0;
  if (!r(o)) return o;
  const l = le(t, t.walls.find((x) => x.id === s.wallId)), a = i.normal, c = (x) => Math.abs(q(O(x, i.pt), a)) <= vp, f = ([x, S]) => P(B(x, S), 0.5), h = n.filter((x) => c(x[0]) && c(x[1]) && z(x[0], x[1]) > 1e-9 && !Kl(B(f(x), P(a, Xl)), n)), u = (x) => q(O(x, l.a), l.dir), p = ([x, S]) => Math.max(0, Math.min(u(x), u(S)) - s.offset, s.offset - Math.max(u(x), u(S))), m = Math.min(...h.map(p)), v = h.filter((x) => p(x) <= m + 1e-6).map((x) => B(f(x), a)), w = (x) => v.some((S) => !bp(x, S, n)), b = wp * Math.max(...t.walls.map((x) => x.thickness)) + 2, y = [];
  for (const [x, S] of n) {
    const C = O(S, x), A = O(x, o), T = pe(l.dir, C);
    if (Math.abs(T) < 1e-12) continue;
    const U = pe(A, l.dir) / T;
    if (U < -1e-9 || U > 1 + 1e-9) continue;
    const I = pe(A, C) / T, E = z(x, S) / Math.abs(T);
    y.push(I - E, I + E);
  }
  const k = s.offset <= l.len / 2 ? 1 : -1, M = y.filter((x) => Math.abs(x) <= b).sort((x, S) => Math.abs(x) - Math.abs(S) || Math.sign(S) * k - Math.sign(x) * k);
  for (const x of M) {
    const S = B(o, P(l.dir, x));
    if (!r(S) && w(S)) return S;
  }
  return null;
}
const yp = 1 / Math.cos(ku / 2 * (Math.PI / 180));
function Lu(t, e, n = xu) {
  const i = mp(t, e), o = $o(e.props.kind);
  if (!i || !o) return [];
  const s = n(t, o), r = $p(t, e, s);
  if (!r) return [];
  const l = Math.max(...i.map((h) => z(h, r))) * yp, a = hr(r, s, l);
  if (a.length === 0) return [i];
  const c = dp(r, a, l);
  let f;
  try {
    f = Xc.intersection(Ls(Cs(i)), Ls(Cs(c)));
  } catch {
    return [c];
  }
  return f.flatMap((h) => h.map(nu));
}
function kp(t, e, n, i) {
  const o = de(t, e);
  if (!o) return !1;
  const s = e.props;
  if (s.kind === "ceiling_light" && s.shape === "linear") {
    const l = Math.max(-s.length / 2, Math.min(s.length / 2, q(O(n, o.pt), o.dir)));
    return z(B(o.pt, P(o.dir, l)), n) <= i;
  }
  if (s.kind === "ceiling_light" && s.shape === "round") return z(o.pt, n) <= s.diameter / 2 + i;
  if (s.kind !== "equipment") return z(o.pt, n) <= i;
  if (s.shape === "circle") return z(o.pt, n) <= s.diameter / 2 + i;
  const r = O(n, o.pt);
  return Math.abs(q(r, o.dir)) <= s.width / 2 + i && Math.abs(q(r, se(o.dir))) <= s.depth / 2 + i;
}
function Cu(t, e, n) {
  const i = t.devices;
  for (const o of [!1, !0])
    for (let s = i.length - 1; s >= 0; s--)
      if (i[s].props.kind === "equipment" === o && kp(t, i[s], e, n)) return i[s].id;
  return null;
}
const xp = 60;
function Is(t, e, n) {
  if (!jc.has(e.props.kind)) return null;
  const i = de(t, e);
  return i ? { from: i.pt, to: B(i.pt, P(i.dir, xp / n)) } : null;
}
function Iu(t, e) {
  const n = { ...t, aim: e };
  return e === 0 && delete n.aim, n;
}
function Mp(t, e, n, i) {
  const o = e.placement, s = de(t, e);
  if (o.mode === "none" || !s || n.x === s.pt.x && n.y === s.pt.y) return o;
  const r = Ge(O(n, s.pt)), l = (f) => i ? Math.round(f / 15) * 15 : Math.round(f);
  if (o.mode === "free") return { ...o, rotation: fr(l(r)) };
  const a = _u(r - Ge(s.normal)), c = Math.max(-Ut, Math.min(Ut, l(a)));
  return Iu(o, c);
}
const _p = 1, Vi = 1, Yl = 1e-6, Ap = 1e-9, Sp = 1e-6, Lp = 1;
function mr(t, e) {
  switch (e.kind) {
    case "free":
      return { x: e.x, y: e.y };
    case "node": {
      const n = t.nodes.find((i) => i.id === e.nodeId);
      return n ? { x: n.x, y: n.y } : null;
    }
    case "wall": {
      const n = Ct(t, e.wallId);
      return n === null ? null : Pn(t, e.wallId, e.side, Math.max(0, Math.min(n, e.offset)));
    }
  }
}
function re(t, e) {
  const n = e.shape;
  return n.kind === "walls" ? n.outline : n.vertices.map((i) => mr(t, i) ?? { x: i.x, y: i.y });
}
function gr(t, e) {
  const n = re(t, e);
  return n.length < 3 ? null : Math.round(Math.abs(Ce(n)) / 1e5) / 10;
}
function hn(t, e, n) {
  const i = pe(O(e, t), O(n, t));
  return Math.abs(i) <= Ap * z(t, e) * z(t, n) ? 0 : Math.sign(i);
}
const Jn = (t, e, n) => q(O(e, t), O(n, t)) <= 0;
function br(t, e, n, i) {
  const o = hn(n, i, t), s = hn(n, i, e), r = hn(t, e, n), l = hn(t, e, i);
  return o * s < 0 && r * l < 0 ? !0 : r === 0 && Jn(n, t, e) || l === 0 && Jn(i, t, e) || o === 0 && Jn(t, n, i) || s === 0 && Jn(e, n, i);
}
function Cp(t) {
  const e = [];
  for (const n of t) (e.length === 0 || z(e[e.length - 1], n) > Yl) && e.push(n);
  for (; e.length > 1 && z(e[0], e[e.length - 1]) <= Yl; ) e.pop();
  return e;
}
function Hi(t) {
  const e = Cp(t), n = e.length;
  if (n < 3) return !1;
  for (let i = 0; i < n; i++) {
    const o = e[i], s = e[(i + 1) % n], r = e[(i + 2) % n];
    if (hn(o, s, r) === 0 && q(O(s, o), O(r, s)) < 0) return !0;
    for (let l = i + 2; l < n; l++)
      if (!(i === 0 && l === n - 1) && br(o, s, e[l], e[(l + 1) % n]))
        return !0;
  }
  return !1;
}
function Du(t, e) {
  const n = e.shape;
  if (n.kind === "walls") return n.broken ? "broken" : null;
  if (n.vertices.some((s) => s.kind === "free" ? s.lost === !0 : mr(t, s) === null)) return "lost";
  const i = (s) => {
    if (s.kind !== "wall") return !1;
    const r = Ct(t, s.wallId);
    return r !== null && (s.offset < -Vi || s.offset > r + Vi);
  };
  if (n.vertices.some(i)) return "beyond";
  const o = re(t, e);
  return Math.abs(Ce(o)) < Lp || Hi(o) ? "crossing" : null;
}
function Be(t, e) {
  return Le(e, t) || t.some((n, i) => be(e, n, t[(i + 1) % t.length]) <= _p);
}
const Eu = (t, e) => !(t.zoneBlacklist ?? []).includes(e);
function Ip(t, e) {
  const n = de(t, e);
  return n ? t.zones.filter((i) => Be(re(t, i), n.pt)).map((i) => ({ zone: i, participates: Eu(e, i.id) })) : [];
}
function Je(t, e) {
  const n = t.zones.find((s) => s.id === e);
  if (!n) return [];
  const i = re(t, n), o = [];
  for (const s of t.devices) {
    const r = de(t, s);
    r && Be(i, r.pt) && o.push({ device: s, participates: Eu(s, e) });
  }
  return o;
}
function zi(t) {
  const e = t.length;
  if (e === 0) return { x: 0, y: 0 };
  const n = Ce(t);
  if (Math.abs(n) > Sp) {
    let i = 0, o = 0;
    for (let r = 0; r < e; r++) {
      const l = t[r], a = t[(r + 1) % e], c = l.x * a.y - a.x * l.y;
      i += (l.x + a.x) * c, o += (l.y + a.y) * c;
    }
    const s = { x: i / (6 * n), y: o / (6 * n) };
    if (Le(s, t)) return s;
  }
  return {
    x: t.reduce((i, o) => i + o.x, 0) / e,
    y: t.reduce((i, o) => i + o.y, 0) / e
  };
}
const qo = 32;
function Ql(t, e) {
  let n = 1 / 0;
  for (const i of e) for (let o = 0; o < i.length; o++) n = Math.min(n, be(t, i[o], i[(o + 1) % i.length]));
  return n;
}
function Ou(t) {
  const e = t.zones.map((o) => re(t, o)), n = e.map((o) => Math.abs(Ce(o))), i = /* @__PURE__ */ new Map();
  return t.zones.forEach((o, s) => {
    const r = e[s];
    if (r.length < 3) return;
    const l = e.filter((v, w) => w !== s && v.length >= 3 && n[w] < n[s] && v.every((b) => Be(r, b))), a = zi(r);
    if (l.length === 0) {
      i.set(o.id, a);
      return;
    }
    const c = r.map((v) => v.x), f = r.map((v) => v.y), h = Math.min(...c), u = Math.min(...f), p = Math.max(Math.max(...c) - h, Math.max(...f) - u) / qo;
    let m = null;
    for (let v = h + p / 2; v < h + p * qo; v += p)
      for (let w = u + p / 2; w < u + p * qo; w += p) {
        const b = { x: v, y: w };
        if (!Le(b, r) || l.some((k) => Le(b, k))) continue;
        const y = Math.min(Ql(b, [r]), Ql(b, l));
        (!m || y > m.d) && (m = { p: b, d: y });
      }
    i.set(o.id, (m == null ? void 0 : m.p) ?? a);
  }), i;
}
const wr = 3, jt = (t, e) => ({ ...t, zones: e }), Tn = (t, e, n) => jt(t, t.zones.map((i) => i === e ? n : i)), vr = (t) => ({ kind: "free", x: t.x, y: t.y, lost: !0 }), Dp = (t, e) => t.length === e.length && t.every((n, i) => n.x === e[i].x && n.y === e[i].y);
function Ep(t, e) {
  if (t.x !== e.x || t.y !== e.y) return !1;
  switch (t.kind) {
    case "free":
      return e.kind === "free" && t.lost === e.lost;
    case "node":
      return e.kind === "node" && t.nodeId === e.nodeId;
    case "wall":
      return e.kind === "wall" && t.wallId === e.wallId && t.offset === e.offset && t.side === e.side;
  }
}
function Op(t, e) {
  return t.kind === "walls" ? e.kind === "walls" && t.broken === e.broken && t.seed.x === e.seed.x && t.seed.y === e.seed.y && Dp(t.outline, e.outline) : e.kind === "polygon" && t.vertices.length === e.vertices.length && t.vertices.every((n, i) => Ep(n, e.vertices[i]));
}
function Nu(t, e) {
  return t.id === e.id && t.name === e.name && t.automation === e.automation && t.invalid === e.invalid && Op(t.shape, e.shape);
}
function Np(t, e) {
  if (e.kind === "free") return e;
  const n = mr(t, e);
  return n ? n.x === e.x && n.y === e.y ? e : { ...e, x: n.x, y: n.y } : vr(e);
}
function Pu(t, e) {
  const n = e.shape, i = n.vertices.map((o) => Np(t, o));
  return i.some((o, s) => o !== n.vertices[s]) ? { ...e, shape: { kind: "polygon", vertices: i } } : e;
}
function Ds(t, e = []) {
  if (t.length < 3) return [];
  const n = [t, ...e], i = [], o = [...new Set(n.flatMap((r) => r.map((l) => l.y)))].sort((r, l) => r - l);
  for (let r = 1; r < o.length; r++) {
    const l = (o[r - 1] + o[r]) / 2, a = n.flatMap((c) => c.flatMap((f, h) => {
      const u = c[(h + 1) % c.length];
      return f.y > l != u.y > l ? [f.x + (l - f.y) * (u.x - f.x) / (u.y - f.y)] : [];
    })).sort((c, f) => c - f);
    for (let c = 0; c + 1 < a.length; c++) {
      const f = { x: (a[c] + a[c + 1]) / 2, y: l };
      a[c + 1] > a[c] && Le(f, t) && i.push({ p: f, w: a[c + 1] - a[c] });
    }
  }
  i.sort((r, l) => l.w - r.w);
  const s = zi(t);
  return [...Le(s, t) ? [s] : [], ...i.map((r) => r.p)];
}
function Pp(t, e) {
  let n = 0;
  for (const o of t) e.has(o) && n++;
  const i = t.size + e.size - n;
  return i === 0 ? 0 : n / i;
}
function Tp(t, e, n, i) {
  const o = n.map((f) => Ds(f)[0]), s = n.map((f) => Math.abs(Ce(f))), r = i ? n.map((f) => Bl(t, f)) : [], l = [];
  e.forEach((f, h) => {
    const u = f.shape, p = Nn(n, u.seed), m = Ds(u.outline)[0], v = i ? Bl(i, u.outline) : null;
    n.forEach((w, b) => {
      const y = o[b], k = m !== void 0 && Le(m, w), M = m !== void 0 && y !== void 0 && Le(y, u.outline);
      if (!(m === void 0 ? w === p : k || M || w === p)) return;
      const x = dr(w, u.outline) ? 1 : 0, S = (m === void 0 ? w === p : k && M) ? 1 : 0, C = w === p ? 1 : 0, A = v ? [x, Pp(v, r[b]), C, S, -h, -s[b]] : [x, S, -h, C, -s[b]];
      l.push({ z: f, i: b, rank: A });
    });
  }), l.sort((f, h) => {
    for (let u = 0; u < f.rank.length; u++) if (f.rank[u] !== h.rank[u]) return h.rank[u] - f.rank[u];
    return 0;
  });
  const a = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set();
  for (const { z: f, i: h } of l)
    a.has(f) || c.has(h) || (a.set(f, n[h]), c.add(h));
  return a;
}
function Vp(t, e, n) {
  const i = t.shape;
  if (!e) return i.broken ? t : { ...t, shape: { ...i, broken: !0 } };
  if (!i.broken && dr(e, i.outline) && Nn(n, i.seed) === e) return t;
  const o = Ds(e, n.filter((s) => s !== e)).find((s) => Nn(n, s) === e) ?? i.seed;
  return { ...t, shape: { ...i, seed: { x: o.x, y: o.y }, outline: e, broken: !1 } };
}
function Tu(t, e) {
  const n = Du(t, e) !== null;
  return e.invalid === n ? e : { ...e, invalid: n };
}
const $r = (t, e) => Tu(t, Pu(t, e));
function Hp(t, e) {
  const n = t.zones;
  if (n.length === 0) return t;
  const i = n.filter((l) => l.shape.kind === "walls"), o = i.length > 0 ? yu(t) : [], s = Tp(t, i, o, e), r = n.map((l) => Tu(
    t,
    l.shape.kind === "walls" ? Vp(l, s.get(l) ?? null, o) : Pu(t, l)
  ));
  return r.some((l, a) => l !== n[a]) ? jt(t, r) : t;
}
function zp(t, e) {
  const n = t.zones, i = e.zones, o = n.map((s) => {
    const r = i.find((l) => l.id === s.id);
    return r && r !== s && Nu(r, s) ? r : s;
  });
  return o.length === i.length && o.every((s, r) => s === i[r]) ? n === i ? t : jt(t, i) : o.some((s, r) => s !== n[r]) ? jt(t, o) : t;
}
function Rp(t, e, n) {
  const i = yu(t), o = Nn(i, e);
  if (!o) return { level: t, zoneId: null, existing: !1 };
  for (const r of t.zones) {
    if (r.shape.kind !== "walls" || r.shape.broken) continue;
    const l = Nn(i, r.shape.seed);
    if (l && dr(l, o)) return { level: t, zoneId: r.id, existing: !0 };
  }
  const s = { id: oe(), name: n, shape: { kind: "walls", seed: { x: e.x, y: e.y }, outline: o, broken: !1 }, invalid: !1 };
  return { level: jt(t, [...t.zones, s]), zoneId: s.id, existing: !1 };
}
const yr = (t) => t.kind === "free" && t.lost ? { kind: "free", x: t.x, y: t.y } : t;
function Bp(t, e, n) {
  if (e.length < wr) return { level: t, zoneId: null };
  const i = $r(t, { id: oe(), name: n, shape: { kind: "polygon", vertices: e.map(yr) }, invalid: !1 });
  return Hi(re(t, i)) ? { level: t, zoneId: null } : { level: jt(t, [...t.zones, i]), zoneId: i.id };
}
function Fp(t, e, n) {
  const i = t.zones.find((o) => o.id === e);
  return !i || i.name === n ? t : Tn(t, i, { ...i, name: n });
}
function kr(t, e, n) {
  const i = t.zones.find((r) => r.id === e);
  if (!i || i.automation !== !1 === n) return t;
  if (!n) return Tn(t, i, { ...i, automation: !1 });
  const { automation: o, ...s } = i;
  return Tn(t, i, s);
}
function Vu(t, e) {
  if (e.length > 0) return { ...t, zoneBlacklist: e };
  const { zoneBlacklist: n, ...i } = t;
  return i;
}
function Hu(t, e) {
  if (!t.zones.some((i) => i.id === e)) return t;
  const n = t.devices.map((i) => {
    var o;
    return (o = i.zoneBlacklist) != null && o.includes(e) ? Vu(i, i.zoneBlacklist.filter((s) => s !== e)) : i;
  });
  return {
    ...t,
    zones: t.zones.filter((i) => i.id !== e),
    devices: n.some((i, o) => i !== t.devices[o]) ? n : t.devices
  };
}
function xr(t, e) {
  const n = t.zones.find((i) => i.id === e);
  return n && n.shape.kind === "polygon" ? n : null;
}
function Mr(t, e, n) {
  const i = $r(t, { ...e, shape: { kind: "polygon", vertices: n } });
  return Nu(i, e) ? t : Tn(t, e, i);
}
const _r = (t, e) => Number.isInteger(t) && t >= 0 && t < e;
function Up(t, e, n, i) {
  const o = xr(t, e);
  return !o || !_r(n, o.shape.vertices.length) ? t : Mr(t, o, o.shape.vertices.map((s, r) => r === n ? yr(i) : s));
}
function Wp(t, e, n, i) {
  const o = xr(t, e);
  if (!o || !_r(n, o.shape.vertices.length + 1)) return t;
  const s = [...o.shape.vertices];
  return s.splice(n, 0, yr(i)), Mr(t, o, s);
}
function jp(t, e, n) {
  const i = xr(t, e);
  return !i || i.shape.vertices.length <= wr || !_r(n, i.shape.vertices.length) ? t : Mr(t, i, i.shape.vertices.filter((o, s) => s !== n));
}
function qp(t, e) {
  const n = t.zones.find((o) => o.id === e);
  if (!n || n.shape.kind !== "walls" || n.shape.outline.length < wr) return t;
  const i = n.shape.outline.map(vr);
  return Tn(t, n, $r(t, { ...n, shape: { kind: "polygon", vertices: i } }));
}
function zu(t, e, n, i) {
  const o = t.devices.find((l) => l.id === e);
  if (!o) return t;
  const s = o.zoneBlacklist ?? [];
  if (s.includes(n) !== i || !i && !t.zones.some((l) => l.id === n)) return t;
  const r = Vu(o, i ? s.filter((l) => l !== n) : [...s, n]);
  return { ...t, devices: t.devices.map((l) => l === o ? r : l) };
}
const Vn = 1;
function Fe(t) {
  return structuredClone(t);
}
function yo(t, e) {
  const n = t.walls.find((i) => i.id === e);
  if (!n) throw new Error(`wall not found: ${e}`);
  return n;
}
function Zp(t, e, n) {
  return Math.min(n, Math.max(e, t));
}
function ko(t, e, n) {
  const i = te(t, e.a), o = te(t, e.b), s = z(i, o), r = Zp(typeof n == "number" ? n : mo(n, i, o) * s, 0, s);
  return { pt: s === 0 ? i : Gc(i, o, r / s), offset: r };
}
function Gp(t) {
  for (let e = 0; e <= t.nodes.length; e++) {
    let n = !1;
    for (const i of t.nodes) {
      if (!i.host) continue;
      const o = t.walls.find((l) => l.id === i.host.wallId);
      if (!o) continue;
      const { pt: s, offset: r } = ko(t, o, i);
      (Math.abs(i.x - s.x) > 1e-9 || Math.abs(i.y - s.y) > 1e-9) && (n = !0), i.x = s.x, i.y = s.y, i.host.offset = r;
    }
    if (!n) break;
  }
}
function Ru(t, e) {
  Gp(t), e && Qp(e, t);
  const n = Hp($u(qn(t)), e);
  return e ? zp(n, e) : n;
}
function et(t, e) {
  return Ru(Fe(t), e);
}
function Bu(t, e, n) {
  const i = go(t, e), o = i.host && t.walls.find((s) => s.id === i.host.wallId);
  if (i.host && o) {
    const { pt: s, offset: r } = ko(t, o, n);
    i.host.offset = r, i.x = s.x, i.y = s.y;
  } else
    i.x = n.x, i.y = n.y;
}
function Jl(t, e) {
  if (e.kind === "free") return { pt: e.pt };
  if (e.kind === "node") return { pt: te(t, e.nodeId), nodeId: e.nodeId };
  const n = yo(t, e.wallId), { pt: i, offset: o } = ko(t, n, e.offset), s = z(te(t, n.a), te(t, n.b));
  return o <= Vn ? { pt: te(t, n.a), nodeId: n.a } : s - o <= Vn ? { pt: te(t, n.b), nodeId: n.b } : { pt: i, host: { wallId: e.wallId, offset: o } };
}
function ea(t, e) {
  if (e.nodeId) return e.nodeId;
  const n = { id: oe(), x: e.pt.x, y: e.pt.y };
  return e.host && (n.host = { ...e.host }), t.nodes.push(n), n.id;
}
function Kp(t, e, n, i) {
  const o = Jl(t, e), s = Jl(t, n);
  if (z(o.pt, s.pt) < Vn) return { level: t, wallId: null, endNodeId: null };
  const r = Fe(t), l = ea(r, o), a = ea(r, s);
  if (l === a) return { level: t, wallId: null, endNodeId: null };
  if (r.walls.some((f) => Wu(f, l, a))) return { level: t, wallId: null, endNodeId: a };
  const c = { id: oe(), a: l, b: a, thickness: i.thickness, type: i.type, baseline: i.baseline };
  return r.walls.push(c), { level: et(r, t), wallId: c.id, endNodeId: a };
}
function Fu(t, e, n, i) {
  const o = i === "inner" ? n / 2 : i === "outer" ? -n / 2 : 0, s = Math.min(t.x, e.x) - o, r = Math.max(t.x, e.x) + o, l = Math.min(t.y, e.y) - o, a = Math.max(t.y, e.y) + o;
  return r - s < Vn || a - l < Vn ? null : [{ x: s, y: l }, { x: r, y: l }, { x: r, y: a }, { x: s, y: a }];
}
function Xp(t, e, n, i, o) {
  const s = Fu(e, n, i.thickness, o);
  if (!s) return t;
  const r = Fe(t), l = s.map((a) => {
    const c = { id: oe(), x: a.x, y: a.y };
    return r.nodes.push(c), c.id;
  });
  for (let a = 0; a < 4; a++)
    r.walls.push({
      id: oe(),
      a: l[a],
      b: l[(a + 1) % 4],
      thickness: i.thickness,
      type: i.type,
      baseline: "center"
    });
  return et(r, t);
}
function Yp(t, e, n) {
  const i = Fe(t);
  return Bu(i, e, n), Ru(i, t);
}
function Qp(t, e) {
  const n = [
    ...e.openings,
    ...e.devices.flatMap((i) => i.placement.mode === "wall" ? [i.placement] : []),
    ...e.zones.flatMap((i) => i.shape.kind === "polygon" ? i.shape.vertices : []).flatMap((i) => i.kind === "wall" ? [i] : [])
  ];
  for (const i of e.walls) {
    const o = t.walls.find((h) => h.id === i.id);
    if (!o || o.a !== i.a) continue;
    const s = t.nodes.find((h) => h.id === o.a), r = t.nodes.find((h) => h.id === o.b), l = e.nodes.find((h) => h.id === i.a), a = e.nodes.find((h) => h.id === i.b);
    if (!s || !r || !l || !a || s.x === l.x && s.y === l.y) continue;
    const c = z(l, a);
    if (c === 0) continue;
    const f = po(O(r, s));
    for (const h of n)
      h.wallId === i.id && (h.offset = mo(B(s, P(f, h.offset)), l, a) * c);
  }
}
function Jp(t, e, n) {
  const i = Fe(t), o = yo(i, e), r = (o.a === o.b ? [o.a] : [o.a, o.b]).map((l) => ({ id: l, to: B(te(i, l), n) }));
  for (const l of r) Bu(i, l.id, l.to);
  return et(i, t);
}
function xo(t) {
  t.nodes = t.nodes.filter((e) => t.walls.some((n) => n.a === e.id || n.b === e.id));
}
function Uu(t, e, n) {
  for (const i of t.zones)
    if (i.shape.kind === "polygon")
      for (const o of i.shape.vertices) o.kind === "node" && o.nodeId === e && (o.nodeId = n);
}
function em(t, e, n) {
  const i = Fe(t), o = yo(i, e), s = o[n], r = te(i, s), l = { id: oe(), x: r.x, y: r.y };
  return i.nodes.push(l), o[n] = l.id, i.walls.some((a) => a.a === s || a.b === s) || Uu(i, s, l.id), xo(i), { level: et(i, t), nodeId: l.id };
}
const Wu = (t, e, n) => t.a === e && t.b === n || t.a === n && t.b === e, ei = (t) => t === "left" ? "right" : "left";
function tm(t, e) {
  const n = [], i = /* @__PURE__ */ new Map();
  for (const s of [...t.walls.filter((r) => !e.has(r.id)), ...t.walls.filter((r) => e.has(r.id))]) {
    const r = n.find((l) => Wu(l, s.a, s.b));
    r ? i.set(s.id, { to: r, reversed: r.a !== s.a, len: z(te(t, s.a), te(t, s.b)) }) : n.push(s);
  }
  if (i.size === 0) return;
  const o = (s, r = 0) => {
    const l = i.get(s.wallId);
    return l ? (s.wallId = l.to.id, l.reversed && (s.offset = l.len - s.offset - r), l.reversed) : !1;
  };
  for (const s of t.openings)
    o(s, s.width) && (s.hinge && (s.hinge = s.hinge === "start" ? "end" : "start"), s.swing && (s.swing = ei(s.swing)), s.outside && (s.outside = ei(s.outside)));
  for (const s of t.devices) s.placement.mode === "wall" && o(s.placement) && (s.placement.side = ei(s.placement.side));
  for (const s of t.nodes) s.host && o(s.host);
  for (const s of t.zones)
    if (s.shape.kind === "polygon")
      for (const r of s.shape.vertices) r.kind === "wall" && o(r) && (r.side = ei(r.side));
  t.walls = t.walls.filter((s) => !i.has(s.id));
}
function nm(t, e, n) {
  if (e === n) return t;
  const i = Fe(t), o = /* @__PURE__ */ new Set();
  for (const r of i.walls)
    r.a === e && (r.a = n, o.add(r.id)), r.b === e && (r.b = n, o.add(r.id));
  const s = new Set(i.walls.filter((r) => r.a === r.b).map((r) => r.id));
  i.walls = i.walls.filter((r) => !s.has(r.id)), i.openings = i.openings.filter((r) => !s.has(r.wallId)), i.devices = i.devices.filter((r) => r.placement.mode !== "wall" || !s.has(r.placement.wallId)), tm(i, o);
  for (const r of i.nodes) {
    const l = r.host && i.walls.find((a) => a.id === r.host.wallId);
    r.host && (!l || l.a === r.id || l.b === r.id) && delete r.host;
  }
  return Uu(i, e, n), i.nodes = i.nodes.filter((r) => r.id !== e), xo(i), et(i, t);
}
function Ar(t, e) {
  var i;
  const n = Fe(t);
  n.walls = n.walls.filter((o) => o.id !== e), n.openings = n.openings.filter((o) => o.wallId !== e), n.devices = n.devices.filter((o) => o.placement.mode !== "wall" || o.placement.wallId !== e);
  for (const o of n.nodes) ((i = o.host) == null ? void 0 : i.wallId) === e && delete o.host;
  return xo(n), et(n, t);
}
function im(t, e, n) {
  const i = Fe(t);
  return Object.assign(yo(i, e), n), et(i, t);
}
const xe = (t) => typeof t == "string" && t !== "" ? t : null, Sr = (t) => t.split(".")[0], om = ["friendly_name", "device_class", "unit_of_measurement"];
function ju(t, e) {
  const n = e.attributes ?? {};
  return {
    entityId: t,
    domain: Sr(t),
    name: xe(n.friendly_name) ?? t,
    deviceClass: xe(n.device_class),
    unit: xe(n.unit_of_measurement),
    deviceId: null,
    areaId: null,
    hidden: !1,
    disabled: !1,
    category: null
  };
}
function sm(t) {
  const e = /* @__PURE__ */ new Map();
  for (const [n, i] of Object.entries(t ?? {})) e.set(n, ju(n, i ?? {}));
  return { entities: e, devices: /* @__PURE__ */ new Map(), areas: /* @__PURE__ */ new Map(), registryLoaded: !1 };
}
function rm(t, e) {
  if (t === e) return !0;
  if (!t || !e) return Object.keys(t ?? e ?? {}).length === 0;
  let n = 0;
  for (const i in e) {
    n++;
    const o = t[i], s = e[i];
    if (o === s) continue;
    if (!o || !s) return !1;
    const r = o.attributes ?? {}, l = s.attributes ?? {};
    if (r !== l && om.some((a) => r[a] !== l[a])) return !1;
  }
  return n === Object.keys(t).length;
}
function Lr(t, e) {
  const n = t == null ? void 0 : t[e];
  return n ? typeof n.state == "string" ? n.state : String(n.state ?? "") : null;
}
async function lm(t) {
  const e = (r) => t.connection.sendMessagePromise({ type: r }), [n, i, o] = await Promise.all([
    e("config/entity_registry/list"),
    e("config/device_registry/list"),
    e("config/area_registry/list")
  ]), s = /* @__PURE__ */ new Map();
  for (const r of n) {
    const l = ju(r.entity_id, {});
    s.set(r.entity_id, {
      ...l,
      name: xe(r.name) ?? xe(r.original_name) ?? l.name,
      deviceId: xe(r.device_id),
      areaId: xe(r.area_id),
      hidden: !!r.hidden_by,
      disabled: !!r.disabled_by,
      category: xe(r.entity_category)
    });
  }
  return {
    entities: s,
    devices: new Map(i.map((r) => [r.id, { id: r.id, name: xe(r.name_by_user) ?? xe(r.name) ?? r.id, model: xe(r.model), areaId: xe(r.area_id) }])),
    areas: new Map(o.map((r) => [r.area_id, r.name]))
  };
}
function am(t, e) {
  const n = new Map(e.entities);
  for (const [i, o] of t.entities) {
    const s = e.entities.get(i);
    n.set(i, s ? { ...s, name: o.name !== i ? o.name : s.name, deviceClass: o.deviceClass ?? s.deviceClass, unit: o.unit ?? s.unit } : o);
  }
  return { entities: n, devices: e.devices, areas: e.areas, registryLoaded: !0 };
}
function qu(t, e, n) {
  const i = t.entities.get(e);
  if (!i) return t.registryLoaded ? "missing" : "unknown";
  const o = i.disabled ? null : Lr(n, e);
  return o === null || o === "unavailable" ? "unavailable" : "present";
}
const cm = {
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
  "control.gateNote": 'While this is false or unknown, "on" and "toggle" events are dropped and nothing is replayed later. "off" events always act.',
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
  "boiler.hint": "In auto the boiler heats until its power drops to 0 W, then the mode returns to manual. The button switches it by hand or starts auto. With a power limit the boiler is off while the grid has no data or the grid power plus the boiler power would exceed the limit, and 15 s after that.",
  "boiler.device": "Boiler",
  "boiler.button": "Button",
  "boiler.limitOn": "Power limit",
  "boiler.grid": "Grid",
  "boiler.missingGrid": "(missing grid block)",
  "boiler.limit": "Limit, W",
  "boiler.nominal": "Boiler power, W",
  "boiler.problem.device": "Choose the boiler",
  "boiler.problem.button": "Choose the button",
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
  "rules.problem.boiler": "Boiler: a boiler and a button; Limit and Boiler power above 0 W.",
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
function d(t) {
  return cm[t] ?? t;
}
const um = ["grid", "device", "bus", "battery", "pv", "transfer", "remainder"], dm = 10;
function Qt(t, e) {
  const n = (i, o) => ({ name: i, dir: o });
  switch (t.kind) {
    case "grid":
      return [n("OUT", "out")];
    case "device":
      return Yt(e.device(t.deviceId)) ? [n("IN", "in"), n("OUT", "out"), n("PV", "in"), n("BAT", "out")] : t.output === !1 ? [n("IN", "in")] : [n("IN", "in"), n("OUT", "out")];
    case "battery":
      return [n("BAT", "in")];
    case "pv":
      return [n("OUT", "out")];
    case "remainder":
      return [n("IN", "in")];
    case "transfer":
      return t.form === "2in1out" ? [n("A", "in"), n("B", "in"), n("OUT", "out")] : t.form === "1in2out" ? [n("IN", "in"), n("A", "out"), n("B", "out")] : [];
    default:
      return [];
  }
}
function Zu() {
  return { blocks: [{ id: oe(), kind: "grid", x: 0, y: 0 }], wires: [] };
}
function hm(t, e, n, i) {
  const o = { id: oe(), x: e.x, y: e.y }, s = { ...o, name: `${d(`power.kind.${t}`)} ${1 + n.blocks.filter((r) => r.kind === t).length}` };
  switch (t) {
    case "device":
      return { ...o, kind: t, deviceId: i ?? "", output: !1 };
    case "bus":
      return { ...s, kind: t, w: 240, h: 12 };
    case "transfer":
      return { ...s, kind: t, form: "2in1out" };
    default:
      return { ...s, kind: t };
  }
}
function ta(t, e) {
  return { ...t, blocks: [...t.blocks, e] };
}
function Mo(t, e, n) {
  return t.blocks.some((i) => i.id === e) ? { ...t, blocks: t.blocks.map((i) => i.id === e ? n(i) : i) } : t;
}
function fm(t, e, n, i) {
  return Mo(t, e, (o) => ({ ...o, x: n, y: i }));
}
const Es = (t) => "block" in t ? t.block : t.bus, Gu = (t, e) => Es(t.from) === e || Es(t.to) === e;
function Hn(t, e, n, i) {
  const o = t.blocks.find((c) => c.id === e);
  if (!o) return t;
  const s = Mo(t, e, (c) => ({ ...c, ...n }));
  if (o.kind === "transfer" && "form" in n && n.form !== o.form)
    return { ...s, wires: s.wires.filter((c) => !Gu(c, e)) };
  const r = s.blocks.find((c) => c.id === e), l = new Set(Qt(r, i).map((c) => c.name)), a = (c) => "block" in c && c.block === e && !l.has(c.port);
  return s.wires.some((c) => a(c.from) || a(c.to)) ? { ...s, wires: s.wires.filter((c) => !a(c.from) && !a(c.to)) } : s;
}
function Ku(t, e) {
  const n = t.blocks.find((i) => i.id === e);
  return !n || n.kind === "grid" ? t : { blocks: t.blocks.filter((i) => i.id !== e), wires: t.wires.filter((i) => !Gu(i, e)) };
}
const Xu = (t, e) => new Set(t.blocks.flatMap((n) => n.kind === "device" && n.deviceId === e ? [n.id] : []));
function _o(t, e, n) {
  const i = Xu(t, e);
  if (i.size === 0) return t;
  const o = new Map(t.blocks.filter((c) => i.has(c.id)).map((c) => [c.id, new Set(Qt(c, n).map((f) => f.name))])), s = (c) => "block" in c && !!o.get(c.block) && !o.get(c.block).has(c.port), r = t.wires.filter((c) => !s(c.from) && !s(c.to));
  let l = !1;
  const a = t.blocks.map((c) => {
    const f = o.get(c.id);
    if (!f || !c.portPins || Object.keys(c.portPins).every((m) => f.has(m))) return c;
    l = !0;
    const h = Object.fromEntries(Object.entries(c.portPins).filter(([m]) => f.has(m))), { portPins: u, ...p } = c;
    return Object.keys(h).length ? { ...p, portPins: h } : p;
  });
  return r.length === t.wires.length && !l ? t : { ...t, blocks: a, wires: r };
}
function pm(t, e) {
  const n = Cr(e), i = new Set(t.blocks.flatMap((s) => s.kind === "device" ? [s.deviceId] : []));
  let o = t;
  for (const s of i) o = _o(o, s, n);
  return o;
}
function mm(t, e) {
  const n = Xu(t, e);
  if (n.size === 0) return t;
  const i = (o) => n.has(Es(o));
  return {
    ...t,
    blocks: t.blocks.filter((o) => !n.has(o.id)),
    wires: t.wires.filter((o) => !i(o.from) && !i(o.to))
  };
}
const Cr = (t) => ({ device: (e) => t.devices.find((n) => n.id === e) });
function Os(t, e, n) {
  var s;
  const i = ((s = t.devices.find((r) => r.id === n)) == null ? void 0 : s.placement.mode) === "none", o = lp(t, n);
  return { level: o, power: i ? mm(e, n) : _o(e, n, Cr(o)) };
}
function Yu(t, e, n, i) {
  const o = wu(t, n, i);
  return { level: o, power: o === t ? e : _o(e, n, Cr(o)) };
}
function Qu(t, e) {
  return t.wires.some((n) => n.id === e) ? { ...t, wires: t.wires.filter((n) => n.id !== e) } : t;
}
function gm(t, e, n, i) {
  return Mo(t, e, (o) => {
    const s = { ...o.portPins };
    i ? s[n] = i : delete s[n];
    const { portPins: r, ...l } = o;
    return Object.keys(s).length ? { ...l, portPins: s } : l;
  });
}
function bm(t, e) {
  return Mo(t, e, (n) => {
    const { portPins: i, ...o } = n;
    return o;
  });
}
function na(t, e) {
  if (t.kind === "battery") return "bat";
  if (t.kind === "pv") return "pv";
  if (t.kind === "device") {
    if (e === "BAT") return "bat";
    if (e === "PV") return "pv";
  }
  return "ac";
}
function wm(t, e) {
  const n = t.filter((s) => s.kind === "transfer"), i = n.slice(0, dm), o = /* @__PURE__ */ new Map();
  for (const s of n) s.kind === "transfer" && o.set(s.id, s.form === "2in1out" ? "OUT" : "IN");
  for (let s = 0; s < 1 << i.length; s++) {
    const r = /* @__PURE__ */ new Map();
    i.forEach((f, h) => r.set(f.id, s & 1 << h ? "B" : "A"));
    const l = /* @__PURE__ */ new Map(), a = (f) => {
      let h = f;
      for (; l.has(h) && l.get(h) !== h; ) h = l.get(h);
      return h;
    }, c = (f, h) => {
      if ("bus" in f) return `n:${f.bus}`;
      const u = o.get(f.block);
      return u !== void 0 && f.port !== u && f.port !== (r.get(f.block) ?? "A") ? `x:${h.id}:${f.port}` : `n:${f.block}`;
    };
    for (const f of e) {
      const h = a(c(f.from, f)), u = a(c(f.to, f));
      if (h === u) return !0;
      l.set(h, u);
    }
  }
  return !1;
}
function ia(t, e, n, i) {
  const o = new Map(t.blocks.map((b) => [b.id, b])), s = (b) => {
    if ("bus" in b) {
      const M = o.get(b.bus);
      return M && M.kind === "bus" ? { bl: M, dir: null } : null;
    }
    const y = o.get(b.block), k = y ? Qt(y, i).find((M) => M.name === b.port) : void 0;
    return y && k ? { bl: y, dir: k.dir } : null;
  }, r = s(e), l = s(n);
  if (!r || !l) return { error: "missing" };
  if (r.bl.id === l.bl.id) return { error: "same-block" };
  let a = e, c = n;
  if (r.dir === null || l.dir === null)
    (r.dir === "in" || l.dir === "out") && (a = n, c = e);
  else {
    if (r.dir === l.dir)
      return { error: "direction" };
    r.dir === "in" && (a = n, c = e);
  }
  const f = (b) => "block" in b && t.wires.some((y) => [y.from, y.to].some((k) => "block" in k && k.block === b.block && k.port === b.port));
  if (f(a) || f(c)) return { error: "port-taken" };
  const h = (b) => {
    for (const y of t.wires)
      for (const [k, M] of [[y.from, y.to], [y.to, y.from]])
        if ("bus" in k && k.bus === b && "block" in M) {
          const x = o.get(M.block);
          if (x) return na(x, M.port);
        }
    return null;
  }, u = (b) => "bus" in b ? h(b.bus) : na(o.get(b.block), b.port), p = u(a), m = u(c);
  if (p !== null && m !== null && p !== m) return { error: "dc-mismatch" };
  if ("bus" in a && "block" in c && o.get(c.block).kind === "remainder" && t.wires.some((b) => {
    var y;
    return "bus" in b.from && b.from.bus === a.bus && "block" in b.to && ((y = o.get(b.to.block)) == null ? void 0 : y.kind) === "remainder";
  }))
    return { error: "second-remainder" };
  const v = { id: oe(), from: a, to: c }, w = [...t.wires, v];
  return wm(t.blocks, w) ? { error: "loop" } : { schema: { ...t, wires: w }, wire: v };
}
const je = (t) => typeof t == "object" && t !== null && !Array.isArray(t), Rt = (t) => typeof t == "number" && Number.isFinite(t), vm = ["top", "right", "bottom", "left"], $m = ["2in1out", "1in2out"];
function ym(t, e) {
  let n = t;
  if (n.kind === "bus" && !(Rt(n.w) && Rt(n.h) && n.w >= 1 && n.h >= 1) && (n = { ...n, w: 240, h: 12 }), n.kind === "transfer" && !$m.includes(n.form) && (n = { ...n, form: "2in1out" }), !("portPins" in n)) return n;
  const i = n.portPins, o = new Set(Qt(n, e).map((c) => c.name)), s = {};
  let r = je(i);
  for (const [c, f] of je(i) ? Object.entries(i) : []) {
    if (!o.has(c) || !je(f) || !vm.includes(f.side) || !Rt(f.at)) {
      r = !1;
      continue;
    }
    const h = Math.min(1, Math.max(0, f.at));
    h !== f.at && (r = !1), s[c] = h === f.at ? f : { side: f.side, at: h };
  }
  if (r) return n;
  const { portPins: l, ...a } = n;
  return Object.keys(s).length ? { ...a, portPins: s } : a;
}
function km(t, e) {
  if (!je(t)) return;
  const n = Array.isArray(t.blocks) ? t.blocks : [], i = Array.isArray(t.wires) ? t.wires : [];
  let o = !Array.isArray(t.blocks) || !Array.isArray(t.wires);
  const s = [], r = /* @__PURE__ */ new Set();
  for (const f of n)
    if (je(f) && typeof f.id == "string" && f.id && um.includes(f.kind) && Rt(f.x) && Rt(f.y)) {
      const h = ym(f, e);
      h !== f && (o = !0), h.kind === "transfer" && h.form !== f.form && r.add(h.id), s.push(h);
    } else o = !0;
  const l = new Map(s.map((f) => [f.id, f])), a = (f) => {
    var u;
    if (!je(f)) return null;
    if (typeof f.bus == "string") {
      if (((u = l.get(f.bus)) == null ? void 0 : u.kind) !== "bus" || !Rt(f.at)) return null;
      const p = Math.min(1, Math.max(0, f.at));
      return p === f.at ? f : { bus: f.bus, at: p };
    }
    const h = typeof f.block == "string" ? l.get(f.block) : void 0;
    return h && !r.has(h.id) && Qt(h, e).some((p) => p.name === f.port) ? f : null;
  }, c = [];
  for (const f of i) {
    const h = je(f) ? a(f.from) : null, u = je(f) ? a(f.to) : null;
    if (!je(f) || typeof f.id != "string" || !f.id || !h || !u) {
      o = !0;
      continue;
    }
    h === f.from && u === f.to ? c.push(f) : (o = !0, c.push({ ...f, from: h, to: u }));
  }
  return o ? { ...t, blocks: s, wires: c } : t;
}
function Ju(t, e) {
  const n = new Set(e.blocks.flatMap((i) => i.kind === "device" ? [i.deviceId] : []));
  return t.devices.filter((i) => {
    var o, s;
    return !n.has(i.id) && i.props.kind !== "virtual_switch" && (i.props.kind === "socket" || i.props.kind === "equipment" || !!((o = i.bindings) != null && o.power) || !!((s = i.bindings) != null && s.control));
  }).sort((i, o) => i.name.localeCompare(o.name) || i.id.localeCompare(o.id));
}
function xm(t) {
  const e = t.blocks.find((n) => n.kind === "grid");
  return !!e && e.kind === "grid" && !!e.power && t.wires.length > 0;
}
const Zn = 11, Ri = 18, Bi = 30, Mm = 12, _m = 120, ve = 14, oa = 10, zn = (t) => Math.round(t / oa) * oa || 0, Zo = 24, sa = 6, Am = 2 * Zn + 6, Sm = ve, Lm = 1e6, ra = {
  top: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 }
}, Ao = (t) => ({ x: t.x + t.w / 2, y: t.y + t.h / 2 }), Go = (t, e, n) => t.x >= e.x - n && t.x <= e.x + e.w + n && t.y >= e.y - n && t.y <= e.y + e.h + n, ed = (t) => Math.min(1, Math.max(0, t));
function So(t, e) {
  var n;
  return t.kind === "device" ? ((n = e.device(t.deviceId)) == null ? void 0 : n.name) ?? "" : t.name ?? "";
}
function Cm(t, e) {
  const n = (...i) => i.filter(Boolean).length;
  switch (t.kind) {
    case "grid":
      return 1 + n(t.voltage);
    case "device": {
      const i = e.device(t.deviceId);
      if (!i) return 1;
      const o = i.bindings ?? {}, s = Yt(i);
      return n(s ? o.power_in : o.power, s && o.power_out, o.voltage, o.control, s);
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
function Ne(t, e, n) {
  return n ? Er(n, t, e).r : Ir(t, e);
}
function Ir(t, e) {
  return t.kind === "bus" ? { x: t.x, y: t.y, w: t.w, h: t.h } : {
    x: t.x,
    y: t.y,
    w: Math.max(_m, 7 * So(t, e).length + 32),
    h: Bi + Ri * Cm(t, e) + Mm
  };
}
function Fi(t, e, n) {
  switch (e) {
    case "top":
      return { x: t.x + n * t.w, y: t.y };
    case "bottom":
      return { x: t.x + n * t.w, y: t.y + t.h };
    case "left":
      return { x: t.x, y: t.y + n * t.h };
    case "right":
      return { x: t.x + t.w, y: t.y + n * t.h };
  }
}
function Im(t, e) {
  const n = Ao(t), i = e.x - n.x, o = e.y - n.y;
  return i === 0 && o === 0 ? null : Math.abs(i) / (t.w / 2) > Math.abs(o) / (t.h / 2) ? i > 0 ? "right" : "left" : o > 0 ? "bottom" : "top";
}
function Dm(t, e) {
  const n = [
    { side: "top", a: { x: t.x, y: t.y }, b: { x: t.x + t.w, y: t.y } },
    { side: "right", a: { x: t.x + t.w, y: t.y }, b: { x: t.x + t.w, y: t.y + t.h } },
    { side: "bottom", a: { x: t.x, y: t.y + t.h }, b: { x: t.x + t.w, y: t.y + t.h } },
    { side: "left", a: { x: t.x, y: t.y }, b: { x: t.x, y: t.y + t.h } }
  ];
  let i = n[0], o = 1 / 0;
  for (const l of n) {
    const a = be(e, l.a, l.b);
    a < o && (i = l, o = a);
  }
  const r = i.side === "top" || i.side === "bottom" ? t.w ? (e.x - t.x) / t.w : 0.5 : t.h ? (e.y - t.y) / t.h : 0.5;
  return { side: i.side, at: ed(r) };
}
const Rn = (t) => t.w >= t.h;
function td(t, e) {
  return Rn(t) ? { x: t.x + e * t.w, y: t.y + t.h / 2 } : { x: t.x + t.w / 2, y: t.y + e * t.h };
}
function Em(t, e, n) {
  const i = { x: t.x, y: t.y, w: t.w, h: t.h };
  if (e === 0 || e === 1) {
    const r = Rn(t) ? e === 0 ? "left" : "right" : e === 0 ? "top" : "bottom";
    return { pt: Fi(i, r, 0.5), side: r };
  }
  const o = Ao(i), s = Rn(t) ? n.y < o.y ? "top" : "bottom" : n.x < o.x ? "left" : "right";
  return { pt: Fi(i, s, e), side: s };
}
function Om(t, e) {
  if (t.kind === "device") {
    if (e.name === "BAT") return "right";
    if (e.name === "PV") return "top";
  }
  return e.dir === "in" ? "top" : "bottom";
}
const Dr = (t, e) => t.blocks.find((n) => n.id === e), Ns = (t, e) => {
  const n = Dr(t, e);
  return (n == null ? void 0 : n.kind) === "bus" ? n : void 0;
}, Ko = (t, e, n) => "block" in t && t.block === e && t.port === n;
function Nm(t, e, n, i) {
  const o = t.wires.find((l) => Ko(l.from, e, n) || Ko(l.to, e, n));
  if (!o) return null;
  const s = Ko(o.from, e, n) ? o.to : o.from;
  if ("bus" in s) {
    const l = Ns(t, s.bus);
    return l ? td(l, s.at) : null;
  }
  const r = Dr(t, s.block);
  return r ? Ao(Ir(r, i)) : null;
}
function Er(t, e, n) {
  const i = Ir(e, n), o = Ao(i), s = Qt(e, n).map((c) => {
    var m;
    const f = (m = e.portPins) == null ? void 0 : m[c.name];
    if (f) return { ...c, side: f.side, pin: f, key: 0 };
    const h = Nm(t, e.id, c.name, n), u = (h && Im(i, h)) ?? Om(e, c), p = h ?? o;
    return { ...c, side: u, pin: void 0, key: u === "top" || u === "bottom" ? p.x : p.y };
  }), r = (c) => {
    const f = s.filter((h) => h.side === c).length;
    return f ? (f + 1) * Am : 0;
  }, l = {
    ...i,
    w: Math.max(i.w, r("top"), r("bottom")),
    h: Math.max(i.h, r("left"), r("right"))
  }, a = new Array(s.length);
  s.forEach((c, f) => {
    c.pin && (a[f] = { name: c.name, dir: c.dir, side: c.side, pt: Fi(l, c.side, c.pin.at), pinned: !0 });
  });
  for (const c of ["top", "right", "bottom", "left"]) {
    const f = s.map((h, u) => ({ p: h, i: u })).filter(({ p: h }) => !h.pin && h.side === c).sort((h, u) => h.p.key - u.p.key || h.i - u.i);
    f.forEach(({ p: h, i: u }, p) => {
      a[u] = { name: h.name, dir: h.dir, side: c, pt: Fi(l, c, (p + 1) / (f.length + 1)), pinned: !1 };
    });
  }
  return { r: l, places: a };
}
function Lo(t, e, n) {
  return Er(t, e, n).places;
}
function nd(t, e, n) {
  const i = (c) => {
    if (!("block" in c)) return null;
    const f = Dr(t, c.block);
    if (!f) return null;
    const { r: h, places: u } = Er(t, f, n), p = u.find((m) => m.name === c.port);
    return p ? { pt: p.pt, side: p.side, rect: h } : null;
  }, o = (c, f, h) => {
    if (!("bus" in c)) return null;
    const u = Ns(t, c.bus);
    if (!u) return null;
    let p = h == null ? void 0 : h.pt;
    if (!p && "bus" in f) {
      const m = Ns(t, f.bus);
      p = m && td(m, f.at);
    }
    return p ? { ...Em(u, c.at, p), rect: Ne(u, n, t) } : null;
  }, s = i(e.from), r = i(e.to), l = s ?? o(e.from, e.to, r), a = r ?? o(e.to, e.from, s);
  return l && a ? { a: l, b: a } : null;
}
const ti = (t, e) => ({ x: Math.sign(e.x - t.x), y: Math.sign(e.y - t.y) }), Ps = (t, e) => Math.abs(e.x - t.x) + Math.abs(e.y - t.y);
function Pm(t, e, n) {
  const i = [];
  for (const l of t) {
    const a = i[i.length - 1];
    if (!(a && a.x === l.x && a.y === l.y)) {
      if (a && a.x !== l.x && a.y !== l.y) return null;
      if (i.length >= 2) {
        const c = ti(i[i.length - 2], a), f = ti(a, l);
        if (c.x === f.x && c.y === f.y) {
          i[i.length - 1] = l;
          continue;
        }
        if (c.x === -f.x && c.y === -f.y) return null;
      }
      i.push(l);
    }
  }
  const o = i.length;
  if (o < 2 || o > 6) return null;
  const s = ti(i[0], i[1]), r = ti(i[o - 2], i[o - 1]);
  return s.x !== e.x || s.y !== e.y || Ps(i[0], i[1]) < ve - 1e-9 || r.x !== -n.x || r.y !== -n.y || Ps(i[o - 2], i[o - 1]) < ve - 1e-9 ? null : i;
}
function Tm(t, e, n) {
  return Math.min(t.x, e.x) < n.x + n.w - 0.5 && Math.max(t.x, e.x) > n.x + 0.5 && Math.min(t.y, e.y) < n.y + n.h - 0.5 && Math.max(t.y, e.y) > n.y + 0.5;
}
function Vm(t, e) {
  let n = (t.length - 2) * Sm;
  for (let i = 1; i < t.length; i++) {
    n += Ps(t[i - 1], t[i]);
    for (const o of e) Tm(t[i - 1], t[i], o) && (n += Lm);
  }
  return n;
}
function id(t, e) {
  const n = t.pt, i = e.pt, o = ra[t.side], s = ra[e.side], r = { x: n.x + o.x * ve, y: n.y + o.y * ve }, l = { x: i.x + s.x * ve, y: i.y + s.y * ve }, a = [t.rect, e.rect].filter((k) => !!k), c = (k, M) => [.../* @__PURE__ */ new Set([
    (r[k] + l[k]) / 2,
    r[k],
    l[k],
    n[k],
    i[k],
    ...a.flatMap((x) => [x[k] - ve, x[k] + x[M] + ve]),
    Math.min(r[k], l[k]) - ve,
    Math.max(r[k], l[k]) + ve
  ])], f = c("x", "w"), h = c("y", "h"), u = o.x === 0, p = s.x === 0, m = (u ? h : f).filter((k) => (k - (u ? n.y : n.x)) * (u ? o.y : o.x) >= ve - 1e-9), v = (p ? h : f).filter((k) => (k - (p ? i.y : i.x)) * (p ? s.y : s.x) >= ve - 1e-9);
  let w = null, b = 1 / 0;
  const y = (k) => {
    const M = Pm(k, o, s);
    if (!M) return;
    const x = Vm(M, a);
    x < b - 1e-6 && (w = M, b = x);
  };
  if (u && p)
    for (const k of m) for (const M of f) for (const x of v)
      y([n, { x: n.x, y: k }, { x: M, y: k }, { x: M, y: x }, { x: i.x, y: x }, i]);
  else if (!u && !p)
    for (const k of m) for (const M of h) for (const x of v)
      y([n, { x: k, y: n.y }, { x: k, y: M }, { x, y: M }, { x, y: i.y }, i]);
  else if (u)
    for (const k of m) for (const M of v)
      y([n, { x: n.x, y: k }, { x: M, y: k }, { x: M, y: i.y }, i]);
  else
    for (const k of m) for (const M of v)
      y([n, { x: k, y: n.y }, { x: k, y: M }, { x: i.x, y: M }, i]);
  return w ?? [n, r, u ? { x: r.x, y: l.y } : { x: l.x, y: r.y }, l, i];
}
function od(t, e, n) {
  const i = Ne(t, e, n), o = i.x + (i.w - (3 * Zo + 2 * sa)) / 2, s = i.y + Bi + 1;
  return ["A", "0", "B"].map((r, l) => ({
    position: r,
    rect: { x: o + l * (Zo + sa), y: s, w: Zo, h: Ri - 2 }
  }));
}
function Hm(t) {
  const { x: e, y: n, w: i, h: o } = t;
  return Rn(t) ? [{ end: "start", a: { x: e, y: n }, b: { x: e, y: n + o } }, { end: "end", a: { x: e + i, y: n }, b: { x: e + i, y: n + o } }] : [{ end: "start", a: { x: e, y: n }, b: { x: e + i, y: n } }, { end: "end", a: { x: e, y: n + o }, b: { x: e + i, y: n + o } }];
}
function Ts(t, e, n, i) {
  const o = [...t.blocks].reverse();
  for (const f of o) {
    if (f.kind !== "transfer") continue;
    const h = od(f, i, t).find((u) => Go(e, u.rect, 0));
    if (h) return { kind: "chip", block: f.id, position: h.position };
  }
  let s = null, r = 1 / 0;
  for (const f of o)
    for (const h of Lo(t, f, i)) {
      const u = z(e, h.pt);
      u <= Zn + n && u < r && (s = { kind: "port", block: f.id, port: h.name }, r = u);
    }
  if (s) return s;
  for (const f of o) {
    if (f.kind !== "bus") continue;
    let h = null, u = 1 / 0;
    for (const p of Hm(f)) {
      const m = be(e, p.a, p.b);
      m <= n && m < u && (h = { kind: "bus-end", id: f.id, end: p.end }, u = m);
    }
    if (h) return h;
  }
  for (const f of o) {
    if (f.kind !== "bus" || !Go(e, Ne(f, i, t), n)) continue;
    const h = Rn(f) ? (e.x - f.x) / f.w : (e.y - f.y) / f.h;
    return { kind: "bus", id: f.id, at: ed(h) };
  }
  let l = null, a = 1 / 0;
  for (const f of t.wires) {
    const h = nd(t, f, i);
    if (!h) continue;
    const u = id(h.a, h.b);
    for (let p = 1; p < u.length; p++) {
      const m = be(e, u[p - 1], u[p]);
      m <= n && m < a && (l = { kind: "wire", id: f.id }, a = m);
    }
  }
  if (l) return l;
  const c = o.find((f) => f.kind !== "bus" && Go(e, Ne(f, i, t), 0));
  return c ? { kind: "block", id: c.id } : null;
}
function zm(t, e) {
  if (!t.blocks.length) return null;
  let n = 1 / 0, i = 1 / 0, o = -1 / 0, s = -1 / 0;
  for (const r of t.blocks) {
    const l = Ne(r, e, t);
    n = Math.min(n, l.x), i = Math.min(i, l.y), o = Math.max(o, l.x + l.w), s = Math.max(s, l.y + l.h);
  }
  return { x: n, y: i, w: o - n, h: s - i };
}
var sd = "M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z", Rm = "M16 20H8V6H16M16.67 4H15V2H9V4H7.33C6.6 4 6 4.6 6 5.33V20.67C6 21.4 6.6 22 7.33 22H16.67C17.41 22 18 21.41 18 20.67V5.33C18 4.6 17.4 4 16.67 4M15 16H9V19H15V16M15 7H9V10H15V7M15 11.5H9V14.5H15V11.5Z", Bm = "M12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6A6,6 0 0,1 18,12A6,6 0 0,1 12,18M20,15.31L23.31,12L20,8.69V4H15.31L12,0.69L8.69,4H4V8.69L0.69,12L4,15.31V20H8.69L12,23.31L15.31,20H20V15.31Z", Fm = "M8,9H11V4H13V9H16L20,17H4L8,9M14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18H14Z", Um = "M17,19H7V5H17M17,1H7C5.89,1 5,1.89 5,3V21A2,2 0 0,0 7,23H17A2,2 0 0,0 19,21V3C19,1.89 18.1,1 17,1Z", Wm = "M11,2V22C5.9,21.5 2,17.2 2,12C2,6.8 5.9,2.5 11,2M13,2V11H22C21.5,6.2 17.8,2.5 13,2M13,13V22C17.7,21.5 21.5,17.8 22,13H13Z", jm = "M8,3A2,2 0 0,0 6,5V9A2,2 0 0,1 4,11H3V13H4A2,2 0 0,1 6,15V19A2,2 0 0,0 8,21H10V19H8V14A2,2 0 0,0 6,12A2,2 0 0,0 8,10V5H10V3M16,3A2,2 0 0,1 18,5V9A2,2 0 0,0 20,11H21V13H20A2,2 0 0,0 18,15V19A2,2 0 0,1 16,21H14V19H16V14A2,2 0 0,1 18,12A2,2 0 0,1 16,10V5H14V3H16Z", qm = "M21.4 7.5C22.2 8.3 22.2 9.6 21.4 10.3L18.6 13.1L10.8 5.3L13.6 2.5C14.4 1.7 15.7 1.7 16.4 2.5L18.2 4.3L21.2 1.3L22.6 2.7L19.6 5.7L21.4 7.5M15.6 13.3L14.2 11.9L11.4 14.7L9.3 12.6L12.1 9.8L10.7 8.4L7.9 11.2L6.4 9.8L3.6 12.6C2.8 13.4 2.8 14.7 3.6 15.4L5.4 17.2L1.4 21.2L2.8 22.6L6.8 18.6L8.6 20.4C9.4 21.2 10.7 21.2 11.4 20.4L14.2 17.6L12.8 16.2L15.6 13.3Z", la = "M21,16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V7.5C3,7.12 3.21,6.79 3.53,6.62L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.79,6.79 21,7.12 21,7.5V16.5M12,4.15L6.04,7.5L12,10.85L17.96,7.5L12,4.15M5,15.91L11,19.29V12.58L5,9.21V15.91M19,15.91V9.21L13,12.58V19.29L19,15.91Z", on = "M10.07,14.27C10.57,14.03 11.16,14.25 11.4,14.75L13.7,19.74L15.5,18.89L13.19,13.91C12.95,13.41 13.17,12.81 13.67,12.58L13.95,12.5L16.25,12.05L8,5.12V15.9L9.82,14.43L10.07,14.27M13.64,21.97C13.14,22.21 12.54,22 12.31,21.5L10.13,16.76L7.62,18.78C7.45,18.92 7.24,19 7,19A1,1 0 0,1 6,18V3A1,1 0 0,1 7,2C7.24,2 7.47,2.09 7.64,2.23L7.65,2.22L19.14,11.86C19.57,12.22 19.62,12.85 19.27,13.27C19.12,13.45 18.91,13.57 18.7,13.61L15.54,14.23L17.74,18.96C18,19.46 17.76,20.05 17.26,20.28L13.64,21.97Z", Zm = "M8,3C6.89,3 6,3.89 6,5V21H18V5C18,3.89 17.11,3 16,3H8M8,5H16V19H8V5M13,11V13H15V11H13Z", Gm = "M12,3C10.89,3 10,3.89 10,5H3V19H2V21H22V19H21V5C21,3.89 20.11,3 19,3H12M12,5H19V19H12V5M5,11H7V13H5V11Z", Km = "M1,11H3.17C3.58,9.83 4.69,9 6,9C6.65,9 7.25,9.21 7.74,9.56L14.44,4.87L15.58,6.5L8.89,11.2C8.96,11.45 9,11.72 9,12A3,3 0 0,1 6,15C4.69,15 3.58,14.17 3.17,13H1V11M23,11V13H20.83C20.42,14.17 19.31,15 18,15A3,3 0 0,1 15,12A3,3 0 0,1 18,9C19.31,9 20.42,9.83 20.83,11H23M6,11A1,1 0 0,0 5,12A1,1 0 0,0 6,13A1,1 0 0,0 7,12A1,1 0 0,0 6,11M18,11A1,1 0 0,0 17,12A1,1 0 0,0 18,13A1,1 0 0,0 19,12A1,1 0 0,0 18,11Z", Xm = "M20.83 11A3 3 0 0 0 15.18 11H8.82A3 3 0 0 0 3.17 11H1V13H3.17A3 3 0 0 0 8.82 13H15.18A3 3 0 0 0 20.83 13H23V11M6 13A1 1 0 1 1 7 12A1 1 0 0 1 6 13M18 13A1 1 0 1 1 19 12A1 1 0 0 1 18 13Z", rd = "M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z", Ym = "M10,5V10H9V5H5V13H9V12H10V17H9V14H5V19H12V17H13V19H19V17H21V21H3V3H21V15H19V10H13V15H12V9H19V5H10Z", Qm = "M13 5C15.21 5 17 6.79 17 9C17 10.5 16.2 11.77 15 12.46V11.24C15.61 10.69 16 9.89 16 9C16 7.34 14.66 6 13 6S10 7.34 10 9C10 9.89 10.39 10.69 11 11.24V12.46C9.8 11.77 9 10.5 9 9C9 6.79 10.79 5 13 5M20 20.5C19.97 21.32 19.32 21.97 18.5 22H13C12.62 22 12.26 21.85 12 21.57L8 17.37L8.74 16.6C8.93 16.39 9.2 16.28 9.5 16.28H9.7L12 18V9C12 8.45 12.45 8 13 8S14 8.45 14 9V13.47L15.21 13.6L19.15 15.79C19.68 16.03 20 16.56 20 17.14V20.5M20 2H4C2.9 2 2 2.9 2 4V12C2 13.11 2.9 14 4 14H8V12L4 12L4 4H20L20 12H18V14H20V13.96L20.04 14C21.13 14 22 13.09 22 12V4C22 2.9 21.11 2 20 2Z", Jm = "M19 17C20.21 17 22 16.2 22 14S20.21 11 19 11H17V9H19C21.2 9 22 7.21 22 6C22 3.8 20.21 3 19 3H17V2H16V3H8V2H7V3H2V5H7V7H5C3.79 7 2 7.8 2 10S3.79 13 5 13H7V15H5C3.79 15 2 15.8 2 18S3.79 21 5 21H7V22H8V21H16V22H17V21H22V19H17V17H19M19 13C19.45 13 20 13.19 20 14S19.45 15 19 15H17V13H19M16 11H8V9H16V11M19 5C19.45 5 20 5.2 20 6C20 6.45 19.81 7 19 7H17V5H19M8 5H16V7H8V5M5 11C4.55 11 4 10.81 4 10S4.55 9 5 9H7V11H5M8 13H16V15H8V13M5 19C4.55 19 4 18.81 4 18S4.55 17 5 17H7V19H5M16 19H8V17H16V19Z", ld = "M8 6V18H16V6H8M14 10H10V8H14V10M19.4 1.6C19 1.2 18.5 1 18 1H6C5.5 1 5 1.2 4.6 1.6C4.2 2 4 2.5 4 3V21C4 21.5 4.2 22 4.6 22.4C5 22.8 5.5 23 6 23H18C18.5 23 19 22.8 19.4 22.4C19.8 22 20 21.5 20 21V3C20 2.5 19.8 2 19.4 1.6M18 21H6V3H18V21Z", eg = "M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z", tg = "M12,11.5A2.5,2.5 0 0,1 9.5,9A2.5,2.5 0 0,1 12,6.5A2.5,2.5 0 0,1 14.5,9A2.5,2.5 0 0,1 12,11.5M12,2A7,7 0 0,0 5,9C5,14.25 12,22 12,22C12,22 19,14.25 19,9A7,7 0 0,0 12,2Z", ad = "M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z", ng = "M16,7V3H14V7H10V3H8V7H8C7,7 6,8 6,9V14.5L9.5,18V21H14.5V18L18,14.5V9C18,8 17,7 16,7Z", ig = "M12 10C12 9.35 11.57 8.7 11 8.32C10.7 8.12 10.35 8 10 8V4H8V8H4V4H2V8C1 8 0 9 0 10V15.5L3.5 19V22H8.5V19L12 15.5V10M12.33 4C12.22 4 12.11 4 12 4.04V6.59C12.3 6.77 12.56 7 12.79 7.21C13.44 7.87 14 8.85 14 10V16.33L11 19.33V20.67C11 21.4 11.6 22 12.33 22H21.67C22 22 22.36 21.86 22.61 21.61C22.86 21.36 23 21 23 20.67V5.33C23 4.6 22.4 4 21.67 4H20V2H14V4H12.33Z", cd = "M7.5,10.5A1.5,1.5 0 0,1 9,12A1.5,1.5 0 0,1 7.5,13.5C6.66,13.5 6,12.83 6,12A1.5,1.5 0 0,1 7.5,10.5M16.5,10.5A1.5,1.5 0 0,1 18,12A1.5,1.5 0 0,1 16.5,13.5A1.5,1.5 0 0,1 15,12A1.5,1.5 0 0,1 16.5,10.5M4.22,2H19.78C21,2 22,3 22,4.22V19.78A2.22,2.22 0 0,1 19.78,22H4.22C3,22 2,21 2,19.78V4.22A2.22,2.22 0 0,1 4.22,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4Z", og = "M4,9C5.31,9 6.42,9.83 6.83,11H17.17C17.58,9.83 18.69,9 20,9A3,3 0 0,1 23,12A3,3 0 0,1 20,15C18.69,15 17.58,14.17 17.17,13H6.83C6.42,14.17 5.31,15 4,15A3,3 0 0,1 1,12A3,3 0 0,1 4,9Z", sg = "M17.5 15.5C17.5 16.61 16.61 17.5 15.5 17.5S13.5 16.61 13.5 15.5 14.4 13.5 15.5 13.5 17.5 14.4 17.5 15.5M8.5 13.5C7.4 13.5 6.5 14.4 6.5 15.5S7.4 17.5 8.5 17.5 10.5 16.61 10.5 15.5 9.61 13.5 8.5 13.5M23 15V18C23 18.55 22.55 19 22 19H21V20C21 21.11 20.11 22 19 22H5C3.9 22 3 21.11 3 20V19H2C1.45 19 1 18.55 1 18V15C1 14.45 1.45 14 2 14H3C3 10.13 6.13 7 10 7H11V5.73C10.4 5.39 10 4.74 10 4C10 2.9 10.9 2 12 2S14 2.9 14 4C14 4.74 13.6 5.39 13 5.73V7H14C17.87 7 21 10.13 21 14H22C22.55 14 23 14.45 23 15M21 16H19V14C19 11.24 16.76 9 14 9H10C7.24 9 5 11.24 5 14V16H3V17H5V20H19V17H21V16Z", ud = "M3.33 16H11V13H4L3.33 16M13 16H20.67L20 13H13V16M21.11 18H13V22H22L21.11 18M2 22H11V18H2.89L2 22M11 8H13V11H11V8M15.76 7.21L17.18 5.79L19.3 7.91L17.89 9.33L15.76 7.21M4.71 7.91L6.83 5.79L8.24 7.21L6.12 9.33L4.71 7.91M3 2H6V4H3V2M18 2H21V4H18V2M12 7C14.76 7 17 4.76 17 2H7C7 4.76 9.24 7 12 7Z", rg = "M13,14C9.64,14 8.54,15.35 8.18,16.24C9.25,16.7 10,17.76 10,19A3,3 0 0,1 7,22A3,3 0 0,1 4,19C4,17.69 4.83,16.58 6,16.17V7.83C4.83,7.42 4,6.31 4,5A3,3 0 0,1 7,2A3,3 0 0,1 10,5C10,6.31 9.17,7.42 8,7.83V13.12C8.88,12.47 10.16,12 12,12C14.67,12 15.56,10.66 15.85,9.77C14.77,9.32 14,8.25 14,7A3,3 0 0,1 17,4A3,3 0 0,1 20,7C20,8.34 19.12,9.5 17.91,9.86C17.65,11.29 16.68,14 13,14M7,18A1,1 0 0,0 6,19A1,1 0 0,0 7,20A1,1 0 0,0 8,19A1,1 0 0,0 7,18M7,4A1,1 0 0,0 6,5A1,1 0 0,0 7,6A1,1 0 0,0 8,5A1,1 0 0,0 7,4M17,6A1,1 0 0,0 16,7A1,1 0 0,0 17,8A1,1 0 0,0 18,7A1,1 0 0,0 17,6Z", lg = "M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z", ag = "M20 2H4C2.9 2 2 2.9 2 4V20C2 21.11 2.9 22 4 22H20C21.11 22 22 21.11 22 20V4C22 2.9 21.11 2 20 2M4 6L6 4H10.9L4 10.9V6M4 13.7L13.7 4H18.6L4 18.6V13.7M20 18L18 20H13.1L20 13.1V18M20 10.3L10.3 20H5.4L20 5.4V10.3Z", cg = "M10 13V5C10 3.34 8.66 2 7 2S4 3.34 4 5V13C1.79 14.66 1.34 17.79 3 20S7.79 22.66 10 21 12.66 16.21 11 14C10.72 13.62 10.38 13.28 10 13M7 4C7.55 4 8 4.45 8 5V8H6V5C6 4.45 6.45 4 7 4M18 7C18 7 14 11.34 14 14.07C14 19.31 22 19.31 22 14.07C22 11.34 18 7 18 7Z", ug = "M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z", dg = "M15 3H9V1H15V3M11 14H13V8H11V14M19 13C19.7 13 20.36 13.13 21 13.35C21 13.23 21 13.12 21 13C21 10.88 20.26 8.93 19.03 7.39L20.45 5.97C20 5.46 19.55 5 19.04 4.56L17.62 6C16.07 4.74 14.12 4 12 4C7.03 4 3 8.03 3 13S7.03 22 12 22C12.59 22 13.16 21.94 13.71 21.83C13.4 21.25 13.18 20.6 13.08 19.91C12.72 19.96 12.37 20 12 20C8.13 20 5 16.87 5 13S8.13 6 12 6 19 9.13 19 13M17 16V22L22 19L17 16Z", hg = "M18.4 1.6C18 1.2 17.5 1 17 1H7C6.5 1 6 1.2 5.6 1.6C5.2 2 5 2.5 5 3V21C5 21.5 5.2 22 5.6 22.4C6 22.8 6.5 23 7 23H17C17.5 23 18 22.8 18.4 22.4C18.8 22 19 21.5 19 21V3C19 2.5 18.8 2 18.4 1.6M16 7C16 7.6 15.6 8 15 8H9C8.4 8 8 7.6 8 7V5C8 4.4 8.4 4 9 4H15C15.6 4 16 4.4 16 5V7Z", fg = "M4 22H2V2H4M22 2H20V22H22M17.24 5.34L13.24 9.34A3 3 0 0 0 9.24 13.34L5.24 17.34L6.66 18.76L10.66 14.76A3 3 0 0 0 14.66 10.76L18.66 6.76Z", pg = "M2,2V8H4.28L5.57,16H4V22H10V20.06L15,20.05V22H21V16H19.17L20,9H22V3H16V6.53L14.8,8H9.59L8,5.82V2M4,4H6V6H4M18,5H20V7H18M6.31,8H7.11L9,10.59V14H15V10.91L16.57,9H18L17.16,16H15V18.06H10V16H7.6M11,10H13V12H11M6,18H8V20H6M17,18H19V20H17", mg = "M2,2H8V4H16V2H22V8H20V16H22V22H16V20H8V22H2V16H4V8H2V2M16,8V6H8V8H6V16H8V18H16V16H18V8H16M4,4V6H6V4H4M18,4V6H20V4H18M4,18V20H6V18H4M18,18V20H20V18H18Z", gg = "M3,16H12V21H3V16M2,10H8V15H2V10M9,10H15V15H9V10M16,10H22V15H16V10M13,16H21V21H13V16M3,4H11V9H3V4M12,4H21V9H12V4Z", bg = "M13 19V16H11V19H13M19.09 16.5L20.5 15.09L18.73 13.32L17.32 14.73L19.09 16.5M4.91 16.5L6.68 14.73L5.27 13.32L3.5 15.09L4.91 16.5M20 12C20 9.14 18.5 6.5 16 5.07S10.5 3.64 8 5.07 4 9.14 4 12H20Z", dd = "M10 3.25C10 3.25 16 10 16 14C16 17.31 13.31 20 10 20S4 17.31 4 14C4 10 10 3.25 10 3.25M20 7V13H18V7H20M18 17H20V15H18V17Z", wg = "M8 2C6.89 2 6 2.89 6 4V16C6 17.11 6.89 18 8 18H9V20H6V22H9C10.11 22 11 21.11 11 20V18H13V20C13 21.11 13.89 22 15 22H18V20H15V18H16C17.11 18 18 17.11 18 16V4C18 2.89 17.11 2 16 2H8M12 4.97A2 2 0 0 1 14 6.97A2 2 0 0 1 12 8.97A2 2 0 0 1 10 6.97A2 2 0 0 1 12 4.97M10 14.5H14V16H10V14.5Z", vg = "M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z", $g = "M21 20V2H3V20H1V23H23V20M19 4V11H13V4M5 4H11V11H5M5 20V13H11V20M13 20V13H19V20Z";
const Pe = "non-scaling-stroke", Bn = "system-ui, sans-serif", yg = 13, gn = 9, kg = 11, aa = 18, Xo = 12, Yo = 11, ni = 13, xg = 3, yi = 10, ca = 4.5, Mg = 12, _g = 11.5, Or = 10, Qo = 10.5, Ag = 6, Sg = {
  IN: ng,
  OUT: cd,
  BAT: ig,
  PV: ud
}, ua = { dead: 0, nodata: 1, idle: 2, live: 3 };
function _e(t) {
  if (t == null || !Number.isFinite(t)) return "—";
  const e = Math.round(t);
  if (e === 0) return "0 W";
  const n = t < 0 ? "−" : "";
  return Math.abs(e) < 1e3 ? `${n}${Math.abs(e)} W` : `${n}${(Math.abs(t) / 1e3).toFixed(2)} kW`;
}
const Bt = (t, e) => t == null || !Number.isFinite(t) ? "—" : `${Math.round(t)} ${e}`;
function Lg(t) {
  return t ? t.state === "dead" ? "dead" : t.power === null ? "nodata" : Math.abs(t.power) >= 1 ? "live" : "idle" : "nodata";
}
function Gn(t, e) {
  return { live: e.powerLive, idle: e.powerIdle, dead: e.powerDead, nodata: e.powerNoData }[t];
}
const Cg = () => typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches, Ig = _`<animate attributeName="stroke-opacity" values="0.12;0.3;0.12" dur="3s" repeatCount="indefinite"></animate>`, hd = (t, e, n, i) => _`<path class=${t} d=${e} fill="none"
  stroke=${n} stroke-width="8" stroke-opacity="0.2" stroke-linejoin="round" stroke-linecap="round"
  vector-effect=${Pe}>${i ? $ : Ig}</path>`, fd = (t) => `M${t.map((e) => `${e.x} ${e.y}`).join("L")}`, qt = (t, e, n, i) => _`<path d=${t} fill=${i} transform=${`translate(${e.x - n / 2} ${e.y - n / 2}) scale(${n / 24})`}></path>`;
function Dg(t, e) {
  var c;
  const n = (c = t.live) == null ? void 0 : c.power;
  if (n == null || Math.abs(n) < 1) return null;
  const i = (f) => "block" in f ? Zn : gn, o = t.pts[0], s = t.pts[t.pts.length - 1], r = yi / 2 / e.scale, l = 3 / e.scale, a = t.pts.slice(1).map((f, h) => ({ p: t.pts[h], q: f, len: Math.abs(f.x - t.pts[h].x) + Math.abs(f.y - t.pts[h].y) })).sort((f, h) => h.len - f.len);
  for (const { p: f, q: h, len: u } of a) {
    if (u < 2 * r + 2 * l) continue;
    const p = { x: (f.x + h.x) / 2, y: (f.y + h.y) / 2 }, m = (w, b) => Math.hypot(p.x - w.x, p.y - w.y) >= b + r + l;
    if (!m(o, i(t.w.from)) || !m(s, i(t.w.to))) continue;
    const v = Math.atan2(h.y - f.y, h.x - f.x) * 180 / Math.PI + (n < 0 ? 180 : 0);
    return { at: p, deg: ((v + 180) % 360 + 360) % 360 - 180 };
  }
  return null;
}
function Eg(t, e, n) {
  var c;
  const i = e.palette, o = Gn(t.style, i), s = fd(t.pts), r = ((c = e.selection) == null ? void 0 : c.kind) === "powerWire" && e.selection.id === t.w.id, l = { live: 2.5, idle: 1.5, dead: 1.25, nodata: 1.5 }[t.style], a = Dg(t, e);
  return _`<g data-wire=${t.w.id}>
    ${r ? _`<path class="wire-selection" d=${s} fill="none" stroke=${i.selection} stroke-width="9"
      stroke-dasharray="4 3" stroke-opacity="0.8" vector-effect=${Pe}></path>` : $}
    ${t.style === "live" ? hd("glow", s, o, n) : $}
    <path class=${`wire ${t.style}`} d=${s} fill="none" stroke=${o} stroke-width=${l}
      stroke-dasharray=${t.style === "nodata" ? "5 4" : $} stroke-linejoin="round" vector-effect=${Pe}></path>
    ${a ? _`<path class="arrow" d=${`M${yi / 2} 0L${-yi / 2} ${-ca}L${-yi / 2} ${ca}Z`}
      fill=${o} transform=${`translate(${a.at.x} ${a.at.y}) rotate(${a.deg}) scale(${1 / e.scale})`}></path>` : $}
  </g>`;
}
function Og(t, e, n) {
  const i = Sg[t.name];
  return _`<g class="port" data-port=${t.name}>
    <title>${t.name}</title>
    <circle cx=${t.pt.x} cy=${t.pt.y} r=${Zn} fill=${n.portFill}
      stroke=${e ? Gn(e, n) : n.blockStroke} stroke-width="1.5" vector-effect=${Pe}></circle>
    ${i ? qt(i, t.pt, yg, n.portIcon) : _`<text x=${t.pt.x} y=${t.pt.y} text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700"
        fill=${n.portIcon} font-family=${Bn}>${t.name}</text>`}
  </g>`;
}
function Ng(t, e) {
  const n = Math.max(4, Math.floor(e / (Or * 0.55)));
  return t.length <= n ? t : `${t.slice(0, n - 1)}…`;
}
function Pg(t, e, n, i) {
  const o = e.map((l) => {
    const a = t.blocks.find((c) => c.id === l);
    return a ? So(a, n) || d(`power.kind.${a.kind}`) : l;
  }), s = d("power.absorbed.one");
  return { kind: "text", value: o.length === 1 ? s.replace("{name}", Ng(o[0], i - 12 - s.replace("{name}", "").length * Or * 0.55)) : d("power.absorbed.many").replace("{n}", String(o.length)), small: !0, title: o.join(", ") };
}
function Tg(t, e, n, i, o, s) {
  var a;
  const r = () => ({ kind: "text", value: _e(i == null ? void 0 : i.power) }), l = (c) => ({ kind: "switch", state: i == null ? void 0 : i.switch, controllable: c });
  switch (e.kind) {
    case "grid":
      return e.voltage ? [r(), { kind: "text", value: Bt(i == null ? void 0 : i.voltage, "V") }] : [r()];
    case "device": {
      const c = n.device(e.deviceId);
      if (!c) return [{ kind: "text", value: d("power.missing"), fill: o.blockInvalid }];
      const f = c.bindings ?? {}, h = Yt(c), u = [];
      return h ? (f.power_in && u.push({ kind: "text", label: d("power.in"), value: _e(i == null ? void 0 : i.power_in) }), f.power_out && u.push({ kind: "text", label: d("power.out"), value: _e(i == null ? void 0 : i.power_out) })) : f.power && u.push(r()), f.voltage && u.push({ kind: "text", value: Bt(i == null ? void 0 : i.voltage, "V") }), f.control && u.push(l(gu(c))), h && u.push({ kind: "text", label: d("power.loss"), value: _e(i == null ? void 0 : i.loss) }), u;
    }
    case "battery":
      return [{ kind: "text", label: d("power.soc"), value: Bt(i == null ? void 0 : i.soc, "%") }, r()];
    case "pv":
      return [r()];
    case "transfer":
      return [{ kind: "chips" }];
    case "remainder":
      return (i == null ? void 0 : i.hint) === "disagree" ? [{ kind: "text", value: "—", note: d("power.hint.disagree"), fill: o.blockInvalid }] : (a = i == null ? void 0 : i.absorbed) != null && a.length ? [r(), Pg(t, i.absorbed, n, s)] : [r()];
    case "bus":
      return [];
  }
}
function Vg(t, e, n) {
  const i = t.state ?? "unknown", o = t.controllable ? 0 : Xo + 3, s = e.x - o / 2, r = `${d(`power.switch.${i}`)}${t.controllable ? "" : ` · ${d("power.readOnly")}`}`;
  return _`<g class="switch" data-state=${i} opacity=${i === "unknown" ? "0.45" : $}>
    <title>${r}</title>
    ${qt(
    i === "on" ? Xm : Km,
    { x: s, y: e.y },
    aa,
    i === "on" ? n.blockName : n.blockValue
  )}
    ${t.controllable ? $ : qt(eg, { x: s + aa / 2 + 3 + Xo / 2, y: e.y + 1 }, Xo, n.blockValue)}
  </g>`;
}
function da(t, e, n) {
  switch (e) {
    case "top":
      return n.x - t.x;
    case "right":
      return t.w + (n.y - t.y);
    case "bottom":
      return t.w + t.h + (t.x + t.w - n.x);
    case "left":
      return 2 * t.w + t.h + (t.y + t.h - n.y);
  }
}
function Hg(t, e, n) {
  const i = 2 * (t.w + t.h), o = da(t, e.side, e.pt), s = ((da(t, n.side, n.pt) - o) % i + i) % i, r = s <= i / 2 ? 1 : -1, l = r > 0 ? s : i - s, c = [
    { t: 0, pt: { x: t.x, y: t.y } },
    { t: t.w, pt: { x: t.x + t.w, y: t.y } },
    { t: t.w + t.h, pt: { x: t.x + t.w, y: t.y + t.h } },
    { t: 2 * t.w + t.h, pt: { x: t.x, y: t.y + t.h } }
  ].map((f) => ({ c: f, d: ((f.t - o) * r % i + i) % i })).filter(({ d: f }) => f > 0 && f < l).sort((f, h) => f.d - h.d).map(({ c: f }) => f.pt);
  return [e.pt, ...c, n.pt];
}
function zg(t, e, n, i, o, s) {
  const r = n == null ? void 0 : n.position;
  if (r !== "A" && r !== "B") return $;
  const l = Lo(t, e, i.geo), a = l.find((p) => p.name === r), c = l.find((p) => p.name === (e.form === "2in1out" ? "OUT" : "IN"));
  if (!a || !c) return $;
  const f = o(c.name) ?? "nodata", h = Gn(f, i.palette), u = fd(Hg(Ne(e, i.geo, t), a, c));
  return _`${f === "live" ? hd("ts-glow", u, h, s) : $}
    <path class="ts-path" d=${u} fill="none" stroke=${h} stroke-width="3" stroke-dasharray=${f === "nodata" ? "5 4" : $}
      stroke-linejoin="round" stroke-linecap="round" vector-effect=${Pe}></path>`;
}
function Rg(t, e, n, i) {
  const o = i.palette;
  return od(e, i.geo, t).map(({ position: s, rect: r }) => {
    const l = (n == null ? void 0 : n.position) === s;
    return _`<g class=${l ? "chip current" : "chip"} data-position=${s} style="cursor:pointer">
      <rect x=${r.x} y=${r.y} width=${r.w} height=${r.h} rx="3" fill=${l ? o.accent : "none"}
        stroke=${l ? o.accent : o.blockStroke} stroke-width="1" vector-effect=${Pe}></rect>
      <text x=${r.x + r.w / 2} y=${r.y + r.h / 2} text-anchor="middle" dominant-baseline="central" font-size="11"
        font-weight="700" fill=${l ? o.accentText : o.blockValue} font-family=${Bn}>${s}</text>
    </g>`;
  });
}
function Bg(t) {
  const e = /^unavailable:(.*)$/.exec(t);
  return e ? d("power.alert.unavailable").replace("{entity}", e[1]) : t === "missing-device" ? d("power.alert.missingDevice") : t === "disagree" ? d("power.alert.disagree") : t;
}
function Fg(t, e, n, i) {
  const o = xg + ni / 2, s = [
    { x: e.x + e.w - o, y: e.y + o },
    { x: e.x + e.w - o, y: e.y + e.h - o },
    { x: e.x + o, y: e.y + e.h - o },
    { x: e.x + o, y: e.y + o }
  ], r = (a) => n.every(({ pt: c }) => {
    const f = Math.max(Math.abs(c.x - a.x) - ni / 2, 0), h = Math.max(Math.abs(c.y - a.y) - ni / 2, 0);
    return Math.hypot(f, h) > Zn;
  }), l = s.find(r) ?? s[0];
  return _`<g class="alert"><title>${t.map(Bg).join(`
`)}</title>
    ${qt(sd, l, ni, i.blockInvalid)}</g>`;
}
function Ug(t, e, n, i, o) {
  var v, w;
  const s = n.palette, r = Ne(e, n.geo, t), l = (v = n.frame) == null ? void 0 : v.blocks[e.id], a = e.kind === "device" ? n.geo.device(e.deviceId) : void 0, c = e.kind === "device" && !a, f = r.x + r.w / 2, h = So(e, n.geo) || d(`power.kind.${e.kind}`), u = Tg(t, e, n.geo, l, s, r.w), p = e.kind === "remainder", m = Lo(t, e, n.geo);
  return _`<g class=${`block block-${e.kind}${c ? " missing" : ""}`} data-id=${e.id}>
    <rect class="body" x=${r.x} y=${r.y} width=${r.w} height=${r.h} rx="4" fill=${s.blockFill}
      stroke=${p ? s.powerRemainder : s.blockStroke} stroke-width=${p ? 1.5 : 1.25}
      stroke-dasharray=${p ? "6 4" : $} vector-effect=${Pe}></rect>
    ${e.kind === "transfer" ? zg(t, e, l, n, (b) => i(e.id, b), o) : $}
    ${a && a.placement.mode !== "none" ? _`<g class="pin"><title>${d("power.planDevice")}</title>
      ${qt(tg, { x: r.x + 4 + Yo / 2, y: r.y + 4 + Yo / 2 }, Yo, s.blockValue)}</g>` : $}
    <text class="name" x=${f} y=${r.y + Bi - 11.5} text-anchor="middle" dominant-baseline="central"
      font-size=${Mg} font-weight="600" fill=${s.blockName} font-family=${Bn}>${h}</text>
    ${u.map((b, y) => {
    const k = r.y + Bi + y * Ri + Ri / 2;
    if (b.kind === "chips") return e.kind === "transfer" ? Rg(t, e, l, n) : $;
    if (b.kind === "switch") return Vg(b, { x: f, y: k }, s);
    const M = b.fill ?? s.blockValue, x = b.label ? _`<tspan>${b.label} </tspan>` : $, S = b.note ? _`<tspan> ${b.note}</tspan>` : $;
    return _`<text x=${f} y=${k} text-anchor="middle" dominant-baseline="central" font-size=${b.small ? Or : _g}
        fill=${M} font-family=${Bn}>${b.title ? _`<title>${b.title}</title>` : $}${x}<tspan
        font-weight=${b.small ? $ : "600"}>${b.value}</tspan>${S}</text>`;
  })}
    ${(w = l == null ? void 0 : l.alert) != null && w.length ? Fg(l.alert, r, m, s) : $}
    ${m.map((b) => Og(b, i(e.id, b.name), s))}
  </g>`;
}
function Wg(t, e, n, i) {
  const o = i.palette, s = t.w >= t.h, r = s ? t.x : t.y, l = r + (s ? t.w : t.h), a = s ? t.h : t.w;
  let c = $;
  const f = t.name ?? "", h = Math.min(Qo, a - 4), u = h >= Ag, p = f.length * (u ? h : Qo) * 0.58 + 12;
  if (f) {
    const m = e.map((b) => s ? b.x : b.y).sort((b, y) => b - y);
    let v = { lo: 0, hi: -1 }, w = r;
    for (const b of [...m, l + gn]) {
      const y = Math.min(b - gn, l);
      y - w > v.hi - v.lo && (v = { lo: w, hi: y }), w = Math.max(w, b + gn);
    }
    if (v.hi - v.lo >= p) {
      const b = (v.lo + v.hi) / 2, y = s ? { x: b, y: u ? t.y + t.h / 2 : t.y - 7 } : { x: u ? t.x + t.w / 2 : t.x - 7, y: b };
      c = _`<text class="bus-name" x=${y.x} y=${y.y} text-anchor="middle" dominant-baseline="central"
        font-size=${u ? h : Qo} fill=${o.blockValue} font-family=${Bn}
        transform=${s ? $ : `rotate(-90 ${y.x} ${y.y})`}>${f}</text>`;
    }
  }
  return _`<g class="block block-bus" data-id=${t.id}>
    <rect class="body" x=${t.x} y=${t.y} width=${t.w} height=${t.h} rx="2" fill=${o.blockFill}
      stroke=${n ? Gn(n, o) : o.blockStroke} stroke-width="1.5" vector-effect=${Pe}></rect>
    ${c}
  </g>`;
}
function jg(t, e, n) {
  return _`<g class="terminal">
    <circle cx=${t.x} cy=${t.y} r=${gn} fill=${n.portFill} stroke=${Gn(e, n)} stroke-width="1.5"
      vector-effect=${Pe}></circle>
    ${qt(qm, t, kg, n.portIcon)}
  </g>`;
}
function qg(t, e) {
  const n = e.selection;
  if ((n == null ? void 0 : n.kind) !== "powerBlock") return $;
  const i = t.blocks.find((r) => r.id === n.id);
  if (!i) return $;
  const o = Ne(i, e.geo, t), s = 4 / e.scale;
  return _`<rect class="selection" x=${o.x - s} y=${o.y - s} width=${o.w + 2 * s} height=${o.h + 2 * s} rx="6"
    fill="none" stroke=${e.palette.selection} stroke-width="2" stroke-dasharray="4 3" vector-effect=${Pe}></rect>`;
}
function Zg(t, e) {
  var u;
  const n = e.preview.power ?? t, i = e.palette, o = [];
  for (const p of n.wires) {
    const m = nd(n, p, e.geo);
    if (!m) continue;
    const v = (u = e.frame) == null ? void 0 : u.wires[p.id];
    o.push({ w: p, a: m.a, b: m.b, pts: id(m.a, m.b), live: v, style: Lg(v) });
  }
  const s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), a = [];
  for (const p of o)
    for (const [m, v] of [[p.w.from, p.a], [p.w.to, p.b]]) {
      if ("block" in m) {
        s.set(`${m.block}:${m.port}`, p.style);
        continue;
      }
      const w = r.get(m.bus);
      (w === void 0 || ua[p.style] > ua[w]) && r.set(m.bus, p.style), l.set(m.bus, [...l.get(m.bus) ?? [], v.pt]), a.push({ at: v.pt, style: p.style });
    }
  const c = (p, m) => s.get(`${p}:${m}`), f = Cg(), h = e.preview.wireDraft;
  return _`<g class="power">
    <g class="buses">${n.blocks.map((p) => p.kind === "bus" ? Wg(p, l.get(p.id) ?? [], r.get(p.id), e) : $)}</g>
    <g class="wires">${o.map((p) => Eg(p, e, f))}</g>
    ${qg(n, e)}
    <g class="blocks">${n.blocks.map((p) => p.kind === "bus" ? $ : Ug(n, p, e, c, f))}</g>
    <g class="terminals">${a.map((p) => jg(p.at, p.style, i))}</g>
    ${h ? _`<line class="wire-draft" x1=${h.from.x} y1=${h.from.y} x2=${h.to.x} y2=${h.to.y}
      stroke=${h.ok ? i.selection : i.invalid} stroke-width="2" stroke-dasharray="6 4" vector-effect=${Pe}></line>` : $}
  </g>`;
}
const Zt = { nightBelow: 10, dayAbove: 50, sunNight: -6, sunDay: 3, debounce: 60 }, pd = 3600, Fn = (t) => typeof t == "number" && Number.isFinite(t);
function Gg(t) {
  const e = t.props.kind === "illuminance_sensor" ? t.props : {}, n = Zt, i = md(e.nightBelow, e.dayAbove), o = gd(e.sunNight, e.sunDay);
  return {
    nightBelow: i ? e.nightBelow ?? n.nightBelow : n.nightBelow,
    dayAbove: i ? e.dayAbove ?? n.dayAbove : n.dayAbove,
    sunNight: o ? e.sunNight ?? n.sunNight : n.sunNight,
    sunDay: o ? e.sunDay ?? n.sunDay : n.sunDay,
    debounce: bd(e.debounce) ? e.debounce ?? n.debounce : n.debounce
  };
}
function md(t, e) {
  if (t !== void 0 && !Fn(t) || e !== void 0 && !Fn(e)) return !1;
  const n = t ?? Zt.nightBelow, i = e ?? Zt.dayAbove;
  return n >= 0 && n < i;
}
function gd(t, e) {
  if (t !== void 0 && !Fn(t) || e !== void 0 && !Fn(e)) return !1;
  const n = t ?? Zt.sunNight, i = e ?? Zt.sunDay;
  return n < i;
}
const bd = (t) => t === void 0 || Number.isInteger(t) && t >= 0 && t <= pd, ha = (t, e, n) => t < e ? "night" : t > n ? "day" : "twilight";
function Kg(t, e) {
  var l, a, c, f;
  const n = Gg(t), i = (h) => {
    const u = h ? e == null ? void 0 : e[h] : void 0;
    return u && typeof u == "object" ? u : void 0;
  }, o = i((l = t.bindings) == null ? void 0 : l.illuminance);
  if (o && ((a = o.attributes) == null ? void 0 : a.unit_of_measurement) === "lx" && typeof o.state == "string" && o.state.trim() !== "") {
    const h = Number(o.state);
    if (Number.isFinite(h)) return { state: ha(h, n.nightBelow, n.dayAbove), lux: h };
  }
  const s = i((c = t.bindings) == null ? void 0 : c.sun), r = (f = s == null ? void 0 : s.attributes) == null ? void 0 : f.elevation;
  return s && s.state !== "unavailable" && s.state !== "unknown" && Fn(r) ? { state: ha(r, n.sunNight, n.sunDay), elevation: r } : { state: null };
}
const Xg = { W: 1, kW: 1e3, MW: 1e6, mW: 1e-3 };
function Nr(t) {
  const e = Math.max(0, Math.floor(t / 1e3));
  if (e < 60) return String(e);
  const n = (i) => String(i).padStart(2, "0");
  return e < 3600 ? `${Math.floor(e / 60)}:${n(e % 60)}` : `${Math.floor(e / 3600)}:${n(Math.floor(e / 60) % 60)}:${n(e % 60)}`;
}
const Vs = (t, e) => {
  const n = e ? t == null ? void 0 : t[e] : void 0;
  return n && typeof n == "object" && typeof n.state == "string" ? n : void 0;
};
function Yg(t, e) {
  var s;
  const n = Vs(t, e);
  if (!n || n.state.trim() === "") return;
  const i = Xg[((s = n.attributes) == null ? void 0 : s.unit_of_measurement) ?? ""], o = Number(n.state);
  return i === void 0 || !Number.isFinite(o) ? void 0 : o * i;
}
const Qg = (t) => {
  const e = t.last_changed ? Date.parse(t.last_changed) : NaN;
  return Number.isFinite(e) ? e : void 0;
};
function ki(t, e) {
  var p;
  const n = t.bindings ?? {}, i = t.props.kind;
  let o = "none", s = !1, r = !1, l;
  const a = (m, v, w) => {
    if (!m) return;
    l = Vs(e, m);
    const b = (l == null ? void 0 : l.state) ?? "";
    o = v.includes(b) ? "on" : w.includes(b) ? "off" : "no-data";
  }, c = ["on"], f = ["off"];
  switch (i) {
    case "ceiling_light":
    case "wall_light":
    case "exhaust_fan":
      s = !0;
    // falls through
    case "socket":
    case "equipment":
    case "virtual_switch": {
      r = !!n.control, a(n.control, c, f);
      break;
    }
    case "motion_sensor":
    case "leak_sensor": {
      s = !0, a(n[i === "motion_sensor" ? "motion" : "leak"], c, f), o === "on" && (o = "active");
      break;
    }
    case "wall_switch":
      a(n.state, c, f);
      break;
    // A speaker is on while its player plays.
    case "speaker": {
      if (!n.player) break;
      const m = (p = Vs(e, n.player)) == null ? void 0 : p.state;
      o = m === "playing" ? "on" : m === void 0 || m === "unavailable" || m === "unknown" ? "no-data" : "off";
      break;
    }
    // A valve may be a `switch` entity: the server maps open = on, closed = off.
    case "valve":
      a(n.state, ["open", "on"], ["closed", "off"]);
      break;
  }
  const h = { look: o };
  if (s && l && (o === "on" || o === "active")) {
    const m = Qg(l);
    m !== void 0 && (h.timerSince = m);
  }
  const u = Ie(t).some((m) => m.role === "power") ? Yg(e, n.power) : void 0;
  return u !== void 0 && Math.round(u) >= 1 && (o === "on" || !r) && (h.power = u), i === "illuminance_sensor" && (n.illuminance || n.sun) && (h.daylight = Jg(t, e)), h;
}
function Jg(t, e) {
  const n = Kg(t, e);
  if (n.state === null) return d("daylight.noData");
  const i = d(`daylight.${n.state}`);
  return "lux" in n ? `${i} ${Number(n.lux.toPrecision(6))} lx` : `${i} ${d("daylight.bySun")}`;
}
function wd(t, e, n) {
  const i = [];
  if (t.timerSince !== void 0) {
    const o = e.props.kind;
    i.push({ text: Nr(n - t.timerSince), tone: o === "motion_sensor" ? "motion" : o === "leak_sensor" ? "leak" : "device", id: "timer" });
  }
  return t.power !== void 0 && i.push({ text: _e(t.power), tone: "device", id: "power" }), t.daylight !== void 0 && i.push({ text: t.daylight, tone: "device", id: "daylight" }), i;
}
function xi(t) {
  const e = Math.max(0, Math.floor(t / 1e3));
  return e < 60 ? `${e} s` : Nr(e * 1e3);
}
const e1 = (t) => t < 1e3 ? "<1 s" : xi(Math.round(t / 1e3) * 1e3);
function t1(t, e) {
  return t.map(({ label: n, value: i, stats: o }) => {
    const s = `${n}  ${i}`;
    if (!o) return s;
    if (o.count <= 0 || o.last === null) return `${s} · ${d("power.hint.none")}`;
    const r = [s];
    if (o.period !== null && r.push(d("power.hint.every").replace("{period}", e1(o.period))), r.push(d("power.hint.last").replace("{age}", xi(e - o.last))), o.period !== null) {
      const l = o.last + o.period - e;
      r.push(l >= 0 ? d("power.hint.next").replace("{left}", xi(Math.ceil(l / 1e3) * 1e3)) : d("power.hint.overdue").replace("{over}", xi(-l)));
    }
    return r.join(" · ");
  });
}
const ii = 8, Ve = 4, n1 = 6.8, i1 = 17, o1 = 22, s1 = 12;
function r1(t) {
  return { w: Math.ceil(Math.max(0, ...t.map((e) => e.length)) * n1 + o1), h: t.length * i1 + s1 };
}
function l1(t, e, n) {
  const i = (f, h, u) => Math.max(h, Math.min(f, Math.max(h, u))), o = i(t.x + t.w / 2 - e.w / 2, Ve, n.w - e.w - Ve), s = i(t.y + t.h / 2 - e.h / 2, Ve, n.h - e.h - Ve), r = t.y + t.h + ii;
  if (r + e.h <= n.h - Ve) return { left: o, top: r };
  const l = t.y - ii - e.h;
  if (l >= Ve) return { left: o, top: l };
  const a = t.x + t.w + ii;
  if (a + e.w <= n.w - Ve) return { left: a, top: s };
  const c = t.x - ii - e.w;
  return c >= Ve ? { left: c, top: s } : { left: o, top: i(r, Ve, n.h - e.h - Ve) };
}
class vd extends Error {
  constructor(e = "Revision conflict") {
    super(e), this.name = "RevisionConflictError";
  }
}
async function Jo(t) {
  return (await t.connection.sendMessagePromise({
    type: "plan_studio/plans/list"
  })).plans;
}
async function a1(t) {
  return t.connection.sendMessagePromise({ type: "plan_studio/info" });
}
async function c1(t, e) {
  return (await t.sendMessagePromise({ type: "plan_studio/readings/get", entity_ids: e })).readings;
}
async function u1(t, e) {
  return (await t.connection.sendMessagePromise({
    type: "plan_studio/plans/get",
    plan_id: e
  })).plan;
}
async function d1(t, e, n, i = !1) {
  try {
    return (await t.connection.sendMessagePromise({
      type: "plan_studio/plans/save",
      plan: e,
      expected_revision: n,
      force: i
    })).revision;
  } catch (o) {
    throw typeof o == "object" && o !== null && o.code === "revision_conflict" ? new vd(o.message) : o;
  }
}
async function h1(t, e) {
  await t.connection.sendMessagePromise({
    type: "plan_studio/plans/delete",
    plan_id: e
  });
}
const f1 = 2e3, p1 = 200;
class m1 {
  constructor(e, n) {
    this.host = e, this.connection = n, this.stats = null, this.json = "", this.ids = [], this.timer = null, this.run = 0, this.asked = 0, this.applied = 0;
  }
  watch(e) {
    const n = e.slice(0, p1), i = JSON.stringify(n);
    i === this.json && this.timer !== null || (this.stop(), n.length !== 0 && (this.json = i, this.ids = n, this.timer = setInterval(() => {
      this.ask(this.run);
    }, f1), this.ask(this.run)));
  }
  stop() {
    this.timer !== null && clearInterval(this.timer), this.timer = null, this.run++, this.json = "", this.ids = [], this.stats = null;
  }
  async ask(e) {
    const n = this.connection();
    if (!n) return;
    const i = ++this.asked;
    try {
      const o = await c1(n, this.ids);
      if (e !== this.run || i < this.applied || !o || typeof o != "object") return;
      this.applied = i, this.stats = o, this.host.requestUpdate();
    } catch {
    }
  }
}
function g1(t, e) {
  var n, i;
  return e.domains.includes(t.domain) ? (n = e.plainDomains) != null && n.includes(t.domain) ? t.deviceClass === null && t.unit === null : e.deviceClasses ? t.deviceClass !== null ? e.deviceClasses.includes(t.deviceClass) : t.unit !== null && !!((i = e.units) != null && i.includes(t.unit)) : !0 : !1;
}
const fa = /* @__PURE__ */ new WeakMap();
function Pr(t, e, n) {
  let i = fa.get(t);
  i || fa.set(t, i = /* @__PURE__ */ new WeakMap());
  let o = i.get(e);
  o || i.set(e, o = [null, null]);
  const s = n ? 1 : 0;
  if (o[s]) return o[s];
  const r = [...t.entities.values()].filter((l) => {
    var a;
    return n ? e.domains.includes(l.domain) : g1(l, e) && !l.hidden && !l.disabled && (l.category === null || !!((a = e.categories) != null && a.includes(l.category)));
  });
  return r.sort((l, a) => l.name.localeCompare(a.name) || l.entityId.localeCompare(a.entityId)), o[s] = r, r;
}
function Mi(t, e) {
  const n = t.entities.get(e), i = n != null && n.deviceId ? t.devices.get(n.deviceId) : void 0, o = (n == null ? void 0 : n.areaId) ?? (i == null ? void 0 : i.areaId) ?? null, s = [o ? t.areas.get(o) : void 0, i == null ? void 0 : i.name].filter((r) => !!r);
  return { name: (n == null ? void 0 : n.name) ?? e, context: s.join(" ▸ ") || e };
}
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const oi = (t) => t ?? $;
var b1 = Object.defineProperty, Kn = (t, e, n, i) => {
  for (var o = void 0, s = t.length - 1, r; s >= 0; s--)
    (r = t[s]) && (o = r(e, n, o) || o);
  return o && b1(e, n, o), o;
};
const w1 = 100;
let v1 = 0;
const $1 = (t) => g`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${_`<path d=${t}></path>`}</svg>`, cl = class cl extends zt {
  constructor() {
    super(...arguments), this.value = null, this.label = "", this.isOpen = !1, this.query = "", this.active = 0, this.uid = `psc${v1++}`, this.shown = null, this.onOutside = (e) => {
      e.composedPath().includes(this) || this.close();
    };
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("pointerdown", this.onOutside, !0);
  }
  disconnectedCallback() {
    document.removeEventListener("pointerdown", this.onOutside, !0), super.disconnectedCallback();
  }
  close() {
    this.isOpen && (this.isOpen = !1, this.query = "");
  }
  openList() {
    this.isOpen = !0, this.query = "", this.active = 0, this.updateComplete.then(() => {
      var e;
      return (e = this.renderRoot.querySelector(".srch input")) == null ? void 0 : e.focus();
    });
  }
  pick(e) {
    this.close(), this.focusBox(), this.dispatchEvent(new CustomEvent("value-changed", { detail: { value: e }, bubbles: !0, composed: !0 }));
  }
  /** Search runs over all rows; at most MAX_ROWS are rendered. Cached per row inputs and query. */
  filtered() {
    const e = [...this.rowDeps(), this.query.trim().toLowerCase()], n = this.shown;
    if (n && n.deps.length === e.length && n.deps.every((l, a) => l === e[a])) return n.value;
    const i = e[e.length - 1], o = [];
    let s = !1;
    for (const l of this.allRows())
      if (!(i && !l.search.includes(i))) {
        if (o.length === w1) {
          s = !0;
          break;
        }
        o.push(l);
      }
    const r = { rows: o, more: s };
    return this.shown = { deps: e, value: r }, r;
  }
  /** Tooltip of the closed box and of a row; none by default. */
  boxTitle() {
  }
  rowTitle(e) {
  }
  optId(e) {
    return `${this.uid}-opt-${e}`;
  }
  /** The active row index kept inside the rows (the rows can shrink while the list is open). */
  clamped(e) {
    return Math.min(this.active, Math.max(e.length - 1, 0));
  }
  onSearchKey(e) {
    const { rows: n } = this.filtered();
    if (e.key === "ArrowDown")
      e.preventDefault(), this.active = Math.max(0, Math.min(this.active + 1, n.length - 1)), this.scrollActive();
    else if (e.key === "ArrowUp")
      e.preventDefault(), this.active = Math.max(this.active - 1, 0), this.scrollActive();
    else if (e.key === "Enter") {
      e.preventDefault();
      const i = n[this.clamped(n)];
      i && this.pick(i.id);
    } else e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), this.close(), this.focusBox());
  }
  onFocusOut(e) {
    var i;
    const n = e.relatedTarget;
    this.isOpen && !(n && ((i = this.shadowRoot) != null && i.contains(n))) && this.close();
  }
  scrollActive() {
    this.updateComplete.then(() => {
      var e, n;
      return (n = (e = this.renderRoot.querySelector(".opt.on")) == null ? void 0 : e.scrollIntoView) == null ? void 0 : n.call(e, { block: "nearest" });
    });
  }
  focusBox() {
    this.updateComplete.then(() => {
      var e;
      return (e = this.renderRoot.querySelector(".cbox")) == null ? void 0 : e.focus();
    });
  }
  onBoxKey(e) {
    e.target === e.currentTarget && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") && (e.preventDefault(), this.openList());
  }
  renderClosed() {
    return g`<div class="field"><div class="cbox" tabindex="0" role="combobox" aria-haspopup="listbox" aria-expanded=${this.isOpen ? "true" : "false"}
        aria-controls=${`${this.uid}-lb`} aria-label=${oi(this.label || void 0)} title=${oi(this.boxTitle())} @click=${() => this.isOpen ? this.close() : this.openList()} @keydown=${this.onBoxKey}>
      ${this.renderBox()}
      <span class="car" aria-hidden="true">▾</span>
    </div>${this.value ? g`<button class="x" type="button" title=${d("combo.clear")} aria-label=${d("combo.clear")}
          @click=${() => this.pick(null)}>✕</button>` : $}</div>`;
  }
  renderDrop() {
    const { rows: e, more: n } = this.filtered(), i = this.clamped(e);
    return g`<div class="drop" @pointerdown=${(o) => {
      o.target.tagName !== "INPUT" && o.preventDefault();
    }}>
      <div class="srch"><input type="text" role="searchbox" placeholder=${this.searchLabel()} aria-label=${this.searchLabel()}
        aria-controls=${`${this.uid}-lb`} aria-activedescendant=${oi(e.length ? this.optId(i) : void 0)}
        .value=${this.query} @input=${(o) => {
      this.query = o.target.value, this.active = 0;
    }}
        @keydown=${this.onSearchKey}></div>
      <div class="opts" id=${`${this.uid}-lb`} role="listbox" aria-label=${this.label || this.searchLabel()}>
        ${e.map((o, s) => g`<div class="opt ${s === i ? "on" : ""}" id=${this.optId(s)} role="option"
            aria-selected=${o.id === this.value ? "true" : "false"} data-id=${o.id} title=${oi(this.rowTitle(o))}
            @click=${() => this.pick(o.id)} @pointerenter=${() => {
      this.active = s;
    }}>${this.renderRow(o)}</div>`)}
      </div>
      ${e.length === 0 ? g`<div class="empty">${this.emptyText()}</div>` : $}
      ${n ? g`<div class="hint">${d("combo.more")}</div>` : $}
    </div>`;
  }
  render() {
    return g`<div @focusout=${this.onFocusOut}>${this.renderClosed()}${this.isOpen ? this.renderDrop() : $}</div>`;
  }
};
cl.styles = Pc`
    :host {
      display: block; position: relative;
      --c-text: var(--primary-text-color, #e8eaed);
      --c-muted: var(--secondary-text-color, #9aa3b2);
      --c-divider: var(--divider-color, #2c313a);
      --c-surface: var(--card-background-color, #1c1f26);
      --c-primary: var(--primary-color, #03a9f4);
      --c-hover: rgba(var(--rgb-primary-color, 3, 169, 244), .08);
      --c-tint: rgba(var(--rgb-primary-color, 3, 169, 244), .16);
    }
    .field { display: flex; align-items: center; background: var(--c-surface); border-bottom: 1px solid var(--c-muted); border-radius: 6px 6px 0 0; padding-right: 6px; }
    .field:hover { background: var(--c-hover); }
    .cbox { flex: 1; min-width: 0; display: grid; grid-template-columns: 28px 1fr auto; align-items: center; gap: 6px; padding: 8px 4px 8px 10px; cursor: pointer; min-height: 52px; color: var(--c-text); }
    .cbox:focus-visible, .x:focus-visible { outline: 2px solid var(--c-primary); outline-offset: -2px; }
    .ico { width: 22px; height: 22px; fill: var(--c-muted); }
    .cbox b, .opt b { display: block; font-weight: 500; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cbox small, .opt small { display: block; color: var(--c-muted); font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ph { color: var(--c-muted); }
    .x, .car { color: var(--c-muted); padding: 2px 4px; font-size: 16px; background: none; border: 0; font-family: inherit; cursor: pointer; }
    .x:hover { color: var(--c-text); }
    .drop { position: absolute; z-index: 30; left: 0; right: 0; top: calc(100% + 4px); background: var(--c-surface); color: var(--c-text); border-radius: 8px; box-shadow: 0 8px 28px rgba(0, 0, 0, .45); overflow: hidden; }
    .srch { margin: 10px; display: flex; align-items: center; gap: 8px; border: 1px solid var(--c-muted); border-radius: 8px; padding: 7px 10px; }
    .srch:focus-within { border-color: var(--c-primary); }
    .srch input { flex: 1; min-width: 0; background: none; border: 0; color: var(--c-text); font: inherit; outline: none; }
    .opts { max-height: 300px; overflow: auto; border-top: 1px solid var(--c-divider); }
    .opt { display: grid; grid-template-columns: 28px 1fr auto; gap: 8px; align-items: center; padding: 9px 12px; border-bottom: 1px solid var(--c-divider); cursor: pointer; }
    .opt:hover { background: var(--c-hover); }
    .opt.on { background: var(--c-tint); }
    .side { text-align: right; font-size: 12.5px; color: var(--c-muted); }
    .hint { padding: 8px 12px; color: var(--c-muted); font-size: 12.5px; }
    .empty { padding: 12px; color: var(--c-muted); }
  `;
let ht = cl;
Kn([
  Xe()
], ht.prototype, "value");
Kn([
  Xe()
], ht.prototype, "label");
Kn([
  X()
], ht.prototype, "isOpen");
Kn([
  X()
], ht.prototype, "query");
Kn([
  X()
], ht.prototype, "active");
var y1 = Object.defineProperty, Tr = (t, e, n, i) => {
  for (var o = void 0, s = t.length - 1, r; s >= 0; s--)
    (r = t[s]) && (o = r(e, n, o) || o);
  return o && y1(e, n, o), o;
};
const k1 = {
  power: "M7,2V13H10V22L17,10H13L17,2H7Z",
  temperature: "M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z",
  humidity: "M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0 0 18,14C18,10 12,3.25 12,3.25M14.47,9.97L15.53,11.03L9.53,17.03L8.47,15.97M9.75,10A1.25,1.25 0 0 1 11,11.25A1.25,1.25 0 0 1 9.75,12.5A1.25,1.25 0 0 1 8.5,11.25A1.25,1.25 0 0 1 9.75,10M14.25,14.5A1.25,1.25 0 0 1 15.5,15.75A1.25,1.25 0 0 1 14.25,17A1.25,1.25 0 0 1 13,15.75A1.25,1.25 0 0 1 14.25,14.5Z",
  motion: "M14.12,10H19V8.2H15.38L13.38,4.87C13.08,4.37 12.54,4.03 11.92,4.03C11.74,4.03 11.58,4.06 11.42,4.11L6,5.8V11H7.8V7.33L9.91,6.67L6,22H7.8L10.67,13.89L13,17V22H14.8V15.59L12.31,11.05L13.04,8.18M18,2.5A1.5,1.5 0 0 1 16.5,4A1.5,1.5 0 0 1 15,2.5A1.5,1.5 0 0 1 16.5,1A1.5,1.5 0 0 1 18,2.5Z",
  illuminance: "M12,7A5,5 0 0 1 17,12A5,5 0 0 1 12,17A5,5 0 0 1 7,12A5,5 0 0 1 12,7M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22M3.34,7L7.5,6.65L5.11,10.79L3.34,7M20.65,7L18.88,10.79L16.5,6.64L20.65,7M3.36,17L5.12,13.23L7.5,17.37L3.36,17M20.64,17L16.5,17.36L18.87,13.21L20.64,17Z",
  light: "M12,2A7,7 0 0 0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0 0 9,18H15A1,1 0 0 0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0 0 12,2M9,21A1,1 0 0 0 10,22H14A1,1 0 0 0 15,21V20H9V21Z",
  switch: "M17,7H7A5,5 0 0 0 2,12A5,5 0 0 0 7,17H17A5,5 0 0 0 22,12A5,5 0 0 0 17,7M17,15A3,3 0 0 1 14,12A3,3 0 0 1 17,9A3,3 0 0 1 20,12A3,3 0 0 1 17,15Z",
  event: "M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0 0 5,21H19A2,2 0 0 0 21,19V5C21,3.89 20.1,3 19,3H18V1M17,12H12V17H17V12Z",
  fan: "M12,11A1,1 0 0 0 11,12A1,1 0 0 0 12,13A1,1 0 0 0 13,12A1,1 0 0 0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.69 9.22,10.88C9.41,10.4 9.73,9.97 10.13,9.65C8.15,5.96 8.94,2 12.5,2Z",
  generic: "M12,20A8,8 0 0 1 4,12A8,8 0 0 1 12,4A8,8 0 0 1 20,12A8,8 0 0 1 12,20M12,2A10,10 0 0 0 2,12A10,10 0 0 0 12,22A10,10 0 0 0 22,12A10,10 0 0 0 12,2Z"
}, pa = {
  power: "power",
  energy: "power",
  temperature: "temperature",
  humidity: "humidity",
  motion: "motion",
  occupancy: "motion",
  presence: "motion",
  illuminance: "illuminance"
}, x1 = { light: "light", switch: "switch", event: "event", fan: "fan" };
function ma(t, e) {
  return t != null && t.deviceClass && pa[t.deviceClass] ? pa[t.deviceClass] : x1[(t == null ? void 0 : t.domain) ?? Sr(e)] ?? "generic";
}
const ga = (t) => $1(k1[t]);
function M1(t) {
  switch (t) {
    case "sensor":
      return d("combo.domain.sensor");
    case "binary_sensor":
      return d("combo.domain.binary_sensor");
    case "light":
      return d("combo.domain.light");
    case "switch":
      return d("combo.domain.switch");
    case "fan":
      return d("combo.domain.fan");
    case "event":
      return d("combo.domain.event");
    default:
      return t;
  }
}
class Co extends ht {
  constructor() {
    super(...arguments), this.items = [], this.states = void 0;
  }
  rowDeps() {
    return [this.items, this.meta];
  }
  *allRows() {
    for (const e of this.items) {
      const { name: n, context: i } = Mi(this.meta, e.entityId);
      yield { id: e.entityId, name: n, context: i, search: `${n}
${e.entityId}
${i}`.toLowerCase(), e };
    }
  }
  renderBox() {
    const e = this.value, n = e ? Mi(this.meta, e) : null;
    return g`${ga(e ? ma(this.meta.entities.get(e), e) : "generic")}
      ${n ? g`<span><b>${n.name}</b>${n.context !== n.name ? g`<small>${n.context}</small>` : $}<small class="eid">${e}</small></span>` : g`<span class="ph">${d("combo.none")}</span>`}`;
  }
  renderRow({ e, name: n, context: i }) {
    const o = Lr(this.states, e.entityId) ?? "unavailable";
    return g`${ga(ma(e, e.entityId))}
      <span><b>${n}</b><small>${i}</small><small class="eid">${e.entityId}</small></span>
      <span class="side">${M1(e.domain)}<br>${o}${e.unit ? ` ${e.unit}` : ""}</span>`;
  }
  boxTitle() {
    const e = this.value;
    if (!e) return;
    const n = Mi(this.meta, e).name;
    return n === e ? e : `${n} (${e})`;
  }
  rowTitle(e) {
    return e.name === e.id ? e.id : `${e.name} (${e.id})`;
  }
  searchLabel() {
    return d("combo.search");
  }
  emptyText() {
    return d("combo.empty");
  }
}
Tr([
  Xe({ attribute: !1 })
], Co.prototype, "meta");
Tr([
  Xe({ attribute: !1 })
], Co.prototype, "items");
Tr([
  Xe({ attribute: !1 })
], Co.prototype, "states");
customElements.get("ps-entity-combo") || customElements.define("ps-entity-combo", Co);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const qe = { ATTRIBUTE: 1, CHILD: 2, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4 }, Io = (t) => (...e) => ({ _$litDirective$: t, values: e });
let Do = class {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, n, i) {
    this._$Ct = e, this._$AM = n, this._$Ci = i;
  }
  _$AS(e, n) {
    return this.update(e, n);
  }
  update(e, n) {
    return this.render(...n);
  }
};
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: _1 } = qh, ba = (t) => t, $d = (t) => t.strings === void 0, wa = () => document.createComment(""), sn = (t, e, n) => {
  var s;
  const i = t._$AA.parentNode, o = e === void 0 ? t._$AB : e._$AA;
  if (n === void 0) {
    const r = i.insertBefore(wa(), o), l = i.insertBefore(wa(), o);
    n = new _1(r, l, t, t.options);
  } else {
    const r = n._$AB.nextSibling, l = n._$AM, a = l !== t;
    if (a) {
      let c;
      (s = n._$AQ) == null || s.call(n, t), n._$AM = t, n._$AP !== void 0 && (c = t._$AU) !== l._$AU && n._$AP(c);
    }
    if (r !== o || a) {
      let c = n._$AA;
      for (; c !== r; ) {
        const f = ba(c).nextSibling;
        ba(i).insertBefore(c, o), c = f;
      }
    }
  }
  return n;
}, mt = (t, e, n = t) => (t._$AI(e, n), t), A1 = {}, Vr = (t, e = A1) => t._$AH = e, S1 = (t) => t._$AH, es = (t) => {
  t._$AR(), t._$AA.remove();
};
class L1 extends Do {
  constructor(e) {
    if (super(e), e.type !== qe.PROPERTY) throw new Error("fieldValue() can only be used in a property binding");
  }
  render(e) {
    return e;
  }
  update(e, [n]) {
    const i = e.element;
    return i.getRootNode().activeElement === i || i[e.name] === n ? ye : (Vr(e), n);
  }
}
const K = Io(L1);
function Hr(t, e) {
  return Math.abs(e.x - t.x) >= Math.abs(e.y - t.y) ? { x: e.x, y: t.y } : { x: t.x, y: e.y };
}
function C1(t, e, n) {
  return B(t, P(po(O(e, t)), n));
}
function si(t, e) {
  return { pt: t, kind: e, endpoint: { kind: "free", pt: t } };
}
function Mt(t, e, n) {
  const { tolMm: i, grid: o, ortho: s } = n, r = s ? n.from : void 0, l = new Set(n.excludeNodeIds ?? []), a = r ? Hr(r, e) : e, c = r !== void 0 && a.y === r.y, f = (x) => !r || Math.abs(c ? x.y - r.y : x.x - r.x) <= 1;
  let h = null;
  for (const x of t.nodes) {
    if (l.has(x.id)) continue;
    const S = { x: x.x, y: x.y }, C = z(S, a);
    C <= i && f(S) && (!h || C < h.d) && (h = { id: x.id, pt: S, d: C });
  }
  let u = null;
  for (const x of n.corners ?? []) {
    const S = z(x.pt, a);
    S <= i && f(x.pt) && (!u || S < u.d) && (u = { c: x, d: S });
  }
  if (u && (!h || u.d < h.d)) {
    const x = u.c.pt;
    return { pt: x, kind: "corner", endpoint: { kind: "free", pt: x }, corner: u.c };
  }
  if (h) return { pt: h.pt, kind: "node", endpoint: { kind: "node", nodeId: h.id } };
  const p = t.walls.filter((x) => !l.has(x.a) && !l.has(x.b)).map((x) => ({ w: x, f: le(t, x) })).filter((x) => x.f.len > 1e-9);
  let m = null;
  for (const { w: x, f: S } of p) {
    const C = { x: (S.a.x + S.b.x) / 2, y: (S.a.y + S.b.y) / 2 }, A = z(C, a);
    A <= i && f(C) && (!m || A < m.d) && (m = { wallId: x.id, pt: C, offset: S.len / 2, d: A });
  }
  if (m)
    return { pt: m.pt, kind: "mid", endpoint: { kind: "wall", wallId: m.wallId, offset: m.offset } };
  const v = (x) => {
    let S = null;
    for (const { w: C, f: A } of p) {
      const T = se(A.dir), U = x ? [A.leftOff, -A.rightOff].filter((I) => I !== 0) : [0];
      for (const I of U) {
        const E = B(A.a, P(T, I)), D = r ? Re(r, O(a, r), E, A.dir) : B(E, P(A.dir, q(O(a, E), A.dir)));
        if (!D) continue;
        const N = q(O(D, E), A.dir);
        if (N < 0 || N > A.len) continue;
        const V = z(D, a);
        V <= i && (!S || V < S.d) && (S = { d: V, res: { pt: D, kind: "wall", endpoint: { kind: "wall", wallId: C.id, offset: N } } });
      }
    }
    return S ? S.res : null;
  }, w = v(!1);
  if (w) return w;
  const b = v(!0);
  if (b) return b;
  const y = n.zones ?? [];
  let k = null;
  for (const x of y)
    for (const S of x) {
      const C = z(S, a);
      C <= i && f(S) && (!k || C < k.d) && (k = { pt: S, d: C });
    }
  if (k) return si(k.pt, "zoneVertex");
  let M = null;
  for (const x of y)
    for (let S = 0; S < x.length; S++) {
      const C = x[S], A = x[(S + 1) % x.length], T = z(C, A);
      if (T < 1e-9) continue;
      const U = P(O(A, C), 1 / T), I = r ? Re(r, O(a, r), C, U) : B(C, P(U, q(O(a, C), U)));
      if (!I) continue;
      const E = q(O(I, C), U);
      if (E < 0 || E > T) continue;
      const D = z(I, a);
      D <= i && (!M || D < M.d) && (M = { pt: I, d: D });
    }
  if (M) return si(M.pt, "zoneEdge");
  if (o && o > 0) {
    const x = (C) => Math.round(C / o) * o, S = r ? c ? { x: x(a.x), y: r.y } : { x: r.x, y: x(a.y) } : { x: x(a.x), y: x(a.y) };
    return si(S, "grid");
  }
  return si(a, "none");
}
const Eo = 3, va = (t, e) => {
  var n;
  return JSON.stringify((n = t.devices.find((i) => i.id === e)) == null ? void 0 : n.placement);
};
function yd(t) {
  let e = null;
  const n = (o, s, r) => {
    const l = o.devices.find((f) => f.id === s), a = l ? de(o, l) : null, c = l ? Is(o, l, t.scale()) : null;
    return !a || !c ? 0 : _u(Ge(O(r, a.pt)) - Ge(O(c.to, a.pt)));
  };
  function i(o) {
    if (!e || !e.moved && z(o.pt, e.downPt) <= Eo / t.scale()) return;
    e.moved = !0;
    const s = e.original.devices.find((h) => h.id === e.id), r = s ? de(e.original, s) : null;
    if (!s || !r) return;
    const l = z(o.pt, r.pt), a = (Ge(O(o.pt, r.pt)) - e.offset) * Math.PI / 180, c = l === 0 ? o.pt : { x: r.pt.x + Math.cos(a) * l, y: r.pt.y - Math.sin(a) * l }, f = Mp(e.original, s, c, o.shift);
    e.work = JSON.stringify(f) === JSON.stringify(s.placement) ? e.original : Pi(e.original, s.id, f);
  }
  return {
    start(o, s) {
      if (e = null, !o) return !1;
      const r = t.level(), l = r.devices.find((c) => c.id === o), a = l ? Is(r, l, t.scale()) : null;
      return !l || !a || z(s.pt, a.to) > t.tolMm() ? !1 : (e = { id: o, original: r, work: r, downPt: s.pt, offset: n(r, o, s.pt), moved: !1 }, !0);
    },
    move: i,
    end(o) {
      if (!e) return !1;
      i(o);
      const s = e;
      return e = null, s.moved && s.work !== s.original && va(s.work, s.id) !== va(s.original, s.id) && t.commit(s.work), !0;
    },
    cancel() {
      const o = e !== null;
      return e = null, o;
    },
    active: () => e !== null,
    working: () => e ? e.work : null
  };
}
function $a(t, e, n) {
  const i = le(t, t.walls.find((o) => o.id === e));
  return Ye(i, n).side > 0 ? "left" : "right";
}
function kd(t, e) {
  const n = t.grid();
  return n && n > 0 ? { x: Math.round(e.x / n) * n, y: Math.round(e.y / n) * n } : { x: Math.round(e.x), y: Math.round(e.y) };
}
function zr(t, e = "free") {
  return t === "equipment" ? [e] : lr[t];
}
function xd(t, e, n, i, o = 0, s = zr(n)) {
  if (s.includes("wall")) {
    const r = Mt(e, i, { tolMm: t.tolMm(), grid: t.grid(), ortho: !1 }), l = r.endpoint;
    if ((r.kind === "wall" || r.kind === "mid") && l.kind === "wall")
      return { mode: "wall", wallId: l.wallId, side: $a(e, l.wallId, i), offset: l.offset };
    if (r.kind === "node" && l.kind === "node") {
      let a = null;
      for (const c of e.walls) {
        if (c.a !== l.nodeId && c.b !== l.nodeId) continue;
        const f = le(e, c), h = Ye(f, i).side, u = Math.abs(Math.abs(h) - (h > 0 ? f.leftOff : f.rightOff));
        (!a || u < a.d) && (a = { id: c.id, offset: c.a === l.nodeId ? 0 : f.len, d: u });
      }
      if (a) return { mode: "wall", wallId: a.id, side: $a(e, a.id, i), offset: a.offset };
    }
  }
  return s.includes("free") ? { mode: "free", ...kd(t, i), rotation: o } : null;
}
function I1(t, e, n) {
  const i = de(t, e);
  if (!i) return null;
  if (!n) {
    const s = fr(Math.round(Ge(i.dir)));
    return { mode: "free", x: Math.round(i.pt.x), y: Math.round(i.pt.y), rotation: s };
  }
  let o = null;
  for (const s of t.walls) {
    let r;
    try {
      r = le(t, s);
    } catch {
      continue;
    }
    if (r.len <= 1e-9) continue;
    const l = Ye(r, i.pt), a = l.side > 0 ? "left" : "right", c = Math.min(r.len, Math.max(0, Math.round(l.t))), f = Pn(t, s.id, a, c), h = f ? z(f, i.pt) : 1 / 0;
    (!o || h < o.d) && (o = { placement: { mode: "wall", wallId: s.id, side: a, offset: c }, d: h });
  }
  return o && o.d < 1 / 0 ? pr(t, e.props, o.placement, 0) : null;
}
function D1(t, e, n) {
  return vu(t.deviceDefaults(e), "free", n.mode);
}
function E1(t, e) {
  let n = null, i;
  const o = yd(t);
  function s() {
    if (!n) return null;
    const r = t.level(), l = zr(e, t.wallMount() ? "wall" : "free"), a = xd(t, r, e, n, 0, l);
    if (!a)
      return { placement: { mode: "free", ...kd(t, n), rotation: 0 }, props: t.deviceDefaults(e), invalid: !0 };
    const c = D1(t, e, a), f = pr(r, c, a, t.tolMm()), h = Rl(r, c, f, "").deviceId !== null;
    return { placement: f, props: c, invalid: !h };
  }
  return {
    id: e,
    down(r) {
      if (n = r.pt, o.start(i, r)) return;
      const l = s();
      if (!l || l.invalid) return;
      const a = t.level(), c = ir(d(`device.${e}`), a.devices.filter((h) => h.props.kind === e).map((h) => h.name)), f = Rl(a, l.props, l.placement, c);
      f.deviceId !== null && (t.commit(f.level), i = f.deviceId, t.select({ kind: "device", id: f.deviceId }));
    },
    move(r) {
      n = r.pt, o.active() && o.move(r);
    },
    up(r) {
      o.end(r);
    },
    key(r) {
      return r === "Escape" && o.cancel();
    },
    preview() {
      const r = o.working();
      if (o.active()) return r ? { level: r } : {};
      const l = s();
      return l ? { device: l } : {};
    },
    cancel() {
      o.cancel(), n = null, i = void 0;
    }
  };
}
function Un(t, { min: e = 0, max: n = Number.MAX_SAFE_INTEGER, signed: i = !1 } = {}) {
  const o = t.replace(/\s/g, "").replace("−", "-");
  if (!(i ? /^-?\d+$/ : /^\d+$/).test(o)) return null;
  const s = Number(o);
  return Number.isSafeInteger(s) && s >= e && s <= n ? s : null;
}
function R(t, e) {
  return g`<label class="row"><span>${t}</span>${e}</label>`;
}
function ce(t, e, n, i) {
  return g`<select class="val" data-field=${i ?? $} .value=${K(t)} @change=${(o) => {
    const s = o.target;
    n(s.value) === !1 && (s.value = t);
  }}>
    ${e.map((o) => g`<option value=${o.v} ?selected=${o.v === t}>${o.label}</option>`)}
  </select>`;
}
function Ue(t) {
  const e = t.value === null ? "" : String(Math.round(t.value)), n = (i) => {
    var o;
    return (o = t.setNotice) == null ? void 0 : o.call(t, i);
  };
  return g`<input class="val" type="text" inputmode="numeric" data-field=${t.field ?? $}
    placeholder=${t.placeholder ?? $} title=${t.placeholder ?? $} .value=${K(e)}
    @change=${(i) => {
    const o = i.target;
    if (t.onBlank && o.value.trim() === "") {
      (t.value === null || t.onBlank() !== !1) && n(null);
      return;
    }
    const s = Un(o.value, t.rule);
    if (s === null) {
      o.value = e, n(d(t.bad));
      return;
    }
    if (t.skipSame && s === t.value) {
      n(null);
      return;
    }
    if (t.apply(s) === !1) {
      o.value = e, n(d("props.noFit"));
      return;
    }
    n(null);
  }} />`;
}
function O1(t) {
  return t.devices.filter((e) => e.placement.mode === "none").sort((e, n) => e.name.localeCompare(n.name) || e.id.localeCompare(n.id));
}
function Md(t, e = "equipment") {
  const n = t.devices.filter((i) => i.props.kind === e).map((i) => i.name);
  return mu(t, ir(d(`device.${e}`), n), e);
}
function Rr(t) {
  if (Yt(t)) return d("props.inverter");
  const e = sp(t);
  return e ? d(`deviceRole.${e}`) : "";
}
function Oo(t) {
  const e = d(`device.${t.props.kind}`), n = Rr(t);
  return n ? `${e} · ${n}` : e;
}
function N1(t) {
  const e = O1(t.level);
  return g`<section class="unplaced" data-list="unplaced">
    <div class="uhead">
      <h4>${d("devices.unplaced")}</h4>
      <span class="uacts">
        <button class="btn" data-action="new-device" @click=${() => t.onNew("equipment")}>${d("devices.new")}</button>
        <button class="btn" data-action="new-virtual-switch" @click=${() => t.onNew("virtual_switch")}>${d("devices.newVirtual")}</button>
        <button class="btn" data-action="new-speaker" @click=${() => t.onNew("speaker")}>${d("devices.newSpeaker")}</button>
        <button class="btn" data-action="new-phone" @click=${() => t.onNew("phone")}>${d("devices.newPhone")}</button>
      </span>
    </div>
    ${e.length === 0 ? $ : g`<div class="pdevs">
      ${e.map((n) => g`<button class="pdev" data-id=${n.id} @click=${() => t.onPick(n.id)}>
        <span class="name">${n.name}</span><span class="kind">${Rr(n) || d(`device.${n.props.kind}`)}</span>
      </button>`)}
    </div>`}
  </section>`;
}
const _d = Object.keys(lr), P1 = (t) => _d.includes(t);
function T1() {
  return Object.fromEntries(_d.map((t) => [t, ut(t, "free")]));
}
const Ad = {
  mm: { rule: { min: 1 }, bad: "props.badNumber" },
  angle: { rule: { min: 1, max: 360 }, bad: "props.badAngle" },
  rotation: { rule: { min: 0, max: 359 }, bad: "props.badRotation" },
  offset: { rule: { min: 0 }, bad: "props.badOffset" },
  aim: { rule: { min: -Ut, max: Ut, signed: !0 }, bad: "props.badAim" }
}, bn = (t, e, n, i, o) => Ue({ ...Ad[i], value: n, field: e, setNotice: t.onNotice, apply: o, skipSame: !0 }), V1 = ["round", "linear", "spot"], H1 = ["rect", "circle"], Ui = (t, e) => t.map((n) => ({ v: n, label: d(`${e}.${n}`) }));
function Sd(t, e, n, i) {
  const o = (r, l, a) => R(`${d(l)}, ${d("unit.mm")}`, bn(t, n + r, a, "mm", (c) => i({ [r]: c }))), s = (r, l, a) => R(`${d(l)}, ${d("unit.deg")}`, bn(t, n + r, a, "angle", (c) => i({ [r]: c })));
  switch (e.kind) {
    case "ceiling_light":
      return g`
        ${R(d("props.shape"), ce(e.shape, Ui([...V1], "shape"), (r) => i({ shape: r }), `${n}shape`))}
        ${e.shape === "linear" ? g`${o("length", "props.length", e.length)}${o("width", "props.width", e.width)}` : e.shape === "round" ? o("diameter", "props.diameter", e.diameter) : $}
        ${R(`${d("props.poolRadius")}, ${d("unit.mm")}`, Ue({
        ...Ad.mm,
        value: e.poolRadius,
        field: `${n}poolRadius`,
        placeholder: d("props.poolHint"),
        setNotice: t.onNotice,
        skipSame: !0,
        apply: (r) => i({ poolRadius: r }),
        onBlank: () => i({ poolRadius: null })
      }))}`;
    case "wall_light":
      return g`${s("coneAngle", "props.coneAngle", e.coneAngle)}${o("coneRange", "props.coneRange", e.coneRange)}`;
    case "motion_sensor":
      return g`${s("zoneAngle", "props.zoneAngle", e.zoneAngle)}${o("zoneRange", "props.zoneRange", e.zoneRange)}`;
    case "exhaust_fan":
      return R(`${d("props.diameter")}, ${d("unit.mm")}`, g`<select class="val" data-field=${`${n}diameter`}
        .value=${K(String(e.diameter))} @change=${(r) => {
        const l = r.target, a = Number(l.value);
        a !== e.diameter && !i({ diameter: a }) && (l.value = String(e.diameter));
      }}>
        ${cf.map((r) => g`<option value=${String(r)} ?selected=${r === e.diameter}>${r}</option>`)}
      </select>`);
    case "equipment":
      return g`
        ${R(d("props.shape"), ce(e.shape, Ui([...H1], "shape"), (r) => i({ shape: r }), `${n}shape`))}
        ${e.shape === "rect" ? g`${o("width", "props.width", e.width)}${o("depth", "props.depth", e.depth)}` : o("diameter", "props.diameter", e.diameter)}
        ${R(d("props.icon"), R1(t, e.icon, `${n}icon`, i))}
        ${R(d("props.label"), g`<input class="val wide" type="text" data-field=${`${n}label`} .value=${K(e.label)}
          @change=${(r) => {
        const l = r.target.value.trim();
        l !== e.label && i({ label: l });
      }} />`)}`;
    case "illuminance_sensor":
      return g`<p class="muted" data-note="daylight">${d("props.daylightInBinding")}</p>`;
    default:
      return g`<p class="muted">${d("props.noSettings")}</p>`;
  }
}
const z1 = /^mdi:[a-z0-9-]+$/;
function R1(t, e, n, i) {
  const o = (s, r) => {
    var l, a;
    if (!z1.test(s)) {
      r(e), (l = t.onNotice) == null || l.call(t, d("props.badIcon"));
      return;
    }
    (a = t.onNotice) == null || a.call(t, null), s !== e && !i({ icon: s }) && r(e);
  };
  return customElements.get("ha-icon-picker") ? g`<ha-icon-picker data-field=${n} .value=${K(e)} @value-changed=${(s) => {
    var l;
    const r = s.target;
    o(String(((l = s.detail) == null ? void 0 : l.value) ?? "").trim(), (a) => {
      r.value = a;
    });
  }}></ha-icon-picker>` : g`<input class="val wide" type="text" data-field=${n} .value=${K(e)}
    @change=${(s) => {
    const r = s.target;
    o(r.value.trim(), (l) => {
      r.value = l;
    });
  }} />`;
}
function _t(t, e, n, i) {
  return R(e, g`<input type="checkbox" data-field=${t} .checked=${K(n)} @change=${(o) => {
    const s = o.target;
    i(s.checked) || (s.checked = n);
  }} />`);
}
function B1(t, e) {
  return e.props.kind !== "equipment" || e.placement.mode === "none" ? $ : _t("wallMount", d("props.wallMount"), e.placement.mode === "wall", (n) => {
    var i;
    return ((i = t.onWallMount) == null ? void 0 : i.call(t, n)) ?? !1;
  });
}
function F1(t, e) {
  var i;
  const n = e.props;
  return n.kind !== "equipment" ? $ : g`
    ${_t("inverter", d("props.inverter"), !!n.inverter, (o) => {
    var s;
    return ((s = t.onInverter) == null ? void 0 : s.call(t, o)) ?? !1;
  })}
    ${(i = e.bindings) != null && i.control ? _t("controllable", d("props.controllable"), !!n.controllable, (o) => {
    var s;
    return ((s = t.onControllable) == null ? void 0 : s.call(t, o)) ?? !1;
  }) : g`<p class="muted" data-note="bind-switch">${d("props.bindSwitchHint")}</p>`}`;
}
function U1(t, e) {
  const n = e.placement;
  if (n.mode === "none") return $;
  if (n.mode === "free")
    return R(
      `${d("props.rotation")}, ${d("unit.deg")}`,
      bn(t, "rotation", n.rotation, "rotation", (o) => t.onPlacement({ ...n, rotation: o }))
    );
  const i = jc.has(e.props.kind);
  return g`
    ${R(d("props.side"), ce(n.side, Ui(["left", "right"], "side"), (o) => t.onPlacement({ ...n, side: o }), "side"))}
    ${R(`${d("props.offset")}, ${d("unit.mm")}`, bn(
    t,
    "offset",
    n.offset,
    "offset",
    (o) => t.onPlacement({ ...n, offset: o })
  ))}
    ${i ? R(
    `${d("props.aim")}, ${d("unit.deg")}`,
    bn(t, "aim", n.aim ?? 0, "aim", (o) => t.onPlacement(Iu(n, o)))
  ) : $}`;
}
function Br(t, e) {
  return R(d("props.name"), g`<input class="val wide" type="text" data-field="name" .value=${K(t.name)}
    @change=${(n) => {
    const i = n.target, o = i.value.trim();
    if (!o) {
      i.value = t.name;
      return;
    }
    o !== t.name && e(o);
  }} />`);
}
function W1(t, e) {
  const n = e.props.kind;
  return Uc(n) ? n === "smart_button" && e.placement.mode === "free" ? g`<p class="muted" data-note="type-free">${d("props.typeFreeHint")}</p>` : R(d("props.type"), ce(
    n,
    Ui(["wall_switch", "smart_button"], "device"),
    (i) => {
      var o;
      return (o = t.onKind) == null ? void 0 : o.call(t, i);
    },
    "kind"
  )) : $;
}
function j1(t, e) {
  const n = t.level ? Ip(t.level, e) : [];
  return g`<fieldset data-field="zone-membership"><legend>${d("props.zoneList")}</legend>
    ${n.length === 0 ? g`<p class="muted">${d("props.noZones")}</p>` : n.map(({ zone: i, participates: o }) => g`<label class="row"><span>${i.name}</span><input type="checkbox" data-zone=${i.id} .checked=${o}
        @change=${(s) => {
    var l;
    const r = s.target;
    (l = t.onZone) != null && l.call(t, i.id, r.checked) || (r.checked = o);
  }} /></label>`)}
  </fieldset>`;
}
function q1(t, e) {
  const n = e.placement.mode !== "none";
  return g`
    <h4>${Oo(e)}</h4>
    ${Br(e, (i) => t.onDevice({}, i))}
    ${W1(t, e)}
    ${n ? Sd(t, e.props, "", (i) => t.onDevice(i)) : $}
    ${B1(t, e)}
    ${U1(t, e)}
    ${F1(t, e)}
    ${n ? j1(t, e) : $}
    ${e.invalid ? g`<p class="warn">${d("props.invalidDevice")}</p>` : $}
    <button class="btn danger" data-action="delete-device" @click=${() => t.onDelete()}>${d("action.delete")}</button>`;
}
function Z1(t) {
  return t.device ? q1(t, t.device) : t.nextKind && t.nextProps ? g`
      <h4>${d("props.nextDevice")}: ${d(`device.${t.nextKind}`)}</h4>
      ${Sd(t, t.nextProps, "next-", (e) => (t.onNext(e), !0))}
      ${t.nextKind === "equipment" ? _t(
    "next-wallMount",
    d("props.wallMount"),
    !!t.nextWallMount,
    (e) => {
      var n;
      return (n = t.onNextWallMount) == null || n.call(t, e), !0;
    }
  ) : $}` : g`<p class="muted">${d("props.none")}</p>`;
}
function G1(t) {
  const { level: e, selection: n } = t, i = (n == null ? void 0 : n.kind) === "device" ? e.devices.find((a) => a.id === n.id) ?? null : null, o = P1(t.toolId) ? t.toolId : null, s = (a) => a === e ? (t.setNotice(d("props.noFit")), !1) : (t.setNotice(null), t.commit(a), !0), r = (a) => a.level === e ? !1 : (t.setNotice(null), t.commit(a.level, a.power), !0), l = (a, c) => {
    const f = I1(e, a, c);
    return s(f ? Pi(e, a.id, f) : e);
  };
  return g`<div class="props">
    ${Z1({
    device: i,
    level: e,
    nextKind: o,
    nextProps: o ? t.nextProps[o] : null,
    onDevice: (a, c) => !!i && s(ft(e, i.id, a, c)),
    onKind: (a) => !!i && s(rp(e, i.id, a)),
    onPlacement: (a) => !!i && s(Pi(e, i.id, a)),
    onZone: (a, c) => !!i && s(zu(e, i.id, a, c)),
    onWallMount: (a) => !!i && l(i, a),
    onInverter: (a) => !!i && r(Yu(e, t.power, i.id, a)),
    onControllable: (a) => !!i && s(vo(e, i.id, a)),
    nextWallMount: t.nextWallMount,
    onNextWallMount: (a) => t.setNextWallMount(a),
    onNext: (a) => {
      o && t.setNextProps({ ...t.nextProps, [o]: { ...t.nextProps[o], ...a, kind: o } });
    },
    onDelete: () => {
      i && (t.deleteDevice ? (t.setNotice(null), t.deleteDevice(i.id)) : r(Os(e, t.power, i.id)));
    },
    onNotice: (a) => t.setNotice(a)
  })}
    ${t.notice ? g`<p class="warn">${t.notice}</p>` : $}
    ${i ? $ : N1({
    level: e,
    onPick: (a) => t.pickDevice(a),
    onNew: (a) => {
      const c = Md(e, a);
      t.commit(c.level), t.pickDevice(c.id);
    }
  })}
  </div>`;
}
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Fr = Io(class extends Do {
  constructor(t) {
    if (super(t), t.type !== qe.PROPERTY && t.type !== qe.ATTRIBUTE && t.type !== qe.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
    if (!$d(t)) throw Error("`live` bindings can only contain a single expression");
  }
  render(t) {
    return t;
  }
  update(t, [e]) {
    if (e === ye || e === $) return e;
    const n = t.element, i = t.name;
    if (t.type === qe.PROPERTY) {
      if (e === n[i]) return ye;
    } else if (t.type === qe.BOOLEAN_ATTRIBUTE) {
      if (!!e === n.hasAttribute(i)) return ye;
    } else if (t.type === qe.ATTRIBUTE && n.getAttribute(i) === e + "") return ye;
    return Vr(t), e;
  }
});
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const wn = (t, e) => {
  var i;
  const n = t._$AN;
  if (n === void 0) return !1;
  for (const o of n) (i = o._$AO) == null || i.call(o, e, !1), wn(o, e);
  return !0;
}, Wi = (t) => {
  let e, n;
  do {
    if ((e = t._$AM) === void 0) break;
    n = e._$AN, n.delete(t), t = e;
  } while ((n == null ? void 0 : n.size) === 0);
}, Ld = (t) => {
  for (let e; e = t._$AM; t = e) {
    let n = e._$AN;
    if (n === void 0) e._$AN = n = /* @__PURE__ */ new Set();
    else if (n.has(t)) break;
    n.add(t), Y1(e);
  }
};
function K1(t) {
  this._$AN !== void 0 ? (Wi(this), this._$AM = t, Ld(this)) : this._$AM = t;
}
function X1(t, e = !1, n = 0) {
  const i = this._$AH, o = this._$AN;
  if (o !== void 0 && o.size !== 0) if (e) if (Array.isArray(i)) for (let s = n; s < i.length; s++) wn(i[s], !1), Wi(i[s]);
  else i != null && (wn(i, !1), Wi(i));
  else wn(this, t);
}
const Y1 = (t) => {
  t.type == qe.CHILD && (t._$AP ?? (t._$AP = X1), t._$AQ ?? (t._$AQ = K1));
};
class Q1 extends Do {
  constructor() {
    super(...arguments), this._$AN = void 0;
  }
  _$AT(e, n, i) {
    super._$AT(e, n, i), Ld(this), this.isConnected = e._$AU;
  }
  _$AO(e, n = !0) {
    var i, o;
    e !== this.isConnected && (this.isConnected = e, e ? (i = this.reconnected) == null || i.call(this) : (o = this.disconnected) == null || o.call(this)), n && (wn(this, e), Wi(this));
  }
  setValue(e) {
    if ($d(this._$Ct)) this._$Ct._$AI(e, this);
    else {
      const n = [...this._$Ct._$AH];
      n[this._$Ci] = e, this._$Ct._$AI(n, this, 0);
    }
  }
  disconnected() {
  }
  reconnected() {
  }
}
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const J1 = () => new eb();
class eb {
}
const ts = /* @__PURE__ */ new WeakMap(), tb = Io(class extends Q1 {
  render(t) {
    return $;
  }
  update(t, [e]) {
    var i;
    const n = e !== this.G;
    return n && this.rt(void 0), (n || this.lt !== this.ct) && (this.G = e, this.ht = (i = t.options) == null ? void 0 : i.host, this.rt(this.ct = t.element)), $;
  }
  rt(t) {
    if (this.G !== void 0) if (this.isConnected || (t = void 0), typeof this.G == "function") {
      const e = this.ht ?? globalThis;
      let n = ts.get(e);
      n === void 0 && (n = /* @__PURE__ */ new WeakMap(), ts.set(e, n)), n.get(this.G) !== void 0 && this.G.call(this.ht, void 0), n.set(this.G, t), t !== void 0 && this.G.call(this.ht, t);
    } else this.G.value = t;
  }
  get lt() {
    var t, e;
    return typeof this.G == "function" ? (t = ts.get(this.ht ?? globalThis)) == null ? void 0 : t.get(this.G) : (e = this.G) == null ? void 0 : e.value;
  }
  disconnected() {
    this.lt === this.ct && this.rt(void 0);
  }
  reconnected() {
    this.rt(this.ct);
  }
}), nb = () => [{ v: "0", label: d("binding.singleButton") }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((t) => ({ v: String(t), label: String(t) }))], ib = { min: 1, max: 10 };
function Cd(t, e) {
  return e === t.level ? !1 : (t.setFieldNotice(null), t.commit(e), !0);
}
const Hs = (t, e, n) => Cd(t, ft(t.level, e.id, n));
function ns(t, e, n, i) {
  return g`<div class="cflag">${R(e, g`<input type="checkbox" data-field=${t} .checked=${K(n)}
    @change=${(o) => {
    const s = o.target;
    i(s.checked) || (s.checked = n);
  }} />`)}</div>`;
}
const is = "__other", rn = /* @__PURE__ */ new Set();
function ob(t, e, n, i, o) {
  const s = `${e.id}:${n}`, r = xl.includes(i), l = !r || rn.has(s), a = J1(), c = [...xl.map((h) => ({ v: h, label: h })), { v: is, label: d("binding.eventOther") }];
  return g`<span class="evfield">${ce(l ? is : i, c, (h) => {
    if (h === is) {
      rn.add(s), a.value && (a.value.hidden = !1, a.value.focus());
      return;
    }
    rn.delete(s), a.value && (a.value.hidden = !0), h !== i ? o(h) : t.setFieldNotice(null);
  }, `${n}-event`)}
    <input class="val wide" type="text" ${tb(a)} data-field=${`${n}-event-custom`} ?hidden=${Fr(!l)}
      .value=${K(r ? "" : i)} @change=${(h) => {
    var m;
    const u = h.target, p = u.value.trim();
    if (!p) {
      u.value = r ? "" : i, t.setFieldNotice(d("props.badEvent"));
      return;
    }
    if (u.value = p, t.setFieldNotice(null), p !== i) {
      o(p) && rn.delete(s);
      return;
    }
    if (rn.delete(s), r) {
      u.hidden = !0;
      const v = (m = u.parentElement) == null ? void 0 : m.querySelector("select");
      v && (v.value = i);
    }
  }} /></span>`;
}
function sb(t, e, n) {
  const i = e.props;
  if (i.kind !== "smart_button") return g`${$}`;
  const o = i[n], s = (r) => Hs(t, e, { [n]: { ...o, ...r } });
  return g`<div class="trigger" data-trigger=${n}>
    ${R(d("binding.slot"), ce(
    String(o.slot),
    nb(),
    (r) => r === String(o.slot) ? !1 : s({ slot: Number(r) }),
    `${n}-slot`
  ))}
    ${R(d("binding.event"), ob(t, e, n, o.event, (r) => s({ event: r })))}
  </div>`;
}
function rb(t, e, n) {
  const i = e.props;
  if ((i.kind === "wall_switch" || i.kind === "valve") && n === "state")
    return g`
      ${ns(
      "autoByDoubleToggle",
      d("binding.autoByDoubleToggle"),
      i.autoByDoubleToggle,
      (l) => Hs(t, e, { autoByDoubleToggle: l })
    )}
      ${i.autoByDoubleToggle ? g`<div class="cflag">${R(d("binding.window"), Ue({
      value: i.windowSec,
      rule: ib,
      bad: "props.badWindow",
      field: "windowSec",
      skipSame: !0,
      setNotice: (l) => t.setFieldNotice(l),
      apply: (l) => Hs(t, e, { windowSec: l })
    }))}</div>` : $}`;
  if (i.kind !== "smart_button" || n !== "on" && n !== "off") return g`${$}`;
  const o = (l, a) => (c) => {
    var h, u;
    const f = ft(t.level, e.id, { [l]: c });
    return Cd(t, c && !((h = e.bindings) != null && h[a]) ? uo(f, e.id, a, ((u = e.bindings) == null ? void 0 : u.on) ?? null) : f);
  }, s = o("separateOff", "off"), r = ns("autoEnabled", d("binding.autoEnabled"), i.autoEnabled, o("autoEnabled", "auto"));
  return n === "off" ? r : g`${ns("separateOff", d("binding.separateOff"), i.separateOff, s)}${i.separateOff ? $ : r}`;
}
function lb(t) {
  return t.props.kind !== "smart_button" || !af(t).length ? g`${$}` : g`<div class="cfields"><p class="warn" data-note="duplicate">${d("binding.duplicate")}</p></div>`;
}
function ab(t) {
  const e = t.trim().replace("−", "-").replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(e) ? Number(e) : null;
}
function cb(t, e) {
  const n = e.props;
  if (n.kind !== "illuminance_sensor") return $;
  const i = Zt, o = (a, c) => {
    if (c === n[a] || n[a] === void 0 && c === i[a]) {
      t.setFieldNotice(null);
      return;
    }
    t.setFieldNotice(null), t.commit(ft(t.level, e.id, { [a]: c }));
  }, s = (a, c) => {
    const f = String(n[a] ?? i[a]);
    return R(c, g`<input class="val" type="text" inputmode="decimal" data-field=${a} .value=${K(f)}
      @change=${(h) => {
      const u = h.target;
      if (u.value.trim() === "") {
        o(a, void 0);
        return;
      }
      const p = ab(u.value);
      if (p === null) {
        u.value = f, t.setFieldNotice(d("props.badDecimal"));
        return;
      }
      o(a, p);
    }} />`);
  }, r = R(d("props.debounce"), Ue({
    value: n.debounce ?? i.debounce,
    rule: { min: 0, max: pd },
    bad: "props.badDebounce",
    field: "debounce",
    setNotice: (a) => t.setFieldNotice(a),
    apply: (a) => o("debounce", a),
    onBlank: () => o("debounce", void 0)
  })), l = (a, c) => g`<p class="warn" data-note=${a}>${c}</p>`;
  return g`<div class="cfields" data-section="daylight">
    ${s("nightBelow", d("props.nightBelow"))}
    ${s("dayAbove", d("props.dayAbove"))}
    ${md(n.nightBelow, n.dayAbove) ? $ : l("lux-pair", d("props.badLuxPair").replace("{night}", String(i.nightBelow)).replace("{day}", String(i.dayAbove)))}
    ${s("sunNight", d("props.sunNight"))}
    ${s("sunDay", d("props.sunDay"))}
    ${gd(n.sunNight, n.sunDay) ? $ : l("sun-pair", d("props.badSunPair").replace("{night}", String(i.sunNight)).replace("{day}", String(i.sunDay)))}
    ${r}
    ${bd(n.debounce) ? $ : l("debounce", d("props.badDebounceStored").replace("{s}", String(i.debounce)))}
  </div>`;
}
function ub(t, e) {
  var o, s;
  if (Sr(e) !== "light") return !1;
  const n = (o = t.states) == null ? void 0 : o[e], i = (s = n == null ? void 0 : n.attributes) == null ? void 0 : s.supported_color_modes;
  return Array.isArray(i) && i.some((r) => r !== "onoff");
}
function db(t, e) {
  var s;
  const n = e.props;
  if (n.kind !== "ceiling_light" && n.kind !== "wall_light") return $;
  const i = (s = e.bindings) == null ? void 0 : s.control;
  if (!i || !ub(t, i)) return $;
  const o = (r) => {
    t.setFieldNotice(null), r !== n.brightness && t.commit(ft(t.level, e.id, { brightness: r }));
  };
  return g`<div class="cfields" data-section="brightness">
    ${R(d("device.brightness"), Ue({
    value: n.brightness ?? null,
    rule: { min: 1, max: 100 },
    bad: "props.badBrightness",
    field: "brightness",
    setNotice: (r) => t.setFieldNotice(r),
    apply: (r) => o(r),
    onBlank: () => o(void 0)
  }))}
    <p class="muted" data-note="brightness-hint">${d("device.brightnessHint")}</p>
  </div>`;
}
function ji(t, e) {
  return e === "control" && t.props.kind === "equipment" ? d("role.control.equipment") : e === "on" && t.props.kind === "smart_button" && !t.props.separateOff ? d("binding.onOff") : d(`role.${e}`);
}
const os = (t) => String(t).padStart(2, "0");
function hb(t) {
  const e = new Date(t);
  return Number.isNaN(e.getTime()) ? t : `${os(e.getHours())}:${os(e.getMinutes())}:${os(e.getSeconds())}`;
}
const fb = (t, e) => t.action !== "set" ? t.action : `set ${(e === "valve" ? t.value === "on" ? "open" : t.value === "off" ? "closed" : t.value : t.value) ?? ""}`.trim();
function pb(t) {
  return t.status === "error" ? t.reason === "unavailable" ? d("output.errorUnavailable").replace("{entities}", (t.entities ?? []).join(", ")) : d("output.errorNotConfigured") : t.last ? d("output.last").replace("{event}", fb(t.last, t.kind)).replace("{time}", hb(t.last.at)) : d("output.none");
}
function mb(t, e) {
  if (!fo(e.props.kind)) return $;
  const n = t.feed.stateOf(e), i = n ? pb(n) : t.feed.error ?? (t.feed.ready ? d("output.notSaved") : null);
  return i === null ? $ : g`<p class="note" data-field="output">${i}</p>`;
}
function gb(t, e) {
  var i;
  const n = (i = e.bindings) != null && i.control ? Lr(t.states, e.bindings.control) : null;
  return g`<p class="note" data-field="virtual-state">${n === null ? d("output.notSaved") : d("virtual.state").replace("{s}", n)}</p>
    <p class="muted" data-note="virtual-hint">${d("virtual.hint")}</p>`;
}
function bb(t, e) {
  const n = e.props.kind === "phone" ? e.props.notify ?? "" : "", i = t.notifyServices ?? [], o = n !== "" && !i.includes(n);
  return g`<div class="role" data-role="notify">
    <div class="role-head"><span class="role-label" data-field="notify-label">${d("phone.notify")}</span></div>
    <select class="val wide" data-field="notify" .value=${K(n)} @change=${(s) => {
    const r = s.target.value;
    t.commit(ft(t.level, e.id, { notify: r === "" ? void 0 : r }));
  }}>
      <option value="" ?selected=${n === ""}>${d("phone.pick")}</option>
      ${o ? g`<option value=${n} selected>${n}</option>` : $}
      ${i.map((s) => g`<option value=${s} ?selected=${s === n}>${s}</option>`)}
    </select>
    ${o ? g`<p class="warn" data-note="notify-missing">${d("phone.missing")}</p>` : $}
    ${i.length === 0 ? g`<p class="note" data-note="notify-none">${d("phone.noServices")}</p>` : $}
    <p class="muted" data-note="phone-hint">${d("phone.hint")}</p>
  </div>`;
}
function wb(t, e, n, i) {
  const o = qu(t.meta, i, t.states), s = lf(t.level, e, n);
  return g`
    ${o === "missing" ? g`<p class="warn" data-note="missing">${d("binding.missing")}</p>` : $}
    ${o === "unavailable" ? g`<p class="note" data-note="unavailable">${d("binding.unavailable")}</p>` : $}
    ${s.length ? g`<p class="note" data-note="also">${d("binding.alsoBound").replace("{names}", s.map((r) => r.name).join(", "))}</p>` : $}`;
}
function vb(t, e, n) {
  var l;
  const { role: i } = n, o = ((l = e.bindings) == null ? void 0 : l[i]) ?? null, s = !!t.showAll[i], r = ji(e, i);
  return g`<div class="role" data-role=${i}>
    <div class="role-head">
      <span class="role-label">${r}</span>
      <label class="showall"><input type="checkbox" data-showall=${i} .checked=${s}
        @change=${() => t.onShowAll(i)} />${d("binding.showAll")}</label>
    </div>
    <ps-entity-combo data-role=${i} .meta=${t.meta} .states=${t.states} .items=${Pr(t.meta, n, s)} .value=${o}
      .label=${r} @value-changed=${(a) => {
    a.stopPropagation();
    const c = uo(t.level, e.id, i, a.detail.value);
    c !== t.level && t.commit(c);
  }}></ps-entity-combo>
    ${e.props.kind === "smart_button" && or(i) ? sb(t, e, i) : $}
    ${o ? wb(t, e, i, o) : $}
  </div>`;
}
function $b(t) {
  const e = t.device, n = sr(t.level.devices.map(t.status));
  return g`<div class="props bprops">
    ${t.notice ? g`<p class="warn" data-notice="session" role="alert">${t.notice}</p>` : $}
    ${t.fieldNotice ? g`<p class="warn" data-notice="field" role="alert">${t.fieldNotice}</p>` : $}
    ${t.registryError ? g`<div class="reg-error" data-notice="registry"><p class="warn">${t.registryError}</p>
      <button class="btn" data-action="retry-registry" ?disabled=${t.registryLoading}
        @click=${() => t.onRetry()}>${d(t.registryLoading ? "load.loading" : "action.retry")}</button></div>` : $}
    ${e ? g`
      <h4>${Oo(e)}</h4>
      ${Br(e, (i) => t.commit(ft(t.level, e.id, {}, i)))}
      ${mb(t, e)}
      ${e.props.kind === "virtual_switch" ? gb(t, e) : e.props.kind === "phone" ? bb(t, e) : Ie(e).map((i) => g`${vb(t, e, i)}${rb(t, e, i.role)}`)}
      ${e.props.kind === "speaker" ? g`<p class="muted" data-note="speaker-hint">${d("speaker.hint")}</p>` : $}
      ${lb(e)}
      ${db(t, e)}
      ${cb(t, e)}` : g`<p class="muted">${d("binding.pick")}</p>`}
    <div class="bfoot">
      <span>${d("binding.notBound").replace("{n}", String(n))}</span>
      <button class="btn" data-action="next-unbound" @click=${() => t.onNextUnbound()}>${d("steps.nextUnbound")}</button>
    </div>
    <button class="btn reload" data-action="reload-registries" ?disabled=${t.registryLoading}
      @click=${() => t.onRetry()}>${d("binding.reload")}</button>
  </div>`;
}
const yb = 500, kb = 1e3;
function xb(t, e, n) {
  var s;
  const i = [], o = (r, l, a) => {
    r && i.push({ entity: r, label: l, value: a });
  };
  switch (t.kind) {
    case "grid":
      o(t.power, d("power.field.power"), _e(n == null ? void 0 : n.power)), o(t.voltage, d("power.field.voltage"), Bt(n == null ? void 0 : n.voltage, "V"));
      break;
    case "battery":
      o(t.power, d("power.field.batteryPower"), _e(n == null ? void 0 : n.power)), o(t.soc, d("power.field.soc"), Bt(n == null ? void 0 : n.soc, "%"));
      break;
    case "pv":
      o(t.power, d("power.field.power"), _e(n == null ? void 0 : n.power));
      break;
    case "device": {
      const r = e.device(t.deviceId);
      if (!r) break;
      const l = new Set(Ie(r).map((c) => c.role)), a = {
        power: _e(n == null ? void 0 : n.power),
        power_in: _e(n == null ? void 0 : n.power_in),
        power_out: _e(n == null ? void 0 : n.power_out),
        voltage: Bt(n == null ? void 0 : n.voltage, "V")
      };
      for (const c of ["power", "power_in", "power_out", "voltage"])
        l.has(c) && o((s = r.bindings) == null ? void 0 : s[c], ji(r, c), a[c] ?? "—");
      break;
    }
  }
  return i;
}
class Mb {
  /** `meters(id)`: the block's meters now (empty when the block is gone or reads nothing). */
  constructor(e, n, i) {
    this.host = e, this.meters = i, this.openId = null, this.candidate = null, this.dwell = null, this.tick = null, this.feed = new m1(e, n);
  }
  /** How many meters block `id` has now (0: no hint for it). */
  meterCount(e) {
    return this.meters(e).length;
  }
  /** The pointer is over block `id` (null: over nothing, or a block without meters): starts, keeps or drops the dwell. */
  move(e) {
    e !== (this.openId ?? this.candidate) && (this.hide(), e !== null && (this.candidate = e, this.dwell = setTimeout(() => {
      this.dwell = null, this.candidate = null, this.show(e);
    }, yb)));
  }
  /** Opens at once (the dev harness); the same checks as after the dwell. */
  show(e) {
    this.openId !== e && (this.hide(), this.meters(e).length !== 0 && (this.openId = e, this.tick = setInterval(() => this.host.requestUpdate(), kb), this.sync(), this.host.requestUpdate()));
  }
  /** Closes the hint and drops the dwell, the ticker and the asking. */
  hide() {
    this.dwell !== null && clearTimeout(this.dwell), this.dwell = null, this.candidate = null, this.tick !== null && clearInterval(this.tick), this.tick = null, this.feed.stop(), this.openId !== null && (this.openId = null, this.host.requestUpdate());
  }
  /** While open: closes when the block no longer has meters (deleted, unbound), else follows its entities. Called on every update. */
  sync() {
    if (this.openId === null) return;
    const e = this.meters(this.openId);
    if (e.length === 0) {
      this.hide();
      return;
    }
    this.feed.watch(e.map((n) => n.entity));
  }
  /** The hint's text lines at `now`, or null while closed. */
  lines(e) {
    if (this.openId === null) return null;
    const n = this.feed.stats, i = this.meters(this.openId).map((o) => ({ label: o.label, value: o.value, ...n != null && n[o.entity] ? { stats: n[o.entity] } : {} }));
    return i.length ? t1(i, e) : null;
  }
}
const _b = 3;
function Oe(t) {
  if (typeof t == "number")
    return t === _b ? "Connection lost" : `Connection error ${t}`;
  if (typeof t == "string") return t;
  if (t instanceof Error) return t.message;
  if (typeof t == "object" && t !== null) {
    const e = t;
    if (typeof e.message == "string" && e.message) return e.message;
    if (e.code !== void 0) return String(e.code);
  }
  return typeof t == "object" && t !== null ? "Unknown error" : String(t);
}
class Ab {
  constructor(e, n) {
    this.hass = e, this.onChange = n, this.state = "idle", this.errorMessage = null, this.dirty = !1, this.baseRevision = null, this.dirtyVersion = 0, this.inflight = null;
  }
  /** Starts over for a freshly opened plan (no pending edits, no error). */
  reset(e) {
    this.state = "idle", this.errorMessage = null, this.dirty = !1, this.dirtyVersion++, this.baseRevision = e, this.onChange();
  }
  markDirty() {
    this.dirty = !0, this.dirtyVersion++, this.onChange();
  }
  save(e) {
    return this.inflight ? this.inflight.then(() => {
    }) : this.run(e, this.baseRevision, !1).then(() => {
    });
  }
  overwrite(e) {
    return this.inflight ? this.inflight.then(() => {
    }) : this.run(e, this.baseRevision, !0).then(() => {
    });
  }
  /**
   * Saves a copy under a new id and name. Returns the new plan (revision set) on
   * success; the caller must adopt it. Returns null on failure or when another
   * save is already in flight (state shows conflict/error).
   */
  async saveAsNew(e, n) {
    if (this.inflight)
      return await this.inflight, null;
    const i = { ...e, id: oe(), name: n, revision: 0 }, o = await this.run(i, null, !1);
    return o === null ? null : { ...i, revision: o };
  }
  /** Returns the new revision, or null if the save did not succeed. */
  run(e, n, i) {
    const o = this.doRun(e, n, i).finally(() => {
      this.inflight = null;
    });
    return this.inflight = o, o;
  }
  async doRun(e, n, i) {
    this.state = "saving", this.errorMessage = null;
    const o = this.dirtyVersion;
    this.onChange();
    try {
      const s = await d1(this.hass, e, n, i);
      return this.baseRevision = s, this.dirty = this.dirtyVersion !== o, this.state = "saved", this.onChange(), s;
    } catch (s) {
      return s instanceof vd ? (this.state = "conflict", this.errorMessage = s.message) : (this.state = "error", this.errorMessage = Oe(s)), this.onChange(), null;
    }
  }
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ya = (t, e, n) => {
  const i = /* @__PURE__ */ new Map();
  for (let o = e; o <= n; o++) i.set(t[o], o);
  return i;
}, Sb = Io(class extends Do {
  constructor(t) {
    if (super(t), t.type !== qe.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(t, e, n) {
    let i;
    n === void 0 ? n = e : e !== void 0 && (i = e);
    const o = [], s = [];
    let r = 0;
    for (const l of t) o[r] = i ? i(l, r) : r, s[r] = n(l, r), r++;
    return { values: s, keys: o };
  }
  render(t, e, n) {
    return this.dt(t, e, n).values;
  }
  update(t, [e, n, i]) {
    const o = S1(t), { values: s, keys: r } = this.dt(e, n, i);
    if (!Array.isArray(o)) return this.ut = r, s;
    const l = this.ut ?? (this.ut = []), a = [];
    let c, f, h = 0, u = o.length - 1, p = 0, m = s.length - 1;
    for (; h <= u && p <= m; ) if (o[h] === null) h++;
    else if (o[u] === null) u--;
    else if (l[h] === r[p]) a[p] = mt(o[h], s[p]), h++, p++;
    else if (l[u] === r[m]) a[m] = mt(o[u], s[m]), u--, m--;
    else if (l[h] === r[m]) a[m] = mt(o[h], s[m]), sn(t, a[m + 1], o[h]), h++, m--;
    else if (l[u] === r[p]) a[p] = mt(o[u], s[p]), sn(t, o[h], o[u]), u--, p++;
    else if (c === void 0 && (c = ya(r, p, m), f = ya(l, h, u)), c.has(l[h])) if (c.has(l[u])) {
      const v = f.get(r[p]), w = v !== void 0 ? o[v] : null;
      if (w === null) {
        const b = sn(t, o[h]);
        mt(b, s[p]), a[p] = b;
      } else a[p] = mt(w, s[p]), sn(t, o[h], w), o[v] = null;
      p++;
    } else es(o[u]), u--;
    else es(o[h]), h++;
    for (; p <= m; ) {
      const v = sn(t, a[m + 1]);
      mt(v, s[p]), a[p++] = v;
    }
    for (; h <= u; ) {
      const v = o[h++];
      v !== null && es(v);
    }
    return this.ut = r, Vr(t, a), ye;
  }
});
function Id(t, e, n) {
  switch (t) {
    case "up":
      return { x: -e.w / 2, y: -n - e.h };
    case "down":
      return { x: -e.w / 2, y: n };
    case "left":
      return { x: -n - e.w, y: -e.h / 2 };
    case "right":
      return { x: n, y: -e.h / 2 };
    case "up-left":
      return { x: -n - e.w, y: -n - e.h };
    case "up-right":
      return { x: n, y: -n - e.h };
    case "down-left":
      return { x: -n - e.w, y: n };
    case "down-right":
      return { x: n, y: n };
  }
}
function Lb(t) {
  return Math.abs(t.x) >= Math.abs(t.y) ? t.x >= 0 ? "right" : "left" : t.y >= 0 ? "down" : "up";
}
function Cb(t, e, n, i) {
  const o = [t, t + n / 2, t + n], s = [e, e + i / 2, e + i], r = [];
  for (const l of o) for (const a of s) (l !== o[1] || a !== s[1]) && r.push({ x: l, y: a });
  return r;
}
function Ib(t, e, n, i, o) {
  const s = Cb(e, n, i, o);
  if (!s.every((l) => Be(t, l)) || t.some((l) => l.x > e && l.x < e + i && l.y > n && l.y < n + o)) return null;
  let r = 1 / 0;
  for (const l of s)
    for (let a = 0; a < t.length; a++) r = Math.min(r, be(l, t[a], t[(a + 1) % t.length]));
  return r;
}
function Db(t, e, n, i, o) {
  const s = e.placement.mode === "wall", r = s ? Lb(n.normal ?? n.dir) : "right";
  let l = null, a = 1 / 0;
  for (const u of t.zones) {
    const p = re(t, u);
    if (p.length < 3 || !Be(p, n.pt)) continue;
    const m = Math.abs(Ce(p));
    m < a && (a = m, l = p);
  }
  if (!l) return r;
  const c = (u) => {
    const p = Id(u, i, o);
    return Ib(l, n.pt.x + p.x, n.pt.y + p.y, i.w, i.h);
  }, f = (u) => {
    let p = null, m = -1;
    for (const v of u) {
      const w = c(v);
      w !== null && w > m && (p = v, m = w);
    }
    return p;
  }, h = ["down-right", "down-left", "up-right", "up-left"];
  if (s) {
    const u = r === "up" || r === "down", p = { up: "down", down: "up", left: "right", right: "left" }[r];
    if (c(r) !== null) return r;
    const m = h.filter((v) => u ? v.startsWith(r) : v.endsWith(r));
    return f(m) ?? f(u ? ["right", "left"] : ["down", "up"]) ?? (c(p) !== null ? p : r);
  }
  return f(["right", "left"]) ?? f(h) ?? f(["down", "up"]) ?? r;
}
const ge = (t) => t.length === 0 ? "" : `M${t.map((e) => `${e.x} ${e.y}`).join("L")}Z`;
function At(t, e, n) {
  let i = t.get(e);
  return i === void 0 && (i = n(e), t.set(e, i)), i;
}
function Dd(t) {
  return t === null ? "—" : `${t.toFixed(1)} ${d("unit.m2")}`;
}
const Xn = 12, Q = "non-scaling-stroke", Eb = 7, Ob = 10, qi = "#f43f5e", ka = "3 2", xa = 18, Nb = 6, Ma = 11, Pb = 0.6, Tb = "M21,16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V7.5C3,7.12 3.21,6.79 3.53,6.62L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.79,6.79 21,7.12 21,7.5V16.5M12,4.15L6.04,7.5L12,10.85L17.96,7.5L12,4.15M5,15.91L11,19.29V12.58L5,9.21V15.91M19,15.91V9.21L13,12.58V19.29L19,15.91Z", Ed = 24, ri = 4, _a = 4, _i = Xn * 0.85, Vb = 0.58;
function Hb(t, e, n, i) {
  const o = Ed;
  if (!e) return { mode: "stacked", iconX: 0, iconY: 0, labelX: 0, labelY: 0, labelAnchor: "middle" };
  const s = n * Math.PI / 180, r = Math.abs(Math.cos(s)), l = Math.abs(Math.sin(s)), [a, c] = t.shape === "circle" ? [t.diameter / Math.SQRT2, t.diameter / Math.SQRT2] : [t.width * r + t.depth * l, t.width * l + t.depth * r], f = a * i - 2 * _a, h = c * i - 2 * _a, u = e.length * Vb * _i, p = o + ri + _i, m = o + ri + u, v = Math.max(o, u), w = (M, x) => Math.max(0, M - f) + Math.max(0, x - h), b = w(v, p), y = w(m, o);
  if (b > 0 && y < b) {
    const M = -m / 2;
    return {
      mode: "line",
      iconX: (M + o / 2) / i,
      iconY: 0,
      labelX: (M + o + ri) / i,
      labelY: 0,
      labelAnchor: "start"
    };
  }
  const k = -p / 2;
  return {
    mode: "stacked",
    iconX: 0,
    iconY: (k + o / 2) / i,
    labelX: 0,
    labelY: (k + o + ri + _i / 2) / i,
    labelAnchor: "middle"
  };
}
function zb(t, e, n, i = 0, o = 0) {
  const s = Ed / e;
  return customElements.get("ha-icon") ? _`<foreignObject class="equipment-icon" x=${i - s / 2} y=${o - s / 2} width=${s} height=${s}
      style="pointer-events:none">
      <ha-icon icon=${t} style=${`--mdc-icon-size:${s}px;color:${n};display:block`}></ha-icon></foreignObject>` : _`<g class="equipment-icon" transform=${`translate(${i - s / 2} ${o - s / 2}) scale(${s / 24})`}>
    <path d=${Tb} fill=${n}></path></g>`;
}
const Rb = "__preview__", Bb = {
  unbound: "var(--secondary-text-color, #94a3b8)",
  partial: "#f59e0b",
  missing: "#f43f5e"
}, Fb = /* @__PURE__ */ new WeakMap();
function Od(t, e) {
  const n = $o(e.props.kind);
  if (!n) return [];
  const i = Mu(t, n), o = At(Fb, i, () => /* @__PURE__ */ new WeakMap());
  let s = o.get(e);
  return s || (s = Lu(t, e, () => i), o.set(e, s)), s;
}
function Zi(t, e) {
  return t.props.kind === "ceiling_light" && t.props.shape === "round" ? Math.max(t.props.diameter / 2, e) : e;
}
function Ub(t, e, n, i, o, s = n, r = !1) {
  const l = t.props, a = { stroke: n, fill: i }, c = o ?? $;
  switch (l.kind) {
    case "ceiling_light":
      return l.shape === "linear" ? _`<rect class="icon" x=${-l.length / 2} y=${-l.width / 2} width=${l.length} height=${l.width}
          fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></rect>` : l.shape === "spot" ? _`<circle class="icon" r=${e / 3} fill=${r ? i : n} stroke=${n} stroke-width="1" stroke-dasharray=${c} vector-effect=${Q}></circle>` : _`<circle class="icon" r=${Zi(t, e)} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></circle>`;
    case "wall_light":
      return _`<path class="icon" d=${`M0 ${-e}A${e} ${e} 0 0 0 0 ${e}Z`} fill=${a.fill} stroke=${a.stroke}
        stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></path>`;
    case "motion_sensor": {
      const f = (h) => `M${e * h} ${-e * h * 0.8}A${e * h} ${e * h * 0.8} 0 0 1 ${e * h} ${e * h * 0.8}`;
      return _`<circle class="icon" r=${e * 0.6} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></circle>
        <path class="arcs" d=${f(1) + f(1.5)} fill="none" stroke=${n} stroke-width="1.5" vector-effect=${Q}></path>`;
    }
    case "illuminance_sensor": {
      let f = "";
      for (let h = 0; h < 8; h++) {
        const u = h * Math.PI / 4;
        f += `M${Math.cos(u) * e * 1.15} ${Math.sin(u) * e * 1.15}L${Math.cos(u) * e * 1.6} ${Math.sin(u) * e * 1.6}`;
      }
      return _`<circle class="icon" r=${e * 0.7} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></circle>
        <path class="rays" d=${f} fill="none" stroke=${n} stroke-width="1.5" vector-effect=${Q}></path>`;
    }
    case "wall_switch":
      return _`<rect class="icon" x=${-e * 0.6} y=${-e * 0.6} width=${e * 1.2} height=${e * 1.2} fill=${a.fill}
        stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></rect>`;
    case "valve":
      return _`<path class="icon" d=${`M${-e} ${-e * 0.6}L${e} ${e * 0.6}L${e} ${-e * 0.6}L${-e} ${e * 0.6}Z`} fill=${a.fill}
        stroke=${a.stroke} stroke-width="1.5" stroke-linejoin="round" stroke-dasharray=${c} vector-effect=${Q}></path>`;
    case "leak_sensor":
      return _`<circle class="icon" r=${e * 0.7} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></circle>
        <path class="drop" d=${`M0 ${-e * 0.4}Q${e * 0.3} ${e * 0.05} 0 ${e * 0.3}Q${-e * 0.3} ${e * 0.05} 0 ${-e * 0.4}Z`} fill=${s} stroke=${s} stroke-width="1" vector-effect=${Q}></path>`;
    case "smart_button":
      return _`<rect class="icon" x=${-e * 0.6} y=${-e * 0.6} width=${e * 1.2} height=${e * 1.2} rx=${e * 0.35}
        fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c}
        vector-effect=${Q}></rect>
        <circle class="dot" r=${e * 0.18} fill=${n}></circle>`;
    case "socket":
      return _`<circle class="icon" r=${e} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></circle>
        <circle class="dot" cx=${-e * 0.4} r=${e * 0.15} fill=${s}></circle>
        <circle class="dot" cx=${e * 0.4} r=${e * 0.15} fill=${s}></circle>`;
    case "virtual_switch":
      return _`<rect class="icon" x=${-e} y=${-e * 0.55} width=${e * 2} height=${e * 1.1} rx=${e * 0.55} fill=${a.fill}
        stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></rect>
        <circle class="dot" cx=${-e * 0.45} r=${e * 0.3} fill=${s}></circle>`;
    case "speaker":
      return _`<rect class="icon" x=${-e * 0.7} y=${-e} width=${e * 1.4} height=${e * 2} rx=${e * 0.25} fill=${a.fill}
        stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></rect>
        <circle class="dot" cy=${e * 0.3} r=${e * 0.42} fill="none" stroke=${s} stroke-width="1.5" vector-effect=${Q}></circle>
        <circle class="dot" cy=${-e * 0.55} r=${e * 0.16} fill=${s}></circle>`;
    case "climate_sensor":
      return _`<circle class="icon" cx=${-e * 0.3} r=${e * 0.45} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></circle>
        <path class="thermo" d=${`M${-e * 0.3} ${-e * 0.45}V${-e * 1.1}M${-e * 0.3} ${-e * 0.45}H${-e * 1.1}`} fill="none" stroke=${n} stroke-width="1.5" vector-effect=${Q}></path>
        <path class="drop" d=${`M${e * 0.7} ${-e * 0.7}Q${e * 1.1} ${-e * 0.1} ${e * 0.7} ${e * 0.3}Q${e * 0.3} ${-e * 0.1} ${e * 0.7} ${-e * 0.7}Z`} fill=${n} stroke=${n} stroke-width="1" vector-effect=${Q}></path>`;
    case "exhaust_fan": {
      let f = "";
      for (let h = 0; h < 4; h++) {
        const u = h * Math.PI / 2 + Math.PI / 4;
        f += `M0 0L${Math.cos(u) * e * 0.85} ${Math.sin(u) * e * 0.85}`;
      }
      return _`<circle class="icon" r=${e} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${c} vector-effect=${Q}></circle>
        <path class="blades" d=${f} fill="none" stroke=${s} stroke-width="1.5" vector-effect=${Q}></path>`;
    }
    default:
      return _`${$}`;
  }
}
function Wb(t, e, n, i, o, s) {
  const r = t.props;
  if (r.kind !== "equipment") return _`${$}`;
  const l = Hb(r, r.label, i, e.scale), a = s ?? $, c = r.shape === "circle" ? _`<circle class="equipment-body" r=${r.diameter / 2} fill=${e.palette.deviceFill} stroke=${n}
        stroke-width="1.5" stroke-dasharray=${a} vector-effect=${Q}></circle>
      ${o ? _`<circle class="equipment-lit" r=${r.diameter / 2} fill=${n} fill-opacity="0.3"></circle>` : $}` : _`<rect class="equipment-body" x=${-r.width / 2} y=${-r.depth / 2} width=${r.width} height=${r.depth}
        fill=${e.palette.deviceFill} stroke=${n} stroke-width="1.5" stroke-dasharray=${a} vector-effect=${Q}></rect>
      ${o ? _`<rect class="equipment-lit" x=${-r.width / 2} y=${-r.depth / 2} width=${r.width} height=${r.depth}
        fill=${n} fill-opacity="0.3"></rect>` : $}`;
  return _`
    <g transform=${`rotate(${i})`}>${c}</g>
    ${zb(r.icon, e.scale, n, l.iconX, l.iconY)}
    <text class="equipment-label" x=${l.labelX} y=${l.labelY} text-anchor=${l.labelAnchor} dominant-baseline="middle"
      font-size=${_i / e.scale}
      fill=${n} font-family="system-ui, sans-serif">${r.label}</text>
    <g class="equipment-data"></g>`;
}
function jb(t, e, n = 0) {
  return t === "bound" ? $ : _`<circle class=${`bind-ring bind-${t}`} r=${Math.max(Xn * 1.7 / e, n + 4 / e)} fill="none" style=${`stroke:${Bb[t]}`}
    stroke-width="2" stroke-dasharray=${t === "unbound" ? "4 3" : $} vector-effect=${Q}></circle>`;
}
function qb(t, e, n) {
  if (t.status !== "error") return $;
  const i = e * 0.9, o = -e * 0.9, s = Ob / n.scale;
  return _`<g class="badge" data-badge="alert">
    <circle cx=${i} cy=${o} r=${Eb / n.scale} fill=${n.palette.background} stroke=${qi} stroke-width="1.5"
      vector-effect=${Q}></circle>
    <path d=${sd} fill=${qi} transform=${`translate(${i - s / 2} ${o - s / 2}) scale(${s / 24})`}></path>
  </g>`;
}
function Zb(t, e) {
  return t === "motion" ? e.motionCone : t === "leak" || t === "unmatched" ? qi : t === "event" ? e.selection : t === "mode" ? e.modeBubble : e.device;
}
function Gb(t, e, n, i, o, s) {
  const r = [...i.shown.map((b) => [b, "bubble-in"]), ...i.leaving.map((b) => [b, "bubble-out"])];
  if (r.length === 0) return $;
  const l = 1 / s.scale, a = r.map(([b]) => (b.text.length * Ma * Pb + 2 * Nb) * l), c = xa * l, f = (xa + 2) * l, h = { w: Math.max(...a), h: c + f * (r.length - 1) }, u = o + 4 * l, p = Math.max(1, i.shown.length), m = Db(t, e, n, { w: Math.max(...a.slice(0, p)), h: c + f * (p - 1) }, u), v = Id(m, h, u), w = ([b, y], k) => `${y}:${b.id ?? (b.key === void 0 ? `#${k}` : "")}:${b.key ?? ""}`;
  return _`${Sb(r.map((b, y) => [b, y]), ([b, y]) => w(b, y), ([[b, y], k]) => {
    const M = a[k], x = v.x + (h.w - M) / 2, S = v.y + (m.startsWith("up") ? r.length - 1 - k : k) * f, C = Zb(b.tone, s.palette);
    return _`<g class=${`bubble ${y}`} data-tone=${b.tone}>
      <rect x=${x} y=${S} width=${M} height=${c} rx=${c / 2} fill=${s.palette.background} stroke=${C} stroke-width="1.5"
        vector-effect=${Q}></rect>
      <text x=${x + M / 2} y=${S + c / 2} text-anchor="middle" dominant-baseline="central" fill=${C} font-weight="700"
        font-size=${Ma * l} font-family="system-ui, sans-serif">${b.text}</text>
    </g>`;
  })}`;
}
function Kb(t, e) {
  const n = t.props;
  return n.kind === "equipment" ? (n.shape === "circle" ? n.diameter / 2 : Math.hypot(n.width, n.depth) / 2) * Math.SQRT1_2 : Zi(t, Xn / e.scale);
}
function Xb(t, e, n, i) {
  var r;
  const o = (r = i.bubbles) == null ? void 0 : r.call(i, e), s = o ? Gb(t, e, n, o, Kb(e, i), i) : $;
  return s === $ ? $ : _`<g class="device-bubbles" data-id=${e.id} transform=${`translate(${n.pt.x} ${n.pt.y})`}
    opacity=${i.dim ? String(i.palette.dimOpacity) : $}>${s}</g>`;
}
function Yb(t, e, n, i) {
  var k, M, x;
  const o = n.palette, s = t.invalid ? o.invalid : o.device, r = Xn / n.scale, l = Math.atan2(e.dir.y, e.dir.x) * 180 / Math.PI, a = !i && ((k = n.selection) == null ? void 0 : k.kind) === "device" && n.selection.id === t.id, c = !i && fo(t.props.kind), f = c ? (M = n.containerState) == null ? void 0 : M.call(n, t) : void 0, h = i || (x = n.live) == null ? void 0 : x.call(n, t), u = (h == null ? void 0 : h.look) === "on" || (h == null ? void 0 : h.look) === "active", p = c && !!n.containerState && !f || (h == null ? void 0 : h.look) === "no-data", m = t.props.kind, v = !u || t.invalid ? s : m === "leak_sensor" ? qi : m === "motion_sensor" ? o.motionCone : s, w = `device device-${t.props.kind}${a ? " selected" : ""}${t.invalid ? " invalid" : ""}${i ? " device-preview" : ""}` + (p ? " no-data" : ""), b = i ? "0.5" : n.dim ? String(o.dimOpacity) : $, y = t.props.kind === "equipment" ? t.props.shape === "circle" ? t.props.diameter / 2 : Math.hypot(t.props.width, t.props.depth) / 2 : Math.max(r * 1.6, Zi(t, r));
  return _`
    <g class=${w} data-id=${t.id} opacity=${b} transform=${`translate(${e.pt.x} ${e.pt.y})`}>
      ${a ? _`<circle class="selection-ring" r=${y + 4 / n.scale} fill="none" stroke=${o.selection}
        stroke-width="2" stroke-dasharray="4 3" vector-effect=${Q}></circle>` : $}
      ${t.props.kind === "equipment" ? Wb(t, n, s, l, u, p ? ka : void 0) : _`<g transform=${`rotate(${l})`}>${Ub(
    t,
    r,
    v,
    u ? v : o.deviceFill,
    p ? ka : void 0,
    u ? o.deviceFill : v,
    (h == null ? void 0 : h.look) === "off"
  )}</g>`}
      ${n.bindingStatus && !i ? jb(n.bindingStatus(t), n.scale, Zi(t, r)) : $}
      ${f ? qb(f, r, n) : $}
    </g>`;
}
function Aa(t, e, n, i) {
  const o = Od(t, e);
  if (o.length === 0) return $;
  const s = n.palette, r = e.invalid ? s.invalid : $o(e.props.kind) === "motion" ? s.motionCone : s.cone, l = i ? "0.5" : n.dim ? String(s.dimOpacity) : $, a = o.map(ge).join("");
  return e.props.kind === "ceiling_light" ? _`<path class="pool" d=${a} fill="none" stroke=${r} stroke-width="1.5" stroke-dasharray="6 4"
      fill-rule="evenodd" opacity=${l} vector-effect=${Q}></path>` : _`<path class="cone" d=${a} fill=${r} fill-opacity="0.18"
    fill-rule="evenodd" stroke=${r} stroke-opacity="0.5" stroke-width="1" opacity=${l}
    vector-effect=${Q}></path>`;
}
function Qb(t, e, n, i) {
  const o = Od(t, e);
  let s = 0;
  for (const c of o) for (const f of c) s = Math.max(s, Math.hypot(f.x - n.pt.x, f.y - n.pt.y));
  s === 0 && (s = Xn * 3 / i.scale);
  const r = `lg-${e.id}`, l = i.palette.device, a = i.dim ? String(i.palette.dimOpacity) : $;
  return _`<g class="light-live" opacity=${a}>
    <defs><radialGradient id=${r} gradientUnits="userSpaceOnUse" cx=${n.pt.x} cy=${n.pt.y} r=${s}>
      <stop offset="0" stop-color=${l} stop-opacity="0.35"></stop><stop offset="1" stop-color=${l} stop-opacity="0"></stop>
    </radialGradient></defs>
    ${o.length ? _`<path class="light-fill" d=${o.map(ge).join("")} fill=${`url(#${r})`} fill-rule="evenodd" stroke="none"></path>` : _`<circle class="light-fill" cx=${n.pt.x} cy=${n.pt.y} r=${s} fill=${`url(#${r})`} stroke="none"></circle>`}
  </g>`;
}
function Jb(t, e) {
  var r;
  if (((r = e.selection) == null ? void 0 : r.kind) !== "device" || e.bindingStatus) return $;
  const n = e.selection.id, i = t.devices.find((l) => l.id === n), o = i ? Is(t, i, e.scale) : null;
  if (!o) return $;
  const s = e.palette.selection;
  return _`<g class="aim-handle" opacity=${e.dim ? String(e.palette.dimOpacity) : $}>
    <line x1=${o.from.x} y1=${o.from.y} x2=${o.to.x} y2=${o.to.y} stroke=${s} stroke-width="2" vector-effect=${Q}></line>
    <circle class="aim-knob" cx=${o.to.x} cy=${o.to.y} r=${6 / e.scale} fill=${e.palette.deviceFill} stroke=${s}
      stroke-width="2" vector-effect=${Q} style="cursor:grab"></circle>
  </g>`;
}
function ew(t, e) {
  const n = [];
  for (const i of t.devices) {
    const o = de(t, i);
    o && n.push({ d: i, pose: o, preview: !1 });
  }
  if (e.preview) {
    const i = { id: Rb, name: "", placement: e.preview.placement, props: e.preview.props, invalid: e.preview.invalid }, o = de(t, i);
    o && n.push({ d: i, pose: o, preview: !0 });
  }
  return _`
    <g class="cones">${n.map((i) => {
    if (!e.showCones) return $;
    if (e.live && !i.preview) {
      const o = e.live(i.d).look, s = i.d.props.kind;
      return s === "ceiling_light" || s === "wall_light" ? o === "on" ? Qb(t, i.d, i.pose, e) : $ : s === "motion_sensor" && o === "active" ? Aa(t, i.d, e, !1) : $;
    }
    return Aa(t, i.d, e, i.preview);
  })}</g>
    <g class="devices">${n.map((i) => Yb(i.d, i.pose, e, i.preview))}</g>
    ${Jb(t, e)}
    ${e.bubbles ? _`<g class="bubbles">${n.map((i) => i.preview ? $ : Xb(t, i.d, i.pose, e))}</g>` : $}`;
}
const Sa = ["#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#f472b6", "#60a5fa", "#f97316", "#2dd4bf"], Ur = (t) => Sa[t % Sa.length], St = "non-scaling-stroke", tw = "0.55", nw = /* @__PURE__ */ new WeakMap();
function iw(t, e, n, i) {
  const o = i.palette, s = Ur(n), r = i.selectedId === e.id, l = At(nw, t, Ou).get(e.id), a = 12 / i.scale;
  return _`
    <g class="zone-item" data-id=${e.id}>
      <path class=${`zone${e.invalid ? " broken" : ""}${r ? " selected" : ""}`} data-id=${e.id}
        d=${ge(re(t, e))} fill=${e.invalid ? "url(#zone-hatch)" : s}
        fill-opacity=${e.invalid ? $ : "0.16"} stroke=${s} stroke-width="1.5" vector-effect=${St}
        opacity=${i.selectedId !== null && !r ? tw : $}></path>
      ${l ? _`<text class="zone-label" x=${l.x} y=${l.y} text-anchor="middle" font-size=${a} font-family="system-ui, sans-serif">
        <tspan x=${l.x} dy=${-0.2 * a} font-weight="600" fill=${e.invalid ? o.invalid : o.text}>${e.name}</tspan>
        <tspan x=${l.x} dy=${1.2 * a} font-size=${a * 0.9} fill=${o.zoneLabel}>${Dd(gr(t, e))}</tspan>
      </text>` : $}
    </g>`;
}
function ow(t, e) {
  const n = e.palette, i = t.zones.map((s, r) => ({ z: s, i: r }));
  if (e.mode !== "plan")
    return _`<g class="zones" opacity=${String(n.dimOpacity)}>${i.map(({ z: s, i: r }) => _`
      <path class="zone" data-id=${s.id} d=${ge(re(t, s))} fill="none" stroke=${Ur(r)} stroke-width="1"
        vector-effect=${St}></path>`)}</g>`;
  const o = 8 / e.scale;
  return _`
    <defs>
      <pattern id="zone-hatch" patternUnits="userSpaceOnUse" width=${o} height=${o} patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2=${o} stroke=${n.invalid} stroke-width=${1.5 / e.scale}></line>
      </pattern>
    </defs>
    <g class="zones">${i.map(({ z: s, i: r }) => iw(t, s, r, e))}</g>`;
}
function sw(t, e, n) {
  const i = n.palette, o = 14 / n.scale;
  return _`<g class="zone-members">${Je(t, e).map(({ device: s, participates: r }) => {
    const l = de(t, s);
    return l ? r ? _`<circle class="member-ring in" cx=${l.pt.x} cy=${l.pt.y} r=${o} fill="none" stroke=${i.selection}
          stroke-width="2" vector-effect=${St}></circle>` : _`<circle class="member-ring out" cx=${l.pt.x} cy=${l.pt.y} r=${o} fill="none" stroke=${i.dim}
          stroke-width="1.5" stroke-dasharray="3 3" vector-effect=${St}></circle>` : $;
  })}</g>`;
}
function rw(t, e, n) {
  if (e.shape.kind !== "polygon") return $;
  const i = n.palette, o = e.shape.vertices;
  return _`${re(t, e).map((s, r) => {
    const l = o[r], a = l.kind === "free" && l.lost === !0, c = n.vertex === r;
    return _`<circle class=${`zone-vertex${a ? " lost" : ""}${c ? " on" : ""}`} data-index=${r} cx=${s.x} cy=${s.y}
      r=${5 / n.scale} fill=${c ? i.selection : i.background} stroke=${a ? i.invalid : i.selection} stroke-width="2"
      vector-effect=${St}></circle>`;
  })}`;
}
function lw(t, e) {
  const n = t.cursor ? [...t.points, t.cursor] : t.points;
  return _`<polyline class=${`zone-draft${t.invalid ? " invalid" : ""}`} points=${n.map((i) => `${i.x},${i.y}`).join(" ")}
    fill="none" stroke=${t.invalid ? e.palette.invalid : e.palette.selection} stroke-width="2" stroke-dasharray="5 3"
    vector-effect=${St}></polyline>`;
}
function aw(t, e) {
  const n = e.selectedId === null ? void 0 : t.zones.find((i) => i.id === e.selectedId);
  return _`<g class="zone-overlay">
    ${n ? _`<path class="zone-outline" data-id=${n.id} d=${ge(re(t, n))} fill="none"
      stroke=${e.palette.selection} stroke-width="2.5" vector-effect=${St}></path>` : $}
    ${n ? sw(t, n.id, e) : $}
    ${n ? rw(t, n, e) : $}
    ${e.draft ? lw(e.draft, e) : $}</g>`;
}
function kt(t) {
  const e = Math.round(t), n = String(Math.abs(e)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return e < 0 ? `-${n}` : n;
}
const cw = /* @__PURE__ */ new WeakMap(), uw = /* @__PURE__ */ new WeakMap(), Nd = /* @__PURE__ */ new WeakMap();
function No(t, e, n) {
  const i = se(t.dir), o = B(t.a, P(t.dir, e)), s = B(t.a, P(t.dir, n));
  return [B(o, P(i, t.leftOff)), B(s, P(i, t.leftOff)), O(s, P(i, t.rightOff)), O(o, P(i, t.rightOff))];
}
function Wn(t, e) {
  const n = t.walls.find((i) => i.id === e);
  if (!n) return null;
  try {
    const i = le(t, n);
    return i.len < 1e-9 ? null : i;
  } catch {
    return null;
  }
}
const ee = "non-scaling-stroke";
function dw(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (const l of t.walls)
    n.set(l.a, (n.get(l.a) ?? 0) + 1), n.set(l.b, (n.get(l.b) ?? 0) + 1);
  const i = 6 / e.scale, o = 5 / e.scale, s = 2 / e.scale, r = [];
  for (const l of t.walls) {
    const a = Wn(t, l.id);
    if (!a) continue;
    const c = se(a.dir);
    for (const [f, h, u] of [[l.a, a.a, a.dir], [l.b, a.b, P(a.dir, -1)]]) {
      const p = t.nodes.find((x) => x.id === f);
      if (!p || p.host || n.get(f) !== 1) continue;
      const m = B(h, P(c, a.leftOff + i)), v = O(h, P(c, a.rightOff + i)), w = P(c, 1), b = P(B(m, v), 0.5), y = B(O(b, P(w, -s)), P(u, o / 2)), k = O(O(b, P(w, s)), P(u, o / 2)), M = [m, y, k, v];
      r.push(_`<path class="wall-break" d=${`M${M.map((x) => `${x.x} ${x.y}`).join("L")}`} fill="none"
        stroke=${e.palette.breakLine} stroke-width="1.5" stroke-linejoin="round" vector-effect=${ee}></path>`);
    }
  }
  return r.length ? _`${r}` : $;
}
function hw(t, e, n) {
  const i = se(t.dir), o = (e.swing ?? "left") === "left", s = o ? i : P(i, -1), r = o ? t.leftOff : t.rightOff, [l, a] = (e.hinge ?? "start") === "start" ? [e.offset, e.offset + e.width] : [e.offset + e.width, e.offset], c = B(B(t.a, P(t.dir, l)), P(s, r)), f = B(B(t.a, P(t.dir, a)), P(s, r)), h = B(c, P(s, e.width)), u = pe(O(h, c), O(f, c)) > 0 ? 1 : 0;
  return _`
    <line x1=${c.x} y1=${c.y} x2=${h.x} y2=${h.y} stroke=${n} stroke-width="1.5" vector-effect=${ee}></line>
    <path d=${`M${h.x} ${h.y}A${e.width} ${e.width} 0 0 ${u} ${f.x} ${f.y}`} fill="none" stroke=${n}
      stroke-width="1" vector-effect=${ee}></path>`;
}
function fw(t, e, n) {
  const i = se(t.dir), o = t.leftOff + t.rightOff, s = [t.leftOff - o / 3, t.leftOff - 2 * o / 3].map((r) => {
    const l = B(B(t.a, P(t.dir, e.offset)), P(i, r)), a = B(B(t.a, P(t.dir, e.offset + e.width)), P(i, r));
    return _`<line x1=${l.x} y1=${l.y} x2=${a.x} y2=${a.y} stroke=${n} stroke-width="1.5" vector-effect=${ee}></line>`;
  });
  return _`${s}`;
}
function pw(t, e, n) {
  const i = Wn(t, e.wallId);
  if (!i) return $;
  const o = n.palette, s = e.invalid ? o.invalid : e.kind === "window" ? o.window : o.door, r = No(i, e.offset, e.offset + e.width), l = e.kind === "door" || e.kind === "gate" || e.kind === "wicket";
  return _`
    <g class=${`opening ${e.kind}${e.invalid ? " invalid" : ""}`}>
      <path d=${ge(r)} fill=${e.invalid ? o.invalid : "none"} fill-opacity="0.45"></path>
      ${l ? hw(i, e, s) : e.kind === "window" ? fw(i, e, s) : $}
    </g>`;
}
function La(t, e, n, i, o) {
  const s = o.palette.dim, r = 6 / o.scale, l = B(t, P(n, i)), a = B(e, P(n, i)), c = (h, u) => {
    const p = B(u, P(n, i + r));
    return _`<line x1=${h.x} y1=${h.y} x2=${p.x} y2=${p.y} stroke=${s} stroke-width="0.75" vector-effect=${ee}></line>`;
  }, f = B(P(B(l, a), 0.5), P(n, 9 / o.scale));
  return _`
    <g class="dim">
      ${c(B(t, P(n, 2 / o.scale)), t)}${c(B(e, P(n, 2 / o.scale)), e)}
      <line x1=${l.x} y1=${l.y} x2=${a.x} y2=${a.y} stroke=${s} stroke-width="1" vector-effect=${ee}></line>
      <text x=${f.x} y=${f.y} text-anchor="middle" dominant-baseline="middle" font-size=${11 / o.scale}
        fill=${s} font-family="system-ui, sans-serif">${kt(z(t, e))}</text>
    </g>`;
}
function mw(t, e) {
  const n = e.selection;
  if (!n) return $;
  const i = e.palette, o = 4 / e.scale, s = (r) => _`<circle cx=${r.x} cy=${r.y} r=${o} fill=${i.selection}></circle>`;
  if (n.kind === "node") {
    const r = t.nodes.find((l) => l.id === n.id);
    return r ? s(r) : $;
  }
  if (n.kind === "wall") {
    const r = At(Nd, t, ur).get(n.id), l = Wn(t, n.id);
    if (!r || !l) return $;
    const a = se(l.dir);
    return _`
      <path d=${ge(r)} fill=${i.selection} fill-opacity="0.15" stroke=${i.selection} stroke-width="1.5"
        stroke-dasharray="4 3" vector-effect=${ee}></path>
      ${s(l.a)}${s(l.b)}
      ${La(l.a, l.b, a, l.leftOff + 18 / e.scale, e)}`;
  }
  if (n.kind === "opening") {
    const r = t.openings.find((u) => u.id === n.id), l = r ? Wn(t, r.wallId) : null;
    if (!r || !l) return $;
    const a = P(se(l.dir), -1), c = l.rightOff + 18 / e.scale, f = (u) => B(l.a, P(l.dir, u)), h = [[0, r.offset], [r.offset, r.offset + r.width], [r.offset + r.width, l.len]];
    return _`
      <path d=${ge(No(l, r.offset, r.offset + r.width))} fill="none" stroke=${i.selection}
        stroke-width="1.5" stroke-dasharray="4 3" vector-effect=${ee}></path>
      ${h.filter(([u, p]) => p - u >= 1).map(([u, p]) => La(f(u), f(p), a, c, e))}`;
  }
  if (n.kind === "zone" && e.mode === "automation") {
    const r = t.zones.find((l) => l.id === n.id);
    return r ? _`<path class="zone-pick" d=${ge(re(t, r))} fill="none" stroke=${i.selection} stroke-width="2.5"
      vector-effect=${ee}></path>` : $;
  }
  return $;
}
function gw(t, e, n) {
  return z(t, e) < 1e-6 ? null : No(Qc(t, e, n.thickness, n.baseline), 0, z(t, e));
}
function bw(t, e) {
  const { preview: n, palette: i } = e, o = 1e7, s = n.orthoFrom, r = n.opening, l = r ? Wn(t, r.wallId) : null;
  return _`
    ${s ? _`<path d=${`M${s.x - o} ${s.y}H${s.x + o}M${s.x} ${s.y - o}V${s.y + o}`}
      stroke=${i.snap} stroke-width="0.75" stroke-dasharray="6 4" stroke-opacity="0.6" vector-effect=${ee}></path>` : $}
    ${(n.walls ?? []).map((a) => {
    const c = gw(a.a, a.b, a.props);
    return _`<g class="preview-wall">
        ${c ? _`<path d=${ge(c)} fill=${i.selection} fill-opacity="0.35"></path>` : $}
        <line x1=${a.a.x} y1=${a.a.y} x2=${a.b.x} y2=${a.b.y} stroke=${i.selection} stroke-width="1"
          stroke-dasharray="4 3" vector-effect=${ee}></line></g>`;
  })}
    ${r && l ? _`<path class=${`preview-opening${r.invalid ? " invalid" : ""}`}
      d=${ge(No(l, r.offset, r.offset + r.width))}
      fill=${r.invalid ? i.invalid : r.kind === "window" ? i.window : i.selection} fill-opacity="0.55"></path>` : $}
    ${vw(t, e)}`;
}
function ww(t, e) {
  const n = e.palette, i = 5 / e.scale;
  return _`<g class="snap-start">
    <rect x=${t.x - i} y=${t.y - i} width=${2 * i} height=${2 * i} fill="none" stroke=${n.background}
      stroke-width="4" vector-effect=${ee}></rect>
    <rect x=${t.x - i} y=${t.y - i} width=${2 * i} height=${2 * i} fill="none" stroke=${n.snap}
      stroke-width="1.5" vector-effect=${ee}></rect></g>`;
}
function vw(t, e) {
  const n = e.preview, i = e.palette, o = n.anchor ? ww(n.anchor, e) : $, s = n.snap;
  if (!s || s.kind === "none") return o;
  const r = (p) => p / e.scale, { x: l, y: a } = s.pt, c = { stroke: i.background, width: "3" };
  let f, h = $;
  if (s.kind === "node" || s.kind === "corner") {
    const p = r(5);
    f = _`<g class=${s.kind === "node" ? "snap-node" : "snap-corner"}><rect x=${l - p} y=${a - p} width=${2 * p} height=${2 * p} fill=${i.snap}
      stroke=${c.stroke} stroke-width=${c.width} paint-order="stroke" vector-effect=${ee}></rect></g>`;
  } else if (s.kind === "mid") {
    const p = r(11) / Math.sqrt(3), m = `M${l} ${a - p}L${l + p * 0.866} ${a + p / 2}L${l - p * 0.866} ${a + p / 2}Z`;
    f = _`<g class="snap-mid"><path d=${m} fill=${i.snap} stroke=${c.stroke} stroke-width=${c.width}
      paint-order="stroke" stroke-linejoin="round" vector-effect=${ee}></path></g>`;
  } else if (s.kind === "zoneVertex") {
    const p = r(7), m = `M${l} ${a - p}L${l + p} ${a}L${l} ${a + p}L${l - p} ${a}Z`;
    f = _`<g class="snap-zone-vertex"><path d=${m} fill="none" stroke=${c.stroke} stroke-width="5"
      vector-effect=${ee}></path><path d=${m} fill="none" stroke=${i.snap} stroke-width="2" vector-effect=${ee}></path></g>`;
  } else if (s.kind === "wall" || s.kind === "zoneEdge") {
    const p = r(5), m = `M${l - p} ${a - p}L${l + p} ${a + p}M${l - p} ${a + p}L${l + p} ${a - p}`;
    f = _`<g class="snap-wall">
      <path d=${m} fill="none" stroke=${c.stroke} stroke-width="5" stroke-linecap="round" vector-effect=${ee}></path>
      <path d=${m} fill="none" stroke=${i.snap} stroke-width="2" stroke-linecap="round" vector-effect=${ee}></path></g>`;
    const v = s.endpoint.kind === "wall" ? At(Nd, t, ur).get(s.endpoint.wallId) : void 0;
    v && (h = _`<path class="snap-wall-hl" d=${ge(v)} fill="none" stroke=${i.snap} stroke-width="2.5"
        stroke-opacity="0.9" vector-effect=${ee}></path>`);
  } else {
    const p = r(4), m = `M${l - p} ${a}H${l + p}M${l} ${a - p}V${a + p}`;
    f = _`<g class="snap-grid">
      <path d=${m} fill="none" stroke=${c.stroke} stroke-width="4" stroke-linecap="round" vector-effect=${ee}></path>
      <path d=${m} fill="none" stroke=${i.snap} stroke-width="1.5" stroke-linecap="round" vector-effect=${ee}></path></g>`;
  }
  const u = d(`snapmark.${s.kind}`);
  return _`
    ${h}${o}${f}
    <text class="snap-label" x=${l + r(9)} y=${a - r(9)} font-size=${r(11)} fill=${i.snap} stroke=${i.background}
      stroke-width="3" paint-order="stroke" vector-effect=${ee} font-family="system-ui, sans-serif">${u}</text>`;
}
function $w(t, e) {
  var u;
  const n = e.preview.level ?? t, i = e.palette, o = At(cw, n, (p) => iu(p, !0)), s = n.walls.filter((p) => p.type === "railing" || p.type === "fence"), r = s.length ? At(uw, n, eu) : null, l = e.selection, a = (e.mode ?? "plan") === "plan", c = a ? $ : String(i.dimOpacity), f = (l == null ? void 0 : l.kind) === "zone" ? l.id : null, h = e.mode ?? "plan";
  return _`
    ${ow(n, { palette: i, scale: e.scale, selectedId: f, mode: h === "automation" ? "plan" : h })}
    <path class="walls" d=${o.map((p) => p.map(ge).join("")).join("")} fill=${i.wall} fill-rule="evenodd" opacity=${c}></path>
    ${r ? _`<g class="railings" opacity=${c}>${s.flatMap((p) => (r.get(p.id) ?? []).map((m) => _`<path d=${ge(m)} fill=${i.railing}></path>`))}</g>` : $}
    <g class="openings" opacity=${c}>${n.openings.map((p) => pw(n, p, e))}</g>
    <g class="wall-breaks" opacity=${c}>${dw(n, e)}</g>
    ${a ? aw(n, {
    palette: i,
    scale: e.scale,
    selectedId: f,
    draft: e.preview.zoneDraft,
    vertex: ((u = e.preview.zoneVertex) == null ? void 0 : u.zoneId) === f ? e.preview.zoneVertex.index : null
  }) : $}
    <g class="devices-layer">${a ? $ : ew(n, {
    palette: i,
    scale: e.scale,
    selection: l,
    showCones: e.showCones ?? !0,
    dim: !1,
    preview: e.preview.device,
    ...h === "binding" || h === "automation" ? {
      bindingStatus: h === "binding" ? e.bindingStatus : void 0,
      containerState: e.containerState,
      live: e.live,
      bubbles: e.bubbles
    } : {}
  })}</g>
    <g class="selection">${mw(n, e)}</g>
    <g class="preview">${bw(n, e)}</g>`;
}
const yw = {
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
}, kw = {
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
function xw(t) {
  return t ? yw : kw;
}
const zs = 1, Ca = 1e-6;
function Mw(t, e, n, i, o) {
  const s = (a) => a > Ca && a < o - Ca, r = new Set(t.nodes.filter((a) => {
    var c;
    return ((c = a.host) == null ? void 0 : c.wallId) === e.id;
  }).map((a) => a.id)), l = [];
  for (const a of r) {
    const c = go(t, a).host.offset;
    s(c) && l.push({ t: c, nodeId: a });
  }
  for (const a of t.walls) {
    if (a.id === e.id || [a.a, a.b].some((v) => v === e.a || v === e.b || r.has(v))) continue;
    const c = te(t, a.a), f = te(t, a.b), h = z(c, f), u = h === 0 ? null : Re(n, i, c, O(f, c));
    if (!u) continue;
    const p = mo(u, c, f) * h;
    if (p < -zs || p > h + zs) continue;
    const m = q(O(u, n), i);
    s(m) && l.push({ t: m, wall: a, pt: u });
  }
  return l;
}
function Ia(t, e) {
  let n;
  for (const i of t) {
    const o = Math.abs(i.t - e), s = n ? Math.abs(n.t - e) : 1 / 0;
    (o < s || o === s && "nodeId" in i) && (n = i);
  }
  return n;
}
function Da(t, e) {
  if ("nodeId" in e)
    return delete go(t, e.nodeId).host, e.nodeId;
  for (const s of [e.wall.a, e.wall.b]) if (z(te(t, s), e.pt) <= zs) return s;
  const { pt: n, offset: i } = ko(t, e.wall, e.pt), o = { id: oe(), x: n.x, y: n.y, host: { wallId: e.wall.id, offset: i } };
  return t.nodes.push(o), o.id;
}
function _w(t, e, n) {
  const i = t.walls.find((b) => b.id === e);
  if (!i) return t;
  const o = te(t, i.a), s = te(t, i.b), r = z(o, s), l = po(O(s, o)), a = q(O(n, o), l), c = Mw(t, i, o, l, r), f = Ia(c.filter((b) => b.t < a), a), h = Ia(c.filter((b) => b.t > a), a);
  if (!f && !h) return Ar(t, e);
  const u = Fe(t), p = u.walls.find((b) => b.id === e);
  let m = e, v = 0;
  if (h) {
    const b = Da(u, h);
    if (v = q(O(te(u, b), o), l), f) {
      const y = { ...p, id: oe(), a: b };
      u.walls.push(y), m = y.id;
    } else
      p.a = b;
  }
  f && (p.b = Da(u, f));
  const w = (b, y) => b.wallId !== e || f && y <= f.t ? !0 : !h || y < h.t ? !1 : (b.wallId = m, b.offset -= v, !0);
  u.openings = u.openings.filter((b) => w(b, b.offset + b.width / 2)), u.devices = u.devices.filter((b) => b.placement.mode !== "wall" || w(b.placement, b.placement.offset));
  for (const b of u.nodes) b.host && !w(b.host, b.host.offset) && delete b.host;
  for (const b of u.zones) {
    const y = b.shape;
    y.kind === "polygon" && (y.vertices = y.vertices.map((k) => k.kind !== "wall" || w(k, k.offset) ? k : vr(k)));
  }
  return xo(u), et(u, t);
}
function Aw(t, e, n) {
  return e.some((i, o) => be(t, i, e[(o + 1) % e.length]) <= n);
}
function Wr(t, e, n) {
  const i = ur(t);
  for (const [o, s] of i) if (Le(e, s)) return o;
  for (const [o, s] of i) if (Aw(e, s, n)) return o;
  return null;
}
function Sw(t, e) {
  for (const n of t.openings) {
    const i = t.walls.find((l) => l.id === n.wallId);
    if (!i) continue;
    const o = le(t, i);
    if (o.len < 1e-9) continue;
    const { t: s, side: r } = Ye(o, e);
    if (s >= n.offset && s <= n.offset + n.width && r >= -o.rightOff && r <= o.leftOff) return n.id;
  }
  return null;
}
function Lw(t, e, n, i) {
  const o = Sw(t, e);
  if (o) return { kind: "opening", id: o };
  if ((i == null ? void 0 : i.kind) === "wall") {
    const r = t.walls.find((l) => l.id === i.id);
    if (r)
      for (const l of [r.a, r.b]) {
        const a = t.nodes.find((c) => c.id === l);
        if (a && z(e, a) <= n) return { kind: "node", id: l };
      }
  }
  const s = Wr(t, e, n);
  return s ? { kind: "wall", id: s } : null;
}
const Cw = (t, e) => t.zones.filter((n) => n.id !== e).map((n) => re(t, n)).filter((n) => n.length >= 3);
function Pd(t, e, n, i, o) {
  if (n.alt) {
    const l = n.shift && i ? Hr(i, n.pt) : n.pt;
    return { vertex: { kind: "free", x: l.x, y: l.y }, snap: null };
  }
  const s = Mt(e, n.pt, { tolMm: t.tolMm(), grid: t.grid(), from: i, ortho: n.shift, zones: Cw(e, o), corners: Jc(e) }), r = s.endpoint;
  if (s.kind === "node" && r.kind === "node")
    return { vertex: { kind: "node", nodeId: r.nodeId, x: s.pt.x, y: s.pt.y }, snap: s };
  if (s.kind === "corner" && s.corner) {
    const l = s.corner, a = Ct(e, l.wallId), c = a !== null && l.offset >= -Vi && l.offset <= a + Vi, f = c ? Math.max(0, Math.min(a, l.offset)) : l.offset, h = c ? Pn(e, l.wallId, l.side, f) : null;
    if (h) return { vertex: { kind: "wall", wallId: l.wallId, offset: f, side: l.side, x: h.x, y: h.y }, snap: s };
  }
  if ((s.kind === "mid" || s.kind === "wall") && r.kind === "wall") {
    const l = e.walls.find((a) => a.id === r.wallId);
    if (l) {
      const a = Ye(le(e, l), n.pt).side >= 0 ? "left" : "right", c = Pn(e, l.id, a, r.offset) ?? s.pt;
      return { vertex: { kind: "wall", wallId: l.id, offset: r.offset, side: a, x: c.x, y: c.y }, snap: { ...s, pt: c } };
    }
  }
  return { vertex: { kind: "free", x: s.pt.x, y: s.pt.y }, snap: s };
}
function Td(t, e, n) {
  const i = [];
  for (const o of t.zones) {
    const s = re(t, o);
    if (s.length < 3) continue;
    (s.some((l, a) => be(e, l, s[(a + 1) % s.length]) <= n) || Be(s, e)) && i.push({ id: o.id, area: Math.abs(Ce(s)) });
  }
  return i.sort((o, s) => o.area - s.area || (o.id < s.id ? -1 : o.id > s.id ? 1 : 0)), i.map((o) => o.id);
}
function Vd(t, e) {
  const n = t.zones.find((i) => i.id === e);
  return n && n.shape.kind === "polygon" ? { o: re(t, n), v: n.shape.vertices } : null;
}
function Iw(t, e, n, i) {
  var r;
  const o = (r = Vd(t, e)) == null ? void 0 : r.o;
  if (!o) return null;
  let s = -1;
  return o.forEach((l, a) => {
    z(n, l) <= i && (s < 0 || z(n, l) < z(n, o[s])) && (s = a);
  }), s < 0 ? null : { index: s, from: o[(s + o.length - 1) % o.length] };
}
function Dw(t, e, n, i) {
  const o = Vd(t, e);
  if (!o || o.o.some((w) => z(n, w) <= i)) return null;
  const { o: s, v: r } = o;
  let l = -1, a = 1 / 0;
  if (s.forEach((w, b) => {
    const y = be(n, w, s[(b + 1) % s.length]);
    y <= i && y < a && (l = b, a = y);
  }), l < 0) return null;
  const c = s[l], f = s[(l + 1) % s.length], h = Math.max(0, Math.min(1, mo(n, c, f))), u = Gc(c, f, h), p = r[l], m = r[(l + 1) % r.length], v = p.kind === "wall" && m.kind === "wall" && p.wallId === m.wallId && p.side === m.side ? { kind: "wall", wallId: p.wallId, side: p.side, offset: p.offset + h * (m.offset - p.offset), x: u.x, y: u.y } : { kind: "free", x: Math.round(u.x), y: Math.round(u.y) };
  return { index: l + 1, vertex: v };
}
function Ew(t, e) {
  let n = null, i = null, o = null, s = null, r = null, l = !1, a = !1, c = { x: 0, y: 0 }, f = null, h = [];
  const u = () => {
    const w = t.selection();
    return (w == null ? void 0 : w.kind) === "zone" ? w.id : null;
  }, p = () => {
    i = null, o = null, s = null, r = null, l = !1, a = !1;
  }, m = () => f && f.zoneId === u() ? f : null;
  function v(w) {
    if (!i || !o || !a && z(w.pt, c) <= Eo / t.scale()) return;
    a = !0;
    const b = Pd(t, o, w, i.from, i.zoneId);
    r = b.snap, l = w.shift, s = Up(o, i.zoneId, i.index, b.vertex);
  }
  return {
    note() {
      h = [h[h.length - 1] ?? null, t.selection()];
    },
    press(w) {
      p(), f = null, c = w.pt;
      const b = u(), y = t.level(), k = b === null ? null : Iw(y, b, w.pt, t.tolMm());
      return b === null || !k ? !1 : (i = { zoneId: b, ...k }, o = s = y, !0);
    },
    pick(w) {
      const b = Td(t.level(), w, t.tolMm());
      if (b.length === 0) {
        n = null, e(null);
        return;
      }
      const y = u(), k = y !== null && n !== null && z(w, n) <= t.tolMm() ? b.indexOf(y) : -1;
      n = w, e({ kind: "zone", id: b[(k + 1) % b.length] });
    },
    forget() {
      n = null;
    },
    active: () => i !== null,
    move(w) {
      v(w);
    },
    up(w) {
      if (!i) return;
      v(w);
      const b = s, y = o, k = a, M = i;
      p(), k ? b && y && b !== y && t.commit(b) : f = { zoneId: M.zoneId, index: M.index };
    },
    dblclick(w) {
      const b = h[0];
      if ((b == null ? void 0 : b.kind) !== "zone") return;
      const y = t.level(), k = Dw(y, b.id, w.pt, t.tolMm());
      if (!k) return;
      const M = Wp(y, b.id, k.index, k.vertex);
      M !== y && (t.commit(M), e(b), n = null);
    },
    key(w) {
      if (w === "Escape" && i)
        return p(), !0;
      const b = m();
      if (w === "Escape" && b)
        return f = null, !0;
      if ((w === "Delete" || w === "Backspace") && b) {
        const y = t.level(), k = jp(y, b.zoneId, b.index);
        return k === y ? (t.notify(d("zones.minVertices")), !0) : (f = null, t.commit(k), !0);
      }
      return !1;
    },
    preview() {
      if (i && s) {
        const b = { level: s };
        return r && (b.snap = r), l && (b.orthoFrom = i.from), b;
      }
      const w = m();
      return w ? { zoneVertex: w } : {};
    },
    cancel() {
      p(), f = null, n = null;
    }
  };
}
function Ow(t) {
  let e = null, n = null, i = null, o = !1, s = { x: 0, y: 0 }, r = null;
  const l = (p) => {
    t.select(p);
  }, a = () => {
    e = null, n = null, i = null, r = null, o = !1;
  }, c = Ew(t, l), f = (p) => p.kind === "none" ? { x: Math.round(p.pt.x), y: Math.round(p.pt.y) } : p.pt, h = (p, m, v) => Ye(le(p, p.walls.find((w) => w.id === m)), v).t;
  function u(p) {
    const m = e;
    if (!(!m || !n) && !(p.pt.x === s.x && p.pt.y === s.y))
      if (o = !0, m.kind === "node") {
        const v = Mt(n, p.pt, {
          tolMm: t.tolMm(),
          grid: t.grid(),
          from: m.origin,
          ortho: p.shift,
          excludeNodeIds: [m.nodeId]
        }), w = v.endpoint, b = (v.kind === "wall" || v.kind === "mid") && w.kind === "wall", y = v.kind === "node" && w.kind === "node" && w.nodeId !== m.nodeId, k = n.nodes.find((C) => C.id === m.nodeId), M = !!k.host && b && w.kind === "wall" && w.wallId === k.host.wallId;
        let x = n;
        if (k.host && !M) {
          const C = structuredClone(n);
          delete C.nodes.find((A) => A.id === m.nodeId).host, x = C;
        }
        let S = Yp(x, m.nodeId, f(v));
        if (y && w.kind === "node")
          S = nm(S, m.nodeId, w.nodeId);
        else if (b && w.kind === "wall" && !M) {
          const C = n.walls.find((A) => A.id === w.wallId);
          if (C && C.a !== m.nodeId && C.b !== m.nodeId) {
            const A = structuredClone(S);
            A.nodes.find((T) => T.id === m.nodeId).host = { wallId: w.wallId, offset: w.offset }, S = et(A, S);
          }
        }
        i = S;
      } else if (m.kind === "wall") {
        const v = n.walls.find((y) => y.id === m.wallId), w = Mt(n, p.pt, {
          tolMm: t.tolMm(),
          grid: t.grid(),
          from: m.origin,
          ortho: p.shift,
          excludeNodeIds: [v.a, v.b]
        }), b = O(w.pt, m.origin);
        i = Jp(
          n,
          m.wallId,
          w.kind === "none" ? { x: Math.round(b.x), y: Math.round(b.y) } : b
        );
      } else {
        const v = n.openings.find((w) => w.id === m.openingId);
        i = du(n, v.id, h(n, v.wallId, p.pt) - m.grab);
      }
  }
  return {
    id: "select",
    down(p) {
      a(), s = p.pt, c.note();
      const m = t.level(), v = p.ctrl ? Wr(m, p.pt, t.tolMm()) : null;
      if (v) {
        l(null), t.commit(_w(m, v, p.pt));
        return;
      }
      if (c.press(p)) return;
      const w = t.selection(), b = Lw(m, p.pt, t.tolMm(), w);
      if (!b) {
        c.pick(p.pt);
        return;
      }
      if (c.forget(), l(b), r = n = i = m, b.kind === "node") {
        let y = b.id;
        const k = (w == null ? void 0 : w.kind) === "wall" ? m.walls.find((M) => M.id === w.id) : void 0;
        if (p.alt && k) {
          const M = em(m, k.id, k.a === b.id ? "a" : "b");
          n = i = M.level, y = M.nodeId, l({ kind: "node", id: y });
        }
        e = { kind: "node", nodeId: y, origin: te(n, y) };
      } else if (b.kind === "wall")
        e = { kind: "wall", wallId: b.id, origin: p.pt };
      else if (b.kind === "opening") {
        const y = m.openings.find((k) => k.id === b.id);
        e = { kind: "opening", openingId: y.id, grab: h(m, y.wallId, p.pt) - y.offset };
      }
    },
    move(p) {
      c.active() ? c.move(p) : u(p);
    },
    up(p) {
      if (c.active()) {
        c.up(p);
        return;
      }
      e && u(p);
      const m = o, v = i, w = r;
      a(), m && v && w && v !== w && t.commit(v);
    },
    dblclick(p) {
      c.dblclick(p);
    },
    key(p) {
      return p === "Escape" && e ? (a(), !0) : c.key(p);
    },
    preview() {
      return !e || !i ? c.preview() : { level: i, orthoFrom: e.kind === "node" ? e.origin : void 0 };
    },
    cancel() {
      a(), c.cancel();
    }
  };
}
function Hd() {
  let t = "", e = "", n = "first";
  const i = () => {
    t = "", e = "", n = "first";
  }, o = () => t !== "" || e !== "";
  return {
    get first() {
      return t;
    },
    get second() {
      return e;
    },
    typing: o,
    clear: i,
    key(s, r, l) {
      return /^[0-9]$/.test(s) || s === " " ? (n === "first" ? t += s : e += s, !0) : s === "Backspace" ? (n === "first" ? t = t.slice(0, -1) : e = e.slice(0, -1), !0) : s === "Tab" ? (n = n === "first" ? "second" : "first", !0) : s === "Enter" ? (r(), !0) : s === "Escape" ? (o() ? i() : l(), !0) : !1;
    },
    tracker: (s) => ({ first: t, second: e, field: n, at: s })
  };
}
function Nw(t) {
  let e = null, n = { x: 0, y: 0 };
  const i = Hd(), o = () => {
    e = null, i.clear();
  }, s = (c) => Mt(t.level(), c, { tolMm: t.tolMm(), grid: t.grid(), ortho: !1 });
  function r() {
    if (!e) return null;
    if (i.typing()) {
      const c = Un(i.first, { min: 1 }), f = Un(i.second, { min: 1 });
      return c === null || f === null ? null : { x: e.x + (n.x >= e.x ? c : -c), y: e.y + (n.y >= e.y ? f : -f) };
    }
    return s(n).pt;
  }
  const l = (c, f) => Math.abs(c.x - f.x) < 1 || Math.abs(c.y - f.y) < 1;
  function a(c) {
    if (!e || l(e, c)) return;
    const f = Xp(t.level(), e, c, t.wallProps(), t.boxMeasure());
    f !== t.level() && (t.commit(f), o());
  }
  return {
    id: "box",
    down(c) {
      if (n = c.pt, !e) {
        e = s(c.pt).pt;
        return;
      }
      const f = r();
      f && a(f);
    },
    move(c) {
      n = c.pt;
    },
    up() {
    },
    key(c) {
      return e ? i.key(c, () => {
        const f = r();
        f && a(f);
      }, o) : !1;
    },
    preview() {
      if (!e) return { snap: s(n) };
      const c = r(), f = {
        tracker: i.tracker(n),
        anchor: e,
        snap: i.typing() ? void 0 : s(n)
      };
      if (!c || l(e, c)) return f;
      const h = t.wallProps(), u = Fu(e, c, h.thickness, t.boxMeasure());
      return u && (f.walls = u.map((p, m) => ({ a: p, b: u[(m + 1) % 4], props: { ...h, baseline: "center" } }))), f;
    },
    cancel() {
      o();
    }
  };
}
const Ea = (t) => Math.round(t * 1e3) / 1e3 + 0;
function Pw(t) {
  let e = null, n = null, i = null, o = { x: 0, y: 0 }, s = !1, r = null;
  const l = Hd(), a = () => {
    e = null, n = null, i = null, r = null, l.clear();
  }, c = (u, p) => Mt(t.level(), u, { tolMm: t.tolMm(), grid: t.grid(), from: n ?? void 0, ortho: p && n !== null });
  function f() {
    if (!n) return null;
    const u = c(o, s), p = Un(l.first, { min: 1 }), m = Un(l.second);
    if (p === null && m === null) return { pt: u.pt, endpoint: u.endpoint, snap: u };
    const v = p ?? z(n, u.pt);
    let w = u.pt;
    if (m === null && z(n, u.pt) < 1) {
      const M = r ?? { x: 1, y: 0 };
      w = { x: n.x + M.x, y: n.y + M.y };
    }
    if (m !== null) {
      const M = m * Math.PI / 180;
      w = { x: n.x + Math.cos(M), y: n.y - Math.sin(M) };
    }
    const b = C1(n, w, v), y = { x: Ea(b.x), y: Ea(b.y) }, k = t.level().nodes.find((M) => Math.hypot(M.x - y.x, M.y - y.y) < 1);
    return k ? { pt: { x: k.x, y: k.y }, endpoint: { kind: "node", nodeId: k.id }, snap: u } : { pt: y, endpoint: { kind: "free", pt: y }, snap: u };
  }
  function h() {
    const u = f();
    if (!e || !u) return;
    const p = Kp(t.level(), e, u.endpoint, t.wallProps());
    if (p.endNodeId === null) return;
    p.wallId !== null ? (t.commit(p.level), i === null && (i = p.level.walls.find((y) => y.id === p.wallId).a)) : i === null && e.kind === "node" && (i = e.nodeId);
    const m = p.endNodeId === i, v = n, w = te(p.level, p.endNodeId), b = z(v, w);
    if (b > 0 && (r = { x: (w.x - v.x) / b, y: (w.y - v.y) / b }), l.clear(), m) {
      a();
      return;
    }
    e = { kind: "node", nodeId: p.endNodeId }, n = te(p.level, p.endNodeId);
  }
  return {
    id: "wall",
    down(u) {
      if (o = u.pt, s = u.shift, !e) {
        const p = c(u.pt, !1);
        e = p.endpoint, n = p.pt;
        return;
      }
      h();
    },
    move(u) {
      o = u.pt, s = u.shift;
    },
    up() {
    },
    key(u, p) {
      return s = p.shift, e ? l.key(u, h, a) : !1;
    },
    preview() {
      if (!n) return { snap: Mt(t.level(), o, { tolMm: t.tolMm(), grid: t.grid(), ortho: !1 }) };
      const u = f();
      return {
        walls: [{ a: n, b: u.pt, props: t.wallProps() }],
        snap: u.snap,
        tracker: l.tracker(u.pt),
        orthoFrom: s ? n : void 0,
        anchor: n
      };
    },
    cancel() {
      a();
    }
  };
}
function Tw(t, e) {
  let n = null;
  const i = () => t.openingDefaults(e);
  function o() {
    if (!n) return null;
    const s = t.level(), r = Wr(s, n, t.tolMm());
    if (!r) return null;
    const l = le(s, s.walls.find((c) => c.id === r)), a = Ye(l, n).t;
    return { wallId: r, center: a, pt: B(l.a, P(l.dir, a)) };
  }
  return {
    id: e,
    down(s) {
      n = s.pt;
      const r = o();
      if (!r) return;
      const l = i(), a = ep(t.level(), r.wallId, e, r.center, l.width, l);
      a.openingId !== null && t.commit(a.level);
    },
    move(s) {
      n = s.pt;
    },
    up() {
    },
    key() {
      return !1;
    },
    preview() {
      const s = o();
      if (!s) return {};
      const { width: r } = i(), l = s.center - r / 2;
      return {
        // The same test addOpening runs on a click, without building the level.
        opening: { wallId: s.wallId, offset: l, width: r, kind: e, invalid: !wo(t.level(), s.wallId, l, r) },
        snap: { pt: s.pt, kind: "wall", endpoint: { kind: "wall", wallId: s.wallId, offset: s.center } }
      };
    },
    cancel() {
      n = null;
    }
  };
}
const Oa = 3, Vw = 1, He = (t) => ({ x: t.x, y: t.y });
function Hw(t) {
  let e = [], n = null, i = !1, o = null, s = !1;
  const r = () => e.length ? He(e[e.length - 1]) : void 0;
  function l(h) {
    const u = e.length;
    if (u === 0) return !1;
    const p = e.map(He);
    if (z(p[u - 1], h) <= Vw) return !0;
    if (u >= 2) {
      const m = O(p[u - 1], p[u - 2]), v = O(h, p[u - 1]);
      if (Math.abs(pe(m, v)) <= 1e-9 * Math.hypot(m.x, m.y) * Math.hypot(v.x, v.y) && q(m, v) < 0) return !0;
    }
    for (let m = 0; m + 2 < u; m++) if (br(p[u - 1], h, p[m], p[m + 1])) return !0;
    return !1;
  }
  function a(h) {
    if (e.length < Oa) return null;
    const u = t.tolMm(), p = He(e[0]), m = He(e[e.length - 1]);
    return z(h, p) <= u ? p : z(h, m) <= u ? m : null;
  }
  function c() {
    var p;
    if (e.length < Oa || Hi(e.map(He))) return !1;
    const h = t.level(), u = Bp(h, e, t.zoneName());
    return u.zoneId === null ? !1 : (e = [], n = null, i = !1, t.commit(t.zoneAutomation() ? u.level : kr(u.level, u.zoneId, !1)), (p = t.zonePlaced) == null || p.call(t), t.select({ kind: "zone", id: u.zoneId }), !0);
  }
  const f = (h) => Pd(t, t.level(), h, r());
  return {
    id: "zone",
    down(h) {
      if (a(h.pt)) {
        c();
        return;
      }
      const u = f(h).vertex;
      l(He(u)) || (e = [...e, u], n = He(u), i = !1);
    },
    move(h) {
      s = h.shift;
      const u = a(h.pt);
      if (u) {
        n = u, o = null, i = Hi(e.map(He));
        return;
      }
      const p = f(h);
      o = p.snap, n = He(p.vertex), i = l(n);
    },
    up() {
    },
    key(h) {
      return h === "Enter" ? c() : h === "Backspace" || h === "Delete" || h === "Undo" ? e.length === 0 ? !1 : (e = e.slice(0, -1), i = !1, !0) : h === "Escape" ? e.length === 0 ? !1 : (e = [], n = null, i = !1, !0) : !1;
    },
    preview() {
      const h = {};
      e.length > 0 && (h.zoneDraft = { points: e.map(He), cursor: n, invalid: i }), o && (h.snap = o);
      const u = r();
      return s && u && (h.orthoFrom = u), h;
    },
    cancel() {
      e = [], n = null, i = !1, o = null, s = !1;
    }
  };
}
function zw(t) {
  return t.zoneMethod() === "polygon" ? Hw(t) : {
    id: "zone",
    down(e) {
      var i;
      const n = Rp(t.level(), e.pt, t.zoneName());
      if (n.zoneId === null) {
        t.notify(d("zones.noLoop"));
        return;
      }
      n.existing || (t.commit(t.zoneAutomation() ? n.level : kr(n.level, n.zoneId, !1)), (i = t.zonePlaced) == null || i.call(t)), t.select({ kind: "zone", id: n.zoneId });
    },
    move() {
    },
    up() {
    },
    key() {
      return !1;
    },
    preview() {
      return {};
    },
    cancel() {
    }
  };
}
const Na = (t, e) => {
  var n;
  return JSON.stringify((n = t.devices.find((i) => i.id === e)) == null ? void 0 : n.placement);
}, Rw = (t, e, n) => n === void 0 || Na(t, n) !== Na(e, n);
function Bw(t, e, n, i) {
  const o = e.placement;
  if (o.mode === "free" && n) return O(n, i);
  if (o.mode !== "wall" || e.props.kind !== "equipment") return { x: 0, y: 0 };
  const s = Pn(t, o.wallId, o.side, o.offset);
  return s ? O(s, i) : { x: 0, y: 0 };
}
function Fw(t) {
  let e = null, n = null;
  const i = yd(t);
  let o = null, s = null, r = !1, l = { x: 0, y: 0 };
  const a = (u) => {
    e = u, t.select(u);
  }, c = () => {
    n = null, o = null, s = null, r = !1;
  };
  function f(u) {
    if (!n || !o || !r && z(u.pt, l) <= Eo / t.scale()) return;
    if (r = !0, u.pt.x === l.x && u.pt.y === l.y) {
      s = o;
      return;
    }
    const p = o.devices.find((x) => x.id === n.id);
    if (!p || p.placement.mode === "none") return;
    const m = u.shift ? Hr(l, u.pt) : u.pt, v = p.placement, w = v.mode === "free" ? null : de(o, p), b = v.mode === "free" ? v.rotation : w ? fr(Math.round(Ge(w.dir))) : 0, y = B(m, n.grab), k = xd(t, o, p.props.kind, y, b, zr(p.props.kind, v.mode)), M = k && k.mode === "wall" && v.mode === "wall" && v.aim !== void 0 ? { ...k, aim: v.aim } : k;
    s = M ? Pi(o, p.id, pr(o, p.props, h(o, p.placement, M, m, y), t.tolMm())) : o;
  }
  function h(u, p, m, v, w) {
    if (p.mode !== "wall" || m.mode !== "wall" || m.wallId !== p.wallId) return m;
    const b = u.walls.find((C) => C.id === p.wallId);
    if (!b) return m;
    const y = le(u, b), k = Math.max(0, Math.min(y.len, p.offset + q(O(v, l), y.dir))), M = Ye(y, w).side, x = t.tolMm(), S = p.side === "left" ? M < -(y.rightOff + x) ? "right" : "left" : M > y.leftOff + x ? "left" : "right";
    return { ...m, offset: k, side: S };
  }
  return {
    id: "device-select",
    down(u) {
      c(), l = u.pt;
      const p = t.level(), m = t.tolMm();
      if (i.start((e == null ? void 0 : e.kind) === "device" ? e.id : void 0, u)) return;
      const v = Cu(p, u.pt, m);
      if (!v) {
        a(null);
        return;
      }
      a({ kind: "device", id: v });
      const w = p.devices.find((y) => y.id === v), b = de(p, w);
      o = s = p, n = { id: v, grab: Bw(p, w, (b == null ? void 0 : b.pt) ?? null, u.pt) };
    },
    move(u) {
      i.active() ? i.move(u) : f(u);
    },
    up(u) {
      if (i.end(u)) return;
      n && f(u);
      const p = s, m = o, v = r, w = n == null ? void 0 : n.id;
      c(), v && p && m && p !== m && Rw(m, p, w) && t.commit(p);
    },
    key(u) {
      return u === "Escape" && i.cancel() ? !0 : u === "Escape" && n ? (c(), !0) : !1;
    },
    preview() {
      const u = i.working();
      return u ? { level: u } : n && s ? { level: s } : {};
    },
    cancel() {
      i.cancel(), c(), a(null);
    }
  };
}
function Uw(t) {
  return {
    id: "binding-select",
    down(e) {
      const n = Cu(t.level(), e.pt, t.tolMm());
      t.select(n ? { kind: "device", id: n } : null);
    },
    move() {
    },
    up() {
    },
    key(e) {
      return e !== "Escape" ? !1 : (t.select(null), !0);
    },
    preview: () => ({}),
    cancel() {
    }
  };
}
const Rs = 40, Ww = (t, e) => t.wires.some((n) => [n.from, n.to].some((i) => "block" in i && i.block === e.block && i.port === e.port));
function jw(t, e, n, i) {
  const o = t.blocks.find((p) => p.id === e);
  if ((o == null ? void 0 : o.kind) !== "bus") return t;
  const s = o.w >= o.h, r = s ? o.x : o.y, l = s ? o.w : o.h, a = zn(s ? i.x : i.y), c = n === "start" ? Math.min(a, r + l - Rs) : r, f = n === "end" ? Math.max(a, r + Rs) : r + l;
  if (c === r && f === r + l) return t;
  const h = s ? { x: c, w: f - c } : { y: c, h: f - c }, u = (p) => "bus" in p && p.bus === e ? { bus: e, at: Math.min(1, Math.max(0, (r + p.at * l - c) / (f - c))) } : p;
  return {
    ...t,
    blocks: t.blocks.map((p) => p.id === e ? { ...p, ...h } : p),
    wires: t.wires.map((p) => {
      const m = u(p.from), v = u(p.to);
      return m === p.from && v === p.to ? p : { ...p, from: m, to: v };
    })
  };
}
function qw(t) {
  let e = null, n = null, i = null, o = !1, s = { x: 0, y: 0 };
  const r = () => {
    e = null, n = null, i = null, o = !1;
  };
  function l(f, h) {
    const u = Ts(f, h, t.tolMm(), t.geo());
    return (u == null ? void 0 : u.kind) === "port" ? { block: u.block, port: u.port } : (u == null ? void 0 : u.kind) === "bus" ? { bus: u.id, at: u.at } : (u == null ? void 0 : u.kind) === "bus-end" ? { bus: u.id, at: u.end === "start" ? 0 : 1 } : null;
  }
  function a(f) {
    const h = e, u = n;
    if (!h || !u || !o && z(f.pt, s) <= Eo / t.scale()) return;
    if (o = !0, h.kind === "wire") {
      const w = l(u, f.pt);
      e = { ...h, to: f.pt, ok: !!w && !("error" in ia(u, h.from, w, t.geo())) };
      return;
    }
    if (h.kind === "bus-end") {
      i = jw(u, h.id, h.end, f.pt);
      return;
    }
    const p = u.blocks.find((w) => w.id === (h.kind === "pin" ? h.from.block : h.id));
    if (!p) return;
    if (h.kind === "pin") {
      i = gm(u, p.id, h.from.port, Dm(Ne(p, t.geo(), u), f.pt));
      return;
    }
    const m = zn(p.x + f.pt.x - s.x), v = zn(p.y + f.pt.y - s.y);
    i = m === p.x && v === p.y ? u : fm(u, p.id, m, v);
  }
  function c(f, h, u) {
    const p = l(f, u);
    if (!p) return;
    const m = ia(f, h, p, t.geo());
    if ("error" in m) {
      t.notify(d(`power.err.${m.error}`));
      return;
    }
    t.commitPower(m.schema), t.notify(null);
  }
  return {
    id: "power-select",
    down(f) {
      r(), s = f.pt;
      const h = t.power(), u = Ts(h, f.pt, t.tolMm(), t.geo());
      if (!u) {
        t.select(null);
        return;
      }
      if (u.kind === "chip") {
        t.setPosition(u.block, u.position);
        return;
      }
      if (u.kind === "wire") {
        t.select({ kind: "powerWire", id: u.id });
        return;
      }
      if (n = i = h, u.kind === "port") {
        const p = { block: u.block, port: u.port };
        if (Ww(h, p)) {
          e = { kind: "pin", from: p };
          return;
        }
        const m = h.blocks.find((w) => w.id === u.block), v = Lo(h, m, t.geo()).find((w) => w.name === u.port).pt;
        e = { kind: "wire", from: p, at: v, to: v, ok: !1 };
        return;
      }
      t.select({ kind: "powerBlock", id: u.id }), e = u.kind === "bus-end" ? { kind: "bus-end", id: u.id, end: u.end } : { kind: "move", id: u.id };
    },
    move(f) {
      a(f);
    },
    up(f) {
      a(f);
      const h = e, u = n, p = i, m = o;
      if (r(), !(!h || !u)) {
        if (!m) {
          (h.kind === "wire" || h.kind === "pin") && t.select({ kind: "powerBlock", id: h.from.block });
          return;
        }
        h.kind === "wire" ? c(u, h.from, f.pt) : p && p !== u && t.commitPower(p);
      }
    },
    key(f) {
      return f === "Escape" && e ? (r(), !0) : !1;
    },
    preview() {
      const f = e;
      return f ? f.kind === "wire" ? { wireDraft: { from: f.at, to: f.to, ok: f.ok } } : i ? { power: i } : {} : {};
    },
    cancel() {
      r();
    }
  };
}
function Zw(t, e) {
  const n = e.slice(6);
  return {
    id: e,
    down(i) {
      var c;
      let o;
      if (n === "device") {
        const f = t.placeDeviceId();
        if (!f) {
          t.notify(d("power.pickDevice"));
          return;
        }
        o = f;
      }
      const s = t.power(), r = hm(n, { x: 0, y: 0 }, s, o), l = Ne(r, t.geo(), ta(s, r)), a = { ...r, x: zn(i.pt.x - l.w / 2), y: zn(i.pt.y - l.h / 2) };
      t.commitPower(ta(s, a)), n === "device" && ((c = t.devicePlaced) == null || c.call(t)), t.pickTool("power-select"), t.select({ kind: "powerBlock", id: a.id });
    },
    move() {
    },
    up() {
    },
    key() {
      return !1;
    },
    preview: () => ({}),
    cancel() {
    }
  };
}
function Gw(t) {
  return {
    id: "zone-pick",
    down(e) {
      const n = Td(t.level(), e.pt, t.tolMm())[0];
      t.select(n ? { kind: "zone", id: n } : null);
    },
    move() {
    },
    up() {
    },
    key(e) {
      return e !== "Escape" ? !1 : (t.select(null), !0);
    },
    preview: () => ({}),
    cancel() {
    }
  };
}
const Kw = ["select", "box", "wall", "door", "window", "opening", "zone"], Xw = [
  "device-select",
  "ceiling_light",
  "wall_light",
  "motion_sensor",
  "illuminance_sensor",
  "climate_sensor",
  "leak_sensor",
  "wall_switch",
  "smart_button",
  "valve",
  "socket",
  "virtual_switch",
  "speaker",
  "exhaust_fan",
  "equipment"
], Yw = ["binding-select"], Qw = [
  "power-select",
  "power-device",
  "power-bus",
  "power-battery",
  "power-pv",
  "power-transfer",
  "power-remainder"
], Jw = ["zone-pick"], zd = {
  select: "V",
  box: "B",
  wall: "W",
  door: "D",
  window: "N",
  opening: "O",
  zone: "Z"
}, ev = {
  plan: Kw,
  equipment: Xw,
  binding: Yw,
  power: Qw,
  automation: Jw
};
function jr(t) {
  return ev[t];
}
function Bs(t, e) {
  switch (t) {
    case "select":
      return Ow(e);
    case "box":
      return Nw(e);
    case "wall":
      return Pw(e);
    case "door":
    case "window":
    case "opening":
      return Tw(e, t);
    case "zone":
      return zw(e);
    case "device-select":
      return Fw(e);
    case "binding-select":
      return Uw(e);
    case "power-select":
      return qw(e);
    case "zone-pick":
      return Gw(e);
    case "power-device":
    case "power-bus":
    case "power-battery":
    case "power-pv":
    case "power-transfer":
    case "power-remainder":
      return Zw(e, t);
    default:
      return E1(e, t);
  }
}
function ss(t, e, n) {
  return e.kind === "powerBlock" ? n.blocks.some((o) => o.id === e.id) : e.kind === "powerWire" ? n.wires.some((o) => o.id === e.id) : (e.kind === "wall" ? t.walls : e.kind === "node" ? t.nodes : e.kind === "opening" ? t.openings : e.kind === "device" ? t.devices : t.zones).some((o) => o.id === e.id);
}
const tv = {
  select: on,
  box: mg,
  wall: gg,
  door: Zm,
  window: $g,
  opening: Gm,
  zone: ag,
  "device-select": on,
  ceiling_light: Fm,
  wall_light: bg,
  motion_sensor: ad,
  illuminance_sensor: Bm,
  climate_sensor: cg,
  wall_switch: ld,
  smart_button: Qm,
  valve: fg,
  leak_sensor: dd,
  socket: cd,
  virtual_switch: hg,
  speaker: lg,
  phone: Um,
  exhaust_fan: rd,
  equipment: la,
  "binding-select": on,
  "zone-pick": on,
  "power-select": on,
  "power-device": la,
  "power-bus": og,
  "power-battery": Rm,
  "power-pv": ud,
  "power-transfer": rg,
  "power-remainder": Wm
}, Rd = (t) => g`<svg class="ticon" viewBox="0 0 24 24" aria-hidden="true">${_`<path d=${tv[t]}></path>`}</svg>`;
function nv(t) {
  switch (t.saveState) {
    case "saving":
      return d("save.saving");
    case "conflict":
      return d("save.conflict");
    case "error":
      return d("save.error");
    default:
      return t.dirty ? d("save.dirty") : d(t.saveState === "saved" ? "save.saved" : "save.clean");
  }
}
function iv(t) {
  return g`
    <div class="top"><div class="bar">
      ${t.lead ?? $}
      ${t.plans.length > 1 ? g`
        <select class="plan-pick" aria-label=${d("plan.pick")} title=${d("plan.pick")}
          ?disabled=${t.busy || t.saveState === "saving"} .value=${K(t.planId)}
          @change=${(e) => {
    const n = e.target, i = n.value;
    n.value = t.planId, i !== t.planId && t.onPickPlan(i);
  }}>
          ${t.plans.map((e) => g`<option value=${e.id} ?selected=${e.id === t.planId}>${e.name}</option>`)}
        </select>` : $}
      <button class="btn" data-action="new-plan" title=${d("plan.new")} aria-label=${d("plan.new")}
        ?disabled=${t.busy || t.saveState === "saving"} @click=${t.onNewPlan}>+</button>
      <button class="btn" data-action="delete-plan" title=${d("plan.delete")} aria-label=${d("plan.delete")}
        ?disabled=${t.busy || t.saveState === "saving"} @click=${t.onDeletePlan}>&#128465;</button>
      <span class="sp"></span>
      <button class="btn" title=${d("action.undo")} aria-label=${d("action.undo")} ?disabled=${!t.canUndo}
        @click=${t.onUndo}>↶</button>
      <button class="btn" title=${d("action.redo")} aria-label=${d("action.redo")} ?disabled=${!t.canRedo}
        @click=${t.onRedo}>↷</button>
      <span class="save-state ${t.saveState}" title=${t.saveState === "error" ? t.errorMessage ?? "" : ""}>
        ${nv(t)}${t.saveState === "error" && t.errorMessage ? g`: ${t.errorMessage}` : $}</span>
      <button class="btn primary" data-action="save" ?disabled=${t.busy || t.saveState === "saving"} @click=${t.onSave}>
        ${d("action.save")}</button>
    </div>${t.steps}</div>`;
}
const ov = ["box", "door", "zone", "ceiling_light", "power-device", "power-bus"];
function Bd(t, e, n) {
  return jr(t).map((i) => {
    const o = t === "plan" ? zd[i] : void 0, s = d(`tool.${i}`);
    return g`
      ${ov.includes(i) ? g`<div class="tool-sep"></div>` : $}
      <button class="tool ${e === i ? "on" : ""}" data-tool=${i} data-key=${o ?? $}
        aria-pressed=${e === i ? "true" : "false"} aria-keyshortcuts=${o ?? $}
        title=${o ? `${s} (${o})` : s} @click=${() => n(i)}>
        ${Rd(i)}<span class="tlabel">${s}</span></button>`;
  });
}
function sv(t, e, n) {
  return g`<div class="tools">${Bd(t, e, n)}</div>`;
}
const li = ["plan", "equipment", "binding", "power", "automation"], ln = (t, e, n) => d(t === 1 ? e : n).replace("{n}", String(t));
function rv(t, e, n, i, o = 0) {
  const { walls: s, zones: r, devices: l } = e;
  switch (t) {
    case "plan": {
      const a = r.filter((f) => f.invalid).length, c = a ? `, ${d("steps.invalid").replace("{n}", String(a))}` : "";
      return {
        text: `${ln(s.length, "steps.wall", "steps.walls")}, ${ln(r.length, "steps.zone", "steps.zones")}${c}`,
        done: s.length > 0 && r.length > 0
      };
    }
    case "equipment":
      return { text: ln(l.length, "steps.device", "steps.devices"), done: l.length > 0 };
    case "binding": {
      const a = l.length - sr(l.map(n));
      return {
        text: d("steps.bound").replace("{b}", String(a)).replace("{n}", String(l.length)),
        done: l.length > 0 && a === l.length
      };
    }
    case "power":
      return { text: ln(i.blocks.length, "steps.block", "steps.blocks"), done: xm(i) };
    case "automation":
      return { text: ln(o, "steps.rule", "steps.rules"), done: o > 0 };
  }
}
const Pa = (t, e) => d(t).replace("{step}", d(`mode.${e}`));
function lv(t) {
  const e = li.indexOf(t.mode), n = li[e - 1], i = li[e + 1];
  return g`
    <nav class="steps" aria-label=${d("steps.label")}>
      <div class="title">
        <input class="plan-name" .value=${K(t.planName)} aria-label=${d("plan.name")} title=${d("plan.name")}
          @change=${(o) => t.onRename(o.target.value)} />
        <span class="app">${d("steps.app")}</span>
      </div>
      ${li.map((o, s) => {
    const r = rv(o, t.level, t.status, t.power, t.rules), l = o === t.mode;
    return g`<button class="step${l ? " current" : ""}${r.done ? " done" : ""}" data-mode=${o}
          aria-current=${l ? "step" : $} @click=${() => t.onMode(o)}>
          <span class="n">${s + 1}</span><span class="name">${d(`mode.${o}`)}</span><span class="state">${r.text}</span>
        </button>`;
  })}
      <div class="nav">
        ${n ? g`<button class="btn" data-nav="back" @click=${() => t.onMode(n)}>${Pa("steps.back", n)}</button>` : $}
        ${i ? g`<button class="btn primary" data-nav="next" @click=${() => t.onMode(i)}>${Pa("steps.next", i)}</button>` : $}
      </div>
    </nav>`;
}
const av = ["unbound", "bound", "all"], cv = /* @__PURE__ */ new WeakMap(), vn = (t) => t.placement.mode === "none";
function Fd(t) {
  return At(cv, t, (e) => [...e.devices].sort((n, i) => Number(vn(n)) - Number(vn(i)) || n.name.localeCompare(i.name) || n.id.localeCompare(i.id)));
}
function uv(t, e, n) {
  const i = Fd(t), o = e === null ? -1 : i.findIndex((s) => s.id === e);
  for (let s = 1; s <= i.length; s++) {
    const r = i[(o + s) % i.length];
    if (n(r) !== "bound") return r.id;
  }
  return null;
}
const Ud = (t) => d(`device.${t.props.kind}`), Ta = (t) => t.props.kind === "equipment" ? Rr(t) : Ud(t), dv = (t, e) => t === "all" || t === "bound" == (e === "bound");
function hv(t, e, n) {
  return e === 0 ? d("binding.noDevices") : n || t.filter === "all" ? d("binding.noMatch") : d(t.filter === "unbound" ? "binding.allBound" : "binding.noneBound");
}
function Va(t) {
  const e = d(t.collapsed ? "binding.expand" : "binding.collapse");
  return g`<button class="rail-toggle" data-action="toggle-rail" aria-expanded=${String(!t.collapsed)} aria-label=${e}
    title=${e} @click=${() => t.onCollapse(!t.collapsed)}>${t.collapsed ? "›" : "‹"}</button>`;
}
function fv(t) {
  var l;
  if (t.collapsed) return g`<div class="blist collapsed">${Va(t)}</div>`;
  const e = Fd(t.level).map((a) => ({ d: a, st: t.status(a) })), n = {
    unbound: sr(e.map((a) => a.st)),
    bound: e.filter((a) => a.st === "bound").length,
    all: e.length
  }, i = t.query.trim().toLowerCase(), o = e.filter(({ d: a, st: c }) => dv(t.filter, c) && (!i || a.name.toLowerCase().includes(i) || Ud(a).toLowerCase().includes(i) || Ta(a).toLowerCase().includes(i))), s = ((l = t.selection) == null ? void 0 : l.kind) === "device" ? t.selection.id : null, r = (a, c) => {
    const f = sf(a);
    return g`<button class="brow${a.id === s ? " sel" : ""}" data-id=${a.id} @click=${() => t.onPick(a.id)}>
      <span class="dot ${c}" role="img" aria-label=${d(`bindstatus.${c}`)} title=${d(`bindstatus.${c}`)}></span>
      <span class="nm"><span class="name">${a.name}</span><small class="kind">${Ta(a)}</small></span>
      <span class="cnt">${f.filled}/${f.total}</span>
    </button>`;
  };
  return g`
    <div class="blist">
      <div class="bhead">
        <div class="filter-seg" role="radiogroup" aria-label=${d("binding.show")}>
          ${av.map((a) => g`<button role="radio" aria-checked=${String(a === t.filter)} data-filter=${a}
            @click=${() => t.onFilter(a)}>${d(`binding.filter.${a}`)} <span class="count">${n[a]}</span></button>`)}
        </div>
        ${Va(t)}
      </div>
      <input class="list-search" type="search" placeholder=${d("binding.search")} aria-label=${d("binding.search")}
        .value=${K(t.query)} @input=${(a) => t.onQuery(a.target.value)} />
      <div class="rows">
        ${o.length === 0 ? g`<p class="empty">${hv(t, e.length, i)}</p>` : g`
          ${o.filter((a) => !vn(a.d)).map((a) => r(a.d, a.st))}
          ${o.some((a) => vn(a.d)) ? g`<div class="bgroup" data-group="unplaced">
            <h5>${d("devices.unplaced")}</h5>
            ${o.filter((a) => vn(a.d)).map((a) => r(a.d, a.st))}
          </div>` : $}`}
      </div>
    </div>`;
}
function pv() {
  return {
    door: { width: vi.door, hinge: "start", swing: "left" },
    window: { width: vi.window, outside: "left" },
    opening: { width: vi.opening },
    zone: { method: "walls", name: null, automation: !0 },
    wallMount: !1
  };
}
function mv(t, e) {
  return e === "door" ? { ...t.door } : e === "window" ? { ...t.window } : { width: t.opening.width };
}
function Wd(t) {
  return ir(d("zones.default"), t.zones.map((e) => e.name));
}
const gv = (t) => t === "door" || t === "window" || t === "opening";
function bv(t) {
  const e = t.next;
  if (t.tool !== "door" && t.tool !== "window" && t.tool !== "opening") return $;
  const n = t.tool, i = e[n].width, o = ["left", "right"].map((r) => ({ v: r, label: d(`side.${r}`) })), s = (r) => t.setNext({ ...e, [n]: { ...e[n], ...r } });
  return g`
    <h4>${d(`props.next.${n}`)}</h4>
    ${R(`${d("props.width")}, ${d("unit.mm")}`, Ue({
    value: i,
    rule: { min: 1 },
    bad: "props.badWidth",
    setNotice: t.setNotice,
    field: "next-width",
    skipSame: !0,
    apply: (r) => {
      s({ width: r });
    }
  }))}
    ${n === "door" ? g`
      ${R(d("props.hinge"), ce(
    e.door.hinge,
    ["start", "end"].map((r) => ({ v: r, label: d(`hinge.${r}`) })),
    (r) => {
      r !== e.door.hinge && s({ hinge: r });
    },
    "next-hinge"
  ))}
      ${R(d("props.swing"), ce(e.door.swing, o, (r) => {
    r !== e.door.swing && s({ swing: r });
  }, "next-swing"))}` : $}
    ${n === "window" ? R(d("props.outside"), ce(
    e.window.outside,
    o,
    (r) => {
      r !== e.window.outside && s({ outside: r });
    },
    "next-outside"
  )) : $}`;
}
class wv {
  constructor(e, n = 200) {
    this.cap = n, this.past = [], this.future = [], this.present = e;
  }
  get current() {
    return this.present;
  }
  push(e) {
    for (this.past.push(this.present); this.past.length > Math.max(0, this.cap - 1); ) this.past.shift();
    this.present = e, this.future = [];
  }
  undo() {
    return this.canUndo ? (this.future.push(this.present), this.present = this.past.pop(), this.present) : null;
  }
  redo() {
    return this.canRedo ? (this.past.push(this.present), this.present = this.future.pop(), this.present) : null;
  }
  /** Applies `f` to every retained state (past, current and future), so neither undo nor redo brings back what it changed. */
  map(e) {
    this.past = this.past.map(e), this.present = e(this.present), this.future = this.future.map(e);
  }
  get canUndo() {
    return this.past.length > 0;
  }
  get canRedo() {
    return this.future.length > 0;
  }
}
const Fs = (t) => typeof t == "object" && t !== null && !Array.isArray(t), $n = (t) => typeof t == "string" && t ? t : null, Ha = (t) => typeof t == "number" && Number.isFinite(t), Us = (t) => {
  var e;
  return t.props.kind === "equipment" && !!((e = t.bindings) != null && e.control);
};
function jd(t) {
  return t.switchesMigrated || !t.devices.some(Us) ? t : { ...t, switchesMigrated: !0 };
}
function vv(t, e, n) {
  const i = mu(t, n);
  let o = i.level;
  const s = Fs(e.switch) ? e.switch : {}, r = [["power", $n(e.power)], ["voltage", $n(e.voltage)], ["control", $n(s.entity)]];
  for (const [l, a] of r) a && (o = uo(o, i.id, l, a));
  return s.controllable === !0 && (o = vo(o, i.id, !0)), { level: o, id: i.id };
}
function $v(t) {
  let e = t.level, n = t.power;
  const i = t.power;
  if (Fs(i) && Array.isArray(i.blocks)) {
    let o = 0, s = !1;
    const r = i.blocks.map((l) => {
      if (!Fs(l)) return l;
      if (l.kind === "meter" && $n(l.id) && Ha(l.x) && Ha(l.y)) {
        o++;
        const a = vv(e, l, $n(l.name) ?? `Meter ${o}`);
        return e = a.level, s = !0, {
          id: l.id,
          kind: "device",
          deviceId: a.id,
          x: l.x,
          y: l.y,
          ..."portPins" in l ? { portPins: l.portPins } : {}
          // the name went to the device
        };
      }
      if (l.kind === "device" && "inverter" in l) {
        const { inverter: a, ...c } = l;
        return a === !0 && typeof l.deviceId == "string" && (e = wu(e, l.deviceId, !0)), s = !0, c;
      }
      return l;
    });
    s && (n = { ...i, blocks: r });
  }
  if (!e.switchesMigrated && e.devices.some(Us)) {
    for (const o of t.level.devices) Us(o) && (e = vo(e, o.id, !0));
    e = jd(e);
  }
  return e === t.level && n === t.power ? t : { ...t, level: e, ...n ? { power: n } : {} };
}
const Gi = 3600;
function We(t) {
  return { id: oe(), name: "", zoneId: t, combine: "any", inputs: [], onDelay: 0, offDelay: 0, onTrue: [], onFalse: [] };
}
const yv = (t, e) => [...t, e], kv = (t, e) => t.map((n) => n.id === e.id ? e : n), xv = (t, e) => t.filter((n) => n.id !== e);
function Mv(t, e, n) {
  return e === null ? t.filter((i) => i.zoneId === null || !n(i.zoneId)) : t.filter((i) => i.zoneId === e);
}
const _v = (t) => {
  const e = t.source;
  return "rule" in e ? [e.rule] : "held" in e ? e.held.sources.flatMap((n) => "rule" in n ? [n.rule] : []) : [];
}, Po = (t) => {
  var e;
  return (Array.isArray((e = t.control) == null ? void 0 : e.sources) ? t.control.sources : []).filter((n) => typeof n == "object" && n !== null && !Ke(n) && !Se(n));
}, Av = (t) => {
  var e;
  return (Array.isArray((e = t.control) == null ? void 0 : e.sources) ? t.control.sources : []).flatMap((n) => typeof n == "object" && n !== null && Se(n) && typeof n.event == "object" && n.event !== null && typeof n.event.rule == "string" ? [n.event.rule] : []);
}, Ki = (t) => [...[...t.inputs, ...Po(t), ...t.gate ? [t.gate] : []].flatMap(_v), ...Av(t)];
function qr(t) {
  return t.motionLight ? ["auto", "manual"] : t.boiler ? ["auto", "manual", "done"] : [];
}
const qd = (t, e) => `${t}: ${d(`control.event.${e}`)}`, Zr = (t) => {
  const e = t.source;
  return "device" in e ? [e.device] : "held" in e ? e.held.sources.flatMap((n) => "device" in n ? [n.device] : []) : [];
}, Sv = (t, e) => t.filter((n) => n.id !== e && Ki(n).includes(e)), Zd = (t) => {
  var e;
  return (Array.isArray((e = t.control) == null ? void 0 : e.sources) ? t.control.sources : []).filter((n) => typeof n == "object" && n !== null && Ke(n)).map((n) => n.button);
}, Gd = (t) => {
  const e = t.control;
  return e ? [e.on, e.off, e.toggle, ...e.auto === void 0 ? [] : [e.auto]].flatMap((n) => Array.isArray(n) ? n : []) : [];
};
function Lv(t) {
  const e = [...t.inputs, ...Po(t), ...t.gate ? [t.gate] : []], n = t.motionLight;
  return [
    ...e.flatMap(Zr),
    ...e.flatMap((i) => "light" in i.source ? [i.source.light] : "daylight" in i.source ? [i.source.daylight] : []),
    ...[...t.onTrue, ...t.onFalse].map((i) => i.device),
    ...t.vent ? [t.vent.sensor, t.vent.than] : [],
    ...t.boiler ? [t.boiler.device, t.boiler.button] : [],
    ...t.leak ? [...t.leak.sensors, ...t.leak.valves] : [],
    ...t.timed ? [t.timed.button, t.timed.device] : [],
    ...t.outside ? [t.outside.light, t.outside.sensor] : [],
    ...t.beurer ? [t.beurer.heater, t.beurer.source] : [],
    ...n ? [n.light, ...n.sensors, ...n.buttons, ...n.daylight ? [n.daylight.sensor] : [], ...n.blocker ? [n.blocker.device] : []] : [],
    ...Zd(t),
    ...Gd(t).map((i) => i.device)
  ];
}
const Cv = (t, e) => t.filter((n) => Lv(n).includes(e));
function Iv(t, e) {
  const n = new Map(t.map((s) => [s.id, s]));
  n.set(e.id, e);
  const i = /* @__PURE__ */ new Set(), o = (s, r) => {
    if (s === e.id && r.length > 0) return r;
    if (r.includes(s) || i.has(s)) return null;
    const l = n.get(s);
    if (!l) return null;
    for (const a of Ki(l)) {
      const c = o(a, [...r, s]);
      if (c) return c;
    }
    return i.add(s), null;
  };
  for (const s of Ki(e)) {
    const r = o(s, [e.id]);
    if (r) return r;
  }
  return null;
}
const Xi = /^([01]\d|2[0-3]):[0-5]\d$/, Lt = (t) => typeof t == "number" && Number.isFinite(t);
function Dv(t) {
  const e = t.source;
  if ("daylight" in e) return ["night", "dark", "day"].includes(e.is) && t.not === void 0 ? null : "daylight";
  if ("light" in e) return Lt(e.below) && e.below > 0 && Lt(e.hysteresis) && e.hysteresis >= 0 && (e.unknownDark === void 0 || e.unknownDark === !0) ? null : "light";
  if ("time" in e) {
    const { from: n, to: i } = e.time;
    return typeof n == "string" && typeof i == "string" && Xi.test(n) && Xi.test(i) && n !== i ? null : "time";
  }
  if ("held" in e) {
    const n = e.held;
    return Array.isArray(n.sources) && n.sources.length >= 1 && ["on", "off", "any"].includes(n.state) && Number.isInteger(n.seconds) && n.seconds >= 1 && n.seconds <= 86400 ? null : "held";
  }
  return null;
}
const za = (t) => Number.isInteger(t) && t >= 0 && t <= Gi;
function Ev(t, e, n, i, o, s, r, l, a, c, f, h, u, p, m, v, w, b, y, k, M, x, S, C) {
  var Z;
  const A = [];
  e.name.trim() || A.push("name"), e.inputs.length === 0 && !e.vent && !e.boiler && !e.leak && !e.timed && !e.outside && !e.beurer && !e.control && !e.motionLight && A.push("inputs");
  const T = e.control, U = Zd(e), I = Gd(e), E = [...e.inputs, ...Po(e), ...e.gate ? [e.gate] : []], D = [...E.flatMap(Zr), ...e.onTrue.map((H) => H.device), ...e.onFalse.map((H) => H.device)], N = E.flatMap((H) => "light" in H.source ? [H.source.light] : "daylight" in H.source ? [H.source.daylight] : []);
  (D.some((H) => !n(H)) || N.some((H) => !(o ?? n)(H)) || e.vent && [e.vent.sensor, e.vent.than].some((H) => !(s ?? n)(H)) || e.boiler && (!(r ?? n)(e.boiler.device) || !(l ?? n)(e.boiler.button) || e.boiler.grid && a && !a(e.boiler.grid.block)) || e.leak && (e.leak.sensors.some((H) => !(f ?? n)(H)) || e.leak.valves.some((H) => !(h ?? n)(H))) || e.timed && (!(u ?? n)(e.timed.button) || !(p ?? n)(e.timed.device)) || e.outside && (!(m ?? n)(e.outside.light) || !(o ?? n)(e.outside.sensor)) || e.beurer && (!(v ?? n)(e.beurer.heater) || !(w ?? n)(e.beurer.source)) || e.motionLight && (!(k ?? n)(e.motionLight.light) || e.motionLight.sensors.some((H) => !(M ?? n)(H)) || e.motionLight.buttons.some((H) => !(x ?? n)(H)) || e.motionLight.daylight && !(o ?? n)(e.motionLight.daylight.sensor) || e.motionLight.blocker && !(C ?? n)(e.motionLight.blocker.device)) || U.some((H) => !(b ?? n)(H)) || I.some((H) => !(y ?? n)(H.device))) && A.push("device-missing");
  const V = new Set(t.map((H) => H.id));
  Ki(e).some((H) => H !== e.id && !V.has(H)) && A.push("rule-missing"), Iv(t, e) && A.push("cycle"), (!za(e.onDelay) || !za(e.offDelay)) && A.push("delay");
  for (const H of E) {
    const ae = Dv(H);
    ae && !A.includes(ae) && A.push(ae);
  }
  return e.vent && Nv(e, e.vent) && A.push("vent"), e.boiler && r$(e, e.boiler) && A.push("boiler"), e.leak && Pv(e, e.leak) && A.push("leak"), e.timed && zv(e, e.timed) && A.push("timed"), e.outside && Fv(e, e.outside) && A.push("outside"), e.beurer && Uv(e, e.beurer) && A.push("beurer"), e.control && Kv(e, e.control, t) && A.push("control"), e.motionLight && n$(e, e.motionLight) && A.push("motionLight"), S && Ov(e, S) && A.push("virtual-read"), [...e.onTrue, ...e.onFalse, ...I].some((H) => typeof H == "object" && H !== null && ke(H.do) && qv(H)) && A.push("announce"), (Z = e.boiler) != null && Z.button && c && !A.includes("device-missing") && !c(e.boiler.button) && A.push("boiler-auto"), i && [...e.onTrue, ...e.onFalse].some((H) => {
    const ae = i(H.device);
    return ae !== void 0 && !ae.includes(H.do);
  }) && A.push("action"), T && I.some((H) => !Wv.includes(H.do) || i && !jv(H.do, i(H.device))) && A.push("action"), A;
}
function Ov(t, e) {
  const n = new Set(t.inputs.flatMap((i) => "device" in i.source ? [i.source.device] : []));
  return [...t.onTrue, ...t.onFalse].some((i) => e(i.device) && n.has(i.device));
}
function Nv(t, e) {
  if (t.inputs.length > 0 || t.motionLight || t.beurer || t.control || t.gate || t.leak || t.timed || t.outside || t.combine !== "any" || t.onDelay !== 0 || !e.sensor || !e.than || e.sensor === e.than || !Lt(e.above) || !Lt(e.below) || e.above <= 0 || e.below < 0 || e.below > e.above) return !0;
  const [n, i] = [t.onTrue[0], t.onFalse[0]];
  return t.onTrue.length !== 1 || t.onFalse.length !== 1 || n.do !== "on" || i.do !== "off" || !n.device || n.device !== i.device;
}
function Pv(t, e) {
  if (t.vent || t.boiler || t.timed || t.outside || t.beurer || t.control || t.motionLight || t.gate || t.inputs.length > 0 || t.combine !== "any" || t.onDelay !== 0 || t.offDelay !== 0 || t.onTrue.length > 0 || t.onFalse.length > 0) return !0;
  const n = (i) => Array.isArray(i) && i.length >= 1 && i.every((o) => typeof o == "string" && o !== "") && new Set(i).size === i.length;
  return !n(e.sensors) || !n(e.valves);
}
const Tv = (t) => t.leak !== void 0;
function Vv(t, e, n) {
  const i = We(e);
  i.name = e !== null && n ? `Leak protection ${n}` : "Leak protection";
  const o = e === null ? void 0 : t.levels.find((r) => r.zones.some((l) => l.id === e)), s = o ? Je(o, e).filter((r) => r.participates).map((r) => r.device) : [];
  return i.leak = { sensors: s.filter((r) => r.props.kind === "leak_sensor").map((r) => r.id), valves: s.filter((r) => r.props.kind === "valve").map((r) => r.id) }, i;
}
const Hv = 15;
function zv(t, e) {
  return t.vent || t.boiler || t.leak || t.outside || t.beurer || t.control || t.motionLight || t.gate || t.inputs.length > 0 || t.combine !== "any" || t.onDelay !== 0 || t.offDelay !== 0 || t.onTrue.length > 0 || t.onFalse.length > 0 || !e.button || !e.device || e.button === e.device || !Number.isInteger(e.minutes) || e.minutes < 1 || e.minutes > 1440 ? !0 : e.invert !== void 0 && e.invert !== !0;
}
const Rv = (t) => t.timed !== void 0, Bv = 30;
function Fv(t, e) {
  if (t.vent || t.boiler || t.leak || t.timed || t.beurer || t.control || t.motionLight || t.gate || t.inputs.length > 0 || t.combine !== "any" || t.onDelay !== 0 || t.offDelay !== 0 || t.onTrue.length > 0 || t.onFalse.length > 0 || !e.light || !e.sensor || e.light === e.sensor || e.noDataNight !== void 0 && e.noDataNight !== !0 || e.afterSunset !== void 0 && e.afterSunset !== !0 || !Number.isInteger(e.pause) || e.pause < 0 || e.pause > 1440) return !0;
  if (e.window === void 0) return !1;
  const { from: n, to: i } = e.window;
  return !(typeof n == "string" && typeof i == "string" && Xi.test(n) && Xi.test(i) && n !== i);
}
const ai = { above: 200, offDelay: 60, keep: 10, every: 30 };
function Uv(t, e) {
  return t.vent || t.boiler || t.leak || t.timed || t.outside || t.control || t.motionLight || t.gate || t.inputs.length > 0 || t.combine !== "any" || t.onDelay !== 0 || t.onTrue.length > 0 || t.onFalse.length > 0 || !e.heater || !e.source || e.heater === e.source || !Lt(e.above) || e.above <= 0 ? !0 : ![e.keep, e.every].every((n) => Number.isInteger(n) && n >= 0 && n <= 1440);
}
const Wv = ["on", "off", "toggle", "close", "say", "play", "notify"];
function yn(t) {
  const e = ne(t), n = e.filter(ke);
  return n.length > 0 ? n : e.includes("on") && e.includes("off") ? ["on", "off", "toggle"] : e.includes("close") ? ["close"] : [];
}
const jv = (t, e) => e === void 0 || (ke(t) ? e.includes(t) : t === "close" ? e.includes("close") : e.includes("on") && e.includes("off")), Ra = (t) => typeof t == "string" && t.trim() !== "";
function qv(t) {
  const e = t, n = t.do === "play" ? "media" : "text", i = t.do === "notify" ? "title" : null;
  return !Ra(e[n]) || Object.keys(e).some((o) => o !== "device" && o !== "do" && o !== n && o !== i) || i !== null && i in e && !Ra(e[i]);
}
const Zv = (t) => ke(t.do) ? `${t.device}|${t.do}` : t.device;
function Gv(t, e) {
  if (typeof t != "object" || t === null || Object.keys(t).length !== 1) return !1;
  const n = t.event;
  if (typeof n != "object" || n === null || Object.keys(n).sort().join() !== "rule,what") return !1;
  const { rule: i, what: o } = n;
  if (typeof i != "string" || i === "" || typeof o != "string" || o === "") return !1;
  const s = e.find((r) => r.id === i);
  return s === void 0 || qr(s).includes(o);
}
function Kd(t, e) {
  const n = (i, o) => o && typeof o == "object" && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).sort(([s], [r]) => s < r ? -1 : 1)) : o;
  return JSON.stringify(t, n) === JSON.stringify(e, n);
}
function Kv(t, e, n) {
  if (t.vent || t.boiler || t.leak || t.timed || t.outside || t.beurer || t.motionLight || t.inputs.length > 0 || t.combine !== "any" || t.onDelay !== 0 || t.offDelay !== 0 || t.onTrue.length > 0 || t.onFalse.length > 0) return !0;
  const i = [e.on, e.off, e.toggle, ...e.auto === void 0 ? [] : [e.auto]];
  if (!Array.isArray(e.sources) || e.sources.length === 0 || !i.every(Array.isArray) || i.every((l) => l.length === 0)) return !0;
  const o = (l) => typeof l == "object" && l !== null && (Se(l) ? Gv(l, n) : Ke(l) ? typeof l.button == "string" && l.button !== "" : typeof l.source == "object" && l.source !== null);
  if (!e.sources.every(o) || e.sources.some((l, a) => e.sources.some((c, f) => f < a && Kd(l, c)))) return !0;
  const s = (l) => l.every((a) => typeof a == "object" && a !== null && typeof a.device == "string" && a.device !== "") && new Set(l.map(Zv)).size === l.length;
  if (!i.every(s)) return !0;
  const r = new Set(Po(t).flatMap(Zr));
  return i.some((l) => l.some((a) => !ke(a.do) && r.has(a.device)));
}
const Gr = (t) => {
  var e;
  return t.sources.some(Ke) || (((e = t.auto) == null ? void 0 : e.length) ?? 0) > 0 ? ["on", "off", "toggle", "auto"] : ["on", "off", "toggle"];
}, Ba = (t) => t.control !== void 0;
function Xv(t, e, n) {
  var u, p;
  const i = We(e);
  i.name = e !== null && n ? `Load control ${n}` : "Load control";
  const o = e === null ? void 0 : t.levels.find((m) => m.zones.some((v) => v.id === e)), s = o ? Je(o, e).filter((m) => m.participates).map((m) => m.device) : [], r = s.filter((m) => m.props.kind === "wall_switch" || m.props.kind === "smart_button"), l = s.filter((m) => {
    const v = ne(m);
    return v.includes("on") && v.includes("off");
  }), a = r.length === 1 ? r[0] : void 0, c = l.length === 1 ? l[0] : void 0, f = (a == null ? void 0 : a.props.kind) === "wall_switch" && !!((u = a.bindings) != null && u.state) && a.bindings.state === ((p = c == null ? void 0 : c.bindings) == null ? void 0 : p.control), h = (m) => c && !f ? [{ device: c.id, do: m }] : [];
  return i.control = { sources: a ? [a.props.kind === "smart_button" ? { button: a.id } : { source: { device: a.id } }] : [], on: h("on"), off: h("off"), toggle: h("toggle") }, i;
}
function Yv(t, e) {
  const n = t.control;
  if (!n || "on" in n || !Array.isArray(n.sources) || !Array.isArray(n.loads) || ![...n.sources, ...n.loads].every((r) => typeof r == "string")) return t;
  const i = n.loads, o = (r) => i.map((l) => ({ device: l, do: r })), s = n.sources.map((r) => e(r) === "smart_button" ? { button: r } : { source: { device: r } });
  return { ...t, control: { sources: s, on: o("on"), off: o("off"), toggle: o("toggle") } };
}
const Qv = (t) => t.beurer !== void 0;
function Jv(t, e) {
  const n = We(t);
  return n.name = t !== null && e ? `Beurer heater ${e}` : "Beurer heater", n.offDelay = ai.offDelay, n.beurer = { heater: "", source: "", above: ai.above, keep: ai.keep, every: ai.every }, n;
}
const e$ = (t) => t.outside !== void 0;
function t$(t, e, n) {
  const i = We(e);
  i.name = e !== null && n ? `Outside light ${n}` : "Outside light";
  const o = e === null ? void 0 : t.levels.find((a) => a.zones.some((c) => c.id === e)), r = (o ? Je(o, e).filter((a) => a.participates).map((a) => a.device) : []).filter((a) => (a.props.kind === "ceiling_light" || a.props.kind === "wall_light") && ne(a).includes("on")), l = t.levels.flatMap((a) => a.devices).filter((a) => a.props.kind === "illuminance_sensor");
  return i.outside = { light: r.length === 1 ? r[0].id : "", sensor: l.length === 1 ? l[0].id : "", noDataNight: !0, afterSunset: !0, pause: Bv }, i;
}
const ci = { offDelay: 180, minOn: 0, autoAfter: 0, is: "dark" };
function n$(t, e) {
  if (t.vent || t.boiler || t.leak || t.timed || t.outside || t.beurer || t.control || t.gate || t.inputs.length > 0 || t.combine !== "any" || t.onDelay !== 0 || t.onTrue.length > 0 || t.onFalse.length > 0) return !0;
  const n = (o) => Array.isArray(o) && o.every((s) => typeof s == "string" && s !== "") && new Set(o).size === o.length;
  if (typeof e.light != "string" || e.light === "" || !n(e.sensors) || !n(e.buttons) || e.sensors.includes(e.light) || e.buttons.includes(e.light) || e.daylight !== void 0 && (typeof e.daylight != "object" || e.daylight === null || typeof e.daylight.sensor != "string" || e.daylight.sensor === "" || e.daylight.is !== "night" && e.daylight.is !== "dark")) return !0;
  const i = e.blocker;
  return i !== void 0 && (typeof i != "object" || i === null || typeof i.device != "string" || i.device === "" || i.device === e.light || i.is !== "on" && i.is !== "off") ? !0 : !Number.isInteger(e.minOn) || e.minOn < 0 || e.minOn > 3600 || !Number.isInteger(e.autoAfter) || e.autoAfter < 0 || e.autoAfter > 1440;
}
const Fa = (t) => {
  const e = ne(t);
  return e.includes("on") && e.includes("off");
}, i$ = (t) => t.motionLight !== void 0, Ua = (t) => {
  var e;
  return t.props.kind === "smart_button" || t.props.kind === "wall_switch" && !!((e = t.bindings) != null && e.state);
};
function o$(t, e, n) {
  const i = We(e);
  i.name = e !== null && n ? `Light motion control ${n}` : "Light motion control", i.offDelay = ci.offDelay;
  const o = e === null ? void 0 : t.levels.find((c) => c.zones.some((f) => f.id === e)), s = o ? Je(o, e).filter((c) => c.participates).map((c) => c.device) : [], r = s.filter((c) => (c.props.kind === "ceiling_light" || c.props.kind === "wall_light") && ne(c).includes("on") && ne(c).includes("off")), l = t.levels.flatMap((c) => c.devices).filter((c) => c.props.kind === "illuminance_sensor"), a = r.length === 1 ? r[0] : void 0;
  return i.motionLight = {
    light: a ? a.id : "",
    sensors: s.filter((c) => c.props.kind === "motion_sensor").map((c) => c.id),
    ...l.length === 1 ? { daylight: { sensor: l[0].id, is: ci.is } } : {},
    minOn: ci.minOn,
    buttons: s.filter((c) => {
      var f, h;
      return c.props.kind === "smart_button" || !!((f = a == null ? void 0 : a.bindings) != null && f.control) && c.props.kind === "wall_switch" && ((h = c.bindings) == null ? void 0 : h.state) === a.bindings.control;
    }).map((c) => c.id),
    autoAfter: ci.autoAfter
  }, i;
}
function s$(t, e, n) {
  const i = We(e);
  i.name = e !== null && n ? `Timed switch ${n}` : "Timed switch";
  const o = e === null ? void 0 : t.levels.find((a) => a.zones.some((c) => c.id === e)), s = o ? Je(o, e).filter((a) => a.participates).map((a) => a.device) : [], r = s.filter((a) => a.props.kind === "wall_switch" || a.props.kind === "smart_button"), l = s.filter((a) => {
    const c = ne(a);
    return c.includes("on") && c.includes("off");
  });
  return i.timed = { button: r.length === 1 ? r[0].id : "", device: l.length === 1 ? l[0].id : "", minutes: Hv }, i;
}
function r$(t, e) {
  if (t.vent || t.leak || t.timed || t.outside || t.beurer || t.control || t.motionLight || t.gate || t.inputs.length > 0 || t.combine !== "any" || t.onDelay !== 0 || t.offDelay !== 0 || t.onTrue.length > 0 || t.onFalse.length > 0 || !e.device || !e.button || e.device === e.button) return !0;
  if (e.grid === void 0) return !1;
  const n = e.grid;
  return !n.block || !Lt(n.limit) || !Lt(n.nominal) || n.limit <= 0 || n.nominal <= 0;
}
const l$ = (t) => t.boiler !== void 0, Ws = (t) => {
  var e, n;
  return !!((e = t.bindings) != null && e.control) && !!((n = t.bindings) != null && n.power) && (t.props.kind !== "equipment" || t.props.controllable === !0);
};
function Xd(t) {
  const e = t.props;
  return e.kind === "wall_switch" ? e.autoByDoubleToggle : e.kind === "smart_button" ? e.autoEnabled && e.auto.event.trim() !== "" : !0;
}
const Yd = 3e3, Qd = 1400;
function a$(t, e, n) {
  var c;
  const i = We(e);
  i.name = e !== null && n ? `Cost effective boiler ${n}` : "Cost effective boiler";
  const o = e === null ? void 0 : t.levels.find((f) => f.zones.some((h) => h.id === e)), s = o ? Je(o, e).filter((f) => f.participates).map((f) => f.device) : [], r = s.filter(Ws), l = s.filter((f) => f.props.kind === "wall_switch" || f.props.kind === "smart_button");
  i.boiler = { device: r.length === 1 ? r[0].id : "", button: l.length === 1 ? l[0].id : "" };
  const a = (((c = t.power) == null ? void 0 : c.blocks) ?? []).filter((f) => f.kind === "grid");
  return a.length === 1 && (i.boiler.grid = { block: a[0].id, limit: Yd, nominal: Qd }), i;
}
const c$ = (t) => t.vent !== void 0, u$ = 600;
function d$(t, e, n) {
  var l;
  const i = We(e);
  i.name = e !== null && n ? `Vent ${n}` : "Vent", i.offDelay = u$;
  const o = e === null ? void 0 : t.levels.find((a) => a.zones.some((c) => c.id === e)), s = o ? Je(o, e).filter((a) => a.participates).map((a) => a.device) : [], r = s.filter((a) => a.props.kind === "exhaust_fan");
  return i.vent = { sensor: ((l = s.find((a) => a.props.kind === "climate_sensor")) == null ? void 0 : l.id) ?? "", than: "", above: 9, below: 5 }, r.length === 1 && (i.onTrue = [{ device: r[0].id, do: "on" }], i.onFalse = [{ device: r[0].id, do: "off" }]), i;
}
const h$ = 1800;
function f$(t, e, n, i) {
  const o = We(e);
  return o.name = i.trim() ? `${i.trim()} unchanged 30 min` : "Unchanged 30 min", o.inputs = [{ source: { held: { sources: n === null ? [] : [{ device: n }], state: "any", seconds: h$ } } }], o;
}
const p$ = /* @__PURE__ */ new Set(["leak_sensor", "motion_sensor", "ceiling_light", "wall_light", "socket", "exhaust_fan", "equipment", "wall_switch", "valve", "virtual_switch"]), rs = (t) => p$.has(t.props.kind);
function ne(t) {
  var n;
  const e = t.props;
  return e.kind === "valve" ? ["close"] : e.kind === "speaker" ? (n = t.bindings) != null && n.voice ? ["say", "play"] : ["play"] : e.kind === "phone" ? e.notify ? ["notify"] : [] : e.kind === "equipment" ? e.controllable === !0 ? ["on", "off"] : [] : e.kind === "ceiling_light" || e.kind === "wall_light" || e.kind === "socket" || e.kind === "exhaust_fan" || e.kind === "virtual_switch" ? ["on", "off"] : [];
}
const Ai = (t, e) => Kd(Wa(t), Wa(e));
function Wa(t) {
  if (!t.motionLight || t.motionLight.neighbours === void 0) return t;
  const { neighbours: e, ...n } = t.motionLight;
  return { ...t, motionLight: n };
}
const ui = 100, ls = [300, 600], as = [-0.4, -0.2, 0, 0.2, 0.4], fe = 1;
function m$(t, e) {
  return t.walls.some((n) => {
    let i;
    try {
      i = le(t, n);
    } catch {
      return !1;
    }
    const { t: o, side: s } = Ye(i, e);
    return o >= -fe && o <= i.len + fe && s >= -i.rightOff - fe && s <= i.leftOff + fe;
  });
}
const Vt = (t, e) => Le(e, t) && !t.some((n, i) => be(e, n, t[(i + 1) % t.length]) <= fe);
function g$(t, e) {
  if (t.some((i) => Vt(e, i)) || e.some((i) => Vt(t, i)) || Vt(e, zi(t)) || Vt(t, zi(e))) return !0;
  const n = (i, o, s, r) => {
    const l = (a, c, f) => (c.x - a.x) * (f.y - a.y) - (c.y - a.y) * (f.x - a.x);
    return l(s, r, i) * l(s, r, o) < -fe * fe && l(i, o, s) * l(i, o, r) < -fe * fe;
  };
  return t.some((i, o) => e.some((s, r) => n(i, t[(o + 1) % t.length], s, e[(r + 1) % e.length])));
}
function b$(t, e, n) {
  const i = [];
  for (let o = 0; o < e.length; o++) {
    const s = e[o], r = e[(o + 1) % e.length], l = z(s, r);
    if (l < fe) continue;
    const a = O(r, s);
    for (let c = 0; c < n.length; c++) {
      const f = n[c], h = n[(c + 1) % n.length];
      if (be(f, s, r) > fe && be(h, s, r) > fe && !br(s, r, f, h)) continue;
      const u = (y) => Math.abs((y.x - s.x) * a.y - (y.y - s.y) * a.x) / l;
      if (u(f) > fe || u(h) > fe) continue;
      const p = q(O(f, s), a) / l, m = q(O(h, s), a) / l, v = Math.max(0, Math.min(p, m)), w = Math.min(l, Math.max(p, m));
      if (w - v <= fe) continue;
      const b = (y) => ({ x: s.x + a.x / l * y, y: s.y + a.y / l * y });
      m$(t, b(v + (w - v) / 2)) || i.push({ p: b(v), q: b(w) });
    }
  }
  return i;
}
const ja = (t, e) => Math.abs(Ce(re(t, e)));
function w$(t, e, n) {
  let i = null;
  for (const o of t.zones)
    o.id === e || !Be(re(t, o), n) || (!i || ja(t, o) < ja(t, i)) && (i = o);
  return i;
}
function v$(t, e) {
  const n = re(t, e), i = [], o = (s, r) => {
    Be(n, s) || i.push({ pt: s, zone: r });
  };
  for (const s of t.openings) {
    if (s.invalid || s.kind === "window") continue;
    const r = t.walls.find((u) => u.id === s.wallId);
    if (!r) continue;
    let l;
    try {
      l = le(t, r);
    } catch {
      continue;
    }
    const a = s.offset + s.width / 2, c = { x: l.a.x + l.dir.x * a, y: l.a.y + l.dir.y * a }, f = se(l.dir), h = [
      { near: { x: c.x + f.x * (l.leftOff + ui), y: c.y + f.y * (l.leftOff + ui) }, sign: -1, farOff: l.rightOff },
      { near: { x: c.x - f.x * (l.rightOff + ui), y: c.y - f.y * (l.rightOff + ui) }, sign: 1, farOff: l.leftOff }
    ];
    for (const { near: u, sign: p, farOff: m } of h)
      if (Be(n, u))
        for (const v of as) for (const w of ls) {
          const b = { x: c.x + l.dir.x * v * s.width + f.x * p * (m + w), y: c.y + l.dir.y * v * s.width + f.y * p * (m + w) };
          o(b, w$(t, e.id, b));
        }
  }
  if (n.length < 3) return i;
  for (const s of t.zones) {
    const r = re(t, s);
    if (!(s.id === e.id || r.length < 3)) {
      for (const { p: l, q: a } of b$(t, n, r)) {
        const c = O(a, l), f = z(l, a), h = { x: -c.y / f, y: c.x / f }, u = { x: (l.x + a.x) / 2 + h.x * 50, y: (l.y + a.y) / 2 + h.y * 50 }, p = Vt(n, u) ? -1 : 1;
        for (let m = 1; m <= as.length; m++) for (const v of ls) {
          const w = m / (as.length + 1);
          o({ x: l.x + c.x * w + h.x * p * v, y: l.y + c.y * w + h.y * p * v }, s);
        }
      }
      if (g$(n, r)) {
        const l = r.map((m) => m.x), a = r.map((m) => m.y), c = Math.min(...l), f = Math.min(...a), h = Math.max(...l), u = Math.max(...a), p = Math.max(200, Math.max(h - c, u - f) / 60);
        for (let m = c + p / 2; m < h; m += p)
          for (let v = f + p / 2; v < u; v += p) {
            const w = { x: m, y: v };
            !Vt(r, w) || Be(n, w) || n.some((b, y) => be(w, b, n[(y + 1) % n.length]) <= ls[1]) && i.push({ pt: w, zone: s });
          }
      }
    }
  }
  return i;
}
const qa = /* @__PURE__ */ new WeakMap();
function $$(t, e) {
  let n = qa.get(t);
  n || qa.set(t, n = /* @__PURE__ */ new Map());
  let i = n.get(e.id);
  if (!i) {
    try {
      i = Lu(t, e, Mu);
    } catch {
      i = [];
    }
    n.set(e.id, i);
  }
  return i;
}
const y$ = (t, e) => t.reduce((n, i) => Le(e, i) ? !n : n, !1), Za = /* @__PURE__ */ new WeakMap();
function k$(t, e, n) {
  const i = `${e}|${[...n].sort().join(",")}`;
  let o = Za.get(t);
  o || Za.set(t, o = /* @__PURE__ */ new Map());
  const s = o.get(i);
  if (s) return s;
  const r = t.zones.find((a) => a.id === e), l = [];
  if (r) {
    const a = v$(t, r), c = t.devices.filter((f) => f.props.kind === "motion_sensor" && !n.includes(f.id));
    for (const f of [...t.zones, null]) {
      const h = a.filter((p) => {
        var m;
        return (((m = p.zone) == null ? void 0 : m.id) ?? null) === ((f == null ? void 0 : f.id) ?? null);
      });
      if (h.length === 0) continue;
      const u = c.filter((p) => {
        const m = $$(t, p);
        return m.length > 0 && h.some((v) => y$(m, v.pt));
      });
      u.length > 0 && l.push({ zone: f, sensors: u });
    }
  }
  return o.set(i, l), l;
}
function Jd(t, e, n) {
  const i = e === null ? void 0 : t.find((o) => o.zones.some((s) => s.id === e));
  return i ? k$(i, e, n) : [];
}
const x$ = (t) => [...new Set(t.flatMap((e) => e.sensors.map((n) => n.id)))].sort();
function M$(t, e) {
  let n = !1;
  const i = t.map((o) => {
    const s = o.motionLight;
    if (!s) return o;
    const { neighbours: r, ...l } = s, a = s.presence === !0 ? x$(Jd(e, o.zoneId, s.sensors)) : void 0;
    return (a === void 0 ? r === void 0 : r !== void 0 && r.length === a.length && r.every((c, f) => c === a[f])) ? o : (n = !0, { ...o, motionLight: a === void 0 ? l : { ...l, neighbours: a } });
  });
  return n ? i : t;
}
const Ga = (t) => t.enabled === !1 ? t : { ...t, enabled: !1 };
class _$ {
  constructor(e) {
    this.h = e, this.savedRules = [];
  }
  async load() {
    if (this.h.hass) {
      this.h.loading = !0, this.h.loadError = null;
      try {
        const e = await Jo(this.h.hass);
        if (this.h.plans = e, e.length === 0)
          this.h.save.reset(null), this.savedRules = [], this.adopt(Ml(d("plan.default"))), this.offerDraft(this.h.drafts.latest());
        else {
          const n = this.h.drafts.lastPlanId();
          await this.openPlan(e.some((i) => i.id === n) ? n : e[0].id), this.h.pendingDraft || this.offerDraft(this.h.drafts.latest((i) => e.some((o) => o.id === i)));
        }
      } catch (e) {
        this.h.loadError = Oe(e);
      } finally {
        this.h.loading = !1;
      }
    }
  }
  /**
   * Loads a stored plan from the server and makes it the open one. A plan of another schema version (an older server
   * still running after an update) is refused before anything changes: the panel reads and saves v2 plans only.
   */
  async openPlan(e) {
    this.h.switching = !0;
    try {
      const n = await u1(this.h.hass, e);
      if (n.schemaVersion !== 2) throw new Error(d("load.oldServer"));
      this.h.drafts.cancel(), this.h.save.reset(n.revision), this.savedRules = n.rules ?? [], this.adopt(n), this.h.drafts.setLastPlanId(n.id), this.offerDraft(this.h.drafts.read(n.id));
    } finally {
      this.h.switching = !1;
    }
  }
  /** Closes the open dialog when it is of the given kind. */
  closeDialog(e) {
    var n;
    ((n = this.h.dialog) == null ? void 0 : n.kind) === e && (this.h.dialog = null);
  }
  /**
   * Offers a stored draft for restoring. A draft saved by an older version (schemaVersion other than 2) is dropped
   * with a notice instead: the panel reads v2 plans only (the server converts stored plans, not browser drafts).
   */
  offerDraft(e) {
    e && e.plan.schemaVersion !== 2 && (this.h.drafts.clear(e.planId), this.h.notice = d("drafts.oldDiscarded"), e = null), this.h.pendingDraft = e, e ? this.h.dialog = { kind: "restore" } : this.closeDialog("restore");
  }
  async refreshPlans() {
    if (this.h.hass)
      try {
        this.h.plans = await Jo(this.h.hass);
      } catch {
      }
  }
  /** Options of the plan selector: stored plans plus the open (maybe unsaved or renamed) one. */
  planOptions() {
    const e = this.h.plan, n = this.h.plans.map((i) => ({ id: i.id, name: i.id === e.id ? e.name : i.name }));
    return n.some((i) => i.id === e.id) || n.push({ id: e.id, name: e.name }), n;
  }
  pickPlan(e) {
    if (!(!this.h.plan || e === this.h.plan.id || this.busy())) {
      if (this.h.save.dirty) {
        this.h.dialog = { kind: "switch", to: e };
        return;
      }
      this.switchPlan(e);
    }
  }
  async switchPlan(e) {
    try {
      await this.openPlan(e);
    } catch (n) {
      this.h.notice = Oe(n);
    }
  }
  /** "Discard and open": drop the unsaved edits (and their draft, unless it is an undecided older one). */
  confirmSwitch() {
    var n;
    const e = ((n = this.h.dialog) == null ? void 0 : n.kind) === "switch" ? this.h.dialog.to : null;
    this.closeDialog("switch"), !(!e || !this.h.plan) && (this.h.drafts.cancel(), this.draftBlocked() || this.h.drafts.clear(this.h.plan.id), this.switchPlan(e));
  }
  /** A save, a delete or a plan fetch is running: no other pick, new plan or delete starts meanwhile. */
  busy() {
    return this.h.save.state === "saving" || this.h.deleting || this.h.switching;
  }
  requestNewPlan() {
    if (!(!this.h.plan || this.busy())) {
      if (this.h.save.dirty) {
        this.h.dialog = { kind: "new" };
        return;
      }
      this.startNewPlan();
    }
  }
  /** Replaces the open plan with a fresh unsaved one (tool, selection and history are reset by adopt). */
  startNewPlan() {
    this.closeDialog("new"), this.h.drafts.cancel(), this.h.plan && !this.draftBlocked() && this.h.drafts.clear(this.h.plan.id), this.openFresh();
  }
  openFresh() {
    this.h.toolId = jr(this.h.mode)[0], this.h.notice = null, this.h.save.reset(null), this.savedRules = [], this.adopt(Ml(d("plan.default"))), this.offerDraft(null);
  }
  requestDelete() {
    !this.h.plan || this.busy() || (this.h.dialog = { kind: "delete" });
  }
  async confirmDelete() {
    var n;
    this.closeDialog("delete");
    const e = this.h.plan;
    if (!(!e || !this.h.hass || this.busy())) {
      this.h.deleting = !0;
      try {
        if (this.h.save.baseRevision !== null)
          try {
            await h1(this.h.hass, e.id);
          } catch (s) {
            this.h.save.state = "error", this.h.save.errorMessage = Oe(s);
            return;
          }
        this.h.drafts.cancel(), this.h.drafts.clear(e.id), this.h.drafts.clearLastPlanId(e.id), ((n = this.h.pendingDraft) == null ? void 0 : n.planId) === e.id && this.offerDraft(null);
        let i = [];
        try {
          i = await Jo(this.h.hass), this.h.plans = i;
        } catch {
          i = [];
        }
        const o = i.find((s) => s.id !== e.id);
        if (o)
          try {
            await this.openPlan(o.id);
            return;
          } catch (s) {
            this.h.notice = Oe(s);
          }
        this.openFresh();
      } finally {
        this.h.deleting = !1;
      }
    }
  }
  /**
   * Makes a plan (stored or a restored draft) the open one. Its first level and raw power data go through
   * migrateDevices before normalizePower (a v0.7 meter must still be readable there); the result is saved with the
   * next Save.
   */
  adopt(e) {
    var l;
    this.h.plan = { ...e, levels: e.levels.map($f) };
    const n = $v({ level: this.h.plan.levels[0], power: this.h.plan.power }), i = km(n.power, { device: (a) => n.level.devices.find((c) => c.id === a) }), o = new Map(this.h.plan.levels.flatMap((a) => a.devices.map((c) => [c.id, c.props.kind]))), s = (l = e.rules) == null ? void 0 : l.map((a) => Yv(a, (c) => o.get(c))), r = e.rules && s && e.rules.length > 0 ? s.some((a, c) => a !== e.rules[c]) ? s : e.rules : void 0;
    this.h.history = new wv({ level: n.level, ...i ? { power: i } : {}, ...r ? { rules: r } : {} }), this.h.lazyPower = Zu(), this.h.activeTool.cancel(), this.h.activeTool = Bs(this.h.toolId, this.h.ctx), this.h.selection = null, this.h.fieldNotice = null, this.h.placeDeviceId = null, this.h.needFit = !0, this.h.needPowerFit = !0;
  }
  makeDraft() {
    return { planId: this.h.plan.id, baseRevision: this.h.save.baseRevision, plan: this.currentPlan(), savedAt: Date.now() };
  }
  /** True while an undecided draft of the open plan must not be overwritten. */
  draftBlocked() {
    return !!this.h.pendingDraft && !!this.h.plan && this.h.pendingDraft.planId === this.h.plan.id;
  }
  /**
   * Opens the draft's plan with the draft's edits. A draft of another plan (one the server does not have) opens as that
   * unsaved plan: the open plan's pending draft is written first, and nothing of the open plan's save state is kept.
   * Refused while busy: a running save would land on the restored plan, a running fetch would replace it.
   */
  restoreDraft(e) {
    var n;
    this.busy() || (this.h.pendingDraft = null, this.closeDialog("restore"), e.planId !== ((n = this.h.plan) == null ? void 0 : n.id) && (this.h.drafts.flush(), this.h.save.reset(null), this.savedRules = []), this.adopt(e.plan), this.h.save.baseRevision = e.baseRevision, this.h.save.markDirty());
  }
  /** Drops the draft (refused while busy, like restoreDraft). */
  discardDraft(e) {
    this.busy() || (this.h.pendingDraft = null, this.closeDialog("restore"), this.h.drafts.clear(e.planId), this.h.save.dirty && this.h.plan && this.h.drafts.schedule(() => this.makeDraft()));
  }
  /** After a successful save: drop drafts of the given ids unless edits made meanwhile keep the plan dirty. */
  afterSaved(...e) {
    var n;
    if (this.h.save.state === "saved") {
      this.h.drafts.setLastPlanId(this.h.plan.id), this.refreshPlans(), this.h.drafts.cancel();
      for (const i of e) ((n = this.h.pendingDraft) == null ? void 0 : n.planId) !== i && this.h.drafts.clear(i);
      this.h.save.dirty && !this.draftBlocked() && this.h.drafts.schedule(() => this.makeDraft());
    }
  }
  /** The open plan as it is saved or drafted; an equipment switch on the edited level marks it (markSwitchesMigrated). */
  currentPlan() {
    const e = this.h.plan, { level: n, power: i, rules: o } = this.h.history.current, s = e.levels.map((f, h) => h === 0 ? jd(n) : f), { power: r, rules: l, ...a } = e, c = o ? M$(o, s) : void 0;
    return { ...a, levels: s, ...i ? { power: i } : {}, ...c ? { rules: c } : {}, revision: this.h.save.baseRevision ?? 0 };
  }
  /** After a save: the rules of the plan that was sent are the saved ones when it succeeded. */
  keepSaved(e) {
    this.h.save.state === "saved" && (this.savedRules = e.rules ?? []);
  }
  async doSave() {
    if (!this.h.plan || this.busy()) return;
    const e = this.currentPlan();
    await this.h.save.save(e), this.keepSaved(e), this.afterSaved(this.h.plan.id), this.h.save.state === "conflict" && (this.h.dialog = { kind: "conflict" });
  }
  async doOverwrite() {
    if (!this.h.plan || this.busy()) return;
    const e = this.currentPlan();
    await this.h.save.overwrite(e), this.keepSaved(e), this.afterSaved(this.h.plan.id), this.h.dialog = this.h.save.state === "conflict" ? { kind: "conflict-again" } : null;
  }
  /**
   * "Save as new" (conflict dialog): the copy keeps the device and rule ids, so its rules are saved disabled (the server
   * would run both plans' rules on the same entities); the open plan becomes the copy, its rules stay disabled in every
   * undo state, and a notice says so.
   */
  async doSaveAsNew() {
    var r, l;
    if (!this.h.plan || this.busy()) return;
    const e = `${this.h.plan.name} ${d("plan.copySuffix")}`, n = this.h.plan.id, i = this.currentPlan(), o = i.rules ? { ...i, rules: i.rules.map(Ga) } : i, s = await this.h.save.saveAsNew(o, e);
    s ? (this.keepSaved(o), (r = o.rules) != null && r.length && ((l = this.h.history) == null || l.map((a) => a.rules ? { ...a, rules: a.rules.map(Ga) } : a), this.h.notice = d("conflict.copyRulesOff")), this.h.plan = s, this.h.dialog = null, this.afterSaved(n, s.id)) : this.h.save.state === "error" && (this.h.dialog = null);
  }
}
class A$ {
  constructor(e) {
    this.h = e, this.error = null, this.regs = null, this.tried = !1, this.pending = !1, this.base = null, this.merged = null;
  }
  /** A registry load is in progress. */
  get loading() {
    return this.pending;
  }
  get() {
    var r;
    const e = this.h.liveStates ?? ((r = this.h.hass) == null ? void 0 : r.states), n = this.base;
    !n || !rm(n.states, e) ? this.base = { states: e, meta: sm(e) } : n.states = e;
    const i = this.base.meta, o = this.merged;
    if (o && o.base === i && o.regs === this.regs) return o.meta;
    const s = this.regs ? am(i, this.regs) : i;
    return this.merged = { base: i, regs: this.regs, meta: s }, s;
  }
  /** First entry to the Binding step: loads the registries unless an attempt was made already. */
  enter() {
    this.tried || this.retry();
  }
  /**
   * Loads the registries (again, when loaded already: Retry after a failure, "Reload from Home Assistant"); a no-op
   * while a load runs. The panel re-renders when the load starts and settles. A failed reload keeps the older registries.
   */
  retry() {
    const e = this.h.hass;
    this.pending || !e || (this.tried = !0, this.pending = !0, this.h.requestUpdate(), lm(e).then(
      (n) => {
        this.regs = n, this.error = null;
      },
      (n) => {
        this.error = d("binding.registryError").replace("{error}", Oe(n));
      }
    ).finally(() => {
      this.pending = !1, this.h.requestUpdate();
    }));
  }
}
const di = Wc("", "");
function S$(t) {
  return {
    level: () => {
      var e;
      return ((e = t.history) == null ? void 0 : e.current.level) ?? di;
    },
    commit: (e) => t.commit(e),
    power: () => t.power,
    commitPower: (e) => t.commitPower(e),
    scale: () => t.view.scale,
    tolMm: () => 10 / t.view.scale,
    grid: () => t.grid ? 100 : null,
    wallProps: () => ({ type: t.wallType, thickness: t.thickness, baseline: "center" }),
    boxMeasure: () => t.boxMeasure,
    // A field message belongs to the selected element; a session error (Binding) outlives the selection.
    select: (e) => {
      t.selection = e, t.fieldNotice = null, t.mode !== "binding" && (t.notice = null);
    },
    selection: () => t.selection,
    deviceDefaults: (e) => t.nextProps[e],
    wallMount: () => t.nextObj.wallMount,
    openingDefaults: (e) => mv(t.nextObj, e),
    zoneName: () => {
      var e;
      return t.nextObj.zone.name ?? Wd(((e = t.history) == null ? void 0 : e.current.level) ?? di);
    },
    zoneMethod: () => t.nextObj.zone.method,
    zoneAutomation: () => t.nextObj.zone.automation,
    /** A typed zone name is single-use: the next default is "Zone N" again. */
    zonePlaced: () => {
      t.nextObj = { ...t.nextObj, zone: { ...t.nextObj.zone, name: null } };
    },
    geo: () => {
      var n;
      const e = (((n = t.history) == null ? void 0 : n.current.level) ?? di).devices;
      return { device: (i) => e.find((o) => o.id === i) };
    },
    // The arm counts only while its device is placeable: Undo / Redo may have put its block back or removed the
    // device from the level. A stale arm is dropped, so the tool asks for a pick and places nothing.
    placeDeviceId: () => {
      var n;
      const e = t.placeDeviceId;
      return e === null ? null : Ju(((n = t.history) == null ? void 0 : n.current.level) ?? di, t.power).some((i) => i.id === e) ? e : (t.placeDeviceId = null, null);
    },
    devicePlaced: () => {
      t.placeDeviceId = null;
    },
    setPosition: (e, n) => t.setPowerPosition(e, n),
    notify: (e) => {
      t.notice = e;
    },
    pickTool: (e) => t.pickTool(e)
  };
}
const js = (t) => d(`zones.kind.${t.shape.kind}`), Kr = (t) => g`<svg class="micon" viewBox="0 0 24 24"
  aria-hidden="true">${_`<path d=${t === "walls" ? Ym : pg}></path>`}</svg>`;
function eh(t, e) {
  const n = Du(t, e);
  return n ? d(`zones.invalid.${n}`) : null;
}
function L$(t) {
  var o;
  const e = t.query.trim().toLowerCase(), n = ((o = t.selection) == null ? void 0 : o.kind) === "zone" ? t.selection.id : null, i = t.level.zones.map((s, r) => ({ z: s, hue: Ur(r) })).filter(({ z: s }) => !e || s.name.toLowerCase().includes(e) || js(s).toLowerCase().includes(e));
  return g`
    <div class="zlist">
      <div class="zhead"><span>${d("zones.list").replace("{n}", String(t.level.zones.length))}</span><span>${d("unit.m2")}</span></div>
      <input class="list-search" type="search" data-field="zone-filter" placeholder=${d("zones.filter")}
        aria-label=${d("zones.filter")} .value=${K(t.query)}
        @input=${(s) => t.onQuery(s.target.value)} />
      <div class="rows">
        ${i.map(({ z: s, hue: r }) => {
    var a;
    const l = s.invalid ? eh(t.level, s) ?? "" : null;
    return g`<button class="zrow${s.id === n ? " sel" : ""}" data-id=${s.id} @click=${() => t.onPick(s.id)}>
            ${l === null ? g`<span class="zswatch" style=${`background:${r}`}></span>` : g`<span class="zswatch zinvalid" role="img" aria-label=${l} title=${l}></span>`}
            <span class="name">${s.name}</span>
            <span class="zkind" data-kind=${s.shape.kind} title=${js(s)}>${Kr(s.shape.kind)}</span>
            <span class="zarea">${((a = gr(t.level, s)) == null ? void 0 : a.toFixed(1)) ?? "—"}</span>
          </button>`;
  })}
      </div>
    </div>`;
}
const th = (t, e, n) => g`
  <label class="zcheck"><input type="checkbox" data-field=${t} .checked=${Fr(e)}
    @change=${(i) => n(i.target.checked)} />${d("zones.automation")}</label>`;
function C$(t, e, n) {
  const i = Je(t, e.id);
  return g`<div class="zmembers">
    <div class="zhead"><span>${d("zones.inside").replace("{n}", String(i.length))}</span>
      ${i.length ? g`<span>${d("zones.participates")}</span>` : $}</div>
    ${i.length === 0 ? g`<p class="muted">${d("zones.noMembers")}</p>` : i.map(({ device: o, participates: s }) => g`
      <label class="member" data-device=${o.id}>
        <span class="nm"><span class="name">${o.name}</span><small class="kind">${d(`device.${o.props.kind}`)}</small></span>
        <input type="checkbox" data-field="participates" aria-label=${d("zones.participates")} .checked=${Fr(s)}
          @change=${(r) => {
    const l = zu(t, o.id, e.id, r.target.checked);
    l !== t && n(l);
  }} />
      </label>`)}
  </div>`;
}
function Ka(t, e, n) {
  const i = eh(t, e), o = e.shape.kind === "walls" && e.shape.broken;
  return g`<div class="zprops">
    <h4>${d("props.zone")}</h4>
    ${R(d("props.name"), g`<input class="val wide" type="text" data-field="zone-name" .value=${K(e.name)}
      @change=${(s) => {
    const r = s.target, l = r.value.trim();
    if (!l || l === e.name) {
      r.value = e.name;
      return;
    }
    n(Fp(t, e.id, l));
  }} />`)}
    ${R(d("props.area"), g`<span class="val ro" data-field="zone-area">${Dd(gr(t, e))}</span>`)}
    ${R(d("zones.outline"), g`<span class="val ro zkindval" data-field="zone-kind">${Kr(e.shape.kind)}${js(e)}</span>`)}
    ${th("zone-automation", e.automation !== !1, (s) => {
    const r = kr(t, e.id, s);
    r !== t && n(r);
  })}
    ${i ? g`<div class="warnbox"><p class="warn" data-note="zone-invalid">${i}</p>
      ${o ? g`<button class="btn" data-action="keep-outline" @click=${() => n(qp(t, e.id))}>
        ${d("zones.keepOutline")}</button>` : $}</div>` : $}
    ${C$(t, e, n)}
    <button class="btn danger" data-action="delete-zone" @click=${() => n(Hu(t, e.id))}>
      ${d("zones.delete")}</button>
  </div>`;
}
function I$(t) {
  const e = t.next.zone, n = e.name ?? Wd(t.level), i = (o) => t.setNext({ ...t.next, zone: { ...e, ...o } });
  return g`
    <h4>${d("props.nextZone")}</h4>
    <div class="muted">${d("zones.method")}</div>
    <div class="mseg" role="radiogroup" aria-label=${d("zones.method")}>
      ${["walls", "polygon"].map((o) => g`
        <button class=${e.method === o ? "on" : ""} role="radio" aria-checked=${String(e.method === o)} data-method=${o}
          @click=${() => {
    o !== e.method && t.onMethod(o);
  }}>${Kr(o)}<span>${d(`zones.kind.${o}`)}</span></button>`)}
    </div>
    <p class="muted hint" data-note="zone-hint">${d(`zones.hint.${e.method}`)}</p>
    ${R(d("props.name"), g`<input class="val wide" type="text" data-field="next-zone-name" .value=${K(n)}
      @change=${(o) => {
    const s = o.target, r = s.value.trim();
    if (!r) {
      s.value = n;
      return;
    }
    r !== n && i({ name: r });
  }} />`)}
    ${th("next-zone-automation", e.automation, (o) => i({ automation: o }))}`;
}
function nh(t, e, n) {
  return Ue({ value: e, rule: { min: 1 }, bad: "props.badWidth", setNotice: t.setNotice, apply: n });
}
function Xa(t, e) {
  return e === t.level ? !1 : (t.commit(e), !0);
}
function D$(t, e) {
  const n = le(e.level, t).len, i = ["bearing", "partition", "railing", ...t.type === "fence" ? ["fence"] : []], o = (s) => e.commit(im(e.level, t.id, s));
  return g`
    <h4>${d("props.wall")}</h4>
    ${R(d("props.type"), ce(
    t.type,
    i.map((s) => ({ v: s, label: d(`walltype.${s}`) })),
    (s) => o({ type: s }),
    "wall-type"
  ))}
    ${R(d("props.thickness"), nh(e, t.thickness, (s) => {
    o({ thickness: s });
  }))}
    ${R(d("props.baseline"), ce(
    t.baseline,
    ["center", "left", "right"].map((s) => ({ v: s, label: d(`baseline.${s}`) })),
    (s) => o({ baseline: s })
  ))}
    ${R(d("props.length"), g`<span class="val ro">${kt(n)} ${d("unit.mm")}</span>`)}
    <button class="btn danger" data-action="delete-wall" @click=${() => e.commit(Ar(e.level, t.id))}>
      ${d("action.delete")}</button>`;
}
function E$(t, e) {
  const n = ["door", "window", "opening", ...Oi.slice(1).includes(t.kind) ? [t.kind] : []], i = (r) => e.commit(ip(e.level, t.id, r)), o = ["left", "right"].map((r) => ({ v: r, label: d(`side.${r}`) })), s = Oi.includes(t.kind);
  return g`
    <h4>${d(`kind.${t.kind}`)}</h4>
    ${R(d("props.kind"), ce(t.kind, n.map((r) => ({ v: r, label: d(`kind.${r}`) })), (r) => i(np(t, r))))}
    ${R(d("props.width"), nh(e, t.width, (r) => Xa(e, tp(e.level, t.id, r))))}
    ${R(d("props.offset"), Ue({
    value: t.offset,
    rule: { min: 0 },
    bad: "props.noFit",
    setNotice: e.setNotice,
    apply: (r) => Xa(e, du(e.level, t.id, r))
  }))}
    ${s ? g`
      ${R(d("props.hinge"), ce(
    t.hinge ?? "start",
    ["start", "end"].map((r) => ({ v: r, label: d(`hinge.${r}`) })),
    (r) => i({ hinge: r })
  ))}
      ${R(d("props.swing"), ce(t.swing ?? "left", o, (r) => i({ swing: r })))}` : $}
    ${t.kind === "window" ? R(d("props.outside"), ce(t.outside ?? "left", o, (r) => i({ outside: r }))) : $}
    ${R(d("props.passesLight"), g`<input type="checkbox" data-field="passesLight" .checked=${K(lu(t))}
      @change=${(r) => {
    const l = r.target.checked;
    i({ passesLight: l === ru(t.kind) ? void 0 : l });
  }} />`)}
    ${R(d("props.passesPir"), g`<input type="checkbox" data-field="passesPir" .checked=${K(cu(t))}
      @change=${(r) => {
    const l = r.target.checked;
    i({ passesPir: l === au(t.kind) ? void 0 : l });
  }} />`)}
    ${t.invalid ? g`<p class="warn">${d("props.invalidOpening")}</p>` : $}
    <button class="btn danger" data-action="delete-opening" @click=${() => e.commit(hu(e.level, t.id))}>
      ${d("action.delete")}</button>`;
}
function O$(t) {
  const e = ["bearing", "partition", "railing"];
  return g`
    <h4>${d("props.newWall")}</h4>
    ${R(d("props.type"), g`<select class="val" data-field="new-wall-type" .value=${K(t.wallType)}
      @change=${(n) => t.setWallType(n.target.value)}>
      ${e.map((n) => g`<option value=${n} ?selected=${n === t.wallType}>${d(`walltype.${n}`)}</option>`)}
    </select>`)}
    ${R(`${d("props.thickness")}, ${d("unit.mm")}`, Ue({
    value: t.thickness,
    rule: { min: 1 },
    bad: "props.badWidth",
    setNotice: t.setNotice,
    field: "new-wall-thickness",
    apply: (n) => {
      t.setThickness(n);
    }
  }))}
    ${t.tool === "box" ? g`
      <div class="muted">${d("props.measure")}</div>
      <div class="seg">
        ${["inner", "axis", "outer"].map((n) => g`
          <button class=${t.boxMeasure === n ? "on" : ""} aria-pressed=${String(t.boxMeasure === n)} data-measure=${n}
            @click=${() => t.setBoxMeasure(n)}>
            ${d(`measure.${n}`)}</button>`)}
      </div>` : $}`;
}
const Ya = (t) => L$({
  level: t.level,
  selection: t.selection,
  query: t.zoneQuery,
  onQuery: t.onZoneQuery,
  onPick: t.onPickZone
});
function N$(t) {
  const { level: e, selection: n } = t;
  if (t.tool === "zone") {
    const o = (n == null ? void 0 : n.kind) === "zone" ? e.zones.find((s) => s.id === n.id) : void 0;
    return g`<div class="props">
      ${I$({ level: e, next: t.next, setNext: t.setNext, onMethod: t.onZoneMethod })}
      ${t.notice ? g`<p class="warn">${t.notice}</p>` : $}
      ${o ? Ka(e, o, t.commit) : $}
      ${Ya(t)}
    </div>`;
  }
  let i = $;
  if ((n == null ? void 0 : n.kind) === "wall") {
    const o = e.walls.find((s) => s.id === n.id);
    o && (i = D$(o, t));
  } else if ((n == null ? void 0 : n.kind) === "opening") {
    const o = e.openings.find((s) => s.id === n.id);
    o && (i = E$(o, t));
  } else if ((n == null ? void 0 : n.kind) === "zone") {
    const o = e.zones.find((s) => s.id === n.id);
    o && (i = Ka(e, o, t.commit));
  } else if ((n == null ? void 0 : n.kind) === "node") {
    const o = e.nodes.find((s) => s.id === n.id);
    o && (i = g`<h4>${d("props.node")}</h4>
      ${R("X", g`<span class="val ro">${kt(o.x)}</span>`)}${R("Y", g`<span class="val ro">${kt(o.y)}</span>`)}`);
  }
  return g`
    <div class="props">
      ${i === $ && (t.tool === "wall" || t.tool === "box") ? O$(t) : i === $ && gv(t.tool) ? bv({ tool: t.tool, level: e, next: t.next, setNext: t.setNext, setNotice: t.setNotice }) : i === $ && t.tool === "select" ? Ya(t) : i === $ ? g`<p class="muted">${d("props.none")}</p>` : i}
      ${t.notice ? g`<p class="warn">${t.notice}</p>` : $}
    </div>`;
}
const P$ = { domains: ["sensor"], deviceClasses: ["voltage"], units: ["V"] }, T$ = { domains: ["sensor"], deviceClasses: ["battery"], units: ["%"] }, V$ = 6, H$ = ["A", "0", "B"], z$ = ["power", "control"], R$ = ["power", "power_in", "power_out", "voltage", "control"], Gt = (t) => ({ device: (e) => t.level.devices.find((n) => n.id === e) });
function an(t, e, n, i) {
  const { [n]: o, ...s } = e, r = i === null ? s : { ...s, [n]: i };
  t.commitPower({ ...t.power, blocks: t.power.blocks.map((l) => l.id === e.id ? r : l) });
}
function cn(t, e, n, i, o, s) {
  return g`<div class="role">
    <div class="role-head"><span class="role-label" data-label=${e}>${n}</span></div>
    <ps-entity-combo data-field=${e} .meta=${t.meta} .states=${t.states} .items=${Pr(t.meta, i, !1)}
      .value=${o ?? null} .label=${n} @value-changed=${(r) => {
    r.stopPropagation();
    const l = r.detail.value || null;
    l !== (o ?? null) && s(l);
  }}></ps-entity-combo>
  </div>`;
}
function B$(t, e) {
  const n = e.name ?? "";
  return R(d("props.name"), g`<input class="val wide" type="text" data-field="name"
    placeholder=${d(`power.kind.${e.kind}`)} .value=${K(n)} @change=${(i) => {
    const o = i.target, s = o.value.trim();
    s && s !== n ? t.commitPower(Hn(t.power, e.id, { name: s }, Gt(t))) : o.value = n;
  }} />`);
}
function F$(t, e) {
  const n = new Set(Ie(e).map((i) => i.role));
  return g`${z$.filter((i) => n.has(i)).map((i) => {
    var s;
    const o = (s = e.bindings) == null ? void 0 : s[i];
    return g`<div class="role">
      <div class="role-head"><span class="role-label">${d(`role.${i}`)}</span></div>
      <div class="bound" data-bound=${i}>${o ? g`<b>${Mi(t.meta, o).name}</b><small>${o}</small>` : "—"}</div>
    </div>`;
  })}
  <p class="note" data-note="bound-hint">${d("power.boundHint")}</p>`;
}
function hi(t, e, n) {
  return e === t.level ? !1 : (t.commit(e, n), !0);
}
function U$(t, e) {
  var s;
  const n = Ie(e), i = R$.flatMap((r) => n.filter((l) => l.role === r)), o = e.props;
  return g`
    ${Br(e, (r) => hi(t, ft(t.level, e.id, {}, r)))}
    ${i.map((r) => {
    var l;
    return g`<div class="role">
      <div class="role-head"><span class="role-label" data-label=${r.role}>${ji(e, r.role)}</span></div>
      <ps-entity-combo data-field=${r.role} .meta=${t.meta} .states=${t.states} .items=${Pr(t.meta, r, !1)}
        .value=${((l = e.bindings) == null ? void 0 : l[r.role]) ?? null} .label=${ji(e, r.role)}
        @value-changed=${(a) => {
      a.stopPropagation(), hi(t, uo(t.level, e.id, r.role, a.detail.value || null));
    }}></ps-entity-combo>
    </div>`;
  })}
    ${o.kind === "equipment" && ((s = e.bindings) != null && s.control) ? _t(
    "controllable",
    d("props.controllable"),
    !!o.controllable,
    (r) => hi(t, vo(t.level, e.id, r))
  ) : $}
    ${o.kind === "equipment" ? _t("inverter", d("props.inverter"), !!o.inverter, (r) => {
    const l = Yu(t.level, t.power, e.id, r);
    return hi(t, l.level, l.power);
  }) : $}`;
}
function W$(t, e) {
  const n = t.level.devices.find((o) => o.id === e.deviceId);
  if (!n) return g`<p class="warn" data-note="device-missing">${d("power.missing")}</p>`;
  const i = Yt(n) ? $ : _t("output", d("power.enableOutput"), e.output !== !1, (o) => {
    const s = Gt(t);
    if (o) {
      const { output: r, ...l } = e;
      t.commitPower({ ...t.power, blocks: t.power.blocks.map((a) => a.id === e.id ? l : a) });
    } else
      t.commitPower(_o(Hn(t.power, e.id, { output: !1 }, s), e.deviceId, s));
    return !0;
  });
  return n.props.kind === "equipment" ? g`${U$(t, n)}${i}` : g`
    ${R(d("props.name"), g`<span class="val ro" data-field="device-name">${n.name}</span>`)}
    ${R(d("props.kind"), g`<span class="val ro">${d(`device.${n.props.kind}`)}</span>`)}${F$(t, n)}${i}`;
}
function j$(t, e) {
  var o, s;
  const n = (s = (o = t.frame) == null ? void 0 : o.blocks[e.id]) == null ? void 0 : s.position, i = ["2in1out", "1in2out"].map((r) => ({ v: r, label: d(`power.form.${r}`) }));
  return g`
    ${R(d("power.form"), ce(e.form, i, (r) => {
    r !== e.form && t.commitPower(Hn(t.power, e.id, { form: r }, Gt(t)));
  }, "form"))}
    <div class="row"><span>${d("power.position")}</span><span class="seg pos">${H$.map((r) => g`
      <button class=${r === n ? "on" : ""} data-position=${r} @click=${() => t.setPosition(e.id, r)}>${r}</button>`)}
    </span></div>
    <p class="note">${d("power.positionHint")}</p>`;
}
function q$(t, e) {
  const n = e.w >= e.h, i = n ? e.w : e.h, o = n ? e.h : e.w, s = (a, c) => {
    if (a === i && c === o) return !1;
    t.commitPower(Hn(t.power, e.id, n ? { w: a, h: c } : { w: c, h: a }, Gt(t)));
  }, r = (a, c, f) => Ue({ value: c, rule: { min: 1 }, bad: "props.badNumber", field: a, skipSame: !0, apply: f }), l = ["h", "v"].map((a) => ({ v: a, label: d(`power.orientation.${a}`) }));
  return g`
    ${R(d("power.orientation"), ce(n ? "h" : "v", l, (a) => {
    a !== (n ? "h" : "v") && t.commitPower(Hn(t.power, e.id, { w: e.h, h: e.w }, Gt(t)));
  }, "bus-orientation"))}
    ${R(d("power.busLength"), r("bus-length", i, (a) => s(Math.max(Rs, o + 1, a), o)))}
    ${R(d("power.busThickness"), r("bus-thickness", o, (a) => s(i, Math.min(Math.max(V$, a), i - 1))))}`;
}
function Z$(t, e) {
  switch (e.kind) {
    case "grid":
      return g`
      ${cn(t, "power", d("power.field.power"), yt, e.power, (n) => an(t, e, "power", n))}
      ${cn(t, "voltage", d("power.field.voltage"), P$, e.voltage, (n) => an(t, e, "voltage", n))}`;
    case "device":
      return W$(t, e);
    case "battery":
      return g`
      ${cn(t, "power", d("power.field.batteryPower"), yt, e.power, (n) => an(t, e, "power", n))}
      ${cn(t, "soc", d("power.field.soc"), T$, e.soc, (n) => an(t, e, "soc", n))}`;
    case "pv":
      return cn(t, "power", d("power.field.power"), yt, e.power, (n) => an(t, e, "power", n));
    case "transfer":
      return j$(t, e);
    case "bus":
      return q$(t, e);
    default:
      return $;
  }
}
function G$(t, e) {
  const n = !!e.portPins && Object.keys(e.portPins).length > 0, i = e.kind === "device" ? t.level.devices.find((o) => o.id === e.deviceId) : void 0;
  return g`
    <h4>${i ? Oo(i) : d(`power.title.${e.kind}`)}</h4>
    ${e.kind === "device" ? $ : B$(t, e)}
    ${Z$(t, e)}
    <div class="pactions">
      ${n ? g`<button class="btn" data-action="auto-ports"
        @click=${() => t.commitPower(bm(t.power, e.id))}>${d("power.autoPorts")}</button>` : $}
      ${e.kind === "grid" ? $ : g`<button class="btn danger" data-action="delete-block"
        @click=${() => t.commitPower(Ku(t.power, e.id))}>${d("action.delete")}</button>`}
    </div>`;
}
function K$(t, e) {
  var o, s;
  const n = Gt(t), i = (r) => {
    const l = t.power.blocks.find((c) => c.id === ("block" in r ? r.block : r.bus)), a = l ? So(l, n) || d(`power.kind.${l.kind}`) : "—";
    return "block" in r ? `${a} · ${r.port}` : a;
  };
  return g`
    <h4>${d("power.wire")}</h4>
    ${R(d("power.wire.from"), g`<span class="val ro wide" data-field="wire-from">${i(e.from)}</span>`)}
    ${R(d("power.wire.to"), g`<span class="val ro wide" data-field="wire-to">${i(e.to)}</span>`)}
    ${R(d("power.wire.power"), g`<span class="val ro" data-field="wire-power">${_e((s = (o = t.frame) == null ? void 0 : o.wires[e.id]) == null ? void 0 : s.power)}</span>`)}
    <div class="pactions"><button class="btn danger" data-action="delete-wire"
      @click=${() => t.commitPower(Qu(t.power, e.id))}>${d("action.delete")}</button></div>`;
}
function X$(t) {
  const e = Ju(t.level, t.power);
  return g`
    <div class="pactions"><button class="btn" data-action="new-device" @click=${() => {
    const i = Md(t.level);
    t.commit(i.level), t.onPlaceDevice(i.id);
  }}>${d("devices.new")}</button></div>
    <p class="muted" data-note="power-hint">${d("power.help.device")}</p>
    ${e.length === 0 ? g`<p class="muted" data-note="no-devices">${d("power.noDevices")}</p>` : g`<div class="pdevs">
      ${e.map((i) => g`<button class="pdev${i.id === t.placeDeviceId ? " sel" : ""}" data-place-device=${i.id}
        aria-pressed=${i.id === t.placeDeviceId ? "true" : "false"} @click=${() => t.onPlaceDevice(i.id)}>
        <span class="name">${i.name}</span><span class="kind">${Oo(i)}</span>
      </button>`)}
    </div>`}`;
}
function Y$(t) {
  if (t.toolId === "power-device") return X$(t);
  const e = t.selection, n = (e == null ? void 0 : e.kind) === "powerBlock" ? t.power.blocks.find((o) => o.id === e.id) : void 0;
  if (n) return G$(t, n);
  const i = (e == null ? void 0 : e.kind) === "powerWire" ? t.power.wires.find((o) => o.id === e.id) : void 0;
  return i ? K$(t, i) : t.toolId !== "power-select" ? g`<p class="muted" data-note="power-hint">${d("power.help.place")}</p>` : g`<p class="muted" data-note="power-hint">${d("power.pick")}</p><p class="muted">${d("power.help.select")}</p>`;
}
function Q$(t) {
  return g`<div class="props pprops">
    ${t.notice ? g`<p class="warn" data-notice="session" role="alert">${t.notice}</p>` : $}
    ${t.feedError ? g`<p class="note" data-notice="feed">${t.feedError}</p>` : $}
    ${Y$(t)}
  </div>`;
}
const Qa = /* @__PURE__ */ new Map([
  ["not confirmed", "rules.error.notConfirmed"],
  ["virtual switch loop", "rules.error.virtualLoop"],
  ["device switched back", "rules.error.switchedBack"]
]);
function J$(t) {
  var i;
  const e = t.reason !== void 0 ? Qa.get(t.reason) : void 0, n = ((i = t.last) == null ? void 0 : i.error) !== void 0 ? Qa.get(t.last.error) : void 0;
  return !e && !n ? t : { ...t, ...e ? { reason: d(e) } : {}, ...n && t.last ? { last: { ...t.last, error: d(n) } } : {} };
}
function ey(t) {
  return t.error === d("rules.error.notConfirmed");
}
const ih = "ended: switched elsewhere";
function Yn(t) {
  return t.sent === !1 && /^(kept|already) on by /.test(t.reason);
}
const ty = {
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
function oh(t) {
  return ty[t.reason];
}
function sh(t) {
  return t.sent === !1 && (t.reason === ih || t.reason.startsWith("switched elsewhere"));
}
const rh = 5e3, lh = 12;
function Ja(t) {
  t().catch(() => {
  });
}
class ny {
  constructor(e, n) {
    this.host = e, this.connection = n, this.planId = null, this.sub = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null, this.conn = null, this.retryTimer = null, this.retries = 0, this.onDisconnected = () => {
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
  trace(e) {
    return this.map.get(e);
  }
  watch(e) {
    e !== this.planId && (this.stop(), this.planId = e, e !== null && this.start());
  }
  /**
   * Ends the subscription (also one still being set up), cancels the retries, stops listening to the
   * connection and forgets the states; any plan can be watched again.
   */
  stop() {
    this.unlisten(), this.cancelRetry(), this.retries = 0, this.drop(!0), this.planId = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null;
  }
  start() {
    var n, i;
    const e = this.connection();
    if (!(e != null && e.subscribeMessage)) {
      this.setFailure(d("output.noLive"));
      return;
    }
    this.conn = e, (n = e.addEventListener) == null || n.call(e, "disconnected", this.onDisconnected), (i = e.addEventListener) == null || i.call(e, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var n, i;
    const e = this.conn;
    this.conn = null, (n = e == null ? void 0 : e.removeEventListener) == null || n.call(e, "disconnected", this.onDisconnected), (i = e == null ? void 0 : e.removeEventListener) == null || i.call(e, "ready", this.onReady);
  }
  /** Ends the current subscription: its messages are ignored from now on; `unsubscribe` also tells the server. */
  drop(e) {
    const n = this.sub;
    this.sub = null, n && (n.live = !1, e && n.unsub && Ja(n.unsub));
  }
  subscribe() {
    const e = this.conn, n = this.planId;
    if (!(e != null && e.subscribeMessage) || n === null) return;
    const i = { live: !0, unsub: null };
    this.sub = i, e.subscribeMessage(
      (o) => {
        i.live && this.apply(o);
      },
      { type: "plan_studio/rules/subscribe", plan_id: n },
      { resubscribe: !1 }
    ).then(
      (o) => {
        if (!i.live) {
          Ja(o);
          return;
        }
        i.unsub = o, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (o) => {
        i.live && (i.live = !1, this.sub = null, this.setFailure(Oe(o)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retries >= lh || (this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, rh));
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  apply(e) {
    const n = Object.entries(e.rules ?? {}).map(([i, o]) => [i, J$(o)]);
    if (e.full)
      this.map = new Map(n), this.gotFull = !0;
    else
      for (const [i, o] of n) this.map.set(i, o);
    this.host.requestUpdate();
  }
  setFailure(e) {
    this.failure = e, this.host.requestUpdate();
  }
}
function $e(t) {
  try {
    return new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}
function Xr(t, e = !1) {
  const n = e ? oh(t) : void 0;
  if (n) return d(`motionLight.row.${n}`).replace("{target}", t.target).replace("{s}", t.action).replace("{at}", $e(t.at)).trim();
  if (Yn(t)) return d("rules.last.kept").replace("{target}", t.target).replace("{reason}", t.reason).replace("{at}", $e(t.at)).trim();
  if (t.sent === !1)
    return d(sh(t) ? "rules.last.elsewhere" : "rules.last.already").replace("{target}", t.target).replace("{s}", t.action).replace("{at}", $e(t.at)).trim();
  const i = ke(t.action) ? `${t.target}: ${d(`rules.did.${t.action}`)} ${$e(t.at)}`.trim() : `${d(`rules.did.${t.action}`)} ${t.target} ${$e(t.at)}`.trim();
  return t.error ? `${i}: ${t.error}` : i;
}
function Yr(t) {
  return Yn(t) ? d("vent.flow.kept").replace("{reason}", t.reason).replace("{at}", $e(t.at)) : d("vent.flow.last").replace("{did}", d(`rules.did.${t.action}`)).replace("{at}", $e(t.at));
}
function iy(t, e, n) {
  return e ? e.status === "error" && e.reason ? `${d("rules.status.error")}: ${e.reason}` : d(`rules.status.${e.status}`) : t.enabled === !1 ? d("rules.status.disabled") : n.live ? d("rules.unsaved") : d("rules.noTrace");
}
function oy(t, e, n) {
  const i = n.trace(t.id), o = (i == null ? void 0 : i.verdict) === !0 ? "true" : (i == null ? void 0 : i.verdict) === !1 ? "false" : "unknown", s = (i == null ? void 0 : i.unknownInputs) ?? 0, r = n.saved(t.id), l = !!r && !Ai(r, t);
  return g`
    <div class="rrow" data-id=${t.id}>
      <span class="vdot" data-verdict=${o} role="img" aria-label=${d(`rules.verdict.${o}`)}
        title=${d(`rules.verdict.${o}`)}></span>
      <div class="rbody">
        <span class="rname">${t.name}${e ? g` <span class="orphan">(${d("rules.orphan")})</span>` : $}</span>
        <span class="rstatus ${(i == null ? void 0 : i.status) ?? ""}">${iy(t, i, n)}</span>
        ${l ? g`<span class="runsaved">${d("rules.unsavedChanges")}</span>` : $}
        ${s > 0 ? g`<span class="rwarn">${s === 1 ? d("rules.unknown1") : d("rules.unknownN").replace("{n}", String(s))}</span>` : $}
        ${i != null && i.last ? g`<span class="rlast">${Xr(i.last, !!i.motionLight)}</span>` : $}
      </div>
      <div class="ractions">
        <button class="btn" data-action="rule-edit" @click=${() => n.onEdit(t.id)}>${d("rules.edit")}</button>
        <button class="btn" data-action="rule-delete" @click=${() => n.onDelete(t.id)}>${d("rules.delete")}</button>
      </div>
    </div>`;
}
function sy(t) {
  const e = t.selection, n = (e == null ? void 0 : e.kind) === "zone" ? t.level.zones.find((o) => o.id === e.id) ?? null : null, i = Mv(t.rules, (n == null ? void 0 : n.id) ?? null, (o) => t.level.zones.some((s) => s.id === o));
  return g`
    <div class="rules">
      <h4 class="rules-title">${n ? n.name : d("rules.noZone")}</h4>
      ${t.feedError ? g`<p class="muted">${t.feedError}</p>` : $}
      ${n === null && i.length === 0 && t.rules.length === 0 ? g`<p class="muted">${d("rules.hint")}</p>` : $}
      ${i.length === 0 ? g`<p class="muted rempty">${d("rules.empty")}</p>` : i.map((o) => oy(o, n === null && o.zoneId !== null, t))}
    </div>`;
}
const ah = {
  condition: jm,
  leak: dd,
  timer: ug,
  outside: vg,
  vent: rd,
  boiler: wg,
  timed: dg,
  beurer: Jm,
  control: ld,
  motionLight: ad
}, ry = ["condition", "timer", "control"], ly = ["vent", "boiler", "leak", "timed", "outside", "motionLight", "beurer"], qs = (t) => g`<svg class="ticon" viewBox="0 0 24 24" aria-hidden="true">${_`<path d=${t}></path>`}</svg>`;
function ay(t, e, n) {
  return [
    ...ry.map((i) => g`
      <button class="tool" data-template=${i} title=${d(`rules.template.${i}`)} @click=${() => t(i)}>
        ${qs(ah[i])}<span class="tlabel">${d(`rules.template.${i}`)}</span></button>`),
    g`
      <button class="tool${e ? " on" : ""}" data-action="automations" title=${d("rules.automations")} aria-haspopup="menu"
        aria-expanded=${e ? "true" : "false"} @click=${(i) => n(i.currentTarget)}>
        ${qs(sg)}<span class="tlabel">${d("rules.automations")}</span></button>`
  ];
}
function cy(t) {
  var s;
  const e = t.currentTarget, n = [...e.querySelectorAll('[role="menuitem"]')], i = n.indexOf(e.getRootNode().activeElement), o = t.key === "ArrowDown" ? (i + 1) % n.length : t.key === "ArrowUp" ? (i - 1 + n.length) % n.length : t.key === "Home" ? 0 : t.key === "End" ? n.length - 1 : null;
  o !== null && (t.preventDefault(), (s = n[o]) == null || s.focus());
}
function uy(t, e, n) {
  return g`
    <div class="amenu-back" @pointerdown=${n}></div>
    <div class="amenu" role="menu" aria-label=${d("rules.automations")} style=${`left:${t.x}px;top:${t.y}px`} @keydown=${cy}>
      ${ly.map((i) => g`
        <button class="amenu-item" role="menuitem" data-automation=${i} @click=${() => e(i)}>
          ${qs(ah[i])}<span>${d(`rules.template.${i}`)}</span></button>`)}
    </div>`;
}
function dy(t, e) {
  return t.mode === "automation" ? g`<div class="tools">${Bd(t.mode, t.toolId, (n) => t.pickTool(n))}<div class="tool-sep"></div>${ay((n) => t.openRuleDialog(n), t.automationsMenu !== null, (n) => t.toggleAutomationsMenu(n))}</div>` : t.mode !== "binding" ? sv(t.mode, t.toolId, (n) => t.pickTool(n)) : fv({
    level: e,
    selection: t.selection,
    status: t.bindStatus,
    filter: t.bindFilter,
    query: t.bindQuery,
    onFilter: (n) => {
      t.bindFilter = n;
    },
    onQuery: (n) => {
      t.bindQuery = n;
    },
    onPick: (n) => t.pickDevice(n),
    collapsed: t.railCollapsed,
    onCollapse: (n) => {
      t.railCollapsed = n;
    }
  });
}
function hy(t, e) {
  var i, o;
  const n = t.selection;
  return $b({
    level: e,
    device: (n == null ? void 0 : n.kind) === "device" ? e.devices.find((s) => s.id === n.id) ?? null : null,
    meta: t.haMeta.get(),
    states: t.liveStates,
    status: t.bindStatus,
    showAll: t.showAll,
    onShowAll: (s) => {
      t.showAll = { ...t.showAll, [s]: !t.showAll[s] };
    },
    commit: (s) => t.commit(s),
    onNextUnbound: () => t.nextUnboundDevice(),
    notice: t.notice,
    fieldNotice: t.fieldNotice,
    setFieldNotice: (s) => {
      t.fieldNotice = s;
    },
    registryError: t.haMeta.error,
    registryLoading: t.haMeta.loading,
    onRetry: () => t.haMeta.retry(),
    feed: t.feed,
    notifyServices: Object.keys(((o = (i = t.hass) == null ? void 0 : i.services) == null ? void 0 : o.notify) ?? {}).sort()
  });
}
function fy(t, e) {
  if (t.mode === "binding") return hy(t, e);
  if (t.mode === "automation")
    return g`<div class="props">
      ${t.notice ? g`<p class="warn" data-notice="session" role="alert">${t.notice}</p>` : $}
      ${sy({
      level: e,
      rules: t.rules,
      saved: (i) => t.session.savedRules.find((o) => o.id === i),
      selection: t.selection,
      trace: (i) => t.rulesFeed.trace(i),
      live: t.rulesFeed.ready,
      feedError: t.rulesFeed.error,
      onEdit: (i) => t.openRuleDialog("condition", i),
      onDelete: (i) => {
        t.dialog = { kind: "delete-rule", id: i };
      }
    })}</div>`;
  if (t.mode === "power")
    return Q$({
      power: t.power,
      level: e,
      selection: t.selection,
      meta: t.haMeta.get(),
      states: t.liveStates,
      frame: t.powerFeed.frame,
      notice: t.notice,
      feedError: t.powerFeed.error,
      toolId: t.toolId,
      placeDeviceId: t.placeDeviceId,
      onPlaceDevice: (i) => t.armDevice(i),
      commit: (i, o) => t.commit(i, o),
      commitPower: (i) => t.commitPower(i),
      setPosition: (i, o) => t.setPowerPosition(i, o)
    });
  const n = {
    level: e,
    selection: t.selection,
    notice: t.notice,
    commit: (i) => t.commit(i),
    setNotice: (i) => {
      t.notice = i;
    }
  };
  return t.mode === "equipment" ? G1({
    ...n,
    power: t.power,
    commit: (i, o) => t.commit(i, o),
    deleteDevice: (i) => t.requestDeleteDevice(i),
    toolId: t.toolId,
    nextProps: t.nextProps,
    setNextProps: (i) => {
      t.nextProps = i;
    },
    nextWallMount: t.nextObj.wallMount,
    setNextWallMount: (i) => {
      t.nextObj = { ...t.nextObj, wallMount: i };
    },
    pickDevice: (i) => t.pickDevice(i)
  }) : N$({
    ...n,
    tool: t.toolId,
    boxMeasure: t.boxMeasure,
    wallType: t.wallType,
    thickness: t.thickness,
    next: t.nextObj,
    setNext: (i) => {
      t.nextObj = i;
    },
    setWallType: (i) => t.setWallType(i),
    setThickness: (i) => {
      t.thickness = i;
    },
    setBoxMeasure: (i) => {
      t.boxMeasure = i;
    },
    zoneQuery: t.zoneQuery,
    onZoneQuery: (i) => {
      t.zoneQuery = i;
    },
    onPickZone: (i) => t.pickZone(i),
    onZoneMethod: (i) => {
      t.nextObj = { ...t.nextObj, zone: { ...t.nextObj.zone, method: i } }, t.pickTool("zone");
    }
  });
}
function py(t, e) {
  switch (t) {
    case "wall":
      return [["Shift", d("hint.shift")], [d("hint.digits"), d("hint.length")], ["Tab", d("hint.tab")], ["Esc", d("hint.esc")]];
    case "box":
      return [[d("hint.digits"), d("hint.size")], ["Tab", d("hint.tabSize")], ["Esc", d("hint.esc")]];
    case "zone":
      return e === "polygon" ? [
        ["Enter", d("hint.close")],
        ["Backspace", d("hint.removeVertex")],
        ["Shift", d("hint.shift")],
        ["Alt", d("hint.freeVertex")],
        ["Esc", d("hint.cancel")]
      ] : [["Esc", d("hint.esc")]];
    case "select":
    case "device-select":
    case "power-select":
      return [["Del", d("hint.delete")], ["Esc", d("hint.deselect")]];
    case "binding-select":
      return [["Esc", d("hint.deselect")]];
    default:
      return [["Esc", d("hint.esc")]];
  }
}
function my(t, e) {
  const n = t === "zone" ? `${d("tool.zone")} · ${d(`zones.kind.${e}`)}` : d(`tool.${t}`);
  return g`<span class="tool-chip">${Rd(t)}${n}</span>`;
}
function gy(t) {
  return g`
    <div class="status">
      ${my(t.tool, t.zoneMethod)}
      ${py(t.tool, t.zoneMethod).map(([e, n]) => g`<span><span class="kbd">${e}</span> ${n}</span>`)}
      <span class="sp"></span>
      ${t.snap ? g`<span class="snap-kind">${t.snap}</span>` : ""}
      <span>${t.zoomPct}%</span>
      <label class="grid-toggle">
        <input type="checkbox" .checked=${t.grid} @change=${(e) => t.onGrid(e.target.checked)} />
        ${d(t.power ? "status.gridSchematic" : "status.grid")}
      </label>
      ${t.power ? $ : g`<label class="grid-toggle">
        <input type="checkbox" data-toggle="cones" .checked=${t.cones}
          @change=${(e) => t.onCones(e.target.checked)} />
        ${d("status.cones")}
      </label>`}
    </div>`;
}
function by(t, e) {
  var s, r;
  const n = e.palette, i = 1 / e.scale, o = [
    {
      label: d(e.mode === "box" ? "tracker.width" : "tracker.length"),
      buf: t.first,
      live: ((s = e.live) == null ? void 0 : s.first) ?? "",
      active: t.field === "first",
      unit: d("unit.mm")
    },
    {
      label: d(e.mode === "box" ? "tracker.depth" : "tracker.angle"),
      buf: t.second,
      live: ((r = e.live) == null ? void 0 : r.second) ?? "",
      active: t.field === "second",
      unit: e.mode === "box" ? d("unit.mm") : "°"
    }
  ];
  return _`
    <g class="tracker" transform=${`translate(${t.at.x + 18 * i} ${t.at.y + 18 * i}) scale(${i})`}
      font-family="system-ui, sans-serif" pointer-events="none">
      <rect width="150" height="50" rx="5" fill=${n.input} stroke=${n.inputBorder}></rect>
      ${o.map((l, a) => _`
        <text x="8" y=${19 + a * 22} font-size="11" fill=${n.muted}>${l.label}</text>
        <rect x="24" y=${7 + a * 22} width="118" height="17" rx="3" fill=${n.background}
          stroke=${l.active ? n.accent : "none"}></rect>
        <text x="136" y=${20 + a * 22} text-anchor="end" font-size="12"
          fill=${l.buf ? n.text : n.muted}>${l.buf ? `${l.buf} ${l.unit}` : l.live ? `${l.live} ${l.unit}` : "—"}</text>`)}
    </g>`;
}
function wy(t, e, n, i) {
  const o = t.walls;
  if (!o || o.length === 0) return null;
  if (e === "wall") {
    const { a, b: c } = o[0], f = Math.hypot(c.x - a.x, c.y - a.y);
    let h = Math.atan2(-(c.y - a.y), c.x - a.x) * 180 / Math.PI;
    return h < 0 && (h += 360), { first: kt(f), second: h.toFixed(1) };
  }
  if (o.length < 2) return null;
  const s = n === "inner" ? -i : n === "outer" ? i : 0, r = Math.hypot(o[0].b.x - o[0].a.x, o[0].b.y - o[0].a.y) + s, l = Math.hypot(o[1].b.x - o[1].a.x, o[1].b.y - o[1].a.y) + s;
  return { first: kt(r), second: kt(l) };
}
function vy(t) {
  return Object.entries(t).filter(([, e]) => typeof e == "string").map(([e, n]) => `--ps-${e}:${n}`).join(";");
}
const $y = Pc`
  :host { display: block; height: 100%; outline: none; }
  .bubble { pointer-events: none; transform-box: fill-box; transform-origin: center; }
  .bubble-in { animation: bubble-pop 180ms ease-out; }
  .bubble-out { animation: bubble-fade 400ms forwards; }
  @keyframes bubble-pop { 0% { transform: scale(0.6); opacity: 0; } 70% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
  @keyframes bubble-fade { from { opacity: 1; } to { opacity: 0; transform: scale(0.9); } }
  @media (prefers-reduced-motion: reduce) { .bubble-in, .bubble-out { animation: none; } .bubble-out { opacity: 0; } }
  .ed {
    --ch-bg: var(--primary-background-color, var(--ps-background));
    --ch-card: var(--card-background-color, var(--ps-panel));
    --ch-text: var(--primary-text-color, var(--ps-text));
    --ch-muted: var(--secondary-text-color, var(--ps-muted));
    --ch-divider: var(--divider-color, var(--ps-border));
    --ch-primary: var(--primary-color, #03a9f4);
    --ch-on-primary: var(--text-primary-color, #fff);
    --ch-error: var(--error-color, var(--ps-invalid));
    --ch-radius: var(--ha-card-border-radius, 12px);
    --ch-tint: rgba(var(--rgb-primary-color, 3, 169, 244), .14);
    --ch-hover: rgba(var(--rgb-primary-color, 3, 169, 244), .06);
    display: grid; grid-template-columns: 84px 240px 1fr; grid-template-rows: auto 1fr 30px;
    height: 100vh; overflow: hidden; position: relative;
    background: var(--ch-bg); color: var(--ch-text);
    font-size: 14px; font-family: var(--ha-font-family-body, Roboto, "Noto Sans", system-ui, sans-serif);
  }
  .ed[data-update] { grid-template-rows: auto auto 1fr 30px; }
  .update-bar { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; padding: 6px 12px;
    background: var(--ch-primary); color: var(--ch-on-primary); }
  .update-bar button { border: 1px solid var(--ch-on-primary); border-radius: 6px; padding: 3px 12px;
    background: transparent; color: inherit; }
  .ed.binding { grid-template-columns: 250px 300px 1fr; }
  .ed.binding.rail-off { grid-template-columns: 36px 300px 1fr; }
  .ed.power { grid-template-columns: 84px 300px 1fr; }
  .ed.automation { grid-template-columns: 84px 340px 1fr; }
  @media (max-width: 700px) {
    .ed { grid-template-columns: 72px 170px 1fr; }
    .ed.binding { grid-template-columns: 170px 200px 1fr; }
    .ed.power { grid-template-columns: 72px 200px 1fr; }
    .ed.automation { grid-template-columns: 72px 230px 1fr; }
    .tools .tool { font-size: 10.5px; }
    .ed.binding.rail-off { grid-template-columns: 36px 200px 1fr; }
    .props .row { flex-wrap: wrap; }
    .props .val { max-width: 100%; }
  }
  .center { display: flex; align-items: center; justify-content: center; gap: 12px; height: 100vh;
    font: 14px var(--ha-font-family-body, Roboto, system-ui, sans-serif); }
  button { font: inherit; cursor: pointer; }
  button:disabled { opacity: .45; cursor: default; }
  button:focus-visible { outline: 2px solid var(--ch-primary); outline-offset: 2px; }
  .sp { flex: 1; }
  .muted { color: var(--ch-muted); font-size: 13px; }

  /* Header: an HA-like action bar above the wizard title block. */
  .top { grid-column: 1 / 4; min-width: 0; background: var(--ch-card); border-bottom: 1px solid var(--ch-divider); }
  .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 4px 12px; min-height: 48px;
    box-sizing: border-box; }
  .btn { padding: 6px 12px; border: 1px solid var(--ch-divider); border-radius: 8px; background: transparent;
    color: var(--ch-text); white-space: nowrap; }
  .btn:hover:not(:disabled) { background: var(--ch-hover); }
  .btn.primary { border-color: var(--ch-primary); background: var(--ch-primary); color: var(--ch-on-primary); font-weight: 500; }
  .btn.primary:hover:not(:disabled) { background: var(--ch-primary); filter: brightness(1.08); }
  .btn.danger { margin-top: 14px; color: var(--ch-error); border-color: var(--ch-error); }
  input, select { font: inherit; color: var(--ch-text); background: var(--ch-bg);
    border: 1px solid var(--ch-divider); border-radius: 6px; padding: 3px 6px; }
  input:focus-visible, select:focus-visible { outline: none; border-color: var(--ch-primary); box-shadow: 0 0 0 1px var(--ch-primary); }
  .plan-pick { max-width: 180px; }
  .save-state { font-size: 12px; color: var(--ch-muted); max-width: 260px; overflow: hidden;
    text-overflow: ellipsis; white-space: nowrap; }
  .save-state.conflict, .save-state.error { color: var(--ch-error); }

  /* Wizard steps as a drawing title block: ruled cells, tabular numerals, sentence case. */
  .steps { display: grid; grid-template-columns: minmax(150px, 1.2fr) repeat(6, minmax(96px, 1fr)) auto;
    border-top: 1px solid var(--ch-divider); font-variant-numeric: tabular-nums; }
  .steps > * { min-width: 0; border-right: 1px solid var(--ch-divider); }
  .steps .title { display: flex; flex-direction: column; justify-content: center; gap: 1px; padding: 6px 12px; }
  .steps .plan-name { width: 100%; box-sizing: border-box; margin-left: -5px; padding: 2px 4px; font-size: 16px;
    font-weight: 500; background: transparent; border-color: transparent; }
  .steps .plan-name:hover { border-color: var(--ch-divider); }
  .steps .app { font-size: 12px; color: var(--ch-muted); }
  .step { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 1px;
    padding: 8px 14px 9px; border: 0; border-right: 1px solid var(--ch-divider); background: none;
    color: var(--ch-muted); text-align: left; }
  .step:hover:not(:disabled) { background: var(--ch-hover); }
  .step:focus-visible { outline-offset: -2px; }
  .step .n { font-size: 12px; }
  .step .name { font-size: 15px; font-weight: 500; color: var(--ch-text); }
  .step .state { font-size: 12px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .step.done .state::before { content: '\\2713\\00a0'; color: var(--ch-primary); }
  .step.current { background: var(--ch-hover); }
  .step.current .name { color: var(--ch-primary); }
  .step.current::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--ch-primary); }
  .steps .nav { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 6px 12px; border-right: 0; }
  @media (max-width: 900px) {
    .steps { grid-template-columns: repeat(6, minmax(0, 1fr)); }
    .steps .title, .steps .nav { grid-column: 1 / -1; border-right: 0; }
    .steps .title { border-bottom: 1px solid var(--ch-divider); }
    .steps .nav { border-top: 1px solid var(--ch-divider); }
    .step { padding: 6px 10px; }
  }

  /* Left rail: tools, or the binding device list. */
  .tools { background: var(--ch-card); border-right: 1px solid var(--ch-divider); display: flex;
    flex-direction: column; gap: 4px; padding: 8px 6px; min-height: 0; overflow-y: auto; box-sizing: border-box; }
  /* A tool button: a 24 px icon above a label that wraps to two lines (never cut); the Plan shortcut in the corner. */
  .tool { position: relative; flex: none; min-height: 58px; display: flex; flex-direction: column; align-items: center;
    justify-content: center; gap: 3px; padding: 4px 2px; border-radius: 8px; border: 0; background: transparent;
    color: var(--ch-text); font-size: 11px; line-height: 1.1; text-align: center; }
  .tool .ticon { width: 24px; height: 24px; fill: currentColor; flex: none; opacity: .8; }
  .tool .tlabel { max-width: 100%; overflow-wrap: break-word; }
  .tool:hover { background: var(--ch-hover); }
  .tool.on { background: var(--ch-tint); color: var(--ch-primary); font-weight: 600; }
  .tool.on .ticon { opacity: 1; }
  .tool.on::before { content: ''; position: absolute; left: -6px; top: 10px; bottom: 10px; width: 3px; border-radius: 2px;
    background: var(--ch-primary); }
  .tool[data-key]::after { content: attr(data-key); position: absolute; right: 5px; top: 4px; font-size: 9.5px;
    font-weight: 400; color: var(--ch-muted); opacity: .75; }
  /* The Automation rail's "Automations" menu: fixed beside its button, over everything but the dialogs. */
  .amenu-back { position: fixed; inset: 0; z-index: 8; }
  .amenu { position: fixed; z-index: 9; display: flex; flex-direction: column; min-width: 220px; padding: 4px;
    background: var(--ch-card); border: 1px solid var(--ch-divider); border-radius: 8px; box-shadow: 0 6px 20px rgba(0, 0, 0, .3); }
  .amenu-item { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border: 0; border-radius: 6px;
    background: transparent; color: var(--ch-text); font-size: 13px; text-align: left; cursor: pointer; }
  .amenu-item .ticon { width: 20px; height: 20px; fill: currentColor; opacity: .8; flex: none; }
  .amenu-item:hover, .amenu-item:focus-visible { background: var(--ch-hover); outline: none; }
  .amenu-item:focus { background: var(--ch-tint); outline: none; }
  .tool-sep { flex: none; height: 1px; background: var(--ch-divider); margin: 2px 8px; }
  .blist { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--ch-card);
    border-right: 1px solid var(--ch-divider); }
  /* Plan step zones: the list in the properties, the Zone tool's method switch, the zone properties. */
  .zlist { margin-top: 16px; padding-top: 10px; border-top: 1px solid var(--ch-divider); }
  .zlist .list-search { margin: 6px 0; width: 100%; box-sizing: border-box; }
  .zlist .zrow { grid-template-columns: 12px minmax(0, 1fr) auto auto; padding: 5px 6px; border-radius: 6px; }
  .zkind, .zarea { color: var(--ch-muted); font-size: 12px; font-variant-numeric: tabular-nums; }
  .micon { width: 16px; height: 16px; fill: currentColor; display: block; flex: none; }
  .mseg { display: grid; grid-template-columns: 1fr 1fr; border: 1px solid var(--ch-divider); border-radius: 8px;
    overflow: hidden; margin: 6px 0 4px; }
  .mseg button { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 8px 6px; border: 0;
    background: none; color: var(--ch-muted); font-size: 12.5px; }
  .mseg button + button { border-left: 1px solid var(--ch-divider); }
  .mseg button .micon { width: 22px; height: 22px; }
  .mseg button.on { background: var(--ch-tint); color: var(--ch-primary); font-weight: 500; }
  .hint { font-size: 12.5px; margin: 8px 0 10px; }
  .zcheck { display: flex; align-items: center; gap: 8px; margin: 8px 0; cursor: pointer; }
  .zcheck input { margin: 0; }
  .zkindval { display: inline-flex; align-items: center; gap: 6px; }
  .warnbox { border: 1px solid var(--ch-error); border-radius: 8px; padding: 8px 10px; margin: 8px 0; }
  .warnbox .warn { margin: 0 0 6px; }
  .bhead { display: flex; align-items: center; gap: 4px; margin: 10px 6px 0 10px; }
  .filter-seg { flex: 1; min-width: 0; display: grid; grid-template-columns: repeat(3, 1fr);
    border: 1px solid var(--ch-divider); border-radius: 8px; overflow: hidden; }
  .filter-seg button { border: 0; border-right: 1px solid var(--ch-divider); background: none; color: var(--ch-muted);
    padding: 6px 4px; font-size: 12.5px; }
  .filter-seg button:last-child { border-right: 0; }
  .filter-seg button[aria-checked='true'] { background: var(--ch-tint); color: var(--ch-primary); font-weight: 500; }
  .filter-seg .count { font-variant-numeric: tabular-nums; opacity: .8; }
  .list-search { margin: 8px 10px 6px; padding: 5px 8px; }
  .rows { flex: 1; min-height: 0; overflow-y: auto; padding-bottom: 8px; }
  .brow, .zrow { display: grid; grid-template-columns: 12px minmax(0, 1fr) auto; gap: 10px; align-items: center;
    width: 100%; padding: 6px 12px; border: 0; background: none; color: var(--ch-text); text-align: left; }
  .brow:hover, .zrow:hover { background: var(--ch-hover); }
  .brow.sel, .zrow.sel { background: var(--ch-tint); box-shadow: inset 3px 0 0 var(--ch-primary); }
  .brow .name, .zrow .name, .member .name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .brow .kind, .member .kind { display: block; color: var(--ch-muted); font-size: 12px; }
  .bgroup h5 { margin: 12px 12px 4px; color: var(--ch-muted); font-size: 12px; font-weight: 600; }
  .brow .cnt { color: var(--ch-muted); font-size: 12px; font-variant-numeric: tabular-nums; }
  .zswatch { width: 12px; height: 12px; box-sizing: border-box; border-radius: 3px; }
  .zswatch.zinvalid { border: 1.5px solid var(--ch-error);
    background: repeating-linear-gradient(45deg, var(--ch-error) 0 1.5px, transparent 1.5px 4px); }
  .dot { width: 10px; height: 10px; box-sizing: border-box; border-radius: 50%; border: 2px dashed var(--ch-muted); }
  .dot.partial { border: 2px solid #f59e0b; }
  .dot.missing { border: 2px solid #f43f5e; }
  .dot.bound { border: 2px solid var(--ch-muted); background: var(--ch-muted); }
  .empty { margin: 14px 12px; color: var(--ch-muted); font-size: 13px; }
  .rail-toggle { flex: none; width: 26px; height: 28px; padding: 0; border: 0; border-radius: 6px; background: none;
    color: var(--ch-muted); font-size: 20px; line-height: 1; }
  .rail-toggle:hover { background: var(--ch-hover); color: var(--ch-text); }
  .blist.collapsed { align-items: center; padding-top: 10px; }

  /* Automation step: the rules of the selected zone. */
  .rrow { display: grid; grid-template-columns: 12px minmax(0, 1fr) auto; gap: 10px; align-items: start;
    padding: 8px 4px; border-bottom: 1px solid var(--ch-divider); }
  .rbody { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .rname { font-weight: 500; overflow-wrap: anywhere; }
  .rname .orphan, .rstatus, .rlast { color: var(--ch-muted); font-size: 12px; }
  .runsaved { font-size: 12px; font-style: italic; }
  .rstatus.error, .rwarn { color: var(--ch-error); font-size: 12px; }
  .ractions { display: flex; flex-direction: column; gap: 4px; }
  .ractions .btn { padding: 3px 10px; font-size: 12px; }
  .vdot { width: 10px; height: 10px; margin-top: 4px; box-sizing: border-box; border-radius: 50%; border: 2px solid var(--ch-muted); }
  .vdot[data-verdict='true'] { background: #22c55e; border-color: #22c55e; }
  .vdot[data-verdict='false'] { background: var(--ch-muted); border-color: var(--ch-muted); }
  .vdot[data-verdict='unknown'] { border-style: dashed; }

  /* Canvas: the drawing keeps the blueprint palette. */
  .canvas { position: relative; min-width: 0; min-height: 0; touch-action: none; }
  .power-hint { position: absolute; z-index: 5; pointer-events: none; white-space: nowrap; box-sizing: border-box;
    padding: 6px 10px; border: 1px solid var(--ch-divider); border-radius: 6px; background: var(--ch-card); color: var(--ch-text);
    font-size: 12px; line-height: 17px; box-shadow: 0 2px 8px rgba(0, 0, 0, .25); }
  .power-hint .line { white-space: pre; } /* keeps the two spaces between label and value; lines never wrap */
  .canvas svg { width: 100%; height: 100%; display: block; user-select: none; }
  .draft-banner { position: absolute; top: 8px; left: 50%; transform: translateX(-50%); z-index: 5;
    display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: var(--ch-radius);
    background: var(--ch-card); border: 1px solid var(--ch-primary); white-space: nowrap; }

  /* Properties panel. */
  .props { background: var(--ch-card); border-right: 1px solid var(--ch-divider); padding: 12px; min-width: 0;
    overflow-y: auto; font-size: 13px; }
  .props h4 { margin: 0 0 10px; font-size: 14px; font-weight: 500; color: var(--ch-text); }
  .row { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 6px 0; }
  .row > span:first-child { color: var(--ch-muted); }
  .val { min-width: 70px; max-width: 120px; text-align: right; }
  .val.wide { max-width: 140px; text-align: left; }
  .val.ro { padding: 2px 6px; }
  .num { width: 56px; text-align: right; }
  .seg { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
  .seg button { padding: 5px 10px; border-radius: 6px; border: 0; background: transparent; color: var(--ch-muted); }
  .seg button.on { background: var(--ch-tint); color: var(--ch-primary); }
  .warn { color: var(--ch-error); font-size: 12px; }

  /* Binding properties: stacked fields like HA forms. */
  .role-label { color: var(--ch-muted); font-size: 12px; }
  .role { margin-top: 14px; }
  .role-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
  .showall { display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--ch-muted); cursor: pointer; }
  .note { margin: 4px 0 0; color: var(--ch-muted); font-size: 12px; }
  .bprops .warn { margin: 4px 0 0; }
  .bprops .reload { margin-top: 12px; }
  /* Input containers: a trigger's slot and event under its entity; checkboxes between the role sections they
     reveal; the duplicate warning after the roles. */
  .trigger .row { margin: 4px 0; }
  .cflag { margin-top: 10px; }
  .cflag .row { margin: 0; }
  .cflag input[type="checkbox"] { margin: 0; }
  .cfields { margin-top: 14px; padding-top: 8px; border-top: 1px solid var(--ch-divider); }
  .reg-error { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; padding: 8px;
    border: 1px solid var(--ch-error); border-radius: 8px; }
  .reg-error .warn { flex: 1; margin: 0; }
  /* Zones properties: below the Zone tool's next-zone settings, a divider; the member list with its Participates column. */
  .props .zprops:not(:first-child) { margin-top: 16px; padding-top: 10px; border-top: 1px solid var(--ch-divider); }
  .zmembers { margin-top: 14px; padding-top: 8px; border-top: 1px solid var(--ch-divider); }
  .zhead { display: flex; justify-content: space-between; gap: 8px; color: var(--ch-muted); font-size: 12px; }
  .member { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 6px 0; cursor: pointer; }
  .member .nm { min-width: 0; }
  .member input[type="checkbox"] { margin: 0; }
  /* Equipment properties with nothing selected: the devices not on the plan (rows styled as .pdev). */
  .unplaced { margin-top: 16px; padding-top: 10px; border-top: 1px solid var(--ch-divider); }
  .uhead { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
  .uacts { display: flex; flex-wrap: wrap; gap: 6px; }
  .uhead h4 { margin: 0; }
  /* Power properties: the Device tool's list, read-only bindings, the action buttons. */
  .pdevs { display: flex; flex-direction: column; margin: 8px -12px 0; }
  .pdev { display: flex; flex-direction: column; align-items: flex-start; gap: 1px; width: 100%; padding: 6px 12px;
    border: 0; background: none; color: var(--ch-text); text-align: left; }
  .pdev:hover { background: var(--ch-hover); }
  .pdev.sel { background: var(--ch-tint); box-shadow: inset 3px 0 0 var(--ch-primary); }
  .pdev .name { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pdev .kind { color: var(--ch-muted); font-size: 12px; }
  .bound { display: flex; flex-direction: column; gap: 1px; padding: 6px 10px; border: 1px solid var(--ch-divider);
    border-radius: 6px; color: var(--ch-muted); overflow-wrap: anywhere; }
  .bound b { font-weight: 400; color: var(--ch-text); }
  .bound small { font-size: 12px; }
  .pprops .val, .pprops .val.wide { max-width: min(190px, 100%); }
  .pprops .seg { margin-top: 0; }
  .pprops [data-notice="feed"] { margin: 0 0 10px; }
  .pprops .seg button { min-width: 34px; border: 1px solid var(--ch-divider); font-variant-numeric: tabular-nums; }
  .pprops .seg button.on { border-color: var(--ch-primary); }
  .pactions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
  .pactions .btn.danger { margin-top: 0; }
  .bfoot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 18px;
    padding-top: 10px; border-top: 1px solid var(--ch-divider); color: var(--ch-muted); }

  /* The rule dialogs: the condition dialog about 90 % of the viewport (the purpose-built ones narrow it below); the
     form scrolls on the left, the diagram is on the right, the footer below. */
  .dialog.rdlg { box-sizing: border-box; width: 90%; height: 90%; max-width: none; display: flex; flex-direction: column; padding: 14px 18px; }
  .rsettings > p.muted { margin: 0; }
  .rsettings .rcheck { margin-top: 12px; font-size: 13px; color: var(--ch-text); }
  .vnums { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 18px; margin-top: 8px; }
  .vnums label { display: inline-flex; align-items: center; gap: 6px; color: var(--ch-muted); font-size: 12px; }
  .rcols { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(280px, 38%) 1fr; gap: 18px; margin-top: 4px; }
  .rsettings { overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 8px; min-width: 0; }
  .rsettings .rlabel, .rfoot .rlabel { color: var(--ch-muted); font-size: 12px; margin-top: 6px; }
  .rsettings input, .rsettings select, .rfoot select { font: inherit; color: var(--ch-text); background: var(--ch-bg);
    border: 1px solid var(--ch-divider); border-radius: 6px; padding: 5px 8px; min-width: 0; }
  .rsettings .num { width: 72px; text-align: right; }
  .rgroup { display: flex; flex-direction: column; gap: 6px; }
  .rline { display: flex; align-items: center; gap: 6px; padding: 3px 6px; border-radius: 6px; outline: none;
    border: 1px solid transparent; }
  .rline:focus-within, .rgroup[data-field]:focus-within { border-color: var(--ch-primary); background: var(--ch-tint); }
  .rline { flex-wrap: wrap; }
  .rparams { flex-basis: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding-left: 4px; }
  .rparams label { display: inline-flex; align-items: center; gap: 4px; color: var(--ch-muted); font-size: 12px; }
  .rsources { flex-basis: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
  .rchip { display: inline-flex; align-items: center; gap: 6px; padding: 2px 3px 2px 10px; border: 1px solid var(--ch-divider); border-radius: 12px; font-size: 12px; }
  .rchip.bad { border-color: var(--ch-error); }
  .rchip.hl { border-color: var(--ch-primary); background: var(--ch-tint); }
  .rwarn { flex-basis: 100%; margin: 0; color: var(--ch-error); font-size: 12px; }
  .rline.bad { border-color: var(--ch-error); }
  .rline .grow, .rsettings .grow { flex: 1; min-width: 0; }
  .rline .btn { padding: 1px 8px; }
  .rchip .btn { padding: 1px 7px; border-radius: 9px; line-height: 16px; }
  .rnot { display: inline-flex; align-items: center; gap: 4px; color: var(--ch-muted); font-size: 12px; cursor: pointer; }
  .rnot input { margin: 0; }
  .radd { color: var(--ch-muted); }
  .rproblems { margin: 8px 0 0; padding: 0 0 0 18px; color: var(--ch-error); font-size: 12px; }
  .rfoot { display: flex; align-items: center; gap: 10px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--ch-divider); }
  .rfoot .rlabel { margin: 0; }
  .flow { min-width: 0; min-height: 0; overflow: auto; display: flex; flex-direction: column; gap: 6px; }
  /* The diagrams keep their width; a tall one scrolls in its column. */
  svg.fc, svg.vt { width: 100%; height: auto; flex: none; }
  .fc-blk { cursor: pointer; }
  .fc-box { fill: var(--ch-card); stroke: var(--ch-divider); stroke-width: 1.5; }
  .fc-blk:hover .fc-box { stroke: var(--ch-primary); }
  .fc-blk.hl .fc-box { stroke: var(--ch-primary); stroke-width: 2.5; fill: var(--ch-tint); }
  .fc-blk.on .fc-box { stroke: #22c55e; }
  .fc-blk.nodata .fc-box { stroke: #f59e0b; stroke-dasharray: 5 3; }
  .fc-blk.muted .fc-box { fill: none; stroke-dasharray: 4 4; }
  .fc-blk.muted .fc-t1 { fill: var(--ch-muted); font-weight: 400; }
  .fc-t1 { fill: var(--ch-text); font-size: 13px; font-weight: 500; }
  .fc-t2, .fc-head { fill: var(--ch-muted); font-size: 12px; }
  .fc-err { fill: var(--ch-error); font-size: 12px; }
  .fc-head { font-weight: 600; text-transform: uppercase; letter-spacing: .04em; }
  .fc-link { fill: none; stroke: var(--ch-muted); stroke-width: 1.5; opacity: .7; }
  .fc-note { margin: 0; color: var(--ch-muted); font-size: 12px; }
  .fc-warn { margin: 0; color: #f59e0b; font-size: 12px; }
  .fc-last { margin: 0; color: var(--ch-text); font-size: 12px; }
  @media (max-width: 700px) { .rcols { grid-template-columns: 1fr; overflow-y: auto; } }
  /* The purpose-built automation dialogs (ventilation, boiler, leak protection): one compact frame sized to its content,
     about 960 px wide (form ~420 px + the 480 px diagram at 1:1) and up to 90 % high, then the body scrolls as one;
     on narrow screens 16 px margins, below 760 px the diagram goes under the form. */
  .dialog.rdlg.pdlg { width: 960px; max-width: calc(100% - 32px); height: auto; max-height: min(90%, calc(100% - 32px)); }
  .pdlg .rcols { flex: 0 1 auto; overflow-y: auto; grid-template-columns: minmax(260px, 42fr) minmax(0, 48fr); }
  .pdlg .rsettings, .pdlg .flow { overflow: visible; }
  .pdlg .flow { align-items: center; }
  .pdlg .rsettings > .rsources { flex: none; }
  @media (max-width: 760px) { .pdlg .rcols { grid-template-columns: 1fr; } }

  /* Status bar and dialogs. */
  .status { grid-column: 1 / 4; background: var(--ch-card); border-top: 1px solid var(--ch-divider); display: flex;
    gap: 18px; align-items: center; padding: 0 10px; font-size: 12px; color: var(--ch-muted); white-space: nowrap;
    overflow: hidden; }
  .tool-chip { flex: none; display: inline-flex; align-items: center; gap: 6px; padding: 3px 8px; border-radius: 5px;
    background: var(--ch-tint); color: var(--ch-primary); font-weight: 600; }
  .tool-chip .ticon { width: 14px; height: 14px; fill: currentColor; }
  .kbd { border: 1px solid var(--ch-divider); border-radius: 3px; padding: 0 4px; color: var(--ch-text); }
  .grid-toggle { display: flex; align-items: center; gap: 4px; cursor: pointer; }
  .backdrop { position: absolute; inset: 0; background: rgba(0, 0, 0, .45); display: flex; align-items: center;
    justify-content: center; z-index: 10; }
  .dialog { background: var(--ch-card); border: 1px solid var(--ch-divider); border-radius: var(--ch-radius); padding: 18px 20px;
    max-width: 420px; box-shadow: 0 8px 28px rgba(0, 0, 0, .35); }
  .dialog h3 { margin: 0 0 8px; font-weight: 500; }
  .actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 14px; }
`, yy = 5e-3, ky = 2, Yi = (t) => Math.max(yy, Math.min(ky, t));
function xy(t, e, n) {
  var r;
  const i = (r = t == null ? void 0 : t.getScreenCTM) == null ? void 0 : r.call(t), o = i && typeof i.inverse == "function" ? i.inverse() : null;
  if (o && Number.isFinite(o.a) && Number.isFinite(o.d))
    return { x: o.a * n.clientX + o.c * n.clientY + o.e, y: o.b * n.clientX + o.d * n.clientY + o.f };
  const s = t == null ? void 0 : t.getBoundingClientRect();
  return {
    x: e.x + (n.clientX - ((s == null ? void 0 : s.left) ?? 0)) / e.scale,
    y: e.y + (n.clientY - ((s == null ? void 0 : s.top) ?? 0)) / e.scale
  };
}
function My(t, e, n) {
  if (t.length === 0) return { x: -1e3, y: -1e3, scale: Yi(Math.min(e, n) / 12e3) };
  const i = t.map((h) => h.x), o = t.map((h) => h.y), s = 1500, r = Math.min(...i) - s, l = Math.max(...i) + s, a = Math.min(...o) - s, c = Math.max(...o) + s, f = Yi(Math.min(e / (l - r), n / (c - a)));
  return { x: (r + l) / 2 - e / f / 2, y: (a + c) / 2 - n / f / 2, scale: f };
}
function _y(t, e, n, i, o) {
  const s = Yi(Math.min(o, e / (t.w + 2 * i), n / (t.h + 2 * i)));
  return { x: t.x + t.w / 2 - e / s / 2, y: t.y + t.h / 2 - n / s / 2, scale: s };
}
function Ay(t, e, n) {
  const i = Yi(t.scale * Math.exp(-n * 15e-4));
  return { x: e.x - (e.x - t.x) * t.scale / i, y: e.y - (e.y - t.y) * t.scale / i, scale: i };
}
function Sy(t, e, n) {
  return { ...t, x: t.x - e / t.scale, y: t.y - n / t.scale };
}
function ec(t, e, n, i) {
  const o = n / t.scale, s = i / t.scale;
  return e.x >= t.x && e.x <= t.x + o && e.y >= t.y && e.y <= t.y + s ? t : { ...t, x: e.x - o / 2, y: e.y - s / 2 };
}
function Ly(t, e, n, i, o = 1) {
  const s = 1e3 * o, r = 100 * o * t.scale >= 6 ? 100 * o : s, l = 1 / t.scale;
  return _`
    <defs>
      <pattern id="grid-minor" patternUnits="userSpaceOnUse" width=${r} height=${r}>
        <path d=${`M${r} 0H0V${r}`} fill="none" stroke=${i.grid} stroke-width=${l}></path></pattern>
      <pattern id="grid-major" patternUnits="userSpaceOnUse" width=${s} height=${s}>
        <rect width=${s} height=${s} fill="url(#grid-minor)"></rect>
        <path d=${`M${s} 0H0V${s}`} fill="none" stroke=${i.gridMajor} stroke-width=${l}></path></pattern>
    </defs>
    <rect x=${t.x} y=${t.y} width=${e} height=${n} fill="url(#grid-major)" pointer-events="none"></rect>`;
}
const Cy = ["Shift", "Control", "Alt", "Meta"], Iy = {
  plan: "select",
  equipment: "device-select",
  power: "power-select",
  automation: "zone-pick"
}, Dy = new Map(Object.entries(zd).map(([t, e]) => [`Key${e}`, t]));
function tc(t) {
  const e = t.composedPath()[0];
  return !!e && ["INPUT", "SELECT", "TEXTAREA"].includes(e.tagName);
}
class Ey {
  constructor(e) {
    this.h = e, this.panFrom = null, this.spaceDown = !1, this.spacePending = !1, this.pointerActive = !1, this.pointerDown = (n) => {
      var o, s;
      if (this.h.dialog !== null || this.h.switching) return;
      this.h.hint.hide(), this.h.focus();
      const i = n.currentTarget;
      if (n.button === 1 || n.button === 0 && this.spaceDown) {
        n.preventDefault(), this.spacePending = !1, this.panFrom = { x: n.clientX, y: n.clientY }, (o = i.setPointerCapture) == null || o.call(i, n.pointerId);
        return;
      }
      n.button === 0 && ((s = i.setPointerCapture) == null || s.call(i, n.pointerId), this.pointerActive = !0, this.h.activeTool.down(this.toolEvent(n)), this.h.requestUpdate());
    }, this.pointerMove = (n) => {
      if (this.h.dialog === null) {
        if (this.panFrom) {
          this.h.view = Sy(this.h.view, n.clientX - this.panFrom.x, n.clientY - this.panFrom.y), this.panFrom = { x: n.clientX, y: n.clientY };
          return;
        }
        this.pointerActive || this.h.hintHover(n), this.h.activeTool.move(this.toolEvent(n)), this.h.requestUpdate();
      }
    }, this.pointerUp = (n) => {
      if (this.h.dialog === null) {
        if (this.panFrom) {
          this.panFrom = null;
          return;
        }
        n.button !== 0 || !this.pointerActive || (this.pointerActive = !1, this.h.activeTool.up(this.toolEvent(n)), this.h.requestUpdate());
      }
    }, this.pointerAbort = () => {
      if (this.panFrom) {
        this.panFrom = null;
        return;
      }
      if (!this.pointerActive) return;
      this.pointerActive = !1;
      const n = this.h.activeTool.preview();
      (n.level || n.power || n.wireDraft) && this.h.activeTool.cancel(), this.h.requestUpdate();
    }, this.dblClick = (n) => {
      var i, o;
      this.h.dialog !== null || this.h.switching || n.button === 0 && ((o = (i = this.h.activeTool).dblclick) == null || o.call(i, this.toolEvent(n)), this.h.requestUpdate());
    }, this.wheel = (n) => {
      this.h.dialog === null && (n.preventDefault(), this.h.hint.hide(), this.h.view = Ay(this.h.view, this.h.toMm(n), n.deltaY));
    }, this.keyDown = (n) => {
      if (this.h.automationsMenu !== null && n.key === "Escape") {
        n.preventDefault(), this.h.closeAutomationsMenu();
        return;
      }
      if (this.h.dialog !== null) {
        n.key === "Escape" && (n.preventDefault(), this.h.dialog = null);
        return;
      }
      if (tc(n) || !this.h.history || this.h.switching) return;
      const i = n.ctrlKey || n.metaKey, o = n.code === "KeyZ" ? "z" : n.code === "KeyY" ? "y" : n.code === "KeyS" ? "s" : n.key.toLowerCase();
      if (i && (o === "z" || o === "y")) {
        if (n.preventDefault(), o === "z" && !n.shiftKey && this.h.activeTool.key("Undo", { shift: !1 })) {
          this.h.requestUpdate();
          return;
        }
        o === "z" && !n.shiftKey ? this.h.undo() : this.h.redo();
        return;
      }
      if (i && o === "s") {
        n.preventDefault(), this.h.doSave();
        return;
      }
      if (n.key === " ") {
        n.preventDefault(), !n.repeat && !this.spaceDown && (this.spaceDown = !0, this.spacePending = !0);
        return;
      }
      const s = !i && !n.altKey && !n.shiftKey && !this.pointerActive, r = this.h.mode === "plan" && s ? Dy.get(n.code) : void 0;
      if (r) {
        n.preventDefault(), r !== this.h.toolId && this.h.pickTool(r), this.h.requestUpdate();
        return;
      }
      let l = this.h.activeTool.key(n.key, { shift: n.shiftKey });
      if (!l && (n.key === "Delete" || n.key === "Backspace") && !n.repeat && (l = this.h.deleteSelection()), !l && n.key === "Escape") {
        const a = Iy[this.h.mode];
        a && this.h.toolId !== a ? this.h.pickTool(a) : (this.h.activeTool.cancel(), this.h.selection = null), l = !0;
      }
      l && n.preventDefault(), this.h.requestUpdate();
    }, this.keyUp = (n) => {
      const i = this.h.dialog !== null || tc(n), o = { shift: n.shiftKey };
      if (n.key === " ") {
        this.spaceDown = !1;
        const s = this.spacePending;
        this.spacePending = !1, s && !i && (this.h.activeTool.key(" ", o), this.h.requestUpdate());
        return;
      }
      i || !Cy.includes(n.key) || (this.h.activeTool.key(n.key, o), this.h.requestUpdate());
    }, this.blur = () => {
      this.spaceDown = !1, this.spacePending = !1;
    };
  }
  toolEvent(e) {
    return { pt: this.h.toMm(e), shift: e.shiftKey, alt: e.altKey, ctrl: e.ctrlKey || e.metaKey };
  }
}
function Qi(t) {
  try {
    return new Date(t).toLocaleString();
  } catch {
    return new Date(t).toISOString();
  }
}
function Oy(t) {
  return g`
    <div class="draft-banner" role="status">
      <span>${t.orphanName === void 0 ? d("draft.banner").replace("{time}", Qi(t.savedAt)) : d("draft.orphanBanner").replace("{time}", Qi(t.savedAt)).replace("{name}", () => t.orphanName)}</span>
      <button class="btn primary" data-action="banner-restore" ?disabled=${t.busy ?? !1} @click=${t.onRestore}>${d("draft.restore")}</button>
      <button class="btn" data-action="banner-discard" ?disabled=${t.busy ?? !1} @click=${t.onDiscard}>${d("draft.discard")}</button>
    </div>`;
}
function gt(t, e, n, i) {
  const o = (Array.isArray(i) ? i : [i]).filter((s) => !!s);
  return g`
    <div class="backdrop">
      <div class="dialog" role="dialog" aria-modal="true">
        <h3>${t}</h3>
        <p>${e}</p>
        ${o.map((s) => g`<p class="muted">${s}</p>`)}
        <div class="actions">
          ${n.map((s) => g`<button class="btn${s.primary ? " primary" : ""}" data-action=${s.action}
            ?disabled=${s.disabled ?? !1} @click=${s.onClick}>${s.label}</button>`)}
        </div>
      </div>
    </div>`;
}
const Ny = (t) => t.unplaced || t.blocksGone + t.wiresGone + t.blocksKept > 0 || t.users.length > 0, cs = (t, e, n) => d(t === 1 ? e : n).replace("{n}", String(t));
function Py(t) {
  const e = [
    ...t.blocksGone > 0 ? [cs(t.blocksGone, "delete.device.block", "delete.device.blocks")] : [],
    ...t.wiresGone > 0 ? [cs(t.wiresGone, "delete.device.wire", "delete.device.wires")] : []
  ];
  return [
    ...t.unplaced ? [d("delete.device.unplaced")] : [],
    ...e.length > 0 ? [d("delete.device.powerGone").replace("{items}", () => e.join(", "))] : [],
    ...t.blocksKept > 0 ? [d("delete.device.powerKept").replace("{items}", () => cs(t.blocksKept, "delete.device.block", "delete.device.blocks"))] : [],
    ...t.users.length > 0 ? [d("delete.device.usedBy").replace("{names}", () => t.users.join(", "))] : []
  ];
}
function Ty(t) {
  var n;
  const e = { action: "cancel", label: d("action.cancel"), onClick: t.close };
  switch ((n = t.dialog) == null ? void 0 : n.kind) {
    case "restore": {
      const i = t.draft;
      if (!i) return $;
      const o = i.planId === t.planId ? d("draft.text").replace("{time}", Qi(i.savedAt)) : d("draft.orphanText").replace("{time}", Qi(i.savedAt)).replace("{name}", () => i.plan.name);
      return gt(d("draft.title"), o, [
        { action: "restore", label: d("draft.restore"), primary: !0, onClick: () => t.restore(i) },
        { action: "discard", label: d("draft.discard"), onClick: () => t.discard(i) }
      ]);
    }
    case "new":
      return gt(d("new.title"), d("new.text"), [
        { action: "new-discard", label: d("new.discard"), primary: !0, onClick: t.startNew },
        { ...e, action: "new-cancel" }
      ]);
    case "delete":
      return gt(d("delete.title"), d("delete.text").replace("{name}", t.planName), [
        { action: "delete-confirm", label: d("delete.confirm"), primary: !0, onClick: t.confirmDelete },
        { ...e, action: "delete-cancel" }
      ]);
    case "delete-rule":
      return gt(d("delete.rule.title"), d("delete.rule.text").replace("{name}", t.ruleName), [
        { action: "delete-rule-confirm", label: d("delete.confirm"), primary: !0, onClick: t.confirmDeleteRule },
        { ...e, action: "delete-rule-cancel" }
      ], t.ruleUsers.length > 0 ? d("delete.rule.usedBy").replace("{names}", t.ruleUsers.join(", ")) : null);
    case "delete-device": {
      const i = t.device;
      return i ? gt(d("delete.device.title"), d("delete.device.text").replace("{name}", () => i.name), [
        { action: "delete-device-confirm", label: d("delete.confirm"), primary: !0, onClick: t.confirmDeleteDevice },
        { ...e, action: "delete-device-cancel" }
      ], Py(i)) : $;
    }
    case "switch":
      return gt(d("switch.title"), d("switch.text"), [
        { action: "switch-discard", label: d("switch.discard"), primary: !0, onClick: t.confirmSwitch },
        { ...e, action: "switch-cancel" }
      ]);
    case "conflict":
    case "conflict-again": {
      const i = t.dialog.kind === "conflict-again";
      return gt(d("conflict.title"), d(i ? "conflict.again" : "conflict.text"), [
        ...i ? [] : [{ action: "overwrite", label: d("conflict.overwrite"), disabled: t.saving, onClick: t.overwrite }],
        { action: "save-as-new", label: d("conflict.saveAsNew"), primary: !0, disabled: t.saving, onClick: t.saveAsNew },
        e
      ], t.message);
    }
    default:
      return $;
  }
}
const un = "plan_studio.draft.", fi = "plan_studio.lastPlanId";
function Vy() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function Hy(t) {
  const e = t;
  return !!e && typeof e == "object" && typeof e.planId == "string" && typeof e.savedAt == "number" && (e.baseRevision === null || typeof e.baseRevision == "number") && !!e.plan && typeof e.plan == "object" && Array.isArray(e.plan.levels) && e.plan.levels.length > 0;
}
class zy {
  constructor(e = Vy, n = 500) {
    this.storage = e, this.delayMs = n, this.timer = null, this.pending = null;
  }
  /** Writes `make()` after the delay; later calls within the delay replace the pending draft. */
  schedule(e) {
    this.pending = e, this.timer === null && (this.timer = setTimeout(() => {
      this.timer = null, this.flush();
    }, this.delayMs));
  }
  /** Writes the pending draft now, if any. */
  flush() {
    this.cancelTimer();
    const e = this.pending;
    this.pending = null, e && this.write(e());
  }
  /** Drops the pending write without writing. */
  cancel() {
    this.cancelTimer(), this.pending = null;
  }
  write(e) {
    var n;
    try {
      (n = this.storage()) == null || n.setItem(un + e.planId, JSON.stringify(e));
    } catch {
    }
  }
  read(e) {
    var n;
    try {
      const i = (n = this.storage()) == null ? void 0 : n.getItem(un + e), o = i ? JSON.parse(i) : null;
      return Hy(o) && o.planId === e ? o : null;
    } catch {
      return null;
    }
  }
  /**
   * Newest draft of any plan except those `skip` names (used for a draft whose plan the server does not have, e.g. an unsaved
   * new plan).
   */
  latest(e = () => !1) {
    try {
      const n = this.storage();
      if (!n) return null;
      let i = null;
      for (let o = 0; o < n.length; o++) {
        const s = n.key(o);
        if (!(s != null && s.startsWith(un))) continue;
        const r = s.slice(un.length);
        if (e(r)) continue;
        const l = this.read(r);
        l && (!i || l.savedAt > i.savedAt) && (i = l);
      }
      return i;
    } catch {
      return null;
    }
  }
  lastPlanId() {
    var e;
    try {
      return ((e = this.storage()) == null ? void 0 : e.getItem(fi)) ?? null;
    } catch {
      return null;
    }
  }
  setLastPlanId(e) {
    var n;
    try {
      (n = this.storage()) == null || n.setItem(fi, e);
    } catch {
    }
  }
  clearLastPlanId(e) {
    try {
      const n = this.storage();
      (n == null ? void 0 : n.getItem(fi)) === e && n.removeItem(fi);
    } catch {
    }
  }
  clear(e) {
    var n;
    try {
      (n = this.storage()) == null || n.removeItem(un + e);
    } catch {
    }
  }
  cancelTimer() {
    this.timer !== null && clearTimeout(this.timer), this.timer = null;
  }
}
const Qr = 5e3, Jr = 12;
function nc(t) {
  t().catch(() => {
  });
}
class Ry {
  constructor(e, n) {
    this.host = e, this.connection = n, this.planId = null, this.sub = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null, this.conn = null, this.retryTimer = null, this.retries = 0, this.onDisconnected = () => {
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
  get(e) {
    return this.map.get(e);
  }
  /** The device's live state; undefined when the saved plan has no such container or has it as another kind. */
  stateOf(e) {
    const n = this.map.get(e.id);
    return (n == null ? void 0 : n.kind) === e.props.kind ? n : void 0;
  }
  watch(e) {
    e !== this.planId && (this.stop(), this.planId = e, e !== null && this.start());
  }
  /**
   * Ends the subscription (also one still being set up), cancels the retries, stops listening to the
   * connection and forgets the states; any plan can be watched again.
   */
  stop() {
    this.unlisten(), this.cancelRetry(), this.retries = 0, this.drop(!0), this.planId = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null;
  }
  start() {
    var n, i;
    const e = this.connection();
    if (!(e != null && e.subscribeMessage)) {
      this.setFailure(d("output.noLive"));
      return;
    }
    this.conn = e, (n = e.addEventListener) == null || n.call(e, "disconnected", this.onDisconnected), (i = e.addEventListener) == null || i.call(e, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var n, i;
    const e = this.conn;
    this.conn = null, (n = e == null ? void 0 : e.removeEventListener) == null || n.call(e, "disconnected", this.onDisconnected), (i = e == null ? void 0 : e.removeEventListener) == null || i.call(e, "ready", this.onReady);
  }
  /** Ends the current subscription: its messages are ignored from now on; `unsubscribe` also tells the server. */
  drop(e) {
    const n = this.sub;
    this.sub = null, n && (n.live = !1, e && n.unsub && nc(n.unsub));
  }
  subscribe() {
    const e = this.conn, n = this.planId;
    if (!(e != null && e.subscribeMessage) || n === null) return;
    const i = { live: !0, unsub: null };
    this.sub = i, e.subscribeMessage(
      (o) => {
        i.live && this.apply(o);
      },
      { type: "plan_studio/containers/subscribe", plan_id: n },
      { resubscribe: !1 }
    ).then(
      (o) => {
        if (!i.live) {
          nc(o);
          return;
        }
        i.unsub = o, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (o) => {
        i.live && (i.live = !1, this.sub = null, this.setFailure(Oe(o)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retries >= Jr || (this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, Qr));
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  apply(e) {
    const n = Object.entries(e.containers ?? {});
    if (e.full)
      this.map = new Map(n), this.gotFull = !0;
    else
      for (const [i, o] of n) this.map.set(i, o);
    this.host.requestUpdate();
  }
  setFailure(e) {
    this.failure = e, this.host.requestUpdate();
  }
}
function By(t, e, n) {
  var o, s, r, l;
  const i = [];
  for (const a of t) {
    if (a.enabled === !1) continue;
    const c = e(a.id);
    if (!c) continue;
    let f = null;
    ((o = a.motionLight) == null ? void 0 : o.light) === n ? ((s = c.motionLight) == null ? void 0 : s.mode) === "auto" && a.motionLight.sensors.length > 0 && (f = c.verdict === !0) : ((r = a.boiler) == null ? void 0 : r.device) === n && ((l = c.boiler) == null ? void 0 : l.mode) === "auto" && (f = c.boiler.phase === "heating"), f !== null && i.push({ text: d(f ? "live.mode.autoOn" : "live.mode.autoOff"), tone: "mode", id: `mode:${a.id}` });
  }
  return i;
}
const Fy = 1046, ch = 1.25, It = 480, F = 10, W = 34, uh = (t, e) => t.length > e ? `${t.slice(0, e - 1)}…` : t, dh = (t) => Math.floor((t - 20) / 6.6), Uy = (t) => Math.floor((t - 20) / 6), we = (t) => t < 60 ? `0:${String(t).padStart(2, "0")}` : Nr(t * 1e3), J = (t) => 14 + 18 * t;
function tt(t) {
  const e = t.err ? [...t.lines, t.err] : t.lines, n = (i) => e.length === 1 ? t.h / 2 + 5 : 20 + 18 * i;
  return _`
    <g class="fc-blk${t.cls}${t.focused ? " hl" : ""}" data-block=${t.field} transform=${`translate(${t.x} ${t.y})`}
      @click=${t.onClick}>
      <title>${t.tip ?? e.join(`
`)}</title>
      <rect class="fc-box" width=${t.w} height=${t.h} rx="8"></rect>
      <svg class="fc-clip" width=${t.w - 8} height=${t.h}>
        ${e.map((i, o) => _`<text class=${o === 0 ? "fc-t1" : o === t.lines.length ? "fc-err" : "fc-t2"} x="10" y=${n(o)}>${uh(i, o === 0 ? dh(t.w) : Uy(t.w))}</text>`)}
      </svg>
    </g>`;
}
function Ji(t) {
  return t === "gate" ? "combine" : t === "gate-input" ? "gate-input" : t === "delays" ? "delays" : "input" in t ? `input-${t.input}` : `action-${t.action}-${t.index}`;
}
const me = Fy, De = me / 2, ct = 230, Si = 26, Ae = 4, ic = 36, ze = J(2), Wy = (me - Ae * ct - (Ae - 1) * Si) / 2, oc = 200, bt = 330, hh = 40, st = 460, kn = 8, fh = 24, Zs = (me - bt * 2 - hh) / 2, sc = Zs + bt + hh;
function Qn(t) {
  if (!Number.isFinite(t)) return "?";
  const e = Math.round(t);
  if (e < 60) return `${e} ${d("rules.unit.s")}`;
  const n = Math.floor(e / 3600), i = Math.round(e % 3600 / 60);
  return n === 0 ? `${i} ${d("rules.unit.min")}` : i === 0 ? `${n} ${d("rules.unit.h")}` : `${n} ${d("rules.unit.h")} ${i} ${d("rules.unit.min")}`;
}
const el = (t, e) => we(Math.max(1, Math.ceil((t - e) / 1e3)));
function tl(t, e = !1) {
  return "light" in t ? `${d("rules.light.below").toLowerCase()} ${t.below} lx (+${t.hysteresis})` : "daylight" in t ? d(`rules.daylight.is.${t.is}`) : "sun" in t ? d(e ? "rules.sun.above" : "rules.sun.below") : "time" in t ? `${t.time.from}-${t.time.to}` : "held" in t ? `${d(`rules.held.${t.held.state}`)} ${Qn(t.held.seconds)}` : "rule" in t ? d("rules.src.rule") : d("rules.src.device");
}
const rc = (t) => Number.isFinite(t) ? String(t) : "?";
function jy(t, e) {
  return e.length === 0 ? null : t === "all" ? e.includes(!1) ? !1 : e.includes(null) ? null : !0 : e.includes(!0) ? !0 : e.some((n) => n !== null) ? !1 : null;
}
function ph(t, e, n) {
  return "daylight" in n ? mh(t, e) : t.until !== void 0 && t.until > e && t.value !== !0 ? d("rules.flow.trueIn").replace("{t}", el(t.until, e)) : t.detail;
}
const mh = (t, e) => t.until === void 0 ? t.detail : t.detail.replace(/ in [\d:]+\)$/, ` in ${el(t.until, e)})`), ie = (t) => d(`rules.val.${t === null ? "unknown" : t}`), j = (t) => t === !0 ? " on" : t === !1 ? " off" : " nodata";
function qy(t) {
  if (t <= Ae) {
    const i = (me - t * ct - (t - 1) * Si) / 2;
    return Array.from({ length: t }, (o, s) => i + s * (ct + Si));
  }
  const e = t - Math.floor((t - 1) / Ae) * Ae, n = Math.floor((Ae - e) / 2);
  return Array.from({ length: t }, (i, o) => {
    const s = o % Ae;
    return Wy + (o >= t - e ? n + s : s) * (ct + Si);
  });
}
function gh(t, e, n, i) {
  const o = n ? "daylight" in t.source && n.value !== null ? `${d(n.value ? "rules.flow.open" : "rules.flow.closed")}, ${mh(n, i)}` : n.value === !0 ? d("rules.flow.open") : n.value === null ? `${d("rules.flow.closed")}, ${d("rules.val.unknown")}` : n.until !== void 0 && n.until > i ? `${d("rules.flow.closed")}, ${d("rules.flow.opensIn").replace("{t}", el(n.until, i))}` : `${d("rules.flow.closed")}${n.detail ? `, ${n.detail}` : ""}` : tl(t.source);
  return [`${d("rules.flow.gate")}: ${t.not ? "NOT " : ""}${e}`, o];
}
function bh(t, e) {
  const n = Math.ceil(t / Ae), i = qy(t), o = (a) => F + a * (e + ic), s = (a) => o(Math.floor(a / Ae)), r = (a) => o(a) + e + (a === n - 1 ? W : ic) / 2, l = [];
  i.forEach((a, c) => l.push(`M${a + ct / 2} ${s(c) + e} V${r(Math.floor(c / Ae))}`));
  for (let a = 0; a < n; a++) {
    const c = [De, ...i.slice(a * Ae, (a + 1) * Ae).map((f) => f + ct / 2)];
    Math.max(...c) > Math.min(...c) && l.push(`M${Math.min(...c)} ${r(a)} H${Math.max(...c)}`);
  }
  return { xs: i, inY: s, busY: r, bottom: t === 0 ? F - W : o(n - 1) + e, links: l };
}
function Zy(t) {
  const { rule: e, trace: n } = t, i = n && n.inputs.length === e.inputs.length ? n.inputs : null, o = e.inputs.map((N, V) => {
    const Z = (i == null ? void 0 : i[V].value) ?? null;
    return Z === null || !N.not ? Z : !Z;
  }), s = i ? jy(e.combine, o) : void 0, r = n ? n.verdict : void 0, l = n == null ? void 0 : n.pending, a = l ? Math.max(0, Math.ceil((l.at - t.now) / 1e3)) : 0, c = (n == null ? void 0 : n.unknownInputs) ?? 0, f = e.gate ? n == null ? void 0 : n.gate : void 0, h = e.gate ? gh(e.gate, t.inputName(e.gate), f, t.now) : [], u = d("rules.flow.delay").replace("{on}", rc(e.onDelay)).replace("{off}", rc(e.offDelay)), p = n === void 0 ? u : `${ie(r ?? null)}${l ? `, ${d("rules.flow.pending").replace("{to}", ie(l.to)).replace("{t}", we(a))}` : ""}`, m = e.inputs.length, v = bh(m, ze), { xs: w, inY: b } = v, y = m === 0 ? F : v.bottom + W, k = y + ze + W, M = k + ze + W, x = (e.gate ? M : k) + ze, S = x + W / 2, C = x + W, A = C + fh, T = Math.max(1, e.onTrue.length, e.onFalse.length), U = A + T * (ze + kn) - kn + F, I = [
    { side: "true", x: Zs, list: e.onTrue, head: d("rules.whenTrue") },
    { side: "false", x: sc, list: e.onFalse, head: d("rules.whenFalse") }
  ], E = [...v.links];
  m > 0 && E.push(`M${De} ${v.busY(0)} V${y}`), E.push(`M${De} ${y + ze} V${k}`), e.gate && E.push(`M${De} ${k + ze} V${M}`), E.push(`M${De} ${x} V${S} H${Zs + bt / 2} V${C}`, `M${De} ${S} H${sc + bt / 2} V${C}`);
  const D = (N) => tt({ ...N, h: ze, focused: t.focused === N.field, onClick: () => t.onFocus(N.target) });
  return g`
    <div class="flow">
      <svg class="fc" style=${`max-width:${me * ch}px`} viewBox=${`0 0 ${me} ${U}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label=${d("rules.flow.title")}>
        ${E.map((N) => _`<path class="fc-link" d=${N}></path>`)}
        ${e.inputs.map((N, V) => {
    const Z = i == null ? void 0 : i[V];
    return D({
      x: w[V],
      y: b(V),
      w: ct,
      field: `input-${V}`,
      target: { input: V },
      cls: Z ? j(Z.value) : "",
      lines: [`${N.not ? "NOT " : ""}${t.inputName(N)}`, Z ? ph(Z, t.now, N.source) : tl(N.source, N.not === !0)]
    });
  })}
        ${D({
    x: (me - oc) / 2,
    y,
    w: oc,
    field: "combine",
    target: "gate",
    cls: s === void 0 ? "" : j(s),
    lines: [e.combine === "all" ? "ALL" : "ANY", ...s === void 0 ? [] : [ie(s)]]
  })}
        ${D({
    x: (me - st) / 2,
    y: k,
    w: st,
    field: "delays",
    target: "delays",
    cls: r === void 0 ? "" : j(r ?? null),
    lines: [d("rules.flow.result"), p]
  })}
        ${e.gate ? D({
    x: (me - st) / 2,
    y: M,
    w: st,
    field: "gate-input",
    target: "gate-input",
    cls: f ? j(f.value) : "",
    lines: h
  }) : $}
        ${I.map((N) => _`
          <text class="fc-head" text-anchor="middle" x=${N.x + bt / 2} y=${C + 14}>${N.head}</text>
          ${N.list.length === 0 ? _`<text class="fc-t2" text-anchor="middle" x=${N.x + bt / 2} y=${A + ze / 2 + 4}>${d("rules.noActions")}</text>` : N.list.map((V, Z) => D({
    x: N.x,
    y: A + Z * (ze + kn),
    w: bt,
    field: `action-${N.side}-${Z}`,
    target: { action: N.side, index: Z },
    cls: "",
    lines: [t.actionName(V.device), ke(V.do) ? `${lc(V.do)}: ${(V.do === "play" ? V.media : V.text) ?? ""}` : lc(V.do)]
  }))}`)}
      </svg>
      ${c > 0 ? g`<p class="fc-warn">${c === 1 ? d("rules.unknown1") : d("rules.unknownN").replace("{n}", String(c))}</p>` : $}
      ${n != null && n.held ? g`<p class="fc-warn" data-note="held">${d("rules.flow.heldNote")}</p>` : $}
      ${n != null && n.last ? g`<p class="fc-last">${d("rules.flow.last")} ${Xr(n.last)}</p>` : $}
      ${t.note ? g`<p class="fc-note">${t.note}</p>` : $}
    </div>`;
}
const lc = (t) => d(`rules.act.${t}`), ac = { s: 1, min: 60, h: 3600 }, Gy = ["s", "min", "h"];
function Ky(t) {
  return Number.isInteger(t) && t > 0 && t % 3600 === 0 ? "h" : Number.isInteger(t) && t > 0 && t % 60 === 0 ? "min" : "s";
}
const eo = (t) => Number.isFinite(t) ? String(t) : "";
function cc(t) {
  return t.trim() === "" ? NaN : Number(t);
}
const Gs = (t, e) => {
  var n;
  return "device" in e ? ((n = t.deviceById(e.device)) == null ? void 0 : n.name) ?? d("rules.missingDevice") : t.ruleName(e.rule) ?? d("rules.missingRule");
};
function nl(t, e) {
  var i, o;
  const n = e.source;
  return "device" in n || "rule" in n ? Gs(t, n) : "light" in n ? ((i = t.deviceById(n.light)) == null ? void 0 : i.name) ?? d("rules.light.noSensor") : "daylight" in n ? ((o = t.deviceById(n.daylight)) == null ? void 0 : o.name) ?? d("rules.light.noSensor") : "sun" in n ? d("rules.src.sun") : "time" in n ? d("rules.src.time") : n.held.sources.length === 0 ? d("rules.src.held") : `${d("rules.src.held")}: ${n.held.sources.map((s) => Gs(t, s)).join(", ")}`;
}
const Ks = (t, e) => "device" in e ? !t.deviceById(e.device) : t.ruleName(e.rule) === void 0;
function Xy(t, e) {
  return "device" in e || "rule" in e ? Ks(t, e) : "light" in e ? e.light !== "" && !t.deviceById(e.light) : "daylight" in e ? e.daylight !== "" && !t.deviceById(e.daylight) : "held" in e ? e.held.sources.some((n) => Ks(t, n)) : !1;
}
function wh(t, e) {
  var n;
  return e.startsWith("r:") ? { rule: e.slice(2) } : e.startsWith("d:") ? { device: e.slice(2) } : e === "daylight" ? { daylight: ((n = t.lightSensors[0]) == null ? void 0 : n.id) ?? "", is: "night" } : e === "sun" ? { sun: !0 } : e === "time" ? { time: { from: "17:00", to: "01:00" } } : e === "held" ? { held: { sources: [], state: "any", seconds: 1800 } } : null;
}
function vh(t) {
  return g`
    <optgroup label=${d("rules.groupDevices")}>
      ${t.inputDevices.map((e) => g`<option value=${`d:${e.id}`}>${e.name}</option>`)}
    </optgroup>
    ${t.otherRules.length > 0 ? g`<optgroup label=${d("rules.groupRules")}>
      ${t.otherRules.map((e) => g`<option value=${`r:${e.id}`}>${e.name}</option>`)}
    </optgroup>` : $}`;
}
function il(t, e, n) {
  return g`
    <option value="">${e}</option>
    ${vh(t)}
    <optgroup label=${d("rules.groupConditions")}>
      ${["daylight", "sun", "time", "held"].map((i) => g`<option value=${i}>${d(`rules.src.${i}`)}</option>`)}
    </optgroup>
    ${n ?? $}`;
}
const $h = { say: { need: "text" }, play: { need: "media" }, notify: { need: "text", opt: "title" } };
function Xs(t, e, n = t.device) {
  const i = { device: n, do: e };
  if (!ke(e)) return i;
  const o = $h[e];
  return i[o.need] = t[o.need] ?? "", o.opt && t[o.opt] !== void 0 && (i[o.opt] = t[o.opt]), i;
}
function xn(t, e, n) {
  const i = t.actionsFor(e);
  if (!t.unique) return i;
  const o = t.list.filter((s, r) => r !== n && s.device === e.id).map((s) => s.do);
  return i.some(ke) ? i.filter((s) => !o.includes(s)) : o.length > 0 ? [] : i;
}
function Yy(t, e, n, i) {
  var u;
  const o = e.list, s = t.deviceById(i.device), r = s ? xn(e, s, n) : [], l = r.includes(i.do) ? r : [...r, i.do], a = e.unique ? t.actionDevices.filter((p) => p.id === i.device || xn(e, p, n).length > 0) : t.actionDevices, c = ke(i.do) ? $h[i.do] : void 0, f = (p, m) => {
    e.set(o.map((v, w) => {
      if (w !== n) return v;
      const { [p]: b, ...y } = v;
      return p === "title" && m === "" ? y : { ...y, [p]: m };
    }));
  }, h = (p) => g`
    <input class="grow" type="text" data-part=${p} placeholder=${d(`rules.field.${p}`)} .value=${i[p] ?? ""}
      @input=${(m) => f(p, m.target.value)} />`;
  return g`
    <div class="rline" data-field=${e.field(n)} tabindex="-1">
      <select class="grow" data-part="device" data-value=${i.device}
        @change=${(p) => {
    const m = t.deviceById(p.target.value);
    if (!m) return;
    const v = xn(e, m, n), w = e.firstDo(m), b = v.includes(i.do) ? i.do : v.includes(w) ? w : v[0];
    b !== void 0 && e.set(o.map((y, k) => k === n ? Xs(y, b, m.id) : y));
  }}>
        ${s && !t.actionDevices.includes(s) ? g`<option value=${s.id}>${s.name}</option>` : $}
        ${s ? $ : g`<option value=${i.device}>${d("rules.missingDevice")}</option>`}
        ${a.map((p) => g`<option value=${p.id}>${p.name}</option>`)}
      </select>
      <select data-part="do" data-value=${i.do}
        @change=${(p) => e.set(o.map((m, v) => v === n ? Xs(m, p.target.value) : m))}>
        ${l.map((p) => g`<option value=${p}>${e.doText(p)}</option>`)}
      </select>
      <button class="btn" data-action="remove-action" title=${d("rules.remove")} @click=${() => e.set(o.filter((p, m) => m !== n))}>&times;</button>
      ${c ? g`<div class="rparams">${h(c.need)}${c.opt ? h(c.opt) : $}</div>` : $}
      ${(s == null ? void 0 : s.props.kind) === "speaker" && !((u = s.bindings) != null && u.voice) ? g`<p class="muted" data-note="no-voice">${d("rules.announce.noVoice")}</p>` : $}
    </div>`;
}
function yh(t, e) {
  const n = e.unique ? t.actionDevices.filter((i) => xn(e, i).length > 0) : t.actionDevices;
  return g`
    <div class="rgroup">
      <div class="rlabel">${e.label}</div>
      ${e.list.map((i, o) => Yy(t, e, o, i))}
      <select class="radd" data-action=${e.add} data-field=${e.addField ?? $} .value=${""}
        @change=${(i) => {
    const o = i.target, s = t.deviceById(o.value);
    if (o.value = "", !s || e.actionsFor(s).length === 0) return;
    const r = xn(e, s), l = e.firstDo(s), a = r.includes(l) ? l : r[0];
    a !== void 0 && e.set([...e.list, Xs({ device: s.id, do: a }, a)]);
  }}>
        <option value="">${e.addText}</option>
        ${n.map((i) => g`<option value=${i.id}>${i.name}</option>`)}
      </select>
    </div>`;
}
function uc(t, e) {
  const n = t.draft.rule, i = e === "true" ? "onTrue" : "onFalse";
  return yh(t, {
    label: d(e === "true" ? "rules.whenTrue" : "rules.whenFalse"),
    addText: d("rules.addAction"),
    add: `add-action-${e}`,
    field: (o) => Ji({ action: e, index: o }),
    list: n[i],
    set: (o) => t.onChange({ ...n, [i]: o }),
    actionsFor: ne,
    firstDo: (o) => ne(o)[0],
    doText: (o) => d(`rules.act.${o}`)
  });
}
const us = (t) => t.trim() === "" ? NaN : Number(t);
function dc(t, e, n, i) {
  var o;
  return g`<select data-part=${e} data-value=${n} @change=${(s) => i(s.target.value)}>
    ${t.lightSensors.some((s) => s.id === n) ? $ : g`<option value=${n}>${((o = t.deviceById(n)) == null ? void 0 : o.name) ?? d("rules.light.noSensor")}</option>`}
    ${t.lightSensors.map((s) => g`<option value=${s.id}>${s.name}</option>`)}
  </select>`;
}
const Qy = ["night", "dark", "day"];
function Jy(t, e, n, i) {
  var o;
  if ("daylight" in n)
    return g`
      <div class="rparams">
        <label class="grow">${d("rules.daylight.sensor")} ${dc(t, "daylight", n.daylight, (s) => i({ ...n, daylight: s }))}</label>
        <select data-part="is" data-value=${n.is}
          @change=${(s) => i({ ...n, is: s.target.value })}>
          ${Qy.map((s) => g`<option value=${s}>${d(`rules.daylight.is.${s}`)}</option>`)}
        </select>
      </div>`;
  if ("light" in n) {
    const s = n.light === "" ? void 0 : t.lightUnit(n.light);
    return g`
      <div class="rparams">
        <label class="grow">${d("rules.light.sensor")}
          ${dc(t, "light", n.light, (r) => i({ ...n, light: r }))}</label>
        <label>${d("rules.light.below")}
          <input class="num" data-part="below" type="number" min="0" step="any" .value=${eo(n.below)}
            @input=${(r) => i({ ...n, below: us(r.target.value) })} /> lx</label>
        <label>${d("rules.light.hysteresis")}
          <input class="num" data-part="hysteresis" type="number" min="0" step="any" .value=${eo(n.hysteresis)}
            @input=${(r) => i({ ...n, hysteresis: us(r.target.value) })} /> lx</label>
        <label class="chk">
          <input type="checkbox" data-part="unknown-dark" .checked=${n.unknownDark === !0}
            @change=${(r) => {
      const { unknownDark: l, ...a } = n;
      i(r.target.checked ? { ...a, unknownDark: !0 } : a);
    }} /> ${d("rules.light.unknownDark")}</label>
        ${s !== void 0 && s !== "lx" ? g`<p class="rwarn" data-warn="light-unit">${d("rules.light.unit").replace("{unit}", s)}</p>` : $}
      </div>`;
  }
  if ("time" in n)
    return g`
      <div class="rparams">
        <label>${d("rules.time.from")}
          <input data-part="from" type="time" .value=${n.time.from}
            @input=${(s) => i({ time: { ...n.time, from: s.target.value } })} /></label>
        <label>${d("rules.time.to")}
          <input data-part="to" type="time" .value=${n.time.to}
            @input=${(s) => i({ time: { ...n.time, to: s.target.value } })} /></label>
      </div>`;
  if ("held" in n) {
    const s = n.held, r = ((o = t.draft.units) == null ? void 0 : o[e]) ?? Ky(s.seconds), l = Number.isFinite(s.seconds) ? String(+(s.seconds / ac[r]).toFixed(4)) : "", a = (c) => i({ held: { ...s, ...c } });
    return g`
      <div class="rparams">
        <div class="rsources">
          ${s.sources.length === 0 ? g`<span class="muted">${d("rules.held.noSources")}</span>` : $}
          ${s.sources.map((c, f) => g`
            <span class="rchip${Ks(t, c) ? " bad" : ""}" data-part="source">${Gs(t, c)}
              <button class="btn" data-action="remove-source" title=${d("rules.held.removeSource")}
                @click=${() => a({ sources: s.sources.filter((h, u) => u !== f) })}>&times;</button></span>`)}
          <select class="radd" data-part="add-source" .value=${""}
            @change=${(c) => {
      const f = c.target, h = wh(t, f.value);
      f.value = "", h && ("device" in h || "rule" in h) && a({ sources: [...s.sources, h] });
    }}>
            <option value="">${d("rules.held.addSource")}</option>
            ${vh(t)}
          </select>
        </div>
        <label>${d("rules.held.state")}
          <select data-part="state" data-value=${s.state}
            @change=${(c) => a({ state: c.target.value })}>
            ${["on", "off", "any"].map((c) => g`<option value=${c}>${d(`rules.held.${c}`)}</option>`)}
          </select></label>
        <label>${d("rules.held.for")}
          <input class="num" data-part="duration" type="number" min="0" step="any" .value=${l}
            @input=${(c) => {
      var f;
      ((f = t.draft.units) == null ? void 0 : f[e]) === void 0 && t.onUnit(e, r), a({ seconds: Math.round(us(c.target.value) * ac[r]) });
    }} />
          <select data-part="unit" data-value=${r} @change=${(c) => t.onUnit(e, c.target.value)}>
            ${Gy.map((c) => g`<option value=${c}>${d(`rules.unit.${c}`)}</option>`)}
          </select></label>
      </div>`;
  }
  return $;
}
function ol(t, e, n, i, o) {
  const s = e.source, r = !("device" in s || "rule" in s), l = "light" in s ? "light" : "daylight" in s ? "daylight" : "sun" in s ? "sun" : "time" in s ? "time" : "held";
  return g`
    <div class="rline${Xy(t, s) ? " bad" : ""}" data-field=${n} tabindex="-1">
      <span class="grow">${r ? d(`rules.src.${l}`) : nl(t, e)}${"sun" in s ? g` <span class="muted">${e.not ? d("rules.sun.above") : tl(s)}</span>` : $}</span>
      ${o ?? $}
      ${"daylight" in s && !e.not ? $ : g`<label class="rnot"><input type="checkbox" data-part="not" .checked=${e.not === !0}
        @change=${(a) => {
    const c = a.target.checked, { not: f, ...h } = e;
    i(c ? { ...h, not: !0 } : h);
  }} /> ${d("rules.not")}</label>`}
      <button class="btn" data-action="remove-input" title=${d("rules.remove")} @click=${() => i(null)}>&times;</button>
      ${Jy(t, n, s, (a) => i({ ...e, source: a }))}
    </div>`;
}
const sl = (t, e) => (n) => {
  const i = n.target, o = i.value ? wh(t, i.value) : null;
  i.value = "", o && e(o);
};
function kh(t, e, n, i = d("rules.gate.hint")) {
  const o = t.draft.rule, s = (r) => {
    const { gate: l, ...a } = o;
    t.onChange(r ? { ...a, gate: r } : a);
  };
  return g`
      <div class="rgroup">
        <div class="rlabel">${e}</div>
        <p class="muted">${i}</p>
        ${o.gate ? ol(t, o.gate, n, s) : g`<select class="radd" data-action="set-gate" .value=${""} @change=${sl(t, (r) => s({ source: r }))}>
            ${il(t, d("rules.gate.set"))}
          </select>`}
      </div>`;
}
function xh(t) {
  const e = t.draft.rule;
  return g`
      <label class="rlabel" for="rule-name">${d("rules.name")}</label>
      <input id="rule-name" data-field="name" type="text" .value=${e.name} placeholder=${d("rules.namePlaceholder")}
        @input=${(n) => t.onChange({ ...e, name: n.target.value })} />`;
}
function e0(t) {
  const e = t.draft.rule;
  return g`
    <div class="rsettings">
      ${xh(t)}

      <label class="rlabel" for="rule-combine">${d("rules.combine")}</label>
      <select id="rule-combine" data-field="combine" data-value=${e.combine}
        @change=${(n) => t.onChange({ ...e, combine: n.target.value === "all" ? "all" : "any" })}>
        <option value="any">${d("rules.combine.any")}</option>
        <option value="all">${d("rules.combine.all")}</option>
      </select>

      <div class="rgroup">
        <div class="rlabel">${d("rules.inputs")}</div>
        ${e.inputs.length === 0 ? g`<p class="muted">${d("rules.noInputs")}</p>` : e.inputs.map((n, i) => ol(
    t,
    n,
    Ji({ input: i }),
    (o) => t.onChange({ ...e, inputs: o ? e.inputs.map((s, r) => r === i ? o : s) : e.inputs.filter((s, r) => r !== i) })
  ))}
        <select class="radd" data-action="add-input" .value=${""} @change=${sl(t, (n) => t.onChange({ ...e, inputs: [...e.inputs, { source: n }] }))}>
          ${il(t, d("rules.addInput"))}
        </select>
      </div>

      <div class="rgroup" data-field="delays" tabindex="-1">
        <div class="rlabel">${d("rules.delays")}</div>
        <div class="rline">
          <label class="grow">${d("rules.onDelay")}
            <input class="num" data-part="on-delay" type="number" min="0" max=${Gi} step="1" .value=${eo(e.onDelay)}
              @input=${(n) => t.onChange({ ...e, onDelay: cc(n.target.value) })} /></label>
          <label class="grow">${d("rules.offDelay")}
            <input class="num" data-part="off-delay" type="number" min="0" max=${Gi} step="1" .value=${eo(e.offDelay)}
              @input=${(n) => t.onChange({ ...e, offDelay: cc(n.target.value) })} /></label>
        </div>
      </div>

      ${kh(t, d("rules.gate"), Ji("gate-input"))}

      ${uc(t, "true")}
      ${uc(t, "false")}
    </div>`;
}
function t0(t) {
  const e = t.draft.rule, n = (i) => t.onFocus(Ji(i));
  return Mh({
    title: d(t.draft.isNew ? "rules.dialog.new" : "rules.dialog.edit"),
    rule: e,
    zones: t.zones,
    problems: t.problems,
    texts: t.problems.map((i) => ({ key: i, text: d(`rules.problem.${i}`) })),
    form: e0(t),
    diagram: Zy({
      rule: e,
      inputName: (i) => nl(t, i),
      actionName: (i) => {
        var o;
        return ((o = t.deviceById(i)) == null ? void 0 : o.name) ?? d("rules.missingDevice");
      },
      trace: t.trace,
      note: t.note,
      now: t.now,
      focused: t.draft.focused,
      onFocus: n
    }),
    onChange: t.onChange,
    onOk: t.onOk,
    onCancel: t.onCancel
  });
}
function Mh(t) {
  const e = t.rule, n = e.zoneId === null || t.zones.some((i) => i.id === e.zoneId);
  return g`
    <div class="backdrop rule-backdrop" @change=${(i) => i.stopPropagation()}>
      <div class="dialog rdlg" role="dialog" aria-modal="true" aria-label=${t.title}>
        <h3>${t.title}</h3>
        <div class="rcols">
          ${t.form}
          ${t.diagram}
        </div>
        ${t.texts.length > 0 ? g`<ul class="rproblems" role="alert">
          ${t.texts.map((i) => g`<li data-problem=${i.key}>${i.text}</li>`)}</ul>` : $}
        <div class="rfoot">
          <label class="rlabel" for="rule-zone">${d("rules.zone")}</label>
          <select id="rule-zone" data-field="zone" data-value=${e.zoneId ?? ""}
            @change=${(i) => t.onChange({ ...e, zoneId: i.target.value || null })}>
            <option value="">${d("rules.zone.none")}</option>
            ${n ? $ : g`<option value=${e.zoneId}>${d("rules.zone.removed")}</option>`}
            ${t.zones.map((i) => g`<option value=${i.id}>${i.name}</option>`)}
          </select>
          <label class="rnot"><input type="checkbox" data-field="enabled" .checked=${e.enabled !== !1}
            @change=${(i) => {
    const { enabled: o, ...s } = e;
    t.onChange(i.target.checked ? s : { ...s, enabled: !1 });
  }} /> ${d("rules.enabled")}</label>
          <span class="sp"></span>
          <button class="btn" data-action="rule-cancel" @click=${t.onCancel}>${d("action.cancel")}</button>
          <button class="btn primary" data-action="rule-ok" ?disabled=${t.problems.length > 0} @click=${t.onOk}>${d("action.ok")}</button>
        </div>
      </div>
    </div>`;
}
const Kt = It, rl = 20, Ht = Kt - 2 * F, Mn = (Ht - rl) / 2, Ys = (Kt - Mn * 2 - rl) / 2, hc = Ys + Mn + rl, ds = (Kt - Ht) / 2, hs = Kt / 2, fs = (t) => (Math.round(t * 10) / 10 || 0).toFixed(1), fc = (t) => Number.isFinite(t) ? String(+t.toFixed(4)) : "?", n0 = (t) => `${t > 0 ? "+" : ""}${t} %`, dn = (t, e) => tt({ ...e, focused: t.focused === e.field, onClick: () => t.onFocus(e.field) });
function pc(t, e, n) {
  if (!n) return [t, e];
  const i = [n.t !== null ? `${fs(n.t)} °C` : "", n.rh !== null ? `${fs(n.rh)} %` : ""].filter(Boolean).join(" ");
  return n.why ? i ? [t, n.why, i] : [t, n.why] : [t, i || "—", n.ah !== null ? `${fs(n.ah)} g/m³` : "—"];
}
function i0(t) {
  var N, V, Z;
  const e = t.rule, n = e.vent, i = t.trace, o = i == null ? void 0 : i.inputs[0], s = o == null ? void 0 : o.vent, r = t.deviceName(n.sensor), l = t.deviceName(n.than), a = ((N = e.onTrue[0]) == null ? void 0 : N.device) ?? "", c = pc(r, d("vent.sensor"), s == null ? void 0 : s.a), f = pc(l, d("vent.than"), s == null ? void 0 : s.b), h = J(Math.max(c.length, f.length)), u = d("vent.flow.vs").replace("{a}", r).replace("{b}", l), p = s ? `: ${s.pct === null ? ie(null) : n0(s.pct)}` : o ? `: ${o.detail}` : "", m = s ? `${uh(u, dh(Ht) - p.length)}${p}` : `${u}${p}`, v = d("vent.flow.margins").replace("{above}", fc(n.above)).replace("{below}", fc(n.below)), w = i == null ? void 0 : i.pending, b = w ? Math.max(0, Math.ceil((w.at - t.now) / 1e3)) : 0, y = d("vent.flow.runon").replace("{t}", Qn(e.offDelay)), k = [
    i ? `${d("rules.flow.result")}: ${ie(i.verdict)}` : d("rules.flow.result"),
    w ? `${y} (${d("vent.pending").replace("{to}", w.to ? "on" : "off").replace("{t}", we(b))})` : y
  ], M = i == null ? void 0 : i.last, x = [
    t.deviceName(a),
    `${((V = e.onTrue[0]) == null ? void 0 : V.do) ?? "?"} / ${((Z = e.onFalse[0]) == null ? void 0 : Z.do) ?? "?"}`,
    ...M ? [Yr(M)] : []
  ], S = M == null ? void 0 : M.error, C = J(x.length + (S ? 1 : 0)), A = F + h + W, T = A + J(2) + W, U = T + J(2) + W, I = U + C + F, E = (H) => _`<path class="fc-link" d=${`M${H + Mn / 2} ${F + h} V${A - W / 2} H${hs} V${A}`}></path>`, D = i && i.status !== "ok" ? i.status === "error" && i.reason ? `${d("rules.status.error")}: ${i.reason}` : d(`rules.status.${i.status}`) : null;
  return g`
    <div class="flow">
      <svg class="vt" style=${`max-width:${Kt}px`} viewBox=${`0 0 ${Kt} ${I}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label=${d("vent.flow.title")}>
        ${E(Ys)}${E(hc)}
        <path class="fc-link" d=${`M${hs} ${A + J(2)} V${T} M${hs} ${T + J(2)} V${U}`}></path>
        ${dn(t, { x: Ys, y: F, w: Mn, h, field: "vent-sensor", cls: s != null && s.a.why ? " nodata" : "", lines: c })}
        ${dn(t, { x: hc, y: F, w: Mn, h, field: "vent-than", cls: s != null && s.b.why ? " nodata" : "", lines: f })}
        ${dn(t, { x: ds, y: A, w: Ht, h: J(2), field: "vent-above", cls: o ? j(o.value) : "", lines: [m, v], tip: `${u}${p}
${v}` })}
        ${dn(t, { x: ds, y: T, w: Ht, h: J(2), field: "vent-runon", cls: i ? j(i.verdict) : "", lines: k })}
        ${dn(t, { x: ds, y: U, w: Ht, h: C, field: "vent-fan", cls: "", lines: x, err: S })}
      </svg>
      ${D ? g`<p class="fc-warn" data-note="status">${D}</p>` : $}
      ${t.note ? g`<p class="fc-note">${t.note}</p>` : $}
    </div>`;
}
function Dt(t) {
  const e = t.rule, n = e.zoneId === null || t.zones.some((i) => i.id === e.zoneId);
  return g`
    <div class="backdrop rule-backdrop" @change=${(i) => i.stopPropagation()}>
      <div class="dialog rdlg pdlg" role="dialog" aria-modal="true" aria-label=${t.title}>
        <h3>${t.title}</h3>
        <div class="rcols">
          <div class="rsettings">
            <p class="muted">${t.hint}</p>
            <label class="rlabel" for=${`${t.prefix}-name`}>${d("rules.name")}</label>
            <input id=${`${t.prefix}-name`} data-field="name" type="text" .value=${e.name} placeholder=${d("rules.namePlaceholder")}
              @input=${(i) => t.onChange({ ...e, name: i.target.value })} />
            ${t.form}
          </div>
          ${t.diagram}
        </div>
        ${t.texts.length > 0 ? g`<ul class="rproblems" role="alert">
          ${t.texts.map((i) => g`<li data-problem=${i.key}>${i.text}</li>`)}</ul>` : $}
        <div class="rfoot">
          <label class="rlabel" for=${`${t.prefix}-zone`}>${d("rules.zone")}</label>
          <select id=${`${t.prefix}-zone`} data-field="zone" data-value=${e.zoneId ?? ""}
            @change=${(i) => t.onChange({ ...e, zoneId: i.target.value || null })}>
            <option value="">${d("rules.zone.none")}</option>
            ${n ? $ : g`<option value=${e.zoneId}>${d("rules.zone.removed")}</option>`}
            ${t.zones.map((i) => g`<option value=${i.id}>${i.name}</option>`)}
          </select>
          <label class="rnot"><input type="checkbox" data-field="enabled" .checked=${e.enabled !== !1}
            @change=${(i) => {
    const { enabled: o, ...s } = e;
    t.onChange(i.target.checked ? s : { ...s, enabled: !1 });
  }} /> ${d("rules.enabled")}</label>
          <span class="sp"></span>
          <button class="btn" data-action="rule-cancel" @click=${t.onCancel}>${d("action.cancel")}</button>
          <button class="btn primary" data-action="rule-ok" ?disabled=${t.problems.length > 0} @click=${t.onOk}>${d("action.ok")}</button>
        </div>
      </div>
    </div>`;
}
const ps = (t) => t.trim() === "" ? NaN : Number(t), ms = (t) => Number.isFinite(t) ? String(+t.toFixed(4)) : "";
function gs(t, e, n, i, o) {
  var r;
  const s = n === "" || i.some((l) => l.id === n);
  return g`
    <select data-field=${e} data-value=${n} @change=${(l) => o(l.target.value)}>
      <option value="">${d("vent.pick")}</option>
      ${s ? $ : g`<option value=${n}>${((r = t.deviceById(n)) == null ? void 0 : r.name) ?? d("rules.missingDevice")}</option>`}
      ${i.map((l) => g`<option value=${l.id}>${l.name}</option>`)}
    </select>`;
}
function o0(t) {
  var r, l, a;
  const e = t.draft.rule, n = e.vent, i = [];
  n.sensor || i.push({ key: "pick-sensor", text: d("vent.problem.sensor") }), n.than || i.push({ key: "pick-than", text: d("vent.problem.than") }), (r = e.onTrue[0]) != null && r.device || i.push({ key: "pick-fan", text: d("vent.problem.fan") });
  const o = [...i], s = [n.sensor, n.than, (l = e.onTrue[0]) == null ? void 0 : l.device, (a = e.onFalse[0]) == null ? void 0 : a.device].filter((c) => !!c);
  for (const c of t.problems)
    c === "device-missing" && !s.some((f) => !t.deviceById(f)) && !(n.sensor && !t.climateSensors.some((f) => f.id === n.sensor)) && !(n.than && !t.climateSensors.some((f) => f.id === n.than)) || c === "vent" && i.length > 0 || o.push({ key: c, text: d(c === "delay" ? "vent.problem.runon" : `rules.problem.${c}`) });
  return o;
}
function s0(t) {
  var s;
  const e = t.draft.rule, n = e.vent, i = (r) => t.onChange({ ...e, vent: { ...n, ...r } }), o = ((s = e.onTrue[0]) == null ? void 0 : s.device) ?? "";
  return Dt({
    prefix: "vent",
    title: d("vent.title"),
    hint: d("vent.hint"),
    rule: e,
    zones: t.zones,
    problems: t.problems,
    texts: o0(t),
    onChange: t.onChange,
    onOk: t.onOk,
    onCancel: t.onCancel,
    form: g`
      <label class="rlabel">${d("vent.sensor")}</label>
      ${gs(t, "vent-sensor", n.sensor, t.climateSensors, (r) => i({ sensor: r }))}

      <label class="rlabel">${d("vent.than")}</label>
      ${gs(t, "vent-than", n.than, t.climateSensors, (r) => i({ than: r }))}

      <label class="rlabel">${d("vent.fan")}</label>
      ${gs(t, "vent-fan", o, t.fans, (r) => t.onChange({
      ...e,
      onTrue: r ? [{ device: r, do: "on" }] : [],
      onFalse: r ? [{ device: r, do: "off" }] : []
    }))}

      <div class="vnums">
        <label>${d("vent.above")}
          <input class="num" data-field="vent-above" type="number" min="0" step="any" .value=${K(ms(n.above))}
            @input=${(r) => i({ above: ps(r.target.value) })} /></label>
        <label>${d("vent.below")}
          <input class="num" data-field="vent-below" type="number" min="0" step="any" .value=${K(ms(n.below))}
            @input=${(r) => i({ below: ps(r.target.value) })} /></label>
        <label>${d("vent.runon")}
          <input class="num" data-field="vent-runon" type="number" min="0" max="60" step="1" .value=${K(ms(e.offDelay / 60))}
            @input=${(r) => t.onChange({ ...e, offDelay: Math.round(ps(r.target.value)) * 60 })} /></label>
      </div>`,
    diagram: i0({
      rule: e,
      deviceName: (r) => {
        var l;
        return r === "" ? d("vent.pick") : ((l = t.deviceById(r)) == null ? void 0 : l.name) ?? d("rules.missingDevice");
      },
      trace: t.trace,
      note: t.note,
      now: t.now,
      focused: t.draft.focused,
      onFocus: t.onFocus
    })
  });
}
const r0 = { "boiler-relay": "boiler-device", "boiler-power": "boiler-device" }, to = It, l0 = to - 2 * F, a0 = F, c0 = to / 2, mc = (t) => t === null ? ie(null) : `${Math.round(t)} W`, pi = (t) => Number.isFinite(t) ? String(+t.toFixed(4)) : "?";
function u0(t, e) {
  const n = t.until !== void 0 ? we(Math.max(0, Math.ceil((t.until - e) / 1e3))) : null;
  switch (t.phase) {
    case "heating":
      return n ? d("boiler.phase.heatingCheck").replace("{t}", n) : d("boiler.phase.heating");
    case "waiting":
      return d("boiler.phase.waiting").replace("{t}", n ?? we(0));
    case "blackout":
    case "limit":
    case "done":
      return d(`boiler.phase.${t.phase}`);
    default:
      return null;
  }
}
function d0(t) {
  return t.phase === "heating" ? j(!0) : t.phase !== null ? j(!1) : j(t.relay === null ? null : t.relay === "on");
}
function h0(t) {
  const n = t.rule.boiler, i = n.grid, o = t.trace, s = o == null ? void 0 : o.boiler, r = t.deviceName(n.device), l = [];
  let a = F;
  const c = (w, b, y, k) => {
    const M = J(y.length + (k ? 1 : 0));
    l.push({ y: a, h: M, field: w, cls: b, lines: y, err: k }), a += M + W;
  };
  if (i) {
    const w = (s == null ? void 0 : s.settling) !== void 0 && s.settling > t.now ? [d("boiler.flow.settling").replace("{left}", we(Math.ceil((s.settling - t.now) / 1e3)))] : [];
    c("boiler-grid", s && s.grid === null ? j(null) : "", [t.gridName(i.block), s ? mc(s.grid) : d("boiler.flow.gridPower"), ...w]);
    const b = d("boiler.flow.formula").replace("{nominal}", pi(i.nominal)), y = s && s.headroom !== null ? s.headroom > i.limit : null, k = !!s && (w.length > 0 || s.boilerW === null && s.relay !== "off" && s.grid !== null && s.grid <= i.limit && s.grid + i.nominal > i.limit);
    c("boiler-limit", s ? k ? "" : j(y === null ? null : !y) : "", [
      s ? `${d("boiler.flow.headroom")}: ${k ? d("boiler.flow.notJudged") : y === null ? ie(null) : d(y ? "boiler.flow.over" : "boiler.flow.ok")}` : d("boiler.flow.headroom"),
      s && s.headroom !== null ? `${b} = ${Math.round(s.headroom)} / ${pi(i.limit)} W` : `${b} ≤ ${pi(i.limit)} W`
    ]);
  }
  c("boiler-button", s ? j(s.mode === "auto") : "", [
    s ? `${d("boiler.flow.mode")}: ${d(`boiler.mode.${s.mode}`)}` : d("boiler.flow.mode"),
    d("boiler.flow.button").replace("{name}", t.deviceName(n.button))
  ]);
  const f = s ? u0(s, t.now) : null, h = o == null ? void 0 : o.last;
  c("boiler-relay", s ? d0(s) : "", [
    s ? `${d("boiler.flow.relay")}: ${s.relay ?? ie(null)}` : d("boiler.flow.relay"),
    r,
    ...f ? [f] : [],
    ...h ? [Yr(h)] : []
  ], h == null ? void 0 : h.error);
  const u = d("boiler.flow.done");
  c(i ? "boiler-nominal" : "boiler-power", s ? j(s.boilerW === null ? null : s.boilerW > 1) : "", [
    s ? `${d("boiler.flow.power")}: ${mc(s.boilerW)}` : d("boiler.flow.power"),
    i ? `${d("boiler.flow.nominal").replace("{w}", pi(i.nominal))}, ${u}` : u
  ]);
  const p = a - W + F, m = l.slice(1).map((w) => `M${c0} ${w.y - W} V${w.y}`).join(" "), v = o && o.status !== "ok" ? o.status === "error" && o.reason ? `${d("rules.status.error")}: ${o.reason}` : d(`rules.status.${o.status}`) : null;
  return g`
    <div class="flow">
      <svg class="vt" style=${`max-width:${to}px`} viewBox=${`0 0 ${to} ${p}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label=${d("boiler.flow.title")}>
        <path class="fc-link" d=${m}></path>
        ${l.map((w) => tt({ x: a0, w: l0, ...w, focused: t.focused === w.field, onClick: () => t.onFocus(w.field) }))}
      </svg>
      ${v ? g`<p class="fc-warn" data-note="status">${v}</p>` : $}
      ${t.note ? g`<p class="fc-note">${t.note}</p>` : $}
    </div>`;
}
const gc = (t) => t.trim() === "" ? NaN : Number(t), bc = (t) => Number.isFinite(t) ? String(+t.toFixed(4)) : "";
function bs(t, e, n, i, o) {
  const s = e === "" || n.some((r) => r.id === e);
  return g`
    <select data-field=${t} data-value=${e} @change=${(r) => o(r.target.value)}>
      <option value="">${d("vent.pick")}</option>
      ${s ? $ : g`<option value=${e}>${i}</option>`}
      ${n.map((r) => g`<option value=${r.id}>${r.name}</option>`)}
    </select>`;
}
function f0(t) {
  var s;
  const e = t.draft.rule.boiler, n = [];
  e.device || n.push({ key: "pick-device", text: d("boiler.problem.device") }), e.button || n.push({ key: "pick-button", text: d("boiler.problem.button") }), e.grid && !e.grid.block && n.push({ key: "pick-grid", text: d("boiler.problem.grid") });
  const i = [...n], o = e.device && !t.boilers.some((r) => r.id === e.device) || e.button && !t.buttons.some((r) => r.id === e.button) || ((s = e.grid) == null ? void 0 : s.block) && !t.grids.some((r) => r.id === e.grid.block);
  for (const r of t.problems)
    r === "device-missing" && !o || r === "boiler" && n.length > 0 || i.push({ key: r, text: d(`rules.problem.${r}`) });
  return i;
}
function p0(t) {
  const e = t.draft.rule, n = e.boiler, i = n.grid, o = (c) => t.onChange({ ...e, boiler: c }), s = (c) => i && o({ ...n, grid: { ...i, ...c } }), r = (c) => {
    const { grid: f, ...h } = n;
    o(c ? { ...h, grid: { block: t.grids.length === 1 ? t.grids[0].id : "", limit: Yd, nominal: Qd } } : h);
  }, l = (c) => {
    var f;
    return ((f = t.deviceById(c)) == null ? void 0 : f.name) ?? d("rules.missingDevice");
  }, a = (c) => {
    var f;
    return c === "" ? d("vent.pick") : ((f = t.deviceById(c)) == null ? void 0 : f.name) ?? d("rules.missingDevice");
  };
  return Dt({
    prefix: "boiler",
    title: d("boiler.title"),
    hint: d("boiler.hint"),
    rule: e,
    zones: t.zones,
    problems: t.problems,
    texts: f0(t),
    onChange: t.onChange,
    onOk: t.onOk,
    onCancel: t.onCancel,
    form: g`
      <label class="rlabel">${d("boiler.device")}</label>
      ${bs("boiler-device", n.device, t.boilers, l(n.device), (c) => o({ ...n, device: c }))}

      <label class="rlabel">${d("boiler.button")}</label>
      ${bs("boiler-button", n.button, t.buttons, l(n.button), (c) => o({ ...n, button: c }))}

      <label class="rnot rcheck"><input type="checkbox" data-field="boiler-limit-on" .checked=${!!i}
        @change=${(c) => r(c.target.checked)} /> ${d("boiler.limitOn")}</label>
      ${i ? g`
        <label class="rlabel">${d("boiler.grid")}</label>
        ${bs("boiler-grid", i.block, t.grids, d("boiler.missingGrid"), (c) => s({ block: c }))}
        <div class="vnums">
          <label>${d("boiler.limit")}
            <input class="num" data-field="boiler-limit" type="number" min="1" step="any" .value=${K(bc(i.limit))}
              @input=${(c) => s({ limit: gc(c.target.value) })} /></label>
          <label>${d("boiler.nominal")}
            <input class="num" data-field="boiler-nominal" type="number" min="1" step="any" .value=${K(bc(i.nominal))}
              @input=${(c) => s({ nominal: gc(c.target.value) })} /></label>
        </div>` : $}`,
    diagram: h0({
      rule: e,
      deviceName: a,
      gridName: (c) => {
        var f;
        return c === "" ? d("vent.pick") : ((f = t.grids.find((h) => h.id === c)) == null ? void 0 : f.name) ?? d("boiler.missingGrid");
      },
      trace: t.trace,
      note: t.note,
      now: t.now,
      focused: t.draft.focused,
      onFocus: t.onFocus
    })
  });
}
const no = It, rt = 2, _h = 20, _n = 24, wc = 220, An = (no - 2 * F - (rt - 1) * _h) / rt, Sn = no / 2;
function m0(t) {
  return t.startsWith("leak-valve") ? "leak-valves" : "leak-sensors";
}
const g0 = (t, e) => t === 1 ? Sn - An / 2 : F + e % rt * (An + _h);
function vc(t, e, n, i) {
  const o = J(Math.max(...e.map((f) => f.lines.length + (f.err ? 1 : 0)))), s = Math.ceil(e.length / rt), r = (f) => t + f * (o + _n), l = e.map((f, h) => ({ ...f, x: g0(e.length, h), y: r(Math.floor(h / rt)), w: An, h: o })), a = (f) => n ? r(f) + o + (f === s - 1 ? W : _n) / 2 : r(f) - (f === 0 ? W : _n) / 2, c = [];
  for (let f = 0; f < s; f++) {
    const h = l.slice(f * rt, (f + 1) * rt);
    for (const p of h) c.push(`M${p.x + An / 2} ${n ? p.y + o : p.y} V${a(f)}`);
    const u = [Sn, ...h.map((p) => p.x + An / 2)];
    Math.max(...u) > Math.min(...u) && c.push(`M${Math.min(...u)} ${a(f)} H${Math.max(...u)}`);
  }
  return c.push(n ? `M${Sn} ${a(0)} V${i}` : `M${Sn} ${i} V${a(s - 1)}`), { blocks: l, bottom: r(s - 1) + o, links: c.join(" ") };
}
function b0(t) {
  const e = t.rule.leak, n = t.trace, i = n == null ? void 0 : n.last, o = e.sensors.length === 0 ? [{ field: "leak-sensors", cls: "", lines: [d("leak.flow.addSensor")] }] : e.sensors.map((y, k) => {
    const M = n == null ? void 0 : n.inputs[k];
    return { field: `leak-sensor:${y}`, cls: M ? j(M.value) : "", lines: [t.deviceName(y), M ? M.detail : d("device.leak_sensor")] };
  }), s = (y) => {
    var k, M;
    return ((M = (k = n == null ? void 0 : n.leak) == null ? void 0 : k.valves.find((x) => x.id === y)) == null ? void 0 : M.name) ?? t.deviceName(y);
  }, r = i ? e.valves.find((y) => s(y) === i.target) : void 0, l = e.valves.length === 0 ? [{ field: "leak-valves", cls: "", lines: [d("leak.flow.addValve")] }] : e.valves.map((y) => {
    var A;
    const k = (A = n == null ? void 0 : n.leak) == null ? void 0 : A.valves.find((T) => T.id === y), M = t.deviceName(y), x = (k == null ? void 0 : k.state) ?? null, S = y === r ? i : void 0, C = S ? (S.reason === "re-closed: leak" ? d("leak.flow.reclosed") : d("vent.flow.last").replace("{did}", d(`rules.did.${S.action}`))).replace("{at}", $e(S.at)) : null;
    return {
      field: `leak-valve:${y}`,
      cls: n ? x === "closed" ? j(!0) : x === "open" ? "" : j(null) : "",
      lines: [M, n ? x === null ? ie(null) : d(`leak.state.${x}`) : d("leak.flow.close"), ...C ? [C] : []],
      err: S == null ? void 0 : S.error
    };
  }), a = J(2), c = J(Math.max(...o.map((y) => y.lines.length))), f = F + Math.ceil(o.length / rt) * (c + _n) - _n + W, h = vc(F, o, !0, f), u = vc(f + a + W, l, !1, f + a), p = {
    x: Sn - wc / 2,
    y: f,
    w: wc,
    h: a,
    field: "leak",
    cls: n ? j(n.verdict) : "",
    lines: [n ? `${d("leak.flow.leak")}: ${n.verdict === null ? ie(null) : d(n.verdict ? "leak.yes" : "leak.no")}` : d("leak.flow.leak"), d("leak.flow.any")]
  }, m = u.bottom + F, v = `${h.links} ${u.links}`, w = (y) => tt({ ...y, focused: t.focused === y.field, onClick: () => t.onFocus(y.field) }), b = n && n.status !== "ok" ? n.status === "error" && n.reason ? `${d("rules.status.error")}: ${n.reason}` : d(`rules.status.${n.status}`) : null;
  return g`
    <div class="flow">
      <svg class="vt" style=${`max-width:${no}px`} viewBox=${`0 0 ${no} ${m}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label=${d("leak.flow.title")}>
        ${_`<path class="fc-link" d=${v}></path>`}
        ${h.blocks.map(w)}${w(p)}${u.blocks.map(w)}
      </svg>
      ${b ? g`<p class="fc-warn" data-note="status">${b}</p>` : $}
      ${t.note ? g`<p class="fc-note">${t.note}</p>` : $}
    </div>`;
}
function io(t, e, n, i, o, s, r) {
  const l = (c) => {
    var f;
    return ((f = t.deviceById(c)) == null ? void 0 : f.name) ?? d("rules.missingDevice");
  }, a = t.draft.focused;
  return g`
    <div class="rsources" data-group=${e}>
      ${i.map((c) => g`
        <span class="rchip${o.some((f) => f.id === c) ? "" : " bad"}${a === `${n}:${c}` ? " hl" : ""}"
          data-id=${c}>${l(c)}
          <button class="btn" data-action="remove" title=${d("leak.remove")}
            @click=${() => r(i.filter((f) => f !== c))}>&times;</button></span>`)}
      <select class="radd" data-field=${e} .value=${""}
        @change=${(c) => {
    const f = c.target, h = f.value;
    f.value = "", h && r([...i, h]);
  }}>
        <option value="">${s}</option>
        ${o.filter((c) => !i.includes(c.id)).map((c) => g`<option value=${c.id}>${c.name}</option>`)}
      </select>
    </div>`;
}
function w0(t) {
  const e = t.draft.rule.leak, n = [];
  e.sensors.length === 0 && n.push({ key: "pick-sensors", text: d("leak.problem.sensors") }), e.valves.length === 0 && n.push({ key: "pick-valves", text: d("leak.problem.valves") });
  const i = [...n];
  for (const o of t.problems)
    o === "leak" && n.length > 0 || i.push({ key: o, text: d(`rules.problem.${o}`) });
  return i;
}
function v0(t) {
  const e = t.draft.rule, n = e.leak;
  return Dt({
    prefix: "leak",
    title: d("leak.title"),
    hint: d("leak.hint"),
    rule: e,
    zones: t.zones,
    problems: t.problems,
    texts: w0(t),
    onChange: t.onChange,
    onOk: t.onOk,
    onCancel: t.onCancel,
    form: g`
      <label class="rlabel">${d("leak.sensors")}</label>
      ${io(t, "leak-sensors", "leak-sensor", n.sensors, t.sensors, d("leak.addSensor"), (i) => t.onChange({ ...e, leak: { ...n, sensors: i } }))}
      <label class="rlabel">${d("leak.valves")}</label>
      ${io(t, "leak-valves", "leak-valve", n.valves, t.valves, d("leak.addValve"), (i) => t.onChange({ ...e, leak: { ...n, valves: i } }))}`,
    diagram: b0({
      rule: e,
      deviceName: (i) => {
        var o;
        return ((o = t.deviceById(i)) == null ? void 0 : o.name) ?? d("rules.missingDevice");
      },
      trace: t.trace,
      note: t.note,
      now: t.now,
      focused: t.draft.focused,
      onFocus: t.onFocus
    })
  });
}
const oo = It, $0 = oo - 2 * F, y0 = oo / 2;
function k0(t) {
  const e = $e(t.at);
  return Yn(t) ? d("timed.flow.kept").replace("{reason}", t.reason).replace("{at}", e) : t.sent === !1 ? (t.reason === ih ? d("timed.flow.elsewhere") : d("timed.flow.already").replace("{reason}", t.reason)).replace("{s}", t.action).replace("{at}", e) : d("timed.flow.last").replace("{did}", d(`rules.did.${t.action}`)).replace("{at}", e).replace("{reason}", t.reason);
}
function x0(t) {
  const e = t.rule.timed, n = t.trace, i = n == null ? void 0 : n.timed, o = [];
  let s = F;
  const r = (p, m, v, w) => {
    const b = J(v.length + (w ? 1 : 0));
    o.push({ y: s, h: b, field: p, cls: m, lines: v, err: w }), s += b + W;
  };
  r("timed-button", "", [t.deviceName(e.button), t.events ?? d("timed.flow.events")]);
  const l = d(e.invert ? "timed.flow.forInvert" : "timed.flow.for").replace("{d}", Qn(e.minutes * 60)), a = i ? i.running ? i.until !== void 0 ? d("timed.flow.running").replace("{t}", we(Math.max(0, Math.ceil((i.until - t.now) / 1e3)))) : d("timed.flow.runningNow") : d("timed.flow.idle") : d("timed.flow.run");
  r("timed-minutes", i ? j(i.running) : n ? j(n.verdict) : "", [a, l]);
  const c = n == null ? void 0 : n.last;
  r("timed-device", i ? j(i.device === null ? null : i.device === "on") : "", [
    t.deviceName(e.device),
    i ? d("timed.flow.state").replace("{s}", i.device ?? ie(null)) : d(e.invert ? "timed.flow.cmdInvert" : "timed.flow.cmd"),
    ...c ? [k0(c)] : []
  ], c == null ? void 0 : c.error);
  const f = s - W + F, h = o.slice(1).map((p) => `M${y0} ${p.y - W} V${p.y}`).join(" "), u = n && n.status !== "ok" ? n.status === "error" && n.reason ? `${d("rules.status.error")}: ${n.reason}` : d(`rules.status.${n.status}`) : null;
  return g`
    <div class="flow">
      <svg class="vt" style=${`max-width:${oo}px`} viewBox=${`0 0 ${oo} ${f}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label=${d("timed.flow.title")}>
        <path class="fc-link" d=${h}></path>
        ${o.map((p) => tt({ x: F, w: $0, ...p, focused: t.focused === p.field, onClick: () => t.onFocus(p.field) }))}
      </svg>
      ${u ? g`<p class="fc-warn" data-note="status">${u}</p>` : $}
      ${t.note ? g`<p class="fc-note">${t.note}</p>` : $}
    </div>`;
}
const $c = (t) => t.slot === 0 ? t.event : `${t.slot} ${t.event}`;
function M0(t) {
  const e = t == null ? void 0 : t.props;
  return (e == null ? void 0 : e.kind) === "wall_switch" ? d("timed.events.wall") : (e == null ? void 0 : e.kind) !== "smart_button" ? null : `${d("timed.events.start").replace("{e}", $c(e.on))}, ${e.separateOff ? d("timed.events.stop").replace("{e}", $c(e.off)) : d("timed.events.noStop")}`;
}
const _0 = (t) => t.trim() === "" ? NaN : Number(t);
function yc(t, e, n, i) {
  const o = e === "" || n.some((s) => s.id === e);
  return g`
    <select data-field=${t} data-value=${e} @change=${(s) => i(s.target.value)}>
      <option value="">${d("vent.pick")}</option>
      ${o ? $ : g`<option value=${e}>${d("rules.missingDevice")}</option>`}
      ${n.map((s) => g`<option value=${s.id}>${s.name}</option>`)}
    </select>`;
}
function A0(t) {
  const e = t.draft.rule.timed, n = [];
  e.button || n.push({ key: "pick-button", text: d("timed.problem.button") }), e.device || n.push({ key: "pick-device", text: d("timed.problem.device") });
  const i = [...n], o = e.button && !t.buttons.some((r) => r.id === e.button) || e.device && !t.devices.some((r) => r.id === e.device), s = Number.isInteger(e.minutes) && e.minutes >= 1 && e.minutes <= 1440;
  for (const r of t.problems)
    r === "device-missing" && !o || r === "timed" && n.length > 0 && s || i.push({ key: r, text: d(`rules.problem.${r}`) });
  return i;
}
function S0(t) {
  const e = t.draft.rule, n = e.timed, i = (r) => t.onChange({ ...e, timed: r }), o = M0(t.deviceById(n.button)), s = (r) => {
    var l;
    return r === "" ? d("vent.pick") : ((l = t.deviceById(r)) == null ? void 0 : l.name) ?? d("rules.missingDevice");
  };
  return Dt({
    prefix: "timed",
    title: d("timed.title"),
    hint: d("timed.hint"),
    rule: e,
    zones: t.zones,
    problems: t.problems,
    texts: A0(t),
    onChange: t.onChange,
    onOk: t.onOk,
    onCancel: t.onCancel,
    form: g`
      <label class="rlabel">${d("timed.button")}</label>
      ${yc("timed-button", n.button, t.buttons, (r) => i({ ...n, button: r }))}
      ${o ? g`<p class="muted" data-note="events">${o}</p>` : $}

      <label class="rlabel">${d("timed.device")}</label>
      ${yc("timed-device", n.device, t.devices, (r) => i({ ...n, device: r }))}

      <div class="vnums">
        <label>${d("timed.minutes")}
          <input class="num" data-field="timed-minutes" type="number" min="1" max="1440" step="1"
            .value=${K(Number.isFinite(n.minutes) ? String(n.minutes) : "")}
            @input=${(r) => i({ ...n, minutes: _0(r.target.value) })} /></label>
      </div>
      <label class="rnot rcheck"><input type="checkbox" data-field="timed-invert" .checked=${n.invert === !0}
        @change=${(r) => {
      const { invert: l, ...a } = n;
      i(r.target.checked ? { ...a, invert: !0 } : a);
    }} /> ${d("timed.invert")}</label>`,
    diagram: x0({
      rule: e,
      deviceName: s,
      events: o,
      trace: t.trace,
      note: t.note,
      now: t.now,
      focused: t.draft.focused,
      onFocus: t.onFocus
    })
  });
}
const L0 = { "outside-wants": "outside-sensor" }, so = It, fn = so - 2 * F, ws = so / 2, Li = 16, C0 = { 1: [fn], 2: [(fn - Li) / 2, (fn - Li) / 2], 3: [176, 116, fn - 176 - 116 - 2 * Li] }, Qs = (t, e) => t !== void 0 ? we(Math.max(0, Math.ceil((t - e) / 1e3))) : null;
function I0(t, e, n) {
  const i = /^(.*?) \((.+) in [\d:]+\)$/.exec(t.detail), o = i ? i[1] : t.detail, s = t.daylight === null && o === d("daylight.noData") ? [] : [o];
  return i && s.push(`${i[2]} in ${Qs(t.until, n) ?? we(0)}`), t.daylight === null && e && s.push(d("outside.flow.countsNight")), s;
}
function ll(t) {
  const e = $e(t.at);
  return Yn(t) ? d("timed.flow.kept").replace("{reason}", t.reason).replace("{at}", e) : sh(t) ? d("outside.flow.elsewhere").replace("{s}", t.action).replace("{at}", e).replace("{why}", t.reason.replace(/^switched elsewhere:?\s*/, "")) : t.sent === !1 ? d("timed.flow.already").replace("{reason}", t.reason).replace("{s}", t.action).replace("{at}", e) : d("timed.flow.last").replace("{did}", d(`rules.did.${t.action}`)).replace("{at}", e).replace("{reason}", t.reason.split(":")[0]);
}
function D0(t) {
  const e = t.rule.outside, n = t.trace, i = n == null ? void 0 : n.outside, o = e.window, s = [{
    field: "outside-sensor",
    cls: i ? j(i.daylight === null ? null : i.daylight === "night") : "",
    lines: i ? [`${d("outside.flow.daylight")}: ${d(`daylight.${i.daylight ?? "noData"}`)}`, t.deviceName(e.sensor), ...I0(i, e.noDataNight === !0, t.now)] : [d("outside.flow.daylight"), t.deviceName(e.sensor), d(e.noDataNight ? "outside.flow.nightOrNoData" : "daylight.night")]
  }];
  if (e.afterSunset && s.push({
    field: "outside-sunset",
    cls: i ? j(i.sun === null ? null : i.sun === "below") : "",
    lines: [i ? `${d("outside.flow.sun")}: ${i.sun === null ? ie(null) : d(`outside.sun.${i.sun}`)}` : d("outside.flow.sun"), d("outside.flow.afterSunset")]
  }), o) {
    const A = `${o.from}-${o.to}`, T = i && i.window !== null ? Qs(i.windowUntil, t.now) : null;
    s.push({
      field: "outside-window",
      cls: i ? j(i.window) : "",
      lines: i ? [
        i.window === null ? `${d("outside.flow.window")}: ${ie(null)}` : d(i.window ? "outside.flow.inWindow" : "outside.flow.outWindow"),
        A,
        ...T ? [d(i.window ? "outside.flow.endsIn" : "outside.flow.startsIn").replace("{t}", T)] : []
      ] : [d("outside.flow.window"), A]
    });
  }
  const r = [], l = C0[s.length], a = J(Math.max(...s.map((A) => A.lines.length)));
  let c = F;
  for (const [A, T] of s.entries())
    r.push({ ...T, x: c, y: F, w: l[A], h: a }), c += l[A] + Li;
  let f = F + a + W;
  const h = (A) => {
    const T = J(A.lines.length + (A.err ? 1 : 0));
    r.push({ ...A, x: F, y: f, w: fn, h: T }), f += T + W;
  }, u = d("outside.flow.rule").replace("{sun}", e.afterSunset ? d("outside.flow.ruleSun") : "").replace("{window}", o ? d("outside.flow.ruleWindow") : "");
  h({
    field: "outside-wants",
    cls: n ? j(n.verdict) : "",
    lines: [n ? `${d("outside.flow.wants")}: ${n.verdict === null ? ie(null) : n.verdict ? "on" : "off"}` : d("outside.flow.wants"), u]
  });
  const p = (i == null ? void 0 : i.pausedUntil) !== void 0 && e.pause > 0 ? Qs(i.pausedUntil, t.now) : null;
  h(e.pause === 0 ? { field: "outside-pause", cls: i ? j(!0) : "", lines: [d("outside.flow.never"), d("outside.flow.ignored")] } : {
    field: "outside-pause",
    cls: i ? j(p === null) : "",
    lines: [
      i ? p !== null ? d("outside.flow.paused").replace("{t}", p) : d("outside.flow.noPause") : d("outside.flow.pause"),
      d("outside.flow.after").replace("{d}", Qn(e.pause * 60))
    ]
  });
  const m = n == null ? void 0 : n.last, v = [
    t.deviceName(e.light),
    i ? d("timed.flow.state").replace("{s}", i.light ?? ie(null)) : d("outside.flow.onOff"),
    ...m ? [ll(m)] : []
  ];
  h({
    field: "outside-light",
    cls: i ? j(i.light === null ? null : i.light === "on") : "",
    lines: v,
    err: m == null ? void 0 : m.error,
    tip: m ? [...v, ...m.error ? [m.error] : [], m.reason].join(`
`) : void 0
  });
  const w = f - W + F, b = r.find((A) => A.field === "outside-wants"), y = F + a + W / 2, k = r.slice(0, s.length), M = [ws, ...k.map((A) => A.x + A.w / 2)], x = [
    ...k.map((A) => `M${A.x + A.w / 2} ${F + a} V${y}`),
    ...Math.max(...M) > Math.min(...M) ? [`M${Math.min(...M)} ${y} H${Math.max(...M)}`] : [],
    `M${ws} ${y} V${b.y}`,
    ...r.slice(s.length + 1).map((A) => `M${ws} ${A.y - W} V${A.y}`)
  ].join(" "), S = (A) => tt({ ...A, focused: t.focused === A.field, onClick: () => t.onFocus(A.field) }), C = n && n.status !== "ok" ? n.status === "error" && n.reason ? `${d("rules.status.error")}: ${n.reason}` : d(`rules.status.${n.status}`) : null;
  return g`
    <div class="flow">
      <svg class="vt" style=${`max-width:${so}px`} viewBox=${`0 0 ${so} ${w}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label=${d("outside.flow.title")}>
        ${_`<path class="fc-link" d=${x}></path>`}
        ${r.map(S)}
      </svg>
      ${C ? g`<p class="fc-warn" data-note="status">${C}</p>` : $}
      ${t.note ? g`<p class="fc-note">${t.note}</p>` : $}
    </div>`;
}
const E0 = { from: "17:00", to: "01:00" }, al = (t) => t.trim() === "" ? NaN : Number(t);
function jn(t, e, n, i) {
  const o = e === "" || n.some((s) => s.id === e);
  return g`
    <select data-field=${t} data-value=${e} @change=${(s) => i(s.target.value)}>
      <option value="">${d("vent.pick")}</option>
      ${o ? $ : g`<option value=${e}>${d("rules.missingDevice")}</option>`}
      ${n.map((s) => g`<option value=${s.id}>${s.name}</option>`)}
    </select>`;
}
function kc(t, e, n, i, o) {
  return g`
    <label class="rnot rcheck"><input type="checkbox" data-field=${t} .checked=${n[e] === !0}
      @change=${(s) => {
    const { [e]: r, ...l } = n;
    o(s.target.checked ? { ...l, [e]: !0 } : l);
  }} /> ${i}</label>`;
}
function O0(t) {
  const e = t.draft.rule.outside, n = [];
  e.light || n.push({ key: "pick-light", text: d("outside.problem.light") }), e.sensor || n.push({ key: "pick-sensor", text: d("outside.problem.sensor") });
  const i = [...n], o = e.light && !t.lights.some((l) => l.id === e.light) || e.sensor && !t.sensors.some((l) => l.id === e.sensor), s = Number.isInteger(e.pause) && e.pause >= 0 && e.pause <= 1440, r = !e.window || e.window.from !== "" && e.window.to !== "" && e.window.from !== e.window.to;
  for (const l of t.problems)
    l === "device-missing" && !o || l === "outside" && n.length > 0 && s && r || i.push({ key: l, text: d(`rules.problem.${l}`) });
  return i;
}
function N0(t) {
  const e = t.draft.rule, n = e.outside, i = (r) => t.onChange({ ...e, outside: r }), o = n.window, s = (r) => {
    var l;
    return r === "" ? d("vent.pick") : ((l = t.deviceById(r)) == null ? void 0 : l.name) ?? d("rules.missingDevice");
  };
  return Dt({
    prefix: "outside",
    title: d("outside.title"),
    hint: d("outside.hint"),
    rule: e,
    zones: t.zones,
    problems: t.problems,
    texts: O0(t),
    onChange: t.onChange,
    onOk: t.onOk,
    onCancel: t.onCancel,
    form: g`
      <label class="rlabel">${d("outside.light")}</label>
      ${jn("outside-light", n.light, t.lights, (r) => i({ ...n, light: r }))}

      <label class="rlabel">${d("outside.sensor")}</label>
      ${jn("outside-sensor", n.sensor, t.sensors, (r) => i({ ...n, sensor: r }))}

      ${kc("outside-nodata", "noDataNight", n, d("outside.noDataNight"), i)}
      ${kc("outside-sunset", "afterSunset", n, d("outside.afterSunset"), i)}

      <label class="rnot rcheck"><input type="checkbox" data-field="outside-window" .checked=${o !== void 0}
        @change=${(r) => {
      const { window: l, ...a } = n;
      i(r.target.checked ? { ...a, window: { ...E0 } } : a);
    }} /> ${d("outside.window")}</label>
      ${o ? g`
        <div class="vnums">
          <label>${d("rules.time.from")}
            <input data-field="outside-from" type="time" .value=${K(o.from)}
              @input=${(r) => i({ ...n, window: { ...o, from: r.target.value } })} /></label>
          <label>${d("rules.time.to")}
            <input data-field="outside-to" type="time" .value=${K(o.to)}
              @input=${(r) => i({ ...n, window: { ...o, to: r.target.value } })} /></label>
        </div>` : $}

      <div class="vnums">
        <label>${d("outside.pause")}
          <input class="num" data-field="outside-pause" type="number" min="0" max="1440" step="1"
            .value=${K(Number.isFinite(n.pause) ? String(n.pause) : "")}
            @input=${(r) => i({ ...n, pause: al(r.target.value) })} /></label>
        <span class="muted">${d("outside.pauseNote")}</span>
      </div>`,
    diagram: D0({
      rule: e,
      deviceName: s,
      trace: t.trace,
      note: t.note,
      now: t.now,
      focused: t.draft.focused,
      onFocus: t.onFocus
    })
  });
}
const P0 = { "beurer-wants": "beurer-above" }, ro = It, T0 = ro - 2 * F, V0 = ro / 2, mi = (t, e) => we(Math.max(0, Math.ceil((t - e) / 1e3)));
function H0(t) {
  var b;
  const e = t.rule.beurer, n = t.trace, i = n == null ? void 0 : n.beurer, o = [];
  let s = F;
  const r = (y, k, M, x, S) => {
    const C = J(M.length + (x ? 1 : 0));
    o.push({ y: s, h: C, field: y, cls: k, lines: M, err: x, tip: S }), s += C + W;
  }, l = (i == null ? void 0 : i.watts) === null && i.keptUntil !== void 0, a = i ? i.watts !== null ? i.detail : l ? d("beurer.flow.kept").replace("{t}", mi(i.keptUntil, t.now)) : d("beurer.flow.noData") : d("beurer.source");
  r(
    "beurer-source",
    i ? j(i.watts !== null ? i.watts > e.above : l ? ((b = n.inputs[0]) == null ? void 0 : b.value) ?? null : null) : "",
    [t.deviceName(e.source), a]
  );
  const c = n == null ? void 0 : n.pending;
  r("beurer-wants", n ? j(n.verdict) : "", [
    n ? `${d("beurer.flow.wants")}: ${n.verdict === null ? ie(null) : n.verdict ? "on" : "off"}` : d("beurer.flow.wants"),
    d("beurer.flow.rule").replace("{w}", String(e.above)).replace("{d}", we(t.rule.offDelay)),
    ...c ? [d("rules.flow.pending").replace("{to}", c.to ? "on" : "off").replace("{t}", mi(c.at, t.now))] : []
  ]);
  const f = (n == null ? void 0 : n.verdict) === !0, h = e.every === 0 ? d("beurer.flow.never") : i && !f ? "—" : (i == null ? void 0 : i.pausedUntil) !== void 0 ? d("beurer.flow.now").replace("{t}", mi(i.pausedUntil, t.now)) : (i == null ? void 0 : i.cycleAt) !== void 0 ? d("beurer.flow.next").replace("{t}", mi(i.cycleAt, t.now)) : i && f && i.heater === "on" && !i.fresh ? d("beurer.flow.due") : i ? "—" : Qn(e.every * 60);
  r("beurer-every", i ? j(i.pausedUntil !== void 0 ? !1 : f ? !0 : null) : "", [d("beurer.flow.repower"), h]);
  const u = n == null ? void 0 : n.last, p = [
    t.deviceName(e.heater),
    i ? d("timed.flow.state").replace("{s}", i.heater ?? ie(null)) : d("outside.flow.onOff"),
    ...u ? [ll(u)] : []
  ];
  r(
    "beurer-heater",
    i ? j(i.heater === null ? null : i.heater === "on") : "",
    p,
    u == null ? void 0 : u.error,
    u ? [...p, ...u.error ? [u.error] : [], u.reason].join(`
`) : void 0
  );
  const m = s - W + F, v = o.slice(1).map((y) => `M${V0} ${y.y - W} V${y.y}`).join(" "), w = n && n.status !== "ok" ? n.status === "error" && n.reason ? `${d("rules.status.error")}: ${n.reason}` : d(`rules.status.${n.status}`) : null;
  return g`
    <div class="flow">
      <svg class="vt" style=${`max-width:${ro}px`} viewBox=${`0 0 ${ro} ${m}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label=${d("beurer.flow.title")}>
        ${_`<path class="fc-link" d=${v}></path>`}
        ${o.map((y) => tt({ x: F, w: T0, ...y, focused: t.focused === y.field, onClick: () => t.onFocus(y.field) }))}
      </svg>
      ${w ? g`<p class="fc-warn" data-note="status">${w}</p>` : $}
      ${t.note ? g`<p class="fc-note">${t.note}</p>` : $}
    </div>`;
}
function z0(t) {
  const e = t.draft.rule, n = e.beurer, i = [];
  n.heater || i.push({ key: "pick-heater", text: d("beurer.problem.heater") }), n.source || i.push({ key: "pick-source", text: d("beurer.problem.source") });
  const o = [...i], s = n.heater && !t.heaters.some((l) => l.id === n.heater) || n.source && !t.sources.some((l) => l.id === n.source), r = Number.isFinite(n.above) && n.above > 0 && [n.keep, n.every].every((l) => Number.isInteger(l) && l >= 0 && l <= 1440);
  for (const l of t.problems)
    l === "device-missing" && !s || l === "beurer" && i.length > 0 && r || o.push({ key: l, text: d(`rules.problem.${l}`) });
  return o;
}
function R0(t) {
  const e = t.draft.rule, n = e.beurer, i = (r) => t.onChange({ ...e, beurer: r }), o = (r) => {
    var l;
    return r === "" ? d("vent.pick") : ((l = t.deviceById(r)) == null ? void 0 : l.name) ?? d("rules.missingDevice");
  }, s = (r, l, a, c, f, h, u) => g`
    <div class="vnums">
      <label>${l}
        <input class="num" data-field=${`beurer-${r}`} type="number" min=${c} max=${f} step="1"
          .value=${K(Number.isFinite(a) ? String(a) : "")}
          @input=${(p) => h(al(p.target.value))} /></label>
      ${u ? g`<span class="muted">${u}</span>` : ""}
    </div>`;
  return Dt({
    prefix: "beurer",
    title: d("beurer.title"),
    hint: d("beurer.hint"),
    rule: e,
    zones: t.zones,
    problems: t.problems,
    texts: z0(t),
    onChange: t.onChange,
    onOk: t.onOk,
    onCancel: t.onCancel,
    form: g`
      <label class="rlabel">${d("beurer.heater")}</label>
      ${jn("beurer-heater", n.heater, t.heaters, (r) => i({ ...n, heater: r }))}

      <label class="rlabel">${d("beurer.source")}</label>
      ${jn("beurer-source", n.source, t.sources.filter((r) => r.id !== n.heater), (r) => i({ ...n, source: r }))}

      ${s("above", d("beurer.above"), n.above, 1, 1e5, (r) => i({ ...n, above: r }))}
      ${s("off", d("beurer.off"), e.offDelay, 0, 3600, (r) => t.onChange({ ...e, offDelay: r }))}
      ${s("keep", d("beurer.keep"), n.keep, 0, 1440, (r) => i({ ...n, keep: r }))}
      ${s("every", d("beurer.every"), n.every, 0, 1440, (r) => i({ ...n, every: r }), d("beurer.everyNote"))}`,
    diagram: H0({
      rule: e,
      deviceName: o,
      trace: t.trace,
      note: t.note,
      now: t.now,
      focused: t.draft.focused,
      onFocus: t.onFocus
    })
  });
}
const B0 = { "motionlight-wants": "motionlight-off", "motionlight-mode": "motionlight-buttons" };
function F0(t) {
  return t.startsWith("motionlight-sensor:") ? "motionlight-sensors" : B0[t] ?? t;
}
const lo = It, xc = lo - 2 * F, Mc = lo / 2, vs = 12, U0 = 3, W0 = {
  auto: "lastAuto",
  autoAgain: "lastAutoAgain",
  manualButton: "lastManualButton",
  releasedOff: "lastReleased",
  found: "lastFound",
  autoOff: "lastAutoOff",
  autoOffLight: "lastAutoOffLight",
  autoOn: "lastAutoOn",
  blocked: "lastBlocked",
  unblockedOn: "lastUnblockedOn",
  unblockedOff: "lastUnblockedOff",
  unblockedLight: "lastUnblockedLight",
  daylight: "lastDaylight"
}, j0 = (t) => {
  const e = oh(t);
  return e ? d(`motionLight.flow.${W0[e]}`).replace("{at}", $e(t.at)).replace("{s}", t.action) : ll(t);
}, gi = (t, e) => we(Math.max(0, Math.ceil((t - e) / 1e3)));
function q0(t) {
  var U;
  const e = t.rule.motionLight, n = t.trace, i = n == null ? void 0 : n.motionLight, o = e.daylight, s = e.sensors.length === 0 ? [{ field: "motionlight-sensors", cls: " muted", lines: [d("motionLight.flow.noSensors")] }] : e.sensors.map((I) => {
    const E = i == null ? void 0 : i.sensors.find((D) => D.id === I);
    return {
      field: `motionlight-sensor:${I}`,
      cls: i ? j((E == null ? void 0 : E.state) === void 0 || E.state === null ? null : E.state === "on") : "",
      lines: [t.deviceName(I), i ? (E == null ? void 0 : E.state) === "on" ? d("motionLight.flow.motion") : (E == null ? void 0 : E.state) === "off" ? d("motionLight.flow.clear") : d("motionLight.flow.noData") : d("device.motion_sensor")]
    };
  });
  if (o) {
    const I = i != null && i.daylight ? ((U = /^(.*?) \(.+ in [\d:]+\)$/.exec(i.daylight.detail)) == null ? void 0 : U[1]) ?? i.daylight.detail : "";
    s.push({
      field: "motionlight-daylight",
      cls: i ? j(i.dark) : "",
      lines: i != null && i.daylight ? [`${d("motionLight.flow.daylight")}: ${i.daylight.state ?? d("motionLight.flow.noData")}`, t.deviceName(o.sensor), ...I ? [I] : []] : [d("motionLight.flow.daylight"), t.deviceName(o.sensor), d(o.is === "night" ? "motionLight.isNight" : "motionLight.isDark")],
      tip: i != null && i.daylight ? [d("motionLight.flow.daylight"), t.deviceName(o.sensor), i.daylight.detail].join(`
`) : void 0
    });
  }
  const r = e.blocker;
  if (r) {
    const I = t.deviceName(r.device), E = d(r.is === "on" ? "motionLight.blockerIsOn" : "motionLight.blockerIsOff"), D = (i == null ? void 0 : i.blocked) === !0, N = i != null && i.blocker ? i.blocker.state ?? d("motionLight.flow.noData") : void 0;
    s.push({
      field: "motionlight-blocker",
      cls: i ? j(!D) : "",
      lines: D ? [d("motionLight.flow.blocked").replace("{name}", I)] : [d("motionLight.blocker"), `${I} ${E}`, ...N !== void 0 ? [d("motionLight.flow.blockerNow").replace("{s}", N)] : []]
    });
  }
  const l = e.sensors.length === 0 ? 1 : Math.min(U0, s.length), a = (xc - (l - 1) * vs) / l, c = Math.ceil(s.length / l), f = J(Math.max(...s.map((I) => I.lines.length))), h = l === 3 ? F + a + vs / 2 : Mc, u = s.map((I, E) => ({ ...I, x: F + E % l * (a + vs), y: F + Math.floor(E / l) * (f + W), w: a, h: f })), p = [];
  for (let I = 0; I < c; I++) {
    const E = u.slice(I * l, (I + 1) * l), D = E[0].y + f + W / 2;
    for (const V of E) p.push(`M${V.x + a / 2} ${V.y + f} V${D}`);
    const N = [h, ...E.map((V) => V.x + a / 2)];
    Math.max(...N) > Math.min(...N) && p.push(`M${Math.min(...N)} ${D} H${Math.max(...N)}`);
  }
  const m = F + c * (f + W);
  let v = m;
  p.push(`M${h} ${F + f + W / 2} V${m}`);
  const w = (I) => {
    const E = J(I.lines.length + (I.err ? 1 : 0));
    u.push({ ...I, x: F, y: v, w: xc, h: E }), v > m && p.push(`M${Mc} ${v - W} V${v}`), v += E + W;
  }, b = d("motionLight.flow.rule").replace("{dark}", o ? d("motionLight.flow.ruleDark") : "").replace("{d}", we(t.rule.offDelay)) + (e.minOn > 0 ? d("motionLight.flow.ruleMin").replace("{d}", we(e.minOn)) : ""), y = o ? d("motionLight.flow.ruleDay") : null, k = (i == null ? void 0 : i.mode) === "manual", M = k || e.sensors.length === 0;
  w({
    field: "motionlight-wants",
    cls: i && !M ? j(n.verdict) : "",
    lines: [
      i && !M ? `${d("motionLight.flow.wants")}: ${n.verdict === null ? ie(null) : n.verdict ? "on" : "off"}` : d("motionLight.flow.wants"),
      b,
      ...y ? [y] : [],
      ...(i == null ? void 0 : i.offAt) !== void 0 && !M ? [d("motionLight.flow.offIn").replace("{t}", gi(i.offAt, t.now))] : [],
      ...(i == null ? void 0 : i.minUntil) !== void 0 && !M ? [d("motionLight.flow.minOn").replace("{t}", gi(i.minUntil, t.now))] : [],
      ...i != null && i.present && i.holdUntil !== void 0 && !M ? [d("motionLight.flow.held").replace("{until}", gi(i.holdUntil, t.now))] : [],
      ...(i == null ? void 0 : i.left) !== void 0 && !M ? [d("motionLight.flow.left").replace("{name}", () => i.left)] : [],
      ...i != null && i.waiting && !M ? [d("motionLight.flow.waiting")] : []
    ]
  }), w({
    field: "motionlight-mode",
    cls: i ? j(!k) : "",
    lines: i ? [
      `${d("motionLight.flow.mode")}: ${d(k ? "motionLight.flow.manual" : e.buttons.length === 0 ? "motionLight.flow.autoNoButton" : "motionLight.flow.auto")}`,
      ...k ? [i.autoAt !== void 0 ? d("motionLight.flow.autoIn").replace("{t}", gi(i.autoAt, t.now)) : d("motionLight.flow.byButton")] : []
    ] : [d("motionLight.flow.mode"), d(e.buttons.length === 0 ? "motionLight.flow.autoNoButton" : "motionLight.flow.byButton")]
  });
  const x = n == null ? void 0 : n.last, S = [
    t.deviceName(e.light),
    i ? d("timed.flow.state").replace("{s}", i.light ?? ie(null)) : d("outside.flow.onOff"),
    ...x ? [j0(x)] : []
  ];
  w({
    field: "motionlight-light",
    cls: i ? j(i.light === null ? null : i.light === "on") : "",
    lines: S,
    err: x == null ? void 0 : x.error,
    tip: x ? [...S, ...x.error ? [x.error] : [], x.reason].join(`
`) : void 0
  });
  const C = v - W + F, A = (I) => tt({ ...I, focused: t.focused === I.field, onClick: () => t.onFocus(I.field) }), T = n && n.status !== "ok" ? n.status === "error" && n.reason ? `${d("rules.status.error")}: ${n.reason}` : d(`rules.status.${n.status}`) : null;
  return g`
    <div class="flow">
      <svg class="vt" style=${`max-width:${lo}px`} viewBox=${`0 0 ${lo} ${C}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label=${d("motionLight.flow.title")}>
        ${_`<path class="fc-link" d=${p.join(" ")}></path>`}
        ${u.map(A)}
      </svg>
      ${T ? g`<p class="fc-warn" data-note="status">${T}</p>` : $}
      ${t.note ? g`<p class="fc-note">${t.note}</p>` : $}
    </div>`;
}
function Z0(t) {
  var l;
  const e = t.draft.rule, n = e.motionLight, i = [];
  n.light || i.push({ key: "pick-light", text: d("motionLight.problem.light") });
  const o = [...i], s = n.light && !t.lights.some((a) => a.id === n.light) || n.sensors.some((a) => !t.sensors.some((c) => c.id === a)) || n.buttons.some((a) => !t.buttons.some((c) => c.id === a)) || n.daylight && !t.daylightSensors.some((a) => a.id === n.daylight.sensor) || n.blocker && !t.blockers.some((a) => a.id === n.blocker.device), r = !n.sensors.includes(n.light) && !n.buttons.includes(n.light) && ((l = n.blocker) == null ? void 0 : l.device) !== n.light && [n.minOn, n.autoAfter].every(Number.isInteger) && n.minOn >= 0 && n.minOn <= 3600 && n.autoAfter >= 0 && n.autoAfter <= 1440;
  for (const a of t.problems)
    a === "device-missing" && !s || a === "motionLight" && i.length > 0 && r || o.push({ key: a, text: d(`rules.problem.${a}`) });
  return o;
}
function G0(t) {
  const e = t.draft.rule, n = e.motionLight, i = (u) => t.onChange({ ...e, motionLight: u }), o = (u) => {
    var p;
    return u === "" ? d("vent.pick") : ((p = t.deviceById(u)) == null ? void 0 : p.name) ?? d("rules.missingDevice");
  }, s = (u, p, m, v, w, b, y) => g`
    <div class="vnums">
      <label>${p}
        <input class="num" data-field=${`motionlight-${u}`} type="number" min=${v} max=${w} step="1"
          .value=${K(Number.isFinite(m) ? String(m) : "")}
          @input=${(k) => b(al(k.target.value))} /></label>
      ${y ? g`<span class="muted">${y}</span>` : $}
    </div>`, r = n.buttons.length > 0 && n.autoAfter === 0 && !n.buttons.some((u) => {
    const p = t.buttons.find((m) => m.id === u);
    return !!p && Xd(p);
  }), l = n.buttons.some((u) => {
    const p = t.buttons.find((m) => m.id === u);
    return (p == null ? void 0 : p.props.kind) === "wall_switch" && !p.props.autoByDoubleToggle;
  }), a = n.daylight, c = !a || t.daylightSensors.some((u) => u.id === a.sensor), f = n.blocker, h = !f || t.blockers.some((u) => u.id === f.device);
  return Dt({
    prefix: "motionlight",
    title: d("motionLight.title"),
    hint: d("motionLight.hint"),
    rule: e,
    zones: t.zones,
    problems: t.problems,
    texts: Z0(t),
    onChange: t.onChange,
    onOk: t.onOk,
    onCancel: t.onCancel,
    form: g`
      <label class="rlabel">${d("motionLight.light")}</label>
      ${jn("motionlight-light", n.light, t.lights, (u) => i({ ...n, light: u }))}

      <label class="rlabel">${d("motionLight.buttons")}</label>
      ${io(t, "motionlight-buttons", "motionlight-button", n.buttons, t.buttons.filter((u) => u.id !== n.light), d("motionLight.addButton"), (u) => i({ ...n, buttons: u, ...u.length === 0 ? { autoAfter: 0 } : {} }))}
      <span class="muted">${d("motionLight.buttonsNote")}</span>
      ${l ? g`<span class="muted" data-note="motionlight-nodoubletoggle">${d("motionLight.noDoubleToggle")}</span>` : $}

      <label class="rlabel">${d("motionLight.sensors")}</label>
      ${io(t, "motionlight-sensors", "motionlight-sensor", n.sensors, t.sensors, d("motionLight.addSensor"), (u) => i({ ...n, sensors: u }))}
      <span class="muted">${d("motionLight.sensorsNote")}</span>

      <label class="rlabel">${d("motionLight.daylight")}</label>
      <div class="vnums">
        <select data-field="motionlight-daylight" data-value=${(a == null ? void 0 : a.sensor) ?? ""}
          @change=${(u) => {
      const p = u.target.value, { daylight: m, ...v } = n;
      i(p === "" ? v : { ...v, daylight: { sensor: p, is: (a == null ? void 0 : a.is) ?? "dark" } });
    }}>
          <option value="">${d("motionLight.noDaylight")}</option>
          ${c ? $ : g`<option value=${a.sensor}>${d("rules.missingDevice")}</option>`}
          ${t.daylightSensors.map((u) => g`<option value=${u.id}>${u.name}</option>`)}
        </select>
        ${a ? g`
          <select data-field="motionlight-is" data-value=${a.is}
            @change=${(u) => i({ ...n, daylight: { ...a, is: u.target.value } })}>
            <option value="night">${d("motionLight.isNight")}</option>
            <option value="dark">${d("motionLight.isDark")}</option>
          </select>` : $}
      </div>

      <label class="rlabel">${d("motionLight.blocker")}</label>
      <div class="vnums">
        <select data-field="motionlight-blocker" data-value=${(f == null ? void 0 : f.device) ?? ""}
          @change=${(u) => {
      const p = u.target.value, { blocker: m, ...v } = n;
      i(p === "" ? v : { ...v, blocker: { device: p, is: (f == null ? void 0 : f.is) ?? "on" } });
    }}>
          <option value="">${d("motionLight.blockerNone")}</option>
          ${h ? $ : g`<option value=${f.device}>${d("rules.missingDevice")}</option>`}
          ${t.blockers.filter((u) => u.id !== n.light).map((u) => g`<option value=${u.id}>${u.name}</option>`)}
        </select>
        ${f ? g`
          <select data-field="motionlight-blocker-is" data-value=${f.is}
            @change=${(u) => i({ ...n, blocker: { ...f, is: u.target.value } })}>
            <option value="on">${d("motionLight.blockerIsOn")}</option>
            <option value="off">${d("motionLight.blockerIsOff")}</option>
          </select>` : $}
      </div>
      ${f ? g`<span class="muted">${d("motionLight.blockerNote")}</span>` : $}

      ${s("off", d("motionLight.off"), e.offDelay, 0, Gi, (u) => t.onChange({ ...e, offDelay: u }), d("motionLight.offNote"))}
      ${s("minon", d("motionLight.minOn"), n.minOn, 0, 3600, (u) => i({ ...n, minOn: u }))}

      ${n.buttons.length > 0 ? s("autoafter", d("motionLight.autoAfter"), n.autoAfter, 0, 1440, (u) => i({ ...n, autoAfter: u }), d("motionLight.autoAfterNote")) : $}
      <label class="rnot rcheck"><input type="checkbox" data-field="motionlight-presence" .checked=${n.presence === !0}
        @change=${(u) => {
      const { presence: p, neighbours: m, ...v } = n;
      i(u.target.checked ? { ...v, presence: !0 } : v);
    }} /> ${d("motionLight.presence")}</label>
      ${n.presence === !0 ? g`<span class="muted" data-note="motionlight-neighbours">${t.neighbours.length > 0 ? d("motionLight.neighbours").replace("{list}", () => t.neighbours.map((u) => {
      var p;
      return `${((p = u.zone) == null ? void 0 : p.name) ?? d("motionLight.outside")} — ${u.sensors.map((m) => m.name).join(", ")}`;
    }).join("; ")) : d("motionLight.noNeighbours")}</span>` : $}
      ${r ? g`<p class="muted" data-note="motionlight-noauto">${d("motionLight.noAutoNote")}</p>` : $}`,
    diagram: q0({
      rule: e,
      deviceName: o,
      trace: t.trace,
      note: t.note,
      now: t.now,
      focused: t.draft.focused,
      onFocus: t.onFocus
    })
  });
}
function K0(t) {
  return t === "event" ? "control-source-0" : `control-${t.endsWith(":empty") ? t.slice(0, -6) : t.replace(":", "-")}`;
}
const _c = 20, X0 = { on: "control.whenOn", off: "control.whenOff", toggle: "control.whenToggle", auto: "control.auto" }, Y0 = (t) => t.error && !ey(t) ? d("control.flow.notSent").replace("{at}", $e(t.at)) : Yn(t) || t.sent !== !1 ? Yr(t) : Xr(t);
function Q0(t) {
  const { rule: e, trace: n } = t, i = e.control, o = i.sources.length, s = n && n.inputs.length === o ? n.inputs : null, r = n == null ? void 0 : n.control, l = r == null ? void 0 : r.event, a = J(s || i.sources.some(Se) ? 3 : 2), c = J(l != null && l.dropped ? 3 : 2), f = bh(o, a), h = o === 0 ? F : f.bottom + W, u = h + c + W, p = e.gate ? u + J(2) : h + c, m = p + W / 2, v = p + W, w = v + fh, b = Gr(i), y = (me - 2 * F - (b.length - 1) * _c) / b.length, k = (D) => F + D * (y + _c), M = [...f.links];
  o > 0 && M.push(`M${De} ${f.busY(0)} V${h}`), e.gate && M.push(`M${De} ${h + c} V${u}`), M.push(`M${De} ${p} V${m} H${k(0) + y / 2} V${v}`, `M${De} ${m} H${k(b.length - 1) + y / 2} V${v}`);
  for (let D = 1; D < b.length - 1; D++) M.push(`M${De} ${m} H${k(D) + y / 2} V${v}`);
  const x = (D) => tt({ ...D, focused: t.focused === D.field, onClick: () => t.onFocus(D.field) }), S = [
    d("control.flow.event"),
    // An event of a purpose-built rule is worded by that rule's event ("... heating done"), any other by the action list it ran.
    l ? d("control.flow.eventLine").replace("{source}", l.source).replace("{what}", l.origin ? d(`control.event.${l.origin.what}`) : d(`control.do.${l.what}`)).replace("{at}", $e(l.at)) : d("control.flow.noEvent"),
    ...l != null && l.dropped ? [d("control.flow.dropped")] : []
  ], C = (D) => {
    var N;
    return (N = r == null ? void 0 : r.devices.find((V) => V.id === D)) == null ? void 0 : N.state;
  }, A = n == null ? void 0 : n.last, T = (D, N) => A && l && !l.dropped && l.what === D && A.target === t.nameOf(N.device) && (!ke(N.do) || A.action === N.do) ? A : void 0, U = (D, N, V, Z, H) => {
    const ae = C(N.device), Te = T(D, N), Et = ke(N.do) ? `${d(`control.do.${N.do}`)}: ${(N.do === "play" ? N.media : N.text) ?? ""}` : d(`control.do.${N.do}`), To = r && !ke(N.do) ? [d("control.flow.now").replace("{s}", ae ?? d("control.flow.noData"))] : [], Jt = [t.nameOf(N.device), Et, ...To, ...Te ? [Y0(Te)] : []], dl = J(Jt.length + (Te != null && Te.error ? 1 : 0));
    return { svg: x({ x: Z, y: H, w: y, h: dl, field: `${D}:${V}`, cls: r ? j(ae == null ? null : ae === "on" || ae === "open") : "", lines: Jt, err: Te == null ? void 0 : Te.error }), h: dl };
  }, I = b.map((D, N) => {
    const V = i[D] ?? [], Z = k(N), H = _`<text class="fc-head" text-anchor="middle" x=${Z + y / 2} y=${v + 14}>${d(X0[D])}</text>`;
    if (V.length === 0) {
      const Et = J(1);
      return { bottom: w + Et, body: _`${H}${x({ x: Z, y: w, w: y, h: Et, field: `${D}:empty`, cls: " muted", lines: [d("control.flow.nothing")] })}` };
    }
    let ae = w;
    const Te = V.map((Et, To) => {
      const Jt = U(D, Et, To, Z, ae);
      return ae += Jt.h + kn, Jt.svg;
    });
    return { bottom: ae - kn, body: _`${H}${Te}` };
  }), E = Math.max(...I.map((D) => D.bottom)) + F;
  return g`
    <div class="flow">
      <svg class="fc" style=${`max-width:${me * ch}px`} viewBox=${`0 0 ${me} ${E}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label=${d("control.flow.title")}>
        ${M.map((D) => _`<path class="fc-link" d=${D}></path>`)}
        ${i.sources.map((D, N) => {
    var ae;
    const V = s == null ? void 0 : s[N], Z = V && V.detail !== "" && "source" in D ? ph(V, t.now, D.source) : Se(D) || V == null ? void 0 : V.detail, H = d("control.gives").replace("{what}", (V == null ? void 0 : V.gives) ?? t.gives(D));
    return x({
      x: f.xs[N],
      y: f.inY(N),
      w: ct,
      h: a,
      field: `source:${N}`,
      cls: V && !Ke(D) && !Se(D) ? j(V.value) : "",
      lines: Se(D) ? [...((ae = t.eventLines) == null ? void 0 : ae.call(t, D)) ?? [t.sourceLabel(D)], H] : [`${"not" in D && D.not ? "NOT " : ""}${(V == null ? void 0 : V.label) ?? t.sourceLabel(D)}`, ...Z ? [Z] : [], H]
    });
  })}
        ${x({
    x: (me - st) / 2,
    y: h,
    w: st,
    h: c,
    field: "event",
    cls: l != null && l.dropped ? " nodata" : "",
    lines: S
  })}
        ${e.gate ? x({
    x: (me - st) / 2,
    y: u,
    w: st,
    h: J(2),
    field: "gate",
    cls: n != null && n.gate ? j(n.gate.value) : "",
    lines: gh(e.gate, t.sourceLabel(e.gate), n == null ? void 0 : n.gate, t.now)
  }) : $}
        ${I.map((D) => D.body)}
      </svg>
      ${t.note ? g`<p class="fc-note">${t.note}</p>` : $}
    </div>`;
}
const J0 = { on: "control.whenOn", off: "control.whenOff", toggle: "control.whenToggle", auto: "control.auto" };
function ek(t, e, n) {
  if (e !== "auto") return { ...t, [e]: n };
  const { auto: i, ...o } = t;
  return n.length > 0 ? { ...o, auto: n } : o;
}
function Ah(t, e) {
  var i;
  if (Se(e)) return "on";
  if (!Ke(e)) return "on / off";
  const n = (i = t.deviceById(e.button)) == null ? void 0 : i.props;
  return (n == null ? void 0 : n.kind) === "smart_button" && n.separateOff ? "on / off" : "toggle";
}
const Sh = (t, e) => {
  const n = t.ruleName(e.event.rule);
  return n === void 0 ? d("rules.missingRule") : qd(n, e.event.what);
};
function tk(t, e, n, i) {
  const o = `control-source-${n}`, s = g`<span class="muted" data-part="gives">${d("control.gives").replace("{what}", Ah(t, e))}</span>`;
  if (Se(e)) {
    const l = t.otherRules.find((a) => a.id === e.event.rule);
    return g`
    <div class="rline${l && qr(l).includes(e.event.what) ? "" : " bad"}" data-field=${o} tabindex="-1">
      <span class="grow">${Sh(t, e)}</span>
      ${s}
      <button class="btn" data-action="remove-input" title=${d("rules.remove")} @click=${() => i(null)}>&times;</button>
    </div>`;
  }
  if (!Ke(e)) return ol(t, e, o, i, s);
  const r = t.deviceById(e.button);
  return g`
    <div class="rline${(r == null ? void 0 : r.props.kind) === "smart_button" ? "" : " bad"}" data-field=${o} tabindex="-1">
      <span class="grow">${(r == null ? void 0 : r.name) ?? d("rules.missingDevice")}</span>
      ${s}
      <button class="btn" data-action="remove-input" title=${d("rules.remove")} @click=${() => i(null)}>&times;</button>
    </div>`;
}
function nk(t) {
  const e = t.draft.rule.control, n = [];
  return e.sources.length === 0 && n.push({ key: "pick-sources", text: d("control.problem.sources") }), Gr(e).every((i) => (e[i] ?? []).length === 0) && n.push({ key: "pick-actions", text: d("control.problem.actions") }), [...n, ...t.problems.filter((i) => i !== "control" || n.length === 0).map((i) => ({ key: i, text: d(`rules.problem.${i}`) }))];
}
function ik(t) {
  const e = t.draft.rule, n = e.control, i = (h) => t.onChange({ ...e, control: { ...n, sources: h } }), o = (h) => {
    var u;
    return ((u = t.deviceById(h)) == null ? void 0 : u.name) ?? d("rules.missingDevice");
  }, s = t.buttons.filter((h) => !n.sources.some((u) => Ke(u) && u.button === h.id)), r = s.length > 0 ? g`<optgroup label=${d("control.group.buttons")}>
      ${s.map((h) => g`<option value=${`b:${h.id}`}>${h.name}</option>`)}
    </optgroup>` : void 0, l = t.otherRules.flatMap((h) => qr(h).map((u) => ({ rule: h, what: u }))).filter((h) => !n.sources.some((u) => Se(u) && u.event.rule === h.rule.id && u.event.what === h.what)), a = l.length > 0 ? g`<optgroup label=${d("control.group.events")}>
      ${l.map((h) => g`<option value=${`e:${h.rule.id}:${h.what}`}>${qd(h.rule.name, h.what)}</option>`)}
    </optgroup>` : void 0, c = (h) => {
    const u = h.target;
    if (u.value.startsWith("e:")) {
      const [, m, v] = u.value.split(":");
      u.value = "", i([...n.sources, { event: { rule: m, what: v } }]);
      return;
    }
    if (!u.value.startsWith("b:")) {
      sl(t, (m) => i([...n.sources, { source: m }]))(h);
      return;
    }
    const p = u.value.slice(2);
    u.value = "", i([...n.sources, { button: p }]);
  }, f = g`
    <div class="rsettings">
      <p class="muted">${d("control.hint")}</p>
      ${xh(t)}

      <div class="rgroup">
        <div class="rlabel">${d("control.sources")}</div>
        ${n.sources.map((h, u) => tk(
    t,
    h,
    u,
    (p) => i(p ? n.sources.map((m, v) => v === u ? p : m) : n.sources.filter((m, v) => v !== u))
  ))}
        <select class="radd" data-action="add-source" .value=${""} @change=${c}>
          ${il(t, d("control.addSource"), g`${r}${a}`)}
        </select>
      </div>

      ${kh(t, d("control.gate"), "control-gate", d("control.gateNote"))}

      ${Gr(n).map((h) => yh(t, {
    label: d(J0[h]),
    addText: d("control.addAction"),
    add: `add-action-${h}`,
    addField: `control-${h}`,
    field: (u) => `control-${h}-${u}`,
    list: n[h] ?? [],
    set: (u) => t.onChange({ ...e, control: ek(n, h, u) }),
    actionsFor: yn,
    firstDo: (u) => h !== "auto" && yn(u).includes(h) ? h : yn(u)[0],
    doText: (u) => d(`control.do.${u}`),
    unique: !0
  }))}
    </div>`;
  return Mh({
    title: d("control.title"),
    rule: e,
    zones: t.zones,
    problems: t.problems,
    texts: nk(t),
    form: f,
    diagram: Q0({
      rule: e,
      trace: t.trace,
      note: t.note,
      now: t.now,
      nameOf: o,
      sourceLabel: (h) => Ke(h) ? o(h.button) : Se(h) ? Sh(t, h) : nl(t, h),
      eventLines: (h) => Se(h) ? [t.ruleName(h.event.rule) ?? d("rules.missingRule"), d(`control.event.${h.event.what}`)] : [],
      gives: (h) => Ah(t, h),
      focused: t.draft.focused,
      onFocus: t.onFocus
    }),
    onChange: t.onChange,
    onOk: t.onOk,
    onCancel: t.onCancel
  });
}
const ok = ["power", "voltage", "power_in", "power_out", "control"], sk = 300;
function Ac(t) {
  t().catch(() => {
  });
}
function rk(t, e) {
  var o;
  const n = new Map(e.devices.map((s) => [s.id, s])), i = {};
  for (const s of t.blocks) {
    const r = s.kind === "device" ? n.get(s.deviceId) : void 0;
    if (!r) continue;
    const l = { inverter: Yt(r), controllable: gu(r) };
    for (const a of ok) {
      const c = (o = r.bindings) == null ? void 0 : o[a];
      c && (l[a] = c);
    }
    i[r.id] = l;
  }
  return { power: t, devices: i };
}
class lk {
  constructor(e, n) {
    this.host = e, this.connection = n, this.planId = null, this.payload = null, this.json = "", this.sub = null, this.current = null, this.failure = null, this.conn = null, this.offline = !1, this.retryTimer = null, this.retries = 0, this.debounceTimer = null, this.onDisconnected = () => {
      this.offline = !0, this.cancelRetry(), this.drop(!1), this.current = null, this.host.requestUpdate();
    }, this.onReady = () => {
      this.offline = !1, this.restart();
    };
  }
  /** The latest frame of the current draft; null before the first one, after a failure and while disconnected. */
  get frame() {
    return this.current;
  }
  /**
   * Why there are no live values (no subscription support or a failed subscription), else null. A failed position
   * request is not an error here: `setPosition` rejects and the caller shows it.
   */
  get error() {
    return this.failure;
  }
  watch(e, n) {
    if (e === null || n === null) {
      this.stop();
      return;
    }
    const i = JSON.stringify(n);
    if (e === this.planId) {
      if (i === this.json) return;
      this.payload = n, this.json = i, this.cancelDebounce(), this.debounceTimer = setTimeout(() => {
        this.debounceTimer = null, this.restart();
      }, sk);
      return;
    }
    this.stop(), this.planId = e, this.payload = n, this.json = i, this.start();
  }
  /**
   * Ends the subscription (also one still being set up), cancels the timers, stops listening to the connection and
   * forgets the frame and the error; any plan can be watched again.
   */
  stop() {
    this.unlisten(), this.cancelRetry(), this.cancelDebounce(), this.retries = 0, this.drop(!0), this.planId = null, this.payload = null, this.json = "", this.current = null, this.failure = null, this.offline = !1;
  }
  /**
   * Sets a transfer position of the watched plan live on the server; nothing is sent while no plan is watched.
   * A failure rejects and leaves `error` as it is.
   */
  async setPosition(e, n) {
    const i = this.connection();
    !i || this.planId === null || await i.sendMessagePromise({ type: "plan_studio/power/set_position", plan_id: this.planId, block_id: e, position: n });
  }
  start() {
    var n, i;
    const e = this.connection();
    if (!(e != null && e.subscribeMessage)) {
      this.setFailure(d("output.noLive"));
      return;
    }
    this.conn = e, (n = e.addEventListener) == null || n.call(e, "disconnected", this.onDisconnected), (i = e.addEventListener) == null || i.call(e, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var n, i;
    const e = this.conn;
    this.conn = null, (n = e == null ? void 0 : e.removeEventListener) == null || n.call(e, "disconnected", this.onDisconnected), (i = e == null ? void 0 : e.removeEventListener) == null || i.call(e, "ready", this.onReady);
  }
  /** Replaces the subscription with one for the latest payload, with a fresh run of retries; the frame stays. */
  restart() {
    this.cancelRetry(), this.cancelDebounce(), this.retries = 0, this.drop(!0), this.subscribe();
  }
  /** Ends the current subscription: its frames are ignored from now on; `unsubscribe` also tells the server. */
  drop(e) {
    const n = this.sub;
    this.sub = null, n && (n.live = !1, e && n.unsub && Ac(n.unsub));
  }
  subscribe() {
    const { conn: e, planId: n, payload: i } = this;
    if (!(e != null && e.subscribeMessage) || n === null || i === null || this.offline) return;
    const o = { live: !0, unsub: null };
    this.sub = o, e.subscribeMessage(
      (s) => {
        o.live && (this.current = s, this.host.requestUpdate());
      },
      { type: "plan_studio/power/subscribe", plan_id: n, power: i.power, devices: i.devices },
      { resubscribe: !1 }
    ).then(
      (s) => {
        if (!o.live) {
          Ac(s);
          return;
        }
        o.unsub = s, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (s) => {
        o.live && (o.live = !1, this.sub = null, this.current = null, this.setFailure(Oe(s)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retries >= Jr || (this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, Qr));
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  cancelDebounce() {
    this.debounceTimer !== null && clearTimeout(this.debounceTimer), this.debounceTimer = null;
  }
  setFailure(e) {
    this.failure = e, this.host.requestUpdate();
  }
}
const $s = 1e4, Sc = 400, ak = 1e3, Lc = /* @__PURE__ */ new Set(["", "unknown", "unavailable"]), ck = ["timer", "power"], uk = (t, e) => {
  const n = t == null ? void 0 : t[e];
  return n && typeof n == "object" && typeof n.state == "string" ? n : void 0;
};
function dk(t, e) {
  return t === 0 ? e : `${t}_${e}`;
}
function Cc(t) {
  var n;
  if (t.props.kind !== "smart_button") return [];
  const e = [];
  for (const { role: i } of Ie(t)) {
    if (i !== "on" && i !== "off" && i !== "auto") continue;
    const o = (n = t.bindings) == null ? void 0 : n[i], s = t.props[i];
    o && s && typeof s.event == "string" && s.event && e.push({ entity: o, value: dk(s.slot, s.event) });
  }
  return e;
}
function Lh(t) {
  const e = t.bindings ?? {}, n = t.props.kind, i = [], o = (s, r, l = !1) => {
    s && !i.some((a) => a.entity === s) && i.push({ entity: s, settled: r, valve: l });
  };
  if (n === "smart_button")
    for (const { role: s } of Ie(t)) (s === "on" || s === "off" || s === "auto") && o(e[s], !1);
  else n === "wall_switch" ? o(e.state, !0) : n === "valve" && o(e.state, !0, !0);
  return i;
}
function hk(t, e) {
  if (t === "on" || e && t === "open") return e ? "open" : "on";
  if (t === "off" || e && t === "closed") return e ? "closed" : "off";
}
function fk(t, e, n) {
  var i;
  if (t.settled) {
    const o = hk(e.state, t.valve);
    return o === void 0 ? {} : { value: o, text: n && n.last !== o ? o : void 0 };
  }
  if (t.entity.startsWith("event.")) {
    if (Lc.has(e.state)) return {};
    const o = (i = e.attributes) == null ? void 0 : i.event_type, s = n && n.last !== e.state && typeof o == "string" && o !== "";
    return { value: e.state, text: s ? o : void 0 };
  }
  return { value: e.state, text: n && n.last !== e.state && !Lc.has(e.state) ? e.state : void 0 };
}
function Ic(t, e, n, i) {
  const o = e === "timer" ? { look: t.look, timerSince: t.timerSince } : { look: t.look, power: t.power };
  return wd(o, n, i)[0];
}
function pk(t) {
  const e = /* @__PURE__ */ new Set();
  for (const n of t.devices) for (const i of Lh(n)) e.add(i.entity);
  return [...e].sort();
}
class mk {
  constructor() {
    this.seen = /* @__PURE__ */ new Map(), this.events = /* @__PURE__ */ new Map(), this.bubbles = /* @__PURE__ */ new Map(), this.leave = /* @__PURE__ */ new Map();
  }
  /** Compare states with the last seen ones for every event source of the level's devices; record new events and bubble exits. */
  update(e, n, i) {
    for (const o of e.devices)
      this.updateEvents(e, o, n, i), this.updateBubbles(o, n, i);
  }
  /** The device's event bubble text while under EVENT_MS old, else null. */
  event(e, n) {
    const i = this.events.get(e);
    return i && n - i.at < $s ? i : null;
  }
  /**
   * Bubbles that ended under FADE_MS ago (shown fading with their text at the exit time), and the action bubble
   * for EVENT_FADE_WINDOW_MS after its EVENT_MS ran out; else [].
   */
  leaving(e, n) {
    const i = (this.leave.get(e) ?? []).filter((r) => n - r.at < Sc).map((r) => r.bubble), o = this.events.get(e), s = o ? n - o.at : -1;
    return o && s >= $s && s < $s + ak && i.push({ text: o.text, tone: o.tone, key: o.at }), i;
  }
  updateEvents(e, n, i, o) {
    const s = Lh(n), r = `${n.id}|`, l = new Set(s.map((a) => r + a.entity));
    for (const a of [...this.seen.keys()]) a.startsWith(r) && !l.has(a) && this.seen.delete(a);
    for (const a of s) {
      const c = uk(i, a.entity);
      if (!c) continue;
      const f = r + a.entity, { value: h, text: u } = fk(a, c, this.seen.get(f));
      if (h !== void 0 && this.seen.set(f, { last: h }), !!u) {
        if (n.props.kind !== "smart_button") {
          this.events.set(n.id, { text: u, at: o, tone: "event" });
          continue;
        }
        Cc(n).some((p) => p.entity === a.entity && p.value === u) ? this.events.set(n.id, { text: u, at: o, tone: "event" }) : e.devices.some((p) => p !== n && Cc(p).some((m) => m.entity === a.entity && m.value === u)) || this.events.set(n.id, { text: d("live.noTrigger").replace("{action}", u), at: o, tone: "unmatched" });
      }
    }
  }
  updateBubbles(e, n, i) {
    const o = ki(e, n), s = this.bubbles.get(e.id);
    if (s) {
      const r = (this.leave.get(e.id) ?? []).filter((l) => i - l.at < Sc);
      for (const l of ck) {
        const a = Ic(s, l, e, i);
        a && !Ic(o, l, e, i) && r.push({ bubble: a, at: i });
      }
      r.length ? this.leave.set(e.id, r) : this.leave.delete(e.id);
    }
    this.bubbles.set(e.id, o);
  }
}
const bi = (t) => typeof t == "number" && Number.isFinite(t) ? new Date(t * 1e3).toISOString() : void 0;
function Dc(t) {
  t().catch(() => {
  });
}
class gk {
  constructor(e, n) {
    this.connection = e, this.onChange = n, this.key = null, this.ids = [], this.sub = null, this.map = /* @__PURE__ */ new Map(), this.conn = null, this.onDisconnected = () => {
      this.drop(!1), this.map = /* @__PURE__ */ new Map();
    }, this.onReady = () => {
      this.drop(!0), this.map = /* @__PURE__ */ new Map(), this.subscribe();
    };
  }
  /** `states` with the feed's entities replaced by their per-message states; `states` itself when the feed is empty. */
  overlay(e) {
    return this.map.size === 0 ? e : { ...e, ...Object.fromEntries(this.map) };
  }
  watch(e) {
    var s, r;
    const n = e ? [...new Set(e)].sort() : [], i = n.length ? n.join(`
`) : null;
    if (i === this.key || (this.stop(), i === null)) return;
    this.key = i, this.ids = n;
    const o = this.connection();
    o != null && o.subscribeMessage && (this.conn = o, (s = o.addEventListener) == null || s.call(o, "disconnected", this.onDisconnected), (r = o.addEventListener) == null || r.call(o, "ready", this.onReady), this.subscribe());
  }
  /** Ends the subscription, stops listening to the connection and forgets the states. */
  stop() {
    var n, i;
    const e = this.conn;
    this.conn = null, (n = e == null ? void 0 : e.removeEventListener) == null || n.call(e, "disconnected", this.onDisconnected), (i = e == null ? void 0 : e.removeEventListener) == null || i.call(e, "ready", this.onReady), this.drop(!0), this.key = null, this.ids = [], this.map = /* @__PURE__ */ new Map();
  }
  drop(e) {
    const n = this.sub;
    this.sub = null, n && (n.live = !1, e && n.unsub && Dc(n.unsub));
  }
  subscribe() {
    const e = this.conn;
    if (!(e != null && e.subscribeMessage) || this.ids.length === 0) return;
    const n = { live: !0, unsub: null };
    this.sub = n, e.subscribeMessage(
      (i) => {
        n.live && this.apply(i);
      },
      { type: "subscribe_entities", entity_ids: this.ids },
      { resubscribe: !1 }
    ).then(
      (i) => {
        n.live ? n.unsub = i : Dc(i);
      },
      () => {
        n.live && (n.live = !1, this.sub = null);
      }
    );
  }
  apply(e) {
    var n;
    for (const [i, o] of Object.entries(e.a ?? {}))
      !o || typeof o.s != "string" || this.map.set(i, { state: o.s, attributes: { ...o.a ?? {} }, last_changed: bi(o.lc) ?? bi(o.lu) });
    for (const [i, o] of Object.entries(e.c ?? {})) {
      const s = this.map.get(i);
      if (!s || !o) continue;
      const r = { ...s, attributes: { ...s.attributes } }, l = o["+"];
      if (l) {
        const a = typeof l.s == "string" && l.s !== s.state;
        typeof l.s == "string" && (r.state = l.s), l.a && typeof l.a == "object" && Object.assign(r.attributes, l.a);
        const c = bi(l.lc) ?? (a ? bi(l.lu) : void 0);
        c && (r.last_changed = c);
      }
      for (const a of ((n = o["-"]) == null ? void 0 : n.a) ?? []) delete r.attributes[a];
      this.map.set(i, r);
    }
    for (const i of e.r ?? []) this.map.delete(i);
    this.onChange();
  }
}
function Ec(t) {
  t().catch(() => {
  });
}
class bk {
  constructor(e, n, i = Date.now) {
    this.host = e, this.connection = n, this.now = i, this.planId = null, this.sub = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null, this.conn = null, this.retryTimer = null, this.retries = 0, this.merged = null, this.version = 0, this.onDisconnected = () => {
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
  stateOf(e) {
    var n;
    return (n = this.map.get(e)) == null ? void 0 : n.state;
  }
  /** `states` with the virtual switches added; `states` itself while there are none. */
  merge(e) {
    if (this.map.size === 0) return e;
    const n = this.merged;
    if (n && n.states === e && n.version === this.version) return n.out;
    const i = { ...e };
    for (const [o, s] of this.map) i[En(o)] = { state: s.state, attributes: {}, last_changed: s.since };
    return this.merged = { states: e, version: this.version, out: i }, i;
  }
  watch(e) {
    e !== this.planId && (this.stop(), this.planId = e, e !== null && this.start());
  }
  stop() {
    this.unlisten(), this.cancelRetry(), this.retries = 0, this.drop(!0), this.planId = null, this.forget(), this.failure = null;
  }
  forget() {
    this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.version++;
  }
  start() {
    var n, i;
    const e = this.connection();
    if (!(e != null && e.subscribeMessage)) {
      this.setFailure(d("output.noLive"));
      return;
    }
    this.conn = e, (n = e.addEventListener) == null || n.call(e, "disconnected", this.onDisconnected), (i = e.addEventListener) == null || i.call(e, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var n, i;
    const e = this.conn;
    this.conn = null, (n = e == null ? void 0 : e.removeEventListener) == null || n.call(e, "disconnected", this.onDisconnected), (i = e == null ? void 0 : e.removeEventListener) == null || i.call(e, "ready", this.onReady);
  }
  drop(e) {
    const n = this.sub;
    this.sub = null, n && (n.live = !1, e && n.unsub && Ec(n.unsub));
  }
  subscribe() {
    const e = this.conn, n = this.planId;
    if (!(e != null && e.subscribeMessage) || n === null) return;
    const i = { live: !0, unsub: null };
    this.sub = i, e.subscribeMessage(
      (o) => {
        i.live && this.apply(o);
      },
      { type: "plan_studio/virtual/subscribe", plan_id: n },
      { resubscribe: !1 }
    ).then(
      (o) => {
        if (!i.live) {
          Ec(o);
          return;
        }
        i.unsub = o, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (o) => {
        i.live && (i.live = !1, this.sub = null, this.setFailure(Oe(o)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retries >= lh || (this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, rh));
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  /** The event is the whole map: a device whose state did not change keeps its time, a new or changed one gets this frame's. */
  apply(e) {
    const n = new Date(this.now()).toISOString(), i = /* @__PURE__ */ new Map();
    for (const [o, s] of Object.entries(e.states ?? {})) {
      if (s !== "on" && s !== "off") continue;
      const r = this.map.get(o);
      i.set(o, r && r.state === s ? r : { state: s, since: n });
    }
    this.map = i, this.gotFull = !0, this.version++, this.host.requestUpdate();
  }
  setFailure(e) {
    this.failure = e, this.host.requestUpdate();
  }
}
class wk {
  constructor(e, n, i) {
    this.connection = e, this.bundleVersion = n, this.onChange = i, this.serverVersion = null, this.conn = null, this.run = 0, this.retries = 0, this.timer = null, this.onReady = () => {
      this.retries = 0, this.check();
    };
  }
  /** Starts listening to the current connection (a no-op for the same one) and asks once. */
  watch() {
    var n;
    if (!this.bundleVersion) return;
    const e = this.connection();
    !e || e === this.conn || (this.stop(), this.conn = e, this.retries = 0, (n = e.addEventListener) == null || n.call(e, "ready", this.onReady), this.check());
  }
  stop() {
    var e, n;
    (n = (e = this.conn) == null ? void 0 : e.removeEventListener) == null || n.call(e, "ready", this.onReady), this.conn = null, this.run++, this.cancelRetry();
  }
  cancelRetry() {
    this.timer !== null && clearTimeout(this.timer), this.timer = null;
  }
  async check() {
    const e = this.conn;
    if (!e) return;
    this.cancelRetry();
    const n = ++this.run;
    try {
      const { version: i } = await a1({ connection: e });
      if (n !== this.run || typeof i != "string" || !i) return;
      const o = i === this.bundleVersion ? null : i;
      if (o === null && this.serverVersion !== null) return;
      o !== this.serverVersion && (this.serverVersion = o, this.onChange());
    } catch {
      if (n !== this.run || this.retries >= Jr) return;
      this.retries++, this.timer = setTimeout(() => {
        this.timer = null, this.check();
      }, Qr);
    }
  }
}
var vk = Object.defineProperty, Y = (t, e, n, i) => {
  for (var o = void 0, s = t.length - 1, r; s >= 0; s--)
    (r = t[s]) && (o = r(e, n, o) || o);
  return o && vk(e, n, o), o;
};
const $k = "0.30.2", ul = class ul extends zt {
  constructor() {
    super(), this.narrow = !1, this.plan = null, this.automationsMenu = null, this.loadError = null, this.selection = null, this.toolId = "select", this.wallType = "bearing", this.thickness = df.bearing, this.boxMeasure = "inner", this.grid = !0, this.mode = "plan", this.bindFilter = "unbound", this.bindQuery = "", this.railCollapsed = !1, this.showAll = {}, this.zoneQuery = "", this.cones = !0, this.nextProps = T1(), this.nextObj = pv(), this.planView = { x: -1e3, y: -1e3, scale: 0.08 }, this.powerView = { x: -40, y: -40, scale: 1 }, this.placeDeviceId = null, this.size = { w: 0, h: 0 }, this.dialog = null, this.notice = null, this.fieldNotice = null, this.pendingDraft = null, this.ruleDraft = null, this.plans = [], this.deleting = !1, this.switching = !1, this.history = null, this.lazyPower = Zu(), this.loading = !1, this.needFit = !1, this.needPowerFit = !1, this.drafts = new zy(), this.resizeObs = null, this.session = new _$(this), this.haMeta = new A$(this), this.feed = new Ry(this, () => {
      var i;
      return (i = this.hass) == null ? void 0 : i.connection;
    }), this.rulesFeed = new ny(this, () => {
      var i;
      return (i = this.hass) == null ? void 0 : i.connection;
    }), this.virtualFeed = new bk(this, () => {
      var i;
      return (i = this.hass) == null ? void 0 : i.connection;
    }), this.powerFeed = new lk(this, () => {
      var i;
      return (i = this.hass) == null ? void 0 : i.connection;
    }), this.hint = new Mb(this, () => {
      var i;
      return (i = this.hass) == null ? void 0 : i.connection;
    }, (i) => {
      var s;
      const o = this.power.blocks.find((r) => r.id === i);
      return o && this.mode === "power" ? xb(o, this.ctx.geo(), (s = this.powerFeed.frame) == null ? void 0 : s.blocks[i]) : [];
    }), this.events = new mk(), this.entityFeed = new gk(() => {
      var i;
      return (i = this.hass) == null ? void 0 : i.connection;
    }, () => this.onEntities()), this.reloadPage = () => location.reload(), this.updateCheck = new wk(() => {
      var i;
      return (i = this.hass) == null ? void 0 : i.connection;
    }, $k, () => this.requestUpdate()), this.trackedLevel = null, this.ticker = null, this.bindStatus = (i) => of(i, (o) => qu(this.haMeta.get(), o, this.liveStates)), this.onBeforeUnload = (i) => {
      this.drafts.flush(), this.save.dirty && (i.preventDefault(), i.returnValue = "");
    }, this.onPageHide = () => {
      this.drafts.flush();
    }, this.refocus = (i) => {
      const o = i.composedPath()[0];
      o instanceof Element && o.closest("button") && this.focus();
    }, this.refocusAfterChange = (i) => {
      const o = i.composedPath()[0];
      (o instanceof HTMLInputElement || o instanceof HTMLSelectElement) && (o.blur(), this.focus());
    };
    const e = this, n = {
      get connection() {
        return e.hass.connection;
      }
    };
    this.save = new Ab(n, () => {
      this.save.dirty && this.plan && !this.session.draftBlocked() && this.drafts.schedule(() => this.session.makeDraft()), this.requestUpdate();
    }), this.ctx = S$(this), this.activeTool = Bs("select", this.ctx), this.input = new Ey(this);
  }
  /** True while the 1 s ticker runs (Binding step with a timer, event or fading bubble). */
  get tickerOn() {
    return this.ticker !== null;
  }
  /** hass.states plus the virtual switches (`virtual.<device id>`): every reader of live states takes these. */
  get liveStates() {
    var e;
    return this.virtualFeed.merge((e = this.hass) == null ? void 0 : e.states);
  }
  doSave() {
    return this.session.doSave();
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), this.hasAttribute("tabindex") || (this.tabIndex = 0), this.addEventListener("keydown", this.input.keyDown), this.addEventListener("keyup", this.input.keyUp), this.addEventListener("blur", this.input.blur), window.addEventListener("beforeunload", this.onBeforeUnload), window.addEventListener("pagehide", this.onPageHide), this.feed.watch(((e = this.plan) == null ? void 0 : e.id) ?? null), this.watchPower(), this.watchRules(), this.watchVirtual(), this.watchEntities(), this.updateCheck.watch();
  }
  disconnectedCallback() {
    var e;
    this.updateCheck.stop(), super.disconnectedCallback(), this.removeEventListener("keydown", this.input.keyDown), this.removeEventListener("keyup", this.input.keyUp), this.removeEventListener("blur", this.input.blur), window.removeEventListener("beforeunload", this.onBeforeUnload), window.removeEventListener("pagehide", this.onPageHide), this.plan && this.save.dirty && !this.session.draftBlocked() && this.drafts.write(this.session.makeDraft()), this.drafts.cancel(), (e = this.resizeObs) == null || e.disconnect(), this.resizeObs = null, this.feed.stop(), this.powerFeed.stop(), this.hint.hide(), this.rulesFeed.stop(), this.virtualFeed.stop(), this.entityFeed.stop(), this.stopTicker();
  }
  willUpdate(e) {
    var o, s;
    this.ruleDraft && !this.modal && (this.ruleDraft = null), e.has("hass") && this.hass && !this.plan && !this.loading && !this.loadError && this.session.load();
    const n = ((o = this.history) == null ? void 0 : o.current.level) ?? null;
    this.watchEntities(), e.has("hass") && this.isConnected && this.updateCheck.watch(), n && this.hass && (e.has("hass") || n !== this.trackedLevel) && this.events.update(n, this.entityFeed.overlay(this.liveStates), Date.now()), this.trackedLevel = n;
    const i = this.size.w > 0 && this.size.h > 0;
    this.needFit && i && (this.needFit = !1, this.fit()), this.needPowerFit && i && this.mode === "power" && (this.needPowerFit = !1, this.fitPower()), this.feed.watch(this.isConnected ? ((s = this.plan) == null ? void 0 : s.id) ?? null : null), this.watchPower(), this.watchRules(), this.watchVirtual(), this.hint.sync();
  }
  /** The rules feed watches the open plan in the Binding (mode bubbles) and Automation steps of an attached panel. */
  watchRules() {
    var e;
    this.rulesFeed.watch(this.isConnected && (this.mode === "automation" || this.mode === "binding") ? ((e = this.plan) == null ? void 0 : e.id) ?? null : null);
  }
  /** The virtual feed watches the open plan while it has a virtual switch (any step: the Binding look, the rule dialogs, the Automation step). */
  watchVirtual() {
    const e = this.isConnected && !!this.plan && this.planLevels().some((n) => n.devices.some((i) => i.props.kind === "virtual_switch"));
    this.virtualFeed.watch(e ? this.plan.id : null);
  }
  /** The entity feed watches the open level's event sources in the Binding and Automation steps of an attached panel. */
  watchEntities() {
    var n;
    const e = this.isConnected && (this.mode === "binding" || this.mode === "automation") ? (n = this.history) == null ? void 0 : n.current.level : void 0;
    this.entityFeed.watch(e ? pk(e) : null);
  }
  /** Every entity feed message: the tracker sees each value, even one the next message replaces at once. */
  onEntities() {
    var n;
    const e = (n = this.history) == null ? void 0 : n.current.level;
    e && this.hass && this.events.update(e, this.entityFeed.overlay(this.liveStates), Date.now()), this.requestUpdate();
  }
  /** The power feed carries the draft schematic; it is idle outside the Power step and while detached. */
  watchPower() {
    const e = this.isConnected && this.mode === "power" ? this.level : null;
    this.powerFeed.watch(e && this.plan ? this.plan.id : null, e ? rk(this.power, e) : null);
  }
  /** The 1 s ticker runs only while a shown Binding bubble changes by itself (timer, event, fade-out). */
  syncTicker() {
    var r, l, a, c, f, h, u, p, m, v, w, b, y, k;
    const e = (r = this.history) == null ? void 0 : r.current.level, n = Date.now(), i = this.isConnected && (this.mode === "binding" || this.mode === "automation") && !!e && !!this.hass && e.devices.some((M) => ki(M, this.liveStates).timerSince !== void 0 || this.events.event(M.id, n) !== null || this.events.leaving(M.id, n).length > 0), o = this.modal && this.ruleDraft ? this.shownRuleTrace(this.ruleDraft.rule) : void 0, s = !!o && (!!o.pending || o.inputs.some((M) => M.until !== void 0 && M.until > n) || (((l = o.gate) == null ? void 0 : l.until) ?? 0) > n || (((a = o.boiler) == null ? void 0 : a.until) ?? 0) > n || (((c = o.boiler) == null ? void 0 : c.settling) ?? 0) > n || ((f = o.timed) == null ? void 0 : f.running) === !0 && (o.timed.until ?? 0) > n || [(h = o.outside) == null ? void 0 : h.pausedUntil, (u = o.outside) == null ? void 0 : u.until, (p = o.outside) == null ? void 0 : p.windowUntil, (m = o.beurer) == null ? void 0 : m.pausedUntil, (v = o.beurer) == null ? void 0 : v.cycleAt, (w = o.beurer) == null ? void 0 : w.keptUntil, (b = o.motionLight) == null ? void 0 : b.offAt, (y = o.motionLight) == null ? void 0 : y.minUntil, (k = o.motionLight) == null ? void 0 : k.autoAt].some((M) => (M ?? 0) > n));
    (i || s) && !this.ticker ? this.ticker = setInterval(() => this.requestUpdate(), 1e3) : !i && !s && this.stopTicker();
  }
  stopTicker() {
    this.ticker !== null && clearInterval(this.ticker), this.ticker = null;
  }
  updated() {
    this.syncTicker();
    for (const n of this.renderRoot.querySelectorAll(".ed > :not(.backdrop)")) n.toggleAttribute("inert", this.modal);
    for (const n of this.renderRoot.querySelectorAll(".rule-backdrop select[data-value]")) n.value = n.dataset.value ?? "";
    const e = this.renderRoot.querySelector(".canvas");
    e && !this.resizeObs && typeof ResizeObserver < "u" && (this.resizeObs = new ResizeObserver((n) => {
      const i = n[0].contentRect;
      (i.width !== this.size.w || i.height !== this.size.h) && (this.size = { w: i.width, h: i.height });
    }), this.resizeObs.observe(e));
  }
  // ---- editing ----
  get level() {
    var e;
    return ((e = this.history) == null ? void 0 : e.current.level) ?? null;
  }
  get power() {
    var e;
    return ((e = this.history) == null ? void 0 : e.current.power) ?? this.lazyPower;
  }
  /**
   * Pushes a level edit; `power` joins the same undo step when the edit changed the schematic too. Without `power`, a
   * stored schematic loses the wires on ports its device blocks no longer have (a wall delete took an inverter); the
   * lazy default is never written.
   */
  commit(e, n) {
    if (!this.history || this.switching) return;
    const i = this.history.current.power, o = n ?? (i && pm(i, e));
    this.history.push({ ...this.history.current, level: e, ...o && o !== this.power ? { power: o } : {} }), this.save.markDirty(), this.dropStaleSelection(), this.requestUpdate();
  }
  commitPower(e) {
    !this.history || this.switching || (this.history.push({ ...this.history.current, power: e }), this.save.markDirty(), this.dropStaleSelection(), this.requestUpdate());
  }
  /** Pushes a rules edit into the same undo history; an empty list drops the key. */
  commitRules(e) {
    if (!this.history || this.switching) return;
    const { rules: n, ...i } = this.history.current;
    this.history.push({ ...i, ...e.length > 0 ? { rules: e } : {} }), this.save.markDirty(), this.requestUpdate();
  }
  get rules() {
    var e;
    return ((e = this.history) == null ? void 0 : e.current.rules) ?? [];
  }
  /** True while the rule dialog is open: nothing behind it reacts. */
  get modal() {
    var e;
    return ((e = this.dialog) == null ? void 0 : e.kind) === "rule";
  }
  /** The plan's levels with the edited one in place of the stored first level (the plan keeps its stale copy). */
  planLevels() {
    var n;
    const e = this.level;
    return (((n = this.plan) == null ? void 0 : n.levels) ?? []).map((i, o) => o === 0 && e ? e : i);
  }
  /**
   * Opens the rule dialog: a rule id edits that rule (the template does not matter then); otherwise a new rule
   * from the template, in the selected zone. The dialog works on a copy; OK commits one edit, Cancel drops it.
   */
  openRuleDialog(e, n) {
    var o, s;
    if (!this.plan || !this.history || this.dialog !== null) return;
    let i;
    if (n !== void 0) {
      const r = this.rules.find((l) => l.id === n);
      if (!r) return;
      i = { rule: structuredClone(r), isNew: !1, focused: null };
    } else {
      const r = this.planLevels(), l = ((o = this.selection) == null ? void 0 : o.kind) === "zone" ? this.selection.id : null, a = r.flatMap((u) => u.zones).find((u) => u.id === l), c = ((s = this.selection) == null ? void 0 : s.kind) === "device" ? r.flatMap((u) => u.devices).find((u) => u.id === this.selection.id) : void 0, f = (a == null ? void 0 : a.id) ?? null;
      i = { rule: e === "leak" ? Vv({ levels: r }, f, (a == null ? void 0 : a.name) ?? null) : e === "timer" ? f$({}, f, c && rs(c) ? c.id : null, c && rs(c) ? c.name : "") : e === "outside" ? t$({ levels: r }, f, (a == null ? void 0 : a.name) ?? null) : e === "control" ? Xv({ levels: r }, f, (a == null ? void 0 : a.name) ?? null) : e === "beurer" ? Jv(f, (a == null ? void 0 : a.name) ?? null) : e === "motionLight" ? o$({ levels: r }, f, (a == null ? void 0 : a.name) ?? null) : e === "vent" ? d$({ levels: r }, f, (a == null ? void 0 : a.name) ?? null) : e === "timed" ? s$({ levels: r }, f, (a == null ? void 0 : a.name) ?? null) : e === "boiler" ? a$({ levels: r, power: { ...this.power, blocks: this.boilerGridBlocks() } }, f, (a == null ? void 0 : a.name) ?? null) : We(f), isNew: !0, focused: null };
    }
    this.ruleDraft = i, this.dialog = { kind: "rule" }, this.updateComplete.then(() => {
      var r;
      return (r = this.renderRoot.querySelector('.rule-backdrop [data-field="name"]')) == null ? void 0 : r.focus();
    });
  }
  /** The edited Power schematic's grid blocks that have a power entity (the boiler rule's power limit reads one). */
  boilerGridBlocks() {
    return this.power.blocks.filter((e) => e.kind === "grid" && !!e.power);
  }
  /** Opens the "Automations" menu beside its rail button (focus on the first item), or closes it when open. */
  toggleAutomationsMenu(e) {
    if (this.automationsMenu) {
      this.automationsMenu = null;
      return;
    }
    const n = e.getBoundingClientRect();
    this.automationsMenu = { x: n.right + 4, y: n.top }, this.updateComplete.then(() => {
      var i;
      return (i = this.renderRoot.querySelector('.amenu [role="menuitem"]')) == null ? void 0 : i.focus();
    });
  }
  /** Closes the "Automations" menu (Escape, a click outside) and hands the focus back to its rail button. */
  closeAutomationsMenu() {
    this.automationsMenu = null, this.updateComplete.then(() => {
      var e;
      return (e = this.renderRoot.querySelector('.tools button[data-action="automations"]')) == null ? void 0 : e.focus();
    });
  }
  /** A purpose-built automation picked from the menu: its dialog, pre-filled for the selected zone. */
  pickAutomation(e) {
    this.automationsMenu = null, this.openRuleDialog(e);
  }
  /**
   * A click on a flowchart block: the block (`field`) gets the highlight, the form field `target` (by default the
   * one of the same name) the focus.
   */
  focusRuleField(e, n = e) {
    this.ruleDraft && (this.ruleDraft = { ...this.ruleDraft, focused: e }), this.updateComplete.then(() => {
      var s;
      const i = this.renderRoot.querySelector(`.rule-backdrop [data-field="${n}"]`), o = i != null && i.matches("input, select, button") ? i : (i == null ? void 0 : i.querySelector("select, input, button")) ?? i;
      (s = o == null ? void 0 : o.scrollIntoView) == null || s.call(o, { block: "nearest" }), o == null || o.focus();
    });
  }
  /** OK: the rule is added or changed as one undoable edit (an unchanged rule closes the dialog without an edit). */
  commitRuleDraft() {
    const e = this.ruleDraft;
    if (this.dialog = null, this.ruleDraft = null, !e) return;
    const n = this.rules.find((i) => i.id === e.rule.id);
    e.isNew ? this.commitRules(yv(this.rules, e.rule)) : n && !Ai(n, e.rule) && this.commitRules(kv(this.rules, e.rule));
  }
  /**
   * The live trace a rule dialog shows: only for a rule equal to its saved copy (not an OK-confirmed but unsaved
   * edit), since after an edit the values would land on the wrong blocks. The 1 s ticker follows the same trace.
   */
  shownRuleTrace(e) {
    const n = this.session.savedRules.find((i) => i.id === e.id);
    return n && Ai(n, e) ? this.rulesFeed.trace(e.id) : void 0;
  }
  renderRuleDialogNow() {
    const e = this.ruleDraft;
    if (!this.modal || !e || !this.plan) return $;
    const n = this.planLevels(), i = n.flatMap((u) => u.devices), o = e.rule, s = this.session.savedRules.find((u) => u.id === o.id), r = this.shownRuleTrace(o), l = s ? Ai(s, o) ? null : d("rules.flow.edited") : d("rules.flow.new"), a = n.length > 1, c = n.flatMap((u) => u.zones.map((p) => ({ id: p.id, name: a ? `${p.name} (${u.name})` : p.name }))), f = Ev(
      this.rules,
      o,
      (u) => i.some((p) => p.id === u),
      (u) => {
        const p = i.find((m) => m.id === u);
        return p && ne(p);
      },
      (u) => i.some((p) => p.id === u && p.props.kind === "illuminance_sensor"),
      (u) => i.some((p) => p.id === u && p.props.kind === "climate_sensor"),
      (u) => i.some((p) => p.id === u && Ws(p)),
      (u) => i.some((p) => p.id === u && (p.props.kind === "wall_switch" || p.props.kind === "smart_button")),
      (u) => this.boilerGridBlocks().some((p) => p.id === u),
      (u) => {
        const p = i.find((m) => m.id === u);
        return !p || Xd(p);
      },
      (u) => i.some((p) => p.id === u && p.props.kind === "leak_sensor"),
      (u) => i.some((p) => p.id === u && p.props.kind === "valve"),
      (u) => i.some((p) => p.id === u && (p.props.kind === "wall_switch" || p.props.kind === "smart_button")),
      (u) => i.some((p) => p.id === u && ne(p).includes("on")),
      (u) => i.some((p) => p.id === u && ne(p).includes("on")),
      (u) => i.some((p) => p.id === u && ne(p).includes("on")),
      (u) => i.some((p) => {
        var m;
        return p.id === u && !!((m = p.bindings) != null && m.power);
      }),
      (u) => i.some((p) => p.id === u && p.props.kind === "smart_button"),
      (u) => i.some((p) => p.id === u && yn(p).length > 0),
      (u) => i.some((p) => p.id === u && ne(p).includes("on") && ne(p).includes("off")),
      (u) => i.some((p) => p.id === u && p.props.kind === "motion_sensor"),
      (u) => i.some((p) => p.id === u && Ua(p)),
      (u) => i.some((p) => p.id === u && p.props.kind === "virtual_switch"),
      (u) => i.some((p) => p.id === u && Fa(p))
    );
    if (l$(o))
      return p0({
        draft: e,
        boilers: i.filter(Ws),
        buttons: i.filter((u) => u.props.kind === "wall_switch" || u.props.kind === "smart_button"),
        grids: this.boilerGridBlocks().map((u) => ({ id: u.id, name: u.name || d("power.kind.grid") })),
        deviceById: (u) => i.find((p) => p.id === u),
        zones: c,
        problems: f,
        trace: r,
        note: l,
        now: Date.now(),
        onChange: (u) => {
          this.ruleDraft = { ...this.ruleDraft ?? e, rule: u };
        },
        onFocus: (u) => this.focusRuleField(u, r0[u] ?? u),
        onOk: () => this.commitRuleDraft(),
        onCancel: () => {
          this.dialog = null, this.ruleDraft = null;
        }
      });
    if (Tv(o))
      return v0({
        draft: e,
        sensors: i.filter((u) => u.props.kind === "leak_sensor"),
        valves: i.filter((u) => u.props.kind === "valve"),
        deviceById: (u) => i.find((p) => p.id === u),
        zones: c,
        problems: f,
        trace: r,
        note: l,
        now: Date.now(),
        onChange: (u) => {
          this.ruleDraft = { ...this.ruleDraft ?? e, rule: u };
        },
        onFocus: (u) => this.focusRuleField(u, m0(u)),
        onOk: () => this.commitRuleDraft(),
        onCancel: () => {
          this.dialog = null, this.ruleDraft = null;
        }
      });
    if (Rv(o))
      return S0({
        draft: e,
        buttons: i.filter((u) => u.props.kind === "wall_switch" || u.props.kind === "smart_button"),
        devices: i.filter((u) => ne(u).includes("on")),
        deviceById: (u) => i.find((p) => p.id === u),
        zones: c,
        problems: f,
        trace: r,
        note: l,
        now: Date.now(),
        onChange: (u) => {
          this.ruleDraft = { ...this.ruleDraft ?? e, rule: u };
        },
        onFocus: (u) => this.focusRuleField(u),
        onOk: () => this.commitRuleDraft(),
        onCancel: () => {
          this.dialog = null, this.ruleDraft = null;
        }
      });
    if (e$(o))
      return N0({
        draft: e,
        lights: i.filter((u) => ne(u).includes("on")),
        sensors: i.filter((u) => u.props.kind === "illuminance_sensor"),
        deviceById: (u) => i.find((p) => p.id === u),
        zones: c,
        problems: f,
        trace: r,
        note: l,
        now: Date.now(),
        onChange: (u) => {
          this.ruleDraft = { ...this.ruleDraft ?? e, rule: u };
        },
        onFocus: (u) => this.focusRuleField(u, L0[u] ?? u),
        onOk: () => this.commitRuleDraft(),
        onCancel: () => {
          this.dialog = null, this.ruleDraft = null;
        }
      });
    if (i$(o))
      return G0({
        draft: e,
        lights: i.filter((u) => {
          const p = ne(u);
          return p.includes("on") && p.includes("off");
        }),
        sensors: i.filter((u) => u.props.kind === "motion_sensor"),
        daylightSensors: i.filter((u) => u.props.kind === "illuminance_sensor"),
        buttons: i.filter(Ua),
        blockers: i.filter(Fa),
        deviceById: (u) => i.find((p) => p.id === u),
        zones: c,
        problems: f,
        trace: r,
        note: l,
        now: Date.now(),
        neighbours: o.motionLight.presence === !0 ? Jd(n, o.zoneId, o.motionLight.sensors) : [],
        onChange: (u) => {
          this.ruleDraft = { ...this.ruleDraft ?? e, rule: u };
        },
        onFocus: (u) => this.focusRuleField(u, F0(u)),
        onOk: () => this.commitRuleDraft(),
        onCancel: () => {
          this.dialog = null, this.ruleDraft = null;
        }
      });
    if (Qv(o))
      return R0({
        draft: e,
        heaters: i.filter((u) => ne(u).includes("on")),
        sources: i.filter((u) => {
          var p;
          return !!((p = u.bindings) != null && p.power);
        }),
        deviceById: (u) => i.find((p) => p.id === u),
        zones: c,
        problems: f,
        trace: r,
        note: l,
        now: Date.now(),
        onChange: (u) => {
          this.ruleDraft = { ...this.ruleDraft ?? e, rule: u };
        },
        onFocus: (u) => this.focusRuleField(u, P0[u] ?? u),
        onOk: () => this.commitRuleDraft(),
        onCancel: () => {
          this.dialog = null, this.ruleDraft = null;
        }
      });
    if (c$(o))
      return s0({
        draft: e,
        climateSensors: i.filter((u) => u.props.kind === "climate_sensor"),
        fans: i.filter((u) => {
          const p = ne(u);
          return p.includes("on") && p.includes("off");
        }),
        deviceById: (u) => i.find((p) => p.id === u),
        zones: c,
        problems: f,
        trace: r,
        note: l,
        now: Date.now(),
        onChange: (u) => {
          this.ruleDraft = { ...this.ruleDraft ?? e, rule: u };
        },
        onFocus: (u) => this.focusRuleField(u),
        onOk: () => this.commitRuleDraft(),
        onCancel: () => {
          this.dialog = null, this.ruleDraft = null;
        }
      });
    const h = {
      draft: e,
      inputDevices: i.filter(rs),
      lightSensors: i.filter((u) => u.props.kind === "illuminance_sensor"),
      lightUnit: (u) => {
        var v, w, b, y;
        const p = (w = (v = i.find((k) => k.id === u)) == null ? void 0 : v.bindings) == null ? void 0 : w.illuminance, m = p ? (b = this.liveStates) == null ? void 0 : b[p] : void 0;
        return (y = m == null ? void 0 : m.attributes) == null ? void 0 : y.unit_of_measurement;
      },
      actionDevices: i.filter((u) => ne(u).length > 0),
      deviceById: (u) => i.find((p) => p.id === u),
      // A Load control rule has no verdict, so it is never offered as a source (a rule that already reads one keeps its row).
      otherRules: this.rules.filter((u) => u.id !== o.id && !Ba(u)),
      ruleName: (u) => {
        var p;
        return (p = this.rules.find((m) => m.id === u)) == null ? void 0 : p.name;
      },
      zones: c,
      problems: f,
      trace: r,
      note: l,
      now: Date.now(),
      onChange: (u) => {
        this.ruleDraft = { ...this.ruleDraft ?? e, rule: u };
      },
      onFocus: (u) => this.focusRuleField(u),
      onUnit: (u, p) => {
        const m = this.ruleDraft ?? e;
        this.ruleDraft = { ...m, units: { ...m.units, [u]: p } };
      },
      onOk: () => this.commitRuleDraft(),
      onCancel: () => {
        this.dialog = null, this.ruleDraft = null;
      }
    };
    return Ba(o) ? ik({
      ...h,
      actionDevices: i.filter((u) => yn(u).length > 0),
      buttons: i.filter((u) => u.props.kind === "smart_button"),
      onFocus: (u) => this.focusRuleField(u, K0(u))
    }) : t0(h);
  }
  /** Deletes the rule a 'delete-rule' dialog asked about (undoable until the plan is saved). */
  confirmDeleteRule() {
    const e = this.dialog;
    this.dialog = null, (e == null ? void 0 : e.kind) === "delete-rule" && this.commitRules(xv(this.rules, e.id));
  }
  dropStaleSelection() {
    this.history && this.selection && !ss(this.history.current.level, this.selection, this.power) && (this.activeTool.cancel(), this.selection = null, this.fieldNotice = null);
  }
  /**
   * Delete/Backspace: remove the selected element (commit() drops the tool state and the selection). Not in the
   * Binding step; the Power step deletes power blocks and wires only.
   */
  deleteSelection() {
    const e = this.selection, n = this.level;
    return this.mode === "binding" || this.mode === "automation" || !e || !n || e.kind === "node" || !ss(n, e, this.power) ? !1 : this.mode === "power" ? this.deletePower(e) : e.kind === "powerBlock" || e.kind === "powerWire" ? !1 : e.kind === "device" ? (this.requestDeleteDevice(e.id), !0) : (this.commit(e.kind === "wall" ? Ar(n, e.id) : e.kind === "opening" ? hu(n, e.id) : Hu(n, e.id)), !0);
  }
  /** What deleting the device takes with it (Power blocks and wires, rules using it); null when it is not on the edited level. */
  deviceDelete(e) {
    const n = this.level, i = n == null ? void 0 : n.devices.find((a) => a.id === e);
    if (!n || !i) return null;
    const o = this.power, s = Os(n, o, e), r = new Set(s.power.blocks.map((a) => a.id)), l = new Set(s.power.wires.map((a) => a.id));
    return {
      name: i.name,
      unplaced: i.placement.mode === "none",
      blocksGone: o.blocks.filter((a) => !r.has(a.id)).length,
      wiresGone: o.wires.filter((a) => !l.has(a.id)).length,
      blocksKept: s.power.blocks.filter((a) => a.kind === "device" && a.deviceId === e).length,
      users: Cv(this.rules, e).map((a) => a.name)
    };
  }
  /**
   * Deletes a device (Delete / Backspace, the props Delete button). One that is not on the plan, has Power blocks / wires
   * or is used by a rule is deleted only after the 'delete-device' dialog: a stray Backspace must not take it unseen.
   */
  requestDeleteDevice(e) {
    const n = this.deviceDelete(e);
    !n || this.switching || (Ny(n) ? this.dialog = { kind: "delete-device", id: e } : this.removeDevice(e));
  }
  /** The device with its schematic edit, in one undo step. */
  removeDevice(e) {
    const n = this.level;
    if (!(n != null && n.devices.some((o) => o.id === e))) return;
    const i = Os(n, this.power, e);
    this.commit(i.level, i.power);
  }
  /** Deletes the device a 'delete-device' dialog asked about (undoable until the plan is saved). */
  confirmDeleteDevice() {
    const e = this.dialog;
    this.dialog = null, (e == null ? void 0 : e.kind) === "delete-device" && this.removeDevice(e.id);
  }
  /** Power step: the selected wire, or the selected block with its wires; the grid source stays (with a notice). */
  deletePower(e) {
    const n = this.power;
    if (e.kind === "powerWire")
      return this.commitPower(Qu(n, e.id)), !0;
    if (e.kind !== "powerBlock") return !1;
    const i = Ku(n, e.id);
    return i === n ? this.notice = d("power.gridKeep") : this.commitPower(i), !0;
  }
  /** Sets a transfer switch position live on the server (not saved with the plan); a failure shows as the notice. */
  setPowerPosition(e, n) {
    this.powerFeed.setPosition(e, n).catch((i) => {
      this.notice = Oe(i);
    });
  }
  undo() {
    !this.modal && !this.switching && this.step(() => {
      var e;
      return ((e = this.history) == null ? void 0 : e.undo()) ?? null;
    });
  }
  redo() {
    !this.modal && !this.switching && this.step(() => {
      var e;
      return ((e = this.history) == null ? void 0 : e.redo()) ?? null;
    });
  }
  /**
   * Undo / redo drop the selection, except in the Binding step (the selected device) and the Automation step (the
   * selected zone), which keep it while it exists; the field notice goes with a dropped selection.
   */
  step(e) {
    this.activeTool.cancel(), e() && this.save.markDirty();
    const n = this.selection, i = this.level, o = this.mode === "binding" || this.mode === "automation";
    this.selection = o && n && i && ss(i, n, this.power) ? n : null, this.selection || (this.fieldNotice = null), this.requestUpdate();
  }
  /** Wall type for the next wall; the thickness is independent and stays as it is. */
  setWallType(e) {
    this.wallType = e;
  }
  pickTool(e) {
    this.modal || (this.activeTool.cancel(), this.selection = null, this.notice = null, this.fieldNotice = null, e === "box" && (this.wallType = "bearing"), this.toolId = e, this.activeTool = Bs(e, this.ctx));
  }
  /**
   * Power step device list: arms a device for the Device tool (activated when another tool is on), so the
   * next canvas click places it; the "pick a device first" notice goes. The arm stays across tool switches; a
   * placement, leaving the step or opening another plan clears it.
   */
  armDevice(e) {
    this.toolId !== "power-device" && this.pickTool("power-device"), this.placeDeviceId = e, this.notice = null;
  }
  /** Wizard step switch: cancels the tool, clears the selection, activates the step's first tool. */
  setMode(e) {
    e === this.mode || this.modal || (this.mode === "power" && (this.placeDeviceId = null), this.automationsMenu = null, this.mode = e, this.pickTool(jr(e)[0]), (e === "binding" || e === "power") && this.haMeta.enter());
  }
  /** Selects a device (binding list, Next unbound device) and pans the plan to it when it is off-screen. */
  pickDevice(e) {
    const n = this.level, i = n == null ? void 0 : n.devices.find((s) => s.id === e);
    if (!n || !i) return;
    this.ctx.select({ kind: "device", id: e });
    const o = de(n, i);
    o && (this.view = ec(this.view, o.pt, this.size.w, this.size.h));
  }
  /** Selects a zone (zone list) and pans the plan to its label when it is off-screen. */
  pickZone(e) {
    const n = this.level, i = n == null ? void 0 : n.zones.find((s) => s.id === e);
    if (!n || !i) return;
    this.ctx.select({ kind: "zone", id: e });
    const o = Ou(n).get(e);
    o && (this.view = ec(this.view, o, this.size.w, this.size.h));
  }
  nextUnboundDevice() {
    var i;
    const e = this.level, n = e ? uv(e, ((i = this.selection) == null ? void 0 : i.kind) === "device" ? this.selection.id : null, this.bindStatus) : null;
    n && this.pickDevice(n);
  }
  // ---- view / pointer ----
  /** The canvas view of the active step: the Power step has its own, so the plan view is kept meanwhile. */
  get view() {
    return this.mode === "power" ? this.powerView : this.planView;
  }
  set view(e) {
    this.mode === "power" ? this.powerView = e : this.planView = e;
  }
  svgEl() {
    return this.renderRoot.querySelector("svg.plan");
  }
  toMm(e) {
    return xy(this.svgEl(), this.view, e);
  }
  /** Power step pointer move without a button: the block under the pointer (not a bus, wire or empty space) rests for the hint. */
  hintHover(e) {
    if (this.mode !== "power") return;
    const n = Ts(this.power, this.toMm(e), this.ctx.tolMm(), this.ctx.geo()), i = (n == null ? void 0 : n.kind) === "block" ? n.id : (n == null ? void 0 : n.kind) === "port" || (n == null ? void 0 : n.kind) === "chip" ? n.block : null;
    this.hint.move(i !== null && this.hint.meterCount(i) > 0 ? i : null);
  }
  /** The open hover hint over the canvas: its lines beside the hovered block (screen pixels of the canvas). */
  renderHint(e) {
    const n = this.hint.openId, i = this.hint.lines(e), o = n === null ? void 0 : this.power.blocks.find((f) => f.id === n);
    if (!i || !o) return $;
    const { x: s, y: r, scale: l } = this.view, a = Ne(o, this.ctx.geo(), this.power), c = l1({ x: (a.x - s) * l, y: (a.y - r) * l, w: a.w * l, h: a.h * l }, r1(i), this.size);
    return g`<div class="power-hint" role="tooltip" style=${`left:${c.left}px;top:${c.top}px`}>
      ${i.map((f) => g`<div class="line">${f}</div>`)}</div>`;
  }
  fit() {
    var e;
    this.planView = My(((e = this.level) == null ? void 0 : e.nodes) ?? [], this.size.w, this.size.h);
  }
  /** The whole schematic with a 40-unit margin, at most 150 %. */
  fitPower() {
    const e = zm(this.power, this.ctx.geo());
    e && (this.powerView = _y(e, this.size.w, this.size.h, 40, 1.5));
  }
  // ---- render ----
  renderDialog() {
    var e, n, i, o, s, r;
    return Ty({
      dialog: this.dialog,
      draft: this.pendingDraft,
      planId: ((e = this.plan) == null ? void 0 : e.id) ?? "",
      planName: ((n = this.plan) == null ? void 0 : n.name) ?? "",
      ruleName: ((i = this.dialog) == null ? void 0 : i.kind) === "delete-rule" ? ((o = this.rules.find((l) => l.id === this.dialog.id)) == null ? void 0 : o.name) ?? "" : "",
      ruleUsers: ((s = this.dialog) == null ? void 0 : s.kind) === "delete-rule" ? Sv(this.rules, this.dialog.id).map((l) => l.name) : [],
      device: ((r = this.dialog) == null ? void 0 : r.kind) === "delete-device" ? this.deviceDelete(this.dialog.id) : null,
      saving: this.save.state === "saving",
      message: this.save.errorMessage,
      restore: (l) => this.session.restoreDraft(l),
      discard: (l) => this.session.discardDraft(l),
      startNew: () => this.session.startNewPlan(),
      confirmDelete: () => {
        this.session.confirmDelete();
      },
      confirmDeleteRule: () => this.confirmDeleteRule(),
      confirmDeleteDevice: () => this.confirmDeleteDevice(),
      confirmSwitch: () => this.session.confirmSwitch(),
      overwrite: () => this.session.doOverwrite(),
      saveAsNew: () => this.session.doSaveAsNew(),
      close: () => {
        this.dialog = null;
      }
    });
  }
  render() {
    var p, m, v;
    if (!this.plan || !this.history)
      return g`<div class="center">${this.loadError ? g`<span>${d("load.error")}: ${this.loadError}</span>
            <button @click=${() => this.session.load()}>${d("action.retry")}</button>` : d("load.loading")}</div>`;
    const e = xw(!!((m = (p = this.hass) == null ? void 0 : p.themes) != null && m.darkMode)), n = this.history.current.level, i = this.activeTool.preview(), { x: o, y: s, scale: r } = this.view, l = Math.max(1, this.size.w) / r, a = Math.max(1, this.size.h) / r, c = this.save, f = this.mode === "power", h = Date.now(), u = this.liveStates;
    return g`
      <div class="ed${this.mode === "binding" ? ` binding${this.railCollapsed ? " rail-off" : ""}` : f ? " power" : this.mode === "automation" ? " automation" : ""}"
        style=${vy(e)} ?data-update=${this.updateCheck.serverVersion !== null}
        @click=${this.refocus} @change=${this.refocusAfterChange}>
        ${this.updateCheck.serverVersion === null ? $ : g`<div class="update-bar" role="status">
          <span>${d("update.notice").replace("{version}", this.updateCheck.serverVersion)}</span>
          <button data-action="reload" @click=${() => this.reloadPage()}>${d("update.reload")}</button></div>`}
        ${iv({
      steps: lv({
        mode: this.mode,
        level: n,
        status: this.bindStatus,
        power: this.power,
        rules: this.rules.length,
        planName: this.plan.name,
        onRename: (w) => {
          this.plan = { ...this.plan, name: w }, c.markDirty();
        },
        onMode: (w) => this.setMode(w)
      }),
      planId: this.plan.id,
      plans: this.session.planOptions(),
      canUndo: this.history.canUndo,
      canRedo: this.history.canRedo,
      saveState: c.state,
      dirty: c.dirty,
      errorMessage: c.errorMessage,
      lead: this.narrow ? g`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : $,
      onPickPlan: (w) => this.session.pickPlan(w),
      onNewPlan: () => this.session.requestNewPlan(),
      onDeletePlan: () => this.session.requestDelete(),
      busy: this.deleting || this.switching,
      onUndo: () => this.undo(),
      onRedo: () => this.redo(),
      onSave: () => this.session.doSave()
    })}
        ${dy(this, n)}
        ${fy(this, n)}
        <div class="canvas">
          <svg class="plan" xmlns="http://www.w3.org/2000/svg" viewBox=${`${o} ${s} ${l} ${a}`}
            preserveAspectRatio="xMinYMin meet" style=${`background:${e.background}`}
            @pointerdown=${this.input.pointerDown} @pointermove=${this.input.pointerMove}
            @pointerup=${this.input.pointerUp} @pointercancel=${this.input.pointerAbort} @pointerleave=${() => this.hint.hide()}
            @lostpointercapture=${this.input.pointerAbort} @dblclick=${this.input.dblClick} @wheel=${this.input.wheel} @contextmenu=${(w) => w.preventDefault()}>
            ${this.grid ? Ly(this.view, l, a, e, f ? 0.1 : 1) : $}
            ${this.mode === "power" ? Zg(this.power, {
      palette: e,
      selection: this.selection,
      preview: i,
      scale: r,
      frame: this.powerFeed.frame,
      geo: this.ctx.geo()
    }) : $w(n, {
      palette: e,
      selection: this.selection,
      preview: i,
      scale: r,
      mode: this.mode,
      showCones: this.cones,
      bindingStatus: this.bindStatus,
      containerState: (w) => this.feed.stateOf(w),
      live: (w) => ki(w, u),
      bubbles: (w) => {
        const b = ki(w, u), y = this.events.event(w.id, h);
        return {
          shown: [...By(this.session.savedRules, (k) => this.rulesFeed.trace(k), w.id), ...wd(b, w, h), ...y ? [{ text: y.text, tone: y.tone, key: y.at }] : []],
          leaving: this.events.leaving(w.id, h)
        };
      }
    })}
            ${i.tracker ? by(i.tracker, {
      palette: e,
      scale: r,
      mode: this.toolId === "box" ? "box" : "wall",
      live: wy(i, this.toolId === "box" ? "box" : "wall", this.boxMeasure, this.thickness)
    }) : $}
          </svg>
          ${f ? this.renderHint(h) : $}
          ${this.pendingDraft && ((v = this.dialog) == null ? void 0 : v.kind) !== "restore" ? Oy({
      savedAt: this.pendingDraft.savedAt,
      busy: this.session.busy(),
      ...this.pendingDraft.planId === this.plan.id ? {} : { orphanName: this.pendingDraft.plan.name },
      onRestore: () => this.session.restoreDraft(this.pendingDraft),
      onDiscard: () => this.session.discardDraft(this.pendingDraft)
    }) : $}
        </div>
        ${gy({
      grid: this.grid,
      zoomPct: Math.round(r * (f ? 100 : 1e3)),
      snap: i.snap && i.snap.kind !== "none" ? d(`snap.${i.snap.kind}`) : null,
      onGrid: (w) => {
        this.grid = w;
      },
      cones: this.cones,
      onCones: (w) => {
        this.cones = w;
      },
      tool: this.toolId,
      zoneMethod: this.nextObj.zone.method,
      power: f
    })}
        ${this.automationsMenu ? uy(this.automationsMenu, (w) => this.pickAutomation(w), () => this.closeAutomationsMenu()) : $}
        ${this.renderDialog()}
        ${this.renderRuleDialogNow()}
      </div>`;
  }
};
ul.styles = $y;
let G = ul;
Y([
  Xe({ attribute: !1 })
], G.prototype, "hass");
Y([
  Xe({ type: Boolean })
], G.prototype, "narrow");
Y([
  Xe({ attribute: !1 })
], G.prototype, "panel");
Y([
  X()
], G.prototype, "plan");
Y([
  X()
], G.prototype, "automationsMenu");
Y([
  X()
], G.prototype, "loadError");
Y([
  X()
], G.prototype, "selection");
Y([
  X()
], G.prototype, "toolId");
Y([
  X()
], G.prototype, "wallType");
Y([
  X()
], G.prototype, "thickness");
Y([
  X()
], G.prototype, "boxMeasure");
Y([
  X()
], G.prototype, "grid");
Y([
  X()
], G.prototype, "mode");
Y([
  X()
], G.prototype, "bindFilter");
Y([
  X()
], G.prototype, "bindQuery");
Y([
  X()
], G.prototype, "railCollapsed");
Y([
  X()
], G.prototype, "showAll");
Y([
  X()
], G.prototype, "zoneQuery");
Y([
  X()
], G.prototype, "cones");
Y([
  X()
], G.prototype, "nextProps");
Y([
  X()
], G.prototype, "nextObj");
Y([
  X()
], G.prototype, "planView");
Y([
  X()
], G.prototype, "powerView");
Y([
  X()
], G.prototype, "placeDeviceId");
Y([
  X()
], G.prototype, "size");
Y([
  X()
], G.prototype, "dialog");
Y([
  X()
], G.prototype, "notice");
Y([
  X()
], G.prototype, "fieldNotice");
Y([
  X()
], G.prototype, "pendingDraft");
Y([
  X()
], G.prototype, "ruleDraft");
Y([
  X()
], G.prototype, "plans");
Y([
  X()
], G.prototype, "deleting");
Y([
  X()
], G.prototype, "switching");
customElements.get("plan-studio-panel") || customElements.define("plan-studio-panel", G);
export {
  G as PlanStudioPanel
};
