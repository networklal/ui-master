// ui-master render tier: Playwright resolution, request interception, per-pass sweep.
// Node standard library plus the resolved Playwright only. No child process, no server, no port.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { browserRules } from './browser-rules.mjs';

export const ORIGIN = 'https://ui-master.invalid';
export const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// B rules plug in here: (page, ctx) => findings[] (sync or async). ctx = {width, height, scheme, reducedMotion,
// darkClass, pageErrors, failedRequests, origin, state}. state is shared by every pass of one sweep. A finding is {id, tier: 'floor'|'reflex'|'warn', value?, threshold?, ...}.
export const PASS_CHECKS = [browserRules];

const req = createRequire(import.meta.url);
const SETTLE_MS = 1500; // o.settleMs shortens it for self-test only
const MAX_SLICES = 6;
const HEIGHT = 900;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.map': 'application/json', '.svg': 'image/svg+xml', '.txt': 'text/plain',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.wasm': 'application/wasm', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json', '.mp4': 'video/mp4', '.webm': 'video/webm',
};
const firstLine = (e) => String(e?.message ?? e).split('\n')[0].slice(0, 200);
const outside = (rel) => rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel);

// nearest ancestor with package.json or .git, else the start folder
export function findProjectRoot(start) {
  let d = path.resolve(start);
  try { if (!fs.statSync(d).isDirectory()) d = path.dirname(d); } catch { d = path.dirname(d); }
  const first = d;
  for (let i = 0; i < 20; i++) {
    if (fs.existsSync(path.join(d, 'package.json')) || fs.existsSync(path.join(d, '.git'))) return d;
    const up = path.dirname(d);
    if (up === d) break;
    d = up;
  }
  return first;
}

// ---- path containment. Returns the real file path to serve, or null (404). ----
export function resolveInRoot(root, pathname) {
  let p;
  try { p = decodeURIComponent(pathname); } catch { return null; }
  if (/\0|\\|^\/\//.test(p) || /(^|\/)[a-zA-Z]:/.test(p)) return null;
  let realRoot;
  try { realRoot = fs.realpathSync(root); } catch { return null; }
  const abs = path.resolve(root, '.' + p);
  const cands = p === '/' ? [path.join(abs, 'index.html')] : [abs, abs + '.html', path.join(abs, 'index.html')];
  for (const c of cands) {
    let real;
    try { real = fs.realpathSync(c); if (!fs.statSync(real).isFile()) continue; } catch { continue; }
    return outside(path.relative(realRoot, real)) ? null : real;
  }
  return null;
}

export async function installRoute(context, mode, counters) {
  await context.route('**/*', async (route) => {
    try {
      const u = new URL(route.request().url());
      if (mode.root && u.origin === ORIGIN) {
        const f = resolveInRoot(mode.root, u.pathname);
        if (!f) return await route.fulfill({ status: 404, contentType: 'text/plain', body: 'not found' });
        return await route.fulfill({ status: 200, contentType: TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', body: fs.readFileSync(f),
          headers: { 'content-security-policy': "connect-src 'self'" } }); // fetch, beacon, EventSource and worker sockets stay on the synthetic origin
      }
      // file: and data: origins are all the string 'null', so test file: URLs by shape: no host, no UNC-style path
      if (!mode.root && (mode.file ? (u.protocol === 'file:' && !u.host && !u.pathname.startsWith('//')) : u.origin === mode.origin)) return await route.continue();
      counters.blocked.add(u.href);
      return await route.abort();
    } catch { try { await route.abort(); } catch { /* page already gone */ } }
  });
  // WebSockets bypass context.route. Close all but the dev-server's own (keeps HMR in --url mode).
  await context.routeWebSocket(() => true, (ws) => {
    let same = false;
    try { same = !mode.root && !mode.file && new URL(ws.url()).host === new URL(mode.origin).host; } catch { /* unparseable: block */ }
    if (same) return ws.connectToServer();
    counters.blocked.add(ws.url());
    ws.close();
  });
}

// Dead proxy: worker WebSockets skip routeWebSocket, so every non-loopback socket must fail at connect. Only the --url host bypasses it.
export function proxyFor(mode) {
  let host = '';
  try { if (!mode.root && !mode.file) host = ';' + new URL(mode.origin).host; } catch { /* none */ }
  return { server: 'http://proxy.invalid:1', bypass: '<-loopback>' + host };
}

// ---- Playwright resolution ----
function readVersion(dir) { try { return JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).version || null; } catch { return null; } }
function sortKey(v) { const [core, pre] = String(v).split(/-(.+)/); return { n: core.split('.').map(Number), pre: pre ? 1 : 0 }; }
function cmpVer(a, b) {
  const x = sortKey(a.version), y = sortKey(b.version);
  return x.pre - y.pre || y.n[0] - x.n[0] || y.n[1] - x.n[1] || y.n[2] - x.n[2] || 0;
}

