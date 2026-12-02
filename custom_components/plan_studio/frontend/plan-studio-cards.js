/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const We = globalThis, Ut = We.ShadowRoot && (We.ShadyCSS === void 0 || We.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Wt = Symbol(), tn = /* @__PURE__ */ new WeakMap();
let di = class {
  constructor(e, t, n) {
    if (this._$cssResult$ = !0, n !== Wt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Ut && e === void 0) {
      const n = t !== void 0 && t.length === 1;
      n && (e = tn.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && tn.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const as = (i) => new di(typeof i == "string" ? i : i + "", void 0, Wt), $e = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((n, s, o) => n + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + i[o + 1], i[0]);
  return new di(t, i, Wt);
}, cs = (i, e) => {
  if (Ut) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const n = document.createElement("style"), s = We.litNonce;
    s !== void 0 && n.setAttribute("nonce", s), n.textContent = t.cssText, i.appendChild(n);
  }
}, nn = Ut ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const n of e.cssRules) t += n.cssText;
  return as(t);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: us, defineProperty: hs, getOwnPropertyDescriptor: ds, getOwnPropertyNames: fs, getOwnPropertySymbols: ps, getPrototypeOf: gs } = Object, te = globalThis, sn = te.trustedTypes, ms = sn ? sn.emptyScript : "", ut = te.reactiveElementPolyfillSupport, Ae = (i, e) => i, kt = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? ms : null;
      break;
    case Object:
    case Array:
      i = i == null ? i : JSON.stringify(i);
  }
  return i;
}, fromAttribute(i, e) {
  let t = i;
  switch (e) {
    case Boolean:
      t = i !== null;
      break;
    case Number:
      t = i === null ? null : Number(i);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(i);
      } catch {
        t = null;
      }
  }
  return t;
} }, fi = (i, e) => !us(i, e), on = { attribute: !0, type: String, converter: kt, reflect: !1, useDefault: !1, hasChanged: fi };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), te.litPropertyMetadata ?? (te.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let me = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = on) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const n = Symbol(), s = this.getPropertyDescriptor(e, n, t);
      s !== void 0 && hs(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, n) {
    const { get: s, set: o } = ds(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: s, set(r) {
      const l = s == null ? void 0 : s.call(this);
      o == null || o.call(this, r), this.requestUpdate(e, l, n);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? on;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Ae("elementProperties"))) return;
    const e = gs(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Ae("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Ae("properties"))) {
      const t = this.properties, n = [...fs(t), ...ps(t)];
      for (const s of n) this.createProperty(s, t[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [n, s] of t) this.elementProperties.set(n, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, n] of this.elementProperties) {
      const s = this._$Eu(t, n);
      s !== void 0 && this._$Eh.set(s, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const n = new Set(e.flat(1 / 0).reverse());
      for (const s of n) t.unshift(nn(s));
    } else e !== void 0 && t.push(nn(e));
    return t;
  }
  static _$Eu(e, t) {
    const n = t.attribute;
    return n === !1 ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((t) => t(this));
  }
  addController(e) {
    var t;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((t = e.hostConnected) == null || t.call(e));
  }
  removeController(e) {
    var t;
    (t = this._$EO) == null || t.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return cs(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var n;
      return (n = t.hostConnected) == null ? void 0 : n.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var n;
      return (n = t.hostDisconnected) == null ? void 0 : n.call(t);
    });
  }
  attributeChangedCallback(e, t, n) {
    this._$AK(e, n);
  }
  _$ET(e, t) {
    var o;
    const n = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, n);
    if (s !== void 0 && n.reflect === !0) {
      const r = (((o = n.converter) == null ? void 0 : o.toAttribute) !== void 0 ? n.converter : kt).toAttribute(t, n.type);
      this._$Em = e, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var o, r;
    const n = this.constructor, s = n._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const l = n.getPropertyOptions(s), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((o = l.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? l.converter : kt;
      this._$Em = s;
      const u = a.fromAttribute(t, l.type);
      this[s] = u ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(e, t, n, s = !1, o) {
    var r;
    if (e !== void 0) {
      const l = this.constructor;
      if (s === !1 && (o = this[e]), n ?? (n = l.getPropertyOptions(e)), !((n.hasChanged ?? fi)(o, t) || n.useDefault && n.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(l._$Eu(e, n)))) return;
      this.C(e, t, n);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: n, reflect: s, wrapped: o }, r) {
    n && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), o !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var n;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [o, r] of this._$Ep) this[o] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [o, r] of s) {
        const { wrapped: l } = r, a = this[o];
        l !== !0 || this._$AL.has(o) || a === void 0 || this.C(o, void 0, r, a);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (n = this._$EO) == null || n.forEach((s) => {
        var o;
        return (o = s.hostUpdate) == null ? void 0 : o.call(s);
      }), this.update(t)) : this._$EM();
    } catch (s) {
      throw e = !1, this._$EM(), s;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((n) => {
      var s;
      return (s = n.hostUpdated) == null ? void 0 : s.call(n);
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
    this._$Eq && (this._$Eq = this._$Eq.forEach((t) => this._$ET(t, this[t]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
me.elementStyles = [], me.shadowRootOptions = { mode: "open" }, me[Ae("elementProperties")] = /* @__PURE__ */ new Map(), me[Ae("finalized")] = /* @__PURE__ */ new Map(), ut == null || ut({ ReactiveElement: me }), (te.reactiveElementVersions ?? (te.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Me = globalThis, rn = (i) => i, je = Me.trustedTypes, ln = je ? je.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, pi = "$lit$", Q = `lit$${Math.random().toFixed(9).slice(2)}$`, gi = "?" + Q, ws = `<${gi}>`, fe = document, Le = () => fe.createComment(""), Oe = (i) => i === null || typeof i != "object" && typeof i != "function", Ht = Array.isArray, bs = (i) => Ht(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", ht = `[ 	
\f\r]`, _e = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, an = /-->/g, cn = />/g, oe = RegExp(`>|${ht}(?:([^\\s"'>=/]+)(${ht}*=${ht}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), un = /'/g, hn = /"/g, mi = /^(?:script|style|textarea|title)$/i, wi = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), C = wi(1), y = wi(2), j = Symbol.for("lit-noChange"), b = Symbol.for("lit-nothing"), dn = /* @__PURE__ */ new WeakMap(), ae = fe.createTreeWalker(fe, 129);
function bi(i, e) {
  if (!Ht(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ln !== void 0 ? ln.createHTML(e) : e;
}
const ys = (i, e) => {
  const t = i.length - 1, n = [];
  let s, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = _e;
  for (let l = 0; l < t; l++) {
    const a = i[l];
    let u, f, c = -1, h = 0;
    for (; h < a.length && (r.lastIndex = h, f = r.exec(a), f !== null); ) h = r.lastIndex, r === _e ? f[1] === "!--" ? r = an : f[1] !== void 0 ? r = cn : f[2] !== void 0 ? (mi.test(f[2]) && (s = RegExp("</" + f[2], "g")), r = oe) : f[3] !== void 0 && (r = oe) : r === oe ? f[0] === ">" ? (r = s ?? _e, c = -1) : f[1] === void 0 ? c = -2 : (c = r.lastIndex - f[2].length, u = f[1], r = f[3] === void 0 ? oe : f[3] === '"' ? hn : un) : r === hn || r === un ? r = oe : r === an || r === cn ? r = _e : (r = oe, s = void 0);
    const d = r === oe && i[l + 1].startsWith("/>") ? " " : "";
    o += r === _e ? a + ws : c >= 0 ? (n.push(u), a.slice(0, c) + pi + a.slice(c) + Q + d) : a + Q + (c === -2 ? l : d);
  }
  return [bi(i, o + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), n];
};
class Pe {
  constructor({ strings: e, _$litType$: t }, n) {
    let s;
    this.parts = [];
    let o = 0, r = 0;
    const l = e.length - 1, a = this.parts, [u, f] = ys(e, t);
    if (this.el = Pe.createElement(u, n), ae.currentNode = this.el.content, t === 2 || t === 3) {
      const c = this.el.content.firstChild;
      c.replaceWith(...c.childNodes);
    }
    for (; (s = ae.nextNode()) !== null && a.length < l; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const c of s.getAttributeNames()) if (c.endsWith(pi)) {
          const h = f[r++], d = s.getAttribute(c).split(Q), p = /([.?@])?(.*)/.exec(h);
          a.push({ type: 1, index: o, name: p[2], strings: d, ctor: p[1] === "." ? $s : p[1] === "?" ? xs : p[1] === "@" ? ks : nt }), s.removeAttribute(c);
        } else c.startsWith(Q) && (a.push({ type: 6, index: o }), s.removeAttribute(c));
        if (mi.test(s.tagName)) {
          const c = s.textContent.split(Q), h = c.length - 1;
          if (h > 0) {
            s.textContent = je ? je.emptyScript : "";
            for (let d = 0; d < h; d++) s.append(c[d], Le()), ae.nextNode(), a.push({ type: 2, index: ++o });
            s.append(c[h], Le());
          }
        }
      } else if (s.nodeType === 8) if (s.data === gi) a.push({ type: 2, index: o });
      else {
        let c = -1;
        for (; (c = s.data.indexOf(Q, c + 1)) !== -1; ) a.push({ type: 7, index: o }), c += Q.length - 1;
      }
      o++;
    }
  }
  static createElement(e, t) {
    const n = fe.createElement("template");
    return n.innerHTML = e, n;
  }
}
function ye(i, e, t = i, n) {
  var r, l;
  if (e === j) return e;
  let s = n !== void 0 ? (r = t._$Co) == null ? void 0 : r[n] : t._$Cl;
  const o = Oe(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((l = s == null ? void 0 : s._$AO) == null || l.call(s, !1), o === void 0 ? s = void 0 : (s = new o(i), s._$AT(i, t, n)), n !== void 0 ? (t._$Co ?? (t._$Co = []))[n] = s : t._$Cl = s), s !== void 0 && (e = ye(i, s._$AS(i, e.values), s, n)), e;
}
class vs {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: n } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? fe).importNode(t, !0);
    ae.currentNode = s;
    let o = ae.nextNode(), r = 0, l = 0, a = n[0];
    for (; a !== void 0; ) {
      if (r === a.index) {
        let u;
        a.type === 2 ? u = new tt(o, o.nextSibling, this, e) : a.type === 1 ? u = new a.ctor(o, a.name, a.strings, this, e) : a.type === 6 && (u = new _s(o, this, e)), this._$AV.push(u), a = n[++l];
      }
      r !== (a == null ? void 0 : a.index) && (o = ae.nextNode(), r++);
    }
    return ae.currentNode = fe, s;
  }
  p(e) {
    let t = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(e, n, t), t += n.strings.length - 2) : n._$AI(e[t])), t++;
  }
}
let tt = class yi {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, n, s) {
    this.type = 2, this._$AH = b, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = ye(this, e, t), Oe(e) ? e === b || e == null || e === "" ? (this._$AH !== b && this._$AR(), this._$AH = b) : e !== this._$AH && e !== j && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : bs(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== b && Oe(this._$AH) ? this._$AA.nextSibling.data = e : this.T(fe.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var o;
    const { values: t, _$litType$: n } = e, s = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Pe.createElement(bi(n.h, n.h[0]), this.options)), n);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(t);
    else {
      const r = new vs(s, this), l = r.u(this.options);
      r.p(t), this.T(l), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = dn.get(e.strings);
    return t === void 0 && dn.set(e.strings, t = new Pe(e)), t;
  }
  k(e) {
    Ht(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let n, s = 0;
    for (const o of e) s === t.length ? t.push(n = new yi(this.O(Le()), this.O(Le()), this, this.options)) : n = t[s], n._$AI(o), s++;
    s < t.length && (this._$AR(n && n._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = rn(e).nextSibling;
      rn(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
};
class nt {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, n, s, o) {
    this.type = 1, this._$AH = b, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = o, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = b;
  }
  _$AI(e, t = this, n, s) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) e = ye(this, e, t, 0), r = !Oe(e) || e !== this._$AH && e !== j, r && (this._$AH = e);
    else {
      const l = e;
      let a, u;
      for (e = o[0], a = 0; a < o.length - 1; a++) u = ye(this, l[n + a], t, a), u === j && (u = this._$AH[a]), r || (r = !Oe(u) || u !== this._$AH[a]), u === b ? e = b : e !== b && (e += (u ?? "") + o[a + 1]), this._$AH[a] = u;
    }
    r && !s && this.j(e);
  }
  j(e) {
    e === b ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class $s extends nt {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === b ? void 0 : e;
  }
}
class xs extends nt {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== b);
  }
}
let ks = class extends nt {
  constructor(e, t, n, s, o) {
    super(e, t, n, s, o), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = ye(this, e, t, 0) ?? b) === j) return;
    const n = this._$AH, s = e === b && n !== b || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, o = e !== b && (n === b || s);
    s && this.element.removeEventListener(this.name, this, n), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
};
class _s {
  constructor(e, t, n) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    ye(this, e);
  }
}
const Ss = { I: tt }, dt = Me.litHtmlPolyfillSupport;
dt == null || dt(Pe, tt), (Me.litHtmlVersions ?? (Me.litHtmlVersions = [])).push("3.3.3");
const Es = (i, e, t) => {
  const n = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = n._$litPart$;
  if (s === void 0) {
    const o = (t == null ? void 0 : t.renderBefore) ?? null;
    n._$litPart$ = s = new tt(e.insertBefore(Le(), o), o, void 0, t ?? {});
  }
  return s._$AI(i), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const he = globalThis;
let de = class extends me {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var t;
    const e = super.createRenderRoot();
    return (t = this.renderOptions).renderBefore ?? (t.renderBefore = e.firstChild), e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Es(t, this.renderRoot, this.renderOptions);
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
    return j;
  }
};
var hi;
de._$litElement$ = !0, de.finalized = !0, (hi = he.litElementHydrateSupport) == null || hi.call(he, { LitElement: de });
const ft = he.litElementPolyfillSupport;
ft == null || ft({ LitElement: de });
(he.litElementVersions ?? (he.litElementVersions = [])).push("4.2.2");
async function As(i) {
  return (await i.sendMessagePromise({ type: "plan_studio/view/plans" })).plans;
}
async function vi(i, e, t, n) {
  await i.sendMessagePromise({
    type: "plan_studio/device/command",
    plan_id: e,
    device_id: t,
    do: n
  });
}
async function Ms(i, e, t, n) {
  await i.sendMessagePromise({
    type: "plan_studio/rule/press",
    plan_id: e,
    rule_id: t,
    do: n
  });
}
const Ge = { role: "power", domains: ["sensor"], deviceClasses: ["power"], units: ["W", "kW"], primary: !1 }, Ls = { role: "voltage", domains: ["sensor"], deviceClasses: ["voltage"], units: ["V", "kV", "mV"], primary: !1 }, Os = { ...Ge, role: "power_in" }, Ps = { ...Ge, role: "power_out" }, Cs = { role: "sun", domains: ["sun"], primary: !0 }, pt = (i) => ({
  role: i,
  domains: ["event", "sensor"],
  plainDomains: ["sensor"],
  categories: ["diagnostic"],
  primary: !0
}), Is = {
  ceiling_light: [{ role: "control", domains: ["light", "switch"], primary: !0 }],
  wall_light: [{ role: "control", domains: ["light", "switch"], primary: !0 }],
  motion_sensor: [{ role: "motion", domains: ["binary_sensor"], deviceClasses: ["occupancy", "motion", "presence"], primary: !0 }],
  illuminance_sensor: [
    { role: "illuminance", domains: ["sensor"], deviceClasses: ["illuminance"], units: ["lx"], primary: !0 },
    // Fallback while the lux reading is unusable; one of illuminance / sun is enough (see PRIMARY_MODE).
    Cs
  ],
  climate_sensor: [
    { role: "temperature", domains: ["sensor"], deviceClasses: ["temperature"], units: ["°C", "°F"], primary: !0 },
    { role: "humidity", domains: ["sensor"], deviceClasses: ["humidity"], units: ["%"], primary: !0 }
  ],
  wall_switch: [{ role: "state", domains: ["switch", "light", "binary_sensor"], primary: !0 }],
  valve: [{ role: "state", domains: ["valve", "switch"], primary: !0 }],
  leak_sensor: [{ role: "leak", domains: ["binary_sensor"], deviceClasses: ["moisture"], primary: !0 }],
  // Active roles depend on the flags: see activeRoleSpecs.
  smart_button: [pt("on"), pt("off"), pt("auto")],
  socket: [{ role: "control", domains: ["switch"], primary: !0 }, Ge],
  // Fixed by the device (virtual.<id>, see virtualEntity); never chosen, so the Binding step shows no field for it.
  virtual_switch: [{ role: "control", domains: ["virtual"], primary: !0 }],
  // Announcements: the integration binds a speaker strictly to a player and an optional voice (needed to say text); a phone binds
  // no entity (its notify service is a prop).
  speaker: [{ role: "player", domains: ["media_player"], primary: !0 }, { role: "voice", domains: ["tts"], primary: !1 }],
  phone: [],
  exhaust_fan: [{ role: "control", domains: ["switch", "fan"], primary: !0 }],
  // Every role optional (a dummy has none); active roles depend on the inverter flag: see activeRoleSpecs.
  equipment: [{ role: "control", domains: ["switch"], primary: !1 }, Ge, Ls, Os, Ps]
};
function it(i) {
  const e = i.props, t = Is[e.kind];
  if (e.kind === "smart_button")
    return t.filter(({ role: n }) => n === "off" ? e.separateOff : n === "auto" ? e.autoEnabled : !0);
  if (e.kind === "equipment") {
    const n = !!e.inverter;
    return t.filter(({ role: s }) => s === "power" ? !n : s === "power_in" || s === "power_out" ? n : !0);
  }
  return t;
}
class ie {
  constructor(e, t) {
    this.next = null, this.key = e, this.data = t, this.left = null, this.right = null;
  }
}
function Ts(i, e) {
  return i > e ? 1 : i < e ? -1 : 0;
}
function J(i, e, t) {
  const n = new ie(null, null);
  let s = n, o = n;
  for (; ; ) {
    const r = t(i, e.key);
    if (r < 0) {
      if (e.left === null) break;
      if (t(i, e.left.key) < 0) {
        const l = e.left;
        if (e.left = l.right, l.right = e, e = l, e.left === null) break;
      }
      o.left = e, o = e, e = e.left;
    } else if (r > 0) {
      if (e.right === null) break;
      if (t(i, e.right.key) > 0) {
        const l = e.right;
        if (e.right = l.left, l.left = e, e = l, e.right === null) break;
      }
      s.right = e, s = e, e = e.right;
    } else break;
  }
  return s.right = e.left, o.left = e.right, e.left = n.right, e.right = n.left, e;
}
function gt(i, e, t, n) {
  const s = new ie(i, e);
  if (t === null)
    return s.left = s.right = null, s;
  t = J(i, t, n);
  const o = n(i, t.key);
  return o < 0 ? (s.left = t.left, s.right = t, t.left = null) : o >= 0 && (s.right = t.right, s.left = t, t.right = null), s;
}
function fn(i, e, t) {
  let n = null, s = null;
  if (e) {
    e = J(i, e, t);
    const o = t(e.key, i);
    o === 0 ? (n = e.left, s = e.right) : o < 0 ? (s = e.right, e.right = null, n = e) : (n = e.left, e.left = null, s = e);
  }
  return { left: n, right: s };
}
function Ns(i, e, t) {
  return e === null ? i : (i === null || (e = J(i.key, e, t), e.left = i), e);
}
function _t(i, e, t, n, s) {
  if (i) {
    n(`${e}${t ? "└── " : "├── "}${s(i)}
`);
    const o = e + (t ? "    " : "│   ");
    i.left && _t(i.left, o, !1, n, s), i.right && _t(i.right, o, !0, n, s);
  }
}
class Vt {
  constructor(e = Ts) {
    this._root = null, this._size = 0, this._comparator = e;
  }
  /**
   * Inserts a key, allows duplicates
   */
  insert(e, t) {
    return this._size++, this._root = gt(e, t, this._root, this._comparator);
  }
  /**
   * Adds a key, if it is not present in the tree
   */
  add(e, t) {
    const n = new ie(e, t);
    this._root === null && (n.left = n.right = null, this._size++, this._root = n);
    const s = this._comparator, o = J(e, this._root, s), r = s(e, o.key);
    return r === 0 ? this._root = o : (r < 0 ? (n.left = o.left, n.right = o, o.left = null) : r > 0 && (n.right = o.right, n.left = o, o.right = null), this._size++, this._root = n), this._root;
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
  _remove(e, t, n) {
    let s;
    return t === null ? null : (t = J(e, t, n), n(e, t.key) === 0 ? (t.left === null ? s = t.right : (s = J(e, t.left, n), s.right = t.right), this._size--, s) : t);
  }
  /**
   * Removes and returns the node with smallest key
   */
  pop() {
    let e = this._root;
    if (e) {
      for (; e.left; ) e = e.left;
      return this._root = J(e.key, this._root, this._comparator), this._root = this._remove(e.key, this._root, this._comparator), { key: e.key, data: e.data };
    }
    return null;
  }
  /**
   * Find without splaying
   */
  findStatic(e) {
    let t = this._root;
    const n = this._comparator;
    for (; t; ) {
      const s = n(e, t.key);
      if (s === 0) return t;
      s < 0 ? t = t.left : t = t.right;
    }
    return null;
  }
  find(e) {
    return this._root && (this._root = J(e, this._root, this._comparator), this._comparator(e, this._root.key) !== 0) ? null : this._root;
  }
  contains(e) {
    let t = this._root;
    const n = this._comparator;
    for (; t; ) {
      const s = n(e, t.key);
      if (s === 0) return !0;
      s < 0 ? t = t.left : t = t.right;
    }
    return !1;
  }
  forEach(e, t) {
    let n = this._root;
    const s = [];
    let o = !1;
    for (; !o; )
      n !== null ? (s.push(n), n = n.left) : s.length !== 0 ? (n = s.pop(), e.call(t, n), n = n.right) : o = !0;
    return this;
  }
  /**
   * Walk key range from `low` to `high`. Stops if `fn` returns a value.
   */
  range(e, t, n, s) {
    const o = [], r = this._comparator;
    let l = this._root, a;
    for (; o.length !== 0 || l; )
      if (l)
        o.push(l), l = l.left;
      else {
        if (l = o.pop(), a = r(l.key, t), a > 0)
          break;
        if (r(l.key, e) >= 0 && n.call(s, l))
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
    return this.forEach(({ key: t }) => {
      e.push(t);
    }), e;
  }
  /**
   * Returns array of all the data in the nodes
   */
  values() {
    const e = [];
    return this.forEach(({ data: t }) => {
      e.push(t);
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
    let t = this._root, n = !1, s = 0;
    const o = [];
    for (; !n; )
      if (t)
        o.push(t), t = t.left;
      else if (o.length > 0) {
        if (t = o.pop(), s === e) return t;
        s++, t = t.right;
      } else n = !0;
    return null;
  }
  next(e) {
    let t = this._root, n = null;
    if (e.right) {
      for (n = e.right; n.left; ) n = n.left;
      return n;
    }
    const s = this._comparator;
    for (; t; ) {
      const o = s(e.key, t.key);
      if (o === 0) break;
      o < 0 ? (n = t, t = t.left) : t = t.right;
    }
    return n;
  }
  prev(e) {
    let t = this._root, n = null;
    if (e.left !== null) {
      for (n = e.left; n.right; ) n = n.right;
      return n;
    }
    const s = this._comparator;
    for (; t; ) {
      const o = s(e.key, t.key);
      if (o === 0) break;
      o < 0 ? t = t.left : (n = t, t = t.right);
    }
    return n;
  }
  clear() {
    return this._root = null, this._size = 0, this;
  }
  toList() {
    return Rs(this._root);
  }
  /**
   * Bulk-load items. Both array have to be same size
   */
  load(e, t = [], n = !1) {
    let s = e.length;
    const o = this._comparator;
    if (n && At(e, t, 0, s - 1, o), this._root === null)
      this._root = St(e, t, 0, s), this._size = s;
    else {
      const r = Fs(
        this.toList(),
        Ds(e, t),
        o
      );
      s = this._size + s, this._root = Et({ head: r }, 0, s);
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
  toString(e = (t) => String(t.key)) {
    const t = [];
    return _t(this._root, "", !0, (n) => t.push(n), e), t.join("");
  }
  update(e, t, n) {
    const s = this._comparator;
    let { left: o, right: r } = fn(e, this._root, s);
    s(e, t) < 0 ? r = gt(t, n, r, s) : o = gt(t, n, o, s), this._root = Ns(o, r, s);
  }
  split(e) {
    return fn(e, this._root, this._comparator);
  }
  *[Symbol.iterator]() {
    let e = this._root;
    const t = [];
    let n = !1;
    for (; !n; )
      e !== null ? (t.push(e), e = e.left) : t.length !== 0 ? (e = t.pop(), yield e, e = e.right) : n = !0;
  }
}
function St(i, e, t, n) {
  const s = n - t;
  if (s > 0) {
    const o = t + Math.floor(s / 2), r = i[o], l = e[o], a = new ie(r, l);
    return a.left = St(i, e, t, o), a.right = St(i, e, o + 1, n), a;
  }
  return null;
}
function Ds(i, e) {
  const t = new ie(null, null);
  let n = t;
  for (let s = 0; s < i.length; s++)
    n = n.next = new ie(i[s], e[s]);
  return n.next = null, t.next;
}
function Rs(i) {
  let e = i;
  const t = [];
  let n = !1;
  const s = new ie(null, null);
  let o = s;
  for (; !n; )
    e ? (t.push(e), e = e.left) : t.length > 0 ? (e = o = o.next = t.pop(), e = e.right) : n = !0;
  return o.next = null, s.next;
}
function Et(i, e, t) {
  const n = t - e;
  if (n > 0) {
    const s = e + Math.floor(n / 2), o = Et(i, e, s), r = i.head;
    return r.left = o, i.head = i.head.next, r.right = Et(i, s + 1, t), r;
  }
  return null;
}
function Fs(i, e, t) {
  const n = new ie(null, null);
  let s = n, o = i, r = e;
  for (; o !== null && r !== null; )
    t(o.key, r.key) < 0 ? (s.next = o, o = o.next) : (s.next = r, r = r.next), s = s.next;
  return o !== null ? s.next = o : r !== null && (s.next = r), n.next;
}
function At(i, e, t, n, s) {
  if (t >= n) return;
  const o = i[t + n >> 1];
  let r = t - 1, l = n + 1;
  for (; ; ) {
    do
      r++;
    while (s(i[r], o) < 0);
    do
      l--;
    while (s(i[l], o) > 0);
    if (r >= l) break;
    let a = i[r];
    i[r] = i[l], i[l] = a, a = e[r], e[r] = e[l], e[l] = a;
  }
  At(i, e, t, l, s), At(i, e, l + 1, n, s);
}
const Z = 11102230246251565e-32, R = 134217729, Bs = (3 + 8 * Z) * Z;
function mt(i, e, t, n, s) {
  let o, r, l, a, u = e[0], f = n[0], c = 0, h = 0;
  f > u == f > -u ? (o = u, u = e[++c]) : (o = f, f = n[++h]);
  let d = 0;
  if (c < i && h < t)
    for (f > u == f > -u ? (r = u + o, l = o - (r - u), u = e[++c]) : (r = f + o, l = o - (r - f), f = n[++h]), o = r, l !== 0 && (s[d++] = l); c < i && h < t; )
      f > u == f > -u ? (r = o + u, a = r - o, l = o - (r - a) + (u - a), u = e[++c]) : (r = o + f, a = r - o, l = o - (r - a) + (f - a), f = n[++h]), o = r, l !== 0 && (s[d++] = l);
  for (; c < i; )
    r = o + u, a = r - o, l = o - (r - a) + (u - a), u = e[++c], o = r, l !== 0 && (s[d++] = l);
  for (; h < t; )
    r = o + f, a = r - o, l = o - (r - a) + (f - a), f = n[++h], o = r, l !== 0 && (s[d++] = l);
  return (o !== 0 || d === 0) && (s[d++] = o), d;
}
function zs(i, e) {
  let t = e[0];
  for (let n = 1; n < i; n++) t += e[n];
  return t;
}
function m(i) {
  return new Float64Array(i);
}
const Us = (3 + 16 * Z) * Z, Ws = (2 + 12 * Z) * Z, Hs = (9 + 64 * Z) * Z * Z, ge = m(4), pn = m(8), gn = m(12), mn = m(16), F = m(4);
function Vs(i, e, t, n, s, o, r) {
  let l, a, u, f, c, h, d, p, g, v, w, k, A, E, $, _, P, I;
  const N = i - s, D = t - s, z = e - o, U = n - o;
  E = N * U, h = R * N, d = h - (h - N), p = N - d, h = R * U, g = h - (h - U), v = U - g, $ = p * v - (E - d * g - p * g - d * v), _ = z * D, h = R * z, d = h - (h - z), p = z - d, h = R * D, g = h - (h - D), v = D - g, P = p * v - (_ - d * g - p * g - d * v), w = $ - P, c = $ - w, ge[0] = $ - (w + c) + (c - P), k = E + w, c = k - E, A = E - (k - c) + (w - c), w = A - _, c = A - w, ge[1] = A - (w + c) + (c - _), I = k + w, c = I - k, ge[2] = k - (I - c) + (w - c), ge[3] = I;
  let Y = zs(4, ge), ke = Ws * r;
  if (Y >= ke || -Y >= ke || (c = i - N, l = i - (N + c) + (c - s), c = t - D, u = t - (D + c) + (c - s), c = e - z, a = e - (z + c) + (c - o), c = n - U, f = n - (U + c) + (c - o), l === 0 && a === 0 && u === 0 && f === 0) || (ke = Hs * r + Bs * Math.abs(Y), Y += N * f + U * l - (z * u + D * a), Y >= ke || -Y >= ke)) return Y;
  E = l * U, h = R * l, d = h - (h - l), p = l - d, h = R * U, g = h - (h - U), v = U - g, $ = p * v - (E - d * g - p * g - d * v), _ = a * D, h = R * a, d = h - (h - a), p = a - d, h = R * D, g = h - (h - D), v = D - g, P = p * v - (_ - d * g - p * g - d * v), w = $ - P, c = $ - w, F[0] = $ - (w + c) + (c - P), k = E + w, c = k - E, A = E - (k - c) + (w - c), w = A - _, c = A - w, F[1] = A - (w + c) + (c - _), I = k + w, c = I - k, F[2] = k - (I - c) + (w - c), F[3] = I;
  const os = mt(4, ge, 4, F, pn);
  E = N * f, h = R * N, d = h - (h - N), p = N - d, h = R * f, g = h - (h - f), v = f - g, $ = p * v - (E - d * g - p * g - d * v), _ = z * u, h = R * z, d = h - (h - z), p = z - d, h = R * u, g = h - (h - u), v = u - g, P = p * v - (_ - d * g - p * g - d * v), w = $ - P, c = $ - w, F[0] = $ - (w + c) + (c - P), k = E + w, c = k - E, A = E - (k - c) + (w - c), w = A - _, c = A - w, F[1] = A - (w + c) + (c - _), I = k + w, c = I - k, F[2] = k - (I - c) + (w - c), F[3] = I;
  const rs = mt(os, pn, 4, F, gn);
  E = l * f, h = R * l, d = h - (h - l), p = l - d, h = R * f, g = h - (h - f), v = f - g, $ = p * v - (E - d * g - p * g - d * v), _ = a * u, h = R * a, d = h - (h - a), p = a - d, h = R * u, g = h - (h - u), v = u - g, P = p * v - (_ - d * g - p * g - d * v), w = $ - P, c = $ - w, F[0] = $ - (w + c) + (c - P), k = E + w, c = k - E, A = E - (k - c) + (w - c), w = A - _, c = A - w, F[1] = A - (w + c) + (c - _), I = k + w, c = I - k, F[2] = k - (I - c) + (w - c), F[3] = I;
  const ls = mt(rs, gn, 4, F, mn);
  return mn[ls - 1];
}
function qs(i, e, t, n, s, o) {
  const r = (e - o) * (t - s), l = (i - s) * (n - o), a = r - l, u = Math.abs(r + l);
  return Math.abs(a) >= Us * u ? a : -Vs(i, e, t, n, s, o, u);
}
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(8);
m(8);
m(8);
m(4);
m(8);
m(8);
m(16);
m(12);
m(192);
m(192);
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(8);
m(8);
m(8);
m(8);
m(8);
m(8);
m(8);
m(8);
m(8);
m(4);
m(4);
m(4);
m(8);
m(16);
m(16);
m(16);
m(32);
m(32);
m(48);
m(64);
m(1152);
m(1152);
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(4);
m(24);
m(24);
m(24);
m(24);
m(24);
m(24);
m(24);
m(24);
m(24);
m(24);
m(1152);
m(1152);
m(1152);
m(1152);
m(1152);
m(2304);
m(2304);
m(3456);
m(5760);
m(8);
m(8);
m(8);
m(16);
m(24);
m(48);
m(48);
m(96);
m(192);
m(384);
m(384);
m(384);
m(768);
m(96);
m(96);
m(96);
m(1152);
const Se = (i, e) => i.ll.x <= e.x && e.x <= i.ur.x && i.ll.y <= e.y && e.y <= i.ur.y, Mt = (i, e) => {
  if (e.ur.x < i.ll.x || i.ur.x < e.ll.x || e.ur.y < i.ll.y || i.ur.y < e.ll.y) return null;
  const t = i.ll.x < e.ll.x ? e.ll.x : i.ll.x, n = i.ur.x < e.ur.x ? i.ur.x : e.ur.x, s = i.ll.y < e.ll.y ? e.ll.y : i.ll.y, o = i.ur.y < e.ur.y ? i.ur.y : e.ur.y;
  return {
    ll: {
      x: t,
      y: s
    },
    ur: {
      x: n,
      y: o
    }
  };
};
let ee = Number.EPSILON;
ee === void 0 && (ee = Math.pow(2, -52));
const js = ee * ee, wn = (i, e) => {
  if (-ee < i && i < ee && -ee < e && e < ee)
    return 0;
  const t = i - e;
  return t * t < js * i * e ? 0 : i < e ? -1 : 1;
};
class Gs {
  constructor() {
    this.reset();
  }
  reset() {
    this.xRounder = new bn(), this.yRounder = new bn();
  }
  round(e, t) {
    return {
      x: this.xRounder.round(e),
      y: this.yRounder.round(t)
    };
  }
}
class bn {
  constructor() {
    this.tree = new Vt(), this.round(0);
  }
  // Note: this can rounds input values backwards or forwards.
  //       You might ask, why not restrict this to just rounding
  //       forwards? Wouldn't that allow left endpoints to always
  //       remain left endpoints during splitting (never change to
  //       right). No - it wouldn't, because we snap intersections
  //       to endpoints (to establish independence from the segment
  //       angle for t-intersections).
  round(e) {
    const t = this.tree.add(e), n = this.tree.prev(t);
    if (n !== null && wn(t.key, n.key) === 0)
      return this.tree.remove(e), n.key;
    const s = this.tree.next(t);
    return s !== null && wn(t.key, s.key) === 0 ? (this.tree.remove(e), s.key) : e;
  }
}
const Ce = new Gs(), He = (i, e) => i.x * e.y - i.y * e.x, $i = (i, e) => i.x * e.x + i.y * e.y, yn = (i, e, t) => {
  const n = qs(i.x, i.y, e.x, e.y, t.x, t.y);
  return n > 0 ? -1 : n < 0 ? 1 : 0;
}, Xe = (i) => Math.sqrt($i(i, i)), Xs = (i, e, t) => {
  const n = {
    x: e.x - i.x,
    y: e.y - i.y
  }, s = {
    x: t.x - i.x,
    y: t.y - i.y
  };
  return He(s, n) / Xe(s) / Xe(n);
}, Ys = (i, e, t) => {
  const n = {
    x: e.x - i.x,
    y: e.y - i.y
  }, s = {
    x: t.x - i.x,
    y: t.y - i.y
  };
  return $i(s, n) / Xe(s) / Xe(n);
}, vn = (i, e, t) => e.y === 0 ? null : {
  x: i.x + e.x / e.y * (t - i.y),
  y: t
}, $n = (i, e, t) => e.x === 0 ? null : {
  x: t,
  y: i.y + e.y / e.x * (t - i.x)
}, Zs = (i, e, t, n) => {
  if (e.x === 0) return $n(t, n, i.x);
  if (n.x === 0) return $n(i, e, t.x);
  if (e.y === 0) return vn(t, n, i.y);
  if (n.y === 0) return vn(i, e, t.y);
  const s = He(e, n);
  if (s == 0) return null;
  const o = {
    x: t.x - i.x,
    y: t.y - i.y
  }, r = He(o, e) / s, l = He(o, n) / s, a = i.x + l * e.x, u = t.x + r * n.x, f = i.y + l * e.y, c = t.y + r * n.y, h = (a + u) / 2, d = (f + c) / 2;
  return {
    x: h,
    y: d
  };
};
class V {
  // for ordering sweep events in the sweep event queue
  static compare(e, t) {
    const n = V.comparePoints(e.point, t.point);
    return n !== 0 ? n : (e.point !== t.point && e.link(t), e.isLeft !== t.isLeft ? e.isLeft ? 1 : -1 : ne.compare(e.segment, t.segment));
  }
  // for ordering points in sweep line order
  static comparePoints(e, t) {
    return e.x < t.x ? -1 : e.x > t.x ? 1 : e.y < t.y ? -1 : e.y > t.y ? 1 : 0;
  }
  // Warning: 'point' input will be modified and re-used (for performance)
  constructor(e, t) {
    e.events === void 0 ? e.events = [this] : e.events.push(this), this.point = e, this.isLeft = t;
  }
  link(e) {
    if (e.point === this.point)
      throw new Error("Tried to link already linked events");
    const t = e.point.events;
    for (let n = 0, s = t.length; n < s; n++) {
      const o = t[n];
      this.point.events.push(o), o.point = this.point;
    }
    this.checkForConsuming();
  }
  /* Do a pass over our linked events and check to see if any pair
   * of segments match, and should be consumed. */
  checkForConsuming() {
    const e = this.point.events.length;
    for (let t = 0; t < e; t++) {
      const n = this.point.events[t];
      if (n.segment.consumedBy === void 0)
        for (let s = t + 1; s < e; s++) {
          const o = this.point.events[s];
          o.consumedBy === void 0 && n.otherSE.point.events === o.otherSE.point.events && n.segment.consume(o.segment);
        }
    }
  }
  getAvailableLinkedEvents() {
    const e = [];
    for (let t = 0, n = this.point.events.length; t < n; t++) {
      const s = this.point.events[t];
      s !== this && !s.segment.ringOut && s.segment.isInResult() && e.push(s);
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
    const t = /* @__PURE__ */ new Map(), n = (s) => {
      const o = s.otherSE;
      t.set(s, {
        sine: Xs(this.point, e.point, o.point),
        cosine: Ys(this.point, e.point, o.point)
      });
    };
    return (s, o) => {
      t.has(s) || n(s), t.has(o) || n(o);
      const {
        sine: r,
        cosine: l
      } = t.get(s), {
        sine: a,
        cosine: u
      } = t.get(o);
      return r >= 0 && a >= 0 ? l < u ? 1 : l > u ? -1 : 0 : r < 0 && a < 0 ? l < u ? -1 : l > u ? 1 : 0 : a < r ? -1 : a > r ? 1 : 0;
    };
  }
}
let Ks = 0;
class ne {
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
  static compare(e, t) {
    const n = e.leftSE.point.x, s = t.leftSE.point.x, o = e.rightSE.point.x, r = t.rightSE.point.x;
    if (r < n) return 1;
    if (o < s) return -1;
    const l = e.leftSE.point.y, a = t.leftSE.point.y, u = e.rightSE.point.y, f = t.rightSE.point.y;
    if (n < s) {
      if (a < l && a < u) return 1;
      if (a > l && a > u) return -1;
      const c = e.comparePoint(t.leftSE.point);
      if (c < 0) return 1;
      if (c > 0) return -1;
      const h = t.comparePoint(e.rightSE.point);
      return h !== 0 ? h : -1;
    }
    if (n > s) {
      if (l < a && l < f) return -1;
      if (l > a && l > f) return 1;
      const c = t.comparePoint(e.leftSE.point);
      if (c !== 0) return c;
      const h = e.comparePoint(t.rightSE.point);
      return h < 0 ? 1 : h > 0 ? -1 : 1;
    }
    if (l < a) return -1;
    if (l > a) return 1;
    if (o < r) {
      const c = t.comparePoint(e.rightSE.point);
      if (c !== 0) return c;
    }
    if (o > r) {
      const c = e.comparePoint(t.rightSE.point);
      if (c < 0) return 1;
      if (c > 0) return -1;
    }
    if (o !== r) {
      const c = u - l, h = o - n, d = f - a, p = r - s;
      if (c > h && d < p) return 1;
      if (c < h && d > p) return -1;
    }
    return o > r ? 1 : o < r || u < f ? -1 : u > f ? 1 : e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
  }
  /* Warning: a reference to ringWindings input will be stored,
   *  and possibly will be later modified */
  constructor(e, t, n, s) {
    this.id = ++Ks, this.leftSE = e, e.segment = this, e.otherSE = t, this.rightSE = t, t.segment = this, t.otherSE = e, this.rings = n, this.windings = s;
  }
  static fromRing(e, t, n) {
    let s, o, r;
    const l = V.comparePoints(e, t);
    if (l < 0)
      s = e, o = t, r = 1;
    else if (l > 0)
      s = t, o = e, r = -1;
    else throw new Error(`Tried to create degenerate segment at [${e.x}, ${e.y}]`);
    const a = new V(s, !0), u = new V(o, !1);
    return new ne(a, u, [n], [r]);
  }
  /* When a segment is split, the rightSE is replaced with a new sweep event */
  replaceRightSE(e) {
    this.rightSE = e, this.rightSE.segment = this, this.rightSE.otherSE = this.leftSE, this.leftSE.otherSE = this.rightSE;
  }
  bbox() {
    const e = this.leftSE.point.y, t = this.rightSE.point.y;
    return {
      ll: {
        x: this.leftSE.point.x,
        y: e < t ? e : t
      },
      ur: {
        x: this.rightSE.point.x,
        y: e > t ? e : t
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
    const t = this.leftSE.point, n = this.rightSE.point, s = this.vector();
    if (t.x === n.x)
      return e.x === t.x ? 0 : e.x < t.x ? 1 : -1;
    const o = (e.y - t.y) / s.y, r = t.x + o * s.x;
    if (e.x === r) return 0;
    const l = (e.x - t.x) / s.x, a = t.y + l * s.y;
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
    const t = this.bbox(), n = e.bbox(), s = Mt(t, n);
    if (s === null) return null;
    const o = this.leftSE.point, r = this.rightSE.point, l = e.leftSE.point, a = e.rightSE.point, u = Se(t, l) && this.comparePoint(l) === 0, f = Se(n, o) && e.comparePoint(o) === 0, c = Se(t, a) && this.comparePoint(a) === 0, h = Se(n, r) && e.comparePoint(r) === 0;
    if (f && u)
      return h && !c ? r : !h && c ? a : null;
    if (f)
      return c && o.x === a.x && o.y === a.y ? null : o;
    if (u)
      return h && r.x === l.x && r.y === l.y ? null : l;
    if (h && c) return null;
    if (h) return r;
    if (c) return a;
    const d = Zs(o, this.vector(), l, e.vector());
    return d === null || !Se(s, d) ? null : Ce.round(d.x, d.y);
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
    const t = [], n = e.events !== void 0, s = new V(e, !0), o = new V(e, !1), r = this.rightSE;
    this.replaceRightSE(o), t.push(o), t.push(s);
    const l = new ne(s, r, this.rings.slice(), this.windings.slice());
    return V.comparePoints(l.leftSE.point, l.rightSE.point) > 0 && l.swapEvents(), V.comparePoints(this.leftSE.point, this.rightSE.point) > 0 && this.swapEvents(), n && (s.checkForConsuming(), o.checkForConsuming()), t;
  }
  /* Swap which event is left and right */
  swapEvents() {
    const e = this.rightSE;
    this.rightSE = this.leftSE, this.leftSE = e, this.leftSE.isLeft = !0, this.rightSE.isLeft = !1;
    for (let t = 0, n = this.windings.length; t < n; t++)
      this.windings[t] *= -1;
  }
  /* Consume another segment. We take their rings under our wing
   * and mark them as consumed. Use for perfectly overlapping segments */
  consume(e) {
    let t = this, n = e;
    for (; t.consumedBy; ) t = t.consumedBy;
    for (; n.consumedBy; ) n = n.consumedBy;
    const s = ne.compare(t, n);
    if (s !== 0) {
      if (s > 0) {
        const o = t;
        t = n, n = o;
      }
      if (t.prev === n) {
        const o = t;
        t = n, n = o;
      }
      for (let o = 0, r = n.rings.length; o < r; o++) {
        const l = n.rings[o], a = n.windings[o], u = t.rings.indexOf(l);
        u === -1 ? (t.rings.push(l), t.windings.push(a)) : t.windings[u] += a;
      }
      n.rings = null, n.windings = null, n.consumedBy = t, n.leftSE.consumedBy = t.leftSE, n.rightSE.consumedBy = t.rightSE;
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
    const t = this._afterState.rings, n = this._afterState.windings, s = this._afterState.multiPolys;
    for (let l = 0, a = this.rings.length; l < a; l++) {
      const u = this.rings[l], f = this.windings[l], c = t.indexOf(u);
      c === -1 ? (t.push(u), n.push(f)) : n[c] += f;
    }
    const o = [], r = [];
    for (let l = 0, a = t.length; l < a; l++) {
      if (n[l] === 0) continue;
      const u = t[l], f = u.poly;
      if (r.indexOf(f) === -1)
        if (u.isExterior) o.push(f);
        else {
          r.indexOf(f) === -1 && r.push(f);
          const c = o.indexOf(u.poly);
          c !== -1 && o.splice(c, 1);
        }
    }
    for (let l = 0, a = o.length; l < a; l++) {
      const u = o[l].multiPoly;
      s.indexOf(u) === -1 && s.push(u);
    }
    return this._afterState;
  }
  /* Is this segment part of the final result? */
  isInResult() {
    if (this.consumedBy) return !1;
    if (this._isInResult !== void 0) return this._isInResult;
    const e = this.beforeState().multiPolys, t = this.afterState().multiPolys;
    switch (G.type) {
      case "union": {
        const n = e.length === 0, s = t.length === 0;
        this._isInResult = n !== s;
        break;
      }
      case "intersection": {
        let n, s;
        e.length < t.length ? (n = e.length, s = t.length) : (n = t.length, s = e.length), this._isInResult = s === G.numMultiPolys && n < s;
        break;
      }
      case "xor": {
        const n = Math.abs(e.length - t.length);
        this._isInResult = n % 2 === 1;
        break;
      }
      case "difference": {
        const n = (s) => s.length === 1 && s[0].isSubject;
        this._isInResult = n(e) !== n(t);
        break;
      }
      default:
        throw new Error(`Unrecognized operation type found ${G.type}`);
    }
    return this._isInResult;
  }
}
class xn {
  constructor(e, t, n) {
    if (!Array.isArray(e) || e.length === 0)
      throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
    if (this.poly = t, this.isExterior = n, this.segments = [], typeof e[0][0] != "number" || typeof e[0][1] != "number")
      throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
    const s = Ce.round(e[0][0], e[0][1]);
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
    for (let r = 1, l = e.length; r < l; r++) {
      if (typeof e[r][0] != "number" || typeof e[r][1] != "number")
        throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
      let a = Ce.round(e[r][0], e[r][1]);
      a.x === o.x && a.y === o.y || (this.segments.push(ne.fromRing(o, a, this)), a.x < this.bbox.ll.x && (this.bbox.ll.x = a.x), a.y < this.bbox.ll.y && (this.bbox.ll.y = a.y), a.x > this.bbox.ur.x && (this.bbox.ur.x = a.x), a.y > this.bbox.ur.y && (this.bbox.ur.y = a.y), o = a);
    }
    (s.x !== o.x || s.y !== o.y) && this.segments.push(ne.fromRing(o, s, this));
  }
  getSweepEvents() {
    const e = [];
    for (let t = 0, n = this.segments.length; t < n; t++) {
      const s = this.segments[t];
      e.push(s.leftSE), e.push(s.rightSE);
    }
    return e;
  }
}
class Qs {
  constructor(e, t) {
    if (!Array.isArray(e))
      throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
    this.exteriorRing = new xn(e[0], this, !0), this.bbox = {
      ll: {
        x: this.exteriorRing.bbox.ll.x,
        y: this.exteriorRing.bbox.ll.y
      },
      ur: {
        x: this.exteriorRing.bbox.ur.x,
        y: this.exteriorRing.bbox.ur.y
      }
    }, this.interiorRings = [];
    for (let n = 1, s = e.length; n < s; n++) {
      const o = new xn(e[n], this, !1);
      o.bbox.ll.x < this.bbox.ll.x && (this.bbox.ll.x = o.bbox.ll.x), o.bbox.ll.y < this.bbox.ll.y && (this.bbox.ll.y = o.bbox.ll.y), o.bbox.ur.x > this.bbox.ur.x && (this.bbox.ur.x = o.bbox.ur.x), o.bbox.ur.y > this.bbox.ur.y && (this.bbox.ur.y = o.bbox.ur.y), this.interiorRings.push(o);
    }
    this.multiPoly = t;
  }
  getSweepEvents() {
    const e = this.exteriorRing.getSweepEvents();
    for (let t = 0, n = this.interiorRings.length; t < n; t++) {
      const s = this.interiorRings[t].getSweepEvents();
      for (let o = 0, r = s.length; o < r; o++)
        e.push(s[o]);
    }
    return e;
  }
}
class kn {
  constructor(e, t) {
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
    for (let n = 0, s = e.length; n < s; n++) {
      const o = new Qs(e[n], this);
      o.bbox.ll.x < this.bbox.ll.x && (this.bbox.ll.x = o.bbox.ll.x), o.bbox.ll.y < this.bbox.ll.y && (this.bbox.ll.y = o.bbox.ll.y), o.bbox.ur.x > this.bbox.ur.x && (this.bbox.ur.x = o.bbox.ur.x), o.bbox.ur.y > this.bbox.ur.y && (this.bbox.ur.y = o.bbox.ur.y), this.polys.push(o);
    }
    this.isSubject = t;
  }
  getSweepEvents() {
    const e = [];
    for (let t = 0, n = this.polys.length; t < n; t++) {
      const s = this.polys[t].getSweepEvents();
      for (let o = 0, r = s.length; o < r; o++)
        e.push(s[o]);
    }
    return e;
  }
}
class Ye {
  /* Given the segments from the sweep line pass, compute & return a series
   * of closed rings from all the segments marked to be part of the result */
  static factory(e) {
    const t = [];
    for (let n = 0, s = e.length; n < s; n++) {
      const o = e[n];
      if (!o.isInResult() || o.ringOut) continue;
      let r = null, l = o.leftSE, a = o.rightSE;
      const u = [l], f = l.point, c = [];
      for (; r = l, l = a, u.push(l), l.point !== f; )
        for (; ; ) {
          const h = l.getAvailableLinkedEvents();
          if (h.length === 0) {
            const g = u[0].point, v = u[u.length - 1].point;
            throw new Error(`Unable to complete output ring starting at [${g.x}, ${g.y}]. Last matching segment found ends at [${v.x}, ${v.y}].`);
          }
          if (h.length === 1) {
            a = h[0].otherSE;
            break;
          }
          let d = null;
          for (let g = 0, v = c.length; g < v; g++)
            if (c[g].point === l.point) {
              d = g;
              break;
            }
          if (d !== null) {
            const g = c.splice(d)[0], v = u.splice(g.index);
            v.unshift(v[0].otherSE), t.push(new Ye(v.reverse()));
            continue;
          }
          c.push({
            index: u.length,
            point: l.point
          });
          const p = l.getLeftmostComparator(r);
          a = h.sort(p)[0].otherSE;
          break;
        }
      t.push(new Ye(u));
    }
    return t;
  }
  constructor(e) {
    this.events = e;
    for (let t = 0, n = e.length; t < n; t++)
      e[t].segment.ringOut = this;
    this.poly = null;
  }
  getGeom() {
    let e = this.events[0].point;
    const t = [e];
    for (let u = 1, f = this.events.length - 1; u < f; u++) {
      const c = this.events[u].point, h = this.events[u + 1].point;
      yn(c, e, h) !== 0 && (t.push(c), e = c);
    }
    if (t.length === 1) return null;
    const n = t[0], s = t[1];
    yn(n, e, s) === 0 && t.shift(), t.push(t[0]);
    const o = this.isExteriorRing() ? 1 : -1, r = this.isExteriorRing() ? 0 : t.length - 1, l = this.isExteriorRing() ? t.length : -1, a = [];
    for (let u = r; u != l; u += o) a.push([t[u].x, t[u].y]);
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
    for (let s = 1, o = this.events.length; s < o; s++) {
      const r = this.events[s];
      V.compare(e, r) > 0 && (e = r);
    }
    let t = e.segment.prevInResult(), n = t ? t.prevInResult() : null;
    for (; ; ) {
      if (!t) return null;
      if (!n) return t.ringOut;
      if (n.ringOut !== t.ringOut)
        return n.ringOut.enclosingRing() !== t.ringOut ? t.ringOut : t.ringOut.enclosingRing();
      t = n.prevInResult(), n = t ? t.prevInResult() : null;
    }
  }
}
class _n {
  constructor(e) {
    this.exteriorRing = e, e.poly = this, this.interiorRings = [];
  }
  addInterior(e) {
    this.interiorRings.push(e), e.poly = this;
  }
  getGeom() {
    const e = [this.exteriorRing.getGeom()];
    if (e[0] === null) return null;
    for (let t = 0, n = this.interiorRings.length; t < n; t++) {
      const s = this.interiorRings[t].getGeom();
      s !== null && e.push(s);
    }
    return e;
  }
}
class Js {
  constructor(e) {
    this.rings = e, this.polys = this._composePolys(e);
  }
  getGeom() {
    const e = [];
    for (let t = 0, n = this.polys.length; t < n; t++) {
      const s = this.polys[t].getGeom();
      s !== null && e.push(s);
    }
    return e;
  }
  _composePolys(e) {
    const t = [];
    for (let n = 0, s = e.length; n < s; n++) {
      const o = e[n];
      if (!o.poly)
        if (o.isExteriorRing()) t.push(new _n(o));
        else {
          const r = o.enclosingRing();
          r.poly || t.push(new _n(r)), r.poly.addInterior(o);
        }
    }
    return t;
  }
}
class eo {
  constructor(e) {
    let t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : ne.compare;
    this.queue = e, this.tree = new Vt(t), this.segments = [];
  }
  process(e) {
    const t = e.segment, n = [];
    if (e.consumedBy)
      return e.isLeft ? this.queue.remove(e.otherSE) : this.tree.remove(t), n;
    const s = e.isLeft ? this.tree.add(t) : this.tree.find(t);
    if (!s) throw new Error(`Unable to find segment #${t.id} [${t.leftSE.point.x}, ${t.leftSE.point.y}] -> [${t.rightSE.point.x}, ${t.rightSE.point.y}] in SweepLine tree.`);
    let o = s, r = s, l, a;
    for (; l === void 0; )
      o = this.tree.prev(o), o === null ? l = null : o.key.consumedBy === void 0 && (l = o.key);
    for (; a === void 0; )
      r = this.tree.next(r), r === null ? a = null : r.key.consumedBy === void 0 && (a = r.key);
    if (e.isLeft) {
      let u = null;
      if (l) {
        const c = l.getIntersection(t);
        if (c !== null && (t.isAnEndpoint(c) || (u = c), !l.isAnEndpoint(c))) {
          const h = this._splitSafely(l, c);
          for (let d = 0, p = h.length; d < p; d++)
            n.push(h[d]);
        }
      }
      let f = null;
      if (a) {
        const c = a.getIntersection(t);
        if (c !== null && (t.isAnEndpoint(c) || (f = c), !a.isAnEndpoint(c))) {
          const h = this._splitSafely(a, c);
          for (let d = 0, p = h.length; d < p; d++)
            n.push(h[d]);
        }
      }
      if (u !== null || f !== null) {
        let c = null;
        u === null ? c = f : f === null ? c = u : c = V.comparePoints(u, f) <= 0 ? u : f, this.queue.remove(t.rightSE), n.push(t.rightSE);
        const h = t.split(c);
        for (let d = 0, p = h.length; d < p; d++)
          n.push(h[d]);
      }
      n.length > 0 ? (this.tree.remove(t), n.push(e)) : (this.segments.push(t), t.prev = l);
    } else {
      if (l && a) {
        const u = l.getIntersection(a);
        if (u !== null) {
          if (!l.isAnEndpoint(u)) {
            const f = this._splitSafely(l, u);
            for (let c = 0, h = f.length; c < h; c++)
              n.push(f[c]);
          }
          if (!a.isAnEndpoint(u)) {
            const f = this._splitSafely(a, u);
            for (let c = 0, h = f.length; c < h; c++)
              n.push(f[c]);
          }
        }
      }
      this.tree.remove(t);
    }
    return n;
  }
  /* Safely split a segment that is currently in the datastructures
   * IE - a segment other than the one that is currently being processed. */
  _splitSafely(e, t) {
    this.tree.remove(e);
    const n = e.rightSE;
    this.queue.remove(n);
    const s = e.split(t);
    return s.push(n), e.consumedBy === void 0 && this.tree.add(e), s;
  }
}
const Sn = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE || 1e6, to = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS || 1e6;
class no {
  run(e, t, n) {
    G.type = e, Ce.reset();
    const s = [new kn(t, !0)];
    for (let c = 0, h = n.length; c < h; c++)
      s.push(new kn(n[c], !1));
    if (G.numMultiPolys = s.length, G.type === "difference") {
      const c = s[0];
      let h = 1;
      for (; h < s.length; )
        Mt(s[h].bbox, c.bbox) !== null ? h++ : s.splice(h, 1);
    }
    if (G.type === "intersection")
      for (let c = 0, h = s.length; c < h; c++) {
        const d = s[c];
        for (let p = c + 1, g = s.length; p < g; p++)
          if (Mt(d.bbox, s[p].bbox) === null) return [];
      }
    const o = new Vt(V.compare);
    for (let c = 0, h = s.length; c < h; c++) {
      const d = s[c].getSweepEvents();
      for (let p = 0, g = d.length; p < g; p++)
        if (o.insert(d[p]), o.size > Sn)
          throw new Error("Infinite loop when putting segment endpoints in a priority queue (queue size too big).");
    }
    const r = new eo(o);
    let l = o.size, a = o.pop();
    for (; a; ) {
      const c = a.key;
      if (o.size === l) {
        const d = c.segment;
        throw new Error(`Unable to pop() ${c.isLeft ? "left" : "right"} SweepEvent [${c.point.x}, ${c.point.y}] from segment #${d.id} [${d.leftSE.point.x}, ${d.leftSE.point.y}] -> [${d.rightSE.point.x}, ${d.rightSE.point.y}] from queue.`);
      }
      if (o.size > Sn)
        throw new Error("Infinite loop when passing sweep line over endpoints (queue size too big).");
      if (r.segments.length > to)
        throw new Error("Infinite loop when passing sweep line over endpoints (too many sweep line segments).");
      const h = r.process(c);
      for (let d = 0, p = h.length; d < p; d++) {
        const g = h[d];
        g.consumedBy === void 0 && o.insert(g);
      }
      l = o.size, a = o.pop();
    }
    Ce.reset();
    const u = Ye.factory(r.segments);
    return new Js(u).getGeom();
  }
}
const G = new no(), io = function(i) {
  for (var e = arguments.length, t = new Array(e > 1 ? e - 1 : 0), n = 1; n < e; n++)
    t[n - 1] = arguments[n];
  return G.run("union", i, t);
}, so = function(i) {
  for (var e = arguments.length, t = new Array(e > 1 ? e - 1 : 0), n = 1; n < e; n++)
    t[n - 1] = arguments[n];
  return G.run("intersection", i, t);
}, oo = function(i) {
  for (var e = arguments.length, t = new Array(e > 1 ? e - 1 : 0), n = 1; n < e; n++)
    t[n - 1] = arguments[n];
  return G.run("xor", i, t);
}, ro = function(i) {
  for (var e = arguments.length, t = new Array(e > 1 ? e - 1 : 0), n = 1; n < e; n++)
    t[n - 1] = arguments[n];
  return G.run("difference", i, t);
};
var xi = {
  union: io,
  intersection: so,
  xor: oo,
  difference: ro
};
const lo = (i) => i === "wall_switch" || i === "smart_button" || i === "valve", ao = /* @__PURE__ */ new Set(["wall_light", "motion_sensor", "illuminance_sensor"]), co = (i) => `virtual.${i}`;
function S(i, e) {
  return { x: i.x + e.x, y: i.y + e.y };
}
function O(i, e) {
  return { x: i.x - e.x, y: i.y - e.y };
}
function x(i, e) {
  return { x: i.x * e, y: i.y * e };
}
function X(i, e) {
  return i.x * e.x + i.y * e.y;
}
function q(i, e) {
  return i.x * e.y - i.y * e.x;
}
function ki(i) {
  return Math.hypot(i.x, i.y);
}
function B(i, e) {
  return ki(O(e, i));
}
function uo(i) {
  const e = ki(i);
  return e === 0 ? { x: 0, y: 0 } : x(i, 1 / e);
}
function H(i) {
  return { x: i.y, y: -i.x };
}
function ce(i, e, t, n) {
  const s = q(e, n);
  if (Math.abs(s) < 1e-9) return null;
  const o = q(O(t, i), n) / s;
  return S(i, x(e, o));
}
function st(i, e, t) {
  const n = O(t, e), s = X(n, n), o = s === 0 ? 0 : Math.max(0, Math.min(1, X(O(i, e), n) / s));
  return B(i, S(e, x(n, o)));
}
function Ze(i, e) {
  let t = !1;
  for (let n = 0, s = e.length - 1; n < e.length; s = n++) {
    const o = e[n], r = e[s];
    o.y > i.y != r.y > i.y && i.x < (r.x - o.x) * (i.y - o.y) / (r.y - o.y) + o.x && (t = !t);
  }
  return t;
}
function Re(i) {
  let e = 0;
  for (let t = 0; t < i.length; t++) {
    const n = i[t], s = i[(t + 1) % i.length];
    e += n.x * s.y - s.x * n.y;
  }
  return e / 2;
}
const _i = 3, ho = 1e-6, fo = 0.01;
function po(i, e) {
  const t = i.nodes.find((n) => n.id === e);
  if (!t) throw new Error(`node not found: ${e}`);
  return t;
}
function En(i, e) {
  const t = po(i, e);
  return { x: t.x, y: t.y };
}
function go(i, e) {
  const t = i.walls.find((o) => o.id === e);
  if (!t) return null;
  const n = i.nodes.find((o) => o.id === t.a), s = i.nodes.find((o) => o.id === t.b);
  return !n || !s ? null : B(n, s);
}
function Si(i, e, t, n) {
  const s = t, [o, r] = n === "left" ? [0, s] : n === "right" ? [s, 0] : [s / 2, s / 2];
  return { a: i, b: e, dir: uo(O(e, i)), len: B(i, e), leftOff: o, rightOff: r };
}
function ot(i, e) {
  return Si(En(i, e.a), En(i, e.b), e.thickness, e.baseline);
}
function An(i, e) {
  const { f: t } = i;
  return e === "a" ? { body: i, end: e, p: t.a, u: t.dir, offL: t.leftOff, offR: t.rightOff, leftKey: "al", rightKey: "ar", far: t.b } : { body: i, end: e, p: t.b, u: x(t.dir, -1), offL: t.rightOff, offR: t.leftOff, leftKey: "br", rightKey: "bl", far: t.a };
}
const we = (i) => S(i.p, x(H(i.u), i.offL)), be = (i) => O(i.p, x(H(i.u), i.offR));
function ue(i, e, t) {
  return i !== null && B(i, e) <= t;
}
function mo(i) {
  const e = [];
  for (const t of i.walls) {
    const n = ot(i, t);
    if (n.len < 1e-9) continue;
    const s = H(n.dir);
    e.push({
      wall: t,
      f: n,
      c: {
        al: S(n.a, x(s, n.leftOff)),
        ar: O(n.a, x(s, n.rightOff)),
        bl: S(n.b, x(s, n.leftOff)),
        br: O(n.b, x(s, n.rightOff))
      }
    });
  }
  return e;
}
function wo(i, e, t) {
  const n = e.f, s = H(n.dir), o = Math.min(t, e.wall.thickness / 2);
  for (const r of i) {
    if (r.body === e) continue;
    const a = X(O(r.far, n.a), s) >= 0 ? S(n.a, x(s, n.leftOff - o)) : O(n.a, x(s, n.rightOff - o)), u = _i * Math.max(r.body.wall.thickness, e.wall.thickness), f = ce(we(r), r.u, a, n.dir), c = ce(be(r), r.u, a, n.dir);
    ue(f, r.p, u) && (r.body.c[r.leftKey] = f), ue(c, r.p, u) && (r.body.c[r.rightKey] = c);
  }
}
function bo(i, e) {
  i.sort((s, o) => Math.atan2(s.u.y, s.u.x) - Math.atan2(o.u.y, o.u.x));
  const t = _i * Math.max(...i.map((s) => s.body.wall.thickness));
  for (let s = 0; s < i.length; s++) {
    const o = i[s], r = i[(s + 1) % i.length], l = ce(be(o), o.u, we(r), r.u);
    ue(l, e, t) && (o.body.c[o.rightKey] = l, r.body.c[r.leftKey] = l);
  }
  if (i.length < 3) return;
  const n = yo(i, e, t);
  for (const s of i) {
    if (n.has(s)) continue;
    const o = s.body.c[s.leftKey], r = s.body.c[s.rightKey], l = O(r, o), a = q(l, O(e, o)), u = q(l, O(s.far, o));
    a * u < 0 && Lt(s, [e]);
  }
}
function Lt(i, e) {
  i.end === "a" ? i.body.extraA = e : i.body.extraB = e;
}
function yo(i, e, t) {
  const n = i.length;
  for (let s = 0; s < n; s++) {
    const o = i[s], r = i[(s + 1) % n];
    if (Math.abs(q(o.u, r.u)) > 1e-9 || X(o.u, r.u) > 0) continue;
    const l = o.offR - r.offL;
    if (!(Math.abs(l) < 1e-9)) {
      if (l > 0) {
        const a = i[(s + 2) % n], u = ce(be(o), o.u, we(a), a.u), f = ce(we(r), r.u, we(a), a.u);
        if (!ue(u, e, t) || !ue(f, e, t)) continue;
        const c = r.body.c[r.rightKey];
        o.body.c[o.rightKey] = u, r.body.c[r.leftKey] = f, Lt(o, [e, c, f]);
      } else {
        const a = i[(s - 1 + n) % n], u = ce(we(r), r.u, be(a), a.u), f = ce(be(o), o.u, be(a), a.u);
        if (!ue(f, e, t) || !ue(u, e, t)) continue;
        const c = o.body.c[o.leftKey];
        o.body.c[o.rightKey] = f, r.body.c[r.leftKey] = u, Lt(r, [f, c, e]);
      }
      return /* @__PURE__ */ new Set([o, r]);
    }
  }
  return /* @__PURE__ */ new Set();
}
function qt(i, e = 0) {
  const t = mo(i), n = new Map(t.map((s) => [s.wall.id, s]));
  for (const s of i.nodes) {
    const o = [];
    for (const l of t)
      l.wall.a === s.id && o.push(An(l, "a")), l.wall.b === s.id && o.push(An(l, "b"));
    if (o.length === 0) continue;
    const r = s.host ? n.get(s.host.wallId) : void 0;
    r ? wo(o, r, e) : o.length >= 2 && bo(o, { x: s.x, y: s.y });
  }
  return t;
}
function Ei(i) {
  return [i.c.ar, i.c.br, ...i.extraB ?? [], i.c.bl, i.c.al, ...i.extraA ?? []];
}
function Ai(i) {
  return new Map(qt(i).map((e) => [e.wall.id, Ei(e)]));
}
function Mn(i, e) {
  const t = [];
  for (let n = 0; n < i.length; n++) {
    const s = i[n], o = i[(n + 1) % i.length], r = e(s), l = e(o);
    r >= 0 && t.push(s), r >= 0 != l >= 0 && t.push(S(s, x(O(o, s), r / (r - l))));
  }
  return t;
}
function Mi(i, e = () => !0) {
  return Li(i, qt(i), e);
}
function Li(i, e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const o = Ei(s), r = i.openings.filter((c) => c.wallId === s.wall.id && !c.invalid && t(c)).sort((c, h) => c.offset - h.offset), l = (c) => X(O(c, s.f.a), s.f.dir), a = [];
    let u = -1 / 0;
    for (const c of r)
      a.push([u, c.offset]), u = Math.max(u, c.offset + c.width);
    a.push([u, 1 / 0]);
    const f = [];
    for (const [c, h] of a) {
      if (h <= c) continue;
      let d = o;
      c > -1 / 0 && (d = Mn(d, (p) => l(p) - c)), h < 1 / 0 && (d = Mn(d, (p) => h - l(p))), d.length >= 3 && Math.abs(Re(d)) > ho && f.push(d);
    }
    n.set(s.wall.id, f);
  }
  return n;
}
const Ot = (i) => [i.map((e) => [e.x, e.y])];
function Oi(i) {
  const e = i.map(([s, o]) => ({ x: s, y: o })), t = e[0], n = e[e.length - 1];
  return e.length > 1 && t.x === n.x && t.y === n.y && e.pop(), e;
}
function vo(i, e) {
  const t = qt(i, fo), n = [...Li(i, t, () => !0).values()].flat();
  return Pi(n) ?? Ci(n.map(Pt));
}
const Pt = (i) => i.map((e) => ({ x: Math.round(e.x * 1e3) / 1e3, y: Math.round(e.y * 1e3) / 1e3 }));
function Pi(i) {
  const e = i.map(Ot);
  if (e.length === 0) return [];
  try {
    return xi.union(e[0], ...e.slice(1)).map((t) => t.map(Oi));
  } catch {
    return null;
  }
}
function Ci(i) {
  return Pi(i) ?? i.map((e) => [e.map((t) => ({ x: t.x, y: t.y }))]);
}
const $o = (i) => i === "opening", xo = (i) => i.passesLight ?? $o(i.kind), ko = (i) => i === "opening", _o = (i) => i.passesPir ?? ko(i.kind), Ii = 2, Ln = Math.ceil(360 / Ii), On = 1e-4, So = 1e-9, Pn = 1e-9, Eo = {
  light: xo,
  motion: _o
};
function Ti(i, e) {
  const t = [];
  for (const n of Ci([...Mi(i, Eo[e]).values()].flat()))
    for (const s of n)
      for (let o = 0; o < s.length; o++) t.push([s[o], s[(o + 1) % s.length]]);
  return t;
}
function jt(i, e, t) {
  return e.filter(([n, s]) => st(i, n, s) <= t);
}
function wt(i) {
  return i < -Math.PI ? i + 2 * Math.PI : i >= Math.PI ? i - 2 * Math.PI : i;
}
function Ao(i, e, t) {
  const n = jt(i, e, t), s = [];
  for (let v = 0; v < Ln; v++) s.push(-Math.PI + 2 * Math.PI * v / Ln);
  const o = t * 1.05;
  for (const v of n)
    for (const w of v) {
      if (B(i, w) > o) continue;
      const k = Math.atan2(w.y - i.y, w.x - i.x);
      s.push(wt(k - On), wt(k), wt(k + On));
    }
  s.sort((v, w) => v - w);
  const r = n.length, l = new Float64Array(r), a = new Float64Array(r), u = new Float64Array(r), f = new Float64Array(r);
  n.forEach(([v, w], k) => {
    l[k] = v.x - i.x, a[k] = v.y - i.y, u[k] = w.x - v.x, f[k] = w.y - v.y;
  });
  const c = [], h = [];
  let d = NaN;
  for (const v of s) {
    if (v === d) continue;
    d = v;
    const w = Math.cos(v), k = Math.sin(v);
    let A = t, E = -1;
    for (let P = 0; P < r; P++) {
      const I = w * f[P] - k * u[P];
      if (Math.abs(I) < 1e-12) continue;
      const N = (l[P] * f[P] - a[P] * u[P]) / I;
      if (!(N > So && N < A)) continue;
      const D = (l[P] * k - a[P] * w) / I;
      D < -Pn || D > 1 + Pn || (A = N, E = P);
    }
    const $ = { x: i.x + w * A, y: i.y + k * A }, _ = c.length;
    if (!(_ > 0 && c[_ - 1].x === $.x && c[_ - 1].y === $.y)) {
      if (E >= 0 && _ >= 2 && h[_ - 1] === E && h[_ - 2] === E) {
        c[_ - 1] = $;
        continue;
      }
      c.push($), h.push(E);
    }
  }
  const p = c[0], g = c[c.length - 1];
  return c.length > 1 && p.x === g.x && p.y === g.y && c.pop(), c;
}
const Cn = /* @__PURE__ */ new WeakMap();
function Mo(i, e) {
  let t = Cn.get(i.walls);
  t || Cn.set(i.walls, t = /* @__PURE__ */ new WeakMap());
  let n = t.get(i.nodes);
  n || t.set(i.nodes, n = /* @__PURE__ */ new WeakMap());
  let s = n.get(i.openings);
  return s || n.set(i.openings, s = {}), s[e] ?? (s[e] = Ti(i, e));
}
const Lo = 32, In = 128;
function Ke(i) {
  const e = i * Math.PI / 180;
  return { x: Math.cos(e), y: -Math.sin(e) };
}
function Ni(i) {
  return Math.atan2(-i.y, i.x) * 180 / Math.PI;
}
function Di(i, e, t, n) {
  const s = i.walls.find((u) => u.id === e);
  if (!s) return null;
  let o;
  try {
    o = ot(i, s);
  } catch {
    return null;
  }
  const r = H(o.dir), l = t === "left" ? r : x(r, -1), a = t === "left" ? o.leftOff : o.rightOff;
  return { pt: S(S(o.a, x(o.dir, n)), x(l, a)), normal: l };
}
function Oo(i, e, t, n) {
  var s;
  return ((s = Di(i, e, t, n)) == null ? void 0 : s.pt) ?? null;
}
function se(i, e) {
  const t = e.placement;
  if (t.mode === "none") return null;
  if (t.mode === "free") return { pt: { x: t.x, y: t.y }, dir: Ke(t.rotation) };
  const n = Di(i, t.wallId, t.side, t.offset);
  if (!n) return null;
  const s = n.normal, o = e.props;
  if (o.kind === "equipment") {
    const r = o.shape === "circle" ? o.diameter / 2 : o.depth / 2;
    return { pt: S(n.pt, x(s, r)), dir: H(s), normal: s };
  }
  return { pt: n.pt, dir: t.aim ? Ke(Ni(s) + t.aim) : s, normal: s };
}
function Ri(i, e) {
  const t = [];
  for (let n = 0; n < In; n++) t.push(S(i, x(Ke(360 * n / In), e)));
  return t;
}
function Tn(i, e, t, n) {
  if (t >= 360) return Ri(i, n);
  const s = Math.max(1, Math.ceil(t / 90 * Lo)), o = Ni(e) - t / 2, r = [i];
  for (let l = 0; l <= s; l++) r.push(S(i, x(Ke(o + t * l / s), n)));
  return r;
}
const Po = {
  wall_light: "light",
  ceiling_light: "light",
  motion_sensor: "motion"
};
function rt(i) {
  return Po[i] ?? null;
}
const Co = (i) => rt(i.kind) !== null;
function Io(i, e) {
  const t = e.props;
  if (!Co(t)) return null;
  const n = se(i, e);
  if (!n) return null;
  switch (t.kind) {
    case "wall_light":
      return t.coneAngle > 0 && t.coneRange > 0 ? Tn(n.pt, n.dir, t.coneAngle, t.coneRange) : null;
    case "motion_sensor":
      return t.zoneAngle > 0 && t.zoneRange > 0 ? Tn(n.pt, n.dir, t.zoneAngle, t.zoneRange) : null;
    case "ceiling_light":
      return t.poolRadius !== null && t.poolRadius > 0 ? Ri(n.pt, t.poolRadius) : null;
  }
}
function To(i) {
  return i.normal ? S(i.pt, i.normal) : i.pt;
}
function Nn(i, e) {
  let t = !1;
  for (const [n, s] of e)
    n.y > i.y != s.y > i.y && i.x < n.x + (i.y - n.y) * (s.x - n.x) / (s.y - n.y) && (t = !t);
  return t;
}
function No(i, e, t) {
  const n = O(e, i);
  for (const [s, o] of t) {
    const r = O(o, s), l = O(s, i), a = q(n, r);
    if (Math.abs(a) < 1e-12) continue;
    const u = q(l, r) / a, f = q(l, n) / a;
    if (u >= 0 && u <= 1 && f >= 0 && f <= 1) return !0;
  }
  return !1;
}
const Dn = 0.5, Do = 3, Ro = 1e-4;
function Fo(i, e, t) {
  const n = se(i, e);
  if (!n) return null;
  const s = To(n), o = e.placement;
  if (o.mode !== "wall") return s;
  const r = ($) => Nn($, t) || jt($, t, Dn).length > 0;
  if (!r(s)) return s;
  const l = ot(i, i.walls.find(($) => $.id === o.wallId)), a = n.normal, u = ($) => Math.abs(X(O($, n.pt), a)) <= Ro, f = ([$, _]) => x(S($, _), 0.5), c = t.filter(($) => u($[0]) && u($[1]) && B($[0], $[1]) > 1e-9 && !Nn(S(f($), x(a, Dn)), t)), h = ($) => X(O($, l.a), l.dir), d = ([$, _]) => Math.max(0, Math.min(h($), h(_)) - o.offset, o.offset - Math.max(h($), h(_))), p = Math.min(...c.map(d)), g = c.filter(($) => d($) <= p + 1e-6).map(($) => S(f($), a)), v = ($) => g.some((_) => !No($, _, t)), w = Do * Math.max(...i.walls.map(($) => $.thickness)) + 2, k = [];
  for (const [$, _] of t) {
    const P = O(_, $), I = O($, s), N = q(l.dir, P);
    if (Math.abs(N) < 1e-12) continue;
    const D = q(I, l.dir) / N;
    if (D < -1e-9 || D > 1 + 1e-9) continue;
    const z = q(I, P) / N, U = B($, _) / Math.abs(N);
    k.push(z - U, z + U);
  }
  const A = o.offset <= l.len / 2 ? 1 : -1, E = k.filter(($) => Math.abs($) <= w).sort(($, _) => Math.abs($) - Math.abs(_) || Math.sign(_) * A - Math.sign($) * A);
  for (const $ of E) {
    const _ = S(s, x(l.dir, $));
    if (!r(_) && v(_)) return _;
  }
  return null;
}
const Bo = 1 / Math.cos(Ii / 2 * (Math.PI / 180));
function zo(i, e, t = Ti) {
  const n = Io(i, e), s = rt(e.props.kind);
  if (!n || !s) return [];
  const o = t(i, s), r = Fo(i, e, o);
  if (!r) return [];
  const l = Math.max(...n.map((c) => B(c, r))) * Bo, a = jt(r, o, l);
  if (a.length === 0) return [n];
  const u = Ao(r, a, l);
  let f;
  try {
    f = xi.intersection(Ot(Pt(n)), Ot(Pt(u)));
  } catch {
    return [u];
  }
  return f.flatMap((c) => c.map(Oi));
}
function Uo(i, e, t, n) {
  const s = se(i, e);
  if (!s) return !1;
  const o = e.props;
  if (o.kind === "ceiling_light" && o.shape === "linear") {
    const l = Math.max(-o.length / 2, Math.min(o.length / 2, X(O(t, s.pt), s.dir)));
    return B(S(s.pt, x(s.dir, l)), t) <= n;
  }
  if (o.kind === "ceiling_light" && o.shape === "round") return B(s.pt, t) <= o.diameter / 2 + n;
  if (o.kind !== "equipment") return B(s.pt, t) <= n;
  if (o.shape === "circle") return B(s.pt, t) <= o.diameter / 2 + n;
  const r = O(t, s.pt);
  return Math.abs(X(r, s.dir)) <= o.width / 2 + n && Math.abs(X(r, H(s.dir))) <= o.depth / 2 + n;
}
function Wo(i, e, t) {
  const n = i.devices;
  for (const s of [!1, !0])
    for (let o = n.length - 1; o >= 0; o--)
      if (n[o].props.kind === "equipment" === s && Uo(i, n[o], e, t)) return n[o].id;
  return null;
}
const Ho = 60;
function Vo(i, e, t) {
  if (!ao.has(e.props.kind)) return null;
  const n = se(i, e);
  return n ? { from: n.pt, to: S(n.pt, x(n.dir, Ho / t)) } : null;
}
const qo = 1, jo = 1e-6;
function Go(i, e) {
  switch (e.kind) {
    case "free":
      return { x: e.x, y: e.y };
    case "node": {
      const t = i.nodes.find((n) => n.id === e.nodeId);
      return t ? { x: t.x, y: t.y } : null;
    }
    case "wall": {
      const t = go(i, e.wallId);
      return t === null ? null : Oo(i, e.wallId, e.side, Math.max(0, Math.min(t, e.offset)));
    }
  }
}
function K(i, e) {
  const t = e.shape;
  return t.kind === "walls" ? t.outline : t.vertices.map((n) => Go(i, n) ?? { x: n.x, y: n.y });
}
function Xo(i, e) {
  const t = K(i, e);
  return t.length < 3 ? null : Math.round(Math.abs(Re(t)) / 1e5) / 10;
}
function lt(i, e) {
  return Ze(e, i) || i.some((t, n) => st(e, t, i[(n + 1) % i.length]) <= qo);
}
const Yo = (i, e) => !(i.zoneBlacklist ?? []).includes(e);
function Zo(i, e) {
  const t = i.zones.find((o) => o.id === e);
  if (!t) return [];
  const n = K(i, t), s = [];
  for (const o of i.devices) {
    const r = se(i, o);
    r && lt(n, r.pt) && s.push({ device: o, participates: Yo(o, e) });
  }
  return s;
}
function Ko(i) {
  const e = i.length;
  if (e === 0) return { x: 0, y: 0 };
  const t = Re(i);
  if (Math.abs(t) > jo) {
    let n = 0, s = 0;
    for (let r = 0; r < e; r++) {
      const l = i[r], a = i[(r + 1) % e], u = l.x * a.y - a.x * l.y;
      n += (l.x + a.x) * u, s += (l.y + a.y) * u;
    }
    const o = { x: n / (6 * t), y: s / (6 * t) };
    if (Ze(o, i)) return o;
  }
  return {
    x: i.reduce((n, s) => n + s.x, 0) / e,
    y: i.reduce((n, s) => n + s.y, 0) / e
  };
}
const bt = 32;
function Rn(i, e) {
  let t = 1 / 0;
  for (const n of e) for (let s = 0; s < n.length; s++) t = Math.min(t, st(i, n[s], n[(s + 1) % n.length]));
  return t;
}
function Qo(i) {
  const e = i.zones.map((s) => K(i, s)), t = e.map((s) => Math.abs(Re(s))), n = /* @__PURE__ */ new Map();
  return i.zones.forEach((s, o) => {
    const r = e[o];
    if (r.length < 3) return;
    const l = e.filter((g, v) => v !== o && g.length >= 3 && t[v] < t[o] && g.every((w) => lt(r, w))), a = Ko(r);
    if (l.length === 0) {
      n.set(s.id, a);
      return;
    }
    const u = r.map((g) => g.x), f = r.map((g) => g.y), c = Math.min(...u), h = Math.min(...f), d = Math.max(Math.max(...u) - c, Math.max(...f) - h) / bt;
    let p = null;
    for (let g = c + d / 2; g < c + d * bt; g += d)
      for (let v = h + d / 2; v < h + d * bt; v += d) {
        const w = { x: g, y: v };
        if (!Ze(w, r) || l.some((A) => Ze(w, A))) continue;
        const k = Math.min(Rn(w, [r]), Rn(w, l));
        (!p || k > p.d) && (p = { p: w, d: k });
      }
    n.set(s.id, (p == null ? void 0 : p.p) ?? a);
  }), n;
}
const Jo = {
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
function M(i) {
  return Jo[i] ?? i;
}
const Fn = (i) => {
  const e = er(i);
  return e.includes("on") && e.includes("off");
};
function er(i) {
  var t;
  const e = i.props;
  return e.kind === "valve" ? ["close"] : e.kind === "speaker" ? (t = i.bindings) != null && t.voice ? ["say", "play"] : ["play"] : e.kind === "phone" ? e.notify ? ["notify"] : [] : e.kind === "equipment" ? e.controllable === !0 ? ["on", "off"] : [] : e.kind === "ceiling_light" || e.kind === "wall_light" || e.kind === "socket" || e.kind === "exhaust_fan" || e.kind === "virtual_switch" ? ["on", "off"] : [];
}
function tr(i, e, t) {
  var r;
  const n = (r = i == null ? void 0 : i.getScreenCTM) == null ? void 0 : r.call(i), s = n && typeof n.inverse == "function" ? n.inverse() : null;
  if (s && Number.isFinite(s.a) && Number.isFinite(s.d))
    return { x: s.a * t.clientX + s.c * t.clientY + s.e, y: s.b * t.clientX + s.d * t.clientY + s.f };
  const o = i == null ? void 0 : i.getBoundingClientRect();
  return {
    x: e.x + (t.clientX - ((o == null ? void 0 : o.left) ?? 0)) / e.scale,
    y: e.y + (t.clientY - ((o == null ? void 0 : o.top) ?? 0)) / e.scale
  };
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const le = { ATTRIBUTE: 1, CHILD: 2, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4 }, Fi = (i) => (...e) => ({ _$litDirective$: i, values: e });
let Bi = class {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, t, n) {
    this._$Ct = e, this._$AM = t, this._$Ci = n;
  }
  _$AS(e, t) {
    return this.update(e, t);
  }
  update(e, t) {
    return this.render(...t);
  }
};
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: nr } = Ss, Bn = (i) => i, ir = (i) => i.strings === void 0, zn = () => document.createComment(""), Ee = (i, e, t) => {
  var o;
  const n = i._$AA.parentNode, s = e === void 0 ? i._$AB : e._$AA;
  if (t === void 0) {
    const r = n.insertBefore(zn(), s), l = n.insertBefore(zn(), s);
    t = new nr(r, l, i, i.options);
  } else {
    const r = t._$AB.nextSibling, l = t._$AM, a = l !== i;
    if (a) {
      let u;
      (o = t._$AQ) == null || o.call(t, i), t._$AM = i, t._$AP !== void 0 && (u = i._$AU) !== l._$AU && t._$AP(u);
    }
    if (r !== s || a) {
      let u = t._$AA;
      for (; u !== r; ) {
        const f = Bn(u).nextSibling;
        Bn(n).insertBefore(u, s), u = f;
      }
    }
  }
  return t;
}, re = (i, e, t = i) => (i._$AI(e, t), i), sr = {}, zi = (i, e = sr) => i._$AH = e, or = (i) => i._$AH, yt = (i) => {
  i._$AR(), i._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Un = (i, e, t) => {
  const n = /* @__PURE__ */ new Map();
  for (let s = e; s <= t; s++) n.set(i[s], s);
  return n;
}, Ui = Fi(class extends Bi {
  constructor(i) {
    if (super(i), i.type !== le.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(i, e, t) {
    let n;
    t === void 0 ? t = e : e !== void 0 && (n = e);
    const s = [], o = [];
    let r = 0;
    for (const l of i) s[r] = n ? n(l, r) : r, o[r] = t(l, r), r++;
    return { values: o, keys: s };
  }
  render(i, e, t) {
    return this.dt(i, e, t).values;
  }
  update(i, [e, t, n]) {
    const s = or(i), { values: o, keys: r } = this.dt(e, t, n);
    if (!Array.isArray(s)) return this.ut = r, o;
    const l = this.ut ?? (this.ut = []), a = [];
    let u, f, c = 0, h = s.length - 1, d = 0, p = o.length - 1;
    for (; c <= h && d <= p; ) if (s[c] === null) c++;
    else if (s[h] === null) h--;
    else if (l[c] === r[d]) a[d] = re(s[c], o[d]), c++, d++;
    else if (l[h] === r[p]) a[p] = re(s[h], o[p]), h--, p--;
    else if (l[c] === r[p]) a[p] = re(s[c], o[p]), Ee(i, a[p + 1], s[c]), c++, p--;
    else if (l[h] === r[d]) a[d] = re(s[h], o[d]), Ee(i, s[c], s[h]), h--, d++;
    else if (u === void 0 && (u = Un(r, d, p), f = Un(l, c, h)), u.has(l[c])) if (u.has(l[h])) {
      const g = f.get(r[d]), v = g !== void 0 ? s[g] : null;
      if (v === null) {
        const w = Ee(i, s[c]);
        re(w, o[d]), a[d] = w;
      } else a[d] = re(v, o[d]), Ee(i, s[c], v), s[g] = null;
      d++;
    } else yt(s[h]), h--;
    else yt(s[c]), c++;
    for (; d <= p; ) {
      const g = Ee(i, a[p + 1]);
      re(g, o[d]), a[d++] = g;
    }
    for (; c <= h; ) {
      const g = s[c++];
      g !== null && yt(g);
    }
    return this.ut = r, zi(i, a), j;
  }
});
var Wi = "M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z", rr = "M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z", lr = "M17 6H7C3.69 6 1 8.69 1 12S3.69 18 7 18H17C20.31 18 23 15.31 23 12S20.31 6 17 6M17 16H7C4.79 16 3 14.21 3 12S4.79 8 7 8H17C19.21 8 21 9.79 21 12S19.21 16 17 16M17 9C15.34 9 14 10.34 14 12S15.34 15 17 15 20 13.66 20 12 18.66 9 17 9Z", ar = "M8 2C6.89 2 6 2.89 6 4V16C6 17.11 6.89 18 8 18H9V20H6V22H9C10.11 22 11 21.11 11 20V18H13V20C13 21.11 13.89 22 15 22H18V20H15V18H16C17.11 18 18 17.11 18 16V4C18 2.89 17.11 2 16 2H8M12 4.97A2 2 0 0 1 14 6.97A2 2 0 0 1 12 8.97A2 2 0 0 1 10 6.97A2 2 0 0 1 12 4.97M10 14.5H14V16H10V14.5Z";
function Hi(i, e, t) {
  switch (i) {
    case "up":
      return { x: -e.w / 2, y: -t - e.h };
    case "down":
      return { x: -e.w / 2, y: t };
    case "left":
      return { x: -t - e.w, y: -e.h / 2 };
    case "right":
      return { x: t, y: -e.h / 2 };
    case "up-left":
      return { x: -t - e.w, y: -t - e.h };
    case "up-right":
      return { x: t, y: -t - e.h };
    case "down-left":
      return { x: -t - e.w, y: t };
    case "down-right":
      return { x: t, y: t };
  }
}
function cr(i) {
  return Math.abs(i.x) >= Math.abs(i.y) ? i.x >= 0 ? "right" : "left" : i.y >= 0 ? "down" : "up";
}
function ur(i, e, t, n) {
  const s = [i, i + t / 2, i + t], o = [e, e + n / 2, e + n], r = [];
  for (const l of s) for (const a of o) (l !== s[1] || a !== o[1]) && r.push({ x: l, y: a });
  return r;
}
function hr(i, e, t, n, s) {
  const o = ur(e, t, n, s);
  if (!o.every((l) => lt(i, l)) || i.some((l) => l.x > e && l.x < e + n && l.y > t && l.y < t + s)) return null;
  let r = 1 / 0;
  for (const l of o)
    for (let a = 0; a < i.length; a++) r = Math.min(r, st(l, i[a], i[(a + 1) % i.length]));
  return r;
}
function dr(i, e, t, n, s) {
  const o = e.placement.mode === "wall", r = o ? cr(t.normal ?? t.dir) : "right";
  let l = null, a = 1 / 0;
  for (const h of i.zones) {
    const d = K(i, h);
    if (d.length < 3 || !lt(d, t.pt)) continue;
    const p = Math.abs(Re(d));
    p < a && (a = p, l = d);
  }
  if (!l) return r;
  const u = (h) => {
    const d = Hi(h, n, s);
    return hr(l, t.pt.x + d.x, t.pt.y + d.y, n.w, n.h);
  }, f = (h) => {
    let d = null, p = -1;
    for (const g of h) {
      const v = u(g);
      v !== null && v > p && (d = g, p = v);
    }
    return d;
  }, c = ["down-right", "down-left", "up-right", "up-left"];
  if (o) {
    const h = r === "up" || r === "down", d = { up: "down", down: "up", left: "right", right: "left" }[r];
    if (u(r) !== null) return r;
    const p = c.filter((g) => h ? g.startsWith(r) : g.endsWith(r));
    return f(p) ?? f(h ? ["right", "left"] : ["down", "up"]) ?? (u(d) !== null ? d : r);
  }
  return f(["right", "left"]) ?? f(c) ?? f(["down", "up"]) ?? r;
}
const W = (i) => i.length === 0 ? "" : `M${i.map((e) => `${e.x} ${e.y}`).join("L")}Z`;
function ve(i, e, t) {
  let n = i.get(e);
  return n === void 0 && (n = t(e), i.set(e, n)), n;
}
function fr(i) {
  return i === null ? "—" : `${i.toFixed(1)} ${M("unit.m2")}`;
}
const Fe = 12, L = "non-scaling-stroke", pr = 7, gr = 10, Qe = "#f43f5e", Wn = "3 2", Hn = 18, mr = 6, Vn = 11, wr = 0.6, br = "M21,16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V7.5C3,7.12 3.21,6.79 3.53,6.62L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.79,6.79 21,7.12 21,7.5V16.5M12,4.15L6.04,7.5L12,10.85L17.96,7.5L12,4.15M5,15.91L11,19.29V12.58L5,9.21V15.91M19,15.91V9.21L13,12.58V19.29L19,15.91Z", Vi = 24, Be = 4, qn = 4, Ve = Fe * 0.85, yr = 0.58;
function vr(i, e, t, n) {
  const s = Vi;
  if (!e) return { mode: "stacked", iconX: 0, iconY: 0, labelX: 0, labelY: 0, labelAnchor: "middle" };
  const o = t * Math.PI / 180, r = Math.abs(Math.cos(o)), l = Math.abs(Math.sin(o)), [a, u] = i.shape === "circle" ? [i.diameter / Math.SQRT2, i.diameter / Math.SQRT2] : [i.width * r + i.depth * l, i.width * l + i.depth * r], f = a * n - 2 * qn, c = u * n - 2 * qn, h = e.length * yr * Ve, d = s + Be + Ve, p = s + Be + h, g = Math.max(s, h), v = (E, $) => Math.max(0, E - f) + Math.max(0, $ - c), w = v(g, d), k = v(p, s);
  if (w > 0 && k < w) {
    const E = -p / 2;
    return {
      mode: "line",
      iconX: (E + s / 2) / n,
      iconY: 0,
      labelX: (E + s + Be) / n,
      labelY: 0,
      labelAnchor: "start"
    };
  }
  const A = -d / 2;
  return {
    mode: "stacked",
    iconX: 0,
    iconY: (A + s / 2) / n,
    labelX: 0,
    labelY: (A + s + Be + Ve / 2) / n,
    labelAnchor: "middle"
  };
}
function $r(i, e, t, n = 0, s = 0) {
  const o = Vi / e;
  return customElements.get("ha-icon") ? y`<foreignObject class="equipment-icon" x=${n - o / 2} y=${s - o / 2} width=${o} height=${o}
      style="pointer-events:none">
      <ha-icon icon=${i} style=${`--mdc-icon-size:${o}px;color:${t};display:block`}></ha-icon></foreignObject>` : y`<g class="equipment-icon" transform=${`translate(${n - o / 2} ${s - o / 2}) scale(${o / 24})`}>
    <path d=${br} fill=${t}></path></g>`;
}
const xr = "__preview__", kr = {
  unbound: "var(--secondary-text-color, #94a3b8)",
  partial: "#f59e0b",
  missing: "#f43f5e"
}, _r = /* @__PURE__ */ new WeakMap();
function qi(i, e) {
  const t = rt(e.props.kind);
  if (!t) return [];
  const n = Mo(i, t), s = ve(_r, n, () => /* @__PURE__ */ new WeakMap());
  let o = s.get(e);
  return o || (o = zo(i, e, () => n), s.set(e, o)), o;
}
function Je(i, e) {
  return i.props.kind === "ceiling_light" && i.props.shape === "round" ? Math.max(i.props.diameter / 2, e) : e;
}
function Sr(i, e, t, n, s, o = t, r = !1) {
  const l = i.props, a = { stroke: t, fill: n }, u = s ?? b;
  switch (l.kind) {
    case "ceiling_light":
      return l.shape === "linear" ? y`<rect class="icon" x=${-l.length / 2} y=${-l.width / 2} width=${l.length} height=${l.width}
          fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></rect>` : l.shape === "spot" ? y`<circle class="icon" r=${e / 3} fill=${r ? n : t} stroke=${t} stroke-width="1" stroke-dasharray=${u} vector-effect=${L}></circle>` : y`<circle class="icon" r=${Je(i, e)} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></circle>`;
    case "wall_light":
      return y`<path class="icon" d=${`M0 ${-e}A${e} ${e} 0 0 0 0 ${e}Z`} fill=${a.fill} stroke=${a.stroke}
        stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></path>`;
    case "motion_sensor": {
      const f = (c) => `M${e * c} ${-e * c * 0.8}A${e * c} ${e * c * 0.8} 0 0 1 ${e * c} ${e * c * 0.8}`;
      return y`<circle class="icon" r=${e * 0.6} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></circle>
        <path class="arcs" d=${f(1) + f(1.5)} fill="none" stroke=${t} stroke-width="1.5" vector-effect=${L}></path>`;
    }
    case "illuminance_sensor": {
      let f = "";
      for (let c = 0; c < 8; c++) {
        const h = c * Math.PI / 4;
        f += `M${Math.cos(h) * e * 1.15} ${Math.sin(h) * e * 1.15}L${Math.cos(h) * e * 1.6} ${Math.sin(h) * e * 1.6}`;
      }
      return y`<circle class="icon" r=${e * 0.7} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></circle>
        <path class="rays" d=${f} fill="none" stroke=${t} stroke-width="1.5" vector-effect=${L}></path>`;
    }
    case "wall_switch":
      return y`<rect class="icon" x=${-e * 0.6} y=${-e * 0.6} width=${e * 1.2} height=${e * 1.2} fill=${a.fill}
        stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></rect>`;
    case "valve":
      return y`<path class="icon" d=${`M${-e} ${-e * 0.6}L${e} ${e * 0.6}L${e} ${-e * 0.6}L${-e} ${e * 0.6}Z`} fill=${a.fill}
        stroke=${a.stroke} stroke-width="1.5" stroke-linejoin="round" stroke-dasharray=${u} vector-effect=${L}></path>`;
    case "leak_sensor":
      return y`<circle class="icon" r=${e * 0.7} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></circle>
        <path class="drop" d=${`M0 ${-e * 0.4}Q${e * 0.3} ${e * 0.05} 0 ${e * 0.3}Q${-e * 0.3} ${e * 0.05} 0 ${-e * 0.4}Z`} fill=${o} stroke=${o} stroke-width="1" vector-effect=${L}></path>`;
    case "smart_button":
      return y`<rect class="icon" x=${-e * 0.6} y=${-e * 0.6} width=${e * 1.2} height=${e * 1.2} rx=${e * 0.35}
        fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u}
        vector-effect=${L}></rect>
        <circle class="dot" r=${e * 0.18} fill=${t}></circle>`;
    case "socket":
      return y`<circle class="icon" r=${e} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></circle>
        <circle class="dot" cx=${-e * 0.4} r=${e * 0.15} fill=${o}></circle>
        <circle class="dot" cx=${e * 0.4} r=${e * 0.15} fill=${o}></circle>`;
    case "virtual_switch":
      return y`<rect class="icon" x=${-e} y=${-e * 0.55} width=${e * 2} height=${e * 1.1} rx=${e * 0.55} fill=${a.fill}
        stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></rect>
        <circle class="dot" cx=${-e * 0.45} r=${e * 0.3} fill=${o}></circle>`;
    case "speaker":
      return y`<rect class="icon" x=${-e * 0.7} y=${-e} width=${e * 1.4} height=${e * 2} rx=${e * 0.25} fill=${a.fill}
        stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></rect>
        <circle class="dot" cy=${e * 0.3} r=${e * 0.42} fill="none" stroke=${o} stroke-width="1.5" vector-effect=${L}></circle>
        <circle class="dot" cy=${-e * 0.55} r=${e * 0.16} fill=${o}></circle>`;
    case "climate_sensor":
      return y`<circle class="icon" cx=${-e * 0.3} r=${e * 0.45} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></circle>
        <path class="thermo" d=${`M${-e * 0.3} ${-e * 0.45}V${-e * 1.1}M${-e * 0.3} ${-e * 0.45}H${-e * 1.1}`} fill="none" stroke=${t} stroke-width="1.5" vector-effect=${L}></path>
        <path class="drop" d=${`M${e * 0.7} ${-e * 0.7}Q${e * 1.1} ${-e * 0.1} ${e * 0.7} ${e * 0.3}Q${e * 0.3} ${-e * 0.1} ${e * 0.7} ${-e * 0.7}Z`} fill=${t} stroke=${t} stroke-width="1" vector-effect=${L}></path>`;
    case "exhaust_fan": {
      let f = "";
      for (let c = 0; c < 4; c++) {
        const h = c * Math.PI / 2 + Math.PI / 4;
        f += `M0 0L${Math.cos(h) * e * 0.85} ${Math.sin(h) * e * 0.85}`;
      }
      return y`<circle class="icon" r=${e} fill=${a.fill} stroke=${a.stroke} stroke-width="1.5" stroke-dasharray=${u} vector-effect=${L}></circle>
        <path class="blades" d=${f} fill="none" stroke=${o} stroke-width="1.5" vector-effect=${L}></path>`;
    }
    default:
      return y`${b}`;
  }
}
function Er(i, e, t, n, s, o) {
  const r = i.props;
  if (r.kind !== "equipment") return y`${b}`;
  const l = vr(r, r.label, n, e.scale), a = o ?? b, u = r.shape === "circle" ? y`<circle class="equipment-body" r=${r.diameter / 2} fill=${e.palette.deviceFill} stroke=${t}
        stroke-width="1.5" stroke-dasharray=${a} vector-effect=${L}></circle>
      ${s ? y`<circle class="equipment-lit" r=${r.diameter / 2} fill=${t} fill-opacity="0.3"></circle>` : b}` : y`<rect class="equipment-body" x=${-r.width / 2} y=${-r.depth / 2} width=${r.width} height=${r.depth}
        fill=${e.palette.deviceFill} stroke=${t} stroke-width="1.5" stroke-dasharray=${a} vector-effect=${L}></rect>
      ${s ? y`<rect class="equipment-lit" x=${-r.width / 2} y=${-r.depth / 2} width=${r.width} height=${r.depth}
        fill=${t} fill-opacity="0.3"></rect>` : b}`;
  return y`
    <g transform=${`rotate(${n})`}>${u}</g>
    ${$r(r.icon, e.scale, t, l.iconX, l.iconY)}
    <text class="equipment-label" x=${l.labelX} y=${l.labelY} text-anchor=${l.labelAnchor} dominant-baseline="middle"
      font-size=${Ve / e.scale}
      fill=${t} font-family="system-ui, sans-serif">${r.label}</text>
    <g class="equipment-data"></g>`;
}
function Ar(i, e, t = 0) {
  return i === "bound" ? b : y`<circle class=${`bind-ring bind-${i}`} r=${Math.max(Fe * 1.7 / e, t + 4 / e)} fill="none" style=${`stroke:${kr[i]}`}
    stroke-width="2" stroke-dasharray=${i === "unbound" ? "4 3" : b} vector-effect=${L}></circle>`;
}
function Mr(i, e, t) {
  if (i.status !== "error") return b;
  const n = e * 0.9, s = -e * 0.9, o = gr / t.scale;
  return y`<g class="badge" data-badge="alert">
    <circle cx=${n} cy=${s} r=${pr / t.scale} fill=${t.palette.background} stroke=${Qe} stroke-width="1.5"
      vector-effect=${L}></circle>
    <path d=${Wi} fill=${Qe} transform=${`translate(${n - o / 2} ${s - o / 2}) scale(${o / 24})`}></path>
  </g>`;
}
function Lr(i, e) {
  return i === "motion" ? e.motionCone : i === "leak" || i === "unmatched" ? Qe : i === "event" ? e.selection : i === "mode" ? e.modeBubble : e.device;
}
function Or(i, e, t, n, s, o) {
  const r = [...n.shown.map((w) => [w, "bubble-in"]), ...n.leaving.map((w) => [w, "bubble-out"])];
  if (r.length === 0) return b;
  const l = 1 / o.scale, a = r.map(([w]) => (w.text.length * Vn * wr + 2 * mr) * l), u = Hn * l, f = (Hn + 2) * l, c = { w: Math.max(...a), h: u + f * (r.length - 1) }, h = s + 4 * l, d = Math.max(1, n.shown.length), p = dr(i, e, t, { w: Math.max(...a.slice(0, d)), h: u + f * (d - 1) }, h), g = Hi(p, c, h), v = ([w, k], A) => `${k}:${w.id ?? (w.key === void 0 ? `#${A}` : "")}:${w.key ?? ""}`;
  return y`${Ui(r.map((w, k) => [w, k]), ([w, k]) => v(w, k), ([[w, k], A]) => {
    const E = a[A], $ = g.x + (c.w - E) / 2, _ = g.y + (p.startsWith("up") ? r.length - 1 - A : A) * f, P = Lr(w.tone, o.palette);
    return y`<g class=${`bubble ${k}`} data-tone=${w.tone}>
      <rect x=${$} y=${_} width=${E} height=${u} rx=${u / 2} fill=${o.palette.background} stroke=${P} stroke-width="1.5"
        vector-effect=${L}></rect>
      <text x=${$ + E / 2} y=${_ + u / 2} text-anchor="middle" dominant-baseline="central" fill=${P} font-weight="700"
        font-size=${Vn * l} font-family="system-ui, sans-serif">${w.text}</text>
    </g>`;
  })}`;
}
function Pr(i, e) {
  const t = i.props;
  return t.kind === "equipment" ? (t.shape === "circle" ? t.diameter / 2 : Math.hypot(t.width, t.depth) / 2) * Math.SQRT1_2 : Je(i, Fe / e.scale);
}
function Cr(i, e, t, n) {
  var r;
  const s = (r = n.bubbles) == null ? void 0 : r.call(n, e), o = s ? Or(i, e, t, s, Pr(e, n), n) : b;
  return o === b ? b : y`<g class="device-bubbles" data-id=${e.id} transform=${`translate(${t.pt.x} ${t.pt.y})`}
    opacity=${n.dim ? String(n.palette.dimOpacity) : b}>${o}</g>`;
}
function Ir(i, e, t, n) {
  var A, E, $;
  const s = t.palette, o = i.invalid ? s.invalid : s.device, r = Fe / t.scale, l = Math.atan2(e.dir.y, e.dir.x) * 180 / Math.PI, a = !n && ((A = t.selection) == null ? void 0 : A.kind) === "device" && t.selection.id === i.id, u = !n && lo(i.props.kind), f = u ? (E = t.containerState) == null ? void 0 : E.call(t, i) : void 0, c = n || ($ = t.live) == null ? void 0 : $.call(t, i), h = (c == null ? void 0 : c.look) === "on" || (c == null ? void 0 : c.look) === "active", d = u && !!t.containerState && !f || (c == null ? void 0 : c.look) === "no-data", p = i.props.kind, g = !h || i.invalid ? o : p === "leak_sensor" ? Qe : p === "motion_sensor" ? s.motionCone : o, v = `device device-${i.props.kind}${a ? " selected" : ""}${i.invalid ? " invalid" : ""}${n ? " device-preview" : ""}` + (d ? " no-data" : ""), w = n ? "0.5" : t.dim ? String(s.dimOpacity) : b, k = i.props.kind === "equipment" ? i.props.shape === "circle" ? i.props.diameter / 2 : Math.hypot(i.props.width, i.props.depth) / 2 : Math.max(r * 1.6, Je(i, r));
  return y`
    <g class=${v} data-id=${i.id} opacity=${w} transform=${`translate(${e.pt.x} ${e.pt.y})`}>
      ${a ? y`<circle class="selection-ring" r=${k + 4 / t.scale} fill="none" stroke=${s.selection}
        stroke-width="2" stroke-dasharray="4 3" vector-effect=${L}></circle>` : b}
      ${i.props.kind === "equipment" ? Er(i, t, o, l, h, d ? Wn : void 0) : y`<g transform=${`rotate(${l})`}>${Sr(
    i,
    r,
    g,
    h ? g : s.deviceFill,
    d ? Wn : void 0,
    h ? s.deviceFill : g,
    (c == null ? void 0 : c.look) === "off"
  )}</g>`}
      ${t.bindingStatus && !n ? Ar(t.bindingStatus(i), t.scale, Je(i, r)) : b}
      ${f ? Mr(f, r, t) : b}
    </g>`;
}
function jn(i, e, t, n) {
  const s = qi(i, e);
  if (s.length === 0) return b;
  const o = t.palette, r = e.invalid ? o.invalid : rt(e.props.kind) === "motion" ? o.motionCone : o.cone, l = n ? "0.5" : t.dim ? String(o.dimOpacity) : b, a = s.map(W).join("");
  return e.props.kind === "ceiling_light" ? y`<path class="pool" d=${a} fill="none" stroke=${r} stroke-width="1.5" stroke-dasharray="6 4"
      fill-rule="evenodd" opacity=${l} vector-effect=${L}></path>` : y`<path class="cone" d=${a} fill=${r} fill-opacity="0.18"
    fill-rule="evenodd" stroke=${r} stroke-opacity="0.5" stroke-width="1" opacity=${l}
    vector-effect=${L}></path>`;
}
function Tr(i, e, t, n) {
  const s = qi(i, e);
  let o = 0;
  for (const u of s) for (const f of u) o = Math.max(o, Math.hypot(f.x - t.pt.x, f.y - t.pt.y));
  o === 0 && (o = Fe * 3 / n.scale);
  const r = `lg-${e.id}`, l = n.palette.device, a = n.dim ? String(n.palette.dimOpacity) : b;
  return y`<g class="light-live" opacity=${a}>
    <defs><radialGradient id=${r} gradientUnits="userSpaceOnUse" cx=${t.pt.x} cy=${t.pt.y} r=${o}>
      <stop offset="0" stop-color=${l} stop-opacity="0.35"></stop><stop offset="1" stop-color=${l} stop-opacity="0"></stop>
    </radialGradient></defs>
    ${s.length ? y`<path class="light-fill" d=${s.map(W).join("")} fill=${`url(#${r})`} fill-rule="evenodd" stroke="none"></path>` : y`<circle class="light-fill" cx=${t.pt.x} cy=${t.pt.y} r=${o} fill=${`url(#${r})`} stroke="none"></circle>`}
  </g>`;
}
function Nr(i, e) {
  var r;
  if (((r = e.selection) == null ? void 0 : r.kind) !== "device" || e.bindingStatus) return b;
  const t = e.selection.id, n = i.devices.find((l) => l.id === t), s = n ? Vo(i, n, e.scale) : null;
  if (!s) return b;
  const o = e.palette.selection;
  return y`<g class="aim-handle" opacity=${e.dim ? String(e.palette.dimOpacity) : b}>
    <line x1=${s.from.x} y1=${s.from.y} x2=${s.to.x} y2=${s.to.y} stroke=${o} stroke-width="2" vector-effect=${L}></line>
    <circle class="aim-knob" cx=${s.to.x} cy=${s.to.y} r=${6 / e.scale} fill=${e.palette.deviceFill} stroke=${o}
      stroke-width="2" vector-effect=${L} style="cursor:grab"></circle>
  </g>`;
}
function Dr(i, e) {
  const t = [];
  for (const n of i.devices) {
    const s = se(i, n);
    s && t.push({ d: n, pose: s, preview: !1 });
  }
  if (e.preview) {
    const n = { id: xr, name: "", placement: e.preview.placement, props: e.preview.props, invalid: e.preview.invalid }, s = se(i, n);
    s && t.push({ d: n, pose: s, preview: !0 });
  }
  return y`
    <g class="cones">${t.map((n) => {
    if (!e.showCones) return b;
    if (e.live && !n.preview) {
      const s = e.live(n.d).look, o = n.d.props.kind;
      return o === "ceiling_light" || o === "wall_light" ? s === "on" ? Tr(i, n.d, n.pose, e) : b : o === "motion_sensor" && s === "active" ? jn(i, n.d, e, !1) : b;
    }
    return jn(i, n.d, e, n.preview);
  })}</g>
    <g class="devices">${t.map((n) => Ir(n.d, n.pose, e, n.preview))}</g>
    ${Nr(i, e)}
    ${e.bubbles ? y`<g class="bubbles">${t.map((n) => n.preview ? b : Cr(i, n.d, n.pose, e))}</g>` : b}`;
}
const Gn = ["#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#f472b6", "#60a5fa", "#f97316", "#2dd4bf"], ji = (i) => Gn[i % Gn.length], pe = "non-scaling-stroke", Rr = "0.55", Fr = /* @__PURE__ */ new WeakMap();
function Br(i, e, t, n) {
  const s = n.palette, o = ji(t), r = n.selectedId === e.id, l = ve(Fr, i, Qo).get(e.id), a = 12 / n.scale;
  return y`
    <g class="zone-item" data-id=${e.id}>
      <path class=${`zone${e.invalid ? " broken" : ""}${r ? " selected" : ""}`} data-id=${e.id}
        d=${W(K(i, e))} fill=${e.invalid ? "url(#zone-hatch)" : o}
        fill-opacity=${e.invalid ? b : "0.16"} stroke=${o} stroke-width="1.5" vector-effect=${pe}
        opacity=${n.selectedId !== null && !r ? Rr : b}></path>
      ${l ? y`<text class="zone-label" x=${l.x} y=${l.y} text-anchor="middle" font-size=${a} font-family="system-ui, sans-serif">
        <tspan x=${l.x} dy=${-0.2 * a} font-weight="600" fill=${e.invalid ? s.invalid : s.text}>${e.name}</tspan>
        <tspan x=${l.x} dy=${1.2 * a} font-size=${a * 0.9} fill=${s.zoneLabel}>${fr(Xo(i, e))}</tspan>
      </text>` : b}
    </g>`;
}
function zr(i, e) {
  const t = e.palette, n = i.zones.map((o, r) => ({ z: o, i: r }));
  if (e.mode !== "plan")
    return y`<g class="zones" opacity=${String(t.dimOpacity)}>${n.map(({ z: o, i: r }) => y`
      <path class="zone" data-id=${o.id} d=${W(K(i, o))} fill="none" stroke=${ji(r)} stroke-width="1"
        vector-effect=${pe}></path>`)}</g>`;
  const s = 8 / e.scale;
  return y`
    <defs>
      <pattern id="zone-hatch" patternUnits="userSpaceOnUse" width=${s} height=${s} patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2=${s} stroke=${t.invalid} stroke-width=${1.5 / e.scale}></line>
      </pattern>
    </defs>
    <g class="zones">${n.map(({ z: o, i: r }) => Br(i, o, r, e))}</g>`;
}
function Ur(i, e, t) {
  const n = t.palette, s = 14 / t.scale;
  return y`<g class="zone-members">${Zo(i, e).map(({ device: o, participates: r }) => {
    const l = se(i, o);
    return l ? r ? y`<circle class="member-ring in" cx=${l.pt.x} cy=${l.pt.y} r=${s} fill="none" stroke=${n.selection}
          stroke-width="2" vector-effect=${pe}></circle>` : y`<circle class="member-ring out" cx=${l.pt.x} cy=${l.pt.y} r=${s} fill="none" stroke=${n.dim}
          stroke-width="1.5" stroke-dasharray="3 3" vector-effect=${pe}></circle>` : b;
  })}</g>`;
}
function Wr(i, e, t) {
  if (e.shape.kind !== "polygon") return b;
  const n = t.palette, s = e.shape.vertices;
  return y`${K(i, e).map((o, r) => {
    const l = s[r], a = l.kind === "free" && l.lost === !0, u = t.vertex === r;
    return y`<circle class=${`zone-vertex${a ? " lost" : ""}${u ? " on" : ""}`} data-index=${r} cx=${o.x} cy=${o.y}
      r=${5 / t.scale} fill=${u ? n.selection : n.background} stroke=${a ? n.invalid : n.selection} stroke-width="2"
      vector-effect=${pe}></circle>`;
  })}`;
}
function Hr(i, e) {
  const t = i.cursor ? [...i.points, i.cursor] : i.points;
  return y`<polyline class=${`zone-draft${i.invalid ? " invalid" : ""}`} points=${t.map((n) => `${n.x},${n.y}`).join(" ")}
    fill="none" stroke=${i.invalid ? e.palette.invalid : e.palette.selection} stroke-width="2" stroke-dasharray="5 3"
    vector-effect=${pe}></polyline>`;
}
function Vr(i, e) {
  const t = e.selectedId === null ? void 0 : i.zones.find((n) => n.id === e.selectedId);
  return y`<g class="zone-overlay">
    ${t ? y`<path class="zone-outline" data-id=${t.id} d=${W(K(i, t))} fill="none"
      stroke=${e.palette.selection} stroke-width="2.5" vector-effect=${pe}></path>` : b}
    ${t ? Ur(i, t.id, e) : b}
    ${t ? Wr(i, t, e) : b}
    ${e.draft ? Hr(e.draft, e) : b}</g>`;
}
function qr(i) {
  const e = Math.round(i), t = String(Math.abs(e)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return e < 0 ? `-${t}` : t;
}
const jr = /* @__PURE__ */ new WeakMap(), Gr = /* @__PURE__ */ new WeakMap(), Gi = /* @__PURE__ */ new WeakMap();
function at(i, e, t) {
  const n = H(i.dir), s = S(i.a, x(i.dir, e)), o = S(i.a, x(i.dir, t));
  return [S(s, x(n, i.leftOff)), S(o, x(n, i.leftOff)), O(o, x(n, i.rightOff)), O(s, x(n, i.rightOff))];
}
function Ie(i, e) {
  const t = i.walls.find((n) => n.id === e);
  if (!t) return null;
  try {
    const n = ot(i, t);
    return n.len < 1e-9 ? null : n;
  } catch {
    return null;
  }
}
const T = "non-scaling-stroke";
function Xr(i, e) {
  const t = /* @__PURE__ */ new Map();
  for (const l of i.walls)
    t.set(l.a, (t.get(l.a) ?? 0) + 1), t.set(l.b, (t.get(l.b) ?? 0) + 1);
  const n = 6 / e.scale, s = 5 / e.scale, o = 2 / e.scale, r = [];
  for (const l of i.walls) {
    const a = Ie(i, l.id);
    if (!a) continue;
    const u = H(a.dir);
    for (const [f, c, h] of [[l.a, a.a, a.dir], [l.b, a.b, x(a.dir, -1)]]) {
      const d = i.nodes.find(($) => $.id === f);
      if (!d || d.host || t.get(f) !== 1) continue;
      const p = S(c, x(u, a.leftOff + n)), g = O(c, x(u, a.rightOff + n)), v = x(u, 1), w = x(S(p, g), 0.5), k = S(O(w, x(v, -o)), x(h, s / 2)), A = O(O(w, x(v, o)), x(h, s / 2)), E = [p, k, A, g];
      r.push(y`<path class="wall-break" d=${`M${E.map(($) => `${$.x} ${$.y}`).join("L")}`} fill="none"
        stroke=${e.palette.breakLine} stroke-width="1.5" stroke-linejoin="round" vector-effect=${T}></path>`);
    }
  }
  return r.length ? y`${r}` : b;
}
function Yr(i, e, t) {
  const n = H(i.dir), s = (e.swing ?? "left") === "left", o = s ? n : x(n, -1), r = s ? i.leftOff : i.rightOff, [l, a] = (e.hinge ?? "start") === "start" ? [e.offset, e.offset + e.width] : [e.offset + e.width, e.offset], u = S(S(i.a, x(i.dir, l)), x(o, r)), f = S(S(i.a, x(i.dir, a)), x(o, r)), c = S(u, x(o, e.width)), h = q(O(c, u), O(f, u)) > 0 ? 1 : 0;
  return y`
    <line x1=${u.x} y1=${u.y} x2=${c.x} y2=${c.y} stroke=${t} stroke-width="1.5" vector-effect=${T}></line>
    <path d=${`M${c.x} ${c.y}A${e.width} ${e.width} 0 0 ${h} ${f.x} ${f.y}`} fill="none" stroke=${t}
      stroke-width="1" vector-effect=${T}></path>`;
}
function Zr(i, e, t) {
  const n = H(i.dir), s = i.leftOff + i.rightOff, o = [i.leftOff - s / 3, i.leftOff - 2 * s / 3].map((r) => {
    const l = S(S(i.a, x(i.dir, e.offset)), x(n, r)), a = S(S(i.a, x(i.dir, e.offset + e.width)), x(n, r));
    return y`<line x1=${l.x} y1=${l.y} x2=${a.x} y2=${a.y} stroke=${t} stroke-width="1.5" vector-effect=${T}></line>`;
  });
  return y`${o}`;
}
function Kr(i, e, t) {
  const n = Ie(i, e.wallId);
  if (!n) return b;
  const s = t.palette, o = e.invalid ? s.invalid : e.kind === "window" ? s.window : s.door, r = at(n, e.offset, e.offset + e.width), l = e.kind === "door" || e.kind === "gate" || e.kind === "wicket";
  return y`
    <g class=${`opening ${e.kind}${e.invalid ? " invalid" : ""}`}>
      <path d=${W(r)} fill=${e.invalid ? s.invalid : "none"} fill-opacity="0.45"></path>
      ${l ? Yr(n, e, o) : e.kind === "window" ? Zr(n, e, o) : b}
    </g>`;
}
function Xn(i, e, t, n, s) {
  const o = s.palette.dim, r = 6 / s.scale, l = S(i, x(t, n)), a = S(e, x(t, n)), u = (c, h) => {
    const d = S(h, x(t, n + r));
    return y`<line x1=${c.x} y1=${c.y} x2=${d.x} y2=${d.y} stroke=${o} stroke-width="0.75" vector-effect=${T}></line>`;
  }, f = S(x(S(l, a), 0.5), x(t, 9 / s.scale));
  return y`
    <g class="dim">
      ${u(S(i, x(t, 2 / s.scale)), i)}${u(S(e, x(t, 2 / s.scale)), e)}
      <line x1=${l.x} y1=${l.y} x2=${a.x} y2=${a.y} stroke=${o} stroke-width="1" vector-effect=${T}></line>
      <text x=${f.x} y=${f.y} text-anchor="middle" dominant-baseline="middle" font-size=${11 / s.scale}
        fill=${o} font-family="system-ui, sans-serif">${qr(B(i, e))}</text>
    </g>`;
}
function Qr(i, e) {
  const t = e.selection;
  if (!t) return b;
  const n = e.palette, s = 4 / e.scale, o = (r) => y`<circle cx=${r.x} cy=${r.y} r=${s} fill=${n.selection}></circle>`;
  if (t.kind === "node") {
    const r = i.nodes.find((l) => l.id === t.id);
    return r ? o(r) : b;
  }
  if (t.kind === "wall") {
    const r = ve(Gi, i, Ai).get(t.id), l = Ie(i, t.id);
    if (!r || !l) return b;
    const a = H(l.dir);
    return y`
      <path d=${W(r)} fill=${n.selection} fill-opacity="0.15" stroke=${n.selection} stroke-width="1.5"
        stroke-dasharray="4 3" vector-effect=${T}></path>
      ${o(l.a)}${o(l.b)}
      ${Xn(l.a, l.b, a, l.leftOff + 18 / e.scale, e)}`;
  }
  if (t.kind === "opening") {
    const r = i.openings.find((h) => h.id === t.id), l = r ? Ie(i, r.wallId) : null;
    if (!r || !l) return b;
    const a = x(H(l.dir), -1), u = l.rightOff + 18 / e.scale, f = (h) => S(l.a, x(l.dir, h)), c = [[0, r.offset], [r.offset, r.offset + r.width], [r.offset + r.width, l.len]];
    return y`
      <path d=${W(at(l, r.offset, r.offset + r.width))} fill="none" stroke=${n.selection}
        stroke-width="1.5" stroke-dasharray="4 3" vector-effect=${T}></path>
      ${c.filter(([h, d]) => d - h >= 1).map(([h, d]) => Xn(f(h), f(d), a, u, e))}`;
  }
  if (t.kind === "zone" && e.mode === "automation") {
    const r = i.zones.find((l) => l.id === t.id);
    return r ? y`<path class="zone-pick" d=${W(K(i, r))} fill="none" stroke=${n.selection} stroke-width="2.5"
      vector-effect=${T}></path>` : b;
  }
  return b;
}
function Jr(i, e, t) {
  return B(i, e) < 1e-6 ? null : at(Si(i, e, t.thickness, t.baseline), 0, B(i, e));
}
function el(i, e) {
  const { preview: t, palette: n } = e, s = 1e7, o = t.orthoFrom, r = t.opening, l = r ? Ie(i, r.wallId) : null;
  return y`
    ${o ? y`<path d=${`M${o.x - s} ${o.y}H${o.x + s}M${o.x} ${o.y - s}V${o.y + s}`}
      stroke=${n.snap} stroke-width="0.75" stroke-dasharray="6 4" stroke-opacity="0.6" vector-effect=${T}></path>` : b}
    ${(t.walls ?? []).map((a) => {
    const u = Jr(a.a, a.b, a.props);
    return y`<g class="preview-wall">
        ${u ? y`<path d=${W(u)} fill=${n.selection} fill-opacity="0.35"></path>` : b}
        <line x1=${a.a.x} y1=${a.a.y} x2=${a.b.x} y2=${a.b.y} stroke=${n.selection} stroke-width="1"
          stroke-dasharray="4 3" vector-effect=${T}></line></g>`;
  })}
    ${r && l ? y`<path class=${`preview-opening${r.invalid ? " invalid" : ""}`}
      d=${W(at(l, r.offset, r.offset + r.width))}
      fill=${r.invalid ? n.invalid : r.kind === "window" ? n.window : n.selection} fill-opacity="0.55"></path>` : b}
    ${nl(i, e)}`;
}
function tl(i, e) {
  const t = e.palette, n = 5 / e.scale;
  return y`<g class="snap-start">
    <rect x=${i.x - n} y=${i.y - n} width=${2 * n} height=${2 * n} fill="none" stroke=${t.background}
      stroke-width="4" vector-effect=${T}></rect>
    <rect x=${i.x - n} y=${i.y - n} width=${2 * n} height=${2 * n} fill="none" stroke=${t.snap}
      stroke-width="1.5" vector-effect=${T}></rect></g>`;
}
function nl(i, e) {
  const t = e.preview, n = e.palette, s = t.anchor ? tl(t.anchor, e) : b, o = t.snap;
  if (!o || o.kind === "none") return s;
  const r = (d) => d / e.scale, { x: l, y: a } = o.pt, u = { stroke: n.background, width: "3" };
  let f, c = b;
  if (o.kind === "node" || o.kind === "corner") {
    const d = r(5);
    f = y`<g class=${o.kind === "node" ? "snap-node" : "snap-corner"}><rect x=${l - d} y=${a - d} width=${2 * d} height=${2 * d} fill=${n.snap}
      stroke=${u.stroke} stroke-width=${u.width} paint-order="stroke" vector-effect=${T}></rect></g>`;
  } else if (o.kind === "mid") {
    const d = r(11) / Math.sqrt(3), p = `M${l} ${a - d}L${l + d * 0.866} ${a + d / 2}L${l - d * 0.866} ${a + d / 2}Z`;
    f = y`<g class="snap-mid"><path d=${p} fill=${n.snap} stroke=${u.stroke} stroke-width=${u.width}
      paint-order="stroke" stroke-linejoin="round" vector-effect=${T}></path></g>`;
  } else if (o.kind === "zoneVertex") {
    const d = r(7), p = `M${l} ${a - d}L${l + d} ${a}L${l} ${a + d}L${l - d} ${a}Z`;
    f = y`<g class="snap-zone-vertex"><path d=${p} fill="none" stroke=${u.stroke} stroke-width="5"
      vector-effect=${T}></path><path d=${p} fill="none" stroke=${n.snap} stroke-width="2" vector-effect=${T}></path></g>`;
  } else if (o.kind === "wall" || o.kind === "zoneEdge") {
    const d = r(5), p = `M${l - d} ${a - d}L${l + d} ${a + d}M${l - d} ${a + d}L${l + d} ${a - d}`;
    f = y`<g class="snap-wall">
      <path d=${p} fill="none" stroke=${u.stroke} stroke-width="5" stroke-linecap="round" vector-effect=${T}></path>
      <path d=${p} fill="none" stroke=${n.snap} stroke-width="2" stroke-linecap="round" vector-effect=${T}></path></g>`;
    const g = o.endpoint.kind === "wall" ? ve(Gi, i, Ai).get(o.endpoint.wallId) : void 0;
    g && (c = y`<path class="snap-wall-hl" d=${W(g)} fill="none" stroke=${n.snap} stroke-width="2.5"
        stroke-opacity="0.9" vector-effect=${T}></path>`);
  } else {
    const d = r(4), p = `M${l - d} ${a}H${l + d}M${l} ${a - d}V${a + d}`;
    f = y`<g class="snap-grid">
      <path d=${p} fill="none" stroke=${u.stroke} stroke-width="4" stroke-linecap="round" vector-effect=${T}></path>
      <path d=${p} fill="none" stroke=${n.snap} stroke-width="1.5" stroke-linecap="round" vector-effect=${T}></path></g>`;
  }
  const h = M(`snapmark.${o.kind}`);
  return y`
    ${c}${s}${f}
    <text class="snap-label" x=${l + r(9)} y=${a - r(9)} font-size=${r(11)} fill=${n.snap} stroke=${n.background}
      stroke-width="3" paint-order="stroke" vector-effect=${T} font-family="system-ui, sans-serif">${h}</text>`;
}
function il(i, e) {
  var h;
  const t = e.preview.level ?? i, n = e.palette, s = ve(jr, t, (d) => vo(d)), o = t.walls.filter((d) => d.type === "railing" || d.type === "fence"), r = o.length ? ve(Gr, t, Mi) : null, l = e.selection, a = (e.mode ?? "plan") === "plan", u = a ? b : String(n.dimOpacity), f = (l == null ? void 0 : l.kind) === "zone" ? l.id : null, c = e.mode ?? "plan";
  return y`
    ${zr(t, { palette: n, scale: e.scale, selectedId: f, mode: c === "automation" ? "plan" : c })}
    <path class="walls" d=${s.map((d) => d.map(W).join("")).join("")} fill=${n.wall} fill-rule="evenodd" opacity=${u}></path>
    ${r ? y`<g class="railings" opacity=${u}>${o.flatMap((d) => (r.get(d.id) ?? []).map((p) => y`<path d=${W(p)} fill=${n.railing}></path>`))}</g>` : b}
    <g class="openings" opacity=${u}>${t.openings.map((d) => Kr(t, d, e))}</g>
    <g class="wall-breaks" opacity=${u}>${Xr(t, e)}</g>
    ${a ? Vr(t, {
    palette: n,
    scale: e.scale,
    selectedId: f,
    draft: e.preview.zoneDraft,
    vertex: ((h = e.preview.zoneVertex) == null ? void 0 : h.zoneId) === f ? e.preview.zoneVertex.index : null
  }) : b}
    <g class="devices-layer">${a ? b : Dr(t, {
    palette: n,
    scale: e.scale,
    selection: l,
    showCones: e.showCones ?? !0,
    dim: !1,
    preview: e.preview.device,
    ...c === "binding" || c === "automation" ? {
      bindingStatus: c === "binding" ? e.bindingStatus : void 0,
      containerState: e.containerState,
      live: e.live,
      bubbles: e.bubbles
    } : {}
  })}</g>
    <g class="selection">${Qr(t, e)}</g>
    <g class="preview">${el(t, e)}</g>`;
}
const sl = {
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
}, ol = {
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
function rl(i) {
  return i ? sl : ol;
}
const ll = $e`
  .bubble { pointer-events: none; transform-box: fill-box; transform-origin: center; }
  .bubble-in { animation: bubble-pop 180ms ease-out; }
  .bubble-out { animation: bubble-fade 400ms forwards; }
  @keyframes bubble-pop { 0% { transform: scale(0.6); opacity: 0; } 70% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
  @keyframes bubble-fade { from { opacity: 1; } to { opacity: 0; transform: scale(0.9); } }
  @media (prefers-reduced-motion: reduce) { .bubble-in, .bubble-out { animation: none; } .bubble-out { opacity: 0; } }
`, al = 3;
function xe(i) {
  if (typeof i == "number")
    return i === al ? "Connection lost" : `Connection error ${i}`;
  if (typeof i == "string") return i;
  if (i instanceof Error) return i.message;
  if (typeof i == "object" && i !== null) {
    const e = i;
    if (typeof e.message == "string" && e.message) return e.message;
    if (e.code !== void 0) return String(e.code);
  }
  return typeof i == "object" && i !== null ? "Unknown error" : String(i);
}
const Yn = /* @__PURE__ */ new Map([
  ["not confirmed", "rules.error.notConfirmed"],
  ["virtual switch loop", "rules.error.virtualLoop"],
  ["device switched back", "rules.error.switchedBack"]
]);
function cl(i) {
  var n;
  const e = i.reason !== void 0 ? Yn.get(i.reason) : void 0, t = ((n = i.last) == null ? void 0 : n.error) !== void 0 ? Yn.get(i.last.error) : void 0;
  return !e && !t ? i : { ...i, ...e ? { reason: M(e) } : {}, ...t && i.last ? { last: { ...i.last, error: M(t) } } : {} };
}
const Gt = 5e3, Xt = 12, ct = 6e4;
function Zn(i) {
  i().catch(() => {
  });
}
class Xi {
  constructor(e, t) {
    this.host = e, this.connection = t, this.planId = null, this.sub = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null, this.conn = null, this.retryTimer = null, this.retries = 0, this.onDisconnected = () => {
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
    var t, n;
    const e = this.connection();
    if (!(e != null && e.subscribeMessage)) {
      this.setFailure(M("output.noLive"));
      return;
    }
    this.conn = e, (t = e.addEventListener) == null || t.call(e, "disconnected", this.onDisconnected), (n = e.addEventListener) == null || n.call(e, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var t, n;
    const e = this.conn;
    this.conn = null, (t = e == null ? void 0 : e.removeEventListener) == null || t.call(e, "disconnected", this.onDisconnected), (n = e == null ? void 0 : e.removeEventListener) == null || n.call(e, "ready", this.onReady);
  }
  /** Ends the current subscription: its messages are ignored from now on; `unsubscribe` also tells the server. */
  drop(e) {
    const t = this.sub;
    this.sub = null, t && (t.live = !1, e && t.unsub && Zn(t.unsub));
  }
  subscribe() {
    const e = this.conn, t = this.planId;
    if (!(e != null && e.subscribeMessage) || t === null) return;
    const n = { live: !0, unsub: null };
    this.sub = n, e.subscribeMessage(
      (s) => {
        n.live && this.apply(s);
      },
      { type: "plan_studio/rules/subscribe", plan_id: t },
      { resubscribe: !1 }
    ).then(
      (s) => {
        if (!n.live) {
          Zn(s);
          return;
        }
        n.unsub = s, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (s) => {
        n.live && (n.live = !1, this.sub = null, this.setFailure(xe(s)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, this.retries < Xt ? Gt : ct);
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  apply(e) {
    const t = Object.entries(e.rules ?? {}).map(([n, s]) => [n, cl(s)]);
    if (e.full)
      this.map = new Map(t), this.gotFull = !0;
    else
      for (const [n, s] of t) this.map.set(n, s);
    this.host.requestUpdate();
  }
  setFailure(e) {
    this.failure = e, this.host.requestUpdate();
  }
}
const ul = 5e3, hl = 12;
function Kn(i) {
  i().catch(() => {
  });
}
class dl {
  constructor(e, t) {
    this.host = e, this.connection = t, this.planId = null, this.sub = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null, this.conn = null, this.retryTimer = null, this.retries = 0, this.onDisconnected = () => {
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
    const t = this.map.get(e.id);
    return (t == null ? void 0 : t.kind) === e.props.kind ? t : void 0;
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
    var t, n;
    const e = this.connection();
    if (!(e != null && e.subscribeMessage)) {
      this.setFailure(M("output.noLive"));
      return;
    }
    this.conn = e, (t = e.addEventListener) == null || t.call(e, "disconnected", this.onDisconnected), (n = e.addEventListener) == null || n.call(e, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var t, n;
    const e = this.conn;
    this.conn = null, (t = e == null ? void 0 : e.removeEventListener) == null || t.call(e, "disconnected", this.onDisconnected), (n = e == null ? void 0 : e.removeEventListener) == null || n.call(e, "ready", this.onReady);
  }
  /** Ends the current subscription: its messages are ignored from now on; `unsubscribe` also tells the server. */
  drop(e) {
    const t = this.sub;
    this.sub = null, t && (t.live = !1, e && t.unsub && Kn(t.unsub));
  }
  subscribe() {
    const e = this.conn, t = this.planId;
    if (!(e != null && e.subscribeMessage) || t === null) return;
    const n = { live: !0, unsub: null };
    this.sub = n, e.subscribeMessage(
      (s) => {
        n.live && this.apply(s);
      },
      { type: "plan_studio/containers/subscribe", plan_id: t },
      { resubscribe: !1 }
    ).then(
      (s) => {
        if (!n.live) {
          Kn(s);
          return;
        }
        n.unsub = s, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (s) => {
        n.live && (n.live = !1, this.sub = null, this.setFailure(xe(s)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, this.retries < hl ? ul : ct);
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  apply(e) {
    const t = Object.entries(e.containers ?? {});
    if (e.full)
      this.map = new Map(t), this.gotFull = !0;
    else
      for (const [n, s] of t) this.map.set(n, s);
    this.host.requestUpdate();
  }
  setFailure(e) {
    this.failure = e, this.host.requestUpdate();
  }
}
function Qn(i) {
  i().catch(() => {
  });
}
class Yi {
  constructor(e, t, n = Date.now) {
    this.host = e, this.connection = t, this.now = n, this.planId = null, this.sub = null, this.map = /* @__PURE__ */ new Map(), this.gotFull = !1, this.failure = null, this.conn = null, this.retryTimer = null, this.retries = 0, this.merged = null, this.version = 0, this.onDisconnected = () => {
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
    var t;
    return (t = this.map.get(e)) == null ? void 0 : t.state;
  }
  /** `states` with the virtual switches added; `states` itself while there are none. */
  merge(e) {
    if (this.map.size === 0) return e;
    const t = this.merged;
    if (t && t.states === e && t.version === this.version) return t.out;
    const n = { ...e };
    for (const [s, o] of this.map) n[co(s)] = { state: o.state, attributes: {}, last_changed: o.since };
    return this.merged = { states: e, version: this.version, out: n }, n;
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
    var t, n;
    const e = this.connection();
    if (!(e != null && e.subscribeMessage)) {
      this.setFailure(M("output.noLive"));
      return;
    }
    this.conn = e, (t = e.addEventListener) == null || t.call(e, "disconnected", this.onDisconnected), (n = e.addEventListener) == null || n.call(e, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var t, n;
    const e = this.conn;
    this.conn = null, (t = e == null ? void 0 : e.removeEventListener) == null || t.call(e, "disconnected", this.onDisconnected), (n = e == null ? void 0 : e.removeEventListener) == null || n.call(e, "ready", this.onReady);
  }
  drop(e) {
    const t = this.sub;
    this.sub = null, t && (t.live = !1, e && t.unsub && Qn(t.unsub));
  }
  subscribe() {
    const e = this.conn, t = this.planId;
    if (!(e != null && e.subscribeMessage) || t === null) return;
    const n = { live: !0, unsub: null };
    this.sub = n, e.subscribeMessage(
      (s) => {
        n.live && this.apply(s);
      },
      { type: "plan_studio/virtual/subscribe", plan_id: t },
      { resubscribe: !1 }
    ).then(
      (s) => {
        if (!n.live) {
          Qn(s);
          return;
        }
        n.unsub = s, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (s) => {
        n.live && (n.live = !1, this.sub = null, this.setFailure(xe(s)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, this.retries < Xt ? Gt : ct);
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  /** The event is the whole map: a device whose state did not change keeps its time, a new or changed one gets this frame's. */
  apply(e) {
    const t = new Date(this.now()).toISOString(), n = /* @__PURE__ */ new Map();
    for (const [s, o] of Object.entries(e.states ?? {})) {
      if (o !== "on" && o !== "off") continue;
      const r = this.map.get(s);
      n.set(s, r && r.state === o ? r : { state: o, since: t });
    }
    this.map = n, this.gotFull = !0, this.version++, this.host.requestUpdate();
  }
  setFailure(e) {
    this.failure = e, this.host.requestUpdate();
  }
}
function Jn(i) {
  i().catch(() => {
  });
}
class Yt {
  constructor(e, t) {
    this.host = e, this.connection = t, this.watched = void 0, this.sub = null, this.view = null, this.version = null, this.gotFrame = !1, this.failure = null, this.conn = null, this.retryTimer = null, this.retries = 0, this.onDisconnected = () => {
      this.cancelRetry(), this.drop(!1), this.forget(), this.host.requestUpdate();
    }, this.onReady = () => {
      this.cancelRetry(), this.retries = 0, this.drop(!0), this.subscribe();
    };
  }
  /** The first frame of the watched subscription has arrived. */
  get ready() {
    return this.gotFrame;
  }
  /** The latest view; null before the first frame and when the plan does not exist. */
  get plan() {
    return this.view;
  }
  /** Why there is no view (no subscription support, or the subscription failed), else null. */
  get error() {
    return this.failure;
  }
  /** The server's Plan Studio version from the latest frame; null before it. */
  get serverVersion() {
    return this.version;
  }
  watch(e) {
    e !== this.watched && (this.stop(), e !== void 0 && (this.watched = e, this.start()));
  }
  stop() {
    this.unlisten(), this.cancelRetry(), this.retries = 0, this.drop(!0), this.watched = void 0, this.forget(), this.failure = null;
  }
  forget() {
    this.view = null, this.version = null, this.gotFrame = !1;
  }
  start() {
    var t, n;
    const e = this.connection();
    if (!(e != null && e.subscribeMessage)) {
      this.setFailure(M("output.noLive"));
      return;
    }
    this.conn = e, (t = e.addEventListener) == null || t.call(e, "disconnected", this.onDisconnected), (n = e.addEventListener) == null || n.call(e, "ready", this.onReady), this.subscribe();
  }
  unlisten() {
    var t, n;
    const e = this.conn;
    this.conn = null, (t = e == null ? void 0 : e.removeEventListener) == null || t.call(e, "disconnected", this.onDisconnected), (n = e == null ? void 0 : e.removeEventListener) == null || n.call(e, "ready", this.onReady);
  }
  drop(e) {
    const t = this.sub;
    this.sub = null, t && (t.live = !1, e && t.unsub && Jn(t.unsub));
  }
  subscribe() {
    const e = this.conn, t = this.watched;
    if (!(e != null && e.subscribeMessage) || t === void 0) return;
    const n = { live: !0, unsub: null };
    this.sub = n, e.subscribeMessage(
      (s) => {
        n.live && this.apply(s);
      },
      { type: "plan_studio/view/subscribe", ...t === null ? {} : { plan_id: t } },
      { resubscribe: !1 }
    ).then(
      (s) => {
        if (!n.live) {
          Jn(s);
          return;
        }
        n.unsub = s, this.retries = 0, this.failure !== null && this.setFailure(null);
      },
      (s) => {
        n.live && (n.live = !1, this.sub = null, this.setFailure(xe(s)), this.scheduleRetry());
      }
    );
  }
  scheduleRetry() {
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null, this.retries++, this.subscribe();
    }, this.retries < Xt ? Gt : ct);
  }
  cancelRetry() {
    this.retryTimer !== null && clearTimeout(this.retryTimer), this.retryTimer = null;
  }
  apply(e) {
    this.view = e.plan ?? null, this.version = typeof e.version == "string" ? e.version : null, this.gotFrame = !0, this.host.requestUpdate();
  }
  setFailure(e) {
    this.failure = e, this.host.requestUpdate();
  }
}
const ze = (i) => typeof i == "number" && Number.isFinite(i) ? new Date(i * 1e3).toISOString() : void 0;
function ei(i) {
  i().catch(() => {
  });
}
class fl {
  constructor(e, t) {
    this.connection = e, this.onChange = t, this.key = null, this.ids = [], this.sub = null, this.map = /* @__PURE__ */ new Map(), this.conn = null, this.onDisconnected = () => {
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
    var o, r;
    const t = e ? [...new Set(e)].sort() : [], n = t.length ? t.join(`
`) : null;
    if (n === this.key || (this.stop(), n === null)) return;
    this.key = n, this.ids = t;
    const s = this.connection();
    s != null && s.subscribeMessage && (this.conn = s, (o = s.addEventListener) == null || o.call(s, "disconnected", this.onDisconnected), (r = s.addEventListener) == null || r.call(s, "ready", this.onReady), this.subscribe());
  }
  /** Ends the subscription, stops listening to the connection and forgets the states. */
  stop() {
    var t, n;
    const e = this.conn;
    this.conn = null, (t = e == null ? void 0 : e.removeEventListener) == null || t.call(e, "disconnected", this.onDisconnected), (n = e == null ? void 0 : e.removeEventListener) == null || n.call(e, "ready", this.onReady), this.drop(!0), this.key = null, this.ids = [], this.map = /* @__PURE__ */ new Map();
  }
  drop(e) {
    const t = this.sub;
    this.sub = null, t && (t.live = !1, e && t.unsub && ei(t.unsub));
  }
  subscribe() {
    const e = this.conn;
    if (!(e != null && e.subscribeMessage) || this.ids.length === 0) return;
    const t = { live: !0, unsub: null };
    this.sub = t, e.subscribeMessage(
      (n) => {
        t.live && this.apply(n);
      },
      { type: "subscribe_entities", entity_ids: this.ids },
      { resubscribe: !1 }
    ).then(
      (n) => {
        t.live ? t.unsub = n : ei(n);
      },
      () => {
        t.live && (t.live = !1, this.sub = null);
      }
    );
  }
  apply(e) {
    var t;
    for (const [n, s] of Object.entries(e.a ?? {}))
      !s || typeof s.s != "string" || this.map.set(n, { state: s.s, attributes: { ...s.a ?? {} }, last_changed: ze(s.lc) ?? ze(s.lu) });
    for (const [n, s] of Object.entries(e.c ?? {})) {
      const o = this.map.get(n);
      if (!o || !s) continue;
      const r = { ...o, attributes: { ...o.attributes } }, l = s["+"];
      if (l) {
        const a = typeof l.s == "string" && l.s !== o.state;
        typeof l.s == "string" && (r.state = l.s), l.a && typeof l.a == "object" && Object.assign(r.attributes, l.a);
        const u = ze(l.lc) ?? (a ? ze(l.lu) : void 0);
        u && (r.last_changed = u);
      }
      for (const a of ((t = s["-"]) == null ? void 0 : t.a) ?? []) delete r.attributes[a];
      this.map.set(n, r);
    }
    for (const n of e.r ?? []) this.map.delete(n);
    this.onChange();
  }
}
function pl(i) {
  if (i == null || !Number.isFinite(i)) return "—";
  const e = Math.round(i);
  if (e === 0) return "0 W";
  const t = i < 0 ? "−" : "";
  return Math.abs(e) < 1e3 ? `${t}${Math.abs(e)} W` : `${t}${(Math.abs(i) / 1e3).toFixed(2)} kW`;
}
y`<animate attributeName="stroke-opacity" values="0.12;0.3;0.12" dur="3s" repeatCount="indefinite"></animate>`;
const Te = { nightBelow: 10, dayAbove: 50, sunNight: -6, sunDay: 3, debounce: 60 }, gl = 3600, Ne = (i) => typeof i == "number" && Number.isFinite(i);
function ml(i) {
  const e = i.props.kind === "illuminance_sensor" ? i.props : {}, t = Te, n = wl(e.nightBelow, e.dayAbove), s = bl(e.sunNight, e.sunDay);
  return {
    nightBelow: n ? e.nightBelow ?? t.nightBelow : t.nightBelow,
    dayAbove: n ? e.dayAbove ?? t.dayAbove : t.dayAbove,
    sunNight: s ? e.sunNight ?? t.sunNight : t.sunNight,
    sunDay: s ? e.sunDay ?? t.sunDay : t.sunDay,
    debounce: yl(e.debounce) ? e.debounce ?? t.debounce : t.debounce
  };
}
function wl(i, e) {
  if (i !== void 0 && !Ne(i) || e !== void 0 && !Ne(e)) return !1;
  const t = i ?? Te.nightBelow, n = e ?? Te.dayAbove;
  return t >= 0 && t < n;
}
function bl(i, e) {
  if (i !== void 0 && !Ne(i) || e !== void 0 && !Ne(e)) return !1;
  const t = i ?? Te.sunNight, n = e ?? Te.sunDay;
  return t < n;
}
const yl = (i) => i === void 0 || Number.isInteger(i) && i >= 0 && i <= gl, ti = (i, e, t) => i < e ? "night" : i > t ? "day" : "twilight";
function vl(i, e) {
  var l, a, u, f;
  const t = ml(i), n = (c) => {
    const h = c ? e == null ? void 0 : e[c] : void 0;
    return h && typeof h == "object" ? h : void 0;
  }, s = n((l = i.bindings) == null ? void 0 : l.illuminance);
  if (s && ((a = s.attributes) == null ? void 0 : a.unit_of_measurement) === "lx" && typeof s.state == "string" && s.state.trim() !== "") {
    const c = Number(s.state);
    if (Number.isFinite(c)) return { state: ti(c, t.nightBelow, t.dayAbove), lux: c };
  }
  const o = n((u = i.bindings) == null ? void 0 : u.sun), r = (f = o == null ? void 0 : o.attributes) == null ? void 0 : f.elevation;
  return o && o.state !== "unavailable" && o.state !== "unknown" && Ne(r) ? { state: ti(r, t.sunNight, t.sunDay), elevation: r } : { state: null };
}
const $l = { W: 1, kW: 1e3, MW: 1e6, mW: 1e-3 };
function xl(i) {
  const e = Math.max(0, Math.floor(i / 1e3));
  if (e < 60) return String(e);
  const t = (n) => String(n).padStart(2, "0");
  return e < 3600 ? `${Math.floor(e / 60)}:${t(e % 60)}` : `${Math.floor(e / 3600)}:${t(Math.floor(e / 60) % 60)}:${t(e % 60)}`;
}
const Ct = (i, e) => {
  const t = e ? i == null ? void 0 : i[e] : void 0;
  return t && typeof t == "object" && typeof t.state == "string" ? t : void 0;
};
function kl(i, e) {
  var o;
  const t = Ct(i, e);
  if (!t || t.state.trim() === "") return;
  const n = $l[((o = t.attributes) == null ? void 0 : o.unit_of_measurement) ?? ""], s = Number(t.state);
  return n === void 0 || !Number.isFinite(s) ? void 0 : s * n;
}
const _l = (i) => {
  const e = i.last_changed ? Date.parse(i.last_changed) : NaN;
  return Number.isFinite(e) ? e : void 0;
};
function qe(i, e) {
  var d;
  const t = i.bindings ?? {}, n = i.props.kind;
  let s = "none", o = !1, r = !1, l;
  const a = (p, g, v) => {
    if (!p) return;
    l = Ct(e, p);
    const w = (l == null ? void 0 : l.state) ?? "";
    s = g.includes(w) ? "on" : v.includes(w) ? "off" : "no-data";
  }, u = ["on"], f = ["off"];
  switch (n) {
    case "ceiling_light":
    case "wall_light":
    case "exhaust_fan":
      o = !0;
    // falls through
    case "socket":
    case "equipment":
    case "virtual_switch": {
      r = !!t.control, a(t.control, u, f);
      break;
    }
    case "motion_sensor":
    case "leak_sensor": {
      o = !0, a(t[n === "motion_sensor" ? "motion" : "leak"], u, f), s === "on" && (s = "active");
      break;
    }
    case "wall_switch":
      a(t.state, u, f);
      break;
    // A speaker is on while its player plays.
    case "speaker": {
      if (!t.player) break;
      const p = (d = Ct(e, t.player)) == null ? void 0 : d.state;
      s = p === "playing" ? "on" : p === void 0 || p === "unavailable" || p === "unknown" ? "no-data" : "off";
      break;
    }
    // A valve may be a `switch` entity: the server maps open = on, closed = off. A moving valve looks like its target.
    case "valve":
      a(t.state, ["open", "opening", "on"], ["closed", "closing", "off"]);
      break;
  }
  const c = { look: s };
  if (o && l && (s === "on" || s === "active")) {
    const p = _l(l);
    p !== void 0 && (c.timerSince = p);
  }
  const h = it(i).some((p) => p.role === "power") ? kl(e, t.power) : void 0;
  return h !== void 0 && Math.round(h) >= 1 && (s === "on" || !r) && (c.power = h), n === "illuminance_sensor" && (t.illuminance || t.sun) && (c.daylight = Sl(i, e)), c;
}
function Sl(i, e) {
  const t = vl(i, e);
  if (t.state === null) return M("daylight.noData");
  const n = M(`daylight.${t.state}`);
  return "lux" in t ? `${n} ${Number(t.lux.toPrecision(6))} lx` : `${n} ${M("daylight.bySun")}`;
}
function Zi(i, e, t) {
  const n = [];
  if (i.timerSince !== void 0) {
    const s = e.props.kind;
    n.push({ text: xl(t - i.timerSince), tone: s === "motion_sensor" ? "motion" : s === "leak_sensor" ? "leak" : "device", id: "timer" });
  }
  return i.power !== void 0 && n.push({ text: pl(i.power), tone: "device", id: "power" }), i.daylight !== void 0 && n.push({ text: i.daylight, tone: "device", id: "daylight" }), n;
}
const vt = 1e4, ni = 400, El = 1e3, ii = /* @__PURE__ */ new Set(["", "unknown", "unavailable"]), Al = ["timer", "power"], Ml = (i, e) => {
  const t = i == null ? void 0 : i[e];
  return t && typeof t == "object" && typeof t.state == "string" ? t : void 0;
};
function Ll(i, e) {
  return i === 0 ? e : `${i}_${e}`;
}
function si(i) {
  var t;
  if (i.props.kind !== "smart_button") return [];
  const e = [];
  for (const { role: n } of it(i)) {
    if (n !== "on" && n !== "off" && n !== "auto") continue;
    const s = (t = i.bindings) == null ? void 0 : t[n], o = i.props[n];
    s && o && typeof o.event == "string" && o.event && e.push({ entity: s, value: Ll(o.slot, o.event) });
  }
  return e;
}
function Ki(i) {
  const e = i.bindings ?? {}, t = i.props.kind, n = [], s = (o, r, l = !1) => {
    o && !n.some((a) => a.entity === o) && n.push({ entity: o, settled: r, valve: l });
  };
  if (t === "smart_button")
    for (const { role: o } of it(i)) (o === "on" || o === "off" || o === "auto") && s(e[o], !1);
  else t === "wall_switch" ? s(e.state, !0) : t === "valve" && s(e.state, !0, !0);
  return n;
}
function Ol(i, e) {
  if (i === "on" || e && i === "open") return e ? "open" : "on";
  if (i === "off" || e && i === "closed") return e ? "closed" : "off";
}
function Pl(i, e, t) {
  var n;
  if (i.settled) {
    const s = Ol(e.state, i.valve);
    return s === void 0 ? {} : { value: s, text: t && t.last !== s ? s : void 0 };
  }
  if (e.state === "unavailable") return { drop: !0 };
  if (i.entity.startsWith("event.")) {
    if (ii.has(e.state)) return {};
    const s = (n = e.attributes) == null ? void 0 : n.event_type, o = t && t.last !== e.state && typeof s == "string" && s !== "";
    return { value: e.state, text: o ? s : void 0 };
  }
  return { value: e.state, text: t && t.last !== e.state && !ii.has(e.state) ? e.state : void 0 };
}
function oi(i, e, t, n) {
  const s = e === "timer" ? { look: i.look, timerSince: i.timerSince } : { look: i.look, power: i.power };
  return Zi(s, t, n)[0];
}
function Cl(i) {
  const e = /* @__PURE__ */ new Set();
  for (const t of i.devices) for (const n of Ki(t)) e.add(n.entity);
  return [...e].sort();
}
class Il {
  constructor() {
    this.seen = /* @__PURE__ */ new Map(), this.events = /* @__PURE__ */ new Map(), this.bubbles = /* @__PURE__ */ new Map(), this.leave = /* @__PURE__ */ new Map();
  }
  /** Compare states with the last seen ones for every event source of the level's devices; record new events and bubble exits. */
  update(e, t, n) {
    for (const s of e.devices)
      this.updateEvents(e, s, t, n), this.updateBubbles(s, t, n);
  }
  /** The device's event bubble text while under EVENT_MS old, else null. */
  event(e, t) {
    const n = this.events.get(e);
    return n && t - n.at < vt ? n : null;
  }
  /**
   * Bubbles that ended under FADE_MS ago (shown fading with their text at the exit time), and the action bubble
   * for EVENT_FADE_WINDOW_MS after its EVENT_MS ran out; else [].
   */
  leaving(e, t) {
    const n = (this.leave.get(e) ?? []).filter((r) => t - r.at < ni).map((r) => r.bubble), s = this.events.get(e), o = s ? t - s.at : -1;
    return s && o >= vt && o < vt + El && n.push({ text: s.text, tone: s.tone, key: s.at }), n;
  }
  updateEvents(e, t, n, s) {
    const o = Ki(t), r = `${t.id}|`, l = new Set(o.map((a) => r + a.entity));
    for (const a of [...this.seen.keys()]) a.startsWith(r) && !l.has(a) && this.seen.delete(a);
    for (const a of o) {
      const u = Ml(n, a.entity);
      if (!u) continue;
      const f = r + a.entity, { value: c, text: h, drop: d } = Pl(a, u, this.seen.get(f));
      if (d && this.seen.delete(f), c !== void 0 && this.seen.set(f, { last: c }), !!h) {
        if (t.props.kind !== "smart_button") {
          this.events.set(t.id, { text: h, at: s, tone: "event" });
          continue;
        }
        si(t).some((p) => p.entity === a.entity && p.value === h) ? this.events.set(t.id, { text: h, at: s, tone: "event" }) : e.devices.some((p) => p !== t && si(p).some((g) => g.entity === a.entity && g.value === h)) || this.events.set(t.id, { text: M("live.noTrigger").replace("{action}", () => h), at: s, tone: "unmatched" });
      }
    }
  }
  updateBubbles(e, t, n) {
    const s = qe(e, t), o = this.bubbles.get(e.id);
    if (o) {
      const r = (this.leave.get(e.id) ?? []).filter((l) => n - l.at < ni);
      for (const l of Al) {
        const a = oi(o, l, e, n);
        a && !oi(s, l, e, n) && r.push({ bubble: a, at: n });
      }
      r.length ? this.leave.set(e.id, r) : this.leave.delete(e.id);
    }
    this.bubbles.set(e.id, s);
  }
}
function Tl(i, e, t) {
  var s, o, r, l;
  const n = [];
  for (const a of i) {
    if (a.enabled === !1) continue;
    const u = e(a.id);
    if (!u) continue;
    let f = null;
    ((s = a.motionLight) == null ? void 0 : s.light) === t ? ((o = u.motionLight) == null ? void 0 : o.mode) === "auto" && a.motionLight.sensors.length > 0 && (f = u.verdict === !0) : ((r = a.boiler) == null ? void 0 : r.device) === t && ((l = u.boiler) == null ? void 0 : l.mode) === "auto" && (f = u.boiler.phase === "heating"), f !== null && n.push({ text: M(f ? "live.mode.autoOn" : "live.mode.autoOff"), tone: "mode", id: `mode:${a.id}` });
  }
  return n;
}
function Qi(i) {
  if (typeof i != "object" || i === null || Array.isArray(i)) throw new Error(M("card.badConfig"));
  return { ...i };
}
function It(i) {
  const e = i.plan;
  return typeof e == "string" && e ? e : null;
}
function Tt(i) {
  const e = i.title;
  return typeof e == "string" && e ? e : void 0;
}
function Ji(i, e, t) {
  var n, s;
  return !!((n = i.themes) != null && n.darkMode) != !!((s = e.themes) != null && s.darkMode) || i.connection !== e.connection ? !0 : t.some((o) => {
    var r, l;
    return ((r = i.states) == null ? void 0 : r[o]) !== ((l = e.states) == null ? void 0 : l[o]);
  });
}
const Nl = "0.33.0", Dl = 5e3, es = /* @__PURE__ */ new Map([
  ["not_allowed", "card.error.not_allowed"],
  ["unauthorized", "card.error.unauthorized"],
  ["unavailable", "card.error.unavailable"],
  ["not_ready", "card.error.not_ready"]
]), ts = $e`
  .msg { padding: 16px; color: var(--secondary-text-color); }
  .line { padding: 4px 16px 8px; font-size: 12px; color: var(--secondary-text-color); }
  .line.error { color: var(--error-color, #db4437); }
`;
function Zt(i, e) {
  return M(i.ready ? e === null ? "card.noPlans" : "card.notFound" : "card.loading");
}
function et(i) {
  return C`<div class="msg">${i}</div>`;
}
function ns(i, e) {
  const t = e !== null && e !== Nl;
  return C`${i !== null ? C`<div class="line error">${i}</div>` : b}${t ? C`<div class="line">${M("card.updated")}</div>` : b}`;
}
class is {
  constructor(e) {
    this.host = e, this.current = null;
  }
  /** `reasons` words the error codes (code -> text key); any other code shows the server's message. */
  show(e, t, n = es) {
    const s = typeof t == "object" && t !== null ? t.code : void 0, o = typeof s == "string" ? n.get(s) : void 0, r = o ? M(o) : xe(t), l = M("card.error.line").replace(/\{(name|reason)\}/g, (u, f) => f === "name" ? e : r);
    this.current && clearTimeout(this.current.timer);
    const a = {
      text: l,
      timer: setTimeout(() => {
        this.current === a && (this.current = null, this.host.requestUpdate());
      }, Dl)
    };
    this.current = a, this.host.requestUpdate();
  }
  /** Forgets the line without a render (the card is detached). */
  clear() {
    this.current && clearTimeout(this.current.timer), this.current = null;
  }
  render() {
    return C`<div role="status">${this.current ? C`<div class="line error">${this.current.text}</div>` : b}</div>`;
  }
}
const Ue = 500, ri = 400, Rl = 50, li = 10, ai = 500, Fl = 12;
function Bl(i) {
  if (i.props.kind === "virtual_switch") return null;
  const e = i.bindings ?? {}, t = ["control", "state", ...it(i).map((n) => n.role)];
  for (const n of t) {
    const s = e[n];
    if (typeof s == "string" && s) return s;
  }
  return null;
}
function $t(i) {
  const e = [...i.nodes];
  for (const r of i.zones) r.shape.kind === "polygon" && e.push(...r.shape.vertices);
  for (const r of i.devices) r.placement.mode === "free" && e.push(r.placement);
  if (e.length === 0) return null;
  const t = e.map((r) => r.x), n = e.map((r) => r.y), s = Math.min(...t) - Ue, o = Math.min(...n) - Ue;
  return { x: s, y: o, w: Math.max(...t) + Ue - s, h: Math.max(...n) + Ue - o };
}
function zl(i) {
  let e = null;
  for (const t of i.levels) (!e || t.order < e.order) && (e = t);
  return e;
}
const Ul = (i) => i.nodes.length === 0 && i.devices.length === 0, Kt = class Kt extends de {
  constructor() {
    super(...arguments), this.config = {}, this.cardWidth = 0, this.resizeObs = null, this.ticker = null, this.statesChanged = !1, this.trackedLevel = null, this.bound = null, this.press = null, this.inFlight = /* @__PURE__ */ new Set(), this.failure = new is(this), this.hover = !1, this.viewFeed = new Yt(this, () => {
      var e;
      return (e = this.current) == null ? void 0 : e.connection;
    }), this.containerFeed = new dl(this, () => {
      var e;
      return (e = this.current) == null ? void 0 : e.connection;
    }), this.rulesFeed = new Xi(this, () => {
      var e;
      return (e = this.current) == null ? void 0 : e.connection;
    }), this.virtualFeed = new Yi(this, () => {
      var e;
      return (e = this.current) == null ? void 0 : e.connection;
    }), this.entityFeed = new fl(() => {
      var e;
      return (e = this.current) == null ? void 0 : e.connection;
    }, () => this.onEntities()), this.events = new Il(), this.onPointerDown = (e) => {
      if (this.endPress(), !e.isPrimary || e.button !== 0) return;
      const t = this.deviceUnder(e.currentTarget, e);
      if (!t) return;
      const n = { id: t.id, pointerId: e.pointerId, x: e.clientX, y: e.clientY, at: Date.now(), state: "pending", timer: null };
      n.timer = setTimeout(() => {
        n.timer = null, !(this.press !== n || n.state !== "pending") && (n.state = "opened", this.openDialog(t));
      }, ai), this.press = n;
    }, this.onPointerMove = (e) => {
      const t = this.press;
      t && Math.hypot(e.clientX - t.x, e.clientY - t.y) > li && this.abandon(e.pointerId);
      const n = e.pointerType === "mouse" ? this.deviceUnder(e.currentTarget, e) : null;
      this.setHover(!!n && Fn(n));
    }, this.onPointerUp = (e) => {
      const t = this.press;
      if ((t == null ? void 0 : t.state) !== "pending" || t.pointerId !== e.pointerId || (this.abandon(e.pointerId), Math.hypot(e.clientX - t.x, e.clientY - t.y) > li || Date.now() - t.at >= ai)) return;
      const n = this.deviceUnder(e.currentTarget, e);
      (n == null ? void 0 : n.id) === t.id && this.tap(n);
    }, this.onPointerCancel = (e) => {
      this.abandon(e.pointerId);
    }, this.onPointerLeave = (e) => {
      this.abandon(e.pointerId), this.setHover(!1);
    }, this.onContextMenu = (e) => {
      const t = this.deviceUnder(e.currentTarget, e);
      if (!t) return;
      e.preventDefault();
      const n = this.press;
      (n == null ? void 0 : n.state) === "opened" && n.id === t.id || ((n == null ? void 0 : n.state) === "pending" && (n.timer && clearTimeout(n.timer), n.timer = null, n.state = "opened"), this.openDialog(t));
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
  setConfig(e) {
    this.config = Qi(e), this.requestUpdate();
  }
  get hass() {
    return this.current;
  }
  /** Home Assistant sets it on every state change of the house; only what the card shows re-renders it. */
  set hass(e) {
    const t = this.current;
    this.current = e, (t == null ? void 0 : t.connection) !== (e == null ? void 0 : e.connection) && this.stopFeeds(), (!t || !e || this.sees(t, e)) && (this.statesChanged = !0, this.requestUpdate());
  }
  /** Rows of 50 px: the drawing's height at the card width (400 px until measured), at least 2, plus the header. */
  getCardSize() {
    const e = this.level, t = e ? $t(e) : null, n = this.header ? 1 : 0;
    return t ? n + Math.max(2, Math.ceil((this.cardWidth || ri) * t.h / t.w / Rl)) : n + 2;
  }
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
  /** True while the 1 s ticker runs (a timer or an event bubble shows). */
  get tickerOn() {
    return this.ticker !== null;
  }
  connectedCallback() {
    super.connectedCallback(), this.syncFeeds(), this.requestUpdate(), !this.resizeObs && typeof ResizeObserver < "u" && (this.resizeObs = new ResizeObserver((e) => {
      var t;
      return this.resized(((t = e[0]) == null ? void 0 : t.contentRect.width) ?? 0);
    }), this.resizeObs.observe(this));
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), this.stopFeeds(), this.stopTicker(), (e = this.resizeObs) == null || e.disconnect(), this.resizeObs = null, this.endPress(), this.failure.clear(), this.hover = !1;
  }
  willUpdate() {
    this.syncFeeds();
    const e = this.level;
    e && this.current && (this.statesChanged || e !== this.trackedLevel) && this.events.update(e, this.entityFeed.overlay(this.liveStates), Date.now()), this.statesChanged = !1, this.trackedLevel = e;
  }
  updated() {
    this.syncTicker();
  }
  /** The configured plan id; null = the first plan of the store. */
  get planId() {
    return It(this.config);
  }
  get header() {
    return Tt(this.config);
  }
  /** The shown level: the first of the latest view; null while there is none. */
  get level() {
    const e = this.viewFeed.plan;
    return e ? zl(e) : null;
  }
  /** hass.states plus the virtual switches (`virtual.<device id>`). */
  get liveStates() {
    var e;
    return this.virtualFeed.merge((e = this.current) == null ? void 0 : e.states);
  }
  /** The bindings of the shown level's devices (the smart buttons' trigger entities are bindings too). */
  boundIds(e) {
    var t;
    if (((t = this.bound) == null ? void 0 : t.level) !== e) {
      const n = /* @__PURE__ */ new Set();
      for (const s of e.devices) for (const o of Object.values(s.bindings ?? {})) typeof o == "string" && o && n.add(o);
      this.bound = { level: e, ids: [...n] };
    }
    return this.bound.ids;
  }
  /** Whether the next hass changes what the card shows: the theme, the connection or the state of a bound entity. */
  sees(e, t) {
    const n = this.level;
    return Ji(e, t, n ? this.boundIds(n) : []);
  }
  /** Watches what an attached card with a hass shows; everything stops otherwise. */
  syncFeeds() {
    const e = this.isConnected && !!this.current;
    this.viewFeed.watch(e ? this.planId : void 0);
    const t = e ? this.viewFeed.plan : null, n = (t == null ? void 0 : t.id) ?? null;
    this.containerFeed.watch(n), this.rulesFeed.watch(n), this.virtualFeed.watch(t != null && t.levels.some((o) => o.devices.some((r) => r.props.kind === "virtual_switch")) ? n : null);
    const s = e ? this.level : null;
    this.entityFeed.watch(s ? Cl(s) : null);
  }
  stopFeeds() {
    this.viewFeed.watch(void 0), this.containerFeed.stop(), this.rulesFeed.stop(), this.virtualFeed.stop(), this.entityFeed.stop();
  }
  /** Every entity feed message: the tracker sees each value, even one the next message replaces at once. */
  onEntities() {
    const e = this.level;
    e && this.current && this.events.update(e, this.entityFeed.overlay(this.liveStates), Date.now()), this.requestUpdate();
  }
  resized(e) {
    e > 0 && e !== this.cardWidth && (this.cardWidth = e, this.requestUpdate());
  }
  /** The panel's rule: the 1 s ticker runs only while a shown bubble changes by itself (timer, event, fade-out). */
  syncTicker() {
    const e = this.level, t = Date.now(), n = this.liveStates, s = this.isConnected && !!e && !!this.current && e.devices.some((o) => qe(o, n).timerSince !== void 0 || this.events.event(o.id, t) !== null || this.events.leaving(o.id, t).length > 0);
    s && !this.ticker ? this.ticker = setInterval(() => this.requestUpdate(), 1e3) : s || this.stopTicker();
  }
  stopTicker() {
    this.ticker !== null && clearInterval(this.ticker), this.ticker = null;
  }
  render() {
    return C`<ha-card .header=${this.header}>${this.renderBody()}${this.failure.render()}${this.renderLines()}</ha-card>`;
  }
  /** Screen px per plan mm at the card width (400 px until measured). */
  scaleOf(e) {
    return (this.cardWidth || ri) / e.w;
  }
  /** The device under a pointer on the plan's SVG (the view box maps the client position to plan mm), or null. */
  deviceUnder(e, t) {
    const n = this.level, s = n ? $t(n) : null;
    if (!n || !s) return null;
    const o = this.scaleOf(s), r = Wo(n, tr(e, { x: s.x, y: s.y, scale: o }, t), Fl / o);
    return r === null ? null : n.devices.find((l) => l.id === r) ?? null;
  }
  /** Ends the latest press: its long-press timer stops and it is forgotten. */
  endPress() {
    var e;
    (e = this.press) != null && e.timer && clearTimeout(this.press.timer), this.press = null;
  }
  /** Stops a pending press of this pointer: no tap and no long press any more. */
  abandon(e) {
    const t = this.press;
    (t == null ? void 0 : t.state) !== "pending" || t.pointerId !== e || (t.timer && clearTimeout(t.timer), t.timer = null, t.state = "over");
  }
  setHover(e) {
    e !== this.hover && (this.hover = e, this.requestUpdate());
  }
  /** A switchable device is toggled; any other opens its entity dialog. */
  tap(e) {
    Fn(e) ? this.toggle(e) : this.openDialog(e);
  }
  /** Home Assistant's entity dialog of the device's first bound entity; nothing without one. */
  openDialog(e) {
    const t = Bl(e);
    t && this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: t }, bubbles: !0, composed: !0 }));
  }
  /** Switches the device through Plan Studio as a person would; one command per device at a time. */
  toggle(e) {
    var s, o;
    const t = (s = this.current) == null ? void 0 : s.connection, n = (o = this.viewFeed.plan) == null ? void 0 : o.id;
    !t || !n || this.inFlight.has(e.id) || (this.inFlight.add(e.id), vi(t, n, e.id, "toggle").catch((r) => this.failure.show(e.name, r)).finally(() => this.inFlight.delete(e.id)));
  }
  renderBody() {
    const e = this.viewFeed.plan;
    if (!e) return et(Zt(this.viewFeed, this.planId));
    const t = this.level, n = t && !Ul(t) ? $t(t) : null;
    return !t || !n ? et(M("card.empty")) : this.renderPlan(e, t, n);
  }
  renderPlan(e, t, n) {
    var a, u;
    const s = rl(!!((u = (a = this.current) == null ? void 0 : a.themes) != null && u.darkMode)), o = this.scaleOf(n), r = this.liveStates, l = Date.now();
    return C`<svg class=${this.hover ? "plan tappable" : "plan"} xmlns="http://www.w3.org/2000/svg"
      viewBox=${`${n.x} ${n.y} ${n.w} ${n.h}`}
      preserveAspectRatio="xMidYMid meet" style=${`background:${s.background};aspect-ratio:${n.w} / ${n.h}`}
      @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerCancel} @pointerleave=${this.onPointerLeave} @contextmenu=${this.onContextMenu}>
      ${il(t, {
      palette: s,
      selection: null,
      preview: {},
      scale: o,
      mode: "binding",
      showCones: this.config.cones !== !1,
      containerState: (f) => this.containerFeed.stateOf(f),
      live: (f) => qe(f, r),
      bubbles: (f) => {
        const c = this.events.event(f.id, l);
        return {
          shown: [
            ...Tl(e.rules, (h) => this.rulesFeed.trace(h), f.id),
            ...Zi(qe(f, r), f, l),
            ...c ? [{ text: c.text, tone: c.tone, key: c.at }] : []
          ],
          leaving: this.events.leaving(f.id, l)
        };
      }
    })}
    </svg>`;
  }
  /** A feed error (the retries go on) and the reload line when the server runs another version than this bundle. */
  renderLines() {
    const e = this.viewFeed.error ?? this.containerFeed.error ?? this.rulesFeed.error ?? this.virtualFeed.error;
    return ns(e, this.viewFeed.serverVersion);
  }
};
Kt.styles = [ll, ts, $e`
    :host { display: block; }
    ha-card { overflow: hidden; }
    svg.plan {
      display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
      touch-action: manipulation;
    }
    svg.plan.tappable { cursor: pointer; }
  `];
let Nt = Kt;
const Qt = class Qt extends de {
  constructor() {
    super(...arguments), this.config = {}, this.plans = null, this.loadError = null, this.asked = null, this.onPlan = (e) => {
      const t = e.target.value;
      this.change("plan", t === "" ? void 0 : t);
    }, this.onTitle = (e) => {
      const t = e.target.value;
      this.change("title", t.trim() === "" ? void 0 : t);
    };
  }
  setConfig(e) {
    this.config = typeof e == "object" && e !== null && !Array.isArray(e) ? { ...e } : {}, this.requestUpdate();
  }
  get hass() {
    return this.current;
  }
  set hass(e) {
    this.current = e;
    const t = e == null ? void 0 : e.connection;
    t && t !== this.asked && this.load(t);
  }
  load(e) {
    this.asked = e, this.plans = null, this.loadError = null, this.requestUpdate(), As(e).then(
      (t) => {
        this.asked === e && (this.plans = t, this.requestUpdate());
      },
      (t) => {
        this.asked === e && (this.loadError = xe(t), this.requestUpdate());
      }
    );
  }
  /** The config with `key` set to `value` (removed when undefined), told to Home Assistant. */
  change(e, t) {
    const n = { ...this.config };
    t === void 0 ? delete n[e] : n[e] = t, this.config = n, this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: n }, bubbles: !0, composed: !0 })), this.requestUpdate();
  }
  /** The configured plan id; '' = the first plan. */
  get plan() {
    return typeof this.config.plan == "string" ? this.config.plan : "";
  }
  /** The select shows the configured plan once its options are there (they change with the list). */
  updated() {
    const e = this.renderRoot.querySelector("select");
    e && (e.value = this.plan);
  }
  renderPlanAndTitle() {
    const e = this.plan, t = typeof this.config.title == "string" ? this.config.title : "", n = this.plans ?? [], s = e !== "" && !n.some((r) => r.id === e), o = this.plans === null ? e : M("card.editor.missing").replace("{id}", () => e);
    return C`
      <label>${M("card.editor.plan")}
        <select @change=${this.onPlan}>
          <option value="">${M("card.editor.firstPlan")}</option>
          ${n.map((r) => C`<option value=${r.id}>${r.name}</option>`)}
          ${s ? C`<option value=${e}>${o}</option>` : b}
        </select>
      </label>
      ${this.loadError !== null ? C`<p class="note">${this.loadError}</p>` : b}
      <label>${M("card.editor.title")}
        <input type="text" .value=${t} @input=${this.onTitle} />
      </label>`;
  }
};
Qt.styles = $e`
    :host { display: block; }
    label { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; color: var(--primary-text-color); }
    label.check { flex-direction: row; align-items: center; gap: 8px; }
    select, input[type='text'] {
      font: inherit; padding: 8px; border-radius: 4px; color: inherit;
      border: 1px solid var(--divider-color, #c4c4c4); background: var(--card-background-color, #fff);
    }
    .note { margin: -8px 0 12px; font-size: 12px; color: var(--error-color, #db4437); }
  `;
let De = Qt;
class Wl extends De {
  constructor() {
    super(...arguments), this.onCones = (e) => {
      this.change("cones", e.target.checked ? void 0 : !1);
    };
  }
  render() {
    return C`${this.renderPlanAndTitle()}
      <label class="check">
        <input type="checkbox" .checked=${this.config.cones !== !1} @change=${this.onCones} />${M("card.editor.cones")}
      </label>`;
  }
}
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Hl = Fi(class extends Bi {
  constructor(i) {
    if (super(i), i.type !== le.PROPERTY && i.type !== le.ATTRIBUTE && i.type !== le.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
    if (!ir(i)) throw Error("`live` bindings can only contain a single expression");
  }
  render(i) {
    return i;
  }
  update(i, [e]) {
    if (e === j || e === b) return e;
    const t = i.element, n = i.name;
    if (i.type === le.PROPERTY) {
      if (e === t[n]) return j;
    } else if (i.type === le.BOOLEAN_ATTRIBUTE) {
      if (!!e === t.hasAttribute(n)) return j;
    } else if (i.type === le.ATTRIBUTE && t.getAttribute(n) === e + "") return j;
    return zi(i), e;
  }
}), Vl = new Map([...es].filter(([i]) => i !== "not_allowed")), ql = 50, jl = 56, ss = (i) => {
  var e;
  return i.name || ((e = i.device) == null ? void 0 : e.name) || i.id;
};
function Dt(i) {
  return [
    ...(i.rules ?? []).map((e) => ({ kind: "rule", id: e.id, name: ss(e), rule: e })),
    ...(i.switches ?? []).map((e) => ({ kind: "switch", id: e.id, name: e.name }))
  ];
}
function Rt(i) {
  return Array.isArray(i.hide) ? i.hide.filter((e) => typeof e == "string") : [];
}
function Ft(i) {
  var e, t;
  return ((e = i == null ? void 0 : i.motionLight) == null ? void 0 : e.mode) ?? ((t = i == null ? void 0 : i.boiler) == null ? void 0 : t.mode);
}
function Gl(i, e) {
  var n;
  if (!e) return null;
  const t = (n = i == null ? void 0 : i[e]) == null ? void 0 : n.state;
  return t === "on" || t === "off" ? t : null;
}
const ci = (i) => M(i === "on" ? "card.modes.on" : i === "off" ? "card.modes.off" : "card.modes.noData");
function Xl(i, e) {
  var s;
  if (i.enabled === !1) return M("card.modes.disabled");
  const t = i.button ? Ft(e) : "always";
  if (t === void 0) return M("card.modes.pending");
  const n = M(t === "always" ? "card.modes.alwaysAuto" : t === "auto" ? "card.modes.auto" : "card.modes.manual");
  return t !== "manual" && ((s = i.motionLight) == null ? void 0 : s.sensors.length) === 0 ? M("card.modes.noSensors").replace("{mode}", () => n) : n;
}
const xt = (i, e, t) => C`<svg class=${t ? "icon on" : "icon"} data-kind=${e} viewBox="0 0 24 24" aria-hidden="true"><path d=${i}></path></svg>`, Jt = class Jt extends de {
  constructor() {
    super(...arguments), this.config = {}, this.toggling = /* @__PURE__ */ new Set(), this.pressing = /* @__PURE__ */ new Set(), this.failure = new is(this), this.viewFeed = new Yt(this, () => {
      var e;
      return (e = this.current) == null ? void 0 : e.connection;
    }), this.rulesFeed = new Xi(this, () => {
      var e;
      return (e = this.current) == null ? void 0 : e.connection;
    }), this.virtualFeed = new Yi(this, () => {
      var e;
      return (e = this.current) == null ? void 0 : e.connection;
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
  setConfig(e) {
    this.config = Qi(e), this.requestUpdate();
  }
  get hass() {
    return this.current;
  }
  /** Home Assistant sets it on every state change of the house; only what the card shows re-renders it. */
  set hass(e) {
    const t = this.current;
    this.current = e, (t == null ? void 0 : t.connection) !== (e == null ? void 0 : e.connection) && this.stopFeeds(), (!t || !e || Ji(t, e, this.shownEntities())) && this.requestUpdate();
  }
  /** Rows of 50 px: the header, plus the shown rows (ROW_PX each), at least one. */
  getCardSize() {
    const e = this.viewFeed.plan, t = e ? this.rows(e).length : 0;
    return (Tt(this.config) ? 1 : 0) + Math.max(1, Math.ceil(t * jl / ql));
  }
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
  connectedCallback() {
    super.connectedCallback(), this.syncFeeds(), this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.stopFeeds(), this.failure.clear();
  }
  willUpdate() {
    this.syncFeeds();
  }
  /** The shown rows: the plan's rows without the hidden ones. */
  rows(e) {
    const t = new Set(Rt(this.config));
    return Dt(e).filter((n) => !t.has(n.id));
  }
  /** The device entities of the shown rule rows. */
  shownEntities() {
    var n;
    const e = this.viewFeed.plan;
    if (!e) return [];
    const t = [];
    for (const s of this.rows(e)) s.kind === "rule" && ((n = s.rule.device) != null && n.entity) && t.push(s.rule.device.entity);
    return t;
  }
  /** Watches what an attached card with a hass shows; everything stops otherwise. */
  syncFeeds() {
    const e = this.isConnected && !!this.current;
    this.viewFeed.watch(e ? It(this.config) : void 0);
    const t = e ? this.viewFeed.plan : null, n = t ? this.rows(t) : [];
    this.rulesFeed.watch(t && n.some((s) => s.kind === "rule") ? t.id : null), this.virtualFeed.watch(t && n.some((s) => s.kind === "switch") ? t.id : null);
  }
  stopFeeds() {
    this.viewFeed.watch(void 0), this.rulesFeed.stop(), this.virtualFeed.stop();
  }
  /** The state of a row's device: a rule's device from hass.states, a virtual switch from the virtual feed. */
  stateOf(e) {
    var t, n;
    return e.kind === "switch" ? this.virtualFeed.stateOf(e.id) ?? null : Gl((t = this.current) == null ? void 0 : t.states, (n = e.rule.device) == null ? void 0 : n.entity);
  }
  /** The hand command toggle of the row's device; the switch keeps the real state (the browser's flip is undone). */
  toggle(e, t) {
    var l, a, u;
    const n = e.target;
    n.checked = !n.checked;
    const s = t.kind === "switch" ? t.id : (l = t.rule.device) == null ? void 0 : l.id, o = (a = this.current) == null ? void 0 : a.connection, r = (u = this.viewFeed.plan) == null ? void 0 : u.id;
    !o || !r || !s || this.stateOf(t) === null || this.toggling.has(t.id) || (this.toggling.add(t.id), vi(o, r, s, "toggle").catch((f) => this.failure.show(t.name, f)).finally(() => this.toggling.delete(t.id)));
  }
  /** A screen press of the rule's mode button; the current mode's button does nothing. */
  press(e, t) {
    var o, r;
    const n = (o = this.current) == null ? void 0 : o.connection, s = (r = this.viewFeed.plan) == null ? void 0 : r.id;
    !n || !s || this.pressing.has(e.id) || Ft(this.rulesFeed.trace(e.id)) === t || (this.pressing.add(e.id), Ms(n, s, e.id, t).catch((l) => this.failure.show(ss(e), l, Vl)).finally(() => this.pressing.delete(e.id)));
  }
  render() {
    return C`<ha-card .header=${Tt(this.config)}>${this.renderBody()}${this.failure.render()}${ns(
      this.viewFeed.error ?? this.rulesFeed.error ?? this.virtualFeed.error,
      this.viewFeed.serverVersion
    )}</ha-card>`;
  }
  renderBody() {
    const e = this.viewFeed.plan;
    if (!e) return et(Zt(this.viewFeed, It(this.config)));
    const t = this.rows(e);
    return t.length === 0 ? et(M(Dt(e).length === 0 ? "card.modes.empty" : "card.modes.allHidden")) : C`<div class="rows">${Ui(t, (n) => `${n.kind}:${n.id}`, (n) => this.renderRow(n))}</div>`;
  }
  renderRow(e) {
    var l;
    const t = this.stateOf(e);
    if (e.kind === "switch")
      return C`<div class="row" data-id=${e.id}>${xt(lr, "switch", t === "on")}
        <div class="text"><div class="name">${e.name}</div><div class="state">${ci(t)}</div></div>
        ${this.renderSwitch(e, t, e.name)}</div>`;
    const n = e.rule, s = this.rulesFeed.trace(n.id), o = M("card.modes.state").replace(/\{(mode|device)\}/g, (a, u) => u === "mode" ? Xl(n, s) : ci(t)), r = (s == null ? void 0 : s.status) === "error" ? s.reason || s.status : null;
    return C`<div class="row" data-id=${e.id}>${n.boiler ? xt(ar, "boiler", t === "on") : xt(rr, "light", t === "on")}
      <div class="text"><div class="name">${e.name}</div><div class="state"><span>${o}</span>${r !== null ? C`<span class="alert" role="img" title=${r} aria-label=${r}><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${Wi}></path></svg></span>` : b}</div></div>
      ${n.button && n.enabled !== !1 ? this.renderMode(n, Ft(s)) : b}
      ${this.renderSwitch(e, t, ((l = n.device) == null ? void 0 : l.name) || e.name)}</div>`;
  }
  renderMode(e, t) {
    const n = (s, o) => C`<button type="button" data-mode=${s}
      aria-pressed=${t === s ? "true" : "false"} @click=${() => this.press(e, s)}>${o}</button>`;
    return C`<div class="mode" role="group" aria-label=${M("card.modes.mode")}>${n("auto", M("card.modes.autoButton"))}${n("manual", M("card.modes.manualButton"))}</div>`;
  }
  renderSwitch(e, t, n) {
    return C`<span class="switch"><input type="checkbox" role="switch" aria-label=${n} aria-checked=${t === "on" ? "true" : "false"}
      .checked=${Hl(t === "on")} ?disabled=${t === null} @change=${(s) => this.toggle(s, e)} /><span class="knob"></span></span>`;
  }
};
Jt.styles = [ts, $e`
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
let Bt = Jt;
const en = class en extends De {
  constructor() {
    super(...arguments), this.viewFeed = new Yt(this, () => {
      var e;
      return (e = this.hass) == null ? void 0 : e.connection;
    }), this.watchedOn = null, this.onRow = (e) => {
      const t = e.target, n = t.dataset.id ?? "", s = Rt(this.config).filter((o) => o !== n);
      t.checked || s.push(n), this.change("hide", s.length ? s : void 0);
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.viewFeed.watch(void 0), this.watchedOn = null;
  }
  willUpdate() {
    var t;
    const e = this.isConnected ? ((t = this.hass) == null ? void 0 : t.connection) ?? null : null;
    e !== this.watchedOn && this.viewFeed.watch(void 0), this.watchedOn = e, this.viewFeed.watch(e ? this.plan || null : void 0);
  }
  render() {
    return C`${this.renderPlanAndTitle()}
      <fieldset class="rows"><legend>${M("card.editor.rows")}</legend>${this.renderRows()}</fieldset>`;
  }
  renderRows() {
    const e = this.viewFeed.plan;
    if (!e) return C`<p class="msg">${Zt(this.viewFeed, this.plan || null)}</p>`;
    const t = Dt(e);
    if (t.length === 0) return C`<p class="msg">${M("card.modes.empty")}</p>`;
    const n = new Set(Rt(this.config));
    return C`${t.map((s) => C`<label class="check"><input type="checkbox" data-id=${s.id} .checked=${!n.has(s.id)}
      @change=${this.onRow} />${s.name}</label>`)}`;
  }
};
en.styles = [De.styles, $e`
    fieldset.rows { margin: 0; padding: 8px 12px; border: 1px solid var(--divider-color, #c4c4c4); border-radius: 4px; color: var(--primary-text-color); }
    fieldset.rows label { margin-bottom: 4px; }
    .msg { margin: 4px 0; color: var(--secondary-text-color); }
  `];
let zt = en;
const Yl = [
  { type: "plan-studio-plan-card", card: Nt, editor: Wl, name: "card.plan.name", description: "card.plan.description" },
  { type: "plan-studio-modes-card", card: Bt, editor: zt, name: "card.modes.name", description: "card.modes.description" }
], ui = window.customCards ?? (window.customCards = []);
for (const i of Yl)
  customElements.get(i.type) || customElements.define(i.type, i.card), customElements.get(`${i.type}-editor`) || customElements.define(`${i.type}-editor`, i.editor), ui.some((e) => e.type === i.type) || ui.push({ type: i.type, name: M(i.name), description: M(i.description), preview: !1 });
