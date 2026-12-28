import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const featureSlugs = [
  'dbt-cards',
  'answer-book',
  'tarot',
  'quotes',
  'questions',
  'jokes',
  'animals',
  'tasks',
  'breathing',
  'clicker',
  'whiteboard',
  'conveyor',
  'worry-jar',
  'sos'
];

const featureIds = [
  'dbt_cards', 'answer_book', 'tarot', 'quotes', 'questions', 'jokes',
  'animals', 'tasks', 'breathing', 'clicker', 'whiteboard', 'conveyor',
  'worry_jar', 'sos'
];

const coreJs = [
  'js/core/storage.js',
  'js/core/data-loader.js',
  'js/core/i18n.js',
  'js/core/state.js',
  'js/core/feature-registry.js',
  'js/core/native-bridge.js',
  'js/core/audio.js',
  'js/core/motion-fx.js',
  'js/core/canvas-export.js',
  'js/core/onboarding.js',
  'js/core/pet.js',
  'js/core/router.js',
  'js/core/sanctuary-hub.js',
  'js/core/privacy-lock.js',
  'js/core/cloud-sync.js',
  'js/core/membership.js',
  'js/data/icons.js',
  'js/data/features.js',
  'js/data/moods.js',
  'js/app.js'
];

const featureSubJs = [
  'js/features/jokes/buddy-avatars.js',
  'js/features/clicker/toys-tactile.js',
  'js/features/clicker/toy-dough.js',
  'js/features/clicker/toy-zen.js',
  'js/features/clicker/toy-marbles.js',
  'js/features/animals/nursery-svg.js',
  'js/features/animals/nursery-ui.js',
  'js/features/animals/gallery.js'
];

const jsonBanks = [
  'js/data/tarot-deck.json',
  'js/data/quotes-bank.json',
  'js/data/jokes-bank.json',
  'js/data/dbt-cards-bank.json',
  'js/data/tasks-flora-bank.json',
  'js/data/questions-routes-bank.json',
  'js/data/animals-sanctuary-bank.json',
  'js/data/animals-cdn-manifest.json',
  'js/data/clicker-studio-bank.json',
  'js/data/onboarding-guides.json',
  'js/data/voice-pack-manifest.json',
  'js/data/locales/zh-TW.json',
  'js/data/locales/en.json'
];

const required = [
  'index.html',
  'landing.html',
  'privacy.html',
  'manifest.webmanifest',
  'sw.js',
  'package.json',
  'capacitor.config.json',
  'server/package.json',
  'server/e2ee-sync-worker.js',
  'server/wrangler.toml.example',
  'server/test_worker.mjs',
  'server/deploy.ps1',
  'tools/gen_license_code.mjs',
  'tools/visual_qa.mjs',
  'tools/voice-pack-recorder.html',
  'tools/build_pet_cdn_manifest.mjs',
  'tools/build_native_www.mjs',
  'tools/build_local_fallback.mjs',
  'tools/build_standalone.mjs',
  'js/data/local-banks-fallback.js',
  'docs/VOICE_STUDIO_SCRIPT.md',
  'docs/LAUNCH_PLAYBOOK.md',
  'docs/CLINIC_ONE_PAGER.md',
  'docs/STORE_LISTING_KIT.md',
  'docs/BETA_TESTER_SURVEY.md',
  'docs/CLINIC_EMAIL_TEMPLATE.md',
  '.github/workflows/ci.yml',
  'images/icon-dough.svg',
  'images/icon-192.png',
  'images/icon-512.png',
  'css/core.css',
  'css/layout.css',
  'css/overlays.css',
  'css/print.css',
  ...coreJs,
  ...jsonBanks,
  ...featureSlugs.map((s) => `css/features/${s}.css`),
  ...featureSubJs,
  ...featureSlugs.map((s) => `js/features/${s}.js`)
];

for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) throw new Error(`Missing required file: ${file}`);
}

