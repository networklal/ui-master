#!/usr/bin/env node
// ui-master check.mjs: static tier plus render infrastructure (see render.mjs; B rules plug into PASS_CHECKS).
// Node standard library plus the resolved Playwright. No child process, no server, no port.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { renderSweep, probeRoot, resolveInRoot, acquireBrowser, installRoute, proxyFor, ORIGIN, PASS_CHECKS } from './render.mjs';

const VERSION = '1.0.0';
const UNVERIFIED = 'UNVERIFIED: render did not run';
const NOT_RUN = 'render not requested';
const EXTS = new Set(['.html', '.css', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);
const SKIP_DIRS = new Set(['node_modules', '.next', 'out', 'dist', 'build', 'coverage', 'graphify-out', '.turbo', '.vercel', '.ui-master', 'storybook-static']);
const MAX_BYTES = 1024 * 1024; // bigger files are skipped: the block and tag regexes go quadratic

// id -> [tier, source]
const RULES = {
  'focus-ring-removed': ['floor', 'Hallmark 26a'],
  'zoom-disabled': ['floor', 'Vercel; WCAG 1.4.4'],
  'img-no-alt': ['floor', 'WCAG 1.1.1'],
  'placeholder-copy': ['floor', 'Hallmark 19; taste-skill copy-lint'],
  'motion-no-reduce': ['reflex', 'taste-skill; Hallmark'],
  'gradient-text': ['reflex', 'Hallmark 2a/2b'],
  'pure-black-white': ['reflex', 'Hallmark 7a'],
  'literal-color': ['reflex', 'Hallmark 24a'],
  'arbitrary-spacing': ['reflex', 'Hallmark 24a/24b'],
  'transition-all': ['reflex', 'Hallmark 10a'],
  'layout-property-animation': ['reflex', 'Hallmark 10a/10b'],
  'viewport-height': ['reflex', 'Hallmark 6a'],
  'full-viewport-width': ['reflex', 'Hallmark 34'],
  'slop-words': ['reflex', 'Hallmark 19; taste-skill copy-lint'],
  'emoji-icon': ['reflex', 'Unslop signs'],
  'tracked-caps-label': ['reflex', 'Hallmark 67'],
  'pulse-not-loading': ['warn', 'Unslop'],
  'hover-scale-card': ['warn', 'Unslop; Hallmark 11'],
  'card-in-card': ['warn', 'Hallmark 4'],
  'click-div': ['warn', 'Vercel; XIAS'],
  'content-dropped': ['warn', 'Hallmark redesign record'],
  'file-too-large': ['warn', 'ui-master: regex time cap'],
  // browser rules (browser-rules.mjs); listed here so waivers and self-test know their tier
  'horizontal-overflow': ['floor', 'Hallmark 34; taste-skill sweep'],
  'hidden-after-settle': ['floor', 'taste-skill; huashu-design'],
  'tap-target-min': ['floor', 'WCAG 2.5.8'],
  'tap-target-mobile': ['reflex', 'Apple HIG 44pt; ui-ux-pro-max idea'],
  'contrast-low': ['floor', 'WCAG 1.4.3'],
  'motion-reduce-ignored': ['floor', 'taste-skill reduced-motion check'],
  'sparse-section': ['reflex', 'taste-skill sweep; Hallmark 79'],
  'dark-unstyled': ['reflex', 'Hallmark dark-mode; ui-master'],
  'page-error': ['reflex', 'huashu polish loop'],
};
const BROWSER = new Set(['horizontal-overflow', 'hidden-after-settle', 'tap-target-min', 'tap-target-mobile', 'contrast-low', 'motion-reduce-ignored', 'sparse-section', 'dark-unstyled', 'page-error']);
const COPY_RULES = new Set(['placeholder-copy', 'slop-words']);
const GRADE = { floor: 'FLOOR', reflex: 'REFLEX', warn: 'WARN' };

const blank = (s) => s.replace(/[^\n]/g, ' ');
const maskComments = (t) => t.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, blank);
const TOKEN_SEL = /(:root|\.dark\b|\[data-theme|@theme\b|@layer\s+base\b)/;

// Blank `--var: value` declarations inside token blocks (:root, .dark, [data-theme], @theme, @layer base).
function maskTokens(t) {
  const out = t.split('');
  const stack = [];
  let last = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === '{') { stack.push({ start: i, tok: TOKEN_SEL.test(t.slice(last, i)) }); last = i + 1; }
    else if (c === '}') {
      const o = stack.pop();
      if (o && o.tok) {
        const body = t.slice(o.start, i);
        for (const m of body.matchAll(/--[\w-]+\s*:[^;}]*/g)) {
          for (let k = 0; k < m[0].length; k++) if (out[o.start + m.index + k] !== '\n') out[o.start + m.index + k] = ' ';
        }
      }
      last = i + 1;
    } else if (c === ';') last = i + 1;
  }
  return out.join('');
}

// End offset (exclusive) of an opening tag that starts at `start`; tracks quotes and JSX braces.
function tagEnd(t, start) {
  let q = null, d = 0;
  for (let i = start + 1; i < Math.min(t.length, start + 3000); i++) {
    const c = t[i];
    if (q) { if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if (c === '{') d++;
    else if (c === '}') d--;
    else if (c === '>' && d <= 0) return i + 1;
  }
  return Math.min(t.length, start + 3000);
}

function* tags(t, names) {
  const re = new RegExp('<(' + names + ')(?=[\\s/>])', 'g');
  for (const m of t.matchAll(re)) {
    const end = tagEnd(t, m.index);
    yield { name: m[1], off: m.index, text: t.slice(m.index, end), end };
  }
}

const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}️/u;
const SLOP = /(?<![\w-])(seamless(?:ly)?|supercharge[sd]?|supercharging|revolutioni[sz](?:e[sd]?|ing)|unlock(?:s|ed|ing)?|elevate[sd]?|elevating|empower(?:s|ed|ing)?|effortless(?:ly)?|cutting-edge|game-changer|next-level)(?![\w-])/gi;
const PLACEHOLDER = /lorem ipsum|(?<![\w])(?:john|jane) doe(?![\w])|(?<![\w])acme(?![\w])|(?<![\w])northwind(?![\w])|(?<![\w])your company(?![\w])/gi;
const LAYOUT_PROP = '(?:width|height|top|left|margin|padding)';

