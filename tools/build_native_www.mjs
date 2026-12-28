#!/usr/bin/env node
/**
 * Safe Space - Clean Native Runtime Bundle Builder (www/)
 * Copies ONLY runtime web assets into ./www for Capacitor iOS / Android builds.
 * Never leaks node_modules/, server/, tools/, docs/, landing.html, or standalone HTML into native store binaries.
 */

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'www');

const RUNTIME_FILES = [
  'index.html',
  'privacy.html',
  'manifest.webmanifest',
  'sw.js'
];
const RUNTIME_DIRS = [
  'css',
  'js',
  'images',
  'assets'
];

let fileCount = 0;
let totalBytes = 0;

const EXCLUDED_REL_PATHS = new Set(['assets/pet-cdn', 'js/data/local-banks-fallback.js']);

function copyRecursive(src, dst) {
  const relPosix = path.relative(root, src).replace(/\\/g, '/');
  if (EXCLUDED_REL_PATHS.has(relPosix)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      copyRecursive(path.join(src, entry.name), path.join(dst, entry.name));
    }
  } else if (stat.isFile()) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
    fileCount++;
    totalBytes += stat.size;
  }
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const f of RUNTIME_FILES) {
  const src = path.join(root, f);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing runtime file for www/ build: ${f}`);
  }
  copyRecursive(src, path.join(outDir, f));
}

for (const d of RUNTIME_DIRS) {
  const src = path.join(root, d);
  if (fs.existsSync(src)) {
    copyRecursive(src, path.join(outDir, d));
  }
}

// Rewrite landing.html references inside www/privacy.html so Capacitor WebView never hits 404
const wwwPrivacy = path.join(outDir, 'privacy.html');
if (fs.existsSync(wwwPrivacy)) {
  const rawPv = fs.readFileSync(wwwPrivacy, 'utf8');
  const patchedPv = rawPv.replaceAll('./landing.html', './index.html');
  if (patchedPv !== rawPv) fs.writeFileSync(wwwPrivacy, patchedPv, 'utf8');
}

// Guard: verify zero non-runtime directories leaked into www/
for (const forbidden of ['node_modules', 'server', 'tools', 'docs', 'safe-space-standalone.html', 'landing.html', 'assets/pet-cdn']) {
  if (fs.existsSync(path.join(outDir, forbidden))) {
    throw new Error(`Forbidden dev/server artifact leaked into www/: ${forbidden}`);
  }
}

console.log(`Built clean Capacitor runtime ./www: ${fileCount} files (${(totalBytes / 1024 / 1024).toFixed(2)} MB)`);