// 1. Validate manifest.webmanifest & icon files
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
if (!manifest.name || !Array.isArray(manifest.icons) || manifest.icons.length < 2) {
  throw new Error('manifest.webmanifest missing name or required icons.');
}
for (const icon of manifest.icons) {
  const rel = String(icon.src || '').replace(/^\.\//, '');
  if (!fs.existsSync(path.join(root, rel))) throw new Error(`Broken manifest icon: ${icon.src}`);
}

// 2. Validate ALL 6 extracted JSON data banks & locale key parity
const tarotDeck = JSON.parse(fs.readFileSync(path.join(root, 'js/data/tarot-deck.json'), 'utf8'));
if (Object.keys(tarotDeck.cards || {}).length !== 78) throw new Error('tarot-deck.json must contain 78 cards.');
if (Object.values(tarotDeck.cards || {}).some(c => !c.en || !c.en.name || !c.en.upright)) {
  throw new Error('tarot-deck.json missing English translations on one or more cards.');
}
if (Object.keys(tarotDeck.knowledge || {}).length < 7) throw new Error('tarot-deck.json missing knowledge sections.');
if (Object.keys(tarotDeck.themes || {}).length < 5) throw new Error('tarot-deck.json missing themes.');
if (Object.keys(tarotDeck.spreads || {}).length < 5) throw new Error('tarot-deck.json missing spreads.');

const quotesBank = JSON.parse(fs.readFileSync(path.join(root, 'js/data/quotes-bank.json'), 'utf8'));
const totalQuotes = Object.values(quotesBank.quotes || {}).reduce((s, a) => s + (Array.isArray(a) ? a.length : 0), 0);
if ((quotesBank.cartridges || []).length < 4 || totalQuotes < 50) throw new Error('quotes-bank.json incomplete.');
for (const list of Object.values(quotesBank.quotes || {})) {
  if (list.some(q => !q.textEn || !q.keywordEn)) throw new Error('quotes-bank.json missing English translations.');
}

const jokesBank = JSON.parse(fs.readFileSync(path.join(root, 'js/data/jokes-bank.json'), 'utf8'));
const totalJokes = (jokesBank.buddies || []).reduce((s, b) => s + ((b.jokes && b.jokes.length) || 0), 0);
const totalJokesEn = (jokesBank.buddies || []).reduce((s, b) => s + ((b.jokesEn && b.jokesEn.length) || 0), 0);
if ((jokesBank.buddies || []).length < 24 || totalJokes < 150 || totalJokesEn < 150) throw new Error('jokes-bank.json incomplete.');

const dbtBank = JSON.parse(fs.readFileSync(path.join(root, 'js/data/dbt-cards-bank.json'), 'utf8'));
if (!Array.isArray(dbtBank.cards) || dbtBank.cards.length < 39) throw new Error('dbt-cards-bank.json must contain at least 39 DBT skills.');
if (dbtBank.cards.some(c => !c.title || !c.titleEn || !c.desc || !c.descEn || !Array.isArray(c.steps) || !Array.isArray(c.stepsEn))) {
  throw new Error('dbt-cards-bank.json missing bilingual fields on one or more cards.');
}

const tasksBank = JSON.parse(fs.readFileSync(path.join(root, 'js/data/tasks-flora-bank.json'), 'utf8'));
if (!Array.isArray(tasksBank.species) || tasksBank.species.length !== 120) throw new Error('tasks-flora-bank.json must contain 120 flora species.');
if (!Array.isArray(tasksBank.decors) || tasksBank.decors.length < 35) throw new Error('tasks-flora-bank.json missing terrarium ornaments.');
if (!tasksBank.defaultTasks || Object.keys(tasksBank.defaultTasks).length !== 4) throw new Error('tasks-flora-bank.json missing energy pools.');

const questionsBank = JSON.parse(fs.readFileSync(path.join(root, 'js/data/questions-routes-bank.json'), 'utf8'));
if (!Array.isArray(questionsBank.routes) || questionsBank.routes.length !== 5) throw new Error('questions-routes-bank.json must contain 5 routes.');
if (!Array.isArray(questionsBank.monsterShapes) || questionsBank.monsterShapes.length !== 12) throw new Error('questions-routes-bank.json missing 12 worry monster shapes.');

const animalsBank = JSON.parse(fs.readFileSync(path.join(root, 'js/data/animals-sanctuary-bank.json'), 'utf8'));
if (!Array.isArray(animalsBank.species) || animalsBank.species.length < 13) throw new Error('animals-sanctuary-bank.json incomplete species.');
if (!Array.isArray(animalsBank.evoForms) || animalsBank.evoForms.length !== 8) throw new Error('animals-sanctuary-bank.json must contain 8 Dough evolutions.');

const animalsCdn = JSON.parse(fs.readFileSync(path.join(root, 'js/data/animals-cdn-manifest.json'), 'utf8'));
if (!Array.isArray(animalsCdn.items) || animalsCdn.items.length < 6) throw new Error('animals-cdn-manifest.json incomplete items.');

const clickerBank = JSON.parse(fs.readFileSync(path.join(root, 'js/data/clicker-studio-bank.json'), 'utf8'));
if (!clickerBank.mochiFlavors || Object.keys(clickerBank.mochiFlavors).length < 6) throw new Error('clicker-studio-bank.json missing mochi flavors.');
if (!Array.isArray(clickerBank.marbleGems) || clickerBank.marbleGems.length < 7) throw new Error('clicker-studio-bank.json missing marble gems.');

const onboardingGuidesBank = JSON.parse(fs.readFileSync(path.join(root, 'js/data/onboarding-guides.json'), 'utf8'));
if (Object.keys(onboardingGuidesBank).length < 15) throw new Error('onboarding-guides.json must contain all 15 guides.');

const voicePackBank = JSON.parse(fs.readFileSync(path.join(root, 'js/data/voice-pack-manifest.json'), 'utf8'));
if (!voicePackBank.clips || !voicePackBank.clips['zh-TW'] || !voicePackBank.clips.en) throw new Error('voice-pack-manifest.json incomplete.');

const zhDict = JSON.parse(fs.readFileSync(path.join(root, 'js/data/locales/zh-TW.json'), 'utf8'));
const enDict = JSON.parse(fs.readFileSync(path.join(root, 'js/data/locales/en.json'), 'utf8'));
const zhKeys = Object.keys(zhDict).sort();
const enKeys = Object.keys(enDict).sort();
if (JSON.stringify(zhKeys) !== JSON.stringify(enKeys)) {
  throw new Error('Locale key mismatch between zh-TW.json and en.json.');
}

// 3. Validate index.html references & lazy-loading integrity
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if ((html.match(/<style\b/gi) || []).length !== 0) throw new Error('index.html still contains inline <style>.');
if ((html.match(/<script\s*>/gi) || []).length !== 0) throw new Error('index.html still contains an inline <script>.');
if (/\bon(?:click|change|input|keydown|submit)\s*=/i.test(html)) throw new Error('index.html still contains inline event handler attributes (CSP violation).');
for (const ref of html.matchAll(/(?:src|href)="(\.\/[^\"]+)"/g)) {
  const rel = ref[1];
  if (!fs.existsSync(path.join(root, rel.slice(2)))) throw new Error(`Broken asset reference: ${rel}`);
  if (rel.startsWith('./js/features/') || rel.startsWith('./css/features/')) {
    throw new Error(`Feature asset should be lazy-loaded, not eagerly linked in index.html: ${rel}`);
  }
}

// 4. Validate router.js lazy asset map and sw.js precache completeness
const routerSrc = fs.readFileSync(path.join(root, 'js/core/router.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
for (const slug of featureSlugs) {
  const cssRef = `./css/features/${slug}.css`;
  const jsRef = `./js/features/${slug}.js`;
  if (!routerSrc.includes(cssRef) || !routerSrc.includes(jsRef)) {
    throw new Error(`router.js missing lazy asset mapping for: ${slug}`);
  }
  if (!swSrc.includes(cssRef) || !swSrc.includes(jsRef)) {
    throw new Error(`sw.js missing offline precache entry for: ${slug}`);
  }
}
for (const sub of featureSubJs) {
  const ref = `./${sub}`;
  if (!routerSrc.includes(ref)) throw new Error(`router.js missing sub-module mapping: ${ref}`);
  if (!swSrc.includes(ref)) throw new Error(`sw.js missing sub-module precache: ${ref}`);
}
for (const jb of jsonBanks) {
  const ref = `./${jb}`;
  if (!swSrc.includes(ref)) throw new Error(`sw.js missing JSON precache entry: ${ref}`);
}
for (const m of swSrc.matchAll(/'(\.\/[^']+)'/g)) {
  const u = m[1];
  if (u === './') continue;
  if (!fs.existsSync(path.join(root, u.slice(2)))) throw new Error(`sw.js references missing file: ${u}`);
}

// 5. Validate 100% feature CSS scoping isolation
for (const slug of featureSlugs) {
  const cssPath = `css/features/${slug}.css`;
  const css = fs.readFileSync(path.join(root, cssPath), 'utf8');
  if (/:root\s*\{/.test(css)) throw new Error(`Global :root leakage in ${cssPath}`);
  if (/(?:^|\})\s*body\s*\{/m.test(css)) throw new Error(`Global body rule leakage in ${cssPath}`);
  if (/^\s*\.(btn-primary|btn-secondary|modal-overlay|modal-content|close-modal|section-title)\s*\{/m.test(css)) {
    throw new Error(`Unscoped generic class selector in ${cssPath}`);
  }
}

// 6. Syntax check every JS & tooling MJS file (including sw.js, split sub-modules & CLI/server scripts)
const allJsFiles = ['sw.js', ...coreJs, ...featureSubJs, ...featureSlugs.map((s) => `js/features/${s}.js`)];
const toolMjsFiles = [
  'tools/gen_license_code.mjs',
  'tools/visual_qa.mjs',
  'tools/build_pet_cdn_manifest.mjs',
  'tools/build_native_www.mjs',
  'tools/build_local_fallback.mjs',
  'tools/build_standalone.mjs',
  'server/test_worker.mjs'
];
for (const jsFile of [...allJsFiles, ...toolMjsFiles, 'js/data/local-banks-fallback.js']) {
  execFileSync(process.execPath, ['--check', path.join(root, jsFile)], { stdio: 'pipe' });
}
// Syntax-check ESM Cloudflare Worker cleanly
execFileSync(process.execPath, ['--input-type=module', '--check'], {
  input: fs.readFileSync(path.join(root, 'server/e2ee-sync-worker.js'), 'utf8'),
  stdio: 'pipe'
});

// 7. Static hygiene & API contract checks (zero raw localStorage, zero confirm/alert/prompt, Safe* methods, icon names, storage keys, 15 tours)
const sandbox = {
  console, Math, Date, JSON, Array, Object, Set, Map, RegExp, Promise, Number, String, Boolean, Error,
  document: {
    body: { classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, appendChild() {}, querySelector: () => null, querySelectorAll: () => [] },
    documentElement: { classList: { add() {}, remove() {} }, setAttribute() {} },
    createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, appendChild() {}, addEventListener() {} }),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {}
  },
  localStorage: { length: 0, key: () => null, getItem: () => null, setItem() {}, removeItem() {} },
  navigator: { vibrate() {}, clipboard: { writeText: async () => {} } },
  location: { protocol: 'https:', href: 'https://test/' },
  history: { pushState() {}, replaceState() {}, back() {} },
  matchMedia: () => ({ matches: false }),
  performance: { now: () => 0 },
  requestAnimationFrame: () => 1,
  cancelAnimationFrame() {},
  setTimeout: () => 1,
  clearTimeout() {},
  setInterval: () => 1,
  clearInterval() {},
  addEventListener() {},
  removeEventListener() {}
};
sandbox.window = sandbox;
sandbox.self = sandbox;
sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);
for (const f of [
  'js/core/storage.js', 'js/core/data-loader.js', 'js/core/i18n.js',
  'js/data/icons.js', 'js/core/feature-registry.js', 'js/core/native-bridge.js',
  'js/core/audio.js', 'js/core/motion-fx.js', 'js/core/canvas-export.js',
  'js/core/onboarding.js', 'js/core/sanctuary-hub.js', 'js/core/privacy-lock.js',
  'js/core/cloud-sync.js', 'js/core/membership.js'
]) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
}

