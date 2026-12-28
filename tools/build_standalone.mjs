#!/usr/bin/env node
/**
 * Safe Space - Single-File Offline Standalone Packager (v4.5.0)
 * Bundles index.html, all 4 core + 14 feature stylesheets, all core + feature JS,
 * all 13 JSON data banks & locales, and local images into safe-space-standalone.html
 * so mobile testers can download and open a 100% offline single-file HTML build via file:// or content://.
 */

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outPath = path.join(root, 'safe-space-standalone.html');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const VERSION = pkg.version || '4.5.0';

const featureSlugs = [
  'dbt-cards', 'answer-book', 'tarot', 'quotes', 'questions', 'jokes',
  'animals', 'tasks', 'breathing', 'clicker', 'whiteboard', 'conveyor',
  'worry-jar', 'sos'
];

const coreCss = ['css/core.css', 'css/layout.css', 'css/overlays.css', 'css/print.css'];
const featureCss = featureSlugs.map((s) => `css/features/${s}.css`);

const coreJs = [
  'js/core/storage.js',
  'js/core/data-loader.js',
  'js/core/i18n.js',
  'js/data/icons.js',
  'js/data/features.js',
  'js/data/moods.js',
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
const featureJs = [...featureSubJs, ...featureSlugs.map((s) => `js/features/${s}.js`)];

const jsonFiles = [
  './js/data/tarot-deck.json',
  './js/data/quotes-bank.json',
  './js/data/jokes-bank.json',
  './js/data/dbt-cards-bank.json',
  './js/data/tasks-flora-bank.json',
  './js/data/questions-routes-bank.json',
  './js/data/animals-sanctuary-bank.json',
  './js/data/animals-cdn-manifest.json',
  './js/data/clicker-studio-bank.json',
  './js/data/onboarding-guides.json',
  './js/data/voice-pack-manifest.json',
  './js/data/locales/zh-TW.json',
  './js/data/locales/en.json'
];

function walkFiles(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

const mimeFor = (f) => {
  const ext = path.extname(f).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.webp') return 'image/webp';
  return 'application/octet-stream';
};

const embeddedImages = {};
for (const abs of walkFiles(path.join(root, 'images'))) {
  const rel = './' + path.relative(root, abs).replace(/\\/g, '/');
  const buf = fs.readFileSync(abs);
  embeddedImages[rel] = `data:${mimeFor(abs)};base64,${buf.toString('base64')}`;
}

const embeddedJson = {};
for (const rel of jsonFiles) {
  const abs = path.join(root, rel.slice(2));
  embeddedJson[rel] = JSON.parse(fs.readFileSync(abs, 'utf8'));
}

const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const bodyMatch = indexHtml.match(/<body>([\s\S]*?)<\/body>/i);
if (!bodyMatch) throw new Error('Could not extract <body> from index.html');
const bodyClean = bodyMatch[1]
  .replace(/<!--[\s\S]*?Core boot scripts[\s\S]*?-->/g, '')
  .replace(/<script\s+src="[^"]+"><\/script>\s*/g, '')
  .trim();

const allCss = [...coreCss, ...featureCss].map((f) => {
  let css = fs.readFileSync(path.join(root, f), 'utf8');
  css = css.replace(/url\((['"]?)(?:\.\.\/|\.\/)+images\/([^)'"]+)\1\)/g, (_m, _q, rest) => {
    const key = `./images/${rest}`;
    return embeddedImages[key] ? `url("${embeddedImages[key]}")` : _m;
  });
  return `/* === ${f} === */\n${css}`;
}).join('\n\n');

const safeScript = (code) => code.replace(/<\/script>/gi, '<\\/script>');

const standaloneBoot = `
(function () {
    window.__SAFE_STANDALONE__ = true;
    const EMBEDDED_JSON = ${safeScript(JSON.stringify(embeddedJson))};
    const EMBEDDED_IMAGES = ${safeScript(JSON.stringify(embeddedImages))};

    const normalizeKey = (u) => {
        if (typeof u !== 'string') return '';
        let s = u.trim().split('?')[0].split('#')[0];
        if (s.startsWith('images/')) s = './' + s;
        if (s.startsWith('js/')) s = './' + s;
        return s;
    };

    window.__img = (src) => {
        const k = normalizeKey(src);
        return EMBEDDED_IMAGES[k] || src;
    };

    const nativeFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;
    window.fetch = function (input, init) {
        const url = typeof input === 'string' ? input : (input && input.url) || '';
        const k = normalizeKey(url);
        if (Object.prototype.hasOwnProperty.call(EMBEDDED_JSON, k)) {
            const payload = EMBEDDED_JSON[k];
            return Promise.resolve({
                ok: true,
                status: 200,
                json: () => Promise.resolve(JSON.parse(JSON.stringify(payload))),
                text: () => Promise.resolve(JSON.stringify(payload))
            });
        }
        if (nativeFetch) return nativeFetch(input, init);
        return Promise.reject(new Error('Offline standalone mode'));
    };

    const rewriteImgEl = (img) => {
        if (!img || img.tagName !== 'IMG') return;
        const raw = img.getAttribute('src');
        if (!raw || raw.startsWith('data:') || raw.startsWith('http')) return;
        const k = normalizeKey(raw);
        if (EMBEDDED_IMAGES[k]) img.setAttribute('src', EMBEDDED_IMAGES[k]);
    };
    const imgDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (imgDesc && imgDesc.set) {
        Object.defineProperty(HTMLImageElement.prototype, 'src', {
            configurable: true,
            get() { return imgDesc.get.call(this); },
            set(val) {
                const k = normalizeKey(val);
                imgDesc.set.call(this, EMBEDDED_IMAGES[k] || val);
            }
        });
    }
    const obs = new MutationObserver((muts) => {
        for (const m of muts) {
            for (const n of m.addedNodes) {
                if (n.nodeType !== 1) continue;
                if (n.tagName === 'IMG') rewriteImgEl(n);
                else if (n.querySelectorAll) n.querySelectorAll('img').forEach(rewriteImgEl);
            }
        }
    });
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('img').forEach(rewriteImgEl);
        obs.observe(document.body, { childList: true, subtree: true });
    });

    window.__SAFE_PRELOADED_FEATURES__ = true;
})();
`;

const readJsForBundle = (relPath) => {
  let src = fs.readFileSync(path.join(root, relPath), 'utf8');
  if (relPath === 'js/core/router.js') {
    src = src.replace(
      /function loadStylesheetOnce\s*\(href\)\s*\{/,
      `function loadStylesheetOnce(href) {\n    if (window.__SAFE_PRELOADED_FEATURES__) { if (href) settledCss.add(href); return Promise.resolve(); }`
    ).replace(
      /function loadScriptOnce\s*\(src\)\s*\{/,
      `function loadScriptOnce(src) {\n    if (window.__SAFE_PRELOADED_FEATURES__) return Promise.resolve();`
    );
  }
  return `// === ${relPath} ===\n${safeScript(src)}`;
};

const coreBundleJs = coreJs.map(readJsForBundle).join('\n\n');
const featureBundleJs = featureJs.map(readJsForBundle).join('\n\n');
const faviconHref = embeddedImages['./images/icon-dough.svg'] || '';

const finalHtml = `<!DOCTYPE html>
<html lang="zh-TW">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta name="theme-color" content="#4E6E44">
    <meta name="description" content="Safe Space 平安空間 v${VERSION} — 單檔離線整合版">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <title>Safe Space 平安空間 v${VERSION} (整合測試版)</title>
    <link rel="icon" type="image/svg+xml" href="${faviconHref}">
    <style>
${allCss}
    </style>
</head>
<body>
${bodyClean}
    <script>
${standaloneBoot}
    </script>
    <script>
${coreBundleJs}
    </script>
    <script>
${featureBundleJs}
    </script>
</body>
</html>
`;

fs.writeFileSync(outPath, finalHtml, 'utf8');
const mb = (Buffer.byteLength(finalHtml, 'utf8') / (1024 * 1024)).toFixed(2);
console.log(`Built safe-space-standalone.html v${VERSION} (${mb} MB, ${Object.keys(embeddedImages).length} embedded images, ${Object.keys(embeddedJson).length} JSON banks, ${coreJs.length} core JS + ${featureJs.length} feature JS)`);