function browsersDir(o) {
  return o.browsersDir || process.env.PLAYWRIGHT_BROWSERS_PATH ||
    (process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'ms-playwright')
      : process.platform === 'darwin' ? path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright')
      : path.join(os.homedir(), '.cache', 'ms-playwright'));
}

// installed chromium-headless-shell revision for this package? Supports nested playwright-core.
function revisionInstalled(dir, o) {
  for (const c of [dir, path.join(dir, 'node_modules', 'playwright-core'), path.join(dir, '..', 'playwright-core')]) {
    let j;
    try { j = JSON.parse(fs.readFileSync(path.join(c, 'browsers.json'), 'utf8')); } catch { continue; }
    const rev = j.browsers?.find((b) => b.name === 'chromium-headless-shell')?.revision;
    if (!rev) return 'no chromium-headless-shell revision in browsers.json';
    return fs.existsSync(path.join(browsersDir(o), `chromium_headless_shell-${rev}`, 'INSTALLATION_COMPLETE')) ? null : `chromium_headless_shell-${rev} not installed`;
  }
  return 'browsers.json not found';
}

function candidates(o, projectDir, tried) {
  if (o.playwright) return [{ dir: path.resolve(o.playwright), source: 'flag' }]; // explicit flag: no fallback
  const sr = o.searchRoots; // internal: self-test points every search root at empty folders
  const first = [];
  if (!sr && process.env.UI_MASTER_PLAYWRIGHT) first.push({ dir: path.resolve(process.env.UI_MASTER_PLAYWRIGHT), source: 'env' });
  const auto = [];
  const proj = sr ? sr.project : projectDir;
  if (proj) for (const n of ['playwright', 'playwright-core']) {
    try { auto.push({ dir: path.dirname(createRequireFrom(proj).resolve(n + '/package.json')), source: 'project' }); } catch { /* not there */ }
  }
  const globals = sr ? sr.globals : [path.join(path.dirname(process.execPath), 'node_modules'),
    ...(process.env.APPDATA ? [path.join(process.env.APPDATA, 'npm', 'node_modules')] : []),
    ...(process.platform === 'win32' ? [] : [path.join(path.dirname(path.dirname(process.execPath)), 'lib', 'node_modules')])];
  for (const g of globals) for (const n of ['playwright', 'playwright-core']) auto.push({ dir: path.join(g, n), source: 'global' });
  const npx = sr ? sr.npx : process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'npm-cache', '_npx');
  try {
    if (npx) for (const e of fs.readdirSync(npx)) auto.push({ dir: path.join(npx, e, 'node_modules', 'playwright'), source: 'npx-cache' });
  } catch { /* no cache */ }
  const seen = new Set(first.map((c) => c.dir));
  const keep = [];
  for (const c of auto) {
    let real;
    try { real = fs.realpathSync(c.dir); } catch { continue; }
    if (seen.has(real)) continue;
    seen.add(real);
    c.version = readVersion(real);
    if (!c.version) continue;
    const why = revisionInstalled(real, o);
    if (why) { tried.push({ path: c.dir, version: c.version, why }); continue; }
    c.dir = real;
    keep.push(c);
  }
  return [...first, ...keep.sort(cmpVer)];
}
const createRequireFrom = (dir) => createRequire(path.join(dir, 'noop.js'));