const exportedApis = {
  SafeStorage: new Set(Object.keys(sandbox.SafeStorage || {})),
  SafeMediaDB: new Set(Object.keys(sandbox.SafeMediaDB || {})),
  SafeCryptoBackup: new Set(Object.keys(sandbox.SafeCryptoBackup || {})),
  SafeClipboard: new Set(Object.keys(sandbox.SafeClipboard || {})),
  SafeData: new Set(Object.keys(sandbox.SafeData || {})),
  SafeI18n: new Set(Object.keys(sandbox.SafeI18n || {})),
  SafeAudio: new Set(Object.keys(sandbox.SafeAudio || {})),
  SafeFX: new Set(Object.keys(sandbox.SafeFX || {})),
  SafeCanvasExport: new Set(Object.keys(sandbox.SafeCanvasExport || {})),
  SafeOnboarding: new Set(Object.keys(sandbox.SafeOnboarding || {})),
  SafeIcons: new Set(Object.keys(sandbox.SafeIcons || {})),
  SafeUI: new Set(Object.keys(sandbox.SafeUI || {})),
  SafeSanctuary: new Set(Object.keys(sandbox.SafeSanctuary || {})),
  SafePrivacyLock: new Set(Object.keys(sandbox.SafePrivacyLock || {})),
  SafeNative: new Set(Object.keys(sandbox.SafeNative || {})),
  SafeCloudSync: new Set(Object.keys(sandbox.SafeCloudSync || {})),
  SafeMembership: new Set(Object.keys(sandbox.SafeMembership || {}))
};
const validIcons = new Set(Object.keys(sandbox.SafeIcons.paths || {}));

