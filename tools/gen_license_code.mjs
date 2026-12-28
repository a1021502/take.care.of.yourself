#!/usr/bin/env node
/**
 * Safe Space - Structured Clinic / Campus / Supporter License Code Generator & Verifier (v4.5.0)
 * Uses the exact FNV-1a Base-36 double-character checksum verified by js/core/membership.js.
 *
 * Usage:
 *   node tools/gen_license_code.mjs CLINIC 5
 *   node tools/gen_license_code.mjs CAMPUS 10 --csv
 *   node tools/gen_license_code.mjs SAFE 3
 *   node tools/gen_license_code.mjs --verify CLINIC-WARM-2026
 */

import crypto from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const VALID_PREFIXES = new Set(['CLINIC', 'CAMPUS', 'SAFE']);

export const PARTNER_CODES = Object.freeze({
  'CLINIC-WARM-2026': 'clinic',
  'CAMPUS-CARE-2026': 'clinic',
  'SAFE-SUPPORTER-PRO': 'pro'
});

function computeCheckTag(prefix, block1, block2Prefix) {
  const payload = `${prefix}-${block1}-${block2Prefix}`;
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    h = Math.imul(h ^ payload.charCodeAt(i), 16777619) >>> 0;
  }
  return (h % 1296).toString(36).toUpperCase().padStart(2, '0');
}

function randomChars(len) {
  const bytes = crypto.randomBytes(len);
  let out = '';
  for (let i = 0; i < len; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export function generateLicenseCode(prefix = 'CLINIC') {
  const p = String(prefix || '').toUpperCase();
  if (!VALID_PREFIXES.has(p)) {
    throw new Error(`Invalid prefix "${prefix}". Must be one of: CLINIC, CAMPUS, SAFE.`);
  }
  const b1 = randomChars(4);
  const b2Head = randomChars(2);
  const check = computeCheckTag(p, b1, b2Head);
  return `${p}-${b1}-${b2Head}${check}`;
}

export function verifyLicenseCode(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (Object.prototype.hasOwnProperty.call(PARTNER_CODES, clean)) return true;
  const m = clean.match(/^(CLINIC|CAMPUS|SAFE)-([A-Z0-9]{4})-([A-Z0-9]{2})([A-Z0-9]{2})$/);
  if (!m) return false;
  return m[4] === computeCheckTag(m[1], m[2], m[3]);
}

const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  const args = process.argv.slice(2);
  const asCsv = args.includes('--csv');
  const cleanArgs = args.filter((a) => a !== '--csv');
  if (cleanArgs[0] === '--verify') {
    const target = cleanArgs[1] || '';
    const ok = verifyLicenseCode(target);
    console.log(`${target.toUpperCase()} -> ${ok ? 'VALID' : 'INVALID'}`);
    process.exit(ok ? 0 : 1);
  } else {
    const prefix = (cleanArgs[0] || 'CLINIC').toUpperCase();
    if (!VALID_PREFIXES.has(prefix)) {
      console.error(`Error: unsupported prefix "${prefix}". Expected CLINIC, CAMPUS, or SAFE.`);
      process.exit(1);
    }
    const count = Math.max(1, Math.min(200, parseInt(cleanArgs[1] || '5', 10) || 5));
    const issuedAt = new Date().toISOString().slice(0, 10);
    if (asCsv) console.log('code,tier,status,assigned_to,issued_at');
    for (let i = 0; i < count; i++) {
      const code = generateLicenseCode(prefix);
      if (asCsv) console.log(`${code},${prefix === 'SAFE' ? 'pro' : 'clinic'},unused,,${issuedAt}`);
      else console.log(code);
    }
  }
}