// Lint one file. Returns raw hits {id, off, ex}. `ctx.globalReduce` = project-wide reduced-motion reset exists.
function lintText(file, raw, ctx) {
  const ext = path.extname(file).toLowerCase();
  const isJsx = ext === '.tsx' || ext === '.jsx';
  const text = maskComments(raw);
  const ctext = isJsx ? text : maskTokens(text);
  const hits = [];
  const add = (id, off, ex) => hits.push({ id, off, ex: (ex || '').replace(/\s+/g, ' ').trim().slice(0, 100) });
  const reAll = (re, text2, id, filter) => {
    for (const m of text2.matchAll(re)) if (!filter || filter(m)) add(id, m.index, m[0]);
  };
  const strs = [];
  for (const m of text.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`]*)`/g)) strs.push({ s: m[1] ?? m[2] ?? m[3], off: m.index + 1 });
  const tagAt = (off) => {
    const s = text.lastIndexOf('<', off), e = text.indexOf('>', off);
    return text.slice(s < 0 ? Math.max(0, off - 200) : s, e < 0 ? off + 200 : e);
  };

  // ---- Tailwind class strings ----
  for (const { s, off } of strs) {
    const toks = s.split(/\s+/);
    const rm = toks.find((t) => /(^|:)outline-(none|0)$/.test(t));
    // dialog/sheet/popover/drawer content takes focus programmatically; it is not a tab stop
    let popup = false;
    if (rm) {
      const ts = text.lastIndexOf('<', off);
      popup = ts >= 0 && /data-slot\s*=\s*["'](?:dialog|sheet|alert-dialog|popover|drawer)-(?:content|popup)["']/.test(text.slice(ts, tagEnd(text, ts)));
    }
    if (rm && !popup && !toks.some((t) => t.includes('focus-visible:') && !/(^|:)outline-(none|0)$/.test(t))) {
      add('focus-ring-removed', off + s.indexOf(rm), rm);
    }
    if (/(^|\s)bg-clip-text(\s|$)/.test(s) && /text-transparent/.test(s) &&
        /(^|[\s:])(bg-gradient-to-\w+|bg-linear-\S+|bg-radial\S*|bg-conic\S*|from-\S+|via-\S+)/.test(s)) {
      add('gradient-text', off, 'bg-clip-text text-transparent + gradient');
    }
    if (/(^|[\s:])uppercase(\s|$)/.test(s)) {
      const tr = toks.find((t) => /(^|:)tracking-(wide|wider|widest)$/.test(t));
      if (tr) add('tracked-caps-label', off, 'uppercase ' + tr);
    }
  }

  // ---- CSS blocks ----
  const blocks = [...ctext.matchAll(/([^{}]*)\{([^{}]*)\}/g)].map((m) => ({
    sel: m[1].replace(/^[\s;]+/, '').trim(), body: m[2], off: m.index + m[1].length + 1, start: m.index,
  }));
  const scale = /--space(?:ing)?[\w-]*\s*:/.test(ctext) || ctx.spacingScale;
  for (const b of blocks) {
    let m;
    if ((m = b.body.match(/(?<![\w-])outline(?:-style)?\s*:\s*(none|0)(?![\w.%-])/))) {
      const baseSel = b.sel.replace(/:focus(?:-visible|-within)?/g, '').trim();
      const ok = b.sel.includes(':focus-visible') ||
        blocks.some((o) => o !== b && o.sel.includes(':focus-visible') && (baseSel === '' || o.sel.includes(baseSel)));
      if (!ok) add('focus-ring-removed', b.off + m.index, 'outline: ' + m[1]);
    }
    if ((m = b.body.match(/(?<![\w-])transition(?:-property)?\s*:\s*[^;]*\ball\b/))) add('transition-all', b.off + m.index, m[0]);
    if ((m = b.body.match(new RegExp('(?<![\\w-])transition(?:-property)?\\s*:\\s*[^;]*\\b' + LAYOUT_PROP + '\\b')))) {
      add('layout-property-animation', b.off + m.index, m[0]);
    }
    if (/background-clip\s*:\s*text/.test(b.body) && /gradient\s*\(/.test(b.body)) {
      add('gradient-text', b.off, 'background-clip: text + gradient');
    }
    if (/text-transform\s*:\s*uppercase/.test(b.body)) {
      const ls = b.body.match(/letter-spacing\s*:\s*(-?[\d.]+)(em|rem)/);
      const fs2 = b.body.match(/font-size\s*:\s*([\d.]+)(px|rem|em)/);
      const px = fs2 ? parseFloat(fs2[1]) * (fs2[2] === 'px' ? 1 : 16) : 0;
      if (ls && parseFloat(ls[1]) > 0.05 && px <= 15) add('tracked-caps-label', b.off, 'uppercase + letter-spacing ' + ls[1] + ls[2]);
    }
    if (scale) {
      for (const d of b.body.matchAll(/(?<![\w-])(?:padding|margin|gap|row-gap|column-gap)(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?\s*:\s*([^;]*)/g)) {
        if (/var\(/.test(d[1])) continue;
        const bad = [...d[1].matchAll(/(\d+(?:\.\d+)?)px/g)].some((p) => parseFloat(p[1]) % 4 !== 0);
        if (bad) add('arbitrary-spacing', b.off + d.index, d[0]);
      }
    }
    if (/card/.test(b.sel) && /:hover/.test(b.sel) && /scale\(/.test(b.body)) add('hover-scale-card', b.off, b.sel);
    if (/\.card(?![\w-])\s+\.card(?![\w-])/.test(b.sel)) add('card-in-card', b.start, b.sel);
  }
  // keyframes that animate layout properties
  for (const k of ctext.matchAll(/@keyframes\s+[\w-]+\s*\{/g)) {
    let d = 1, i = k.index + k[0].length;
    const s0 = i;
    for (; i < ctext.length && d > 0; i++) { if (ctext[i] === '{') d++; else if (ctext[i] === '}') d--; }
    const m = ctext.slice(s0, i).match(new RegExp('(?<![\\w-])(?:width|height|top|left|margin(?:-[a-z]+)?|padding(?:-[a-z]+)?)\\s*:'));
    if (m) add('layout-property-animation', s0 + m.index, '@keyframes ' + m[0]);
  }

  // ---- plain patterns ----
  reAll(/(?<![\w-])transition-all(?![\w-])/g, ctext, 'transition-all');
  reAll(new RegExp('(?<![\\w-])transition-\\[[^\\]]*\\b' + LAYOUT_PROP, 'g'), ctext, 'layout-property-animation');
  reAll(/(?<![\w-])(?:(?:min|max)-)?h-screen(?![\w-])|(?<![\w.])100vh(?!\w)/g, ctext, 'viewport-height');
  reAll(/(?<![\w-])width\s*:\s*100vw(?!\w)|(?<![\w-])w-screen(?![\w-])|(?<![\w-])w-\[100vw\]/g, ctext, 'full-viewport-width');
  reAll(/(?<![\w-])-?(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy]|scroll-[mp][xytrblse]?)-\[(\d+(?:\.\d+)?)px\]/g, ctext,
    'arbitrary-spacing', (m) => parseFloat(m[1]) % 4 !== 0);

  // pure black / white
  reAll(/#(?:000000|ffffff|000|fff)(?![0-9a-f])/gi, ctext, 'pure-black-white');
  reAll(/oklch\(\s*(?:0|1)(?:\.0+)?%?\s+0(?:\.0+)?\s+0(?:\.0+)?(?:\s*\/[^)]*)?\)/gi, ctext, 'pure-black-white');
  reAll(/(?<![\w-])(?:color|background(?:-color)?|border(?:-[a-z]+)*|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|caret-color)\s*:\s*[^;{}]*?(?<![\w-])(?:black|white)(?![\w-])/gi, ctext, 'pure-black-white');
  reAll(/(?<![\w-])(?:bg|text)-(?:black|white)(?![\w/-])/g, ctext, 'pure-black-white'); // black/10 scrims are translucent, not pure

  // literal colours: svg fill/stroke skipped
  const lit = ctext.replace(/<svg\b[\s\S]*?<\/svg>/gi, (s) =>
    s.replace(/\b(?:fill|stroke)\s*=\s*("[^"]*"|'[^']*'|\{[^}]*\})/g, blank).replace(/\b(?:fill|stroke)\s*:\s*[^;"'}]*/g, blank));
  // html-like files: blank markup text nodes so '#1042' is not a colour (style/script bodies hold { } ; and stay)
  const litx = ['.html', '.htm', '.vue', '.svelte', '.astro'].includes(ext)
    ? lit.replace(/>([^<>{};]+)</g, (a, t) => '>' + t.replace(/[^\n]/g, ' ') + '<') : lit;
  for (const m of litx.matchAll(/(?<![\w&/])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g)) {
    if (/(href\s*=\s*["']?|url\(\s*["']?|to\s*=\s*["']?)$/.test(lit.slice(Math.max(0, m.index - 12), m.index))) continue;
    add('literal-color', m.index, m[0]);
  }
  reAll(/(?<![\w-])(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(\s*[\d.]/g, lit, 'literal-color');

  // zoom
  reAll(/user-scalable\s*=\s*(?:no|0)\b|maximum-scale\s*=\s*1(?:\.0+)?(?![\d.])|userScalable\s*:\s*false|maximumScale\s*:\s*1(?![\d.])/g, text, 'zoom-disabled');

  // tag-based
  for (const t of tags(text, 'img|IMG|Image')) {
    if (!/(?:^|\s)alt(?=[\s=/>]|$)/.test(t.text) && !/\{\s*\.\.\./.test(t.text)) add('img-no-alt', t.off, t.text.slice(0, 60));
  }
  for (const t of tags(text, 'div|span')) {
    if (/(?:^|\s)(?:onClick|onclick|@click|v-on:click|on:click)(?=[\s=])/.test(t.text) &&
        !(/\srole\s*=/.test(t.text) && /\stab[iI]ndex\s*=/.test(t.text))) add('click-div', t.off, t.text.slice(0, 60));
  }
  { // <Card> inside <Card>
    let depth = 0;
    for (const m of text.matchAll(/<(\/)?Card(?=[\s>/])/g)) {
      if (m[1]) { depth = Math.max(0, depth - 1); continue; }
      const end = tagEnd(text, m.index);
      if (depth > 0) add('card-in-card', m.index, '<Card> in <Card>');
      if (text[end - 2] !== '/') depth++;
    }
  }
  for (const m of text.matchAll(/(?<![\w-])animate-pulse(?![\w-])/g)) {
    const lineStart = text.lastIndexOf('\n', m.index) + 1;
    const lineEnd = text.indexOf('\n', m.index) < 0 ? text.length : text.indexOf('\n', m.index);
    const win = tagAt(m.index) + ' ' + text.slice(lineStart, lineEnd);
    if (!/skeleton|loading|aria-busy|spinner/i.test(win) && !/skeleton|loading/i.test(path.basename(file))) add('pulse-not-loading', m.index, m[0]);
  }
  for (const m of text.matchAll(/(?<![\w-])hover:scale-[\w[\].%-]+/g)) {
    const tg = tagAt(m.index);
    const str = strs.find((x) => m.index >= x.off && m.index <= x.off + x.s.length)?.s || '';
    const interactive = /^<\s*(button|Button|a|Link)\b/.test(tg);
    if (/card/i.test(tg) || (!interactive && /rounded-(?:lg|xl|2xl|3xl)/.test(str) && /(?:^|\s)(?:border|shadow)/.test(str))) {
      add('hover-scale-card', m.index, m[0]);
    }
  }

  // emoji in headings, buttons, list items, links
  for (const m of text.matchAll(/<(h[1-6]|button|li|a|Button|Link)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    if (EMOJI.test(m[2])) add('emoji-icon', m.index, m[0].slice(0, 60));
  }
  // emoji alone in an icon-classed box, e.g. <div class="icon">⚡</div>
  for (const m of text.matchAll(/<(div|span|i|p)\b[^>]*class(?:Name)?=["'{][^"'>]*icon[^>]*>\s*([^<]{1,8}?)\s*<\/\1>/gi)) {
    if (EMOJI.test(m[2])) add('emoji-icon', m.index, m[0].slice(0, 60));
  }

  // motion without a reduced-motion path
  {
    const pats = [
      /@keyframes\s/, /(?<![\w-])animation(?:-name)?\s*:\s*(?!none\b)[^;}\s]/,
      /(?<![\w-])transition(?:-property)?\s*:[^;}]*\btransform\b/,
      /(?<![\w-])transition-transform(?![\w-])|(?<![\w-])transition-\[[^\]]*transform/,
      /(?<![\w-])animate-(?!spin(?![\w-])|pulse(?![\w-])|none(?![\w-]))[\w[\]\-.%,()]+/,
    ];
    let first = null;
    for (const p of pats) { const m = ctext.match(p); if (m && (!first || m.index < first.index)) first = m; }
    if (first && !/prefers-reduced-motion|(?<![\w-])motion-(?:reduce|safe):/.test(text) && !ctx.globalReduce) {
      add('motion-no-reduce', first.index, first[0]);
    }
  }

  // ---- visible copy ----
  if (!ctx.testFile && ext !== '.css') {
    let vis = text;
    if (!isJsx) vis = vis.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, blank);
    const nodes = [];
    for (const m of vis.matchAll(/>([^<>{}]*)</g)) if (/[a-zA-Z]/.test(m[1])) nodes.push({ s: m[1], off: m.index + 1 });
    if (isJsx) {
      for (const { s, off } of strs) {
        if (!/\s/.test(s.trim()) || /[:\\]|^\W/.test(s.trim()) || /\b(?:p|m|text|bg|flex|grid|w|h)-/.test(s)) continue;
        const ls = text.lastIndexOf('\n', off) + 1;
        const le = text.indexOf('\n', off) < 0 ? text.length : text.indexOf('\n', off);
        if (/className|class=|placeholder|import |cn\(|cva\(|clsx\(|from /.test(text.slice(ls, le))) continue;
        nodes.push({ s, off });
      }
    }
    for (const n of nodes) {
      for (const m of n.s.matchAll(PLACEHOLDER)) add('placeholder-copy', n.off + m.index, m[0]);
      for (const m of n.s.matchAll(SLOP)) add('slop-words', n.off + m.index, m[0]);
    }
  }
  return hits;
}

// ---- inventory for content-dropped ----
const norm = (s) => s.replace(/<[^>]*>/g, ' ').replace(/\{[^}]*\}/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
function inventoryOf(texts) {
  const inv = { headings: new Set(), labels: new Set(), numbers: new Set(), sections: new Set() };
  for (const raw of texts) {
    const t = maskComments(raw).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, blank);
    for (const m of t.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/g)) { const s = norm(m[1]); if (s) inv.headings.add(s); }
    for (const m of t.matchAll(/<(a|button|Button|Link)\b[^>]*>([\s\S]*?)<\/\1>/g)) { const s = norm(m[2]); if (s) inv.labels.add(s); }
    for (const m of t.matchAll(/<section\b[^>]*\bid\s*=\s*["']([^"']+)["']/g)) inv.sections.add(m[1]);
    for (const m of t.matchAll(/>([^<>{}]*)</g)) {
      for (const n of m[1].matchAll(/[$€£]?\d[\d,.]*\s?(?:%|\+|[kKmMbB]\b|x\b)?/g)) {
        const v = n[0].trim().replace(/[.,]$/, '');
        if (v.length >= 2) inv.numbers.add(v.toLowerCase());
      }
    }
  }
  return Object.fromEntries(Object.entries(inv).map(([k, v]) => [k, [...v].sort()]));
}

// ---- file collection and scope ----
const posix = (p) => p.split(path.sep).join('/');
const vendorCache = new Map();
function vendorSeg(file) {
  let dir = path.dirname(file);
  for (let i = 0; i < 12; i++) {
    if (vendorCache.has(dir)) return vendorCache.get(dir);
    const cj = path.join(dir, 'components.json');
    if (fs.existsSync(cj)) {
      let seg = 'components/ui';
      try {
        const ui = JSON.parse(fs.readFileSync(cj, 'utf8'))?.aliases?.ui;
        if (typeof ui === 'string') seg = ui.replace(/^(?:@|~|#)\/?/, '').replace(/^\/+|\/+$/g, '') || seg;
      } catch { /* keep default */ }
      vendorCache.set(dir, seg);
      return seg;
    }
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return 'components/ui';
}
const isVendor = (f) => ('/' + posix(f)).includes('/' + vendorSeg(f) + '/');
const isTestFile = (f) => /\.(test|spec|stories)\.[^/\\]+$/.test(f) || /(^|[\\/])__tests__[\\/]/.test(f);

// Plain directory names (no glob characters) from the root .gitignore.
function gitignoreDirs(root) {
  try {
    return fs.readFileSync(path.join(root, '.gitignore'), 'utf8').split(/\r?\n/)
      .map((l) => l.trim().replace(/^\/+|\/+$/g, ''))
      .filter((l) => l && !/^[#!]/.test(l) && !/[*?[\]\/]/.test(l));
  } catch { return []; }
}

function walk(dir, out, skip) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name) && !skip.has(e.name) && !e.name.startsWith('.')) walk(path.join(dir, e.name), out, skip); }
    else if (e.isFile() && EXTS.has(path.extname(e.name).toLowerCase())) out.push({ abs: path.join(dir, e.name), explicit: false });
  }
}

function findGlobalReduce(files) {
  const cands = files.filter((f) => f.abs.endsWith('.css')).map((f) => f.abs);
  const roots = new Set();
  for (const f of files) {
    let d = path.dirname(f.abs);
    for (let i = 0; i < 12; i++) {
      if (fs.existsSync(path.join(d, 'package.json'))) { roots.add(d); break; }
      const up = path.dirname(d); if (up === d) break; d = up;
    }
  }
  for (const r of roots) for (const rel of ['app/globals.css', 'src/app/globals.css', 'styles/globals.css', 'src/styles/globals.css', 'globals.css', 'src/index.css', 'src/globals.css']) {
    const p = path.join(r, rel); if (fs.existsSync(p)) cands.push(p);
  }
  let reduce = false, scale = false;
  for (const c of new Set(cands)) {
    const t = fs.readFileSync(c, 'utf8');
    if (/@media[^{]*prefers-reduced-motion\s*:\s*reduce/.test(t)) reduce = true;
    if (/--space(?:ing)?[\w-]*\s*:/.test(t)) scale = true;
  }
  return { reduce, scale };
}

const WAIVER = /ui-master:\s*waive\s+([\w-]+)\s+--\s+(.*)$/;

// ---- main analysis ----
function analyze(o) {
  const report = {
    tool: 'ui-master-check', version: VERSION, exit: 0,
    static: { files: 0, findings: [] },
    render: { status: 'unavailable', reason: NOT_RUN },
    waivers: [], summary: { floor: 0, reflex: 0, warn: 0, waived: 0 },
  };
  const finish = () => {
    const lines = [];
    for (const f of report.static.findings) lines.push(`${f.grade.padEnd(6)} ${f.file}:${f.line}  ${f.id}  ${f.excerpt}`);
    for (const w of report.waivers) lines.push(`WAIVER ${w.accepted ? 'accepted' : 'REJECTED'} ${w.id} ${w.file}:${w.line}${w.note ? ' (' + w.note + ')' : ''}`);
    const s = report.summary;
    lines.push(`files ${report.static.files}, floor ${s.floor}, reflex ${s.reflex}, warn ${s.warn}, waived ${s.waived}, exit ${report.exit}`);
    if (report.error) lines.push(`ERROR ${report.error.reason}: ${report.error.detail}`);
    const r = report.render;
    if (r.status === 'ok') {
      lines.push(`render: ok, playwright ${r.playwright} (${r.playwright_path}), ${r.passes.length} passes, blocked requests ${r.blocked_requests}`);
      for (const p of r.passes) for (const f of p.findings) lines.push(`${(GRADE[f.tier] || f.tier).padEnd(6)} ${p.width}-${p.scheme}${p.reducedMotion ? '-reduce' : ''}  ${f.id}  ${f.value ?? ''}`.trimEnd());
      for (const w of r.warnings || []) lines.push(`WARN   render  ${w.id}  ${w.note}`);
    } else {
      if (r.reason !== NOT_RUN) lines.push(`render: ${r.reason}${r.detail ? ' (' + r.detail + ')' : ''}`);
      for (const t of r.tried || []) lines.push(`  tried ${t.path}${t.version ? ' ' + t.version : ''}: ${t.why}`);
      lines.push(UNVERIFIED);
    }
    return { exit: report.exit, report, human: lines.join('\n'), refinish: finish };
  };
  const fail2 = (reason, detail) => { report.exit = 2; report.error = { reason, detail }; return finish(); };

  if (o.bad) return fail2('bad-arguments', o.bad);
  if (!o.paths.length) return fail2('no-paths', 'give at least one file or folder');

  // --url origin check (the static tier never connects)
  let urlRefused = false;
  if (o.url) {
    try {
      const u = new URL(o.url);
      const okHost = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
      if (u.protocol === 'file:' && (u.hostname || /^\/\//.test(u.pathname) || /^file:[/][/][^/]/i.test(o.url))) urlRefused = true; // UNC/SMB host would leak credentials
      else urlRefused = !(u.protocol === 'file:' || ((u.protocol === 'http:' || u.protocol === 'https:') && okHost));
    } catch { urlRefused = true; }
  }

  const files = [];
  for (const p of o.paths) {
    const abs = path.resolve(p);
    let st;
    try { st = fs.statSync(abs); } catch { return fail2('path-missing', p); }
    if (st.isDirectory()) walk(abs, files, new Set(gitignoreDirs(abs)));
    else if (EXTS.has(path.extname(abs).toLowerCase())) files.push({ abs, explicit: true });
  }
  if (!files.length) return fail2('no-lintable-files', o.paths.join(', '));

  const { reduce, scale } = findGlobalReduce(files);
  const rel = (f) => { const r = posix(path.relative(process.cwd(), f)); return r.startsWith('..') || path.isAbsolute(r) ? posix(f) : r; };
  const usedReasons = new Set();
  const texts = [];
  let findings = [];
  for (const f of files) {
    if (fs.statSync(f.abs).size > (o.maxBytes ?? MAX_BYTES)) {
      findings.push({ id: 'file-too-large', tier: 'warn', grade: 'WARN', file: rel(f.abs), line: 0, excerpt: 'skipped, over 1 MB', source: RULES['file-too-large'][1] });
      continue;
    }
    let raw = fs.readFileSync(f.abs, 'utf8');
    if (raw.charCodeAt(0) === 65279) raw = raw.slice(1);
    texts.push(raw);
    report.static.files++;
    const vendor = !f.explicit && !o.includeVendor && isVendor(f.abs);
    const testFile = isTestFile(f.abs);
    const starts = [0];
    for (let i = 0; i < raw.length; i++) if (raw[i] === '\n') starts.push(i + 1);
    const lineOf = (off) => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= off) lo = mid; else hi = mid - 1; } return lo + 1; };
    const waivers = [];
    raw.split(/\r?\n/).forEach((ln, i) => {
      const m = ln.match(WAIVER);
      if (!m) return;
      const reason = m[2].replace(/\s*(\*\/\}?|-->|\}\})\s*$/, '').trim();
      const w = { id: m[1], file: rel(f.abs), line: i + 1, accepted: false };
      const tier = RULES[m[1]]?.[0];
      if (!tier) w.note = 'unknown rule id';
      else if (tier !== 'reflex') w.note = 'only Reflex rules can be waived';
      else if (reason.length < 24) w.note = 'reason under 24 characters';
      else if (usedReasons.has(reason)) w.note = 'reason reused on another waiver';
      else { w.accepted = true; usedReasons.add(reason); }
      waivers.push(w); report.waivers.push(w);
    });
    for (const h of lintText(f.abs, raw, { globalReduce: reduce, spacingScale: scale, testFile })) {
      const [tier, source] = RULES[h.id];
      if (vendor && tier !== 'floor') continue;
      if (testFile && COPY_RULES.has(h.id)) continue;
      const line = lineOf(h.off);
      if (waivers.some((w) => w.accepted && w.id === h.id && (w.line === line || w.line === line - 1))) { report.summary.waived++; continue; }
      findings.push({ id: h.id, tier, grade: GRADE[tier], file: rel(f.abs), line, excerpt: h.ex, source });
    }
  }

  // content-dropped (static part)
  if (o.record) {
    const recAbs = path.resolve(o.record);
    const relSkill = path.relative(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), recAbs);
    if (!relSkill.startsWith('..') && !path.isAbsolute(relSkill)) return fail2('record-refused', 'inside the skill folder');
    if (path.extname(recAbs).toLowerCase() !== '.json') return fail2('record-refused', '--record must be a .json file');
    try { fs.writeFileSync(recAbs, JSON.stringify(inventoryOf(texts), null, 2)); } catch (e) { return fail2('record-failed', e.message); }
  }
  let kept = o.keptInventory;
  if (!kept && o.kept) {
    try { kept = JSON.parse(fs.readFileSync(o.kept, 'utf8')); } catch { return fail2('kept-unreadable', o.kept); }
  }
  if (kept) {
    const now = inventoryOf(texts);
    for (const kind of ['headings', 'labels', 'numbers', 'sections']) {
      for (const item of kept[kind] || []) {
        if (!now[kind].includes(item)) findings.push({ id: 'content-dropped', tier: 'warn', grade: 'WARN', file: rel(files[0].abs), line: 0, excerpt: `${kind.replace(/s$/, '')} missing: ${item}`, source: RULES['content-dropped'][1] });
      }
    }
  }

  const seen = new Set();
  findings = findings.filter((f) => { const k = f.id + f.file + f.line + f.excerpt; if (seen.has(k)) return false; seen.add(k); return true; });
  findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  report.static.findings = findings;
  for (const f of findings) report.summary[f.tier]++;

  // Precedence 2 over 1 over 0. With --render and a valid target the caller finishes the async sweep (completeRender).
  report.exit = report.summary.floor + report.summary.reflex > 0 ? 1 : 0;
  if (urlRefused) { report.render.reason = 'remote-url-refused'; report.exit = 2; }
  else if (o.render && !o.root && !o.url) { report.render.reason = 'render-needs-root-or-url'; report.exit = 2; }
  const res = finish();
  res.pending = !!o.render && !urlRefused && !!(o.root || o.url);
  return res;
}

// ---- CLI ----
function parseArgs(argv) {
  const o = { paths: [], includeVendor: false, json: false, render: false, selfTest: false };
  const val = new Set(['root', 'url', 'widths', 'schemes', 'dark-class', 'playwright', 'out', 'record', 'kept']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { o.paths.push(a); continue; }
    const k = a.slice(2);
    if (k === 'render') o.render = true;
    else if (k === 'json') o.json = true;
    else if (k === 'include-vendor') o.includeVendor = true;
    else if (k === 'self-test') o.selfTest = true;
    else if (val.has(k)) {
      if (i + 1 >= argv.length) { o.bad = `--${k} needs a value`; break; }
      o[k.replace(/-(\w)/g, (_, c) => c.toUpperCase())] = argv[++i];
    } else { o.bad = `unknown option ${a}`; break; }
  }
  return o;
}

// ---- self-test: every fixture + exit-2 cases ----
async function selfTest() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const dir = path.join(here, 'fixtures');
  let pass = 0, failN = 0;
  const check = (name, ok, why) => { if (ok) pass++; else { failN++; console.error(`FAIL ${name}: ${why}`); } };
  for (const id of Object.keys(RULES)) {
    if (id === 'file-too-large' || BROWSER.has(id)) continue; // tested below with a lowered cap
    const rd = path.join(dir, id);
    if (!fs.existsSync(rd)) { check(id, false, 'fixture folder missing'); continue; }
    const kinds = new Set();
    for (const e of fs.readdirSync(rd).sort()) {
      const kind = /^fail/.test(e) ? 'fail' : /^pass/.test(e) ? 'pass' : /^waived/.test(e) ? 'waived' : null;
      if (!kind) continue;
      kinds.add(kind);
      const p = path.join(rd, e);
      const o = { paths: [p], includeVendor: false };
      if (id === 'content-dropped') {
        o.paths = [path.join(p, 'after.html')];
        o.keptInventory = inventoryOf([fs.readFileSync(path.join(p, 'before.html'), 'utf8')]);
      }
      const r = analyze(o);
      const hit = r.report.static.findings.find((f) => f.id === id);
      const tier = RULES[id][0];
      const name = `${id}/${e}`;
      if (kind === 'fail') check(name, r.exit === (tier === 'warn' ? 0 : 1) && !!hit && hit.tier === tier, `exit ${r.exit}, id ${hit ? 'present' : 'absent'}`);
      else if (kind === 'pass') check(name, r.exit === 0 && !hit, `exit ${r.exit}, id ${hit ? 'present' : 'absent'}`);
      else check(name, r.exit === 0 && !hit && r.report.waivers.some((w) => w.id === id && w.accepted), `exit ${r.exit}, waiver not accepted or id present`);
    }
    for (const k of ['fail', 'pass']) check(`${id} has ${k} fixture`, kinds.has(k), 'missing');
  }
  { // stock shadcn must pass with vendor files skipped (includeVendor=true reports genuine reflex findings by design)
    const r = analyze({ paths: [path.join(dir, 'shadcn-stock')], includeVendor: false });
    check('shadcn-stock clean', r.exit === 0 && r.report.static.findings.length === 0, `exit ${r.exit}, findings ${r.report.static.findings.map((f) => f.id + '@' + f.file).join(',')}`);
  }
  { // CRLF copy of a waived fixture (built at runtime so git cannot normalise it) must still be waived
    const wd = path.join(dir, 'gradient-text');
    const src = fs.readdirSync(wd).find((e) => /^waived/.test(e));
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uim-crlf-'));
    try {
      const p = path.join(tmp, src);
      fs.writeFileSync(p, fs.readFileSync(path.join(wd, src), 'utf8').replace(/\r?\n/g, '\r\n'));
      const r = analyze({ paths: [p], includeVendor: false });
      check('CRLF waiver accepted', r.exit === 0 && r.report.waivers.some((w) => w.id === 'gradient-text' && w.accepted), `exit ${r.exit}`);
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  }
  const sample = path.join(dir, 'zoom-disabled', 'pass.html');
  { // generated folders skipped (built-in list and root .gitignore); a file named explicitly is still scanned
    const gd = path.join(dir, 'generated-skipped');
    const r = analyze({ paths: [gd], includeVendor: false });
    check('generated dirs skipped', r.exit === 0 && r.report.static.files === 1, `exit ${r.exit}, files ${r.report.static.files}`);
    const e = analyze({ paths: [path.join(gd, 'graphify-out', 'bad.html')], includeVendor: false });
    check('explicit file in generated dir scanned', e.exit === 1, `exit ${e.exit}`);
  }
  { // size cap
    const r = analyze({ paths: [sample], includeVendor: false, maxBytes: 10 });
    check('file-too-large warns, not scanned', r.exit === 0 && r.report.static.findings.some((f) => f.id === 'file-too-large') && r.report.summary.warn === 1, `exit ${r.exit}`);
  }
  const x2 = (name, o, reason) => {
    const r = analyze({ paths: [], includeVendor: false, ...o });
    const got = r.report.error?.reason ?? r.report.render.reason;
    check(name, r.exit === 2 && got === reason, `exit ${r.exit}, reason ${got}`);
  };
  x2('exit2 missing path', { paths: [path.join(dir, 'does-not-exist')] }, 'path-missing');
  x2('exit2 no paths', {}, 'no-paths');
  x2('exit2 record inside skill', { paths: [sample], record: path.join(here, 'rec.json') }, 'record-refused');
  x2('exit2 record not json', { paths: [sample], record: path.join(here, '..', '..', 'rec.tsx') }, 'record-refused');
  x2('exit2 unknown flag', parseArgs(['--bogus']), 'bad-arguments');
  x2('exit2 no lintable files', { paths: [path.join(here, 'check.mjs')] }, 'no-lintable-files');
  x2('exit2 remote url', { paths: [sample], url: 'https://example.com' }, 'remote-url-refused');
  x2('exit2 file url with host', { paths: [sample], url: 'file://attacker/share/x.html' }, 'remote-url-refused');
  x2('exit2 file url four slashes', { paths: [sample], url: 'file:////server/share/x.html' }, 'remote-url-refused');
  x2('exit2 file url five slashes', { paths: [sample], url: 'file://///server/share/x.html' }, 'remote-url-refused');
  x2('exit2 file url localhost host', { paths: [sample], url: 'file://localhost/x.html' }, 'remote-url-refused');
  x2('exit2 render needs target', { paths: [sample], render: true }, 'render-needs-root-or-url');
  const ok = analyze({ paths: [sample], url: 'http://localhost:3000', includeVendor: false });
  check('localhost url accepted', ok.exit === 0, `exit ${ok.exit}`);

  // ---- render tier: needs a working Playwright; each case launches Chromium ----
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-master-st-'));
  const mk = (...p) => { const d = path.join(tmp, ...p); fs.mkdirSync(d, { recursive: true }); return d; };
  try {
    const bad = path.join(dir, 'transition-all', 'fail.css');
    const asyncX2 = async (name, o, reason) => {
      let r = analyze({ paths: [bad], includeVendor: false, render: true, ...o });
      if (r.pending) r = await completeRender(r, { paths: [bad], render: true, ...o });
      const got = r.report.render.reason;
      check(name, r.exit === 2 && got === reason && r.report.static.findings.some((f) => f.id === 'transition-all'),
        `exit ${r.exit}, reason ${got}, static findings ${r.report.static.findings.length}`);
    };
    const okRoot = mk('ok');
    fs.writeFileSync(path.join(okRoot, 'index.html'), '<!doctype html><title>t</title><h1>Hello</h1><img src="https://example.com/x.png" alt="">');
    const empty = mk('empty');
    await asyncX2('exit2 playwright flag at empty folder', { root: okRoot, playwright: empty, out: path.join(tmp, 'o1') }, 'playwright-unavailable');
    await asyncX2('exit2 every candidate hidden', { root: okRoot, out: path.join(tmp, 'o2'), searchRoots: { project: empty, globals: [empty], npx: empty } }, 'playwright-unavailable');
    await asyncX2('exit2 page fails to load', { root: empty, out: path.join(tmp, 'o3') }, 'page-load-failed');
    await asyncX2('exit2 remote url with render', { url: 'https://example.com', out: path.join(tmp, 'o4') }, 'remote-url-refused');
    await asyncX2('exit2 out inside skill folder', { root: okRoot, out: path.join(here, 'out-x') }, 'out-refused');

    // containment: direct resolver cases, then the real route handler
    const jroot = mk('jroot'), outer = mk('outer');
    fs.writeFileSync(path.join(jroot, 'index.html'), '<h1>root</h1>');
    fs.writeFileSync(path.join(tmp, 'secret.txt'), 'TOPSECRET-1');
    fs.writeFileSync(path.join(outer, 'secret.txt'), 'TOPSECRET-2');
    let junction = false;
    try { fs.symlinkSync(outer, path.join(jroot, 'link'), 'junction'); junction = true; } catch (e) { check('junction created', false, e.message); }
    try {
      for (const p of ['/%2e%2e/secret.txt', '/..%5csecret.txt', '/%2e%2e/%2e%2e/secret.txt', '//x/y', '/C:/x', '/a%00b', '/link/secret.txt', '/..\\secret.txt']) {
        check(`resolve refuses ${p}`, resolveInRoot(jroot, p) === null, 'served');
      }
      check('resolve serves entry', !!resolveInRoot(jroot, '/') && !!resolveInRoot(jroot, '/index'), 'not served');
      const pr = await probeRoot({}, jroot, ['/%2e%2e/%2e%2e/secret.txt', '/..%5csecret.txt', '/link/secret.txt', '/']);
      if (pr.error) check('probe launches', false, pr.error.reason);
      else for (const r of pr.results) {
        const leaked = /TOPSECRET/.test(r.dom); // traversal-test marker found outside the root
        if (r.path === '/') check('probe entry served', r.status === 200 && /root/.test(r.dom), `status ${r.status}`);
        else check(`probe ${r.path} is 404 without secret`, r.status === 404 && !leaked, `status ${r.status}, leaked ${leaked}`);
      }
    } finally {
      if (junction) fs.rmSync(path.join(jroot, 'link'), { recursive: true, force: true });
    }
    check('junction removal left outside intact', fs.existsSync(path.join(outer, 'secret.txt')), 'outside file gone');

    // a minimal page renders ok
    const so = path.join(tmp, 'shots');
    let r = analyze({ paths: [okRoot], includeVendor: false, render: true, root: okRoot });
    if (r.pending) r = await completeRender(r, { paths: [okRoot], render: true, root: okRoot, widths: '390,1024', schemes: 'light,dark', out: so });
    const rd = r.report.render;
    check('minimal page renders ok', r.exit === 0 && rd.status === 'ok' && rd.passes.length === 5 && rd.blocked_requests === 1 && !!rd.playwright && !!rd.playwright_path,
      `exit ${r.exit}, status ${rd.status} ${rd.reason ?? ''} ${rd.detail ?? ''}, passes ${rd.passes?.length}, blocked ${rd.blocked_requests}`);
    check('screenshots written', rd.status === 'ok' && rd.passes.every((p) => p.screenshots.length && p.screenshots.every((n) => fs.existsSync(path.join(so, n)))) &&
      fs.existsSync(path.join(so, '390-reduce-1.png')) && fs.existsSync(path.join(so, '1024-dark-1.png')), 'missing shots');
    check('pass hook list exported', Array.isArray(PASS_CHECKS), 'no hook list');

    // sockets and UNC subresources: each must be aborted by the route layer and counted, never reach the network
    const wsRoot = mk('ws');
    fs.writeFileSync(path.join(wsRoot, 'index.html'), '<!doctype html><title>t</title><h1>ws</h1><script>new WebSocket("ws://127.0.0.1:1/x");' +
      'new Worker(URL.createObjectURL(new Blob(["new WebSocket(`ws://127.0.0.1:1/w`)"])));fetch("https://example.com/").catch(()=>{});</script>'); // page script inside a fixture
    const wo = { paths: [wsRoot], includeVendor: false, render: true, root: wsRoot, widths: '390', schemes: 'light', noReduce: true, noShots: true, settleMs: 300, out: mk('wsout') };
    let wr = analyze(wo); if (wr.pending) wr = await completeRender(wr, wo);
    check('page websocket aborted and counted', wr.report.render.status === 'ok' && wr.report.render.blocked_requests >= 1 &&
      !JSON.stringify(wr.report.render).includes('ERR_CONNECTION_REFUSED'), `status ${wr.report.render.status}, blocked ${wr.report.render.blocked_requests}`);
    const unc = path.join(mk('unc'), 'index.html');
    fs.writeFileSync(unc, '<!doctype html><title>t</title><h1>unc</h1><img src="file://ui-master.invalid/share/x.png" alt="">');
    const uo = { paths: [unc], includeVendor: false, render: true, url: pathToFileURL(unc).href, widths: '390', schemes: 'light', noReduce: true, noShots: true, settleMs: 300, out: mk('uncout') };
    let ur = analyze(uo); if (ur.pending) ur = await completeRender(ur, uo);
    check('file page UNC subresource counted as blocked', ur.report.render.status === 'ok' && ur.report.render.blocked_requests === 1, `status ${ur.report.render.status} ${ur.report.render.reason ?? ''}, blocked ${ur.report.render.blocked_requests}`);

    // remote traffic must die at route, routeWebSocket or the dead proxy; counted in blocked_requests (distinct URLs) or failing at connect
    const gr = await acquireBrowser({}, tmp);
    check('leak browser launches', !gr.error, gr.error?.reason);
    const netlog = path.join(tmp, 'leak-netlog.json');
    if (!gr.error) try {
      // relaunch with a netlog so the tests see the network stack, not just the page; hosts below are unique per test
      await gr.browser.close();
      gr.browser = await createRequire(import.meta.url)(gr.pw.path).chromium.launch({ headless: true, args: ['--log-net-log=' + netlog] });
      const wsJs = (u) => `<script>const s=new WebSocket("${u}");s.onopen=()=>document.body.dataset.p="open";s.onerror=()=>document.body.dataset.p="error";</script>`;
      const workerJs = '<script>const w=new Worker(URL.createObjectURL(new Blob([`const s=new WebSocket("wss://uim-worker.example.com/w");s.onopen=()=>postMessage("open");s.onerror=()=>postMessage("error");`])));' +
        'w.onmessage=(e)=>document.body.dataset.w=e.data;</script>';
      const leak = async (name, html, { url = false, extra, expect }) => {
        const d = mk('leak-' + name.replace(/\W/g, ''));
        fs.writeFileSync(path.join(d, 'index.html'), '<!doctype html><title>t</title><h1>x</h1>' + html);
        const mode = url ? { root: null, file: true, origin: 'null' } : { root: d, origin: ORIGIN };
        const ctx = await gr.browser.newContext({ proxy: proxyFor(mode) });
        try {
          const counters = { blocked: new Set() };
          await installRoute(ctx, mode, counters);
          if (extra) await extra(ctx);
          const pg = await ctx.newPage();
          const fails = [];
          pg.on('requestfailed', (r) => fails.push(r.url() + ' ' + r.failure()?.errorText));
          await pg.goto(url ? pathToFileURL(path.join(d, 'index.html')).href : ORIGIN + '/', { waitUntil: 'load', timeout: 15000 });
          await pg.waitForTimeout(1000);
          const dom = await pg.content();
          check('leak: ' + name, expect(counters.blocked, dom, fails), `blocked [${[...counters.blocked]}], fails [${fails}], body ${dom.replace(/[\s\S]*<body/, '<body').slice(0, 160)}`);
        } finally { await ctx.close(); }
      };
      await leak('page websocket root', wsJs('wss://example.com/p'), { expect: (b, dom) => b.has('wss://example.com/p') && !/data-p="open"/.test(dom) });
      await leak('worker websocket root', workerJs, { expect: (b, dom) => /data-w="error"/.test(dom) });
      // netlog checks run after the browser closes (below)
      await leak('websocket url mode', wsJs('wss://example.com/u'), { url: true, expect: (b, dom) => b.has('wss://example.com/u') && !/data-p="open"/.test(dom) });
      await leak('preconnect and dns-prefetch', '<link rel="preconnect" href="https://uim-pre.example.com" crossorigin><link rel="dns-prefetch" href="https://uim-dns.example.com">', { expect: (b) => b.size === 0 });
      // https page: the browser's mixed-content rule stops http://IP before the route, so also use a file page, where only the route stands in the way
      await leak('raw ip host https', '<img src="https://93.184.216.34/x.png" alt="">', { expect: (b) => b.size === 1 && b.has('https://93.184.216.34/x.png') });
      await leak('raw ip host http', '<img src="http://93.184.216.34/x.png" alt="">', { url: true, expect: (b) => b.size === 1 && b.has('http://93.184.216.34/x.png') });
      await leak('redirect root', '<img src="/go" alt="">', {
        extra: (ctx) => ctx.route('**/go', (rt) => rt.fulfill({ status: 302, headers: { location: 'https://uim-redir.example.com/redirected.png' } })),
        // the followed redirect skips the route; it must die at the dead proxy
        expect: (b, dom, f) => f.some((x) => x.startsWith('https://uim-redir.example.com/redirected.png') && x.includes('PROXY_CONNECTION_FAILED')) });
    } finally { await gr.browser?.close().catch(() => {}); }
    if (!gr.error) {
      const nl = fs.existsSync(netlog) ? fs.readFileSync(netlog, 'utf8') : '';
      check('leak netlog written, control host seen', nl.includes('uim-redir.example.com'), `netlog ${nl.length} bytes`); // followed redirect reaches the dead proxy: proves the log sees traffic
      for (const h of ['uim-worker', 'uim-pre', 'uim-dns']) check(`leak netlog: no traffic for ${h}`, !nl.includes(h + '.example.com'), 'host reached the network stack');
    }

    // ---- B rules: one shared browser, short settle, only the widths and schemes each rule needs ----
    const got = await acquireBrowser({}, here);
    check('fixture browser launches', !got.error, got.error?.reason);
    if (!got.error) try {
      const BOPT = { 'horizontal-overflow': { widths: '390' }, 'tap-target-min': { widths: '390' }, 'tap-target-mobile': { widths: '390' },
        'contrast-low': { schemes: 'light,dark' }, 'sparse-section': { widths: '1440' }, 'dark-unstyled': { schemes: 'light,dark' }, 'motion-reduce-ignored': {} };
      const SUB = { 'hidden-after-settle': 'hover-reveal', 'contrast-low': 'contrast-unknown' };
      const bout = mk('bshots');
      for (const id of BROWSER) {
        const rd = path.join(dir, id);
        const kinds = new Set();
        for (const e of fs.existsSync(rd) ? fs.readdirSync(rd).sort() : []) {
          const kind = e.match(/^(fail|pass|waived|warn)/)?.[1];
          if (!kind) continue;
          kinds.add(kind);
          const p = path.join(rd, e);
          const o = { paths: [p], includeVendor: false, render: true, root: p, widths: '1024', schemes: 'light', noReduce: id !== 'motion-reduce-ignored',
            noShots: true, settleMs: 400, sharedBrowser: got, out: bout, ...BOPT[id] };
          let r = analyze(o);
          if (r.pending) r = await completeRender(r, o);
          const rep = r.report, name = `${id}/${e}`;
          if (rep.render.status !== 'ok') { check(name, false, `render ${rep.render.reason}`); continue; }
          const all = rep.render.passes.flatMap((x) => x.findings);
          const hit = all.find((x) => x.id === id), tier = RULES[id][0];
          const why = `exit ${r.exit}, found [${all.map((x) => x.id + ':' + x.tier).join(',')}], static [${rep.static.findings.map((x) => x.id).join(',')}]`;
          if (kind === 'fail') check(name, r.exit === 1 && !!hit && hit.tier === tier && (hit.threshold === undefined || hit.value !== undefined), why);
          else if (kind === 'pass') check(name, r.exit === 0 && !hit, why);
          else if (kind === 'waived') check(name, r.exit === 0 && !hit && rep.waivers.some((w) => w.id === id && w.accepted) && rep.summary.waived > 0, why);
          else check(name, r.exit === 0 && all.some((x) => x.id === SUB[id] && x.tier === 'warn'), why);
        }
        for (const k of ['fail', 'pass']) check(`${id} has ${k} fixture`, kinds.has(k), 'missing');
      }
      // content-dropped, rendered part: --record and --kept compare the rendered DOM
      for (const k of ['fail', 'pass']) {
        const cd = path.join(dir, 'content-dropped', k);
        const rec = path.join(tmp, `rec-${k}.json`);
        const o0 = { paths: [path.join(cd, 'before.html')], includeVendor: false, render: true, root: path.join(cd, 'before.html'), record: rec, widths: '1024', schemes: 'light', noReduce: true, noShots: true, settleMs: 200, sharedBrowser: got, out: bout };
        let r0 = analyze(o0); if (r0.pending) r0 = await completeRender(r0, o0);
        const o1 = { ...o0, paths: [path.join(cd, 'after.html')], root: path.join(cd, 'after.html'), record: undefined, kept: rec };
        let r1 = analyze(o1); if (r1.pending) r1 = await completeRender(r1, o1);
        const miss = r1.report.static.findings.filter((x) => x.id === 'content-dropped');
        check(`content-dropped render ${k}`, fs.existsSync(rec) && r1.exit === 0 && (k === 'fail' ? miss.length > 0 && miss.every((x) => x.file === '(rendered)') : miss.length === 0), `exit ${r1.exit}, missing ${miss.length}`);
      }
    } finally { await got.browser.close().catch(() => {}); }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }

  console.log(`self-test: ${pass} passed, ${failN} failed`);
  return failN ? 1 : 0;
}

// Run the render sweep and fold it into the static result. Static findings are kept whatever happens.
async function completeRender(res, o) {
  const report = res.report;
  let html = null;
  const wantInv = !!(o.record || o.kept || o.keptInventory);
  report.render = await renderSweep({ ...o, paths: o.paths, captureHtml: wantInv ? (h) => { html = h; } : undefined });
  if (report.render.status === 'ok') {
    // shortcut: render findings have no line, so an accepted waiver for the id anywhere in the scanned files waives it everywhere
    const accepted = new Set(report.waivers.filter((w) => w.accepted).map((w) => w.id));
    for (const p of report.render.passes) {
      p.findings = p.findings.filter((f) => !(f.tier === 'reflex' && accepted.has(f.id) && ++report.summary.waived));
      for (const f of p.findings) if (report.summary[f.tier] !== undefined) report.summary[f.tier]++;
    }
    for (const w of report.render.warnings) report.summary.warn++;
    if (html && wantInv) { // content-dropped, rendered part: the rendered DOM supersedes the source comparison
      const inv = inventoryOf([html]);
      if (o.record) fs.writeFileSync(path.resolve(o.record), JSON.stringify(inv, null, 2));
      const kept = o.keptInventory || (o.kept && JSON.parse(fs.readFileSync(o.kept, 'utf8')));
      if (kept) {
        const old = report.static.findings.filter((f) => f.id === 'content-dropped').length;
        report.static.findings = report.static.findings.filter((f) => f.id !== 'content-dropped');
        report.summary.warn -= old;
        for (const kind of ['headings', 'labels', 'numbers', 'sections']) for (const item of kept[kind] || []) {
          if (inv[kind].includes(item)) continue;
          report.static.findings.push({ id: 'content-dropped', tier: 'warn', grade: 'WARN', file: '(rendered)', line: 0, excerpt: `${kind.replace(/s$/, '')} missing: ${item}`, source: RULES['content-dropped'][1] });
          report.summary.warn++;
        }
      }
    }
    report.exit = report.summary.floor + report.summary.reflex > 0 ? 1 : 0;
  } else report.exit = 2;
  return res.refinish();
}

const opts = parseArgs(process.argv.slice(2));
if (opts.selfTest) process.exit(await selfTest());
let res = analyze(opts);
if (res.pending) res = await completeRender(res, opts);
if (opts.json) { console.log(JSON.stringify(res.report, null, 2)); console.error(res.human); }
else console.log(res.human);
process.exit(res.exit);