// Returns {browser, pw:{version,path}} or {error:{reason,detail,tried}}
export async function acquireBrowser(o, projectDir) {
  const tried = [];
  for (const c of candidates(o, projectDir, tried)) {
    try {
      const mod = req(c.dir);
      if (!mod.chromium) throw new Error('package has no chromium export');
      const browser = await mod.chromium.launch({ headless: true });
      return { browser, pw: { version: c.version || readVersion(c.dir), path: c.dir } };
    } catch (e) { tried.push({ path: c.dir, version: c.version || null, why: firstLine(e) }); }
  }
  return { error: { reason: 'playwright-unavailable', tried, detail: 'no usable Playwright and Chromium; pass --playwright <dir> or set UI_MASTER_PLAYWRIGHT' } };
}

// ---- pass helpers ----
async function settle(page, ms) {
  await page.evaluate(async () => {
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let y = 0, i = 0; y < document.documentElement.scrollHeight && i < 60; y += innerHeight, i++) { scrollTo(0, y); await pause(80); }
    scrollTo(0, document.documentElement.scrollHeight);
    await pause(80);
    scrollTo(0, 0);
  });
  await page.waitForTimeout(ms);
}

async function runPass(browser, mode, o, spec, outDir, counters, state) {
  const { width, scheme, reduce } = spec;
  const context = await browser.newContext({ proxy: proxyFor(mode), viewport: { width, height: HEIGHT }, colorScheme: scheme, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  try {
    await installRoute(context, mode, counters);
    const page = await context.newPage();
    const info = { width, height: HEIGHT, scheme, reducedMotion: reduce, darkClass: null, pageErrors: [], failedRequests: [], origin: mode.origin, state };
    page.on('pageerror', (e) => info.pageErrors.push(firstLine(e)));
    page.on('response', (r) => { if (r.status() >= 400) info.failedRequests.push({ url: r.url(), status: r.status() }); });
    page.on('requestfailed', (r) => { if (!r.failure()?.errorText?.includes('ABORTED')) info.failedRequests.push({ url: r.url(), status: 0 }); });
    const resp = await page.goto(mode.target, { waitUntil: 'load', timeout: 30000 });
    if (resp && resp.status() >= 400) throw new Error(`HTTP ${resp.status()} for ${mode.target}`);
    if (scheme === 'dark') {
      info.darkClass = o.darkClass || ((await page.evaluate(() => {
        for (const s of document.styleSheets) { try { for (const r of s.cssRules) if (/\.dark\b/.test(r.cssText)) return true; } catch { /* cross-origin sheet */ } }
        return false;
      })) ? 'dark' : null);
      if (info.darkClass) await page.evaluate((c) => document.documentElement.classList.add(c), info.darkClass);
    }
    await settle(page, o.settleMs ?? SETTLE_MS);
    if (o.captureHtml && !state.captured) { state.captured = true; o.captureHtml(await page.content()); }
    const pass = { width, scheme, reducedMotion: reduce, findings: [], screenshots: [] };
    for (const check of PASS_CHECKS) {
      try { pass.findings.push(...((await check(page, info)) || [])); }
      catch (e) { pass.findings.push({ id: 'check-error', tier: 'warn', value: firstLine(e) }); }
    }
    if (o.noShots) return pass;
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const n = reduce ? 1 : Math.min(MAX_SLICES, Math.max(1, Math.ceil(total / HEIGHT)));
    for (let i = 0; i < n; i++) {
      await page.evaluate((y) => scrollTo(0, y), Math.min(i * HEIGHT, Math.max(0, total - HEIGHT)));
      await page.waitForTimeout(100);
      const name = reduce ? '390-reduce-1.png' : `${width}-${scheme}-${i + 1}.png`;
      await page.screenshot({ path: path.join(outDir, name), fullPage: false });
      pass.screenshots.push(name);
    }
    return pass;
  } finally { await context.close(); }
}

function parseList(s, kind) {
  const items = String(s).split(',').map((x) => x.trim()).filter(Boolean);
  if (!items.length) return null;
  if (kind === 'widths') return items.every((x) => /^\d{3,4}$/.test(x) && +x >= 200 && +x <= 4000) ? items.map(Number) : null;
  return items.every((x) => x === 'light' || x === 'dark') ? [...new Set(items)] : null;
}

// Main entry. Always resolves to a render section; never throws.
export async function renderSweep(o) {
  const unavailable = (reason, extra = {}) => ({ status: 'unavailable', reason, ...extra });
  const widths = parseList(o.widths ?? '390,768,1024,1440', 'widths');
  const schemes = parseList(o.schemes ?? 'light,dark', 'schemes');
  if (!widths) return unavailable('bad-arguments', { detail: '--widths needs integers 200-4000, comma separated' });
  if (!schemes) return unavailable('bad-arguments', { detail: '--schemes needs light and/or dark' });
  if (o.darkClass && !/^[\w-]+$/.test(o.darkClass)) return unavailable('bad-arguments', { detail: '--dark-class must be a plain class name' });

  const warnings = [];
  let mode, projectStart;
  if (o.root) {
    const abs = path.resolve(o.root);
    let st;
    try { st = fs.statSync(abs); } catch { return unavailable('root-missing', { detail: o.root }); }
    const dir = st.isDirectory() ? abs : path.dirname(abs); // "--root out/page.html": file form picks the entry
    const entry = st.isDirectory() ? '' : path.basename(abs);
    mode = { root: dir, origin: ORIGIN, target: ORIGIN + '/' + encodeURI(entry) };
    projectStart = dir;
  } else {
    let u;
    try { u = new URL(o.url); } catch { return unavailable('remote-url-refused', { detail: 'unparseable url' }); }
    mode = { root: null, origin: u.origin, file: u.protocol === 'file:', target: o.url };
    projectStart = o.paths?.[0] || process.cwd();
    if (u.protocol === 'file:') warnings.push({ id: 'file-url-limits', tier: 'warn', note: 'file:// breaks ES modules, fetch and some fonts; prefer --root' });
  }
  const projectDir = findProjectRoot(projectStart);
  const outDir = path.resolve(o.out || path.join(projectDir, '.ui-master', 'check'));
  if (!outside(path.relative(SKILL_DIR, outDir))) return unavailable('out-refused', { detail: 'output folder is inside the skill folder' });
  try { fs.mkdirSync(outDir, { recursive: true }); } catch (e) { return unavailable('out-unwritable', { detail: firstLine(e) }); }

  const got = o.sharedBrowser || await acquireBrowser(o, projectDir);
  if (got.error) return unavailable(got.error.reason, { detail: got.error.detail, tried: got.error.tried });
  const counters = { blocked: new Set() };
  const render = { status: 'ok', playwright: got.pw.version, playwright_path: got.pw.path, blocked_requests: 0, out: outDir, passes: [], warnings };
  try {
    const specs = [...widths.flatMap((width) => schemes.map((scheme) => ({ width, scheme, reduce: false }))), ...(o.noReduce ? [] : [{ width: 390, scheme: schemes[0], reduce: true }])];
    const state = { light: {}, errSeen: new Set(), darkFired: false, captured: false };
    for (const spec of specs) render.passes.push(await runPass(got.browser, mode, o, spec, outDir, counters, state));
  } catch (e) {
    return { ...unavailable('page-load-failed', { detail: firstLine(e), playwright: got.pw.version, playwright_path: got.pw.path }), blocked_requests: counters.blocked.size };
  } finally { if (!o.sharedBrowser) await got.browser.close().catch(() => {}); }
  render.blocked_requests = counters.blocked.size;
  return render;
}

// Self-test helper: load pathnames of a --root folder through the real route handler.
export async function probeRoot(o, root, pathnames) {
  const got = await acquireBrowser(o, root);
  if (got.error) return { error: got.error };
  try {
    const context = await got.browser.newContext();
    await installRoute(context, { root, origin: ORIGIN }, { blocked: new Set() });
    const page = await context.newPage();
    const out = [];
    for (const p of pathnames) {
      const r = await page.goto(ORIGIN + p, { waitUntil: 'load', timeout: 15000 });
      out.push({ path: p, status: r.status(), dom: await page.content() });
    }
    return { results: out };
  } finally { await got.browser.close().catch(() => {}); }
}
