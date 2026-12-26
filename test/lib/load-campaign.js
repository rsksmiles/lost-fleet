'use strict';
// Run the game's real campaign/star-map block in Node against a minimal DOM, canvas and
// localStorage stub, and hand back its public window.Campaign / window.StarMap API plus
// the backing localStorage. The block is self-contained (its own `$`, colours, map
// adjacency); it only reaches outside for window.LF_MAP (the map data) and window.game
// (the battle sim, absent here). Nothing about the game file changes - the stub lives
// only in the test harness, as agreed for Step 0.
const fs = require('fs');
const path = require('path');
const { GAME } = require('./load-sim');

const MAPJS = path.join(__dirname, '..', '..', 'data', 'map.js');

function makeCtx() {
  const target = {
    measureText: () => ({ width: 10 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createPattern: () => ({}),
  };
  return new Proxy(target, {
    get(t, p) { return (p in t) ? t[p] : () => {}; },   // unknown = a no-op method
    set(t, p, v) { t[p] = v; return true; },            // remember set props (fillStyle, globalAlpha, ...)
  });
}

function makeEl(id, ctx) {
  const classes = new Set();
  return {
    id, hidden: false, textContent: '', innerHTML: '', value: '', disabled: false,
    style: {}, dataset: {}, onclick: null, onchange: null,
    classList: {
      add: c => classes.add(c), remove: c => classes.delete(c),
      toggle: (c, on) => { (on === undefined ? !classes.has(c) : on) ? classes.add(c) : classes.delete(c); },
      contains: c => classes.has(c),
    },
    getContext: () => ctx,
    getBoundingClientRect: () => ({ width: 800, height: 600, left: 0, top: 0, right: 800, bottom: 600 }),
    addEventListener() {}, removeEventListener() {}, appendChild() {}, removeChild() {},
    setAttribute() {}, getAttribute: () => null, querySelector: () => null, querySelectorAll: () => [],
    click() {}, focus() {}, blur() {},
  };
}

function makeEnv() {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: k => { store.delete(k); },
    clear: () => store.clear(),
  };
  const ctx = makeCtx();
  const els = new Map();
  const document = {
    getElementById: id => { if (!els.has(id)) els.set(id, makeEl(id, ctx)); return els.get(id); },
    documentElement: {}, createElement: tag => makeEl(tag, ctx),
    addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [],
  };
  document.body = makeEl('body', ctx);
  const window = { LF_MAP: null, game: undefined, addEventListener() {}, removeEventListener() {}, devicePixelRatio: 1 };
  const globals = {
    window, document, localStorage,
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    devicePixelRatio: 1,
    addEventListener: () => {}, removeEventListener: () => {},
    setTimeout: () => 0, clearTimeout: () => {}, requestAnimationFrame: () => 0,
    alert: () => {},
    URL: { createObjectURL: () => '', revokeObjectURL: () => {} },
    Blob: function () {}, FileReader: function () {},
  };
  return { globals, localStorage, store, window };
}

function evalIn(src, globals) {
  const names = Object.keys(globals);
  // eslint-disable-next-line no-new-func
  const fn = new Function(...names, '"use strict";\n' + src);
  fn(...names.map(n => globals[n]));
}

function extractCampaignBlock(html) {
  const mi = html.indexOf('// ---- star map view');
  if (mi < 0) throw new Error('campaign block marker not found');
  const open = html.lastIndexOf('<script>', mi);
  const bodyStart = html.indexOf('>', open) + 1;
  const close = html.indexOf('</script>', bodyStart);
  return html.slice(bodyStart, close);
}

// Fresh, isolated campaign environment each call.
function loadCampaign() {
  const html = fs.readFileSync(GAME, 'utf8');
  const mapSrc = fs.readFileSync(MAPJS, 'utf8');
  const block = extractCampaignBlock(html);
  const env = makeEnv();
  evalIn(mapSrc, env.globals);        // sets window.LF_MAP
  evalIn(block, env.globals);         // defines and exposes window.Campaign / window.StarMap
  return {
    Campaign: env.window.Campaign,
    StarMap: env.window.StarMap,
    localStorage: env.localStorage,
    window: env.window,
  };
}

module.exports = { loadCampaign };
