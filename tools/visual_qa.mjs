/**
 * Safe Space - Real Headless Browser Mobile Viewport Visual Regression QA (v4.5.0)
 * Zero npm dependencies: serves workspace locally, drives Chrome/Edge via CDP over Node 22 built-in WebSocket,
 * verifies ZERO local 404/runtime errors and ZERO horizontal overflow across 390x844 (iPhone) & 360x800 (Android)
 * in both zh-TW & en, light & dark modes, across ALL 14 rooms, landing.html, and privacy.html.
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const root = process.cwd();
const outDir = process.env.QA_OUT_DIR || path.join(root, '.qa-screenshots');
const saveShots = process.argv.includes('--save-screenshots');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function startStaticServer() {
  const missingLocalPaths = [];
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = cleanPath === '/' ? 'index.html' : cleanPath.replace(/^\/+/, '');
      const full = path.join(root, rel);
      if (!full.startsWith(root) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        if (rel !== 'favicon.ico') missingLocalPaths.push(rel);
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port, missingLocalPaths });
    });
  });
}

async function waitForDebuggerUrl(port, timeoutMs = 25000, getDiag = () => '') {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (r.ok) {
        const list = await r.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
        if (Array.isArray(list) && list.length === 0) {
          try {
            const cr = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
            if (cr.ok) {
              const created = await cr.json();
              if (created && created.webSocketDebuggerUrl) return created.webSocketDebuggerUrl;
            }
          } catch (e) {}
        }
      }
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 180));
  }
  const extra = getDiag();
  throw new Error(`Timed out waiting for headless browser CDP (${browserBin})${extra ? `\n${extra}` : ''}`);
}

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.seq = 0;
    this.pending = new Map();
    this.errors = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || 'CDP error'));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params?.exceptionDetails;
        this.errors.push(`RuntimeException: ${d?.text || ''} ${d?.exception?.description || ''}`);
      } else if (msg.method === 'Log.entryAdded' && msg.params?.entry?.level === 'error') {
        const txt = String(msg.params.entry.text || '');
        const url = String(msg.params.entry.url || '');
        const isExternal = /(?:fonts\.googleapis|fonts\.gstatic|cataas\.com|wikimedia\.org|random\.dog|dog\.ceo|bunnies\.io|random-d\.uk|capy\.lol|randomfox\.ca)/i.test(txt + ' ' + url);
        if (!isExternal && !/ERR_INTERNET_DISCONNECTED|favicon\.ico/i.test(txt + ' ' + url)) {
          this.errors.push(`ConsoleError: ${txt}${url ? ` (${url})` : ''}`);
        }
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalJS(expression) {
    const res = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    return res.result?.value;
  }
}

const browserBin = findBrowser();
if (!browserBin) {
  const msg = 'Visual QA failed: Chrome/Edge binary not found on this runner.';
  if (process.env.CI) {
    console.error(msg);
    process.exit(1);
  }
  console.log('Visual QA skipped locally: Chrome/Edge binary not installed.');
  process.exit(0);
}

const { server, port, missingLocalPaths } = await startStaticServer();
const debugPort = 9222 + Math.floor(Math.random() * 500);
const userDataDir = path.join(process.env.TEMP || process.env.TMPDIR || '/tmp', `safe-qa-${Date.now()}`);
fs.mkdirSync(userDataDir, { recursive: true });
const launchArgs = [
  '--headless=new',
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-extensions',
  '--disable-background-networking',
  '--disable-crash-reporter',
  '--disable-breakpad',
  '--mute-audio',
  '--remote-debugging-address=127.0.0.1',
  `--remote-debugging-port=${debugPort}`,
  '--remote-allow-origins=*',
  `--user-data-dir=${userDataDir}`,
  ...(process.platform === 'linux' ? ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'] : []),
  'about:blank'
];
const stderrChunks = [];
let exitInfo = '';
const proc = spawn(browserBin, launchArgs, { stdio: ['ignore', 'ignore', 'pipe'] });
proc.stderr?.on('data', (chunk) => {
  if (stderrChunks.length < 40) stderrChunks.push(String(chunk));
});
proc.on('exit', (code, sig) => {
  exitInfo = `Browser exited early (code=${code}, signal=${sig})`;
});

try {
  const wsUrl = await waitForDebuggerUrl(debugPort, 25000, () => [exitInfo, stderrChunks.join('').slice(-800)].filter(Boolean).join('\n'));
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  const cdp = new CDP(ws);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');

  const viewports = [
    { name: 'iphone390', width: 390, height: 844, lang: 'zh-TW', dark: false },
    { name: 'android360', width: 360, height: 800, lang: 'en', dark: true }
  ];
  const all14Features = [
    'dbt_cards', 'answer_book', 'tarot', 'quotes', 'questions', 'jokes', 'animals',
    'tasks', 'breathing', 'clicker', 'whiteboard', 'conveyor', 'worry_jar', 'sos'
  ];
  const summary = [];

  if (saveShots) fs.mkdirSync(outDir, { recursive: true });

  for (const vp of viewports) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: vp.width, height: vp.height, deviceScaleFactor: 2, mobile: true
    });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    await new Promise((r) => setTimeout(r, 900));

    await cdp.evalJS(`(async () => {
      localStorage.setItem('safeSpaceSkipSplash', 'true');
      localStorage.setItem('safeSpaceOfflineFontsOnly', 'true');
      localStorage.setItem('safeSpaceAnimalsSafeMode', 'true');
      localStorage.setItem('safeSpaceOnboardingV2', JSON.stringify({home:1,dbt_cards:1,answer_book:1,tarot:1,quotes:1,questions:1,jokes:1,animals:1,tasks:1,breathing:1,clicker:1,whiteboard:1,conveyor:1,worry_jar:1,sos:1}));
      document.body.classList.toggle('dark-mode', ${vp.dark ? 'true' : 'false'});
      if (window.dismissSplashImmediately) window.dismissSplashImmediately();
      if (window.SafeI18n) await window.SafeI18n.loadLocale('${vp.lang}');
      return true;
    })()`);
    await new Promise((r) => setTimeout(r, 350));

    const homeMetrics = await cdp.evalJS(`(() => {
      const searchPx = parseFloat(getComputedStyle(document.getElementById('search-input')).fontSize);
      return {
        vw: window.innerWidth,
        sw: document.documentElement.scrollWidth,
        hasTriage: Boolean(document.querySelector('#sp-quick-triage')),
        triageCount: document.querySelectorAll('#sp-quick-triage .sp-triage-chip').length,
        cardCount: document.querySelectorAll('.feature-card').length,
        hasExploreCue: Boolean(document.getElementById('home-scroll-explore')),
        searchPx
      };
    })()`);
    if (homeMetrics.sw > homeMetrics.vw + 2) {
      throw new Error(`Horizontal overflow on ${vp.name} Home (${vp.lang}): scrollWidth=${homeMetrics.sw} > vw=${homeMetrics.vw}`);
    }
    if (!homeMetrics.hasTriage || homeMetrics.triageCount !== 4 || homeMetrics.cardCount !== 14 || homeMetrics.hasExploreCue) {
      throw new Error(`Home structure check failed on ${vp.name}: ${JSON.stringify(homeMetrics)}`);
    }
    if (homeMetrics.searchPx < 15.9) {
      throw new Error(`iOS zoom risk on ${vp.name}: #search-input fontSize=${homeMetrics.searchPx}px < 16px`);
    }
    // Verify Option A collapsible Home Dock Bar (collapse -> 0 overflow + active filter safety strip -> expand)
    await cdp.evalJS(`(() => {
      document.querySelector('.mood-card')?.click();
      document.getElementById('home-deck-toggle-btn')?.click();
    })()`);
    await new Promise((r) => setTimeout(r, 150));
    const dockCollapsed = await cdp.evalJS(`(() => ({
      vw: window.innerWidth,
      sw: document.documentElement.scrollWidth,
      deckHidden: document.getElementById('home-collapsible-deck')?.classList.contains('is-collapsed'),
      stripVisible: !document.getElementById('hd-filter-strip')?.hidden,
      tbTop: Math.round(document.getElementById('toolbox')?.getBoundingClientRect().top || 999)
    }))()`);
    if (dockCollapsed.sw > dockCollapsed.vw + 2 || !dockCollapsed.deckHidden || !dockCollapsed.stripVisible || dockCollapsed.tbTop > 420) {
      throw new Error(`Home collapsible dock check failed on ${vp.name}: ${JSON.stringify(dockCollapsed)}`);
    }
    await cdp.evalJS(`(() => {
      document.getElementById('hd-clear-filters-btn')?.click();
      document.getElementById('home-deck-toggle-btn')?.click();
    })()`);
    await new Promise((r) => setTimeout(r, 120));

    // Verify Mobile Search (hidden room still searchable with badge + instant results visible above keyboard + clear button)
    const searchProbe = vp.lang === 'en' ? 'tarot' : '卡';
    await cdp.evalJS(`(() => {
      localStorage.setItem('safeSpaceHiddenRoomsV1', JSON.stringify(['tarot', 'dbt_cards']));
      const inp = document.getElementById('search-input');
      inp.value = ${JSON.stringify(searchProbe)};
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await new Promise((r) => setTimeout(r, 180));
    const searchCheck = await cdp.evalJS(`(() => {
      const box = document.getElementById('search-instant-results');
      const br = box ? box.getBoundingClientRect() : null;
      return {
        vw: window.innerWidth,
        sw: document.documentElement.scrollWidth,
        instantVisible: Boolean(box && !box.hidden),
        instantCount: document.querySelectorAll('#search-instant-results .sir-item').length,
        hasHiddenBadge: Boolean(document.querySelector('#search-instant-results .sir-hidden-pill')),
        aboveFold: Boolean(br && br.top >= 0 && br.top < window.innerHeight * 0.55),
        clearVisible: !document.getElementById('search-clear-btn')?.hidden,
        cardCount: document.querySelectorAll('.feature-card').length
      };
    })()`);
    if (searchCheck.sw > searchCheck.vw + 2 || !searchCheck.instantVisible || searchCheck.instantCount < 1 || !searchCheck.hasHiddenBadge || !searchCheck.aboveFold || !searchCheck.clearVisible || searchCheck.cardCount < 1) {
      throw new Error(`Mobile search check failed on ${vp.name} (${searchProbe}): ${JSON.stringify(searchCheck)}`);
    }
    await cdp.evalJS(`(() => {
      localStorage.removeItem('safeSpaceHiddenRoomsV1');
      document.getElementById('search-clear-btn')?.click();
    })()`);
    await new Promise((r) => setTimeout(r, 100));
    if (saveShots) {
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(outDir, `qa_${vp.name}_${vp.lang}_home.png`), Buffer.from(shot.data, 'base64'));
    }

    // Check Insights Modal (with Weekly Gentle Letter!)
    await cdp.evalJS(`(() => { window.SafeSanctuary.openDashboard('insights'); })()`);
    await new Promise((r) => setTimeout(r, 200));
    const hasLetter = await cdp.evalJS(`Boolean(document.querySelector('.sh-letter-card'))`);
    if (!hasLetter) throw new Error(`Weekly Gentle Letter missing on ${vp.name}`);
    await cdp.evalJS(`document.getElementById('safe-sanctuary-modal')?.remove()`);

    // Open ALL 14 rooms and verify zero overflow & zero clipping
    for (const fid of all14Features) {
      await cdp.evalJS(`(async () => {
        const feat = featuresDB.find(f => f.id === '${fid}');
        openFeature(feat);
        await ensureFeatureLoaded('${fid}');
        return true;
      })()`);
      await new Promise((r) => setTimeout(r, 360));
      const fm = await cdp.evalJS(`(() => {
        const title = document.getElementById('feature-title-display');
        const tr = title ? title.getBoundingClientRect() : null;
        return {
          vw: window.innerWidth,
          sw: document.documentElement.scrollWidth,
          titleVisible: Boolean(tr && tr.top >= 0 && tr.bottom <= window.innerHeight && tr.height > 8),
          childLen: (document.getElementById('feature-content-area')?.innerHTML || '').length
        };
      })()`);
      if (fm.sw > fm.vw + 2) throw new Error(`Overflow in ${fid} on ${vp.name} (dark=${vp.dark}): ${fm.sw} > ${fm.vw}`);
      if (!fm.titleVisible || fm.childLen < 120) throw new Error(`Render failure in ${fid} on ${vp.name}: ${JSON.stringify(fm)}`);
      await cdp.evalJS(`closeFeatureModal()`);
      await new Promise((r) => setTimeout(r, 100));
    }
    summary.push(`${vp.name}(${vp.lang},${vp.dark ? 'dark' : 'light'}): Home+Insights+14/14 rooms 0 overflow`);
  }

  // Verify Tablet Portrait (768x1024) responsive columns + Phone Landscape (844x390) Splash & scrollable rooms
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 768, height: 1024, deviceScaleFactor: 2, mobile: true });
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
  await new Promise((r) => setTimeout(r, 650));
  await cdp.evalJS(`(async () => {
    document.body.classList.remove('dark-mode');
    if (window.dismissSplashImmediately) window.dismissSplashImmediately();
    if (window.SafeI18n) await window.SafeI18n.loadLocale('zh-TW');
    window.scrollTo(0, 0);
  })()`);
  await new Promise((r) => setTimeout(r, 220));
  const tabletCheck = await cdp.evalJS(`(() => {
    const tb = document.getElementById('toolbox');
    const mg = document.getElementById('mood-grid-container');
    return {
      vw: window.innerWidth,
      sw: document.documentElement.scrollWidth,
      tbWidth: tb ? Math.round(tb.getBoundingClientRect().width) : 0,
      cardCols: tb ? getComputedStyle(tb).gridTemplateColumns.split(' ').length : 0,
      moodCols: mg ? getComputedStyle(mg).gridTemplateColumns.split(' ').length : 0
    };
  })()`);
  if (tabletCheck.sw > tabletCheck.vw + 2 || tabletCheck.cardCols !== 3 || tabletCheck.moodCols !== 6 || tabletCheck.tbWidth < 640) {
    throw new Error(`Tablet 768x1024 layout check failed: ${JSON.stringify(tabletCheck)}`);
  }

  // Phone Landscape (844x390): verify Splash fits without clipping & landscape rooms allow full reachability
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 2, mobile: true });
  await cdp.evalJS(`localStorage.setItem('safeSpaceSkipSplash', 'false')`);
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
  await new Promise((r) => setTimeout(r, 650));
  const landSplash = await cdp.evalJS(`(() => {
    const sc = document.querySelector('.splash-content');
    const r = sc ? sc.getBoundingClientRect() : null;
    return { vw: window.innerWidth, sw: document.documentElement.scrollWidth, ok: Boolean(r && r.height > 100 && r.bottom <= window.innerHeight + 6) };
  })()`);
  if (!landSplash.ok || landSplash.sw > landSplash.vw + 2) {
    throw new Error(`Phone Landscape 844x390 Splash check failed: ${JSON.stringify(landSplash)}`);
  }
  await cdp.evalJS(`(() => { localStorage.setItem('safeSpaceSkipSplash', 'true'); if (window.dismissSplashImmediately) window.dismissSplashImmediately(); })()`);
  await new Promise((r) => setTimeout(r, 200));
  for (const fid of ['jokes', 'worry_jar', 'answer_book']) {
    await cdp.evalJS(`(async () => { openFeature(featuresDB.find(f => f.id === '${fid}')); await ensureFeatureLoaded('${fid}'); })()`);
    await new Promise((r) => setTimeout(r, 250));
    const lm = await cdp.evalJS(`(() => {
      const area = document.getElementById('feature-content-area');
      const oy = area ? getComputedStyle(area).overflowY : '';
      return { vw: window.innerWidth, sw: document.documentElement.scrollWidth, scrollable: oy === 'auto' || oy === 'scroll' || oy === 'visible' };
    })()`);
    if (lm.sw > lm.vw + 2 || !lm.scrollable) {
      throw new Error(`Phone Landscape 844x390 room ${fid} failed: ${JSON.stringify(lm)}`);
    }
    await cdp.evalJS(`closeFeatureModal()`);
    await new Promise((r) => setTimeout(r, 80));
  }
  summary.push('Tablet768(3-col/6-mood) + PhoneLand844(Splash+ScrollableRooms): PASS');

  // Verify Font Scale 122% accessibility mode in both zh-TW and en across Home + core features
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 2, mobile: true });
  for (const scaleLang of ['zh-TW', 'en']) {
    await cdp.evalJS(`(async () => {
      document.body.classList.remove('dark-mode');
      document.documentElement.style.fontSize = '122%';
      if (window.SafeI18n) await window.SafeI18n.loadLocale('${scaleLang}');
      return true;
    })()`);
    await new Promise((r) => setTimeout(r, 180));
    const fsMetrics = await cdp.evalJS(`({ vw: window.innerWidth, sw: document.documentElement.scrollWidth })`);
    if (fsMetrics.sw > fsMetrics.vw + 2) throw new Error(`Font Scale 122% (${scaleLang}) overflow at 360px Home: ${fsMetrics.sw} > ${fsMetrics.vw}`);
    for (const fid of ['breathing', 'clicker', 'animals']) {
      await cdp.evalJS(`(async () => { openFeature(featuresDB.find(f => f.id === '${fid}')); await ensureFeatureLoaded('${fid}'); })()`);
      await new Promise((r) => setTimeout(r, 260));
      const fm122 = await cdp.evalJS(`({ vw: window.innerWidth, sw: document.documentElement.scrollWidth })`);
      if (fm122.sw > fm122.vw + 2) throw new Error(`Font Scale 122% (${scaleLang}) overflow in ${fid} at 360px: ${fm122.sw} > ${fm122.vw}`);
      await cdp.evalJS(`closeFeatureModal()`);
      await new Promise((r) => setTimeout(r, 90));
    }
  }
  await cdp.evalJS(`(() => { document.documentElement.style.fontSize = ''; })()`);

  // Verify Tarot shuffle -> fan-out 78-card ritual completes without getting bricked
  await cdp.evalJS(`(async () => {
    openFeature(featuresDB.find(f => f.id === 'tarot'));
    await ensureFeatureLoaded('tarot');
    return true;
  })()`);
  await new Promise((r) => setTimeout(r, 350));
  await cdp.evalJS(`document.querySelector('[data-theme-key]')?.click()`);
  await new Promise((r) => setTimeout(r, 200));
  await cdp.evalJS(`document.querySelector('[data-spread-key]')?.click()`);
  await new Promise((r) => setTimeout(r, 250));
  await cdp.evalJS(`document.querySelector('#btn-action')?.click()`);
  await new Promise((r) => setTimeout(r, 2100));
  const tarotCheck = await cdp.evalJS(`({
    cards: document.querySelectorAll('#card-table .tarot-card').length,
    sliderVisible: Boolean(document.querySelector('#mobile-selection-control') && !document.querySelector('#mobile-selection-control').classList.contains('hidden'))
  })`);
  if (tarotCheck.cards !== 78 || !tarotCheck.sliderVisible) {
    throw new Error(`Tarot shuffle-to-fanOut regression: ${JSON.stringify(tarotCheck)}`);
  }
  await cdp.evalJS(`closeFeatureModal()`);
  await new Promise((r) => setTimeout(r, 120));

  // Verify landing.html (zh-TW, en, dark) & privacy.html (light, dark) at 360px
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/landing.html` });
  await new Promise((r) => setTimeout(r, 400));
  const lpMetrics = await cdp.evalJS(`({ vw: window.innerWidth, sw: document.documentElement.scrollWidth, h1: (document.querySelector('h1')?.textContent || '').trim().length })`);
  if (lpMetrics.sw > lpMetrics.vw + 2 || lpMetrics.h1 < 6) throw new Error(`landing.html check failed at 360px: ${JSON.stringify(lpMetrics)}`);
  await cdp.evalJS(`document.getElementById('lp-lang-btn')?.click()`);
  await new Promise((r) => setTimeout(r, 120));
  const lpEn = await cdp.evalJS(`({ vw: window.innerWidth, sw: document.documentElement.scrollWidth, lang: document.documentElement.lang })`);
  if (lpEn.sw > lpEn.vw + 2 || lpEn.lang !== 'en') throw new Error(`landing.html EN check failed: ${JSON.stringify(lpEn)}`);
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  await new Promise((r) => setTimeout(r, 120));
  const lpDark = await cdp.evalJS(`({ vw: window.innerWidth, sw: document.documentElement.scrollWidth })`);
  if (lpDark.sw > lpDark.vw + 2) throw new Error(`landing.html dark check failed: ${JSON.stringify(lpDark)}`);

  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/privacy.html` });
  await new Promise((r) => setTimeout(r, 350));
  const pvDark = await cdp.evalJS(`({ vw: window.innerWidth, sw: document.documentElement.scrollWidth, h1: (document.querySelector('h1')?.textContent || '').trim().length })`);
  if (pvDark.sw > pvDark.vw + 2 || pvDark.h1 < 4) throw new Error(`privacy.html dark check failed at 360px: ${JSON.stringify(pvDark)}`);
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await new Promise((r) => setTimeout(r, 180));
  const pvLight = await cdp.evalJS(`({ vw: window.innerWidth, sw: document.documentElement.scrollWidth, h1: (document.querySelector('h1')?.textContent || '').trim().length })`);
  if (pvLight.sw > pvLight.vw + 2 || pvLight.h1 < 4) throw new Error(`privacy.html light check failed at 360px: ${JSON.stringify(pvLight)}`);
  summary.push('FontScale122%(zh/en) + Tarot78Shuffle + landing.html(zh/en/dark) + privacy.html(light/dark 360px): PASS');

  if (missingLocalPaths.length > 0) {
    throw new Error(`Local 404 resources detected during QA: ${[...new Set(missingLocalPaths)].join(', ')}`);
  }
  if (cdp.errors.length > 0) {
    throw new Error(`Browser runtime errors detected:\n${cdp.errors.join('\n')}`);
  }
  console.log(`Real Mobile Viewport Visual QA: PASS (${summary.join(' | ')})`);
  ws.close();
} finally {
  proc.kill();
  server.close();
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (e) {}
}
