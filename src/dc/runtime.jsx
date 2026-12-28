// Tiny interpreter for the canvas "DC" pages: <x-dc> template with {{ holes }}, <sc-if>, <sc-for>,
// plus a DCLogic base class (state / setState / renderVals). Pages render exactly as designed.
import React, { useReducer, useRef, useMemo } from 'react';

export class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; this._host = null; }
  setState(patch) {
    const p = typeof patch === 'function' ? patch(this.state) : patch;
    this.state = Object.assign({}, this.state, p);
    if (this._host) this._host();
  }
}

const HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
const WHOLE = /^\s*\{\{\s*([^}]*?)\s*\}\}\s*$/;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RENAME = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan', maxlength: 'maxLength', minlength: 'minLength', readonly: 'readOnly', autocomplete: 'autoComplete', autofocus: 'autoFocus', contenteditable: 'contentEditable', spellcheck: 'spellCheck', srcset: 'srcSet', crossorigin: 'crossOrigin', enterkeyhint: 'enterKeyHint', inputmode: 'inputMode', 'xlink:href': 'xlinkHref', viewbox: 'viewBox' };
const EVENTS = { onclick: 'onClick', oninput: 'onInput', onkeydown: 'onKeyDown', onkeyup: 'onKeyUp', onchange: 'onChange', onfocus: 'onFocus', onblur: 'onBlur', onsubmit: 'onSubmit', onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave' };

function getPath(scope, path) {
  let neg = false;
  while (path[0] === '!') { neg = !neg; path = path.slice(1).trim(); }
  let v = scope;
  if (/^[\w$.]+$/.test(path)) {
    for (const k of path.split('.')) { if (v == null) break; v = v[k]; }
  } else {
    try { v = new Function('s', 'with(s){return (' + path + ')}')(scope); } catch (e) { v = undefined; }
  }
  return neg ? !v : v;
}

function parseStyle(str) {
  const out = {};
  let cur = '', depth = 0, q = null;
  const parts = [];
  for (const ch of str) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { parts.push(cur); cur = ''; continue; }
    cur += ch;
  }
  parts.push(cur);
  for (const d of parts) {
    const i = d.indexOf(':');
    if (i < 0) continue;
    let k = d.slice(0, i).trim(), v = d.slice(i + 1).trim();
    if (!k || !v) continue;
    if (!k.startsWith('--')) {
      if (k.startsWith('-ms-')) k = 'ms' + k.slice(4);
      k = k.replace(/-([a-z])/g, (m, c) => c.toUpperCase());
      if (/^(webkit|moz)[A-Z]/.test(k)) k = k[0].toUpperCase() + k.slice(1);
    }
    out[k] = v.replace(/\s*!important$/, '');
  }
  return out;
}

const interp = (tpl, scope) => tpl.replace(HOLE, (m, p) => { const v = getPath(scope, p); return v == null || v === false ? '' : String(v); });

function compile(node) {
  if (node.nodeType === 3) {
    const t = node.nodeValue;
    if (!HOLE.test(t)) { HOLE.lastIndex = 0; return () => t; }
    HOLE.lastIndex = 0;
    return (scope) => interp(t, scope);
  }
  if (node.nodeType !== 1) return () => null;
  const tag = node.tagName.toLowerCase();
  const kids = Array.from(node.childNodes).map(compile);
  const renderKids = (scope) => kids.map((k, i) => { const r = k(scope); return r != null && typeof r === 'object' ? <React.Fragment key={i}>{r}</React.Fragment> : r; });
  if (tag === 'sc-if') {
    const m = WHOLE.exec(node.getAttribute('value') || '');
    return (scope) => (m && getPath(scope, m[1]) ? <React.Fragment>{renderKids(scope)}</React.Fragment> : null);
  }
  if (tag === 'sc-for') {
    const m = WHOLE.exec(node.getAttribute('list') || '');
    const as = node.getAttribute('as') || 'item';
    return (scope) => {
      const list = (m && getPath(scope, m[1])) || [];
      return list.map((item, i) => {
        const s = Object.create(scope); s[as] = item;
        return <React.Fragment key={i}>{renderKids(s)}</React.Fragment>;
      });
    };
  }
  if (tag === 'helmet') return () => null;
  if (tag === 'script') return () => null;
  const attrs = Array.from(node.attributes).map((a) => [a.name, a.value]);
  const isInput = tag === 'input' || tag === 'textarea' || tag === 'select';
  return (scope) => {
    const props = {};
    let hasHandler = false;
    for (const [name, raw] of attrs) {
      const ev = EVENTS[name];
      const w = WHOLE.exec(raw);
      if (ev) {
        const fn = w ? getPath(scope, w[1]) : null;
        if (typeof fn === 'function') { props[ev] = fn; hasHandler = true; }
        continue;
      }
      if (name === 'style') { props.style = parseStyle(interp(raw, scope)); continue; }
      let val = w ? getPath(scope, w[1]) : (HOLE.test(raw) ? interp(raw, scope) : raw);
      HOLE.lastIndex = 0;
      let key = RENAME[name] || name;
      if (!RENAME[name] && /-/.test(name) && !/^(data|aria)-/.test(name)) key = name.replace(/-([a-z])/g, (m, c) => c.toUpperCase());
      if (val === '' && !['value', 'placeholder', 'alt', 'href', 'src', 'title'].includes(name) && !/^(data|aria)-/.test(name)) val = true;
      if (val == null || val === false) { if (name === 'value') props.value = ''; continue; }
      props[key] = val;
    }
    if (isInput && 'value' in props && !props.onInput && !props.onChange) props.onChange = () => {};
    if (isInput && props.onInput && 'value' in props && !props.onChange) props.onChange = () => {};
    if (tag === 'a' && props.href === '#' && !props.onClick) props.onClick = (e) => e.preventDefault();
    if (tag === 'textarea' && !('value' in props)) props.value = '';
    return VOID.has(tag) ? React.createElement(tag, props) : React.createElement(tag, props, ...renderKids(scope));
  };
}

const cache = new Map();
function load(page) {
  if (cache.has(page.name)) return cache.get(page.name);
  const doc = new DOMParser().parseFromString('<body>' + page.template + '</body>', 'text/html');
  const xdc = doc.body;
  const css = Array.from(xdc.querySelectorAll('helmet style')).map((s) => s.textContent).join('\n');
  const render = (() => { const kids = Array.from(xdc.childNodes).map(compile); return (scope) => kids.map((k, i) => <React.Fragment key={i}>{k(scope)}</React.Fragment>); })();
  const make = () => new Function('DCLogic', page.script + '\nreturn Component;')(DCLogic);
  // pages that read the dishes of the chosen world build their data when the script runs, so they get a fresh copy on every visit
  const out = { css, render, Component: make(), make, dynamic: /__jtapC\.dishData/.test(page.script) };
  cache.set(page.name, out);
  return out;
}

export function DCPage({ page }) {
  const [, force] = useReducer((x) => x + 1, 0);
  const compiled = useMemo(() => { const c = load(page); return c.dynamic ? { ...c, Component: c.make() } : c; }, [page]);
  const inst = useRef(null);
  if (!inst.current) { inst.current = new compiled.Component({}); inst.current._host = force; }
  const vals = Object.assign({}, window.__jtapGlobals ? window.__jtapGlobals() : {}, inst.current.renderVals());
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: compiled.css }} />
      {compiled.render(vals)}
    </>
  );
}