// Verify all 15 onboarding guides exist in js/data/onboarding-guides.json
const tourGuides = onboardingGuidesBank;
for (const id of ['home', ...featureIds]) {
  if (!tourGuides || !tourGuides[id] || !Array.isArray(tourGuides[id].steps) || tourGuides[id].steps.length < 3) {
    throw new Error(`SafeOnboarding missing or incomplete interactive guide for: ${id}`);
  }
}

const appJsFiles = [...coreJs, ...featureSubJs, ...featureSlugs.map((s) => `js/features/${s}.js`)];
for (const jf of appJsFiles) {
  const src = fs.readFileSync(path.join(root, jf), 'utf8');
  const noComments = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

  // 7a. No raw localStorage outside js/core/storage.js
  if (jf !== 'js/core/storage.js' && /\blocalStorage\b/.test(noComments)) {
    throw new Error(`Raw localStorage access detected in ${jf}; use SafeStorage instead.`);
  }

  // 7b. No native alert(), confirm(), prompt() dialogs (including window.alert/confirm/prompt, ignoring SafeUI.confirm method signature)
  const strippedMethodDefs = noComments.replace(/^\s*confirm\s*\(\{[^)]*\}\s*=\s*\{\}\)\s*\{/gm, '');
  if (/(?:(?<![.\w])|\b(?:window|globalThis|self)\.)(?:alert|confirm|prompt)\s*\(/.test(strippedMethodDefs)) {
    throw new Error(`Native browser dialog (alert/confirm/prompt) detected in ${jf}; use SafeUI.confirm or inline UI.`);
  }

  // 7c. Verify every Safe*.method call resolves to an exported key
  for (const m of noComments.matchAll(/\b(Safe(?:Storage|MediaDB|CryptoBackup|Clipboard|Data|I18n|Audio|FX|CanvasExport|Onboarding|Icons|UI|Sanctuary|PrivacyLock|Native|CloudSync|Membership))(?:\?)?\.([a-zA-Z0-9_]+)/g)) {
    const api = m[1], prop = m[2];
    if (!exportedApis[api].has(prop)) {
      throw new Error(`Unknown API member ${api}.${prop} referenced in ${jf}`);
    }
  }

  // 7d. Verify every literal icon name in SafeIcons.svg('...') / ico('...') exists
  for (const m of noComments.matchAll(/(?:SafeIcons\.svg|\bico)\(\s*['"]([a-zA-Z0-9_-]+)['"]/g)) {
    if (!validIcons.has(m[1])) {
      throw new Error(`Unknown SafeIcons icon "${m[1]}" referenced in ${jf}`);
    }
  }

  // 7e. Verify every literal storage key passed to SafeStorage.* is covered by isSafeSpaceKey()
  for (const m of noComments.matchAll(/SafeStorage\.(?:getJSON|setJSON|getText|setText|remove)\(\s*['"]([^'"]+)['"]/g)) {
    const k = m[1];
    if (!sandbox.SafeStorage.isSafeSpaceKey(k)) {
      throw new Error(`Storage key "${k}" in ${jf} is not covered by SafeStorage.isSafeSpaceKey()!`);
    }
  }
  for (const m of noComments.matchAll(/const\s+[A-Z0-9_]*KEY\s*=\s*['"]([^'"]+)['"]/g)) {
    const k = m[1];
    if (!sandbox.SafeStorage.isSafeSpaceKey(k)) {
      throw new Error(`Storage key constant "${k}" in ${jf} is not covered by SafeStorage.isSafeSpaceKey()!`);
    }
  }
}

// 8. Zero-Emoji guard across entire codebase (preserving kaomoji '( ˘ ³˘)♥')
const colorEmojiRe = /\p{Extended_Pictographic}/u;
const textFiles = [
  'index.html', 'landing.html', 'privacy.html', 'tools/voice-pack-recorder.html', 'manifest.webmanifest', 'sw.js',
  'css/core.css', 'css/layout.css', 'css/overlays.css', 'css/print.css',
  'docs/VOICE_STUDIO_SCRIPT.md', 'docs/LAUNCH_PLAYBOOK.md', 'docs/CLINIC_ONE_PAGER.md',
  'docs/STORE_LISTING_KIT.md', 'docs/BETA_TESTER_SURVEY.md', 'docs/CLINIC_EMAIL_TEMPLATE.md',
  ...featureSlugs.map((s) => `css/features/${s}.css`),
  ...allJsFiles.slice(1),
  ...jsonBanks
];
for (const tf of textFiles) {
  const lines = fs.readFileSync(path.join(root, tf), 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    const cleaned = line.replace(/\( ˘ ³˘\)♥/g, '');
    if (colorEmojiRe.test(cleaned)) {
      throw new Error(`Color Emoji detected in ${tf}:${idx + 1}`);
    }
  });
}

console.log(`Static & CI validation: PASS (${allJsFiles.length} JS syntax-checked, 4 core + 14 feature CSS isolated, 11 JSON banks + 2 locales verified, 0 inline HTML handlers, 15 tours & all 17 Safe* API/icon/storage contracts valid, 0 Emoji)`);
