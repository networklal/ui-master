// ui-master B rules. One in-page audit per pass; findings are built in Node.
// Plugs into render.mjs through PASS_CHECKS. Every finding is aggregated per pass: value + threshold of the worst
// case, a count and up to 5 examples. Standard library only; nothing here opens a socket.

// Runs inside the page (serialised with toString, so it must stay self-contained).
function audit(opt) {
  const cs = (e) => getComputedStyle(e);
  const rect = (e) => e.getBoundingClientRect();
  const label = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') +
    (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const ownText = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(' ').replace(/\s+/g, ' ').trim();
  const effOp = (e) => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) o *= parseFloat(cs(n).opacity); return o; };
  const shown = (e) => { const r = rect(e); return r.width > 1 && r.height > 1 && cs(e).visibility !== 'hidden' && effOp(e) > 0.01; };
  const skipTag = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION', 'TEMPLATE', 'HEAD', 'META', 'LINK', 'TITLE']);
  const INTER = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=radio],[role=switch],[role=tab],[role=menuitem],[role=option],[role=slider],[tabindex]:not([tabindex^="-"])';
  const EXCL = '[aria-hidden="true"],[hidden],dialog:not([open]),[role=dialog],[role=alertdialog],[role=menu],[role=listbox],[role=tooltip],[popover],[data-state=closed],[inert]';
  const all = [...document.body.querySelectorAll('*')].filter((e) => !skipTag.has(e.tagName));
  const out = { hidden: { count: 0, examples: [] }, reveal: { count: 0, examples: [] }, anims: { count: 0, examples: [] } };

  // ---- hidden-after-settle / hover-reveal ----
  const hiddenSrc = (e) => {
    if (cs(e).visibility === 'hidden') return e;
    for (let n = e; n && n.nodeType === 1; n = n.parentElement) if (parseFloat(cs(n).opacity) < 0.01) return n;
    return null;
  };
  const MEDIA = new Set(['IMG', 'PICTURE', 'VIDEO', 'CANVAS']);
  for (const e of all) {
    const isInter = e.matches(INTER);
    if (!isInter && !MEDIA.has(e.tagName) && !ownText(e)) continue;
    if (!isInter && e.closest(INTER)) continue; // text inside a control belongs to the control
    const src = hiddenSrc(e);
    if (!src) continue;
    const r = rect(e);
    if (r.width <= 1 || r.height <= 1 || e.closest(EXCL)) continue;
    const pos = cs(src).position;
    if (pos === 'absolute' || pos === 'fixed') continue; // normal flow only
    const bucket = isInter ? out.reveal : out.hidden;
    bucket.count++;
    if (bucket.examples.length < 5) bucket.examples.push({ el: label(e), text: (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40), by: label(src) });
  }
  if (opt.reduced) {
    for (const a of document.getAnimations()) {
      const t = a.effect && a.effect.getComputedTiming && a.effect.getComputedTiming();
      const el = a.effect && a.effect.target;
      if (a.playState === 'running' && t && t.iterations === Infinity && el && rect(el).width > 0) {
        out.anims.count++;
        if (out.anims.examples.length < 5) out.anims.examples.push({ el: label(el), name: a.animationName || 'web-animation' });
      }
    }
    return out;
  }

  // ---- horizontal-overflow ----
  out.overflow = { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth };

  // ---- tap targets ----
  const targets = [...document.querySelectorAll(INTER)].filter((e) => {
    const r = rect(e);
    return !(r.width <= 1 && r.height <= 1) && r.width > 0 && r.height > 0 && r.right > 0 && r.left < window.innerWidth &&
      r.bottom + scrollY > 0 && r.top + scrollY < document.documentElement.scrollHeight && // off-page skip links are not targets
      cs(e).visibility !== 'hidden' && effOp(e) > 0.01 && !e.closest('[aria-hidden="true"],[hidden],[inert]');
  }).map((e) => ({ e, r: rect(e) }));
  const labelled = (x) => x && x.labels && [...x.labels].some((l) => rect(l).width > 0);
  const exempt = (e) => (e.tagName === 'A' && cs(e).display === 'inline') || labelled(e) || !!e.closest('label') ||
    (e.matches('[role=checkbox],[role=switch],[role=radio]') && (labelled(e.querySelector('input') || (e.nextElementSibling?.tagName === 'INPUT' ? e.nextElementSibling : null)) ||
      (e.getAttribute('aria-labelledby') || '').split(/\s+/).some((id) => { const l = document.getElementById(id); return l && l.tagName === 'LABEL' && rect(l).width > 0; })));
  const under = (r, n) => r.width < n || r.height < n;
  const toRect = (cx, cy, r) => Math.hypot(Math.max(r.left - cx, 0, cx - r.right), Math.max(r.top - cy, 0, cy - r.bottom));
  const tap = { min: [], mobile: [] };
  for (const t of targets) {
    if (exempt(t.e)) continue;
    const item = { el: label(t.e), size: Math.round(t.r.width) + 'x' + Math.round(t.r.height), v: Math.min(t.r.width, t.r.height) };
    if (opt.width === 390 && under(t.r, 44)) tap.mobile.push(item);
    if (under(t.r, 24)) {
      const cx = t.r.left + t.r.width / 2, cy = t.r.top + t.r.height / 2;
      const crowded = targets.some((o) => o !== t && !t.e.contains(o.e) && !o.e.contains(t.e) &&
        (under(o.r, 24) ? Math.hypot(cx - (o.r.left + o.r.width / 2), cy - (o.r.top + o.r.height / 2)) < 24 : toRect(cx, cy, o.r) < 12));
      if (crowded) tap.min.push(item);
    }
  }
  out.tap = tap;

  // ---- contrast ----
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  const parse = (c) => { // any CSS colour (oklch, color-mix, rgb) to [r,g,b,a 0-255] via canvas
    if (cache.has(c)) return cache.get(c);
    g.clearRect(0, 0, 1, 1); g.fillStyle = c; g.fillRect(0, 0, 1, 1);
    const v = [...g.getImageData(0, 0, 1, 1).data]; cache.set(c, v); return v;
  };
  const lum = ([r, gg, b]) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
  const blend = (top, a, bot) => top.slice(0, 3).map((v, i) => v * a + bot[i] * (1 - a));
  const htmlCs = cs(document.documentElement);
  const darkCanvas = htmlCs.colorScheme.includes('dark') && (!htmlCs.colorScheme.includes('light') || matchMedia('(prefers-color-scheme: dark)').matches);
  const bgOf = (e) => { // effective solid background, or null when an ancestor paints an image or gradient
    const layers = [];
    for (let n = e; n && n.nodeType === 1; n = n.parentElement) {
      const s = cs(n);
      if (s.backgroundImage !== 'none') return null;
      const c = parse(s.backgroundColor);
      if (c[3] > 0) { layers.push(c); if (c[3] >= 254) break; }
    }
    let base = darkCanvas ? [18, 18, 18] : [255, 255, 255];
    for (const c of layers.reverse()) base = blend(c, c[3] / 255, base);
    return base;
  };
  const low = [];
  let unknown = 0;
  for (const e of all) {
    if (!ownText(e) || !shown(e)) continue;
    if (e.closest('[aria-hidden="true"],[hidden],[inert],:disabled,[aria-disabled="true"],[data-disabled]')) continue;
    if (e.closest('label') && e.closest('label').control && e.closest('label').control.disabled) continue;
    if (e.closest('[class*="logo" i],[id*="logo" i],[data-logo],[aria-label*="logo" i]')) continue;
    const s = cs(e);
    const fg = parse(s.color);
    const bg = bgOf(e);
    if (!bg || parse(s.webkitTextFillColor)[3] === 0) { unknown++; continue; }
    const a = (fg[3] / 255) * effOp(e);
    const f = blend(fg, a, bg);
    const l1 = lum(f), l2 = lum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const fs = parseFloat(s.fontSize), fw = parseInt(s.fontWeight, 10) || 400;
    const thr = fs >= 24 || (fs >= 18.66 && fw >= 700) ? 3 : 4.5;
    if (ratio < thr) low.push({ el: label(e), text: ownText(e).slice(0, 40), ratio: Math.round(ratio * 100) / 100, threshold: thr, fg: s.color, bg: 'rgb(' + bg.map(Math.round).join(',') + ')' });
  }
  low.sort((x, y) => x.ratio / x.threshold - y.ratio / y.threshold);
  out.contrast = { low, unknown };

  // ---- sparse-section (1440 only) ----
  out.sparse = [];
  if (opt.width === 1440) {
    const LEAF = 'img,svg,video,canvas,picture,iframe,input,select,textarea,button';
    for (const sec of [...document.querySelectorAll('section')].filter((s) => !s.parentElement.closest('section'))) {
      const sr = rect(sec), ss = cs(sec);
      const top = sr.top + parseFloat(ss.paddingTop), bottom = sr.bottom - parseFloat(ss.paddingBottom), H = bottom - top; // content box: padding is not emptiness
      if (H < 1) continue;
      const painted = (d) => { const s = cs(d); return parse(s.backgroundColor)[3] > 0 || s.backgroundImage !== 'none' ||
        ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none'); };
      const iv = [];
      for (const d of sec.querySelectorAll('*')) {
        if (skipTag.has(d.tagName) || d.parentElement.closest('svg') || !(d.matches(LEAF) || ownText(d) || painted(d)) || !shown(d)) continue;
        const r = rect(d), a = Math.max(r.top, top), b = Math.min(r.bottom, bottom);
        if (b > a) iv.push([a, b]);
      }
      iv.sort((x, y) => x[0] - y[0]);
      let covered = 0, gap = 0, edge = top;
      for (const [a, b] of iv) { if (a > edge) gap = Math.max(gap, a - edge); if (b > edge) { covered += b - Math.max(a, edge); edge = b; } }
      gap = Math.max(gap, bottom - edge);
      const cover = covered / H;
      if (cover < 0.5 || gap > 160) out.sparse.push({ el: label(sec), height: Math.round(H), coverage: Math.round(cover * 100) / 100, band: Math.round(gap) });
    }
  }

  // ---- dark-unstyled inputs ----
  const declares = (rules) => { for (const r of rules) {
    if (r.selectorText && /\.dark\b|\[data-theme/.test(r.selectorText)) return true;
    if (r.conditionText && /prefers-color-scheme\s*:\s*dark/.test(r.conditionText)) return true;
    if (r.media && /prefers-color-scheme\s*:\s*dark/.test(r.media.mediaText)) return true;
    if (r.cssRules && declares(r.cssRules)) return true;
  } return false; };
  let dec = false;
  for (const sh of document.styleSheets) { try { if (declares(sh.cssRules)) dec = true; } catch { /* cross-origin sheet */ } }
  let bodyBg = parse(cs(document.body).backgroundColor)[3] > 0 ? cs(document.body).backgroundColor : htmlCs.backgroundColor, themeEl = document.body;
  if (parse(bodyBg)[3] === 0) { // themed on a wrapper: first painted ancestor of the centre element
    for (let n = document.elementFromPoint(innerWidth / 2, innerHeight / 2); n && n.nodeType === 1; n = n.parentElement) {
      if (parse(cs(n).backgroundColor)[3] > 0) { bodyBg = cs(n).backgroundColor; themeEl = n; break; }
    }
  }
  out.theme = { declares: dec, bg: bodyBg, color: cs(themeEl).color };
  return out;
}

const pick = (a, n = 5) => a.slice(0, n);

export async function browserRules(page, ctx) {
  const r = await page.evaluate(`(${audit})(${JSON.stringify({ width: ctx.width, reduced: ctx.reducedMotion })})`);
  const F = [];
  const add = (id, tier, extra) => F.push({ id, tier, ...extra });
  if (ctx.reducedMotion) {
    const n = r.anims.count + r.hidden.count;
    if (n) add('motion-reduce-ignored', 'floor', { value: n, threshold: 0, animations: r.anims.examples, hidden: r.hidden.examples });
    return F;
  }
  if (r.overflow.scrollWidth > r.overflow.innerWidth) add('horizontal-overflow', 'floor', { value: r.overflow.scrollWidth, threshold: r.overflow.innerWidth });
  if (r.hidden.count) add('hidden-after-settle', 'floor', { value: r.hidden.count, threshold: 0, examples: r.hidden.examples });
  if (r.reveal.count) add('hover-reveal', 'warn', { value: r.reveal.count, examples: r.reveal.examples });
  if (r.tap.min.length) add('tap-target-min', 'floor', { value: Math.min(...r.tap.min.map((t) => t.v)), threshold: 24, count: r.tap.min.length, examples: pick(r.tap.min).map(({ v, ...t }) => t) });
  if (r.tap.mobile.length) add('tap-target-mobile', 'reflex', { value: Math.min(...r.tap.mobile.map((t) => t.v)), threshold: 44, count: r.tap.mobile.length, examples: pick(r.tap.mobile).map(({ v, ...t }) => t) });
  if (r.contrast.low.length) add('contrast-low', 'floor', { value: r.contrast.low[0].ratio, threshold: r.contrast.low[0].threshold, count: r.contrast.low.length, examples: pick(r.contrast.low) });
  if (r.contrast.unknown) add('contrast-unknown', 'warn', { value: r.contrast.unknown, note: 'text over a gradient or image; contrast not computed' });
  if (r.sparse.length) {
    const w = [...r.sparse].sort((a, b) => a.coverage - b.coverage)[0];
    add('sparse-section', 'reflex', { value: w.coverage < 0.5 ? w.coverage : w.band, threshold: w.coverage < 0.5 ? 0.5 : 160, count: r.sparse.length, examples: pick(r.sparse) });
  }
  // dark-unstyled: compare the light and dark pass of the same width (state is shared across the sweep)
  const st = ctx.state;
  if (ctx.scheme === 'light') st.light[ctx.width] = r.theme;
  else if (st.light[ctx.width] && !st.darkFired && (r.theme.declares || st.light[ctx.width].declares) &&
    r.theme.bg === st.light[ctx.width].bg && r.theme.color === st.light[ctx.width].color) {
    st.darkFired = true;
    add('dark-unstyled', 'reflex', { value: r.theme.bg, note: 'body background and text colour identical in light and dark' });
  }
  // page-error: uncaught errors and failed same-origin requests, reported once per sweep
  const errs = [...ctx.pageErrors.map((m) => 'error: ' + m),
    ...ctx.failedRequests.filter((x) => { try { const u = new URL(x.url); return u.origin === ctx.origin && u.pathname !== '/favicon.ico'; } catch { return false; } }).map((x) => `${x.status || 'failed'} ${x.url}`)]
    .filter((m) => !st.errSeen.has(m));
  for (const m of errs) st.errSeen.add(m);
  if (errs.length) add('page-error', 'reflex', { value: errs.length, examples: pick(errs) });
  return F;
}
